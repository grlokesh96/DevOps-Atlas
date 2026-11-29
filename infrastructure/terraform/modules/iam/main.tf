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
data "aws_iam_policy_document" "trust" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]
    principals {
      type = "Federated"
      identifiers = [var.oidc_provider_arn]
    }
    condition {
      test = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values = ["sts.amazonaws.com"]
    }
    condition {
      test = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values = ["repo:grlokesh96/DevOps-Atlas:environment:${var.github_environment}"]
    }
  }
}
resource "aws_iam_role" "publisher" {
  name = var.name
  max_session_duration = 3600
  assume_role_policy = data.aws_iam_policy_document.trust.json
}
resource "aws_iam_role_policy" "publish" {
  role = aws_iam_role.publisher.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      { Effect = "Allow", Action = ["ecr:GetAuthorizationToken"], Resource = "*" },
      { Effect = "Allow", Action = ["ecr:BatchCheckLayerAvailability", "ecr:InitiateLayerUpload", "ecr:UploadLayerPart", "ecr:CompleteLayerUpload", "ecr:PutImage", "ecr:BatchGetImage"], Resource = var.repository_arn }
    ]
  })
}
output "role_arn" { value = aws_iam_role.publisher.arn }
