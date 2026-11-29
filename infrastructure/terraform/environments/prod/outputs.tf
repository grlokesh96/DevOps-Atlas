output "cluster_name" { value = module.eks.cluster_name }

output "repository_url" { value = module.ecr.repository_url }

output "publisher_role_arn" { value = module.iam.role_arn }
# Initialize with an existing encrypted S3 state bucket, unique environment key,
# region and use_lockfile=true. Plan and review costs before any apply.
