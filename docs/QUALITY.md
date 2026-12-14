# Quality

## Release readiness follow-up - 2026-12-14

This section supersedes the initial configuration/browser blockers below. Studio
security remediation is commit `8c71dbedf0d3239c5be76acf47599d47831cda40`. The deployed
frontend tested at `f133655` has the same application source and root dependencies;
the follow-up changes only Studio tooling and release documentation.

| Check | Status | Result |
| --- | --- | --- |
| Root lint / typecheck / production build | PASS | Fresh Node 24.22.1 runs; understood 500 kB warnings remain. Entry 513,900 bytes; deferred 3D 887,453 bytes. |
| Root offline suite | PASS | 183 passed, one opt-in live test deliberately skipped. See transient-failure record below. |
| Read-only live Sanity parity | PASS | One fresh live test passed: anonymous published reads, runtime validation, mapping, expected counts, exact semantics, one fetch and cached existing/missing slug lookups. |
| Root dependency audit | PASS | Fresh full audit: zero reported vulnerabilities. |
| Updated Studio clean install | PASS | `npm ci --no-audit --foreground-scripts`: 903 packages added; audit performed separately. |
| Updated Studio typecheck / schema validation / local build | PASS | All passed. Schema validation: zero errors and zero warnings. This was a local build, not a Studio deployment. |
| Studio residual audit | FAIL | 16 affected packages (2 high, 14 moderate), representing 10 unique advisories (4 high, 6 moderate). Risk and constraints are detailed in Dependency audit. |
| Public Vercel configuration | PASS | Owner's December 14 screenshot reveals `19bhyjyc` / `production` for both Production and Preview; the signed-in project dashboard independently confirms names/scopes. No values changed. |
| Approved CORS policy | PASS | Exact Production and stable CMS Preview origins return 200 with exact allow-origin and no allow-credentials header. Removed obsolete origin returns 403. Authenticated Studio localhost preserved; no wildcard access. |
| GitHub integration | REQUIRES APPROVAL | Draft PR #7 targets `dev`; no merge performed. Its normal CI includes root and Studio clean installs and checks. Verify the checks on the final PR head. |
| Scheduled live health | BLOCKED | Workflow file is still absent from default branch `dev`; approved merge is needed before enabled-state/manual/scheduled verification. |
| Production CMS acceptance | REQUIRES APPROVAL | Production remains on pre-foundation `main`; the separate full release and Production deployment are not authorized. |

The first fresh full offline run overlapped a production build and hit the existing
five-second timeout in the first bootstrap test, followed by three cleanup/render
failures. The unchanged bootstrap file then passed all four tests in isolation;
the unchanged full suite passed all 183 tests with the build idle. Resource
contention is a plausible explanation, not a proved root cause. No timeout,
assertion, validator, lint rule or production behavior was weakened.

### Candidate browser matrix

Real Chrome evidence was collected December 6 after CORS correction and completed
December 14. This is independent of the Node test/build results.

| Check | Status | Observed result |
| --- | --- | --- |
| Published CMS rendering | PASS | Hero, About, Projects and Current Work render. Browser resource inventory observes the public `19bhyjyc.apicdn.sanity.io` production query. No bootstrap/CORS error remains. |
| Desktop navigation and links | PASS | About/Skills/Projects anchors, stack-selection scrolling and home navigation work. A project link opens the correct GitHub repository. All seven public project URLs returned HTTP 200; external links carry `noopener noreferrer`. No email was sent. |
| Desktop/mobile six-stack filtering | PASS | Both layouts produced the same pairs below; Show all restores seven projects. FHIR cloud selection chooses Integration. Keyboard Enter activates Show all. |
| Mobile content/layout | PASS | At 390 x 844, the CSS content viewport and scroll width both measured 375 px (scrollbar excluded). Hero, About, TechStack and Projects remain usable. December 14 completed Current Work through the final focus text; brand/home, next-section and scrolling work. |
| Enabled 3D activation | PASS | Deployed candidate has zero decorative chunk requests/canvases initially; Skills activation produces one deferred chunk request and one canvas. Existing viewport gate remains effective. |
| Disabled 3D runtime | PASS | Controlled local production build at `http://localhost:3333`, built with explicit public CMS config and `VITE_DISABLE_THREEJS=true`: scan reaches 100%, zero 3D requests, zero canvases, Backend returns the expected two projects and Show all restores seven. No deployment flag was changed. |
| Application console errors | PASS | No CORS/bootstrap failure observed after correction. Default decorative mode retains Three.Clock deprecation and GPU shader warnings; storage errors originate in a Chrome extension and are mirrored against the page URL. The console is not claimed to be universally warning/error free. |

| Stack | Actual visible project pair, desktop and mobile |
| --- | --- |
| Frontend | Krisefikser; Marketplace Full-Stack Project |
| Backend | Healthcare Interoperability Showcase; Krisefikser |
| Databases | Healthcare Interoperability Showcase; Marketplace Full-Stack Project |
| Integration | Healthcare Interoperability Showcase; Network Programming Coursework |
| Systems & Mobile | Mobile Application Development; C++ Coursework |
| Workflow | Krisefikser; Marketplace Full-Stack Project |

Screenshots and raw investigation output remain ignored under
`studio/.sanity/release-review/`. Earlier localhost automation timeouts were
resolved on December 14 using the normal browser API; no browser security barrier
was bypassed. The pending release sequence is in
[CMS operations](CMS_OPERATIONS.md#release-readiness-review---2026-12-14).

## Initial release readiness review - 2026-12-06 (superseded)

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

These were the initial blockers. The current [CMS operations](CMS_OPERATIONS.md#release-readiness-review---2026-12-14)
records the subsequently applied CORS changes, owner-verified environment values
and approved branch strategy. Merge and Production deployment still await approval.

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

## Earlier Phase 2 acceptance evidence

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
