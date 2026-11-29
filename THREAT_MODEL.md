# Threat Model — DevOps-Atlas

## System and trust boundaries

DevOps-Atlas is a Next.js/React knowledge platform that renders Markdown, supports content management, and exposes application routes under `src/app/api/`. The repository also includes a Docker build and GitHub Actions CI/CD. Validate actual deployment controls independently.

**Assets:** application availability, published content integrity, CI credentials, container registry credentials, and any admin/upload data.

**Trust boundaries:** public browser to Next.js API, user-provided Markdown or uploads to rendering/storage, GitHub PRs to CI runners, CI to container registry, and deployed container to hosting infrastructure.

## Priority scenarios

| Threat | Potential impact | Mitigation / verification |
| --- | --- | --- |
| Unauthorized content-management or upload API use | Content tampering, malicious uploads | Confirm server-side authentication and authorization on every write route; default deny |
| Stored XSS through Markdown or HTML | Browser credential or session theft | Sanitize rendered HTML, restrict raw HTML, enforce CSP, test malicious Markdown payloads |
| Upload path traversal or arbitrary file handling | Unintended file access or code execution | Canonicalize paths, check file type/size, enforce allowlists and storage isolation |
| Leaked CI/registry credentials | Supply-chain compromise | Least-privilege secrets, no PR access to publishing credentials, rotate exposed tokens |
| Vulnerable dependencies or containers | Remote exploitation | npm audit, SCA, container scans, pinned actions and dependency reviews |
| DoS through expensive processing | Availability degradation | Request limits, body-size controls, quotas and telemetry |

## Verification plan

- Review `src/app/api/content/` and `src/app/api/upload/` handlers for access control.
- Test Markdown rendering against XSS payloads in a safe test environment.
- Review CI permissions and third-party action versions.
- Ensure Docker runs as a non-root user and no secrets are present in layers.
- Document threat acceptance decisions with owner and expiration.

## Residual risks

This document lists risks and recommended checks; it does **not** assert that mitigations are implemented. Review after any changes to upload, rendering, authentication or deployment flows.
