const CHECKS = [
  { id: 'versioning-strategy', points: 10, message: 'Defines API versioning strategy.', test: t => /(versioning strategy|API version|version policy|v1|v2|semantic version|semver|date-based|date based)/i.test(t) },
  { id: 'version-location', points: 9, message: 'Documents where version is specified.', test: t => /(URL path|path version|\/v\d+|header|Accept|media type|query parameter|api-version|version header)/i.test(t) },
  { id: 'breaking-definition', points: 10, message: 'Defines breaking vs non-breaking changes.', test: t => /(breaking change|backward incompatible|non-breaking|backward compatible|compatible change|major change)/i.test(t) },
  { id: 'support-window', points: 9, message: 'States support window for versions.', test: t => /(support window|supported until|maintenance|LTS|long-term|grace period|old version|legacy version)/i.test(t) },
  { id: 'deprecation-sunset', points: 9, message: 'Documents deprecation and sunset process.', test: t => /(deprecat|sunset|Sunset header|Deprecation header|EOL|end-of-life|removal date)/i.test(t) },
  { id: 'migration-guide', points: 8, message: 'Requires migration guidance.', test: t => /(migration guide|migrate|upgrade|before|after|change guide|upgrade steps|compatibility notes)/i.test(t) },
  { id: 'changelog-release-notes', points: 7, message: 'Links changelog or release notes.', test: t => /(changelog|release notes|release note|change log|what changed|history)/i.test(t) },
  { id: 'sdk-compatibility', points: 6, message: 'Mentions SDK/client compatibility.', test: t => /(SDK|client library|client version|minimum version|compatible SDK|generated client)/i.test(t) },
  { id: 'error-behavior', points: 6, message: 'Explains version-related errors.', test: t => /(400|404|406|410|unsupported_version|version_not_supported|gone|invalid version|error)/i.test(t) },
  { id: 'examples', points: 10, message: 'Includes concrete version examples.', test: t => /(curl|```bash|```json|GET\s+\/|POST\s+\/|Accept:|\/v\d+)/i.test(t) && /(version|v1|v2|api-version|Accept)/i.test(t) },
  { id: 'rollout-testing', points: 6, message: 'Covers rollout and testing.', test: t => /(sandbox|staging|test|canary|rollout|monitor|dual run|validate)/i.test(t) },
  { id: 'default-version', points: 5, message: 'Defines default/fallback behavior.', test: t => /(default version|fallback|if omitted|missing version|latest version|pinned version)/i.test(t) },
  { id: 'communication', points: 3, message: 'Mentions customer communication.', test: t => /(notify|notification|email|announcement|developer portal|status page|webhook)/i.test(t) },
  { id: 'troubleshooting', points: 2, message: 'Has troubleshooting guidance.', test: t => /(troubleshooting|debug|common errors|diagnose|support)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditVersioningDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const minScore = options.minScore ?? 80;
  const warnings = buildWarnings(text);
  return { score, minScore, passed: score >= minScore, earned, possible, checks, warnings, recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id)) };
}
export const auditIdempotencyDocs = auditVersioningDocs;

function buildWarnings(text) {
  const warnings = [];
  if (/(v1|v2|version)/i.test(text) && !/(path|header|Accept|api-version|URL)/i.test(text)) warnings.push('Version docs should say exactly where the version is supplied.');
  if (/(breaking|major|incompatible)/i.test(text) && !/(migration|upgrade|before|after)/i.test(text)) warnings.push('Breaking-change docs should include migration guidance.');
  if (/(deprecated|sunset|EOL)/i.test(text) && !/(date|supported until|removal|Sunset header)/i.test(text)) warnings.push('Deprecation docs should include dates and sunset/removal signals.');
  if (/(default|latest)/i.test(text) && !/(pin|pinned|fallback|omitted)/i.test(text)) warnings.push('Default/latest version docs should warn clients to pin versions.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'versioning-strategy': 'Define the versioning strategy: URL path, header, semantic versioning, or date-based versions.',
    'version-location': 'Document exactly where clients specify versions: /v1 path, Accept header, media type, or api-version parameter.',
    'breaking-definition': 'Define breaking, backward-incompatible, non-breaking, and backward-compatible changes.',
    'support-window': 'State how long old versions are supported and what maintenance/LTS means.',
    'deprecation-sunset': 'Document Deprecation/Sunset headers, EOL, removal dates, and deprecation stages.',
    'migration-guide': 'Require migration guides with before/after examples and upgrade steps.',
    'changelog-release-notes': 'Link changelog/release notes/history for versioned changes.',
    'sdk-compatibility': 'Explain SDK/client-library compatibility and minimum client versions.',
    'error-behavior': 'Document unsupported/invalid version errors such as 400, 404, 406, 410, or unsupported_version.',
    examples: 'Add curl/JSON examples for v1/v2 requests, header-based versions, and migration cases.',
    'rollout-testing': 'Add sandbox/staging/canary/monitoring guidance for rollout testing.',
    'default-version': 'Define default behavior when version is omitted and recommend pinned versions.',
    communication: 'Explain customer notifications, portal announcements, email, status page, or webhooks.',
    troubleshooting: 'Add troubleshooting for wrong version, unsupported versions, SDK mismatch, and sunset errors.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-versioning-policy-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
