# Security policy

## Reporting a vulnerability

Please **do not open a public issue** for a security problem.

Report it privately through GitHub: **Security → Report a vulnerability** on this repository
(<https://github.com/vigneshwaran-vcy/My-Design-System/security/advisories/new>). Include the affected package and
version, steps to reproduce, and the impact you see. You will get an answer within 7 days; confirmed issues are fixed
in a patch release and credited in the advisory unless you ask otherwise.

## Supported versions

Only the latest published minor version of `@my-ds/ui` and `@my-ds/tokens` receives security fixes.

## Scope

- The published packages `@my-ds/ui` and `@my-ds/tokens`.
- The docs sites built from this repository (Storybook on GitHub Pages and the playground).
- The GitHub Actions workflows in `.github/workflows`.

## What the project already does

- Links passed to components drop `javascript:`, `vbscript:` and `data:` URLs (`safeHref`); new-tab links use
  `rel="noopener noreferrer"`. Components never render caller-supplied HTML.
- Every GitHub Action is pinned to a full commit SHA, jobs get least-privilege tokens, and checkout never keeps
  credentials. Publishing to npm only runs from a `v*` tag, behind the protected `npm` environment.
- Dependencies install from the lockfile only; install scripts run only for allow-listed packages
  (`pnpm.onlyBuiltDependencies`). Dependabot, dependency review on pull requests, CodeQL and secret scanning
  with push protection are on.
