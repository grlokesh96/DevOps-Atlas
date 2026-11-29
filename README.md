# DevOps-Atlas

**Navigate. Learn. Build. Operate.**

A practical knowledge base for DevOps, Cloud & Platform Engineering — articles, blogs, notes, posts, labs, troubleshooting guides, command references and interview prep.

## Tech Stack

- [Next.js](https://nextjs.org) (App Router, Server Components)
- TypeScript
- Tailwind CSS
- [Lucide React](https://lucide.dev) icons
- Markdown content (`gray-matter` + `marked` + `highlight.js`)

## Getting Started

```bash
npm ci
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve production build
npm run lint     # ESLint (next/core-web-vitals + next/typescript)
npm test         # Vitest unit tests
```

## Content

Content lives as Markdown files in `content/`:

```text
content/
├── articles/
├── blogs/
├── notes/
├── posts/
├── labs/
├── troubleshooting/
├── commands/
└── interview/
```

Frontmatter example:

```yaml
---
title: "Production EKS Architecture"
description: "Production-ready AWS EKS architecture."
type: "article"
category: "AWS"
tags: [AWS, EKS, Kubernetes]
difficulty: "Advanced"
published: true
featured: true
date: "2026-10-07"
---
```

Set `published: false` to keep a draft out of the site. Add a new `.md` file to the matching folder and it is picked up automatically.

## Features

- Create → Preview → Publish → Browse → Search → Download
- Global search (`/` shortcut) across title, description, content, category and tags
- Category and tag pages, related content, table of contents, reading time
- Download any entry as Markdown
- Responsive layout: mobile hamburger menu, tablet two-column, desktop sidebar
- Static-first rendering, SEO metadata, sitemap and robots.txt
- Accessible: keyboard navigation, focus states, semantic HTML

## Environment

| Variable | Purpose | Default |
| --- | --- | --- |
| `SITE_URL` | Canonical base URL for SEO/sitemap | `https://devops-atlas.vercel.app` |

## Docker

The app builds to a self-contained Next.js `standalone` image.

```bash
docker build -t devops-atlas .
docker run --rm -p 3000:3000 devops-atlas
```

Override the canonical URL at build time:

```bash
docker build --build-arg SITE_URL=https://atlas.example.com -t devops-atlas .
```

## Architecture

```mermaid
flowchart TD
    A[GitHub push or PR] --> B[Lint and unit tests]
    A --> C[Gitleaks and Semgrep]
    A --> D[npm audit]
    B --> E[Docker build and validation]
    C --> E
    D --> E
    E --> F[Trivy]
    E --> G[Syft SBOM and OWASP ZAP]
    F --> H[Docker Hub publish on main or release tag]
    G --> H
    H --> I[Manual Helm validation by image digest]
    I --> J[Manual Argo CD sync]
    J --> K[Kubernetes]
    K --> L[Prometheus and Grafana]
```

## Repository structure

```text
.github/workflows/
  cicd.yaml                 # CI and Docker Hub publishing
  cd.yaml                   # Manual Helm validation
infrastructure/terraform/
  modules/                  # VPC, EKS, ECR, IAM
  environments/             # dev, staging, prod
helm/devops-atlas/          # Chart, environment values and templates
argocd/                     # AppProject and environment Applications
monitoring/
  prometheus/values.yaml
  grafana/dashboard.json
  alerts/prometheus-rule.yaml
content/                    # Markdown knowledge base
src/                        # Application source
```

## DevSecOps CI/CD

[![CI/CD](https://github.com/grlokesh96/DevOps-Atlas/actions/workflows/cicd.yaml/badge.svg)](https://github.com/grlokesh96/DevOps-Atlas/actions/workflows/cicd.yaml)

The [CI workflow](.github/workflows/cicd.yaml) runs on pull requests, main pushes, release tags and manual dispatch.

| Stage | Implementation | Enforcement |
| --- | --- | --- |
| Lint | ESLint CLI | Blocking |
| Test | Vitest | Blocking |
| Secret detection | Gitleaks, full Git history, redacted diagnostics | Blocking |
| SAST | Semgrep JavaScript and TypeScript | Blocking |
| SCA | npm audit | Advisory |
| Build | Docker Buildx, non-root user validation | Blocking |
| Container scan | Trivy HIGH and CRITICAL, JSON artifact | Advisory for findings |
| SBOM | Syft CycloneDX JSON | Artifact |
| DAST | OWASP ZAP baseline against local candidate | Blocking on scan failure; warnings ignored |
| Publish | Docker Hub, scanned candidate and checksum verification | Main and release tags only |
| Notification | Slack summary | Runs regardless of upstream result |

Publishing uses the `dockerhub-production` GitHub environment and tags images with a commit SHA prefix plus latest (main) or version (release tags). Configure:

| Secret | Purpose |
| --- | --- |
| DOCKERHUB_USERNAME | Docker Hub namespace |
| DOCKERHUB_TOKEN | Docker Hub write access token |
| SLACK_WEBHOOK_URL | Slack notification webhook |

Missing Docker Hub credentials fail the publish job. Never commit credentials. Review advisory findings before promoting an image.

## Kubernetes deployment

Prerequisites: Kubernetes, kubectl, Helm 3, a published image and its verified digest. The default image repository is docker.io/grlokesh96/devops-atlas; override it if publishing elsewhere.

```bash
export IMAGE_DIGEST='sha256:REPLACE_WITH_PUBLISHED_DIGEST'
helm lint helm/devops-atlas -f helm/devops-atlas/values-dev.yaml \
  --set-string image.digest="$IMAGE_DIGEST"
helm upgrade --install devops-atlas helm/devops-atlas \
  --namespace devops-atlas-dev --create-namespace \
  -f helm/devops-atlas/values-dev.yaml \
  --set-string image.digest="$IMAGE_DIGEST" --wait --timeout 5m
kubectl -n devops-atlas-dev rollout status deployment/devops-atlas
kubectl -n devops-atlas-dev port-forward svc/devops-atlas 8080:80
```

Open http://localhost:8080. Use Helm rollback for Helm-managed releases; for Argo CD-managed releases revert the desired state in Git instead.

The chart includes probes, resource requests and limits, non-root security settings, ClusterIP service and optional ingress, HPA, PDB and NetworkPolicy. Environment values default to one replica until shared storage and content API authorization are verified. Ingress, TLS, autoscaling and network policy require explicit configuration and supporting controllers.

## AWS infrastructure with Terraform

The modules define VPC networking, private-endpoint EKS, immutable ECR repositories and a GitHub OIDC publisher role. Each environment has a separate Terraform root. Provisioning is manual and incurs AWS charges.

Prerequisites: Terraform 1.10+, AWS credentials, existing encrypted/versioned S3 state bucket, existing GitHub OIDC provider, a supported EKS version and private network access to the cluster.

```bash
cd infrastructure/terraform/environments/dev
terraform init \
  -backend-config="bucket=YOUR_STATE_BUCKET" \
  -backend-config="key=devops-atlas/dev/terraform.tfstate" \
  -backend-config="region=YOUR_AWS_REGION" \
  -backend-config="use_lockfile=true"
terraform validate
terraform plan -var="region=YOUR_AWS_REGION" \
  -var="cluster_version=YOUR_SUPPORTED_EKS_VERSION" \
  -var="oidc_provider_arn=YOUR_OIDC_PROVIDER_ARN" -out=tfplan
# Review costs, security and the plan before running terraform apply tfplan.
```

Use unique state keys for staging and production. The baseline uses one desired node and a single NAT gateway per environment; increase redundancy and review capacity before production. ECR publishing is not yet wired into CI; Docker Hub remains the active publishing target.

## GitOps with Argo CD

Install Argo CD and create the devops-atlas-dev, devops-atlas-staging and devops-atlas-prod namespaces. Apply the AppProject, then configure each Application with the approved image digest in Git before applying it. The Applications target the local Argo CD cluster and use manual sync; adapt destinations for separate EKS clusters.

The [deployment validation workflow](.github/workflows/cd.yaml) accepts an environment and a bare sha256 image digest, runs Helm lint/template and uploads rendered manifests. It does not apply manifests, update GitOps values or deploy automatically.

## Observability

Install kube-prometheus-stack with [Prometheus values](monitoring/prometheus/values.yaml) into the monitoring namespace. Import the [Grafana dashboard](monitoring/grafana/dashboard.json) and select the Prometheus datasource. Apply the [PrometheusRule](monitoring/alerts/prometheus-rule.yaml) after the operator CRDs exist. Alerts cover unavailable replicas and repeated container restarts. Configure Alertmanager receivers separately.

## Production readiness

- Validate Terraform plans and Helm manifests in a test environment.
- Configure authentication and authorization for content mutation APIs and durable shared storage.
- Configure DNS, TLS, registry access, metrics and alert routing.
- Review vulnerability findings, production approvals, backups and rollback procedures.
- Keep infrastructure state and secrets outside Git.

These files provide a deployment foundation; they do not establish a verified live AWS deployment.

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). Report suspected vulnerabilities privately using the security policy.
