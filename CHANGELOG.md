# RouteHeat changelog

## 11.0.0 — Precision in Daylight

- **Drive:** immediate visual contact feedback with activation on release, separate corner/package/center actions, and a compact last-action line. It distinguishes a count change, a confirmed device write, and an unsuccessful save. Cloud sync is independent. Prepare, Instant, recent-auto package attribution, and existing Undo rules remain available.
- **Layout:** no new preset to learn or preference migration. The four corner location choices and in-dial package controls retain v10 geometry on the reference phone layout. Daylight uses ink, ivory and teal; the dark instrument keeps its charcoal finish. Shared controls and labels get clearer selected, focus, disabled and error states. Routine celebrations no longer intercept the active dial.
- **Reports:** the finish screen and History use the same Shift Receipt. It shows plan changes, actual delivery totals, what the driver did or did not count, and a route ribbon with available recorded events and known gaps. A comparison appears only for a sufficiently similar route.
- **Long shifts and recovery:** GPS track updates can reuse a validated last point without rewalking the entire route for each fix. Unsafe or gapped geometry retains the conservative fallback. Update activation is guarded between routes. Storage-pressure handling prioritizes the active checkpoint without discarding finished-route history to make space.
- **Scope:** no new account, telemetry, permissions, backend schema, Android build, or Play Store changes. Existing route and settings formats are retained.

See [release checks](RELEASE-CHECKS.md) for measurements and exclusions, and [README](README.md) for upload and rollback.

## 10.2.1 and earlier

See the versioned historical notes in [README](README.md).
