# RouteHeat 11.0.0 • Web release checks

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
