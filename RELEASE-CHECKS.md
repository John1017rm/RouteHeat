# RouteHeat 11.2.2 — Home Screen reliability review

Web build based on John1017rm/RouteHeat main `7de4fd8bf1c8ebc61d0fa7cc1fd153cfe782a2ac` and deployed 11.2.1. Synthetic data on loopback only. No publication, real cloud account, Android build or database migration. These are desktop browser runs, **not** physical iPhone or Android results.

### Measurements

Paired 11.2.1 → 11.2.2 traces, Windows desktop engines, 428 × 926 touch viewport. Individual samples, not p95, guarantees, or device temperatures. Time inside a handler excludes painting and confirmation of a disk write.

| Check | Result |
| --- | --- |
| Today's Target, 6 routes / 15,600 fixes | Chromium at 4× CPU slowdown: open handler 123.3 → 12.5 ms, first animation-frame callback 319.9 → 134.5 ms, longest numeric input handler 7.5 → 0.9 ms. WebKit: open handler 25 → 2 ms, first frame callback 67 → 34 ms, longest input handler 3 → 1 ms. A frame callback is not proof of a visible paint. |
| Reopen with 46 archived shifts (92,000 fixes), 203-stop / 6,000-fix draft and eight checkpoints | On repeat launch, navigation to splash dismissal in Chromium 654 → 482 ms and WebKit 820 → 611 ms. Each went from 12 to 4 parses over one million characters. Initial draft opening also improved, 801 → 700 ms and 1006 → 886 ms respectively. |
| Stop processing on that draft | Two consecutive logStop calls, 2 and 3 packages: Chromium 66.5/64.4 → 20.9/12.9 ms; WebKit 86/83 → 36/20 ms. Rechecked all 46 archived routes plus the 205-stop draft with all 6,000 points. Background awards still require more work on potential milestones. |
| Signed-in wake and typing | Mocked cloud and weather services. Over a 6.7-second setup test, four remote reads, 24 redundant uploads and six weather lookups became zero during entry. After closing: one cloud refresh, zero unchanged uploads. This is not a radio, production account or live server test. |
| Hidden maps | After leaving Live and Atlas, 407 Live paths and 3 Atlas road paths fell to zero when hidden, then rebuilt on return. Compared stop IDs, package/location counts, GPS track and gaps. This checks overlay retention, not OS process memory. |

### Regression checks

- Immediate Start retained 26.5 stops/hour, 207 stops, 355 packages and the Expert Ghost after typing. Checked rapid changes, cancel/reopen, numeric focus, the menu, and navigation in both engines. No invisible modal intercepting taps in the tested handoffs. Collapsing a solo Pause/Finish strip now leaves a transparent 66 × 44 control instead of a 404 × 66 background in the Chromium case. Checked shared controls, Basic/Pro, light/dark and saved layouts.
- Prepare and Instant, cancellation, double taps, consecutive stops, auto-departure after a manual completion, and attaching packages to an eligible automatic stop passed. Compared 69 award cases and 1,364 package alerts with previous results. 288 checksum comparisons matched including escaping, Unicode and chunk boundaries.
- Simulated 12 background/return cycles, controller changes, a killed renderer, two windows, a legacy writer and a stale recovery prompt. The spontaneous phone restart did not reproduce. A live finishing writer stayed protected. Silent local write loss plus failed journal showed a save error; journal-only retry recovered 204 distinct stops and 6,000 fixes on reload.
- 17 upgrade, recovery and rollback checks including offline reopen, interrupted rescue finish, preserved GPS gap and exactly one completed 204-stop route. Two incomplete deployments (stale HTML, stale app script) were rejected before accepting a good retry. GitHub Pages-style /RouteHeat/ offline launch checked with 80 shell entries.

### On the iPhone 13 Pro Max, while parked

