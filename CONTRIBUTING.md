# Contributing to DevOps-Atlas

Thanks for helping improve this practical DevOps and platform-engineering knowledge base.

## Before you begin

1. Search existing issues and pull requests to avoid duplicate work.
2. Open an issue for substantial changes so scope and approach can be discussed.
3. For security vulnerabilities, follow [SECURITY.md](SECURITY.md), not a public issue.

## Local development

Requires Node.js 22 and npm.

```bash
git clone https://github.com/grlokesh96/DevOps-Atlas.git
cd DevOps-Atlas
npm ci
npm run dev
```

The application uses Next.js App Router, TypeScript, Tailwind CSS, and Markdown-driven learning content under `content/`.

## Contribution standards

- Use a narrowly scoped branch and descriptive conventional commit, such as `docs: add EKS troubleshooting guide`.
- For Markdown articles, include valid frontmatter (`title`, `description`, `type`, `category`, `tags`, `date`) and verify technical commands.
- Do not commit secrets, private keys, real credentials, personal data, generated `.next/`, or `node_modules/`.
- Keep dependencies and tooling changes separate from content edits where practical.
- Add or update tests for application behavior changes.

## Validate changes

```bash
npm ci
npm test
npm run build
npm run lint
```

If a command fails due to an existing project/tooling issue, document the exact failure in the PR; do not claim checks passed.

## Pull request checklist

- [ ] Change is focused and explained.
- [ ] Local tests and build have been run, or limitations documented.
- [ ] New content is technically accurate, accessible, and original or properly attributed.
- [ ] No credentials, tokens, or private information are included.
- [ ] Relevant documentation has been updated.

Contributors are expected to follow [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) after it is merged.
