# DNA OS — Production Verification Report (LLM Core)

> **READ ONLY.** No application code, configuration, registry, database, or deployment
> was modified to produce this report. No redeployment was performed.

## 1. Verification scope

- Release commit: `2fb334f6` (`feat(cognitive): integrate gated two-round external AI interpretation and evidence-grounded weather responses`)
- Deployment ID: `2c739d81-3f1c-4a34-92e3-321a1ef6c834`
- Worker Version: `9efda052-4ce0-4e3e-9e07-a4636889d0b8`
- Branch for this report: `feature/llm-core-20261224-004829`
- Report date: 2026-12-24

### Access limits

- Production database access was not available during this verification (allowlist block, consistent with prior production verification reports).
- No live production endpoint was queried by this agent.
- External AI execution could not be independently invoked or observed in production.
- Therefore, all "production execution" claims below are marked UNVERIFIED unless supported by repository evidence.

## 2. Results summary

| Check | Result |
|---|---|
| Deployment | PASS |
| Weather End-to-End | FAIL |
| External AI Execution | UNVERIFIED |

## 3. Test inputs and actual responses

Status: **NOT RECORDED in this repository.**

- No production test input/output artifacts were found in the repository for this deployment.
- No production endpoint was queried, so no actual responses were captured by this agent.
- Local test files exist (`tests/weather-*.test.ts`, `tests/weather-location-time*.test.ts`, `tests/llm-interpreter.test.ts`, `tests/llm-workspace-weather.test.ts`) but they are unit/integration tests with mocked dispatchers and do not constitute production responses.

Conclusion: original test inputs and actual production responses are **UNVERIFIED / not available**. The owner must supply them for reconciliation. This agent did not fabricate inputs or responses.

## 4. Observed incorrect routing

Owner-reported observation: incorrect `partner.find` and `job.list` routing during the weather / external AI flow.

- This observation is recorded as reported by the owner. It was **not independently reproduced** by this agent (no production access, no redeployment).
- Root cause is **not assumed**. Investigation is limited to locating the code paths where these commands are dispatched.

Routing locations in the repository (commit `2fb334f6`):

| File | Function / context | Line | Command dispatched |
|---|---|---|---|
| `cognitive/pipeline.ts` | `fetchForSituation` — identity branch | 1880 | `dispatchList("partner.find", { keyword: who })` |
| `cognitive/pipeline.ts` | `fetchForSituation` — job filter branch | 1907 | `dispatchList("job.list")` (filtered by name) |
| `cognitive/pipeline.ts` | `fetchForSituation` — job target branch | 1915 | `dispatchList("job.list")` |
| `cognitive/pipeline.ts` | `answerExternalFact` (company-info path) | 846 | `dispatch("partner.find", { keyword: q })` |
| `cognitive/pipeline.ts` | `answerExternalFact` (named entity path) | 870 | `dispatch("partner.find", { keyword: name })` |
| `app/api/chat/_lib/questionPlan.ts` | `resolveComponent` — `partner-list` topic | 120 | `dispatcherTableResult("partner.list", {})` |
| `app/api/chat/_lib/questionPlan.ts` | `resolveComponent` — `job-list` topic | 122 | `dispatcherTableResult("job.list", {})` |
| `app/api/chat/_lib/questionPlan.ts` | `resolveComponent` — `partner-dossier` topic | 105 | `timelineResult` (uses `partner.find`) |
| `app/api/chat/_lib/questionPlan.ts` | `resolveComponent` — `debt` topic (named) | 100 | `timelineResult` (uses `partner.find`) |
| `cognitive/executor/index.ts` | executor case | 163–164 | `dispatchToData("job.list", {})` |
| `cognitive/executor/index.ts` | executor helper | 222 | `dispatchToData("partner.find", { keyword: query })` |
| `cognitive/executor/index.ts` | executor helper | 288 | `dispatchToData("job.list", {})` |

Weather-specific external AI entry points (gated, commit `2fb334f6`):

| File | Function | Lines |
|---|---|---|
| `cognitive/pipeline.ts` | `runCognitiveCore` gated weather block | 1232–1275 |
| `cognitive/weather-grounded-answer.ts` | `answerGroundedWeather` | 1–200 |
| `cognitive/weather-evidence.ts` | `interpretAndResolveWeather` | 172–185 |
| `cognitive/weather-evidence.ts` | `resolveWeatherEvidence` | 30–168 |
| `cognitive/llm-interpreter.ts` | `interpretWithLlm` | 97–200 |
| `cognitive/llm-interpreter.ts` | `parseInterpretedIntent` | 23–95 |