1. [Back up and install between routes](README.md#back-up-install-and-roll-back-on-the-existing-site). Use your existing Home Screen icon. Verify Settings says **11.2.2**, History is there, and the last route has its GPS trail.
2. Open Settings and the bottom tabs immediately after launch. Type targets quickly, cancel and reopen. Check the Route arrow hides the whole bar and brings it back. Check real stop confirmation and local save separately on the next shift.
3. If the splash screen returns during a route, use **Resume route** in that same installation, **not Discard draft**. Verify the count, packages and map. Do not take over another window unless you know it has stopped recording. Do not uninstall, clear site data or force a mid-route update.
4. Note **Settings → Data protection → About this launch**, version, approximate time, whether RouteHeat was foregrounded, and the last screen or action. The browser may supply no cause. Physical iOS memory pressure, heat, calls, background eviction, real GPS and all-day performance remain unverified. Large archives can still cause a pause.

## Historical release checks: 11.2.1 / Android 48 — Reliability review

Based on public main `7fa9a8bde182fbc444d36757ee5c51937d62797b` and the Pages site reporting **11.2.0**. No user routes were used, no telemetry added, and no release was submitted. This is a candidate for parked phone testing, not an assurance against iOS process termination.

| What we tested | Result |
| --- | --- |
| First visible response | On Windows Chromium, 428×926 touch, 4× CPU slowdown, six saved shifts and 15,600 fixes, click to first browser Paint: **History 328 → 17 ms; Atlas 216 → 23 ms; Drive 165 → 30 ms; Settings 456 → 108 ms**. These are individual traces, not p95 or time until all content is ready. Initial History/Atlas processing or the full settings sheet can still take hundreds of milliseconds. |
| Settings on WebKit | Six launches across iPhone 13 and 13 Pro Max viewport profiles, empty and populated. Each opened Settings, scrolled to storage and switched all four tabs. The first Settings click no longer restyled Drive or scanned historic weather. This is the desktop WebKit engine with emulated touch, not Safari running on an iPhone. |
| Stop / tote taps and saves | Six first silent taps created zero audio contexts instead of six. Prepare, Instant, drag-off/cancel, double tap, automatic departure and subsequent manual input tested. With 203 stops and 6,000 fixes, 11 checkpoint serializations per build at 4× CPU: median **12.9 → 1.9 ms**, p95 **16.9 → 4.5 ms**. This is serialization, not full disk latency. GPS sampling and local verification remain enabled. |
| Restart and two-window protection | 12 Chromium integration checks plus four older/no-worker fallback checks. Killed renderer + restored session receipt: Resume reclaimed the draft. A genuine duplicate with a copied receipt could not claim it; a displaced writer could not replay an older lifecycle save. Handoff re-read a 204-stop draft instead of writing the old 203; a finished route was not resurrected. When the previous client or session cannot be verified, a recovery prompt is **intentional**. A still-live finishing writer remains protected; interrupted post-rescue finish recovered the exact offline draft and then finished exactly once. The 17-check previous-version upgrade/offline/rollback suite passed. |
| Recovery memory and disk pressure | Checkpoint pruning keeps the highest-stop, richest-track and recent entries using metadata and a cursor, not an in-memory array of all old GPS snapshots. In a 16-write retention test, 16 bulk reads containing 91 full records became zero, with identical retained snapshots (not zero disk reads). 80 normalized recovery-selection cases matched the published result, including a split 203-stop / 6,000-fix draft, stop deletions, exact gaps and incompatible geometry. A failed mirror plus failed journal did not claim success; journal retry and reload restored 204 unique stops and all fixes. |
| Drive layout | A six-scenario drawer test covered Basic/Pro, steady/scroll, saved arrangements, keyboard, Pause/Resume and cancel Finish. All 216 dial geometries passed. Minimum tested key target 44 px. No GPS or data permission changes. |

**Parked iPhone check (do not reinstall):** back up between routes per [README](README.md). Verify Settings says **11.2.1**. On three separate openings of the same icon, tap History, Drive or Settings as soon as the dashboard appears; check both the first response and when content finishes loading. In a disposable test shift, record a stop, background/return, then close/reopen the same window. Verify the exact stop and package count, tote and map. Resume a valid draft; never discard it as troubleshooting. A legacy or unverifiable owner may require closing the other window, choosing **Load latest & take over**, then **Resume route**. If counts differ, stop and preserve the device and backup. The app cannot determine whether heat, memory pressure, or another iOS condition restarted the user's phone session. No physical iPhone thermal, speaker or OS crash measurements were available.

**Android:** release name **11.2.1**, version code **48**; keep the same app and closed testing track. Install as an update between routes. Old build 47 did not provide enough evidence to silently reclaim a fresh abandoned lease: the parked handoff above is the safe fallback. The packaged site works offline; permission prompts, file export and background lifecycle remain platform-specific. In an Android 17 emulator (System WebView 149, airplane mode), the installed 47→48 update retained the 203-stop route, known GPS gap, all 6,000 fixes, package/location counts, tote and finished history after parked handoff. All four tabs opened. An on-demand web-version check correctly reported unconfirmed while offline. This was not a physical Android phone or a Play-delivered installation.

## Historical release checks: 11.2.0 — Hands-free Drive & Route Moments

**Local release candidate for a parked phone trial.** Source: current public main `3ad8cc15ca52abe5d0f5c14a3c0c5a9e159c39f7`. The live site's HTML and worker both identified 11.1.3; all 74 URLs in that worker's precache manifest were fetched successfully. That verifies the published site, not the worker or disk state on a particular iPhone. Nothing was pushed to GitHub or a store.

| Check | Result / scope |
| --- | --- |
| Basic vs Pro | Tested fresh choice, remembered mode, start, pause/resume, cancel/finish, recovery, History recap, deep links and existing Pro layouts. Choosing a mode alone did not request GPS or create a route. Unknown Basic goals/packages stayed unknown after finish and reload. |
| Automatic stop counting | 15 deterministic/browser checks, including a 203-stop route with 6,000 fixes. A continuous 60-second dwell followed by departure added one stop at the parked anchor. Short waits, start-of-shift loading, duplicate callbacks, gaps, bad accuracy, pauses and reloads did not create stops. Full mode's Auto/Prepare preferences were unchanged. |
| Route Moments | Tested visible 25% notification, quarter milestones, consecutive multi-stop streaks, nonconsecutive shift totals and prior verified-route records, same-hour update, scrolled Drive, held pointer, reload and late return. Cards required no dismissal, did not intercept events or cover the delivery controls in the tested views. A 100% card did not finish the route. |
| Work done | In a 203-stop/6,000-fix synthetic shift, on 30 foreground ticks Basic avoided all three full Drive/forecast repaints and all 12 stop/location scans present on Full. Busiest-hour results matched 163 reference cases; a dense 203-stop fixture used 1,014 timestamp reads instead of 41,007. In six alternating History month selections over five routes/12,000 fixes, median synchronous work was about 8 ms vs 27 ms in 11.1.3, with identical dates. These are Windows Chromium/model results, not iPhone latency or battery claims. |
| Percentage | The stock prior ribbon showed 85% for 187/220. A specifically customized empty list and a new opt-out stayed off. Known completion, partial, unknown and over-plan remain distinct; missing goals are not 100%. |
| Integrity | 17 same-origin update/offline/parked rollback checks per baseline (11.1.2 and 11.1.3). A 203-stop/6,000-point route with a rescue, known gap and saved preferences survived. An interrupted finish produced precisely one 204-stop history entry with baseline geometry. Original controls and 216 dial geometries were checked. |
| Version diagnosis | Compared same-version, newer published version during a route, and network failure. An active route did not reload or change. A genuine service-worker test served stale index HTML, then in a separate test stale app JS. Both installations were rejected while 11.1.3 still worked offline-capably; a complete retry reached the waiting state without deleting local data. |

**Remaining field test:** use the Home Screen installation while parked for setup. Compare the Basic count with a few known deliveries and one long traffic light; note whether the phone stayed foregrounded and whether GPS was strong. A stationary vehicle is not proof of delivery, and iOS can suspend a web app in the background. For Pro, verify the next top-of-hour event with Route Moments on. No physical iOS, GPS road test or production Supabase sync was performed for this release.

## Previous release: 11.1.3

**Local GitHub Pages candidate, not a physical-device certification.** Mobile touch Chromium on Windows, synthetic shifts only. No external deployment, production route edits, Android or backend changes.

| Area | Checked |
| --- | --- |
| Compact design | At 428 × 926, the tested Steady strip was 44 CSS pixels tall, down from 68.1. Dark Pro and daylight were checked. Optional readings wrap instead of clipping: at 320px and 150% text with all six readings, the strip grows to keep text legible. Six tested states had at least 6.54:1 measured text contrast. |
| What the line means | Completing a stop updates the filled fraction. Active time alone can change the delivery-pace band without changing the filled length. The renderer uses the existing Drive clock and workload totals, with no new GPS watch, network request or periodic timer. It does not checkpoint routes. |
| Preferences | Fresh installs, legacy styles, explicit false, an empty readings list, invalid values, and saved/portable named layouts were checked. Switching a saved Rail to Ribbon originally needed a reload; after correction the final UI suite verified immediate display, hide/show and return to classic with no route changes. |
| Original dial | Prepare, Instant, delayed local write/failure, manual-then-auto departure, cancellation, and rapid deliberate taps checked. The classic layout matrix covered 216 cases without a rim or fallback failure. |
| Site update and recovery | Tested both 11.1.1 → 11.1.3 and 11.1.2 → 11.1.3, including warm offline launch and parked rollback: 17 checks per path. A 203-stop route with 6,000 fixes, a rescue, gap and tote survived. Retry produced one 204-stop finished route, preserving the baseline geometry; the deleted fixture stayed deleted. |
| GitHub project path | On loopback under /RouteHeat/, the service worker cached 74 in-scope URLs. The new ribbon, layout editor and versioned app assets were present. Fresh Drive opened offline with a neutral, empty-route reading. |

**Parked phone check:** after a portable backup and update, open Drive → Layout → Progress display. Switch from your existing style to Pace Ribbon. Try the Pace and Aurora palettes, toggle Soft edge glow, and return to Drive. Verify that the stop total, four location keys and package controls are unchanged. Compare the daylight and night appearance on your actual display; synthetic checks cannot establish outdoor glare, speaker behavior or iPhone thermal performance. Do not use controls while moving.

## Previous release: 11.1.2

**Ready for a parked phone trial, not a claim of physical iPhone certification.** Compared with the existing v11.1.1 main revision `67426acbee95822c83b0d66250ea23c84d562095`. Verification used isolated synthetic data in local Chromium on Windows, mobile viewports and deterministic GPS/audio scenarios. No live routes, production accounts, Android project, backend or public deployment were changed.

| Check | Result and limits |
| --- | --- |
| Hourly Drive update | 12 model/browser checks. Counts include deliveries at the boundary, not later stops when the app returns. Yesterday is preferred only if comparable; an older shift is labeled with its actual date. No match or weak forecast is not invented. Latest reading survives reload; no backlogged alerts. Daylight Standard (390 × 844) and dark Pro (428 × 926) displayed the reading fully below the dial without scrolling. |
| Traffic and delivery timing | 10 groups, including three end-to-end browser journeys. A 75-second wait did not produce a duration; a later confirmed delivery recorded 30 seconds and survived reload. An armed auto stop and an accepted suggestion used their own parked samples. Gaps, pauses, old proximity estimates and unconfirmed traffic were not reported as measured deliveries. GPS alone cannot distinguish a customer from a traffic light. |
| Stop/tote audio | Tested interruptions, lost focus, stale cues, trusted-tap recovery, no-event frozen clocks, mute, volume, and Settings test without a delivery. Native browser tests check Web Audio scheduling; synthetic interruption states are not an actual iOS phone call. No proof of physical output, Bluetooth routing, or background audio is implied. |
| Controls and geometry | Checked Prepare, Instant, recent automatic package assignment, auto departure after manual completion, canceled and rapid presses, Undo, and write failures. 216 synthetic dial layout cases with no rim/fallback failure; minimum measured interactive target was 44 CSS pixels in that matrix. |
| Offline/update/recovery | 17 upgrade checks. A 203-stop active route with 6,000 fixes, a GPS gap, rescue, tote, layouts and audio choices survived the update and warm offline launch. A retried finish produced exactly one 204-stop route with the same compacted geometry as v11.1.1. Parked rollback retained the route and did not resurrect the deleted fixture. |
| Calendar taps | Five saved shifts, 10,000 GPS fixes, five day selections per build. The median synchronous day-click handler fell from 20.6 ms to 7.8 ms. Repeated archive reads went from two per selection to zero; all five route summary recalculations were avoided. Selected days, route IDs and counts matched. This measures a handler, not physical touch latency. |
| First-tab performance | Three simulated cold selections per view with five saved shifts. Median click-to-post-frame opportunity (ms), v11.1.1 → candidate: Drive 50 → 63; History 124 → 110; Atlas 112 → 105; Live 12 → 2. Samples were noisy; these are not blanket speedups or iPhone p95 results. History/Atlas remain the longest first opens. No continuous audio probe or added GPS watcher. |

**Take this parked test on the iPhone Home Screen installation:** between routes, back up and update as described in the README. Use Settings → Feedback → Sound check. Take and end a real call, then try Test sound once without minimizing the app. Repeat after switching to Messages and back, and after a notification. Note whether the sound came out of the phone, van or Bluetooth device. At the next hour on a real shift, check the displayed time, comparator date and finish range when it is safe. No phone interaction while moving. OS suspension, thermal performance and real-world traffic classification are not certified.

## Previous release: 11.1.1

**Parked phone trial: GO. Physical iOS restart cause: not established.** Baseline: existing GitHub main `c97704d4807a7bbcd8d07fe0aacc8e10534b70cf` and deployed `routeheat-v1110-r1`. No external publication, production account writes, telemetry or Android changes.

### Navigation: where the time went

Cold first selections in a 428 × 926 touch Chromium viewport on Windows, three selections per tab per dataset, local server, external network blocked. Populated case: five saved routes and 10,000 GPS fixes. Median times in milliseconds; the frame callback is a **paint-opportunity proxy**, not physical screen latency or time until every secondary tile finishes.

| Populated first tap | Handler v11.1.0 → v11.1.1 | Next frame v11.1.0 → v11.1.1 |
| --- | --- | --- |
| History | 61.6 → 0.8 | 132.8 → 48.0 |
| Atlas | 56.6 → 0.7 | 93.5 → 33.1 |
| Drive | 34.3 → 0.9 | 35.9 → 37.8 |

Drive’s next frame did not improve in this sample. Median startup-ready across these populated runs was 457 → 444 ms; neither measurement proves an improvement on hardware. Original traces identified synchronous award/history/Atlas work even with GitHub completely out of the path. Rapid selections leave the last tab active; previously hidden Atlas canvas pixels are released and reconstructed with the same position, filter and zoom. The page does not open release notes automatically after startup.

### Reliability and instrument checks

- **Real-time gauge:** 22 browser checks across six styles. With 12 stops over 30 minutes the old reading still showed 24.0 after a synthetic minute without a new stop. New reading: 23.2 stops/hour, matching active time. A subsequent stop increased the number and arc. Pause, resume, off-tab catch-up, above-goal pace, reduced motion and stale/empty states exercised. The instrument tick adds no route write.
- **Chart:** on-demand model looked at at most 24 stop records to display 12 bars on a 10,000-stop fixture. Six test groups covered the data sources/unknowns, two themes, paging, offline, focus restoration, 200% text, empty shift and movement dismissal. This measures the stationary **van**, not walking or doorstep time.
- **Storage:** independently summed UTF-8 JSON byte lengths in native IndexedDB (including emoji): both versions reported exactly 169,114 bytes. New measurement used three cursors in one read-only transaction, without fetching all checkpoint bodies as an array. Valid drafts with GPS were recovered and a checksum-tampered snapshot was rejected. These changes lower avoidable memory use; they do not prove the cause of an iPhone restart.
- **Update/offline:** a fully cached v11.1.0 installation could reuse 48 exact, versioned assets: 20 network candidates instead of 68; a missing required new file prevents activation. Tested fresh offline-capable installation and the populated same-origin update. All 6,000 active GPS fixes, stops, rescue and named layouts survived a simulated interrupted finish. Finishing produced exactly one 204-stop route; its compacted trail, GPS gaps and stop geometry matched a genuine v11.1.0 finish of the same fixture. Offline chart and local cloud SDK loaded (remote sync still requires connectivity). Parked rollback to 11.1.0 retained the finished route, named layouts and prior deletion.
- **If the logo returns:** this signals a new document startup rather than an ordinary in-app tab change. The Settings note reports what the browser knows; it does not infer a crash or low memory. For a physical report, note whether you had just unlocked, switched apps, applied an update, or opened Atlas, plus the version, last saved stop and exact launch message. Do not clear storage or uninstall.
- **Carry-forward checks:** 38 asset/model/syntax checks, the 216-case curved-dial and fallback matrix, 16 accessibility/input cases, eight Steady/tote scenarios, the 203-stop interaction/false-save suite, and a genuinely fresh start + stop + tote + reload passed against the closing build. These are browser checks, not long-shift thermal or battery tests.

### Archived: 11.1.0 release checks

**11.1 decision: passes the local web gates for a parked phone trial.** Built against existing GitHub main `4f0fcaa4e18228f79f8667f642468988ba1f0db3`; the live Pages worker identified itself as 11.0.0. Tested in desktop Chromium with synthetic routes, touch input and mobile viewports, not on physical iOS or Android. No external deployment or user route data was involved.

| Change | Verification |
| --- | --- |
| Slim Steady progress | At 428 × 926 the detailed panel measures 68.1 CSS px tall, down from 103.8 in the first detailed prototype (not the old minimal v11.0 bar). At 375 px it is 66.8 px. Stops, locations, packages and known remaining work still have separate labels. Tested rescues, handoffs and missing counts; no denominator invented. Expanded route tools did not cover text in the tested phone widths and enlarged text settings. |
| Curved dial | 216 combinations: 320/375/428 widths, two entry modes, six dial skins, Large/XL and three text scales. All 48 normal in-dial configurations fit; the other 168 used the checked below-dial fallback. The curved-boundary test sampled the key faces and text, allowing for the key base. Minimum clearance to the painted inner rim was 13.17 CSS px; the pace unit and package heading had at least 5.86 px between them. All tested package buttons met 44 × 44 px. Only the four location keys intentionally sit outside. |
| Feedback | Contact gives a depressed face; dragging off or cancelling did not log a stop. Prepare, Instant, More, Undo, package edits on an eligible automatic stop, and manual followed by automatic departure passed. Prepared counts appear once. Tote 1 → 2 confirmation stays within the tote control and dismisses itself. |
| Saved layouts | Save/use/rename/replace/delete, cancellation, quota failure, reload, and a real portable-backup export/import were tested. Nine local layouts plus two incoming preserved all local layouts, added one, explained the skipped one in Preview and restored all three backed-up routes. The original backup file was unchanged. |
| Route integrity and update | 38 earlier model/asset/cache/syntax checks passed. A populated 11.0 → 11.1 same-origin upgrade retained 203 stops, 6,000 GPS fixes, tote, rescue, history, deletion and settings. Cached offline use added a stop; an interrupted finish recovered exactly one 204-stop route. |
| Accessibility | 132 scored contrast samples met their measured text thresholds (2 hidden and 6 complex samples not scored). Keyboard/input, reduced motion, simulated safe areas and both unit settings passed in the browser. Native VoiceOver/TalkBack and physical-phone latency remain open checks. |

In an intermediate touch benchmark the late-shift case delivered all 20 touches to their controls, with p95 pressed-style paint opportunity of 17.9 ms (11.0 baseline 16.9 ms). Release to successful local mirror write was 36.0 ms vs. 17.5 ms in that small sample; it is **not** evidence of faster saving. The final build shares the package tally between the progress strip and the stats to avoid an extra stop-list scan. No physical display, thermal or storage-latency claim is made. Use the parked acceptance checklist below.

## Archived: 11.0.0 verification

**Decision: passes the automated web release gates; suitable for a parked device trial. Physical-phone performance, iOS suspension and native screen-reader sign-off remain open.** Nothing in this package publishes a release.

Baseline: existing Pages build v10.2.1 and repository main at `a9078b7dc8bf92e44b4ffc0470464c30c0c228d8`. Same-origin upgrade and offline tests used isolated synthetic records; no live driver or cloud data was edited. Only interact with RouteHeat while safely parked.

## What was measured

Windows, Intel Core i5-13450HX, Chrome 158.0.8127.37 in headless touch emulation, 428 × 926 CSS px. Same early-shift (1 stop/8 GPS fixes) and late-shift (203 stops/6,000 fixes) fixtures, populated history, and 20 alternating location/package touches per condition. Ten package completions per condition exercised real device-store writes.

| Scenario | Corner/package touches reaching their control | p95 contact → visible-style paint opportunity | p95 release → successful local mirror write |
| --- | --- | --- | --- |
| v10 early | 18/20 | No distinct pressed style detected at sample | 27.1 ms |
| v11 early | 20/20 | 18.8 ms | 10.8 ms |
| v10 late | 16/20 | No distinct pressed style detected at sample | 44.6 ms |
| v11 late | 20/20 | 17.4 ms | 22.4 ms |

A lifetime-award overlay intercepted the missed v10 inputs. The candidate keeps it off active Drive. The feedback measure samples a changed pressed style on the second animation frame after a real browser-dispatched touch; it is **not** physical screen scan-out. The save column measures a successful local mirror write, not cloud sync or end-to-end remote persistence. Separate fault tests exercised IndexedDB fallback. Small samples are useful for isolating regressions, not a promise of sub-100 ms latency on phones. In a separate 32-fix replay, full track scans fell from 30 to 2 with the same accepted points and gap decisions.

## Functional and accessibility scorecard

| Gate | Result |
| --- | --- |
| Favorite dial | Reproduced Command 9, large dial, corner locations and in-circle packages using synthetic data. Light/dark × normal/Pro captures before and after. All four kept the 272 × 272 dial at the same position, with matching location and package targets. |
| Intentional controls | Prepare 3 locations + 4 packages changed no stop until Finish, then added exactly one. Instant finished once on the package tap. More, Undo, Tote, slide-off, pointer cancellation, keyboard, double tap, and rapid distinct actions checked. |
| Automatic stops | Geolocation-driven departure consumed the armed corner count; adding packages to an eligible recent automatic stop updated that stop. Departure after manual completion did not make a second stop. |
| Save truth and quota pressure | Stale mirror readback and simultaneous store failures did not claim success. History survived. A successful alternative write recovered after reload. A late acknowledgement did not supersede a newer action's status. No physically full iPhone was tested. |
| Upgrade, offline, interrupted finish | Populated v10 upgraded on the same origin; the v10 worker's activation request was refused during the active shift. Stops, totes, saved preferences, track geometry, existing history and a prior deletion survived reload. The cached v11 shell worked offline and logged a stop with no GPS. Interrupted the IndexedDB finish-intent transaction after a rescue, reloaded and retried: exactly one 204-stop finished route, no resurrected draft or deleted record. |
| Fresh start, GPS and lifecycle | Fresh install with no GPS: stop and tote persisted after simulated page exit/return and reload; no invented coordinates. This is not iOS suspension, permission revocation testing, or a guarantee of GPS capture in the background. Uncached map tiles may be unavailable offline. |
| Shift Receipt | Finish and reopened History agreed on the event ribbon and totals. Fixture: 178 planned + 30 rescue − 5 handed off = 203 delivered stops, 241 locations, and 585 counted packages across 182 stops. Unknown packages stayed unknown. Known GPS gaps were preserved. |
| Contrast and layout | 134 candidate text/background samples met their AA text-size thresholds in the sampled states, vs. 5 below threshold in v10 (2 disabled). Two hidden and four complex/unscored candidate samples were excluded. Widths 320/375/428/768, enlarged text and long labels exercised; narrow fallback did not replace the normal phone layout. |
| Input and accessibility | Browser keyboard/accessible-role checks, reduced motion, simulated safe-area insets, and both unit settings passed. Results cover sampled states, not an accessibility certification or a physical VoiceOver/TalkBack session. |

## Final physical checks before relying on it for a shift

1. **iPhone 13 Pro Max:** while parked, back up, upgrade between routes, verify History and layout, compare normal/Pro in daylight and dark, and confirm the four location corners and in-circle package buttons. Try Prepare, Instant, drag-off, VoiceOver, larger text and reduced motion. Repeat on an Android phone in its browser; this is not a new Android package.
2. On a disposable sample route, try a stop with connectivity unavailable, wait for local confirmation, reopen while offline, and inspect counts. On returning online, distinguish sync from device save. Test permission loss and return, and a screen-lock/background cycle. Do not simulate storage pressure by filling your personal phone.
3. Reopen a finished sample receipt from History. Check plan changes, totals, package coverage and gaps; verify earlier routes still open. For a physical latency check, record the press and first visible response with a high-frame-rate external camera and report sample size, device, browser and thermal conditions separately from local-save latency.
4. **Stop/go rule:** if a stop disappears or duplicates, a failed save says saved, or the normal phone layout moves the favorite controls, do not roll it out. Preserve the backup and follow [rollback instructions](README.md). Do not clear site data as troubleshooting.
