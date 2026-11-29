#!/usr/bin/env bash
set -euo pipefail

# Run locally with an authorized AWS administrator session.
# Creates an environment-scoped ECR publisher, never an infrastructure admin.
ENVIRONMENT="${1:?Usage: bootstrap-oidc.sh dev|staging|prod ECR_REPOSITORY_ARN}"
REPOSITORY_ARN="${2:?Provide existing ECR repository ARN}"
case "$ENVIRONMENT" in dev|staging|prod) ;; *) exit 2 ;; esac
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
[[ "$REPOSITORY_ARN" =~ ^arn:aws:ecr:[a-z0-9-]+:$ACCOUNT:repository/devops-atlas-$ENVIRONMENT$ ]] || { echo "Repository ARN must match account and environment" >&2; exit 2; }
PROVIDER="arn:aws:iam::$ACCOUNT:oidc-provider/token.actions.githubusercontent.com"
ROLE="atlas-$ENVIRONMENT-publisher"
if ! aws iam get-open-id-connect-provider --open-id-connect-provider-arn "$PROVIDER" >/dev/null; then
  aws iam create-open-id-connect-provider --url https://token.actions.githubusercontent.com --client-id-list sts.amazonaws.com >/dev/null
fi
aws iam get-open-id-connect-provider --open-id-connect-provider-arn "$PROVIDER" --output json | jq -e '.ClientIDList | index("sts.amazonaws.com") != null' >/dev/null
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
jq -n --arg provider "$PROVIDER" --arg sub "repo:grlokesh96/DevOps-Atlas:environment:$ENVIRONMENT" '{Version:"2012-10-17",Statement:[{Effect:"Allow",Principal:{Federated:$provider},Action:"sts:AssumeRoleWithWebIdentity",Condition:{StringEquals:{"token.actions.githubusercontent.com:aud":"sts.amazonaws.com","token.actions.githubusercontent.com:sub":$sub}}}]}' > "$TMP/trust.json"
jq -n --arg repo "$REPOSITORY_ARN" '{Version:"2012-10-17",Statement:[{Effect:"Allow",Action:["ecr:GetAuthorizationToken"],Resource:"*"},{Effect:"Allow",Action:["ecr:BatchCheckLayerAvailability","ecr:InitiateLayerUpload","ecr:UploadLayerPart","ecr:CompleteLayerUpload","ecr:PutImage","ecr:BatchGetImage"],Resource:$repo}]}' > "$TMP/policy.json"
if aws iam get-role --role-name "$ROLE" >/dev/null 2>&1; then
  echo "Role already exists; refusing to overwrite. Manage it with Terraform or review manually." >&2
  exit 1
fi
aws iam create-role --role-name "$ROLE" --assume-role-policy-document "file://$TMP/trust.json" --max-session-duration 3600 >/dev/null
aws iam put-role-policy --role-name "$ROLE" --policy-name ecr-publish --policy-document "file://$TMP/policy.json"
printf 'OIDC_PROVIDER_ARN=%s\nAWS_ROLE_ARN=arn:aws:iam::%s:role/%s\n' "$PROVIDER" "$ACCOUNT" "$ROLE"
