# RouteHeat 12.0.2 — Recent pace and route updates

RouteHeat is a mobile-first delivery log and pace instrument. The dial shows **delivery stops per hour**, not driving speed. Only interact with RouteHeat while safely parked.

## What’s new in 12.0.2

- **Two time scales, one dashboard.** The dial stays on shift average. The Pace Ribbon uses your last 10 completed stop intervals, or the shorter reliable sample while you get started. Turn on **Recent pace vs goal** and **Recent stops per hour** in Drive → Layout → Pace Ribbon → Ribbon readings. This is a delivery rate, not vehicle speed.
- **Hear the difference.** Open Settings → Route Moments → Try a Moment while parked. Rhythm up rises, Longer section descends, and Your last hour previews a neutral cue. A valid ahead/behind comparison selects the rising/falling cue for live hourly updates. Existing achievements, stop, tote and recording warnings keep their own sounds. The global volume, mute, category controls and reduced-motion preference still apply. Previews do not change route history.
- **Less work on tap.** Saved-road comparisons run between taps in smaller batches and skip unnecessary map geometry. Settings can defer offscreen panels. Delayed interval messages check the latest stop again before playing. Stop logging and the local checkpoint don't wait on any of this.
- The live popups still need a recent, trusted stationary fix. Review missed updates in Today’s Moments while parked. Basic mode remains low-interaction.

**Future idea, not part of 12.0.2:** Active Route Heat Map — color the current route’s trusted GPS line by local delivery pace, with occasional stops/hour labels above the last few segments. Preserve gaps, keep the van speed separate, and do not add map work to Drive taps.

## What’s new in 12.0.1

Performance and reliability only. The dial, tabs, saved layouts, cloud account and database stay in place.

- The app no longer attempts to rebuild old Neighborhood Snapshots as soon as you open it. A completed route can still trigger its own optional report. Use **Settings → Neighborhood Snapshot → Retry next snapshot** between routes, or retry from a saved route. A snapshot is optional Census context, not a checkpoint of your deliveries.
- An optional report failure stays separate from real route warnings. Existing route data isn't repacked for a snapshot. Real storage or recording errors still need attention: keep the app open, make a portable backup while parked, free space outside the app and check the last confirmed count. Don't clear your data, discard an unfinished route or uninstall.
- The app waits for a quiet window before passive sync and weather work. Manual sync and normal route saves remain available. History no longer writes the entire archive simply to calculate pattern labels. Navigation uses the browser's native taps; delivery controls retain their separate slide-off and double-entry checks.

