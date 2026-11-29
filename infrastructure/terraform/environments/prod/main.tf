terraform {
  required_version = ">= 1.10"
  required_providers {
    aws = {
      source = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
  backend "s3" {
    encrypt = true
    use_lockfile = true
  }
}
variable "admin_role_arn" { type = string }
variable "account_id" { type = string }
variable "region" { type = string }
variable "cluster_version" { type = string }
variable "oidc_provider_arn" { type = string }
provider "aws" {
  region = var.region
  allowed_account_ids = [var.account_id]
  default_tags {
    tags = { Project = "DevOps-Atlas", Environment = "prod" }
  }
}
data "aws_availability_zones" "available" { state = "available" }
module "vpc" {
  source = "../../modules/vpc"
  high_availability = true
  name = "atlas-prod"
  cidr = "10.22.0.0/16"
  azs = slice(data.aws_availability_zones.available.names, 0, 3)
  private_subnets = ["10.22.1.0/24", "10.22.2.0/24", "10.22.3.0/24"]
  public_subnets = ["10.22.101.0/24", "10.22.102.0/24", "10.22.103.0/24"]
}
module "eks" {
  source = "../../modules/eks"
  admin_role_arn = var.admin_role_arn
  node_min = 3
  node_max = 9
  name = "atlas-prod"
  vpc_id = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnets
  cluster_version = var.cluster_version
}
module "ecr" {
  source = "../../modules/ecr"
  name = "devops-atlas-prod"
}
module "iam" {
  source = "../../modules/iam"
  github_environment = "prod"
  name = "atlas-prod-publisher"
  oidc_provider_arn = var.oidc_provider_arn
  repository_arn = module.ecr.repository_arn
}
output "cluster_name" { value = module.eks.cluster_name }
output "repository_url" { value = module.ecr.repository_url }
output "publisher_role_arn" { value = module.iam.role_arn }
# Initialize with an existing encrypted S3 state bucket, unique environment key,
# region and use_lockfile=true. Plan and review costs before any apply.
