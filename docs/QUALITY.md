# Quality

## Release readiness review - 2026-12-06

Started from clean `feat/cms-integration` at `f3c52b7`; fresh fetch confirmed 18
commits ahead of `origin/dev` (`8bc8d56`) and zero behind, with 72 changed files.
`origin/dev` is an ancestor, so there is no merge conflict at those heads. Local
`dev` itself was stale; comparisons use the fetched remote ref. GitHub default is
`dev`. No CMS PR existed at the start of review.

The tested dependency remediation is commit `57ca4311397e58d36cb0b78c1758d51067a8d074`.

Node **24.22.1** and npm **11.6.2** were used for the final root gate. The system
default Node 22.13.0 was bypassed by invoking npm through the bundled Node 24
executable. Initial sandbox install failures were retried outside the sandbox.

| Check | Status | Actual result |
| --- | --- | --- |
| Root `npm ci` | PASS | Clean install after compatible security updates; 279 packages added, 280 audited, zero reported vulnerabilities. |
| `npm run lint` | PASS | Exit 0; no errors or warnings. |
| `npm run typecheck` | PASS | Exit 0. |
| `npm run test` | PASS | 183 passed; the one opt-in live test intentionally skipped. |
| `npm run build` | PASS | Exit 0 with the understood 500 kB chunk-size warning; entry 513,900 bytes, deferred 3D 887,453 bytes. |
| Studio `npm ci` | PASS | Final updated lockfile: 924 packages added using `--no-audit --foreground-scripts`, with audit run separately. The original lockfile also passed (898 packages) after a stalled attempt was stopped. |
| Studio `npm run typecheck` | PASS | Exit 0. |
| Studio `npm run schema:validate` | PASS | Zero schema errors and zero warnings after aligning React and React DOM at 19.3.1. The initial post-update mismatch (19.3.1 / 19.3.0) failed this extra check and was corrected before acceptance. |
| `npm run test:live-sanity` | PASS | One live test passed before and after root dependency updates. Anonymous published content, validation, mapping, counts, exact parity, one shared fetch and cached present/missing slug lookups all passed. |
| Root `npm audit --omit=dev --json` | PASS | Zero reported vulnerabilities after remediation. npm scope is not equivalent to browser reachability. |
| Studio `npm audit --json` | FAIL | After compatible updates: 22 affected packages, 10 high and 12 moderate. Upstream constraints remain; see Dependency audit. No forced fix or override applied. |
| Latest remote CI before changes | PASS | CMS `f3c52b7`: [run 36057998684](https://github.com/usman-ghafoorzai/usman-portfolio/actions/runs/36057998684), September 24. `dev`: [run 35596424983](https://github.com/usman-ghafoorzai/usman-portfolio/actions/runs/35596424983), September 21. These are historical runs, not validation of the new changes. |
| Sanity live Actions workflow | BLOCKED | File exists on CMS branch but is absent from default `dev`; workflow lookup returns 404 and no live run is available. Approved integration is required before scheduled health can operate. |

The production source and error behavior remain unchanged: published tokenless
reads, Valibot validation at the boundary, domain-only mappings, passive provider,
shared snapshot, and no local fallback. Compatible dependency fixes are recorded
separately in [Dependency audit](DEPENDENCY_AUDIT.md). The first npm 11 lock-only
update omitted optional WASM dependency metadata and failed `npm ci`; npm 10.9.2
regenerated that metadata in an isolated directory, and the final npm 11 clean
install passed. No test, validation rule, lint rule, or workflow was weakened.

### Actual browser results and remaining matrix

Chrome was used on the deployed applications; these are separate from Node tests.

| Browser check | Status | Evidence / limitation |
| --- | --- | --- |
| Latest immutable CMS Preview and stable branch alias | FAIL | Both show the safe Norwegian fatal bootstrap message. Console reports `Failed to bootstrap portfolio` / `TypeError: Failed to fetch`. Sanity dashboard and tokenless Origin-header probes confirm both origins are missing and receive HTTP 403. |
| Current Production load | PASS | `https://usmanghafoorzai.no` renders its existing pre-CMS site on desktop and at 390 x 844. This is `main` / `5a8b5f4`, not the CMS candidate. |
| Clean console | FAIL | Candidate has a bootstrap failure. Current pre-CMS Production has Three.Clock deprecation and shader warnings. Chrome extension storage errors also occur and are recorded separately from application failures. |
| Candidate Hero, About, Current Work, Projects and links | BLOCKED | Candidate cannot bootstrap until approved exact-origin CORS configuration is applied. Existing Production rendering does not verify candidate content. |
| Candidate filtering and technology relationships | BLOCKED | Requires successful candidate bootstrap and interaction. Offline filtering/component tests pass. |
| Candidate desktop/mobile content layout | BLOCKED | Requires successful candidate bootstrap; the pre-CMS Production observation is not candidate acceptance. |
| Deferred Three/R3F activation | NOT VERIFIED | Source gates and the rebuilt dynamic import remain intact; actual candidate browser resource timing cannot be verified while bootstrap fails. |
| `VITE_DISABLE_THREEJS=true` browser behavior | NOT VERIFIED | Requires a controlled candidate build/browser smoke test with that flag. No deployed flag/configuration was changed. |
| Fatal bootstrap UX | PASS | Real failed Preview shows the safe heading and refresh/later guidance without raw diagnostics or fixture content; offline tests cover missing config, transport and validation failures. |

Supplemental local production builds with explicit public CMS configuration passed
with Three.js both enabled and disabled. The enabled entry imports the 3D chunk
dynamically and contains no Three/R3F modules. A diagnostic initially asserted that
the disabled build must emit no decorative chunk; that assumption was incorrect:
emission is distinct from runtime loading, and the module-level lazy declaration
can still emit the chunk. It was not treated as a successful browser test. Chrome
automation navigation to the localhost candidate repeatedly timed out even though
the server returned HTTP 200. Therefore local interaction and resource-timing smoke
checks remain unverified too; neither successful build substitutes for them.

See [CMS operations](CMS_OPERATIONS.md#release-readiness-review---2026-12-06) for
the exact pending CORS changes, protected Vercel value verification, and the
`main` versus `dev` release-path decision. No final Production CMS readiness is
claimed. Merge, Production deployment/settings, and CORS cleanup await approval.

## Historical Phase 1 handoff

Approved baseline: `388784c4fe94d5ade5d47c8b1e16489d5763d9ac`.

| Check | Result |
| --- | --- |
| ESLint | 0 errors, 0 warnings |
| TypeScript | PASS |
| Tests | 51/51 PASS |
| Production build | PASS |
| GitHub Actions | Green |
| npm audit at handoff | 0 known vulnerabilities |

The former React lint violations have been resolved. The audit result is historical, not a new advisory check; see [Dependency audit](DEPENDENCY_AUDIT.md) for scope and the cross-platform lockfile correction.

## Current Phase 2 quality state

Phase 2.6 acceptance established 69 valid published portfolio documents, zero Studio
validation errors/warnings, resolved public capability references, and live semantic
parity with one shared fetch, including cached slug lookups. Phase 2.7 switched
composition to Sanity and was subsequently verified in a real Vercel Preview browser
after environment configuration, redeployment and exact-origin CORS setup. This is
not a claim that final Production release checks have completed.

Phase 2.8A adds a static accessible fatal bootstrap state and offline coverage of
configuration, transport and validation failures. The original error is logged;
technical diagnostics are not rendered, and there is no local content fallback.
Root and Studio dependency audit results in [Dependency audit](DEPENDENCY_AUDIT.md)
are historical and separate; no fresh audit is claimed here.

## Offline quality gate and CI

Use Node 24. GitHub Actions runs on push and pull request, using SHA-pinned checkout v7.0.1 and setup-node v7.0.0 actions, read-only contents permissions, and this sequence:

```sh
npm ci
npm run lint
npm run typecheck
npm run test
npm run build
```

For an installed working tree, the quality gate is the four `npm run` commands above,
followed by `cd studio`, `npm run typecheck`, and `cd ..`. Build with the intended
public `VITE_SANITY_PROJECT_ID` and `VITE_SANITY_DATASET` supplied by the process or
ignored local environment. Vite embeds these values at build time. Keep
`SANITY_LIVE_PARITY` unset for normal tests: they remain network-independent and
the live test is skipped. Lint is not bypassed or suppressed to make CI pass.

## TypeScript and architecture checks

`npm run typecheck` runs `tsc -b` over the project references with no emitted application JavaScript. Vite handles production transpilation and bundling; a successful build does not replace the typecheck.

The architectural core uses strict TypeScript, including `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`. Existing JSX remains part of an intentional staged migration through `allowJs: true` and `checkJs: false`; this does not mean the entire UI is typechecked. ESLint checks both JavaScript and TypeScript and enforces the domain, gateway, application and UI import boundaries described in [Architecture](ARCHITECTURE.md).

## Tests

The historical 51-test baseline has expanded to cover Sanity query/client contracts,
runtime validation and mapping, shared gateway snapshots, deterministic migration,
semantic comparison, production configuration/composition and bootstrap failure UI,
alongside the original filtering and component tests. React behavior tests use
Testing Library and jsdom; pure tests use the Node environment. Use the actual
Vitest summary for the current count rather than treating the historical baseline
as the current suite size.

## Opt-in live integration check

Follow [ADR 012](adr/012-live-sanity-semantic-parity-verification.md) to set
`SANITY_LIVE_PARITY=1`, `SANITY_LIVE_PROJECT_ID`, and `SANITY_LIVE_DATASET`, then run
`npm run test:live-sanity` and clear the variables afterwards. This command selects
only the existing live parity test; it still skips unless explicitly opted in.
See [Production health check](CMS_OPERATIONS.md#production-health-check) for the
PowerShell procedure.

The separate [Sanity live health workflow](../.github/workflows/sanity-live.yml)
runs manually through GitHub Actions or weekly on Monday at 08:17 UTC. It uses
Node 24, read-only repository permissions, and public project/dataset identifiers.
It requires no Sanity or Vercel token or Studio authentication and performs no
mutations. The normal push/PR workflow is unchanged and its verification remains
independent of Sanity availability, production content, Vercel and CORS.

The live check proves anonymous published direct-API reads, runtime validation,
mapping, semantic parity against the golden local reference, expected entity
counts, and one shared snapshot fetch (`fetchCount === 1`) including cached slug
lookups. It does not prove browser CORS, deployed build configuration, rendered UI,
or CDN freshness; browser smoke verification remains a separate release check.

An intentional CMS editorial change can fail this check until the golden local
reference is deliberately updated and reviewed alongside that content change.
Investigate unexpected drift; do not weaken parity to make scheduled checks pass.
Run the check deliberately for content-boundary changes, separately from offline gates.
Accepted Phase 2.6 outcomes supersede the initial blocker recorded in ADR 012;
the production source decision is recorded in ADR 013.

## Understood build output

Tailwind uses Preflight only. Phase 2.7's build emitted approximately 514 kB initial
JavaScript with Sanity and 891 kB deferred Three.js/React Three Fiber, both over the
500 kB warning threshold. Phase 2.8A does not optimize bundles or change activation.
Build warnings are distinct from lint results. [Performance](PERFORMANCE.md) records
the historical Phase 1 measurement (approximately 388 kB entry), not current CMS sizes.

## Manual checks for future behavior changes

For CMS source/deployment changes, use a real browser on the target deployment:
confirm public build configuration, exact-origin CORS with credentials disabled,
successful published Sanity requests, visible content and a clean console. Node/CLI
success does not prove browser CORS behavior. Verify the fatal screen using a
controlled missing-config or blocked-request scenario, including its heading/alert
and absence of technical visitor copy. Check desktop/mobile layouts and keyboard
access; do not change production data merely to force an error.

For relevant UI changes, also check typing, viewport activation, TechStack selection,
project filtering, CurrentWork and links. For 3D changes, verify activation and the
disable flag. These are required smoke procedures, not a claim they ran in this
handoff. [CMS operations](CMS_OPERATIONS.md) covers final Production CORS hygiene.
