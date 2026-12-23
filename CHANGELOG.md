# RouteHeat changelog

## 12.0.2 — Recent pace and route updates · web candidate

- Pace Ribbon: use up to 10 active same-phase stop intervals for rate, label and pace color. Add Very fast at 125% of goal. Preserve the whole-shift dial, progress, saved choices and other palettes.
- Route Moments: distinguish positive, caution and neutral intervals and hourly updates with short cues, directional artwork, compact and full presentations, comparison times and parked previews. Suppress obsolete sounds after a newer stop or undo.
- Performance: keep optional history analysis outside the delivery tap. Reuse road timing totals without constructing map paths for live notices. Skip work between eligible comparisons and defer distant settings sections.
- Web only. No database, permissions, app store or live map feature change.

## 12.0.1 — Startup and responsiveness · web candidate

- Stopped pending neighborhood work from restarting on sign-in and on its own success notifications. Retry one pending item explicitly. Do not rebuild already finished GPS trails to save optional enrichments.
- Quieted weather and background sync during launch, navigation, Settings and target entry. Removed an archive write triggered by opening History. Defer distance/load calculations and avoid forced layout for an inactive keypad.
- Kept delivery cancellation and duplicate guards separate from native tabs and menus. Deferred touch-opened Settings focus until after the first paint.
- Bounded archive fallback attempts, verified mirror readback and handled synchronous storage exceptions as failed transactions. Kept route failures separate from optional snapshot errors.
- No deployment, app-store changes, schema changes or new layout.

## 12.0.0 — The driver’s instrument · web release candidate

- Added a memory-only Practice route accessible in Settings, with familiar controls, a separate receipt, clear exit and no permanent delivery or cloud writes.
- Reworked the dial, tactile stop/location/package controls, progress, safe interaction states, Live, bottom navigation, Settings, reports, History and Atlas styling. Added a break-time estimate, searchable archive and recent pace chart.
- Added parked full-screen, timed and silent Route Moments, original audiovisual cues and artwork, independent category controls, custom thresholds, private indexed repeat visits and receipt highlights. Related events share a single presentation. Undo and adjusted rescue plans reconcile previous thresholds.
- Prevented duplicate GPS watchers after a retry. Reduced repeated archive work at startup, layout reads, unnecessary badge calculations and late-shift journal work. Measured faster tab response but not a uniform speedup.
- Updated launch and recovery presentation, version status and offline integrity verification. Added portable backup coverage for Moments and mute preferences. Existing storage scope, checksums and writer protections remain in place.
- No Android, database, billing, telemetry or production changes. See RELEASE-CHECKS.md before use.

## 11.2.2 — Web performance and stability

- Keep history matching, Ghost previews and forecast work off the numeric input path. Starting immediately uses the current targets. Closing the form cancels pending preview work.
- Reuse exact, validated history values within startup reconciliation. Verify checksums in bounded chunks compatible with existing saves. Retain the active checkpoint ring, finished-route checks and writer protections.
- Limit automatic cloud refresh and weather work while a route or setup is in progress. Compare saved content before uploading matching cloud copies; keep manual sync and explicit edits separate.
- Reuse historical package records and award totals on routine stops. Release inactive map overlays and rebuild them on return without changing recorded positions.
- Remove the empty full-width surface behind the collapsed Route control. Keep the chevron, expanded buttons, shared controls and existing dial layout.
- Web only. No new account, permissions, database version, GPS policy, Android bundle or store change.

## 11.2.1 — Faster taps and safer route recovery

- Bottom navigation gives an immediate destination cue while heavier history and atlas content prepares. Only build secondary History summaries when needed.
- Open Settings without restyling Drive or scanning historic weather. Load device storage and deletion details when their sections appear; keep normal keyboard and touch activation.
- Do not start Web Audio on a silent navigation tap. Route start, recovery, stop/tote feedback and the sound test retain their audio paths.
- Reuse unchanged GPS packing at checkpoints, avoid unnecessary cloud queue reads, and skip hidden ghost/duplicate Drive readings. Keep verified saves, retry behavior and the existing dial geometry.
- Verify route ownership on recovery. A displaced writer cannot overwrite a newer draft during delayed saves; discard requires a separate confirmation.
- Avoid reading the whole ring of GPS checkpoints into memory just to prune it. Keep the richest compatible geometry and explicit stop reductions during recovery.
- Compact, collapsible route controls keep Resume accessible on break. Location keys use an ice-blue palette with a checked selected state. No rearrangement of location or package buttons.
- Matching Android closed-test build: 11.2.1 (48). No remote database or permission changes, new tracking or external publishing.

## 11.2.0 — Hands-free Drive & Route Moments

