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
