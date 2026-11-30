/* Small, dependency-free Drive models. No extra GPS watcher, network call or timer. */
((root) => {
  'use strict';
  const integer = (v, max = 9999) => (typeof v === 'number' || typeof v === 'string' && /^\d+$/.test(v.trim())) && Number.isInteger(Number(v)) && Number(v) >= 0 && Number(v) <= max ? Number(v) : null;
  function stopClock(route, now = Date.now()) {
    const base = {ms: 0, label: 'STOP CLOCK', detail: 'Starts with stationary GPS', state: 'waiting', progress: 0};
    if (!route || route.endedAt) return base;
    if (route.pausedAt) return {...base, state: 'paused', detail: 'Route paused'};
    const s = route.delaySession;
    if (!s) return {...base, detail: 'Waiting for stationary GPS'};
    if (s.consumed) return {...base, state: 'done', detail: 'Stop recorded · ready for the next'};
    const observed = Math.max(0, Math.min(10800000, Number(s.observedStationaryMs) || 0));
    const age = now - Number(s.lastAt || 0), fresh = s.lastAt != null && age >= 0 && age <= 12000;
    if (!fresh) return {...base, ms: observed, state: 'gap', detail: 'GPS stale · clock held', progress: Math.min(1, observed / 180000)};
    if (s.closedAt || !s.stationary || s.stationaryHits < 2) return {...base, state: 'moving', detail: 'Waiting for the van to stop'};
    // Only interpolate a few seconds beyond a fresh stationary fix; never bridge
    // an app suspension/GPS gap or present travel time as service time.
    const ms = observed + Math.min(age, 5000);
    return {...base, ms, state: 'parked', detail: s.hasGpsGap ? 'Observed parked time · GPS gaps excluded' : 'Observed parked time · GPS estimate', progress: Math.min(1, ms / 180000)};
  }
  function normalizeSweeps(items) {
    const seen = new Set();
    return (Array.isArray(items) ? items : []).filter(item => item && typeof item === 'object').map(item => ({
      version: 1, id: String(item.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0,160),
      timestamp: integer(item.timestamp, 8640000000000000),
      sourceRouteId: String(item.sourceRouteId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0,160),
      stops: integer(item.stops), packages: integer(item.packages),
      afterCompletedStop: integer(item.afterCompletedStop),
      beforePlannedStops: integer(item.beforePlannedStops), afterPlannedStops: integer(item.afterPlannedStops),
      beforeTotalPackages: integer(item.beforeTotalPackages), afterTotalPackages: integer(item.afterTotalPackages)
    })).filter(item => item.id && item.timestamp && item.stops > 0 && item.beforePlannedStops != null && item.afterPlannedStops != null && item.beforePlannedStops - item.afterPlannedStops === item.stops && !seen.has(item.id) && seen.add(item.id)).slice(-200);
  }
  function applySweep(route, input, now = Date.now(), id = '') {
    if (!route || route.endedAt) throw new Error('Start or resume a route first.');
    if (!integer(now, 8640000000000000)) throw new Error('The handoff time is invalid.');
    const sweeps = normalizeSweeps(route.sweeps);
    if (sweeps.some(item => item.id === id)) return false;
    if (sweeps.length >= 200) throw new Error('This route has reached the handoff limit.');
    const completed = route.stops?.length || 0, planned = integer(route.plannedStops), stops = integer(input.stops), packages = integer(input.packages);
    if (planned == null || !stops || stops > Math.max(0, planned - completed)) throw new Error('Enter the number of remaining stops handed to the other driver.');
    if (input.packages !== '' && input.packages != null && packages == null) throw new Error('Packages must be a whole number, or leave it blank if unknown.');
    const total = integer(route.totalPackages), delivered = (route.stops || []).reduce((sum, stop) => sum + (integer(stop.packageCount) || 0), 0);
    if (total != null && packages != null && packages > Math.max(0, total - delivered)) throw new Error('Transferred packages cannot exceed the uncounted packages in your plan.');
    if (!/^[a-zA-Z0-9_-]{1,160}$/.test(id)) throw new Error('A handoff ID is required.');
    const event = {version: 1, id, sourceRouteId: String(route.id || ''), timestamp: now, stops, packages, afterCompletedStop: completed, beforePlannedStops: planned, afterPlannedStops: planned - stops, beforeTotalPackages: total, afterTotalPackages: total != null && packages != null ? total - packages : null};
    route.sweeps = [...sweeps, event];
    route.plannedStops = event.afterPlannedStops;
    route.totalPackages = event.afterTotalPackages;
    if (event.afterTotalPackages == null) { route.packageCountComplete = false; route.packagePlanUnknownAfterSweep = true; }
    // Original/rescue phase loads remain an audit trail, not delivered counts.
    return event;
  }
  function sweepSummary(route) {
    const events = normalizeSweeps(route?.sweeps);
    return {events, count: events.length, stops: events.reduce((sum, item) => sum + item.stops, 0), packages: events.length && events.every(item => item.packages != null) ? events.reduce((sum, item) => sum + item.packages, 0) : null};
  }
  function sweepHtml(route) {
    const s = sweepSummary(route);
    return s.count ? `<div class="report-highlight sweep-report"><span>Help received · got swept</span><b>${s.stops} stops handed off${s.packages == null ? ' · package count unknown' : ` · ${s.packages} packages`}</b><p>Across ${s.count} handoff${s.count === 1 ? '' : 's'}. Not counted as your completed deliveries. Your remaining plan was reduced.</p></div>` : '';
  }
  root.RouteHeatDrive1020 = Object.freeze({stopClock, normalizeSweeps, applySweep, sweepSummary, sweepHtml});
})(typeof window !== 'undefined' ? window : globalThis);
