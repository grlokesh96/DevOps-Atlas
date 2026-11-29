data "aws_availability_zones" "available" { state = "available" }

module "vpc" {
  source = "../../modules/vpc"
  high_availability = false
  name = "atlas-dev"
  cidr = "10.20.0.0/16"
  azs = slice(data.aws_availability_zones.available.names, 0, 2)
  private_subnets = ["10.20.1.0/24", "10.20.2.0/24"]
  public_subnets = ["10.20.101.0/24", "10.20.102.0/24"]
}

module "eks" {
  source = "../../modules/eks"
  admin_role_arn = var.admin_role_arn
  node_min = 1
  node_max = 3
  name = "atlas-dev"
  vpc_id = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnets
  cluster_version = var.cluster_version
}

module "ecr" {
  source = "../../modules/ecr"
  name = "devops-atlas-dev"
}

module "iam" {
  source = "../../modules/iam"
  github_environment = "dev"
  name = "atlas-dev-publisher"
  oidc_provider_arn = var.oidc_provider_arn
  repository_arn = module.ecr.repository_arn
}
