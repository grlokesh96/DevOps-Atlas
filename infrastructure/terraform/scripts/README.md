# GitHub Actions AWS OIDC

Configure GitHub environments dev, staging and prod with main-only branch restrictions and production approvals. Set environment variables AWS_ROLE_ARN, AWS_REGION and AWS_ACCOUNT_ID.

The preferred path is to create the GitHub OIDC provider once using an authorized local AWS session, then pass its ARN to Terraform and let the IAM module create the publisher role. The bootstrap script is an alternative for an existing ECR repository: it creates the provider if absent and an environment-scoped publisher role. Do not use both role creation paths for the same role unless importing the role and inline policy into Terraform state. The script refuses to overwrite existing roles. It requires AWS CLI, jq and administrator permissions. It does not grant Terraform apply privileges.

Run locally: bash infrastructure/terraform/scripts/bootstrap-oidc.sh dev arn:aws:ecr:REGION:ACCOUNT:repository/devops-atlas-dev (replace placeholders). Configure the returned role ARN as AWS_ROLE_ARN. Run AWS OIDC verification manually from main to test short-lived credentials. No static AWS keys are needed in GitHub. No AWS resources are created by the verification workflow.
