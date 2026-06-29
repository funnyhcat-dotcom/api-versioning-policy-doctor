# Demo

```bash
node bin/api-versioning-policy-doctor.js examples/good.md --min-score 85
node bin/api-versioning-policy-doctor.js examples/bad.md --min-score 90 --expect-fail
node bin/api-versioning-policy-doctor.js examples/good.md --json
```