- Added a reversible Basic/Pro experience choice. Basic uses a foreground GPS standstill of at least a minute and confirmed departure to count estimated stops, with no package inputs or stop plan.
- Restored no-scroll hourly heads-ups, quarter-plan milestones and verified multi-stop streaks and personal-best shift multi-stop totals in Drive. A full plan is not an automatic route finish.
- The stock Pace Ribbon includes percent complete. Custom readings remain selectable.
- Added an on-demand installed/published version comparison and a service-worker install guard for partially uploaded releases.
- Reduced repeated busiest-hour scans and calendar month navigation work. No additional location watcher, fleet telemetry or backend migration.

## 11.1.3 — Pace Ribbon

- Added a compact option above the Drive dial. The fill represents stop-plan completion, while the delivery pace label compares stops per active hour with the driver's route goal.
- Appearance, glow and optional readings can be changed in Drive Layout and saved with a named layout. An explicit classic progress style or hidden progress display is preserved.
- Carries forward 11.1.2's hourly check-ins, delivery-supported clock timings and Home Screen sound recovery. No new backend, Android build or GPS permission.

## 11.1.2 — Hourly check-ins, sound and delivery timing

- Added a nonblocking, clock-hour check-in to Drive, with comparable local-time stop counts and a supported finish forecast. The most recent check-in is available without interaction.
- Unified tone playback so interrupted stop and tote sounds can recover on foreground return or a normal parked tap. Stale cues are discarded. A Settings sound check renews the connection without recording a delivery.
- Separated stationary-van evidence from delivery-supported time on the clock and chart. Stops, packages, auto-completion and saved layouts retain their existing meaning.
- Reused the visible History summaries when selecting a calendar day instead of reading the archive twice and recalculating every route.
- No new GPS subscription, backend changes, Android upload or mid-route update requirement.

## 11.1.1 — Speed and reliability

- Prioritize bottom-tab selection; defer hidden or secondary panels, history archive creation and initial Live map work. Reclaim the offscreen Atlas hotspot canvas while preserving map filters and position.
- Added a version to the launch screen and a local, browser-reported launch note in Settings. Removed the automatic release-notes interruption. The same cloud SDK is bundled locally under its MIT license; no CDN is required for the cached shell.
- Live pace number, ring and goal indicator now share the active-time clock; the ring extends above goal and works on the heritage styles. No additional GPS watcher or save operation.
- The stop clock opens a bounded, offline chart with distinct measured/estimated/unknown time and inter-stop intervals. No route migration or backfill.
- Reduced unnecessary snapshot retention, repeated history processing, and allocation while measuring storage. The original verifications, recovery copies and checkpoint/finish guarantees remain in place.

## 11.1.0 — The Driver’s Instrument

- Removed the fixed green/amber Pro frame. The pace ring carries the glow; location and package keys gain raised faces and a visible depressed state. The pace label has dedicated space away from dial markings. Reduced motion retains press contrast without the travel animation.
- Restyled the stop clock as a compact chronometer with its actual GPS state. A parked tote confirmation is brief and nonblocking. Prepared stop instructions no longer repeat what the driver just armed.
- Added distinct stop, location and package totals to Steady progress. The display distinguishes counts from plans and unknowns. No change to delivery accounting or stop-detection rules.
- Drive → Layout → **My layouts** saves up to ten named configurations. The library is included in the existing portable backup workflow; importing an older backup does not reset it. No Android or backend change.

## 11.0.0 — Precision in Daylight

- **Drive:** immediate visual contact feedback with activation on release, separate corner/package/center actions, and a compact last-action line. It distinguishes a count change, a confirmed device write, and an unsuccessful save. Cloud sync is independent. Prepare, Instant, recent-auto package attribution, and existing Undo rules remain available.
- **Layout:** no new preset to learn or preference migration. The four corner location choices and in-dial package controls retain v10 geometry on the reference phone layout. Daylight uses ink, ivory and teal; the dark instrument keeps its charcoal finish. Shared controls and labels get clearer selected, focus, disabled and error states. Routine celebrations no longer intercept the active dial.
- **Reports:** the finish screen and History use the same Shift Receipt. It shows plan changes, actual delivery totals, what the driver did or did not count, and a route ribbon with available recorded events and known gaps. A comparison appears only for a sufficiently similar route.
- **Long shifts and recovery:** GPS track updates can reuse a validated last point without rewalking the entire route for each fix. Unsafe or gapped geometry retains the conservative fallback. Update activation is guarded between routes. Storage-pressure handling prioritizes the active checkpoint without discarding finished-route history to make space.
- **Scope:** no new account, telemetry, permissions, backend schema, Android build, or Play Store changes. Existing route and settings formats are retained.

See [release checks](RELEASE-CHECKS.md) for measurements and exclusions, and [README](README.md) for upload and rollback.

## 10.2.1 and earlier

See the versioned historical notes in [README](README.md).
