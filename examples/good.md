# API versioning policy

Our API versioning strategy uses URL path versions for major versions, such as `/v1` and `/v2`. Minor compatible changes are documented in release notes and changelog entries. We do not use semantic versioning for HTTP URLs, but SDKs follow semver.

Clients specify the version in the URL path:

```bash
curl https://api.example.com/v1/customers
curl https://api.example.com/v2/customers
```

For preview endpoints, clients may use an `Accept` media type header or `api-version` header:

```bash
curl https://api.example.com/v1/reports \
  -H "Accept: application/vnd.example.reports-preview+json" \
  -H "api-version: 2026-06-29"
```

Breaking changes are backward incompatible changes that remove fields, rename request parameters, change response schemas, alter authentication, or change semantics. Non-breaking backward compatible changes include adding optional fields, adding new endpoints, and adding new enum values.

Support window: each major API version is supported for at least 24 months. Legacy versions receive security fixes and critical bug fixes during maintenance. LTS enterprise versions may have a longer grace period.

Deprecation and sunset process: deprecated endpoints return `Deprecation` and `Sunset` headers. Every deprecation includes an EOL date, removal date, supported-until date, and migration guide.

Migration guide:

Before:

```bash
curl https://api.example.com/v1/customers/cus_123
```

After:

```bash
curl https://api.example.com/v2/customers/cus_123
```

Upgrade steps: test in sandbox, dual run v1 and v2, compare response schemas, update SDK client version, roll out with canary traffic, and monitor error rates.

Changelog and release notes are published at https://docs.example.com/changelog with history for all versioned changes.

SDK compatibility: SDK v5 supports API v2. Generated clients must use client version 5.0.0 or newer. SDK v4 continues to support API v1 until the support window ends.

Version-related errors:

```json
{
  "error": "unsupported_version",
  "status": 410,
  "message": "API v0 is no longer supported"
}
```

Invalid versions may return 400, 404, 406, or 410 `version_not_supported`.

Default version: if omitted, the API uses the account pinned version. Do not rely on `latest`; pin versions explicitly to avoid fallback surprises.

Communication: customers receive email notification, developer portal announcements, status page notices, and optional webhooks 180, 90, 30, and 7 days before removal.

Troubleshooting: check URL path version, Accept header, api-version header, SDK version mismatch, sandbox behavior, and sunset headers before contacting support.