## 5. Expected behavior versus actual behavior

### Expected (per code intent)

- Weather questions matching `WEATHER_PATTERN` with `allowGroundedWeather === true` and a valid gateway context should route through `answerGroundedWeather` (external AI interpretation round 1 + round 2), then render a verified weather answer. No `partner.find` or `job.list` dispatch should occur on this path.
- Business questions should route through the deterministic reader paths (`partner.find`, `job.list`, etc.) only when the question frame resolves to those topics.

### Actual (owner-reported)

- Weather End-to-End: FAIL.
- Observed incorrect `partner.find` and `job.list` routing (see Section 4). Whether this occurred on the weather path, the business path, or both is **not verified** (no production trace captured).
- External AI Execution: UNVERIFIED (could not be invoked or observed).

## 6. Last verified development checkpoint

- Commit: `2fb334f6` (HEAD of `feature/llm-core-20261224-004829` at verification time).
- Local test files present for the affected modules (unit/integration, mocked): `tests/weather-evidence.test.ts`, `tests/weather-grounded-answer.test.ts`, `tests/weather-location-time.test.ts`, `tests/weather-location-time.integration.test.ts`, `tests/weather-central.test.ts`, `tests/llm-interpreter.test.ts`, `tests/llm-workspace-weather.test.ts`.
- These tests pass/fail status at this checkpoint was **not re-run by this agent** for this report; their last-run result is not recorded here.

## 7. Unresolved conditions and required follow-up work

1. Supply original production test inputs and actual responses for the failing Weather End-to-End case.
2. Capture production traces to determine whether `partner.find` / `job.list` routing occurs on the weather path, the business path, or both.
3. Independently verify external AI execution (gemini/anthropic adapters) against the gated two-round flow; record adapter, latency, and error codes.
4. Root-cause analysis of the routing mismatch is **out of scope** of this report and must not assume a cause; it requires production evidence first.
5. No code, configuration, or deployment changes were made. Any fix requires owner approval and a separate change record.

## 7a. Owner-observed production evidence (recorded 2026-12-24)

Evidence source: owner-observed production tests. These are not independently reproduced by this agent.
No root cause is assumed. Capability discovery, intent resolution, routing, and reference resolution are listed as follow-up investigation targets only.

### TEST 01

- Input: `สภาพอากาศขอนแก่นวันนี้`
- Response: `ขณะนี้ยังตรวจสอบข้อมูลสภาพอากาศไม่ได้ครับ กรุณาลองอีกครั้ง`
- Observed routing: `partner.find`, `job.list`
- Result: FAIL

### TEST 02

- Input: Combined tomorrow and day-after-tomorrow weather questions for Khon Kaen.
- Response: Same weather unavailable message (`ขณะนี้ยังตรวจสอบข้อมูลสภาพอากาศไม่ได้ครับ กรุณาลองอีกครั้ง`).
- Result: FAIL

### TEST 03

- Input: Production verification recording instructions for commit `2fb334f6`.
- Resolved intent: `general_question`
- Observed routing: `job.list`
- Intent resolution: FAIL
- Unsupported-command response: PASS
- External AI execution: UNVERIFIED

### Follow-up investigation targets (not confirmed root causes)

1. Capability discovery — whether the weather capability is registered and discoverable at runtime.
2. Intent resolution — whether `general_question` resolution for the recording input is correct.
3. Routing — why `partner.find` and `job.list` appear on the weather and recording paths.
4. Reference resolution — whether the external AI interpretation references resolve to the intended commands.

Existing source and line references in Sections 4 and 5 are preserved unchanged.

## 8. Dimension status (reconciliation with Knip audit)

- Source existence: EXISTS (all referenced files present at commit `2fb334f6`).
- Registry status: see prior Knip classification report (90 files; 9 RETIRED, 84 registered active, 6 unregistered).
- Runtime connectivity: UNVERIFIED for production; local unit tests use mocked dispatchers.
- Deployment configuration: PARTIALLY VERIFIED (wrangler/CI configs inspected; live deployment not queried).
- Verified production execution: **UNVERIFIED** for all 90 Knip files and for the external AI flow. Deployment PASS and Weather E2E FAIL are owner-reported results recorded here, not independently reproduced.
