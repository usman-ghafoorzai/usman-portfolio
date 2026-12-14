# Dependency maintenance

The root application and independent Sanity Studio have separate package manifests
and lockfiles. Use Node 24 and clean installations when validating either project.
Dependency maintenance must preserve the existing CMS, content boundaries, schemas
and frontend behavior.

## Verification policy

Run clean installations, complete dependency-tree checks and full security audits
for both projects. Also run the root production-only audit. Do not exclude packages,
ignore advisories or weaken checks to obtain a passing result. Dependency changes
require the regression checks documented in [Quality](QUALITY.md).

Dependency maintenance was completed on 2026-12-14. Fresh full root and Studio
audits both reported zero vulnerabilities; the root production-only audit also
passed. Clean installations and complete dependency-tree checks passed on Windows
and Linux with Node 24. Root regression tests and Studio validation/build passed.
These results apply to the CMS candidate. Production release verification remains
separate. Authenticated editor/publish acceptance is pending a private isolated
test environment; no test content has been written.

Use `npm run verify:dependencies` from either project directory. It performs a
clean installation, complete tree verification and full audit; the root command
also performs the production-only audit. Any failure blocks the check. Detailed
diagnostics stay in an operating-system temporary directory outside the checkout;
CI does not print or upload those files. Preserve investigation evidence privately
before a local temporary directory is cleaned up.

## Documentation policy

Public documentation records maintenance dates and verified high-level outcomes.
Detailed investigation evidence and historical results are preserved privately
outside this repository. Do not commit or upload technical security inventories,
raw audit reports, investigation logs or security screenshots. Public CI must
report check outcomes without printing detailed audit output or publishing it as
an artifact.

Historical commits are retained. The current maintenance document supersedes the
previous detailed report; rewriting published history requires separate approval.
