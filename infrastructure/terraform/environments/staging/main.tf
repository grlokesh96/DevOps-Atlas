data "aws_availability_zones" "available" { state = "available" }

module "vpc" {
  source = "../../modules/vpc"
  high_availability = true
  name = "atlas-staging"
  cidr = "10.21.0.0/16"
  azs = slice(data.aws_availability_zones.available.names, 0, 2)
  private_subnets = ["10.21.1.0/24", "10.21.2.0/24"]
  public_subnets = ["10.21.101.0/24", "10.21.102.0/24"]
}

module "eks" {
  source = "../../modules/eks"
  admin_role_arn = var.admin_role_arn
  node_min = 2
  node_max = 3
  name = "atlas-staging"
  vpc_id = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnets
  cluster_version = var.cluster_version
}

module "ecr" {
  source = "../../modules/ecr"
  name = "devops-atlas-staging"
}

module "iam" {
  source = "../../modules/iam"
  github_environment = "staging"
  name = "atlas-staging-publisher"
  oidc_provider_arn = var.oidc_provider_arn
  repository_arn = module.ecr.repository_arn
}