[Update the existing site](#back-up-install-and-roll-back-on-the-existing-site) · [Verification and phone test](RELEASE-CHECKS.md)

## Previous: 12.0.0

This is a release candidate for the existing GitHub Pages installation. **Only interact while safely parked.** RouteHeat does not read your Flex account. GPS, alerts and predictions are aids, not proof of a delivery.

### Try a route without changing your records

1. Between routes, open **Settings → Practice route**. The amber **Exit practice** control confirms that you are testing. For safety, the normal entry point is unavailable while a real draft or another active writer needs attention.
2. Try the eight-stop example or enter your own goal. Choose **Start practice**. Open a tote, try a corner location key, use the package controls and Undo, pause, resume or add a rescue. This uses the real dial, permissions and clock: rapid test taps will give artificially high hourly rates. Practice does not simulate travel. A GPS fix is not needed for a manual count.
3. **Finish practice** opens a temporary receipt. **Exit practice** returns to your usual app. If using compact controls, tap the amber status button or open Settings. A reload, closing the window or an OS restart can end practice. Never use it to record a real shift. Test routes cannot be converted to real work.
4. The practice window has an empty, temporary archive. Practice starts in Pro with a copy of your display and sound choices, or the corner-and-package layout for a first run. Temporary changes, stops, highlights and locations do not update real History, Atlas, records, awards, the recovery journal or cloud. No cloud account starts in practice. Location and map permissions still apply.

### While recording

- **Drive**: a brighter goal marker, fine-scale dial, tactile key faces, compact Pace Ribbon and clearer tab icons. The original four corner keys and package keys stay in their chosen layout. The overview separates local save status from cloud and shows a projected finish with optional break time. Changing the what-if time does not pause your route.
- **Route Moments**: use **Settings → Route Moments** to choose full screen, compact, history only or off. Select frequency, sound and motion by category. The full-screen preset respects your global mute. Use **Try a Moment** while parked. Your highlight list and the Shift Receipt let you review the day without granting credit again. A moving or uncertain GPS reading can suppress the popup. Do not look for one while driving.
- **History**: search the archive, review recent pace and reopen a receipt. Known pauses, handoffs and rescue work are distinct. A nearby GPS cluster is not assumed to be a customer's doorstep.
- Check **Settings → Data protection** for the current build and last launch. If the app restarts, use **Resume route** from that installation while parked. If saving fails, keep it open, free space outside RouteHeat, retry, and protect the draft with a portable backup. A network reconnect alone does not repair a storage failure.

[Back up and update on the existing site](#back-up-install-and-roll-back-on-the-existing-site) · [Release checks, performance and limitations](RELEASE-CHECKS.md) · [Change history](CHANGELOG.md)

## Previous update: 11.2.2

- **Today's Target:** the sheet opens before the optional comparison, Ghost and forecast. Typing no longer rebuilds the prediction on each digit. Start uses the values currently in the fields, even if the preview hasn't caught up.
- **Startup and recovery:** fewer passes over saved history and lower temporary memory use during verification. The previous checksums, checkpoint ring, recovery choices and protections against conflicting windows are retained.
- **Drive:** collapsing Pause and Finish removes the empty full-width background. The Route arrow remains available. Hidden Live and Atlas drawings are released after switching away. Routine stops reuse historical award and package totals.
- **Signed in:** automatic cloud checks are combined and wait while you're setting targets, recovering or recording a route. Matching remote routes no longer need redundant uploads. Intentional saves, deletes, restores and manual **Sync now** remain available. Weather backfill runs in smaller batches.

**If you see the logo again:** while parked, use **Resume route** in the same Home Screen app. Verify the stop count, packages and GPS trail. Do not discard the draft or clear storage. Look under **Settings → Data protection → About this launch** and note the exact wording, version, time and the last screen you used. A logo alone does not identify why the browser relaunched. [Backup and installation steps](#back-up-install-and-roll-back-on-the-existing-site) · [Test results and limitations](RELEASE-CHECKS.md)

## Previous update: 11.2.1

After opening from the Home Screen, bottom tabs acknowledge your selection before doing the heavier work of laying out History or Atlas. Settings no longer rebuilds your dial on open and reads details such as storage when you scroll to them. Ordinary silent menu taps no longer start the sound engine. Long-route local checkpoints skip repeated GPS packing while still verifying the complete snapshot. No new settings, reduced GPS sampling, account changes or layout changes are required.

**If the startup logo reappears mid-shift:** park, use the same Home Screen icon or browser tab that recorded the shift, and choose **Resume route**, not **Discard draft**. Check the restored count, last stop and trail. RouteHeat now distinguishes a provably abandoned session from a still-open writer. If it cannot verify which window owns the draft, it keeps the warning: check other RouteHeat windows, and only take over if you know the other window is no longer recording. Do not clear browser data or reinstall. **Settings → Data protection → About this launch** shows what the browser reported; it cannot diagnose heat or an iOS termination.

**Drive:** the small Route chevron tucks away Pause and Finish without moving the four location keys or in-dial package controls. While paused, Resume is directly accessible. Existing layout styles, Basic/Pro and the Pace Ribbon remain available; the blue corner keys keep their numbers and a visible selected cue.

**Android closed test:** the unchanged separate Android release is **11.2.1 (version code 48)**. Update the same installed app through the existing testing track; the packaged dashboard works offline. The Android app and the iPhone/GitHub site have separate local storage, and platform features (such as file export and permission prompts) still differ. Never uninstall or delete local data to force an update. See [release checks](RELEASE-CHECKS.md) for limitations.

## From 11.2.0: Hands-free Drive & Route Moments

**Pick an experience before the shift.** On an ordinary opening between routes, choose **Basic** for the hands-free GPS dial or **Pro** for the existing full dashboard. You can remember the choice on this device and revisit it in Settings between routes. An active route or recovery takes priority over the chooser. Choosing Basic does not start a route or request GPS: tap **Start** while parked, allow location, and leave RouteHeat visible on the phone in the van. Pause and finish while parked. No microphone, package setup, subscription or backend change.

**What Basic counts:** after travel first arms the detector, at least 60 seconds of continuous, reliable GPS standstill must be followed by credible departure. Each qualifying dwell can add one estimated stop. The stationary clock is time observed in the van, not doorstep time. Poor GPS, iOS suspension, a break or a reload must not count an unseen interval. A long red light can count; a quick delivery can be missed. Basic has no stop goal, fake package total or multi-location entry. Its route can be saved in History. Full Drive keeps your existing layout and Auto/Suggest/manual preferences.

**See the moment without scrolling.** In **Settings → Route Moments & hourly check-ins**, turn on the heads-up display. In visible Drive, at the clock hour it can compare completed deliveries with the same hour yesterday (or a clearly dated comparable shift), and show a forecast when supported. On a planned route look for 25%, 50%, 75%, and 100% milestones. Reaching 100% does **not** finish a route. Full Drive can recognize consecutive multi-location stops and a new high for the total number of multi-location stops on a verified shift, even when they are not consecutive. Cards disappear without a tap; old alerts don't pile up when you return.

**Percentage in the Pace Ribbon.** The default strip now includes percent finished. The previous stock combination (pace + stops left) picks it up on upgrade; a personalized list, including an empty one, stays intact. To add or hide it, open **Drive → Layout → Progress display → Pace Ribbon → Ribbon readings → Percent complete**. With no known plan there is no percentage to invent.

**Check a stuck version.** Under **Settings → Data protection → App version → Check published version**, compare this window with the actual Pages entry point. This only contacts your own site on demand, never automatically reloads an active route, and marks an offline check unconfirmed. The updater also rejects mixed old/new entry files. If you're still running an earlier version without this check: back up between routes, close every RouteHeat window, and reopen the existing icon online. Never clear site data or remove the icon to force an update.

**Performance:** Basic uses the existing GPS stream and delivery writer. History month navigation reuses the calendar data instead of also rebuilding awards and recaps. The busiest-hour calculation uses a moving window for chronological stops. See [verification and known limits](RELEASE-CHECKS.md).

## From 11.1.3: Pace Ribbon

**Pace Ribbon** is a compact Drive progress strip. While parked, open **Drive → Layout**, and choose **Pace Ribbon** in the progress style selector. A fresh installation starts with the ribbon; existing saved layouts, including a hidden progress display, keep their selection.

- **Read the length as stops completed:** 90 of 180 fills half the strip. Pace and package count do not affect its length. A missing plan is not treated as zero or 100%.
- **Read the pace label against your own goal:** completion intervals use active time, excluding breaks. There must be at least two intervals (three reliable stops) in the current phase. A rescue starts a fresh sample. Very fast is at least 125% of goal, Fast pace 103% to under 125%, On pace 93% to under 103%, and Slower pace below 93%. For example, with a goal of 30, the ribbon can show 40.2/h and Very fast while the dial still reads 22.3 overall. Pausing shows Paused.
- **Make it yours:** choose a continuous gradient, splits, or a solid line; pace colors, Aurora, or Ember; and glow on or off. Stop count stays on. Choose any combination of pace label, stops/hour, stops left, locations, packages, and percent. Unselect extras for the smallest strip. These options are remembered with **My layouts**.
- **Parked setup suggestion:** start with Gradient, Pace colors, Glow, Pace and Stops left. Add a reading only if it helps you decide something on shift. Nothing flashes, and no new GPS reading, timer or network service is needed.

## From 11.1.2: Hourly check-ins, sound and delivery timing

- **See how the hour went.** In Settings, enable **Route Moments & hourly check-ins**. During an active shift, Drive keeps the newest check-in available without covering the dial or asking for a tap. It compares completed deliveries at the same local clock hour, preferring yesterday when comparable, otherwise naming the actual comparison date. It can show an estimated finish window when the forecast has enough evidence. iOS does not guarantee hourly callbacks while the app is closed or suspended.
- **Recover stop and tote sounds after an interruption.** Once iOS releases the audio connection, RouteHeat tries to reconnect on return or on your next ordinary parked tap. If needed, use **Settings → Feedback → Sound check → Test sound** while parked. Testing plays the selected stop sound without logging anything. Missed sounds are not replayed. Device volume, output routing and iOS interruptions still apply; the app cannot guarantee audio during a call.
- **Distinguish waiting from a delivery.** A stationary van is not proof of a delivery. Stop Complete can record continuous parked time for the location without an extra tap. Arming a stop while parked can show a live reading. An automatic departure without delivery evidence stays untimed in the chart; older unverified estimates are not treated as measured times. Between-stop travel remains a separate measure. Automatic stop counting itself is unchanged: use **Suggest** to review potential stops if traffic is causing false counts. No old stops are deleted.
- **Faster History calendar.** Selecting a day reuses the route summaries already on screen instead of rereading the archive. Route counts and links still reflect the day you choose.
- **Same Drive layout.** This release leaves your dial, four location keys, package buttons and saved progress-strip preference in place. The proposed progress display designs are not part of this build.

## From 11.1.1: Speed and reliability

- **First tap:** bottom tabs acknowledge your selection before building secondary History/Atlas panels. The long route archive is built when expanded. Switching tabs quickly cancels superseded work. The decorative splash shows the version without delaying launch, and release notes stay in Settings instead of opening over your first tap.
- **Signature dial:** pace is completed stops per active route hour, not the van’s speed. In visible Drive, the number and ring follow the same one-second clock. The goal diamond is a target, not a hard maximum. The numbered dial styles also show a moving arc. Pauses freeze active time.
- **Stop timing:** while parked, tap the stop clock on Drive. **Parked time** distinguishes stationary samples, saved GPS/motion estimates and missing values. **Between stops** shows the interval between completed stops; it includes travel and is not time at a customer’s door. The chart works from saved route data, 12 stops per page.
- **If the logo appears again:** check **Settings → Data protection → About this launch**. It distinguishes a browser-reported reload, a return from browser memory and an update explicitly applied through RouteHeat when the browser supplies enough information. It cannot diagnose an iOS process termination. No telemetry is sent. If a route recovery prompt appears, review the last stop and choose Resume; do not start a second route or clear site data.
- **Under the hood:** the offline shell includes the same pinned cloud client previously fetched from a CDN. An upgrade from 11.1.0 can reuse unchanged versioned assets; new code must still download successfully. Storage size measurement streams records rather than cloning all of them together. No Android, Supabase schema or permission change. See [checks and measurements](RELEASE-CHECKS.md).

## From 11.1: The Driver’s Instrument

- **A dial with depth again.** Pace lighting follows the instrument rather than outlining the phone. Raised location and package keys, a recessed press, and a compact stop chronometer work in Daylight and Night. Pressing the face does not move its touch target. Existing dial skins, button placement, package modes and preferences remain intact.
- **Steady at a glance.** One slim progress rail and three counters show stops, locations and packages. Where a total is known you can see what is left; an uncounted package or missing plan is not treated as zero. A prepared stop has one summary. A tote change gives a brief confirmation that does not intercept touches.
- **Inside the rim.** The package heading, four package keys, More and (in Prepare) Finish fit inside the curved face at normal phone sizes. On a narrow screen or with enlarged text, the keys move below the dial rather than shrinking, clipping, or changing your saved choice. The four location keys deliberately stay at the corners.
- **Save your setups.** Open **Drive → Layout → My layouts**. Save up to ten names: for example, “Weekday XL” and “Night rescue.” Each remembers your dial, buttons, readings, screen behavior and Standard/Pro selection. Change, rename, replace or delete a setup without deleting any routes. Global color settings are independent. Named layouts are device-local and travel in your portable backup; they are not advertised as cloud-synced.

## From 11.0: Precision in Daylight

- The four location corners and the package buttons below the pace reading stay where you put them. Your saved layout, dial style and package-entry mode carry over. Daylight has solid ivory surfaces, dark lettering and deep teal controls; Night keeps its charcoal palette.
- On Drive, a press responds on contact; release activates it. Dragging off or cancelling does not finish a stop. The last-action line shows what changed, offers the existing Undo when available, and distinguishes local saving from local confirmation. Cloud sync has its own status. Routine feedback no longer covers the active dial.
- The **Shift Receipt** in the finish report and History separates delivered stops, locations and counted packages. It reconciles rescues and handoffs against the plan and marks known breaks and GPS gaps instead of filling them in.

See the [changelog](CHANGELOG.md) and [verification and parked checklist](RELEASE-CHECKS.md). This update is for the existing GitHub Pages installation only. Android stays on build 48. No backend changes are needed.

## Back up, install and roll back on the existing site

1. **Back up while parked, between routes.** On the device with the routes, check History for your last finish. Go to **Settings → Data protection → Portable .routeheat backup → Create backup**. Save the downloaded file to Files or another location off the phone and check that it is nonempty. **Preview import** lets you inspect a backup without confirming an import. A CSV or a cloud-sync indicator is not a substitute for this file.
2. **Only after approval, upload the contents, not the ZIP.** Extract `RouteHeat-12.0.2-GitHub-Pages.zip`. In **John1017rm/RouteHeat → Code → main → Add file → Upload files**, upload the extracted root contents **including the whole assets folder**. The root must show `index.html`, `sw.js` and `manifest.webmanifest` beside `assets/`, not inside an extra folder. Commit the replacements together to the existing Pages source. Do not delete unrelated files, make a second repository, change Pages settings or upload the ZIP as a single file. That updates the website only. Android remains separate. This ZIP intentionally excludes unchanged backend configuration and SQL; leave them in the repository. No Supabase SQL or permission change is needed.
3. **Take the update after the shift.** Wait for the repository's Pages deployment to finish. Park, finish any open route and check that it is in History. Open the existing RouteHeat site online, then close **all** RouteHeat Chrome and Safari tabs and Home Screen windows. Reopen the same installation online. If its update notice is still present, apply it while parked with no route active. In Settings look for **What's new in RouteHeat 12.0.2**; check History and Drive layout before starting another route. If it still shows an older version, recheck the Pages deployment, then close/reopen online. **Do not clear website data or remove the iPhone home-screen app.**
4. **Roll back the software, not your routes.** Between routes make a fresh portable backup, keep both backup files, and revert the deployment commit on the same branch. For a single upload commit, on an up-to-date local `main` use `git revert <v12.0.2-upload-commit>`, inspect the result, then push that revert to your existing repository. Use your actual preceding upload commit. The tested rollback target is the previous 12.0.1 web archive. Preserve unrelated newer edits; do not hard-reset the branch. After Pages redeploys, close every RouteHeat window and reopen online. Verify Settings shows the previous version and inspect History. Rollback does not require a database change, clearing local storage or importing a backup. If records appear missing, preserve the device copy and inspect the backup with **Preview import** before deciding whether to restore.

## 10.2.1 iPhone responsiveness

The Drive stop clock is now a small, transparent readout beneath the dial. It shows estimated parked time, not a second button. A paused route or stale GPS still has a visible text explanation. The Stop Complete dial keeps its full tap target.

On an active route, the visible clock still ticks every second. Forecasts and other dashboard summaries refresh on actions and about every ten seconds instead of rebuilding the whole display every second. History is built when you open it; returning to Drive shows current route data. No route migration, new GPS watcher or change to your stop-detection settings is needed.

## 10.2.0 Instruments & smoother Drive

- **Stop clock:** a visual timer beneath the dial uses the existing stationary GPS session. Fresh stationary fixes advance it; stale GPS, app suspension, movement, pause and completed stops do not invent extra service time. This estimates time the van is parked, not walking time or an exact delivery duration.
- **New dial styles:** Drive → Layout → Dial style now includes Classic motor, Heritage rail and Flight deck alongside Arc, Orbit and Panel. Every style displays delivery stops/hour, not vehicle speed. The action label remains high contrast in both brightness modes. Button press feedback is brief and honors reduced-motion preferences.
- **I got swept:** Drive → ••• → Record help received. Confirm stops and optional packages handed to another driver. Your remaining plan decreases; completed stops, GPS, totes and Amazon numbering do not change. Unknown transferred packages make the remaining package plan unknown. Handoffs appear in route detail, reports, backups and CSV (`sweep_received` rows). This does not award credit for delivering those stops or for rescuing someone else. If Flex renumbers your next stop, update it separately in Route tools.
- **Stop context:** the long-stop prompt and History editor include “Multi-location · lots of packages.” Recording a reason does not complete a stop or change timing.
- **Most delivered stop:** nearby same-route stops no longer split repeat-visit clusters. Spatial grouping retains every mapped stop, but counts at most one route visit per GPS area. Filters still apply. Nearby addresses can share an approximate 32 m area; this is not an exact address lookup.
- **Less repeated work:** hidden maps defer drawing without stopping GPS capture or save checkpoints. Route drawing prepares track data once; phase readers no longer normalize the full route each tick. Stop confirmation precedes optional award calculations, which reuse a history snapshot. Pro edge lighting is static rather than a continuously animated screen-sized filter.

### Verification and device test (10.2.x)

Automated model, clustering, asset/cache and syntax checks are in the supplied `qa-1020.mjs` workspace script. Independent old/new route-drawing checks produced identical line segments for a 203-stop / 6,000-point fixture while reducing full track preparation from 205 passes to one. This is not a claim about measured iPhone frame rates or battery life. Test a cool phone first, then a normal workday; note view/layout, stop count, GPS point count and save status when lag happens. Keep the phone out of direct sun. Web/PWA GPS still depends on foreground execution and iOS permissions; this release cannot make Safari record continuously while suspended. Use one active tracking device per route to avoid concurrent-edit conflicts.

Only interact with RouteHeat while safely parked. No changes to privacy policy, location permissions or backend schema are required by this release.

## 10.1.1 Privacy and account requests

- Public privacy policy with location, cloud, weather, map, screenshot, recovery, and retention disclosures.
- Settings links to the policy and an email account/data deletion request. Requests require manual handling by RouteHeat Labs; this is not automatic account deletion.
- The service worker caches the policy separately so visiting it cannot replace the offline app screen.

## 10.1.0 Room to Drive

- Cloud merge now waits for a verified complete device save before reporting success. A full IndexedDB journal may protect history when even a compact localStorage copy cannot fit; GPS tracks remain complete. Concurrent history changes restart the merge, and successful backups no longer fail solely because the last-sync timestamp cannot fit.
- Corrected journal snapshot hydration during reload, including storage-quota recovery.
- Steady mode sizes itself below the measured header and keeps Layout accessible. Entering the view resets old page scroll.
- Optional On-route bars → Minimize while driving replaces the header and navigation with a compact Menu / status / Layout strip during active Drive. Menu restores the bars, Hide minimizes them, and pause or leaving Drive restores normal navigation. Existing preferences default to Expanded.
- XL dial with a larger pace reading, package controls and corner locations. XL uses vertically stacked readings to leave room for the dial; crowded layouts can scroll within the reading area.

## 10.0.0 The Command Update

- **More conservative Auto Stop:** a stop must remain stationary for at least 60 seconds before it can qualify; training can extend this to 90 seconds. Multi-location arming no longer shortens that wait. Moving or interrupted GPS readings cannot qualify a brief stop by simply crossing the timer. Completion still requires departure, and manual completion stays immediate. Long traffic waits can still resemble deliveries; Suggest mode lets you review them.
- **Command 9:** select Drive → Layout → Command 9 for a three-by-three set of numeric readings below the package dial, larger corner location buttons, route progress and minimized route actions. Compact readings open their full explanation when tapped. Existing layouts remain available; crowded custom layouts and very small screens can still scroll.
- **More layout control:** choose Three across or Adaptive card columns, and Regular or Large corner location buttons. Three across stacks readings above or below the dial; choosing a side layout returns to adaptive columns. Rich insight widgets keep their full width.
- **Prepare, then finish:** optional workflow under Packages at each stop. Select counts before delivering; Finish stop saves one stop with those packages and locations. Defaults reset to 1 package and 1 location. Preparation survives pause/recovery and Undo restores the last selected counts. Automatic counting waits for manual completion while this mode is active. One-tap completion remains the default.
- **Historical Delivery pace:** comparable adjacent-stop intervals determine stops per hour, including travel and delivery work. The map excludes unusable transfer, pause, corrected and gap intervals and explains its samples. Map locations are approximate GPS corridors, not a named-street database.
- **Weather and performance:** readable whole-route timelines, explicit route-average temperatures, partial-rain labels, unknown-condition handling, preserved observation drafts, faster compact-route weather-location analysis, faster Ghost comparisons, and stable focused activity controls during live ticks.
- **Visual polish:** static dimensional surfaces, readable card detail sheets, and a brighter RouteHeat icon. No new location stream or AI service.

## 9.2.0 Your Drive Controls

Open **Drive → Layout**, or **Settings → Drive studio**, and find **Delivery controls** to arrange the buttons around your preferred dial and information cards.

- **Multi-location choices:** keep the 2–5 buttons in the bottom dock, place them above or below the dial, or put **2, 3, 4, and 5 in its four corners**. The selected number remains visible. Selecting a number only arms the next stop; Stop Complete or an enabled package-count button completes it.
- **Open New Tote placement and style:** keep it in the dock or move it above or below the dial. Choose Detailed, Compact, or Pill. Each version opens the next tote through the same action and keeps its current tote context.
- **Pause and Finish Route:** move the pair between the bottom dock, the top of Drive, and below the information cards. Choose Side by side, Stacked, Compact pills, or **Minimized**. Minimized keeps a small Route actions button that expands Pause / Resume and Finish when needed. Pause / Resume keeps the existing route, and Finish Route keeps its confirmation.
- **Quick control arrangements:** Around dial places location counts at the corners with a pill-shaped tote button below and compact route controls. Classic dock restores the familiar arrangement. Compact puts location choices above the dial and keeps a smaller tote and route controls in the dock. These presets adjust controls independently of the information-card selection.
- **Optional Steady screen:** the Steady screen control preset, or **Screen behavior → Steady**, keeps the portrait Drive workspace in place and lets extra information scroll inside its own area. Flexible page scrolling remains the default. Very short or narrow screens use the flexible layout, and crowded control arrangements can still scroll internally to remain accessible.
- **Bathrooms map and list:** a labeled **Bathrooms** shortcut on Drive opens the private saved-place map. Switch between **Map** and **List**, use **Near me** or **Fit saved**, filter favorites, and search your saved places. Save here or choose a map location, then rate it **Great**, **Okay**, or **Avoid** with clear rating choices. Existing bathroom details, directions, route-map markers, optional quiet reminders, and protected backups remain available. These are your saved places; no public bathroom directory was added.
- **Counted-package insights:** package totals and records use counts recorded on completed stops. See your largest counted stop, busiest full rolling 60-minute window, route totals, and count coverage, plus related Route Moments and package achievements. The Packages map layer shows where recorded packages were delivered under the current filters. Uncounted stops remain unknown, and entered route load plans never become delivered-package records.
- **Cheerful tote sounds:** choose **Bloom**, **Sparkle**, **Arcade**, or **Off**, with a Preview button. The cue is distinct from stop completion and follows the master Confirmation sounds setting and volume. Tones are synthesized locally, so there is no sound download or audio-library dependency.
- **Clearer, more reliable whole-route weather:** trace rain stays visible even when the finish is sunny. Wider routes can use up to three time-matched areas; an unavailable area leaves an explicit gap instead of losing the rest of the report or borrowing another area's weather. Partial coverage has a prominent label and can retry after thirty minutes within the existing automatic request budget. Older reports remain available while an updated analysis is pending. Offline, unmapped, and unavailable reports explain what is missing. Provider data is still a weather-model estimate, and brief local showers can be missed; personal observations remain separate.
- **Saved preferences:** the new controls join the existing small Drive appearance preference. Existing saved layouts receive the familiar dock positions unless changed. Route, location, package, and tote records retain their existing meaning.

Package counting, all sixteen information cards, themes, dial sizes, progress styles, Route Moments, and hourly previous-route comparisons remain available. No new GPS stream, account, Android permission, or route-history data is needed for this update.

## 9.1.0 Packages, Pit Stops & Your Workday

- **One tap for packages and stop completion:** enable **Count packages at each stop** in Drive studio, or choose the **Packages** layout. Tap **1**, **2**, **3**, or **4** to complete one stop with that many packages. **More packages** accepts 1–999 without filling the Drive screen with extra buttons. Select 2–5 delivery locations first when needed: selecting 2 locations, then 4 packages records **one stop, two locations, four packages**. Ordinary Stop Complete remains available when a package count is unknown. Manual completion consumes the current Auto Stop event so departure cannot duplicate it.
- **Controls that fit your layout:** package buttons can sit inside the dial, below it, or in a reorderable information card. Turn per-stop counting off without losing previously recorded counts. Counted deliveries, incomplete count coverage, and the entered route package plan have separate labels; unknown counts are never silently treated as one package. Undo and stop corrections keep package counts with their stop.
- **Private Pit Stops:** save bathrooms at the current location or choose them on the map. Add a type, Great/Okay/Avoid rating, favorite, access, hours, parking, and short notes. Search or view nearby saved places, open directions, and update the last-visited date. An optional map layer and quiet nearby reminders use the existing GPS stream. Reminders for a favorite or Great place within about 450 m have an hour between alerts and a day before repeating the same place. Saved places remain device-local and are included in `.routeheat` backups; no public directory or bathroom cloud service is added.
- **Weather through the route:** Atmosphere preserves meaningful changes across working hours, with a chronology, temperature range, and visible coverage. Longer journeys can use up to three route locations rounded to `0.01°`; raw tracks, stop lists, package counts, and account identifiers are not sent to the weather provider. Partial results can be retried, recent modeled reports can refresh, and driver observations are labeled separately from modeled conditions. Missing hours never become a claim of dry weather.
- **A richer calendar:** day tiles show stops, package coverage, weather, and a blue rescue indicator. Select a day for its workday summary, including counted versus planned packages, temperature and weather detail, route totals, rescues, and recorded delay context. Unknown counts remain unknown.
- **Clear finish review:** forecast differences use explicit hours, minutes, or seconds and say whether the route finished earlier or later. Where Time Went shows the full route span with separate indications for stops, tote openings, recorded driving, breaks, and delay context. Its legend distinguishes measured or estimated activity from unclassified time; a tagged delay is not a second block of elapsed time.
- **Faster Atlas focus:** **Most delivered stop** zooms to the busiest approximate stop area in the current filters. Nearby GPS observations are grouped within roughly 32 m; this identifies repeat delivery activity, not a verified address or street name.
- **Optional hourly outlook:** add **Stops by 3 PM & hourly outlook** in Drive studio to see estimated completed stops at 3 PM and upcoming hours. The card uses route progress and timing; these are personal estimates and do not change the planned stop total.
- **More polished dark themes:** stronger accent glow, clearer surfaces, and refined package, timeline, and summary styling retain the existing themes, layouts, and Daylight option.

Route Moments and hourly previous-route comparisons remain available under the existing Delivery insight cards setting. Existing routes, recovery, rescues, trophies, GPS history, backups, and cloud route data remain compatible. No new Android permission is required.

## 9.0.0 The Theme & Customization Update

Drive studio lets you build the Drive screen around the information you use. Open **Settings → Drive studio**, or tap **Layout** on Drive. Changes apply immediately, and **View Drive** takes you back to the result.

- **Seven quick layouts:** Balanced, Left focus, Cockpit, Top deck, Focus, Ghost Run and Insights. Start with a preset, then adjust it into your own Custom layout. Focus keeps the dial and delivery controls; Ghost Run pairs a large dial with its comparison; Insights gives more space to information.
- **Four information positions and three dial sizes:** place cards to the right, left, above or below the dial, with Small, Medium or Large sizing. Side layouts reserve readable space for cards; above/below arrangements allow the largest dial. Longer card collections, narrow screens and enlarged text can scroll rather than clip content.
- **Fourteen selectable, reorderable cards:** stops/locations, active time, last-stop pace, finish estimate, stops remaining, pace versus goal, packages, recorded distance, Ghost comparison, Route facts, latest stop interval, Delivery Area, Tote assistant and Route coach. Select none, some or all, and use the arrows to set their order.
- **Three dial designs:** Arc, Orbit and Panel. Each retains the same Stop Complete action, pace reading and status colors. The compact Multi-location and Tote controls, Pause, Finish and route tools remain available regardless of the information selected.
- **Three progress designs:** Rail, Segments and Beacon, plus an option to hide the progress display. These change presentation without changing route totals or timing.
- **Four complete themes:** Carbon, Glacier, Ember and Ultraviolet each have distinct backgrounds, surfaces, accents and map details. Every theme supports Dark and Daylight, with Automatic brightness following the device. Pace and status colors retain their meaning across themes.
- **Useful information stays visible:** Route facts keeps the latest Route Moment shown on this device after its popup closes. The latest interval card compares a completed stop-to-stop interval with recent eligible intervals; it includes travel and stop work. Ghost shows a clear waiting state when no suitable comparison is available.
- **Small, saved preferences:** the entire bounded Drive layout is less than 1 KiB. It is saved on this device, protected by the device journal and included in `.routeheat` backups. Import preserves this device's explicit layout choice; a backup can restore it on a device without a saved choice. No extra GPS history, account or dependency is added for customization.

Existing Route Moments and hourly previous-route comparisons remain automatic under the same Delivery insight cards setting. Choosing whether their information card appears does not turn those popups on or off. Route data, Auto Stop behavior, Ghost selection, stops, totes, rescues and existing achievements retain their prior behavior. **Reset Drive layout** returns to Balanced; theme selection is kept separately.

## 8.3.0 Route insights

- **Compact Drive:** pace sits beside stops/locations, active time, last-segment pace and finish range. Tote and multi-location controls are smaller, while retaining their existing actions. Pro shows the same key readings. Optional Tote, Ghost, Area and Coach content is under Route insights. The primary readings fit tested 360×780 and 390×844 layouts; very narrow screens, enlarged text and expanded content can scroll instead of being clipped.
- **Max GPS speed:** an All Time review layer derives corroborated speed estimates from existing timestamped GPS movement. Local road sections show their highest supported estimate and its time. It is an estimate from recorded samples, not a posted speed limit or a guarantee of the instantaneous peak. Missing GPS, sharp turns, sparse samples and weak fixes can leave sections without an estimate.
- **Stop intervals:** a new Atlas layer shows average time between adjacent completed stops by area. It includes travel and stop work. Phase starts, rescue transfers, breaks, flagged gaps and corrected or recovered timing are excluded. Zoom in to separate neighborhoods; sample counts make the coverage clear.
- **Long-stop context:** after three observed stationary minutes, a fresh parked reading can show optional reason choices for overflow, a new tote, a customer, a long walk, access, finding packages or Other. Skip is available, and choosing a reason does not complete a stop. Reasons can be added, changed or cleared in saved stop details. Reports and History summarize tagged stops and observed time with coverage; this is context, not a measured causal breakdown.
- **Rescue impact:** History now summarizes completed rescue phases, stops and locations, entered packages, active time, weekly totals, calendar-day streaks, biggest rescue and longest recorded delivery trail. The trail counts GPS between the first and last rescue stops, excluding transfers, breaks and gaps. Six new trophies recognize four rescues in one Mon–Sun week, three/seven consecutive rescue dates, 25/50 stops in one rescue, and a ten-mile recorded rescue trail. Existing trophies are preserved.
- **Lightweight storage:** map and rescue statistics are derived from existing history. Optional reason notes are small, bounded records attached only to tagged stops; no extra stream of GPS samples, new account, or map service is required.

Existing IDs, routes, device journal, backup files and cloud data remain compatible. Native permissions are unchanged.


## 8.2.1 Reliability review

- Delayed stop suggestions preserve the next delivery's detector and multi-location count. Long gaps in GPS fixes require review before a stop can be counted automatically.
- Historical timing clips and combines saved breaks correctly. Forecast review uses the correct earlier/later direction.
- Report quality calculations reuse their GPS gap index, removing a long-route performance bottleneck.
- Replay, saved maps, Roads and Pace share GPS gap rules and recover stale track indices. Filtered Atlas distance counts the displayed subset, while original recorded totals remain intact.
- Backup imports preserve full recorded trails, deletion queues, active drafts and updates arriving after the preview. Imports and merges protect full history and deletion records together, with rollback on failed writes.
- Cloud sync and Recently Deleted load all pages, up to a checked 20,000-record bound; an incomplete read cannot silently replace local history.
- Tote confirmations and report confidence text accurately describe missing GPS. Backup wording clearly describes a portable file.
- Screenshot summary parsing preserves valid thousands separators, so 1,200 packages is read as 1,200. Ambiguous spacing and malformed numbers are not joined.

The review used synthetic route, weather, storage-failure, sync and browser scenarios. Physical-phone GPS, Android background behavior and real-account cloud sync still need device verification.

## 8.2.0 The Full Picture Update

- **Continuous recorded coverage:** Roads draws GPS coverage independently of stop timing; Pace keeps the same coverage underneath colored, measured sections. Lite mode reduces geometry without discarding streets. Travel after the last stop remains visible; unrecorded GPS gaps are not filled with invented roads.
- **Full-route Atmosphere:** The report summarizes hourly weather across the workday, including rain, snow, fog, or storms before a dry finish. It distinguishes missing weather from zero rain, handles timezone boundaries, shows coverage, and supports refreshing existing saved reports.
- **New pace instrument:** A precision arc, fine ticks, and a clear central command use route pace colors in Standard and Pro. Hints and multi-location choices have separate rows; the entire dial remains the same one-tap stop action.
- **Accurate Auto Stop status:** The badge, toggle, and status now agree in Off, Suggest, and Auto modes, including startup and recovery. Pausing a route is shown as a pause rather than a disabled assistant.
- **Faster rescue access:** Start rescue sits with Repair, Merge, and Replay in saved route details. It continues the same saved workday using the existing rescue flow.
- **Clearer wording:** The final readout is “Your workday at a glance.” Multi-location messages focus on the delivery instead of switching apps.
- **Data compatibility:** Existing route IDs, history, GPS tracks, rescues, stops, cloud sync, backups, and device storage remain compatible. Weather reports upgrade when refreshed; existing reports stay available offline.

RouteHeat is a mobile-first, private delivery intelligence tracker for iPhone and Android. It records stops, locations, totes, rescues, packages, timing, and GPS breadcrumbs; compares a driver only with their own history; and turns finished workdays into maps, reports, replay, and long-term insights.

> **Safety:** Use every RouteHeat control only while safely parked. Forecasts, Ghost comparisons, coaching, achievements, and historical pace are personal context—not targets or reasons to rush.

## 8.1.1 Drive Command Clarity

- **Readable Stop Complete command:** The center Drive command now uses a stable high-contrast capsule, larger type, a clearer check mark, and a stronger disabled state in Standard and Pro, Dark and Light, across every app accent theme.
- **Professional Pro instrument:** Drive Pro keeps pace color on a precise outer gauge, tick rail, and restrained edge glow while the primary command remains visually consistent and instantly legible.
- **Narrow-phone protection:** The main label stays **Stop Complete** when 2–5 locations are armed; the selected count remains in the surrounding multi-location controls and status copy instead of squeezing the command text.
- **No data changes:** Routes, stops, GPS trails, Auto Stop, totes, cloud sync, maps, History, achievements, backups, and settings remain fully compatible.

## 8.1.0 Drive Focus

- **Optional Drive Pro:** A simpler futuristic active-route layout keeps progress, route pace, the main Stop control, multi-location choices, and the current tote in one glanceable instrument. A restrained edge glow shifts from green through amber to red using the driver's own pace context; it is information, never a reason to rush.
- **Less Drive-page clutter:** Undo is a compact corner control instead of a full-width card. The large after-stop location correction strip no longer covers the speedometer; detailed corrections remain available through parked route tools.
- **Quicker departure-based Auto Stop:** When the phone stays in the van, a verified transition from parked service to vehicle movement can complete the stop promptly. Strong native vehicle speed or repeated derived movement confirms departure, while GPS drift and walking-speed fixes remain excluded.
- **Manual-completion guard:** Tapping Stop Complete consumes the current automatic service event. Driving away from that same stop cannot count it a second time, and a new automatic stop requires a fresh parked-service cycle.
- **Route Moments:** Optional active-route feedback now uses larger, passive, auto-closing cards with meaningful pace, progress, recent-section, milestone, and top-of-the-hour comparisons. An optional sound can announce a Moment, but no popup requires a tap while the van is moving.
- **Clear tote handoffs:** Tote feedback states both sides of the transition—such as **Finished Tote 1 · Opening Tote 2**—and keeps the current tote visible afterward.
- **A more focused Delivery Atlas:** The experimental Watercolor view has been removed. Hotspots, Roads, Pace, Repeats, Recency, Totes, Stop Time, and Connection remain as the useful all-time map views, and automatic Neighborhood Snapshot work no longer throws unrelated global save messages over the Atlas.
- **Stronger Home Screen icon:** New 192 px and 512 px assets give the RouteHeat **R** more presence while preserving iPhone and Android maskable safe areas.
- **Existing data stays compatible:** Routes, active recovery, GPS trails, stops, multi-location counts, totes, rescues, cloud data, Areas, achievements, exports, and backups retain their existing schemas.

## 8.0.0 The Clarity Update

- **One professional visual system:** RouteHeat now uses shared spacing, typography, surface, radius, elevation, focus, control-height, and semantic-color tokens across every screen instead of stacking unrelated presentation styles.
- **Glanceable active route:** Stop count, pace, progress, projected finish, Auto Stop, recent activity, and the fixed Stop/Multi/Tote controls have a clearer information hierarchy. The main action remains reachable while transient route-protection messages sit safely above it.
- **Refined Drive mode:** Route progress reads first, the Stop Complete instrument remains the visual center, supporting controls have more breathing room, and all live values use stable tabular numbers that remain readable into 200+ stops.
- **History built for scanning:** Recent routes, the calendar, weekly summaries, story cards, achievements, tote analytics, the archive, and route actions now share consistent cards and readable metadata. Long Area names and large totals wrap without breaking their containers.
- **Delivery Atlas polish:** Map views and filters are easier to understand, the map receives more usable space, 44 px map controls scroll safely instead of overlapping, status/readout treatments are consistent, and pace legends also use line patterns instead of color alone.
- **Useful data presentation:** Summary tiles, report metrics, route details, finish highlights, tote details, Ghost comparisons, and dynamic story grids reflow intentionally rather than leaving orphan cards or clipped labels.
- **Daylight mode that feels designed:** A cool mist canvas, crisp white and softly tinted surfaces, darker supporting text, restrained elevation, and corrected purple accents replace the plain, low-contrast white presentation.
- **Comfortable controls:** Interactive controls meet a 44 px mobile target wherever practical, iPhone form fields use 16 px text to avoid focus zoom, switches receive visible keyboard focus, and primary, utility, and destructive actions are visually distinct.
- **Polished system states:** Empty panels, loading indicators, wrapped toasts, save/connection/update banners, success confirmations, recovery dialogs, and generic errors now feel like parts of the same app.
- **Responsive and accessible:** Small phones, larger iPhones, tablets, desktop, text zoom, reduced motion, increased contrast, forced colors, safe areas, long labels, and large statistics receive dedicated handling.
- **Compatibility preserved:** This release changes presentation and a few non-data UI behaviors only. Existing routes, active-route recovery, stops, totes, GPS trails, cloud backup, Supabase, Neighborhood Snapshot, imports, exports, achievements, and offline storage remain compatible.

The full visual system is in `assets/routeheat-8.css`, intentionally loaded last so the proven route and storage logic remains isolated from the redesign.

## 7.2.0 Lean saves, quicker auto stops, and a real workday debrief

- **Lean live-route persistence:** GPS updates replace one compact `active-current` record instead of rewriting all finished History. Route actions create a bounded eight-copy checkpoint ring, while routine GPS changes are coalesced to at most one browser-mirror write every 15 seconds and one protected trail checkpoint per minute.
- **Safer reconciliation:** Startup preserves the union of browser-mirror and journal History, restores full GPS/connection detail behind compact mirrors, prefers the newest valid active route, and will not revive a stale active draft after a verified finish. An unfinished rescue phase is never mistaken for its earlier finished route.
- **Storage that tells the truth:** Settings now separates RouteHeat's measured logical records from the browser's approximate origin estimate. **Optimize safely** removes only redundant checkpoint and journal records; it never removes finished routes, the active route, backups, or cloud queues.
- **Finish without the filler movie:** The end-of-day celebration now opens directly into a useful debrief with the best fair stretch, toughest fair stretch, first/second-half momentum, yesterday comparison, achievements, records, and transparent GPS/data-quality context. The normal History replay remains available whenever a map replay is wanted.
- **Richer live insight cards:** Optional parked-only cards can show top-of-hour progress versus the exact previous local day, rare same-place/same-time coincidences, and familiar recorded road sections that have historically run quicker or slower. Every comparison cites its personal-history sample instead of guessing a street name.
- **Faster passenger-seat auto detection:** Candidate dwell adapts between roughly 18 and 32 seconds, departure can confirm on a strong native-speed fix or repeated derived movement, and the saved stop time is anchored to the beginning of departure. An interrupted in-progress stop needs either two fresh parked fixes near its saved anchor or a review suggestion; uncertain motion never becomes a blind automatic stop.
- **Cleaner Drive controls:** The 2–5 location choices are more distinct around the main stop control, their armed state is clearer, and the universal 30-second Undo is a compact centered action instead of a full-width bar.
- **Lower write amplification:** Starting, finishing, history edits, and settings still receive transactional full snapshots, but normal GPS, stop, tote, and Undo-expiry activity no longer serializes every saved route repeatedly.

### If service or device storage is poor

Keep RouteHeat open and continue the active route; stop and GPS checkpoints are device-local and do not require Supabase. If **Route save needs attention** appears, do not start a replacement route, repeatedly force-close RouteHeat, clear Safari/site data, remove the Home Screen app, or reinstall. Free some general device space if iOS reports the phone is full, remain parked, and use **Retry save** once. If Finish pauses, leave that same route active and retry after storage is available; on a later launch, choose the recovery copy with the expected stop and GPS-point totals.

Before clearing any browser or app data, confirm a successful Cloud sync for finished routes and create a `.routeheat` backup. For route-summary intake on iPhone, Apple Live Text copy/paste is the lowest-storage option; the screenshot file itself is temporary and RouteHeat never saves it.

## 7.1.0 Route Vault, auto multistops, and History calendar

- **Offline Route Vault:** An IndexedDB checkpoint ring now stores full unfinished-route copies throughout the day. Retention always protects the checkpoint with the highest stop count and the checkpoint with the richest GPS trail, in addition to recent copies.
- **Durable finish:** Finishing a route commits the finished History record and active-route tombstone to device storage before RouteHeat reports success or starts cloud work. Internet and Supabase are not required to finish safely.
- **Stale-sync protection:** A cloud sync that began from an older local snapshot cannot replace route progress made while the request was in flight. A strict stop superset wins unless a later explicit deletion or undo proves the reduction was intentional.
- **Richer recovery:** Startup compares stop progress, GPS geometry, totes, phases, and save times across the active mirror and protected checkpoints. When compatible copies differ, it can preserve the fullest progress together with the richest recorded trail.
- **Weak-connection instructions:** A prominent banner explains that stops and GPS continue saving locally, cloud sync can wait, and a driver should not start over or repeatedly close RouteHeat after a finish error.
- **Auto multistop arming:** In Suggest or Auto mode, 2, 3, 4, and 5-location buttons surround the Drive stop circle. The armed count survives switching to Flex, attaches to the current Amazon stop, and is consumed by either verified vehicle departure or a manual Stop tap.
- **Walking safeguard:** Pedestrian movement around a multi-location delivery no longer counts as departure. Automatic completion requires repeated vehicle-speed fixes and meaningful distance; a large gap after returning from another app becomes a review suggestion instead of a silent save.
- **Fast correction:** Every saved stop offers a 15-second 1–5 location correction strip that edits the existing stop without advancing Amazon numbering.
- **Connection Experience:** The Delivery Atlas can now show a seamless green-to-red surface of RouteHeat’s own reachability and response time. It is an app-connectivity history—not carrier bars—and the tiny probe receives no GPS coordinates.
- **History rebuilt:** The newest four routes sit above a month calendar. Highlighted dates open saved workdays quickly, while the full sortable/filterable route browser remains available in a collapsible archive.
- **Larger route check-ins:** Optional random feedback cards are easier to read, stay visible for 8.5 seconds, and remain silent, dismissible, and nonblocking.
- **67-award trophy case:** Eight new live multi-location awards cover the first multi, 5/10/20 multis in one route, 3+ location stops, and 3/5/10 consecutive multi-stop streaks. Existing trophies and progress are unchanged.
- **Clearer private route patterns:** Automatic GPS comparisons are labeled as similar route patterns, never as a user-created Delivery Area. Suggested outlines require a deliberate name before saving, so legacy labels such as “Pine Trail Suggested Area” no longer appear.
- **Android lifecycle protection:** The Android wrapper asks the web app for a critical checkpoint whenever the activity pauses or stops, then safely reconciles GPS and armed multistop state on resume.

### What to do with poor data service

Keep the active route open and continue logging stops normally; each stop and periodic GPS trail checkpoint saves on the device. Cloud status may remain Offline, but it does not control local tracking. If Finish ever reports that the route is still active, do not create a replacement route, repeatedly close the app, clear browser data, or reinstall. Leave that route active, move to better service if practical, and retry once. On the next launch, choose the recovery copy with the expected stop count and GPS-point total.

## 7.0.1 Trophy Expansion

- **Original 59-award trophy case:** Fifteen lifetime trophies added in 7.0.1 recognize confirmed package totals, meaningful rescue workdays, extra multi-location doors, repeat work in the same saved Delivery Area, all four seasons, all 12 calendar months, excellent route-map quality, and long-term tote use. RouteHeat 7.1 retains all of them and adds eight active multistop awards.
- **History-based and hard to farm:** New awards count finished routes only. Package awards exclude incomplete or partial totals; rescue workdays require at least one logged rescue stop and either three rescue stops total or 15 active rescue minutes; same-Area awards require a finished 50+ stop workday with at least 70% of stops in one current saved Area; and Clean Cartographer requires 75+ stops with Route Quality 90 or better.
- Same-Area trophies are recalculated from current saved routes and current Delivery Area boundaries, so deliberate history or boundary edits are reflected honestly.
- **Accurate tote ladder:** Tote Veteran and Tote Dynasty count one valid tote-opening checkpoint per stop position, preventing repeated taps at the same stop from inflating progress.
- **New trophy artwork:** Package, rescue, seasonal, Area, map-quality, extra-door, and tote families have distinct medal scenes and premium color treatments in both Dark and Light appearance.
- These additions are calculated from private saved history and do not change XP, active-route coaching, pace targets, or the parked-use safety model.

## 7.0.0 The Story Update

RouteHeat 7.0 adds four expressive tools without changing the route-saving core:

- **Route Atmosphere:** After a finished route is safely stored, RouteHeat can automatically attach modeled temperature, apparent temperature, conditions, precipitation, wind, daylight, sunrise/sunset, and moon phase. A compact chip appears in History and full cards appear in Map & Replay and the end-of-day report. Existing eligible routes are filled gradually in bounded background batches, with a parked-only manual backfill button in Settings.
- **Privacy-bounded weather lookup:** Route locations rounded to `0.01°` (roughly 1 km) and route dates are sent to Open-Meteo. Since 9.1, longer journeys can use up to three representative locations. Route IDs, full paths, stops, addresses, package totals, screenshots, Amazon data, and account data are never included. Saved values are compact summaries, not raw hourly responses. Cards clearly identify the information as approximate modeled conditions and include Open-Meteo / CC BY 4.0 attribution.
- **Pace Orchestra:** Every saved route can become a deterministic 22–42 second Web Audio composition. Faster sections rise into higher, shorter notes; slower stretches settle lower; multi-location stops add harmony; tote changes ring; rescues shift key; and the route ends on a finish chord. It uses no downloaded audio files, starts only after an explicit parked tap, and stops whenever RouteHeat is hidden, blurred, or closed.
- **Historical Watercolor Atlas:** RouteHeat 7.0 introduced a layered GPS-street painting experiment. RouteHeat 8.1.0 retires that view in favor of the Atlas layers that proved most useful in real delivery work.
- **Private Amazon summary intake:** The pre-route setup can read a screenshot containing Stops, Multi-location stops, Total locations, Total packages, Stops to do, Stops successful, and Packages to deliver. OCR is loaded lazily only when requested, runs on-device, downsizes the temporary image to at most 1600 px, and terminates immediately after the scan. Every result opens as an editable review; nothing is applied until confirmed. The screenshot and OCR text are never saved or uploaded.
- **What’s New:** A polished, once-per-version 7.0 introduction explains the additions without interrupting an active or recovered route. It can always be reopened from Settings.

### About the tabletop AR idea

The coffee-table 3D route replay is intentionally **not** bundled into the 7.0 PWA. A convincing version needs a native iPhone module built with ARKit and RealityKit for reliable plane detection, anchoring, depth, and camera lifecycle behavior. Adding a web-AR runtime here would introduce camera permissions and substantial 3D weight for an experimental feature. RouteHeat’s existing timestamped GPS trails already provide the right source data for a future native AR viewer, so 7.0 stays fast while preserving that path.

### 7.0 network and offline behavior

- Core route tracking, saved history, reports, Pace Orchestra, and previously saved Atmosphere cards continue to work offline.
- The first screenshot scan needs internet access to load the pinned Tesseract.js `7.0.0` reader from jsDelivr. Manual entry and Apple Live Text paste remain available if it cannot load.
- New Atmosphere cards need internet access. Failed or timed-out lookups do not change the route and can be retried later.
- This personal build uses Open-Meteo’s public endpoints. Before operating RouteHeat commercially, review Open-Meteo’s current commercial licensing and move weather requests behind a server-side licensed endpoint rather than placing a commercial API key in this static client.

## 6.5.0 Atlas layers, Stop Time, and App themes

- **Hotspots are now an independent underlay:** Roads, Pace, Repeats, Recency, and Totes each keep their own analysis while a clear **Hotspots On/Off** control optionally places delivery density underneath. The preference stays saved on the device.
- **The lingering-heat bug is fixed:** Every view change hides the heat pane immediately, cancels pending heat redraws, removes the tracked canvas, and clears any orphaned Leaflet heat canvas. Rapid taps, backgrounding, fullscreen, and iPhone WebKit can no longer leave an old heat field stuck behind another view.
- **New Average Stop Time view:** A seventh Atlas view maps normalized local averages from GPS- and motion-based service-time estimates. Nearby sample frequency affects confidence and opacity—not the duration color—so several short stops cannot falsely look like one long stop. It intentionally excludes completed-stop travel intervals, shows the percentage of mapped stops with usable estimates, and reports average, median, and sample count for highlighted areas.
- **Honest heat separation:** Hotspots always represents delivery concentration. Stop Time uses its own shorter-to-longer surface, and the two full-color heat fields cannot be combined into a misleading picture.
- **Appearance is simple:** Settings now offers **Dark**, **Light**, and **Automatic**. Automatic follows the device appearance setting.
- **Four app-wide color themes:** **Default**, **Blue**, **Orange**, and **Purple** recolor primary buttons, selected controls, progress accents, route lines, stop dots, repeats, totes, rescues, and heat surfaces together.
- **Familiar streets in every theme:** App themes color RouteHeat data rather than tinting the entire OpenStreetMap world. Only the Dark/Light appearance applies a restrained tile treatment, keeping street names and roads legible.
- **Upgrade-safe settings:** Existing RouteHeat, Neon, Sunset, Blueprint, and Signal preferences migrate to the closest new App theme. Fresh 6.5.0 application and service-worker keys deliver the map fix and theme system as one consistent installed-app update.

## 6.4.0 Delivery Atlas

- **True seamless Hotspots:** The All-time map now uses one locally bundled Leaflet Heat canvas. Nearby deliveries accumulate into a continuous color surface—never a collection of fake glowing circles—and the canvas is removed completely when another view is selected.
- **Six clear map views:** Hotspots, Road coverage, historical Pace, Repeat Visits, Recency, and Tote Changes each have a plain-language description, truthful legend, focused highlights, and a map-specific readout.
- **Useful map intelligence:** The Atlas adds GPS mapping percentage, repeat-delivery areas, recent new coverage, rescue stops, mapped tote changes, saved Area context, busiest hotspots, route recency, and repeat tote hubs without pretending to know unavailable street names or stop-level package counts.
- **Simpler controls:** The ambiguous Layer-cycle control and user-facing Full/Lite tuning are gone. A descriptive horizontal view picker, 30-day/one-year/all-time range, Refine panel, Fit all, Newest, Areas, and Full screen controls make each action explicit.
- **Stable comparisons:** Switching map views preserves center and zoom. The map is created once and only the active overlay changes, while filter or range changes deliberately refit the matching history.
- **iPhone-safe heat engine:** Stops are outlier-filtered, accuracy-filtered, aggregated into adaptive meter cells, square-root normalized against the 95th percentile, and capped before one dedicated heat canvas is drawn. Road vectors remain SVG, and the heat canvas never uses CSS filters, blend modes, or backdrop blur.
- **Polished map-first design:** Delivery Atlas adds a compact lifetime snapshot, larger map, theme-aware view art, streamlined legends, ranked highlights, a narrative Map Readout, six context cards, improved Light appearance contrast, and safe-area-aware fullscreen controls.
- **Fresh installed-app update:** The 6.4.0 service worker precaches the local heat engine and every application asset with new keys so an iPhone Home Screen installation receives the overhaul as one consistent release.

## 6.3.0 previous map worlds, route feedback, and Delivery Area Cloud

- **Previous map-world system:** RouteHeat, Neon, Sunset, Blueprint, and Signal were introduced here. RouteHeat 6.5.0 replaces this older control with the simpler Appearance + App theme system above.
- **Eight stop sounds:** Chime, Bell, Sparkle, Arcade, Pulse, Beacon, Voice, and Extra loud are available. The six tone-based choices are generated locally with Web Audio and need no downloaded sound files.
- **Optional Delivery Feedback:** A default-off setting enables occasional, metric-based check-ins after manually completed stops. Wording rotates, but every fast, longer, improving, steady, or on-goal assessment comes from the current route's recent comparable intervals. It never counts or judges an automatically detected stop, and it adds no extra sound or vibration.
- **Smooth iPhone-safe density:** Density is again a real continuous-looking heat field instead of hard circles. It uses bounded DOM/CSS radial kernels, keeps exact totals, draws no map canvas, and remains available in both Full and Lite detail.
- **Private Delivery Areas in Cloud:** Named outlines, colors, priorities, edits, and deletions now sync separately per signed-in user with Row Level Security, revision-aware merging, stale-write protection, and durable deletion tombstones. Offline edits remain local until the next successful sync.
- **Fresh installed-app update:** New 6.3.0 service-worker and asset keys prevent an iPhone Home Screen installation from mixing old map code with this release.

> **One-time Cloud upgrade:** Existing Supabase users must run the complete latest `supabase-setup.sql` once in Supabase SQL Editor. It is idempotent and preserves all existing route rows while adding the private Delivery Area table and policies.

## 6.2.2 iPhone All-time map repair and upgrade

- **iPhone-safe renderer:** Streets, repeat visits, pace trails, stop dots, and Delivery Area outlines use Leaflet's SVG renderer instead of depending on a large shared canvas that iOS can fail to allocate.
- **Stable map lifecycle:** Sync and filter updates reuse one map and replace only its overlays, preventing repeated map teardown from exhausting iPhone WebKit drawing resources.
- **Automatic Lite detail:** Auto mode reduces only displayed geometry on iPhone or very large histories; every route, stop, location, distance, and pace total remains exact. Full and Lite can also be selected manually.
- **Hard drawing budgets:** Fragmented GPS trails and pace calculations are bounded while they are processed—not only after drawing—so unusually large histories cannot silently exceed Lite mode's iPhone-safe limits.
- **Recovery instead of a dead map:** A failed detailed layer is skipped independently. If the main renderer cannot continue, RouteHeat retries with lightweight markers and finally provides a saved-coverage preview rather than a blank or black panel.
- **Coverage dashboard:** New mapped-coverage, repeat-area, recent-area, and rescue-coverage insights explain what the map contains for the selected filters.
- **Faster map navigation:** Coverage and Latest controls quickly return to the full history or the newest mapped stop; recent routes open their map and replay, and density/repeat results focus the matching area. The fullscreen Layers control changes views without closing the map.
- **Clearer visual language:** The rebuilt map card adds mode-aware legends, an on-map range/detail summary, improved full-screen controls, polished dark styling, and high-contrast Light styling.
- **Fresh installed-app update:** Every local map, script, style, storage, and service-worker URL has a distinct 6.2.2 cache key so an iPhone home-screen installation cannot retain the older renderer.

## 6.2.1 All-time map hotfix

- **Stops always remain visible:** Streets mode now draws a small mapped-stop dot when a route has no usable GPS trail, while repeat locations keep their numbered markers.
- **GPS trails protected first:** Under phone storage pressure, optional Neighborhood Snapshot detail is compacted before any recorded route trail.
- **Fuller cloud copy wins:** Sync enriches a newer compact copy with the matching protected trail instead of allowing Snapshot metadata or a local mirror to erase street history.
- **Reliable offline map engine:** Leaflet and the heat-map plugin are bundled and precached locally instead of depending on a third-party CDN at startup.
- **No silent black rectangle:** Missing map tiles or a map-engine failure now produces a readable status while saved stop and route overlays remain available.
- **iPhone rendering repair:** The All-time tile surface avoids the large CSS filter that could become black during WebKit compositing or fullscreen changes.
- **Outlier-resistant view:** An isolated ocean/global GPS point no longer zooms genuine delivery history into invisibility.

## 6.2.0 Neighborhood Snapshot

- **Opt-in post-route context:** Finished-route reports and saved-route details can build a polished housing snapshot for the Census tracts containing trusted mapped stops. Nothing was added to the active Drive screen.
- **Neutral aggregate metrics:** The card shows typical delivered-area median owner-occupied value, sampled range, household income, gross rent, owner-occupied share, median construction year, tract count, and mapped-stop coverage.
- **Rescue-aware review:** Multi-phase workdays can show separate Main Route and Rescue summaries so a rescue in another city is not blended invisibly into one number.
- **Never an individual-home price:** Values are 2020–2024 ACS 5-year tract estimates with 90% margins of error where available—not current sale prices, appraisals, customer data, or estimates for a particular address.
- **Server-side privacy boundary:** The signed-in Edge Function reads only the stop/phase fields required from that account's completed cloud route through Row Level Security, uses temporary coordinate processing to identify tracts, and stores only the derived aggregate snapshot and non-reversible input hash. GPS trails, unrelated analytics, and Census secrets never enter the function response, browser bundle, Android bundle, or GitHub Pages files.
- **Safe finish behavior:** A route finishes and clears its active draft before any snapshot request starts. Census, internet, authentication, or function failures cannot keep a route active or roll back a finished workday.
- **Honest freshness:** Stop removal, rescue continuation, merge, checkpoint repair, or map correction changes the local fingerprint and shows **Refresh recommended** instead of presenting an older snapshot as current.
- **Race-safe cloud result:** Each build and cache hit is bound to the exact server generation, route revision, and route update time. A route edit or Snapshot removal that wins while Census work is running cancels the older result instead of recreating it.
- **Bounded Census work:** Stops are clustered before tract matching, ACS rows are fetched once per county, and atomic per-user plus project-wide limits protect the private service and shared Census key.
- **Offline finish queue:** If Snapshot is enabled but the app is offline or signed out when a route finishes, the route ID is queued in protected device storage and resumes after Cloud is ready. Route completion never waits for it.
- **Portable and offline after creation:** A completed aggregate follows the saved route into Supabase and `.routeheat` backups, and remains viewable offline. Building, refreshing, or removing the server cache requires internet and Cloud sign-in.

## 6.1.4 full-history protection

- **Cloud-safe journal reads:** Cloud sync waits for the protected device journal and uploads the complete route copy instead of a space-saving local mirror.
- **Fuller-copy tie breaker:** If two equal-version copies exist, a compact mirror with no trail can no longer replace a copy that still contains the recorded GPS path.
- **Complete portable backups:** `.routeheat` exports wait for journal recovery and include full protected route history, including older map trails.
- **Storage-pressure finish fix retained:** Rescue routes and other long workdays still finish through the compact local mirror fallback introduced in 6.1.1.

## 6.1.3 saved-route checkpoint repair

- **History repair:** Saved-route details now include a Repair action for rebuilding missing completed stops from a screenshot or written checkpoint.
- **Exact totals:** Enter target stops, Amazon's next stop, total active time, checkpoint time, and optional package count.
- **Rescue reconstruction:** RouteHeat creates a recovered rescue phase, distributes only the missing stops across the added active time, and restores the exact total duration.
- **No invented GPS:** Recovered stops are clearly marked corrections with unavailable locations. Existing stops, totes, GPS trail, and timing remain unchanged.
- **Auditable correction:** The repair records its before/after counts, checkpoint, active-time target, and inserted stop IDs.

## 6.1.2 fuller-route recovery

- **Journal snapshot rescue:** Startup now inspects both the current and previous protected device snapshots before they can rotate out.
- **Fuller-copy prompt:** If the journal contains a recent unfinished route with more stops than the local or History copy, RouteHeat offers the exact larger stop count for recovery.
- **Non-destructive choice:** Choosing to keep the current copy does not clear or modify any active-route data.
- **Safe rescue continuation:** Recovering a fuller draft preserves reopened-rescue handling when a shorter saved checkpoint exists in History.

## 6.1.1 finish-storage hotfix

- **Long-route finish repair:** Finishing no longer requires the full accumulated GPS history to fit in the browser's small local-storage mirror.
- **Full journal preservation:** RouteHeat keeps the complete normalized history in the IndexedDB device journal and automatically reloads it when the local mirror is space-limited.
- **Safe mirror fallback:** If needed, only older route trail geometry is removed from the local mirror. Stops, totes, timing, rescues, route metadata, and recorded distance remain available.
- **Smaller GPS format:** Finished-route trail points are stored as compact coordinate arrays while preserving the map path and distance.

## 6.1.0 active-route corrections

- **Recent activity:** The Live view now combines the six most recent completed stops and tote changes in one list.
- **Easy parked removal:** Each recent stop or tote has a clear Remove control and a confirmation that affects only the active route.
- **Automatic repair:** Removing a stop recalculates later Amazon stop numbers, segment timing, phase anchors, and tote positions. Removing a tote recalculates later tote numbers and the current tote.
- **30-second Undo:** A removed stop or tote can be restored with its original numbering and route metadata from the existing protected Undo banner.

## 6.0.1 finish-save hotfix

- Finishing a route now releases the duplicated active-route mirror before writing the same workday into History, preventing local-storage quota failures on installations with substantial route history.
- If the History write still fails, RouteHeat restores both the previous History value and the unfinished active draft, then records that rollback in the device journal.
- The application-shell and service-worker cache versions are synchronized at 6.0.1 so installed PWAs receive the repair as one update.

## Delivery Areas in 6.1

- **Drawn Delivery Areas:** While parked, outline places such as North Star or Middleton directly on the map, name them, choose colors, adjust corners, and set overlap priority.
- **Stop-level classification:** Each mapped stop is matched to its actual boundary. A workday can contain multiple Areas instead of being forced into one route-wide label.
- **Rescue-aware Areas:** Original and rescue phases receive separate Area breakdowns, so a Middleton rescue does not change a North Star original route into one mixed identity.
- **Historic reanalysis:** Adding, editing, reordering, or deleting a boundary immediately reclassifies saved history without changing raw stops, GPS breadcrumbs, route revisions, or cloud rows.
- **Area intelligence:** History, Live, Drive, route detail, finish reports, All-time filters, ETA, Ghost selection, weekly recaps, Moments, Delivery Year, and Area Profile pages use drawn boundaries first.
- **Suggested outlines:** Older automatic GPS route patterns can provide a reviewable starting boundary. They remain unnamed drafts until the driver explicitly checks, names, and saves one as a Delivery Area.
- **Private boundaries:** Names and polygons stay in protected device state and `.routeheat` backups. When Cloud is signed in and the latest setup has been applied, they also sync through that account's RLS-protected `routeheat_delivery_areas` table; they are never published, sent to the map tile provider, or included in privacy-safe shared summaries.

## RouteHeat 6 foundation

- **Pre-route readiness:** Route setup checks fresh GPS, confirmation audio, device storage protection, and optional cloud status before the route starts. A route can still begin when an optional check is unavailable.
- **Route context:** Optional Apartments, Businesses, Rural, Heavy load, New area, and Weather tags help explain a workday without changing its totals. Tags stay in private route data.
- **Learned forecast:** RouteHeat saves forecast snapshots during the workday, shows a finish range with an honest confidence level, and reviews how the estimate performed after the route.
- **Tote Assistant:** Personal route and Delivery Area history estimate a typical tote size and show progress toward a likely tote change. The driver always decides when a new tote actually opens.
- **Auto-stop modes:** Off is manual-only; Suggest asks for a parked confirmation; Auto can count from the learned stop pattern. Accepted, rejected, and undone suggestions train only this installation. Manual Stop Complete and Undo remain available.
- **Appearance + App themes:** Dark, Light, and Automatic control contrast, while Default, Blue, Orange, and Purple recolor RouteHeat controls and map overlays without changing the OpenStreetMap provider.
- **Where Time Went:** Finished-route detail and reports separate recorded time into driving, service, breaks, transitions, and unclassified gaps when the available data supports it.
- **Route quality review:** Mapped-stop coverage, GPS quality and continuity, gaps, ignored jumps, and manual corrections produce a transparent confidence review. Package completeness and forecast coverage remain visible as separate report facts. A limited score never removes completed stops.
- **Private Story Studio:** Moments highlights personal turning points; Ghost Rivalries revisit comparable routes from the same driver's history; Personal Seasons summarize Winter, Spring, Summer, and Fall; and Delivery Year animates saved workdays across one calendar year.
- **Area profiles:** Drawn delivery boundaries receive private maps, trends, aggregate metrics, rescue totals, and route visit lists using only stops inside that Area.
- **Finish celebration and debrief:** A brief celebration leads directly to the full end-of-day review. Active-route achievements use a compact, nonblocking banner; the large celebration is reserved for the finished workday.
- **Reliability controls:** RouteHeat reports save health, offers a universal short-lived Undo, waits for a parked moment before applying an update, and prevents two tabs from writing the same active route unless the driver explicitly takes over.
- **Restorable backups:** Settings can create and preview a portable `.routeheat` backup. Import validates its format and checksum, previews additions and conflicts, and applies the result transactionally.

There is no public leaderboard, cross-driver ranking, team competition, or comparison with another person's route data. Delivery Rank is a private XP progression based only on this driver's own saved history.

## Existing workday tools

RouteHeat 6.1 retains the established workflow:

- Large Live and Drive stop controls, multi-location stops, pace goals, pauses, GPS breadcrumbs, audio, vibration, and tote markers
- Optional package totals and per-stop, per-location, and per-active-hour workload ratios
- Separate completed-stop sequence and Amazon stop number, including routes that begin at Amazon Stop 2 or 3
- Parked Route Tools for correcting the next Amazon stop, current tote, or a missed stop
- Continuous original and rescue phases, rescue workload estimates, finished-route reopening, and same-day route merge
- Real-route Personal Ghost levels: Off, Adaptive, Cruise, Standard, Expert, and Personal Best
- Delivery Areas, finish-range confidence, Smart Coach, History sorting, weekly recaps, achievements, and awards
- Street-following replay with scrubber, chapters, saved breaks and GPS gaps, live metrics, speeds, and optional Ghost delta
- Manual stop-location correction that preserves the original GPS point
- All-time Hotspots, Road coverage, Pace, Repeat Visits, Recency, and Tote Changes maps with advanced filters
- Recently Deleted recovery with revision-aware local and Supabase conflict protection

## Setup

RouteHeat is a static web application. It does not require a build step.

1. Keep `index.html`, `manifest.webmanifest`, `sw.js`, the setup documents, and the complete `assets` directory together.
2. For optional cloud backup, follow `SUPABASE_SETUP.md`, run `supabase-setup.sql` once, and put the project URL and browser-safe publishable key in `assets/supabase-config.js`.
3. For the optional Neighborhood Snapshot, also run `supabase-neighborhood-setup.sql`, add a free Census API key as a Supabase secret, and deploy the included authenticated `neighborhood-snapshot` Edge Function. The Census key never belongs in `assets/supabase-config.js`.
4. Host the files from HTTPS. GPS, installability, service workers, and mobile audio recovery are most reliable from a secure origin.
5. Open RouteHeat once online so the application shell can cache, then install it from the browser if desired.

Existing RouteHeat cloud projects should re-run the complete, latest, idempotent `supabase-setup.sql` once to add private Delivery Area sync. Existing route rows remain unchanged. Run `supabase-neighborhood-setup.sql` only if Neighborhood Snapshot will be used; re-run the whole 6.2 Snapshot script if an earlier preview was tested. Core route data remains schema 4, and Delivery Area definitions stay in their own RLS-protected table instead of being embedded in route rows.

## Delivery Areas

Open **History → Manage Areas** or **Settings → Delivery Areas** while parked. Create a boundary by tapping at least three map corners, optionally drag the corner handles, choose **Finish outline**, then save it. A boundary can contain 3–64 distinct corners and cannot cross itself.

- Stops exactly inside a polygon match that Area. A small 6–35 m accuracy-aware edge allowance helps genuine GPS fixes near a border; manually positioned or unknown-accuracy stops use the smallest allowance.
- When Areas overlap, the higher-priority Area wins. Equal-priority matches prefer the smaller, more specific polygon and then a stable identifier.
- Stops outside every saved boundary remain **Unassigned**. They are never removed from totals or maps.
- Multi-location counts stay attached to their completed stop. Original and rescue phases are summarized independently.
- Editing a stop location or an Area boundary recalculates derived Area analytics. RouteHeat never rewrites the immutable raw route merely to change an Area match.
- Suggested outlines are conservative drafts based on legacy GPS route patterns. Review their shape and deliberately name one before saving it as a Delivery Area.

Area definitions are stored under the private `routeheat.deliveryAreas.v1` device state, included in checksummed transactional snapshots, and included in `.routeheat` backup files. When Cloud is signed in and the latest `supabase-setup.sql` has been run, definitions also merge through the account's private `routeheat_delivery_areas` table. Offline edits and deletions queue safely; revisions and update time select the newer copy without replacing unrelated local Areas.

## Daily use

### Start and run a route

1. Park, choose **Start route**, and enter the pace goal, planned stops, and optional package total.
2. Review readiness, choose optional context tags, and enable or disable a real-route Personal Ghost.
3. Use **Suggest** while training auto-stop behavior. Confirm or dismiss suggestions only while parked. Choose **Auto** only after reviewing how suggestions behave on this device.
4. Complete normal or multi-location stops, open totes, pause breaks, and use Route Tools for corrections or rescue phases. Each trusted stop is assigned to its drawn Area independently.
5. Treat ETA, Smart Coach, Ghost, and Tote Assistant as descriptive estimates. Manual controls remain authoritative.

### Finish and review

Finishing opens a brief celebration and a full debrief with fair best/toughest stretches, day-over-day context, workload, pace, package totals, forecast review, Where Time Went, quality confidence, Ghost result, records, awards, and the optional Neighborhood Snapshot card. The regular History replay remains the place for map animation. When Snapshot is enabled, its separate network request starts only after the route has finished and saved; the report remains usable while it builds.

History contains sortable workdays, Area filters and breakdowns, replay, weekly recaps, Moments, Ghost Rivalries, Personal Seasons, and Delivery Area profiles. **All time → Delivery Year** opens the yearly time-lapse. Shared recap and Area summaries are aggregate text and omit maps, coordinates, route IDs, exact workday times, and private Area names.

## Device storage and recovery

RouteHeat uses several intentionally separate protection layers:

| Layer | What it does | Important limit |
| --- | --- | --- |
| `localStorage` | Fast working mirror for finished routes, the active draft, recovery records, Delivery Area definitions, and selected settings | Clearing website data removes it |
| IndexedDB `routeheat-storage` | Transactionally stores full History and active-route state with checksums and logical clocks | It belongs to this browser installation and can also be cleared or evicted |
| Active-current + Route Vault ring | Replaces one compact live record during normal tracking and keeps up to eight action/trail checkpoints, independently anchoring the highest verified stop progress and richest compatible GPS trail | It protects poor-data and app-switch recovery, but remains device-local |
| IndexedDB commit journal | Keeps bounded metadata such as sequence, time, reason, checksum, logical clock, and changed key names | The journal metadata is separate from the full Route Vault checkpoints |
| Supabase | Mirrors signed-in finished routes, Delivery Area definitions and tombstones, route deletion/restoration state, and any completed aggregate Neighborhood Snapshot with revision-aware conflict handling | It does **not** upload an unfinished active-route draft; Snapshot generation also needs the Edge Function setup |
| `.routeheat` file | Portable, restorable export of finished routes, an eligible active draft, recovery state, private Delivery Area names/boundaries, and selected route/auto settings | The file contains sensitive route data and must be stored securely |

On startup, RouteHeat validates the device snapshots and reconciles them with the localStorage mirror without overwriting a logically newer valid copy. If IndexedDB is unavailable, localStorage remains active and Settings reports degraded protection.

These layers do not make browser storage permanent. Do not clear website data, remove the Home Screen app, reset the browser, or reinstall before confirming that finished routes are synced or a `.routeheat` backup is safely stored elsewhere. An active draft is device-only unless it was deliberately included in a `.routeheat` file.

### `.routeheat` backup versus CSV

Use **Settings → Data protection → Create backup** for recovery:

- The file uses `format: "routeheat-backup"`, format version 1, app schema 4, and an integrity checksum.
- Import first shows new, newer, unchanged, and recovery-record counts. Nothing changes before confirmation.
- Finished routes merge by logical identity and revision/time richness rather than blindly duplicating data.
- Delivery Areas merge by stable identity and newer revision/update time. Existing newer local definitions win, and an oversized combined set is rejected before any mutation.
- A different unfinished route already on the device is preserved; a conflicting imported draft is skipped.
- Import prepares and applies a transactional snapshot. If it fails, RouteHeat rolls back to the prior device state.

A `.routeheat` file is JSON and is **not encrypted by RouteHeat**. Keep it in protected device or cloud storage and never publish it; it can contain GPS coordinates and an active draft.

CSV is the 59-column analysis/archive export for spreadsheets and external tools. The original 44 columns remain in the same order; later fields describe derived primary, phase, and event Delivery Area matches, recorded delay reasons, and counted packages at each stop. It also retains legacy Route Family compatibility fields. RouteHeat does not import CSV, so CSV alone cannot rebuild History, Delivery Area boundaries, or Recently Deleted state.

### Recently Deleted and cloud restore

Recently Deleted lists only entries that still contain a complete finished-route recovery copy. Eligible local recovery works while offline or signed out, then cloud reactivation waits for the next authenticated sync. Keep the installation and its data until **Sync now** confirms success. Stale older revisions and unmarked legacy tombstones cannot silently re-delete a newer restored route; a future intentional deletion still works normally.

## Offline and PWA behavior

- After one successful online load, the service worker caches the application shell for offline route entry and history access.
- GPS stop logging, device snapshots, `.routeheat` export/import, and finished history can work without cloud connectivity.
- Supabase sign-in/sync, Neighborhood Snapshot generation/refresh, new Route Atmosphere lookups, the first screenshot-reader load, application updates, and OpenStreetMap tiles require a network connection.
- An uncached or offline map may be blank while stop totals and GPS data continue recording.
- Mobile operating systems can suspend GPS or audio after backgrounding. Return to RouteHeat and use the next parked tap if the OS requires a fresh audio gesture.

### GitHub Pages deployment and updates

1. Upload the **contents** of the RouteHeat package to the repository root; do not upload only a ZIP or create an extra outer folder.
2. Replace `index.html`, `manifest.webmanifest`, `sw.js`, documentation, and the complete `assets` directory as one release. Cache names and local asset query versions must match that release.
3. In **Settings → Pages**, deploy the `main` branch from `/ (root)` and wait for the deployment to finish.
4. Open the published URL once while online. Fully close and reopen the installed PWA; apply an in-app update only while parked.
5. Never clear website data or uninstall/reinstall merely to force an update. Create a `.routeheat` backup first if removal is unavoidable.

On iPhone, open the published URL in Safari and use **Share → Add to Home Screen**. On Android, use Chrome's **Install app** or **Add to Home screen**.

## Privacy and map tiles

- Delivery Area names and boundary geometry remain device-private while signed out. When Cloud is signed in, they are uploaded only to that account's separate RLS-protected Delivery Area table so another signed-in installation can restore them; they are never embedded in shared summaries or route rows.
- Route history, context tags, automatic-stop training, Moments, Seasons, Ghosts, and forecasts remain on the device unless included in a `.routeheat` file or, for supported finished-route data, synced to the signed-in Supabase account.
- Supabase Row Level Security restricts cloud rows to the signed-in account.
- Neighborhood Snapshot is optional and off by default. When enabled and requested, Supabase reads only the required fields from the already cloud-synced finished route and temporarily sends valid stop coordinates to U.S. Census services to identify Census tracts. The returned route card stores aggregate tract estimates, coverage, and source metadata—not addresses, individual property records, or another copy of stop coordinates.
- Neighborhood values use the 2020–2024 American Community Survey 5-year Detailed Tables. They can lag current market conditions and carry sampling uncertainty. “Typical delivered-area median value” is a stop-weighted median of tract estimates, not a value for any house on the route.
- This product uses the Census Bureau Data API but is not endorsed or certified by the Census Bureau.
- Route Atmosphere uses route dates and up to three representative coordinates rounded to `0.01°` with Open-Meteo; it never sends the full trail, stop list, address, packages, Amazon summary, screenshot, or account identifier. Open-Meteo receives normal network metadata and may apply its own retention policy. Saved weather values are approximate modeled summaries under CC BY 4.0, not observations from a weather station on the route. Driver-entered observations remain separately identified.
- Pit Stops stores saved bathroom coordinates and notes locally and includes them in `.routeheat` backups. They are not published or synced to a public directory. Selecting Directions opens an external maps service with that place's destination coordinates; showing a map requests ordinary map tiles.
- Amazon summary screenshots and raw OCR text stay ephemeral in the browser. Tesseract.js and its English model are loaded from jsDelivr only after an explicit scan request; they read the temporary downsized canvas on the device. Only user-confirmed numeric summary fields can be saved with the route.
- Shared summaries deliberately omit precise route geometry and private identifiers, but always review generated text before sharing.
- OpenStreetMap tiles are fetched from an external tile service. That provider can receive normal network metadata and the geographic tile coordinates requested for the visible map. RouteHeat does not send stop notes, package counts, Area names/boundaries, or full saved route records to the tile provider.
- Repeat Stops groups approximate GPS areas, not verified street addresses.
- CSV and `.routeheat` files can contain precise location history. Treat them as private.

## Main files

- `index.html` — accessible mobile interface and modal shells
- `assets/styles.css` — established Dark/Light appearance, app-theme accents, responsive, reduced-motion, and map presentation
- `assets/routeheat-7.css` — Route Atmosphere, scanner, Pace Orchestra, and story-feature presentation
- `assets/routeheat-8.css` — shared RouteHeat 8 visual system, Drive Pro, responsive polish, and accessibility layer
- `assets/app.js` — route workflow, 7.0 integration, intelligence, local recovery, backup/import, history, reports, and maps
- `assets/route-atmosphere.js` — coarse-location modeled conditions, aggregation, moon phase, and cards
- `assets/route-intake.js` — editable summary parser and lazy on-device screenshot OCR
- `assets/pace-orchestra.js` — deterministic local Web Audio route compositions
- `assets/routeheat-storage.js` — IndexedDB transactional snapshots and metadata journal
- `assets/cloud.js` — Supabase authentication, finished-route sync, deletion, and restore conflict handling
- `assets/supabase-config.js` — Supabase project URL and browser-safe publishable key
- `manifest.webmanifest` and `sw.js` — installation metadata and offline application-shell cache
- `supabase-setup.sql` and `SUPABASE_SETUP.md` — optional core cloud setup
- `supabase-neighborhood-setup.sql` — aggregate Snapshot cache, protected rate limit, and cleanup migration
- `supabase/functions/neighborhood-snapshot/index.ts` and `supabase/config.toml` — authenticated Census Edge Function source and deployment configuration

Map data is provided by OpenStreetMap and displayed with Leaflet. Density rendering uses Leaflet.heat.
