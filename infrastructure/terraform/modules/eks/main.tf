variable "name" { type = string }
variable "vpc_id" { type = string }
variable "subnet_ids" { type = list(string) }
variable "cluster_version" { type = string }
variable "node_min" {
  type    = number
  default = 1
}
variable "node_max" {
  type    = number
  default = 3
}
variable "admin_role_arn" {
  type = string
}
module "eks" {
  source = "terraform-aws-modules/eks/aws"
  version = "~> 20.0"
  cluster_name = var.name
  cluster_version = var.cluster_version
  vpc_id = var.vpc_id
  subnet_ids = var.subnet_ids
  cluster_endpoint_public_access = false
  enable_cluster_creator_admin_permissions = false
  cluster_endpoint_private_access = true
  cluster_enabled_log_types = ["api", "audit", "authenticator", "controllerManager", "scheduler"]
  cloudwatch_log_group_retention_in_days = 90
  access_entries = {
    administrator = {
      principal_arn = var.admin_role_arn
      policy_associations = {
        admin = {
          policy_arn = "arn:aws:eks::aws:cluster-access-policy/AmazonEKSClusterAdminPolicy"
          access_scope = { type = "cluster" }
        }
      }
    }
  }
  cluster_addons = {
    coredns = {}
    kube-proxy = {}
    vpc-cni = { before_compute = true }
  }
  eks_managed_node_group_defaults = {
    ami_type = "AL2023_x86_64_STANDARD"
    enable_monitoring = true
    block_device_mappings = {
      xvda = {
        device_name = "/dev/xvda"
        ebs = {
          volume_size = 50
          volume_type = "gp3"
          encrypted = true
          delete_on_termination = true
        }
      }
    }
    metadata_options = {
      http_endpoint = "enabled"
      http_tokens = "required"
      http_put_response_hop_limit = 1
    }
  }
  eks_managed_node_groups = {
    default = {
      instance_types = ["t3.medium"]
      min_size = var.node_min
      max_size = var.node_max
      desired_size = var.node_min
    }
  }
}
output "cluster_name" { value = module.eks.cluster_name }
