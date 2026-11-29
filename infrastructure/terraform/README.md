# Enterprise Terraform foundation

Separate dev, staging and prod roots; use separate AWS accounts and state keys. Production uses three AZs, per-AZ NAT and a three-node minimum; staging uses two AZs and two nodes; dev uses one NAT and one node. These are baseline capacity settings, not an availability guarantee.

## Bootstrap and operation

Create a dedicated encrypted, versioned S3 state bucket with public access blocked and least-privilege state/lock access. Configure GitHub OIDC and protected GitHub environments dev, staging and prod with main-only deployment restrictions and production approvals. Provide an existing IAM administrator role for EKS access; run kubectl from a connected private network. The publisher role grants ECR upload only, not infrastructure apply.

From each environment directory, initialize with a unique S3 key, bucket and region using backend-config flags. Set region, account_id, cluster_version, oidc_provider_arn and admin_role_arn through approved environment-specific inputs. Run terraform init, validate, plan -out=tfplan; review replacements, cost and security before applying. Commit provider lockfiles after initialization. Never commit state, plans or credentials.

Existing deployments: review NAT topology, node launch template, access entries and OIDC trust changes carefully. Ensure the new administrator role works before removing old access. Existing state must not be recreated. ECR CI publishing still requires a separate workflow change; Docker Hub remains current.

Flow logs and EKS control-plane logs are retained for 90 days. NAT, EKS, EC2 and logs incur charges. ECR images remain immutable and are not automatically deleted; establish a retention policy after reviewing rollback requirements.

No infrastructure is applied by CI. Before production, verify account boundaries, backup/recovery, KMS policy, workload identity, ingress, autoscaling, policy enforcement and application persistence. This baseline is not a compliance certification.
