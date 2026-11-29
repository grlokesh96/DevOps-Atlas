# Security Policy

## Scope

DevOps-Atlas is a public Next.js and TypeScript learning platform. Security reports about the application, CI/CD, Docker image, dependencies, and content-processing features are in scope. The educational examples are not production security guarantees.

## Reporting a vulnerability

**Do not disclose exploitable findings in a public issue.** Prefer GitHub's private vulnerability reporting at [Security advisories](https://github.com/grlokesh96/DevOps-Atlas/security/advisories) if enabled. If private reporting is unavailable, contact the repository maintainer privately through their GitHub profile and ask for a confidential reporting channel. Do not include exploit details in public comments.

Provide a concise description, affected component or commit, safe reproduction steps, likely impact, and a suggested fix if available. Never include real secrets or personal data.

## Handling reports

Maintainers will triage according to exploitability, affected versions, exposure, and severity. They will coordinate fixes and disclosure with the reporter. Response and remediation times are goals, not contractual guarantees; see [VULNERABILITY_MANAGEMENT.md](VULNERABILITY_MANAGEMENT.md) after it is merged.

## Supported versions

Security fixes target the current `main` branch. Older commits and forks are not guaranteed to receive backports.

## Security expectations

Use least-privilege credentials, validate user-generated input, review dependency updates, avoid logging secrets, and never commit tokens. Rotate any credential accidentally exposed, including those in Git history.
