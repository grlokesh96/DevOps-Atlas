# Compliance and Assurance

## Project scope

DevOps-Atlas is an educational Next.js and TypeScript application. This document records sensible engineering controls; it does not claim ISO 27001, SOC 2, PCI DSS, GDPR or other certification.

## Control objectives

| Area | Expected evidence |
| --- | --- |
| Change management | GitHub PR history, code review records, and release notes |
| Access control | Least-privilege GitHub permissions, protected secrets, periodic access review |
| Secure development | CI linting, unit tests, SAST, SCA, secret and container scans |
| Dependency management | `package-lock.json`, Dependabot PRs, remediation tracking |
| Vulnerability management | Private reports, triage records, approved exceptions, patch evidence |
| Supply-chain integrity | Build logs, provenance/SBOM where enabled, digest-pinned release artifacts |
| Data protection | Data minimization and secure handling of uploaded content and logs |
| Incident response | Issue timeline, post-incident review and corrective actions |

## Retention and privacy

Do not put credentials, customer data, or security-sensitive incident material into public issues or repository files. Retention, deletion, access request, and log policies must be agreed based on the actual hosting provider and jurisdictions involved.

## Audit limitations

An evidence checklist is not proof of control operation. Record dated evidence and owners when controls are implemented. Review this document after material architecture, hosting, or legal changes.
