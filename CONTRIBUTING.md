# Contributing to CampusPal

Start with the [local development guide](docs/local-development.md). Keep one user-visible change per branch when practical. Include the corresponding tests and documentation in the same pull request.

## Changes

- Use the existing typography, safe-area handling and controls in [src/ui.tsx](src/ui.tsx). Respect reduced motion and give icon buttons accessible names.
- Keep shared rules in [src/model.ts](src/model.ts). Enforce membership, balance, invitation and ownership checks on the server. Cover rejected requests as well as successful ones.
- Preserve existing databases with additive migrations. Exercise upgrades against a temporary copy and keep personal data out of fixtures.
- Never commit local databases, credentials, signing files, invitation codes, personal photos or raw routes.

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) with a short imperative subject. Pick a scope that identifies the affected area. Explain the reason in the body when it is hard to infer from the diff.

```text
feat(map): show overlapping breaks
fix(walk): ignore stale GPS samples after resume
test(api): prevent duplicate gift charges
docs(dev): explain Android emulator networking
```

## Before review

1. Run `npm run format` and inspect `git diff --check`.
2. Run `npm run verify` after installing Playwright Chromium.
3. For UI changes, attach phone-size captures with test accounts. Include empty and error states when relevant.
4. List the devices and environments actually tested. Point out remaining device checks, changes to stored data and rollout requirements.
