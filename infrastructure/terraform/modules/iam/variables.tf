variable "name" { type = string }

variable "oidc_provider_arn" { type = string }

variable "repository_arn" { type = string }

variable "github_environment" {
  type = string
  validation {
    condition = contains(["dev", "staging", "prod"], var.github_environment)
    error_message = "Use a configured GitHub deployment environment."
  }
}
