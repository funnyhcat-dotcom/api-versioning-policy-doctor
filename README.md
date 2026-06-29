# api-versioning-policy-doctor

A zero-dependency CLI that grades API versioning policy documentation so integrations know how versions work, when breaking changes happen, and how to migrate safely.

```bash
npx api-versioning-policy-doctor docs/versioning.md --min-score 85
```

## Checks

- Versioning strategy: path/header/date/semver
- Where clients specify version: `/v1`, `Accept`, media type, query/header
- Breaking vs non-breaking change definitions
- Support window, maintenance, LTS, grace period
- Deprecation, Sunset/Deprecation headers, EOL/removal date
- Migration guides and before/after examples
- Changelog/release notes links
- SDK/client compatibility
- Unsupported/invalid version errors
- Concrete curl/JSON examples
- Sandbox/staging/canary rollout testing
- Default/fallback behavior and pinned versions
- Customer communication plan
- Troubleshooting guidance

## Usage

```bash
api-versioning-policy-doctor README.md
api-versioning-policy-doctor docs/versioning.md --min-score 90
api-versioning-policy-doctor docs/versioning.md --json
```

Exit code is non-zero when the score is below the minimum, so it works in CI.

## CI

```yaml
- run: npx api-versioning-policy-doctor docs/versioning.md --min-score 85
```

## Local development

```bash
npm install
npm run check
```

## License

MIT
