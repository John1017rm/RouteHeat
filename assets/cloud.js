(() => {
  'use strict';
  if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('practice')==='1')return;

  const CONFIG = window.ROUTEHEAT_SUPABASE || {};
  const TABLE = CONFIG.table || 'routeheat_routes';
  const AREAS_TABLE = CONFIG.areasTable || 'routeheat_delivery_areas';
  const SNAPSHOT_FUNCTION = CONFIG.snapshotFunction || 'neighborhood-snapshot';
  const ROUTES_KEY = 'routeheat.routes.v2';
  const DELIVERY_AREAS_KEY = 'routeheat.deliveryAreas.v1';
  const AREA_DELETIONS_KEY = 'routeheat.cloud.areaDeletions.v1';
  const OWNER_KEY = 'routeheat.cloud.owner.v1';
  const DELETIONS_KEY = 'routeheat.cloud.deletions.v1';
  const BLOCKLIST_KEY = 'routeheat.cloud.deletedRoutes.v1';
  const RESTORES_KEY = 'routeheat.cloud.restores.v1';
  const LAST_SYNC_KEY = 'routeheat.cloud.lastSync.v1';
  const SNAPSHOT_DELETIONS_KEY = 'routeheat.neighborhood.deletions.v1';
  const $ = selector => document.querySelector(selector);
  let client = null;
  let session = null;
  let syncing = false;
  let syncRequested = false;
  let passiveSyncTimer = 0;
  let retryEditOnReconnect = false;
  let latestCompletedSyncAt = 0;
  let cloudModalReturnFocus = null;
  let applyingAreaCloudMerge = false;

  const DELIVERY_AREA_LIMIT = 250;
  const DELIVERY_AREA_VERTEX_LIMIT = 64;

  const readJson = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  };
  const localRoutes = () => readJson(ROUTES_KEY, []);
  const boundedText = (value, max) => String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
  const areaIdOf = value => boundedText(value?.areaId ?? value?.area_id ?? value?.id, 192);
  const mapCoordinate = value => {
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  };
  const validAreaPoint = value => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const lat = mapCoordinate(value.lat), lng = mapCoordinate(value.lng);
    if (lat == null || lng == null || Math.abs(lat) > 90 || Math.abs(lng) > 180 || (lat === 0 && lng === 0)) return null;
    return {lat, lng};
  };
  const areaProjection = (point, latitude) => {
    const cosine = Math.max(.01, Math.cos((Number(latitude) || 0) * Math.PI / 180));
    return {x: point.lng * 111320 * cosine, y: point.lat * 110540};
  };
  function areaPolygonSize(polygon) {
    const latitude = polygon.reduce((sum, point) => sum + point.lat, 0) / polygon.length;
    const points = polygon.map(point => areaProjection(point, latitude));
    let twice = 0;
    points.forEach((point, index) => {
      const next = points[(index + 1) % points.length];
      twice += point.x * next.y - next.x * point.y;
    });
    return Math.abs(twice) / 2;
  }
  const segmentOrientation = (a, b, c) => {
    const value = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    return Math.abs(value) < 1e-7 ? 0 : Math.sign(value);
  };
  const pointOnSegment = (point, a, b) => segmentOrientation(a, b, point) === 0
    && point.x >= Math.min(a.x, b.x) - 1e-6 && point.x <= Math.max(a.x, b.x) + 1e-6
    && point.y >= Math.min(a.y, b.y) - 1e-6 && point.y <= Math.max(a.y, b.y) + 1e-6;
  function areaSegmentsIntersect(firstA, firstB, secondA, secondB) {
    const o1 = segmentOrientation(firstA, firstB, secondA), o2 = segmentOrientation(firstA, firstB, secondB), o3 = segmentOrientation(secondA, secondB, firstA), o4 = segmentOrientation(secondA, secondB, firstB);
    if (o1 !== o2 && o3 !== o4) return true;
    return (!o1 && pointOnSegment(secondA, firstA, firstB))
      || (!o2 && pointOnSegment(secondB, firstA, firstB))
      || (!o3 && pointOnSegment(firstA, secondA, secondB))
      || (!o4 && pointOnSegment(firstB, secondA, secondB));
  }
  function areaPolygonSelfIntersects(polygon) {
    const latitude = polygon.reduce((sum, point) => sum + point.lat, 0) / polygon.length;
    const points = polygon.map(point => areaProjection(point, latitude)), count = points.length;
    for (let first = 0; first < count; first++) {
      const firstNext = (first + 1) % count;
      for (let second = first + 1; second < count; second++) {
        const secondNext = (second + 1) % count;
        if (first === second || firstNext === second || secondNext === first || (first === 0 && secondNext === 0)) continue;
        if (areaSegmentsIntersect(points[first], points[firstNext], points[second], points[secondNext])) return true;
      }
    }
    return false;
  }
  function normalizeDeliveryArea(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || Number(raw.version) !== 1) return null;
    const id = areaIdOf(raw), name = boundedText(raw.name, 40), color = String(raw.color || '').toLowerCase();
    if (!id || !name || !/^#[0-9a-f]{6}$/.test(color) || !Array.isArray(raw.polygon) || raw.polygon.length < 3 || raw.polygon.length > DELIVERY_AREA_VERTEX_LIMIT + 1) return null;
    const polygon = [];
    for (const candidate of raw.polygon) {
      const point = validAreaPoint(candidate);
      if (!point) return null;
      const duplicate = polygon.some(existing => Math.abs(existing.lat - point.lat) < 1e-7 && Math.abs(existing.lng - point.lng) < 1e-7);
      if (!duplicate) polygon.push(point);
    }
    if (polygon.length > 3 && Math.abs(polygon[0].lat - polygon.at(-1).lat) < 1e-7 && Math.abs(polygon[0].lng - polygon.at(-1).lng) < 1e-7) polygon.pop();
    if (polygon.length < 3 || polygon.length > DELIVERY_AREA_VERTEX_LIMIT || areaPolygonSize(polygon) < 25 || areaPolygonSelfIntersects(polygon)) return null;
    const createdAt = Math.round(Number(raw.createdAt)), rawUpdatedAt = Math.round(Number(raw.updatedAt)), revision = Math.round(Number(raw.revision)), priority = Math.round(Number(raw.priority) || 0);
    if (!Number.isFinite(createdAt) || createdAt <= 0 || !Number.isFinite(rawUpdatedAt) || rawUpdatedAt <= 0 || !Number.isInteger(revision) || revision < 1 || revision > 2147483647 || priority < -100000 || priority > 100000) return null;
    const updatedAt = Math.max(createdAt, rawUpdatedAt);
    const normalized = {version: 1, id, name, color, priority, polygon, createdAt, updatedAt, revision};
    return JSON.stringify(normalized).length <= 131072 ? normalized : null;
  }
  const areaSort = (first, second) => Number(second.priority) - Number(first.priority)
    || areaPolygonSize(first.polygon) - areaPolygonSize(second.polygon)
    || String(first.id).localeCompare(String(second.id));
  function localDeliveryAreas({strict = false} = {}) {
    let parsed = [];
    try { parsed = JSON.parse(localStorage.getItem(DELIVERY_AREAS_KEY) || '[]'); }
    catch {
      if (strict) throw new Error('Local Delivery Area data is unreadable. It was not changed or uploaded.');
    }
    const byId = new Map();
    if (!Array.isArray(parsed)) {
      if (strict) throw new Error('Local Delivery Area data is unreadable. It was not changed or uploaded.');
      return [];
    }
    if (strict && parsed.length > DELIVERY_AREA_LIMIT) throw new Error(`Local data exceeds the ${DELIVERY_AREA_LIMIT} Delivery Area safety limit. It was not changed or uploaded.`);
    parsed.slice(0, DELIVERY_AREA_LIMIT + 1).forEach(raw => {
      const area = normalizeDeliveryArea(raw);
      if (!area) {
        if (strict) throw new Error('A local Delivery Area is invalid. Local Areas were left unchanged.');
        return;
      }
      const current = byId.get(area.id);
      if (strict && current) throw new Error('Local Delivery Areas contain a duplicate identifier. Local Areas were left unchanged.');
      if (!current || compareAreaCandidates(areaCandidate(area), areaCandidate(current)) > 0) byId.set(area.id, area);
    });
    return [...byId.values()].sort(areaSort);
  }
  function areaDeletionQueue({strict = false} = {}) {
    let parsed = [];
    try { parsed = JSON.parse(localStorage.getItem(AREA_DELETIONS_KEY) || '[]'); }
    catch {
      if (strict) throw new Error('The offline Delivery Area deletion queue is unreadable. Local Areas were left unchanged.');
    }
    const byId = new Map();
    if (!Array.isArray(parsed)) {
      if (strict) throw new Error('The offline Delivery Area deletion queue is unreadable. Local Areas were left unchanged.');
      return [];
    }
    parsed.slice(-500).forEach(raw => {
      const areaId = areaIdOf(raw), revision = Math.round(Number(raw?.revision)), updatedAt = versionTime(raw?.updatedAt ?? raw?.deletedAt);
      if (!areaId || !Number.isInteger(revision) || revision < 1 || !updatedAt) {
        if (strict) throw new Error('The offline Delivery Area deletion queue is invalid. Local Areas were left unchanged.');
        return;
      }
      const candidate = {areaId, revision, updatedAt, deletedAt: new Date(updatedAt).toISOString()};
      const current = byId.get(areaId);
      if (!current || compareAreaCandidates(areaCandidate(candidate, true), areaCandidate(current, true)) > 0) byId.set(areaId, candidate);
    });
    return [...byId.values()].slice(-500);
  }
  function saveAreaDeletions(items) {
    const raw = JSON.stringify(items.slice(-500));
    localStorage.setItem(AREA_DELETIONS_KEY, raw);
    window.dispatchEvent(new CustomEvent('routeheat:area-deletion-queue-changed', {detail: {raw, count: items.length}}));
  }
  function areaCandidate(value, deleted = false, cloudUpdatedAt = null) {
    const area = deleted ? null : normalizeDeliveryArea(value);
    return {
      id: areaIdOf(area || value),
      area,
      deleted,
      revision: Math.max(1, Math.round(Number(value?.revision ?? area?.revision) || 1)),
      updatedAt: versionTime(value?.updatedAt ?? value?.deletedAt ?? cloudUpdatedAt ?? area?.updatedAt)
    };
  }
  function compareAreaCandidates(first, second) {
    if (!first && !second) return 0;
    if (!first) return -1;
    if (!second) return 1;
    if (first.revision !== second.revision) return first.revision > second.revision ? 1 : -1;
    if (first.updatedAt !== second.updatedAt) return first.updatedAt > second.updatedAt ? 1 : -1;
    if (first.deleted !== second.deleted) return first.deleted ? 1 : -1;
    return 0;
  }
  async function fullLocalRoutes() {
    const history = window.RouteHeatHistory;
    try { await (history?.ready?.() || window.RouteHeatStorageReady); }
    catch {}
    try {
      const items = history?.read?.();
      if (Array.isArray(items)) return items;
    } catch {}
    return localRoutes();
  }
  const deletionQueue = () => readJson(DELETIONS_KEY, []);
  const deletionBlocklist = () => readJson(BLOCKLIST_KEY, []);
  const restoreQueue = () => readJson(RESTORES_KEY, []);
  const snapshotDeletionQueue = () => readJson(SNAPSHOT_DELETIONS_KEY, []).filter(item => item && item.routeId);
  const saveDeletions = items => localStorage.setItem(DELETIONS_KEY, JSON.stringify(items));
  const saveBlocklist = items => localStorage.setItem(BLOCKLIST_KEY, JSON.stringify(items.slice(-500)));
  const saveRestores = items => localStorage.setItem(RESTORES_KEY, JSON.stringify(items.slice(-500)));
  const iso = value => value ? new Date(value).toISOString() : null;
  const routeIdOf = route => route?.id == null ? '' : String(route.id);
  const timeKey = value => {
    if (value == null) return '';
    const parsed = typeof value === 'number' ? value : Date.parse(value);
    return Number.isFinite(parsed) ? String(parsed) : String(value);
  };
  const routeSignature = route => {
    const stops = Array.isArray(route?.stops) ? route.stops : [];
    return {
      id: routeIdOf(route),
      startedAt: timeKey(route?.startedAt),
      endedAt: timeKey(route?.endedAt),
      stopCount: stops.length,
      firstStop: timeKey(stops[0]?.timestamp),
      lastStop: timeKey(stops.at(-1)?.timestamp)
    };
  };
  const versionNumber = value => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  };
  const versionTime = value => {
    if (value == null || value === '') return 0;
    const parsed = typeof value === 'number' ? value : Date.parse(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  };
  let knownDeliveryAreas = new Map(localDeliveryAreas().map(area => [area.id, area]));
  function routeVersion(route, cloudUpdatedAt = null) {
    return {
      schema: versionNumber(route?.schemaVersion ?? route?.schema),
      revision: versionNumber(route?.revision),
      updatedAt: versionTime(route?.updatedAt)
        || versionTime(cloudUpdatedAt)
        || versionTime(route?.endedAt)
        || versionTime(route?.startedAt)
    };
  }
  function compareRouteVersions(firstRoute, secondRoute, firstCloudUpdatedAt = null, secondCloudUpdatedAt = null) {
    const first = routeVersion(firstRoute, firstCloudUpdatedAt);
    const second = routeVersion(secondRoute, secondCloudUpdatedAt);
    if (first.schema !== second.schema) return first.schema > second.schema ? 1 : -1;
    if (first.revision !== second.revision) return first.revision > second.revision ? 1 : -1;
    if (first.updatedAt !== second.updatedAt) return first.updatedAt > second.updatedAt ? 1 : -1;
    return 0;
  }
  const compactMirrorOnly = route => route?.localMirrorTrackOmitted === true
    && !(Array.isArray(route?.track) && route.track.length);
  const hasRecordedTrail = route => Array.isArray(route?.track) && route.track.length > 0;
  const compactNeighborhoodOnly = route => route?.localMirrorNeighborhoodDetailOmitted === true
    && !(Array.isArray(route?.neighborhoodSnapshot?.areas) && route.neighborhoodSnapshot.areas.length)
    && !(Array.isArray(route?.neighborhoodSnapshot?.phases) && route.neighborhoodSnapshot.phases.length);
  const hasNeighborhoodDetail = route => (Array.isArray(route?.neighborhoodSnapshot?.areas) && route.neighborhoodSnapshot.areas.length > 0)
    || (Array.isArray(route?.neighborhoodSnapshot?.phases) && route.neighborhoodSnapshot.phases.length > 0);
  const compactConnectionOnly = route => route?.localMirrorConnectionSamplesOmitted === true
    && !(Array.isArray(route?.connectionSamples) && route.connectionSamples.length);
  const hasConnectionDetail = route => Array.isArray(route?.connectionSamples) && route.connectionSamples.length > 0;
  const sameRouteIdentity = (firstRoute, secondRoute) => {
    const firstId = routeIdOf(firstRoute), secondId = routeIdOf(secondRoute);
    if (firstId && secondId) return firstId === secondId;
    return timeKey(firstRoute?.startedAt) && timeKey(firstRoute?.startedAt) === timeKey(secondRoute?.startedAt);
  };
  const stopIdentity = stop => stop?.id != null && String(stop.id)
    ? `id:${String(stop.id)}`
    : timeKey(stop?.timestamp) ? `time:${timeKey(stop.timestamp)}` : '';
  function isStrictStopSuperset(firstRoute, secondRoute) {
    const firstStops = Array.isArray(firstRoute?.stops) ? firstRoute.stops : [];
    const secondStops = Array.isArray(secondRoute?.stops) ? secondRoute.stops : [];
    if (!sameRouteIdentity(firstRoute, secondRoute) || firstStops.length <= secondStops.length) return false;
    if (!secondStops.length) return firstStops.length > 0;
    const firstKeys = new Set(firstStops.map(stopIdentity).filter(Boolean));
    const secondKeys = secondStops.map(stopIdentity);
    return secondKeys.every(Boolean) && secondKeys.every(key => firstKeys.has(key));
  }
  function hasExplicitStopReduction(reducedRoute, fullerRoute) {
    const reducedStops = Array.isArray(reducedRoute?.stops) ? reducedRoute.stops : [];
    const fullerStops = Array.isArray(fullerRoute?.stops) ? fullerRoute.stops : [];
    const missingCount = Math.max(0, fullerStops.length - reducedStops.length);
    if (!missingCount) return false;
    const fullerSavedAt = Math.max(
      versionTime(fullerRoute?.updatedAt),
      versionTime(fullerRoute?.draftSavedAt),
      ...((fullerRoute?.stops || []).map(stop => versionTime(stop?.timestamp)))
    );
    const reductions = (reducedRoute?.corrections || []).filter(correction => {
      const type = String(correction?.type || '');
      return ['deleted-stop', 'undo-stop'].includes(type)
        && versionTime(correction?.timestamp) >= fullerSavedAt;
    });
    const reducedKeys = new Set(reducedStops.map(stopIdentity).filter(Boolean));
    const missingKeys = fullerStops.map(stopIdentity).filter(key => key && !reducedKeys.has(key));
    const correctedKeys = new Set(reductions.map(correction => correction?.stopId == null ? '' : `id:${String(correction.stopId)}`).filter(Boolean));
    if (missingKeys.length === missingCount && missingKeys.every(key => key.startsWith('id:'))) {
      return missingKeys.every(key => correctedKeys.has(key));
    }
    return new Set(reductions.map(correction => String(correction?.stopId ?? correction?.id ?? correction?.timestamp ?? ''))).size >= missingCount;
  }
  function routeCopiesCanShareTrail(firstRoute, secondRoute) {
    if (!firstRoute || !secondRoute) return false;
    return exactRouteContentMatch(routeSignature(firstRoute), routeSignature(secondRoute));
  }
  function enrichPreferredRouteCopy(preferredRoute, alternateRoute) {
    if (!routeCopiesCanShareTrail(preferredRoute, alternateRoute)) return preferredRoute;
    let enriched = preferredRoute, changed = false;
    if (compactMirrorOnly(preferredRoute) && hasRecordedTrail(alternateRoute)) {
      enriched = {...preferredRoute};
      enriched.track = alternateRoute.track;
      if (Array.isArray(alternateRoute.trackBreaks)) enriched.trackBreaks = alternateRoute.trackBreaks;
      if (Array.isArray(alternateRoute.trackBreakTimes)) enriched.trackBreakTimes = alternateRoute.trackBreakTimes;
      enriched.recordedDistanceMeters = Math.max(Number(preferredRoute.recordedDistanceMeters) || 0, Number(alternateRoute.recordedDistanceMeters) || 0);
      enriched.localMirrorTrackOmitted = false;
      const alternateStops = new Map(), alternateStopsByTime = new Map();
      (alternateRoute.stops || []).forEach(stop => {
        if (stop?.id != null) alternateStops.set(String(stop.id), stop);
        const timestamp = timeKey(stop?.timestamp);
        if (timestamp && !alternateStopsByTime.has(timestamp)) alternateStopsByTime.set(timestamp, stop);
      });
      enriched.stops = (preferredRoute.stops || []).map((stop, index) => {
        const timestamp = timeKey(stop?.timestamp), sameIndex = alternateRoute.stops?.[index], alternate = (stop?.id != null ? alternateStops.get(String(stop.id)) : null) || (timestamp ? alternateStopsByTime.get(timestamp) : null) || (timeKey(sameIndex?.timestamp) === timestamp ? sameIndex : null), trackIndex = Number(alternate?.trackIndex);
        return Number.isInteger(trackIndex) && trackIndex >= 0 ? {...stop, trackIndex} : stop;
      });
      changed = true;
    }
    if (compactNeighborhoodOnly(enriched) && hasNeighborhoodDetail(alternateRoute)) {
      const preferredSnapshot = enriched.neighborhoodSnapshot, alternateSnapshot = alternateRoute.neighborhoodSnapshot, sameSnapshot = preferredSnapshot && alternateSnapshot && ((preferredSnapshot.inputHash && preferredSnapshot.inputHash === alternateSnapshot.inputHash) || preferredSnapshot.source?.generatedAt === alternateSnapshot.source?.generatedAt);
      if (sameSnapshot) {
        if (!changed) enriched = {...enriched};
        enriched.neighborhoodSnapshot = {...preferredSnapshot, areas:alternateSnapshot.areas || [], phases:alternateSnapshot.phases || []};
        enriched.localMirrorNeighborhoodDetailOmitted = false;
        changed = true;
      }
    }
    if (compactConnectionOnly(enriched) && hasConnectionDetail(alternateRoute)) {
      if (!changed) enriched = {...enriched};
      enriched.connectionSamples = alternateRoute.connectionSamples;
      enriched.localMirrorConnectionSamplesOmitted = false;
      changed = true;
    }
    return changed ? enriched : preferredRoute;
  }
  function compareRouteCopies(firstRoute, secondRoute, firstCloudUpdatedAt = null, secondCloudUpdatedAt = null) {
    if (isStrictStopSuperset(firstRoute, secondRoute) && !hasExplicitStopReduction(secondRoute, firstRoute)) return 1;
    if (isStrictStopSuperset(secondRoute, firstRoute) && !hasExplicitStopReduction(firstRoute, secondRoute)) return -1;
    const version = compareRouteVersions(firstRoute, secondRoute, firstCloudUpdatedAt, secondCloudUpdatedAt);
    if (version) return version;
    if (compactMirrorOnly(firstRoute) && hasRecordedTrail(secondRoute)) return -1;
    if (compactMirrorOnly(secondRoute) && hasRecordedTrail(firstRoute)) return 1;
    if (compactNeighborhoodOnly(firstRoute) && hasNeighborhoodDetail(secondRoute)) return -1;
    if (compactNeighborhoodOnly(secondRoute) && hasNeighborhoodDetail(firstRoute)) return 1;
    if (compactConnectionOnly(firstRoute) && hasConnectionDetail(secondRoute)) return -1;
    if (compactConnectionOnly(secondRoute) && hasConnectionDetail(firstRoute)) return 1;
    return 0;
  }
  function signaturesMatch(first, second) {
    if (!first || !second) return false;
    if (first.id && second.id && first.id === second.id) return true;
    if (first.startedAt && second.startedAt && first.startedAt === second.startedAt) return true;
    if (first.stopCount !== second.stopCount) return false;
    if (first.firstStop && second.firstStop && first.lastStop && second.lastStop && first.firstStop === second.firstStop && first.lastStop === second.lastStop) return true;
    const startA = Number(first.startedAt), startB = Number(second.startedAt), endA = Number(first.endedAt), endB = Number(second.endedAt);
    return first.stopCount > 0
      && Number.isFinite(startA) && Number.isFinite(startB) && Math.abs(startA - startB) <= 300000
      && Number.isFinite(endA) && Number.isFinite(endB) && Math.abs(endA - endB) <= 300000;
  }
  function exactRouteContentMatch(first, second) {
    if (!first || !second || !first.startedAt || first.startedAt !== second.startedAt) return false;
    return first.stopCount === second.stopCount
      && first.firstStop === second.firstStop
      && first.lastStop === second.lastStop;
  }
  function remoteRowMatchesRoute(row, route) {
    if (!row || !route) return false;
    const routeId = routeIdOf(route), payloadId = routeIdOf(row.route_data), rowId = row.route_id == null ? '' : String(row.route_id);
    if (routeId && (routeId === rowId || routeId === payloadId)) return true;
    const target = routeSignature(route), candidate = routeSignature(row.route_data);
    if (!candidate.startedAt && row.started_at) candidate.startedAt = timeKey(row.started_at);
    return signaturesMatch(target, candidate);
  }
  function remoteRowsMatch(first, second) {
    if (!first || !second) return false;
    const firstRowId = first.route_id == null ? '' : String(first.route_id), secondRowId = second.route_id == null ? '' : String(second.route_id);
    const firstPayloadId = routeIdOf(first.route_data), secondPayloadId = routeIdOf(second.route_data);
    if (firstRowId && (firstRowId === secondRowId || firstRowId === secondPayloadId)) return true;
    if (firstPayloadId && (firstPayloadId === secondRowId || firstPayloadId === secondPayloadId)) return true;
    const firstSignature = routeSignature(first.route_data), secondSignature = routeSignature(second.route_data);
    if (!firstSignature.startedAt && first.started_at) firstSignature.startedAt = timeKey(first.started_at);
    if (!secondSignature.startedAt && second.started_at) secondSignature.startedAt = timeKey(second.started_at);
    return signaturesMatch(firstSignature, secondSignature);
  }
  const deletionTime = item => versionTime(item?.deletedAt ?? item?.deleted_at);
  const deletionIntentTime = item => versionTime(item?.deletionIntentAt ?? item?.routeData?.deletionIntentAt ?? item?.route_data?.deletionIntentAt);
  const explicitDeletionTime = item => {
    const intent = deletionIntentTime(item), deleted = deletionTime(item);
    return intent && deleted && Math.abs(intent - deleted) <= 1000 ? intent : 0;
  };
  const restoredTime = value => versionTime(value?.restoredAt ?? value?.routeData?.restoredAt ?? value?.route_data?.restoredAt);
  function deletionMatchesRoute(item, route) {
    if (!item || !route) return false;
    const itemRoute = item.routeData || item.route_data;
    const itemId = String(item.routeId ?? item.route_id ?? routeIdOf(itemRoute));
    const routeId = routeIdOf(route);
    if (itemId && routeId && itemId === routeId) return true;
    const signature = item.signature || routeSignature(itemRoute);
    return signaturesMatch({...signature, id: ''}, {...routeSignature(route), id: ''});
  }
  function winningRestoredRows(rows) {
    return (rows || []).filter(row => {
      if (row.deleted_at) return false;
      const restoreAt = restoredTime(row.route_data);
      if (!restoreAt) return false;
      const latestExplicitDelete = Math.max(0, ...(rows || [])
        .filter(candidate => candidate.deleted_at && remoteRowsMatch(row, candidate))
        .map(explicitDeletionTime));
      return restoreAt > latestExplicitDelete;
    });
  }
  async function matchingRemoteRows(userId, route) {
    const columns = 'route_id,route_data,started_at,updated_at,deleted_at', queries = [], routeId = routeIdOf(route), startedAt = versionTime(route?.startedAt);
    if (routeId) {
      queries.push(client.from(TABLE).select(columns).eq('user_id', userId).eq('route_id', routeId));
      queries.push(client.from(TABLE).select(columns).eq('user_id', userId).contains('route_data', {id: route.id}));
    }
    if (startedAt) queries.push(client.from(TABLE).select(columns).eq('user_id', userId).eq('started_at', new Date(startedAt).toISOString()));
    const results = await Promise.all(queries);
    const rows = new Map();
    results.forEach(({data, error}) => {
      if (error) throw error;
      (data || []).forEach(row => {
        if (remoteRowMatchesRoute(row, route)) rows.set(String(row.route_id), row);
      });
    });
    return [...rows.values()];
  }
  const chunks = (items, size = 5) => Array.from(
    {length: Math.ceil(items.length / size)},
    (_, index) => items.slice(index * size, index * size + size)
  );

  async function saveLocalRoutes(items, expectedFingerprint) {
    const sorted = items.slice().sort((a, b) => (b.startedAt || 0) - (a.startedAt || 0));
    const after = JSON.stringify(sorted);
    const history = window.RouteHeatHistory;
    if (history?.replace) {
      // The caller already checked this exact snapshot just before entering.
      // replace() still rechecks freshness at commit, even for unchanged data.
      const changed = expectedFingerprint !== after;
      try {
        // Even unchanged history needs a verified checkpoint: an earlier save
        // may still exist only in memory after the compact mirror filled up.
        if (await history.replace(sorted, {expectedFingerprint}) === false) throw new Error('Device history save failed.');
      } catch (error) {
        if (error?.code === 'ROUTEHEAT_HISTORY_CHANGED') throw error;
        throw new Error('Cloud was reached, but this browser could not save a complete device copy. Keep RouteHeat open and use Settings → Storage health to export a backup before freeing space.', {cause:error});
      }
      if (!changed) return false;
      window.dispatchEvent(new CustomEvent('routeheat:cloud-merged', {detail: {count: sorted.length}}));
      return true;
    }
    const before = localStorage.getItem(ROUTES_KEY) || '[]';
    if (before === after) return false;
    localStorage.setItem(ROUTES_KEY, after);
    window.dispatchEvent(new CustomEvent('routeheat:cloud-merged', {detail: {count: sorted.length}}));
    return true;
  }

  const routeSnapshotFingerprint = items => JSON.stringify(Array.isArray(items) ? items : []);
  async function localRoutesChangedSince(fingerprint) {
    const history=window.RouteHeatHistory;
    if(history?.isMutating?.())return true;
    if(history?.fingerprint)return history.fingerprint()!==fingerprint;
    return routeSnapshotFingerprint(await fullLocalRoutes()) !== fingerprint;
  }

  function restartForNewerLocalRoute() {
    syncRequested = true;
    setStatus('syncing', 'A newer device checkpoint was saved while syncing · restarting with that copy');
  }

  function routeRow(route, userId) {
    const updatedAt = routeVersion(route).updatedAt;
    return {
      user_id: userId,
      route_id: String(route.id),
      started_at: iso(route.startedAt),
      ended_at: iso(route.endedAt),
      stop_count: Array.isArray(route.stops) ? route.stops.length : 0,
      route_data: route,
      updated_at: updatedAt ? new Date(updatedAt).toISOString() : new Date().toISOString(),
      deleted_at: null
    };
  }

  function friendlyError(error) {
    const message = String(error?.message || error || 'Cloud sync failed');
    if ((error?.code === '42P01' || /relation .* does not exist/i.test(message)) && /routeheat_delivery_areas/i.test(message)) return 'Delivery Area cloud table not ready. Re-run the supplied Supabase setup SQL; local Delivery Areas remain safe on this device.';
    if (error?.code === '42P01' || /relation .* does not exist/i.test(message)) return 'Cloud table not ready. Run the supplied Supabase setup SQL.';
    if (/failed to fetch|network|load failed/i.test(message)) return 'No connection. RouteHeat will retry automatically.';
    if (/invalid login credentials/i.test(message)) return 'That email or password is not correct.';
    if (/password.*(least|characters|short)/i.test(message)) return 'Use a password with at least 8 characters.';
    if (/user already registered/i.test(message)) return 'That account already exists. Tap Sign in and sync.';
    if (/signups.*disabled|signup.*disabled/i.test(message)) return 'Account creation is closed. Sign in with the account you already created.';
    if (/cloud deletion could not be confirmed/i.test(message)) return 'The route stayed deleted on this device. Cloud removal is waiting to retry.';
    if (/rate limit/i.test(message)) return 'Too many attempts. Wait a moment and try again.';
    return message.length > 120 ? `${message.slice(0, 117)}...` : message;
  }

  function setStatus(kind, message) {
    const button = $('#cloudBtn');
    const dot = $('#cloudDot');
    const text = $('#cloudText');
    const panel = $('#cloudStatus');
    button?.classList.remove('synced', 'syncing', 'error', 'offline');
    dot?.classList.remove('live', 'warn');
    if (kind) button?.classList.add(kind);
    if (kind === 'pending') {
      if (text) text.textContent = 'Sync queued';
    } else if (kind === 'synced') {
      dot?.classList.add('live');
      if (text) text.textContent = 'Synced';
    } else if (kind === 'syncing') {
      dot?.classList.add('warn');
      if (text) text.textContent = 'Syncing';
    } else if (kind === 'offline') {
      dot?.classList.add('warn');
      if (text) text.textContent = 'Offline';
    } else if (kind === 'error') {
      if (text) text.textContent = 'Sync error';
    } else if (text) {
      text.textContent = 'Cloud off';
    }
    if (panel) {
      panel.textContent = message;
      panel.className = `cloud-status${kind ? ` ${kind}` : ''}`;
    }
  }

  function dispatchNeighborhoodState(status = null, message = '') {
    const resolved = status || (!navigator.onLine ? 'offline' : !CONFIG.snapshotFunction ? 'setup-error' : session?.user ? 'ready' : 'signed-out');
    const defaults = {ready:'Cloud is signed in and Neighborhood Snapshot is ready.',checking:'Checking Neighborhood Snapshot setup.','signed-out':'Sign in to Cloud before building Neighborhood Snapshots.',offline:'Offline · saved snapshots remain available.','setup-error':'Add snapshotFunction to Supabase config and deploy the included Edge Function.',error:'Neighborhood Snapshot service needs attention.'};
    window.dispatchEvent(new CustomEvent('routeheat:neighborhood-cloud-state',{detail:{status:resolved,message:message||defaults[resolved]||defaults.error}}));
  }

  async function neighborhoodFunctionError(error) {
    let message = String(error?.message || error || 'Neighborhood Snapshot request failed');
    const response = error?.context;
    if (response?.clone) {
      try { const payload = await response.clone().json(); message = String(payload?.message || payload?.error || message); }
      catch {}
      if (response.status === 404) return 'Neighborhood Snapshot Edge Function is not deployed yet.';
      if (response.status === 401) return 'Cloud session expired. Sign in again, then retry.';
      if (response.status === 429) return 'Snapshot limit reached. Wait a little while, then retry.';
    }
    if (/function.*not found|404/i.test(message)) return 'Neighborhood Snapshot Edge Function is not deployed yet.';
    if (/census.*key|missing key|secret/i.test(message)) return 'Census API key is not configured in Supabase yet.';
    if (/route.*not found/i.test(message)) return 'This route is not in Cloud yet. Sync once, then retry.';
    return friendlyError(message);
  }

  async function waitForCloudSync(maxMs = 20000) {
    const started=Date.now();let idleSince=0;
    while(Date.now()-started<maxMs){
      if(syncing||syncRequested)idleSince=0;
      else if(!idleSince)idleSince=Date.now();
      else if(Date.now()-idleSince>=160)return true;
      await new Promise(resolve=>setTimeout(resolve,80));
    }
    return false;
  }

  async function invokeSnapshotFunction(body, timeoutMs = 70000) {
    let timer;
    try{return await Promise.race([
      client.functions.invoke(SNAPSHOT_FUNCTION,{body}),
      new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Neighborhood Snapshot timed out. Your route is still saved; retry when the app is in front.')),timeoutMs);})
    ]);}finally{clearTimeout(timer);}
  }

  async function invokeNeighborhoodSnapshot(event) {
    const detail = event.detail && typeof event.detail === 'object' ? event.detail : {}, routeId = String(detail.routeId || '').slice(0, 192), requestId = String(detail.requestId || '').slice(0, 192), fingerprint = String(detail.fingerprint || '').slice(0, 32), respond = payload => window.dispatchEvent(new CustomEvent('routeheat:neighborhood-result',{detail:{routeId,requestId,fingerprint,...payload}}));
    if (!routeId || !requestId) return;
    if (!CONFIG.snapshotFunction || !client) { const message='Neighborhood Snapshot Edge Function is not configured.';dispatchNeighborhoodState('setup-error',message);respond({status:'setup-error',message});return; }
    if (!navigator.onLine) { respond({status:'offline',message:'Offline · reconnect to build this snapshot.'});return; }
    if (!session?.user) { respond({status:'signed-out',message:'Sign in to Cloud before building a snapshot.'});return; }
    try {
      // Finishing already requested sync. Join it instead of queuing another
      // full archive cycle while the first is still in flight.
      if(!syncing)await syncNow(false);
      if(!await waitForCloudSync())throw new Error('Cloud sync is still busy. Wait a moment, then retry the snapshot.');
      const {data,error}=await invokeSnapshotFunction({routeId,forceRefresh:detail.forceRefresh===true});
      if(error)throw error;const snapshot=data?.snapshot??data;if(!snapshot||Number(snapshot.version)!==1)throw new Error('Neighborhood service returned an incomplete response');
      dispatchNeighborhoodState('ready');respond({status:'ready',snapshot});
    } catch(error) {
      const message=await neighborhoodFunctionError(error),status=/not deployed|not configured|Census API key/i.test(message)?'setup-error':/sign in|session expired/i.test(message)?'signed-out':/connection|offline/i.test(message)?'offline':'error';if(status!=='error')dispatchNeighborhoodState(status,message);respond({status,message});
    }
  }

  function queueNeighborhoodSnapshotDeletion(routeId) {
    const normalized=String(routeId||'').slice(0,192);if(!normalized)return false;
    const queue=snapshotDeletionQueue().filter(item=>String(item.routeId)!==normalized);
    queue.push({routeId:normalized,queuedAt:new Date().toISOString()});
    try{const raw=JSON.stringify(queue);localStorage.setItem(SNAPSHOT_DELETIONS_KEY,raw);window.dispatchEvent(new CustomEvent('routeheat:neighborhood-delete-queue-changed',{detail:{raw,count:queue.length}}));return true;}catch{return false;}
  }

  async function flushNeighborhoodSnapshotDeletions() {
    const queue=snapshotDeletionQueue();
    if(!queue.length||!client||!session?.user||!navigator.onLine||!CONFIG.snapshotFunction)return{removed:0,pending:queue.length};
    const pending=[];let removed=0;
    for(const item of queue){
      try{const {error}=await invokeSnapshotFunction({routeId:String(item.routeId),action:'delete'},30000);if(error)throw error;removed++;}
      catch{pending.push(item);}
    }
    try{const raw=JSON.stringify(pending);localStorage.setItem(SNAPSHOT_DELETIONS_KEY,raw);window.dispatchEvent(new CustomEvent('routeheat:neighborhood-delete-queue-changed',{detail:{raw,count:pending.length}}));}catch{}
    return{removed,pending:pending.length};
  }

  async function deleteNeighborhoodSnapshot(event) {
    const routeId=String(event.detail?.routeId||'').slice(0,192);if(!routeId)return;
    const queued=queueNeighborhoodSnapshotDeletion(routeId);if(event.detail&&typeof event.detail==='object')event.detail.queued=queued;
    if(queued)await flushNeighborhoodSnapshotDeletions();
  }

  function rememberCompletedSync(at) {
    const value = Number(at);
    if (!Number.isFinite(value) || value <= 0 || value > 8640000000000000) return;
    latestCompletedSyncAt = value;
    // This timestamp is display metadata. A full browser mirror must not turn
    // an already verified route-and-Area backup into a failed sync.
    try { localStorage.setItem(LAST_SYNC_KEY, String(value)); } catch {}
  }

  function completedSyncTime() {
    let stored = 0;
    try { stored = Number(localStorage.getItem(LAST_SYNC_KEY)); } catch {}
    if (!Number.isFinite(stored) || stored < 0 || stored > 8640000000000000) stored = 0;
    return Math.max(latestCompletedSyncAt, stored);
  }

  function renderAccount() {
    const signedIn = !!session?.user;
    $('#cloudSignedOut').hidden = signedIn;
    $('#cloudSignedIn').hidden = !signedIn;
    dispatchNeighborhoodState();
    if (!signedIn) return;
    $('#cloudAccountEmail').textContent = session.user.email || 'Cloud account';
    const last = completedSyncTime();
    $('#cloudLastSync').textContent = last
      ? `Last synced ${new Intl.DateTimeFormat([], {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'}).format(last)}`
      : 'Ready for first sync';
  }

  function openModal() {
    renderAccount();
    const modal = $('#cloudModal');
    if (!modal.classList.contains('open')) cloudModalReturnFocus = document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    setTimeout(() => (session ? $('#cloudSyncNow') : $('#cloudEmail'))?.focus(), 0);
  }

  function closeModal() {
    const modal = $('#cloudModal');
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    const focus = cloudModalReturnFocus;
    cloudModalReturnFocus = null;
    if (focus?.isConnected && focus.getClientRects().length) setTimeout(() => focus.focus(), 0);
    else setTimeout(() => $('#cloudBtn')?.focus(), 0);
  }

  function ensureOwner(userId, routeItems = localRoutes(), areaItems = localDeliveryAreas(), areaDeletes = areaDeletionQueue()) {
    const owner = localStorage.getItem(OWNER_KEY);
    const routes = Array.isArray(routeItems) ? routeItems : localRoutes();
    const areas = Array.isArray(areaItems) ? areaItems : localDeliveryAreas();
    const areaTombstones = Array.isArray(areaDeletes) ? areaDeletes : areaDeletionQueue();
    if (owner && owner !== userId && (routes.length || areas.length || areaTombstones.length)) {
      throw new Error('This device contains routes or Delivery Areas linked to another cloud account. Export them before switching accounts.');
    }
    localStorage.setItem(OWNER_KEY, userId);
  }

  function deliveryAreaRow(candidate, userId) {
    if (!candidate?.id || !candidate.updatedAt || !candidate.revision) throw new Error('Delivery Area cloud data is incomplete.');
    const updatedAt = new Date(candidate.updatedAt).toISOString();
    return {
      user_id: userId,
      area_id: candidate.id,
      area_data: candidate.deleted ? null : candidate.area,
      revision: candidate.revision,
      updated_at: updatedAt,
      deleted_at: candidate.deleted ? updatedAt : null
    };
  }

  function remoteAreaCandidate(row) {
    const id = areaIdOf(row), revision = Math.round(Number(row?.revision)), updatedAt = versionTime(row?.updated_at ?? row?.deleted_at), deletedAt = versionTime(row?.deleted_at), deleted = !!deletedAt;
    if (!id || !Number.isInteger(revision) || revision < 1 || !updatedAt) throw new Error('A saved cloud Delivery Area has invalid version metadata. Local Areas were left unchanged.');
    if (deleted && deletedAt !== updatedAt) throw new Error('A saved cloud Delivery Area deletion has invalid version metadata. Local Areas were left unchanged.');
    if (deleted) return {id, area: null, deleted: true, revision, updatedAt};
    const area = normalizeDeliveryArea(row.area_data);
    if (!area || area.id !== id || area.revision !== revision || area.updatedAt !== updatedAt) throw new Error('A saved cloud Delivery Area is invalid. Local Areas were left unchanged.');
    return {id, area, deleted: false, revision, updatedAt};
  }

  async function fetchRemoteAreaRows(userId) {
    const rows = [], pageSize = 1000, maximum = 10000;
    for (let offset = 0; offset < maximum; offset += pageSize) {
      const {data, error} = await client
        .from(AREAS_TABLE)
        .select('area_id,area_data,revision,updated_at,deleted_at')
        .eq('user_id', userId)
        .order('updated_at', {ascending: false})
        .range(offset, offset + pageSize - 1);
      if (error) throw error;
      rows.push(...(data || []));
      if ((data || []).length < pageSize) return rows;
    }
    throw new Error('Delivery Area cloud history is larger than the safe sync limit. Local Areas were left unchanged.');
  }

  function candidateMap(localAreas, tombstones) {
    const candidates = new Map();
    const add = candidate => {
      if (!candidate?.id || !candidate.updatedAt) return;
      const current = candidates.get(candidate.id);
      if (!current || compareAreaCandidates(candidate, current) > 0) candidates.set(candidate.id, candidate);
    };
    localAreas.forEach(area => add(areaCandidate(area)));
    tombstones.forEach(item => add(areaCandidate(item, true)));
    return candidates;
  }

  function mergeAreaCandidateMaps(localCandidates, remoteCandidates) {
    const winners = new Map(), upload = [];
    new Set([...localCandidates.keys(), ...remoteCandidates.keys()]).forEach(id => {
      const local = localCandidates.get(id), remote = remoteCandidates.get(id), comparison = compareAreaCandidates(local, remote);
      const winner = comparison > 0 ? local : remote || local;
      if (winner) winners.set(id, winner);
      if (local && (!remote || comparison > 0)) upload.push(local);
    });
    return {winners, upload};
  }

  async function syncDeliveryAreas(userId) {
    const capturedAreasRaw = localStorage.getItem(DELIVERY_AREAS_KEY), capturedDeletionsRaw = localStorage.getItem(AREA_DELETIONS_KEY);
    const localAreas = localDeliveryAreas({strict: true}), tombstones = areaDeletionQueue({strict: true});
    const localCandidates = candidateMap(localAreas, tombstones);
    const firstRemoteRows = await fetchRemoteAreaRows(userId), firstRemoteCandidates = new Map();
    firstRemoteRows.forEach(row => {
      const candidate = remoteAreaCandidate(row);
      firstRemoteCandidates.set(candidate.id, candidate);
    });
    const firstMerge = mergeAreaCandidateMaps(localCandidates, firstRemoteCandidates);
    const prospectiveLive = [...firstMerge.winners.values()].filter(candidate => !candidate.deleted);
    if (prospectiveLive.length > DELIVERY_AREA_LIMIT) throw new Error(`Cloud merge would exceed the ${DELIVERY_AREA_LIMIT} Delivery Area safety limit. Local Areas were left unchanged.`);

    for (const group of chunks(firstMerge.upload.map(candidate => deliveryAreaRow(candidate, userId)), 20)) {
      const {error} = await client.from(AREAS_TABLE).upsert(group, {onConflict: 'user_id,area_id'});
      if (error) throw error;
    }

    // Re-read after uploads. The database rejects stale concurrent writes, so this
    // second pass makes another device's newer edit the local winner as well.
    const finalRemoteRows = firstMerge.upload.length ? await fetchRemoteAreaRows(userId) : firstRemoteRows;
    const finalRemoteCandidates = new Map();
    finalRemoteRows.forEach(row => {
      const candidate = remoteAreaCandidate(row);
      finalRemoteCandidates.set(candidate.id, candidate);
    });
    const finalMerge = mergeAreaCandidateMaps(localCandidates, finalRemoteCandidates);
    const finalAreas = [...finalMerge.winners.values()].filter(candidate => !candidate.deleted).map(candidate => candidate.area).sort(areaSort);
    if (finalAreas.length > DELIVERY_AREA_LIMIT) throw new Error(`Cloud contains more than ${DELIVERY_AREA_LIMIT} live Delivery Areas. Local Areas were left unchanged.`);
    if (localStorage.getItem(DELIVERY_AREAS_KEY) !== capturedAreasRaw || localStorage.getItem(AREA_DELETIONS_KEY) !== capturedDeletionsRaw) {
      // A draw/edit/delete finished while the network request was in flight.
      // Never replace that newer device state with this older snapshot.
      syncRequested = true;
      const current = localDeliveryAreas({strict: true});
      knownDeliveryAreas = new Map(current.map(area => [area.id, area]));
      return {count: current.length, changed: false, uploaded: firstMerge.upload.length, deferred: true};
    }
    const beforeRaw = JSON.stringify(localAreas), afterRaw = JSON.stringify(finalAreas), changed = beforeRaw !== afterRaw;
    if (changed) {
      localStorage.setItem(DELIVERY_AREAS_KEY, afterRaw);
      knownDeliveryAreas = new Map(finalAreas.map(area => [area.id, area]));
      applyingAreaCloudMerge = true;
      try {
        window.dispatchEvent(new CustomEvent('routeheat:delivery-areas-changed', {detail: {areas: finalAreas, reason: 'cloud-merged'}}));
        window.dispatchEvent(new CustomEvent('routeheat:cloud-merged', {detail: {areas: finalAreas.length, source: 'delivery-areas'}}));
      } finally {
        applyingAreaCloudMerge = false;
      }
    } else {
      knownDeliveryAreas = new Map(localAreas.map(area => [area.id, area]));
    }
    if (tombstones.length) saveAreaDeletions([]);
    return {count: finalAreas.length, changed, uploaded: firstMerge.upload.length};
  }

  function rememberDeliveryAreaChange(event) {
    if (applyingAreaCloudMerge) return;
    const detail = event.detail && typeof event.detail === 'object' ? event.detail : {}, reason = String(detail.reason || 'updated'), areaId = areaIdOf({id: detail.areaId});
    const nextAreas = localDeliveryAreas(), nextById = new Map(nextAreas.map(area => [area.id, area]));
    const removedIds = new Set([...knownDeliveryAreas.keys()].filter(id => !nextById.has(id)));
    if (reason === 'deleted' && areaId) removedIds.add(areaId);
    if (removedIds.size) {
      const queueById = new Map(areaDeletionQueue().map(item => [item.areaId, item]));
      removedIds.forEach(id => {
        const prior = (id === areaId ? normalizeDeliveryArea(detail.previousArea) : null) || knownDeliveryAreas.get(id), queued = queueById.get(id);
        const now = Math.max(Date.now(), Number(prior?.updatedAt || 0) + 1, Number(queued?.updatedAt || 0) + 1), revision = Math.max(1, Number(prior?.revision || 0) + 1, Number(queued?.revision || 0));
        queueById.set(id, {areaId: id, revision, updatedAt: now, deletedAt: new Date(now).toISOString()});
      });
      saveAreaDeletions([...queueById.values()]);
    } else {
      const queue = areaDeletionQueue().filter(item => {
        const live = nextById.get(item.areaId);
        return !live || compareAreaCandidates(areaCandidate(item, true), areaCandidate(live)) >= 0;
      });
      if (queue.length !== areaDeletionQueue().length) saveAreaDeletions(queue);
    }
    knownDeliveryAreas = nextById;
    syncNow();
  }

  function rememberRestore(route) {
    if (route?.id == null) return;
    const restoredRoute = {...route};
    delete restoredRoute.deletionIntentAt;
    const restoreAt = restoredTime(restoredRoute);
    if (!restoreAt) return;
    const newerQueued = restoreQueue().find(item => deletionMatchesRoute(item, restoredRoute) && restoredTime(item) > restoreAt);
    if (!newerQueued) {
      const items = restoreQueue().filter(item => !deletionMatchesRoute(item, restoredRoute));
      items.push({routeId: routeIdOf(restoredRoute), restoredAt: restoreAt, routeData: restoredRoute});
      saveRestores(items);
    }
    saveDeletions(deletionQueue().filter(item => !deletionMatchesRoute(item, restoredRoute) || explicitDeletionTime(item) >= restoreAt));
    saveBlocklist(deletionBlocklist().filter(item => !deletionMatchesRoute(item, restoredRoute) || explicitDeletionTime(item) >= restoreAt));
  }

  function rememberDeletion(route) {
    if (route?.id == null) return;
    const routeId = routeIdOf(route);
    const startedAt = timeKey(route.startedAt);
    const items = deletionQueue().filter(item => item.routeId !== routeId && (!startedAt || timeKey(item.routeData?.startedAt) !== startedAt));
    const queuedRestores = restoreQueue();
    const latestRestore = Math.max(0, restoredTime(route), ...queuedRestores.filter(item => deletionMatchesRoute(item, route)).map(restoredTime));
    const deletedTime = Math.max(Date.now(), latestRestore + 1);
    const deletedAt = new Date(deletedTime).toISOString();
    const deletedRoute = {...route, deletionIntentAt: deletedTime};
    saveRestores(queuedRestores.filter(item => !deletionMatchesRoute(item, route) || restoredTime(item) > deletedTime));
    items.push({routeId, deletedAt, deletionIntentAt: deletedTime, routeData: deletedRoute});
    saveDeletions(items);
    const signature = routeSignature(route);
    const blocked = deletionBlocklist().filter(item => !signaturesMatch(item.signature || routeSignature(item.routeData), signature));
    blocked.push({deletedAt, deletionIntentAt: deletedTime, signature, routeData: deletedRoute});
    saveBlocklist(blocked);
  }

  async function flushRestores(userId) {
    const pending = restoreQueue();
    if (!pending.length) return;
    for (const item of pending) {
      let routeData = item.routeData;
      let restoreAt = restoredTime(item);
      if (!routeData || routeData.id == null || !restoreAt) {
        saveRestores(restoreQueue().filter(queued => String(queued.routeId ?? '') !== String(item.routeId ?? '') || restoredTime(queued) !== restoreAt));
        continue;
      }
      const matches = await matchingRemoteRows(userId, routeData);
      const remoteRestores = matches.filter(row => !row.deleted_at && restoredTime(row.route_data));
      const newestRemoteRestore = remoteRestores.reduce((newest, row) => restoredTime(row.route_data) > restoredTime(newest?.route_data) ? row : newest, null);
      const latestRemoteRestore = restoredTime(newestRemoteRestore?.route_data);
      const latestRemoteDeletion = Math.max(0, ...matches.filter(row => row.deleted_at).map(row => versionTime(row.deleted_at)));
      const latestExplicitDeletion = Math.max(0, ...matches.filter(row => row.deleted_at).map(explicitDeletionTime));
      if (latestRemoteRestore >= restoreAt && latestRemoteRestore > latestRemoteDeletion) {
        rememberRestore(newestRemoteRestore.route_data);
        continue;
      }
      if (latestExplicitDeletion > restoreAt && latestExplicitDeletion >= latestRemoteRestore) {
        saveRestores(restoreQueue().filter(queued => !deletionMatchesRoute(queued, routeData) || restoredTime(queued) > restoreAt));
        continue;
      }
      if (latestRemoteDeletion >= restoreAt) {
        const revisionCeiling = Math.max(Number(routeData.revision) || 0, ...matches.map(row => Number(row.route_data?.revision) || 0));
        restoreAt = Math.max(Date.now(), latestRemoteDeletion + 1, latestRemoteRestore + 1);
        routeData = {...routeData, restoredAt: restoreAt, updatedAt: restoreAt, revision: revisionCeiling + 1};
        delete routeData.deletionIntentAt;
        rememberRestore(routeData);
      }
      const confirmedRow = remoteRestores.find(row => String(row.route_id) === routeIdOf(routeData)
        && restoredTime(row.route_data) >= restoreAt && restoredTime(row.route_data) > latestRemoteDeletion);
      if (confirmedRow) {
        rememberRestore(confirmedRow.route_data);
        continue;
      }
      const restoredRoute = {
        ...routeData,
        restoredAt: restoreAt,
        updatedAt: Math.max(restoreAt, versionTime(routeData.updatedAt))
      };
      delete restoredRoute.deletionIntentAt;
      const canonical = routeRow(restoredRoute, userId);
      canonical.route_id = routeIdOf(restoredRoute);
      canonical.updated_at = new Date(restoredRoute.updatedAt).toISOString();
      canonical.deleted_at = null;
      const {data, error} = await client
        .from(TABLE)
        .upsert(canonical, {onConflict: 'user_id,route_id'})
        .select('route_id,route_data,updated_at,deleted_at');
      if (error) throw error;
      const confirmed = (data || []).some(row => String(row.route_id) === canonical.route_id && !row.deleted_at && restoredTime(row.route_data) >= restoreAt);
      if (!confirmed) throw new Error('Cloud restore could not be confirmed.');
      const aliasDeletedAt = new Date(Math.max(1, restoreAt - 1)).toISOString();
      for (const alias of matches) {
        if (String(alias.route_id) === canonical.route_id) continue;
        const {error: aliasError} = await client
          .from(TABLE)
          .update({deleted_at: aliasDeletedAt, updated_at: aliasDeletedAt})
          .eq('user_id', userId)
          .eq('route_id', alias.route_id);
        if (aliasError) throw aliasError;
      }
      rememberRestore(restoredRoute);
    }
  }

  async function flushDeletions(userId, routeItems = localRoutes()) {
    const pending = deletionQueue();
    if (!pending.length) return;
    for (const item of pending) {
      const routeData = item.routeData
        || routeItems.find(route => String(route.id) === item.routeId)
        || {id: item.routeId, startedAt: Date.parse(item.deletedAt) || Date.now(), endedAt: Date.parse(item.deletedAt) || Date.now(), stops: [], totes: [], track: []};
      const itemDeletedAt = deletionTime(item);
      const itemIntentAt = explicitDeletionTime(item);
      const matchingRows = await matchingRemoteRows(userId, routeData);
      const winningRestore = Math.max(0, ...winningRestoredRows(matchingRows).map(row => restoredTime(row.route_data)));
      if (winningRestore && (!itemIntentAt || winningRestore > itemIntentAt)) {
        const deletionStillWins = candidate => {
          if (!deletionMatchesRoute(candidate, routeData)) return true;
          const intentAt = explicitDeletionTime(candidate);
          return intentAt && intentAt >= winningRestore;
        };
        saveDeletions(deletionQueue().filter(deletionStillWins));
        saveBlocklist(deletionBlocklist().filter(deletionStillWins));
        continue;
      }
      const tombstone = routeRow(routeData, userId);
      tombstone.route_id = item.routeId;
      tombstone.updated_at = item.deletedAt;
      tombstone.deleted_at = item.deletedAt;
      const {data, error} = await client
        .from(TABLE)
        .upsert(tombstone, {onConflict: 'user_id,route_id'})
        .select('route_id,deleted_at');
      if (error) throw error;
      const confirmed = (data || []).some(row => String(row.route_id) === item.routeId && row.deleted_at);
      if (!confirmed) throw new Error('Cloud deletion could not be confirmed.');
      if (routeData.startedAt != null) {
        const {error: legacyError} = await client
          .from(TABLE)
          .update({deleted_at: item.deletedAt, updated_at: item.deletedAt})
          .eq('user_id', userId)
          .eq('started_at', iso(routeData.startedAt));
        if (legacyError) throw legacyError;
      }
      saveDeletions(deletionQueue().filter(queued => queued.routeId !== item.routeId || deletionTime(queued) > itemDeletedAt));
    }
  }

  async function fetchRemoteRouteRows(userId) {
    const rows = [], pageSize = 1000, maximum = 20000;
    for (let offset = 0; offset <= maximum; offset += pageSize) {
      const {data, error} = await client
        .from(TABLE)
        .select('route_id,route_data,started_at,ended_at,stop_count,updated_at,deleted_at')
        .eq('user_id', userId)
        .order('started_at', {ascending: false})
        .order('route_id', {ascending: true})
        .range(offset, offset + pageSize - 1);
      if (error) throw error;
      if (!Array.isArray(data)) throw new Error('Cloud route history could not be read completely. Please retry.');
      rows.push(...data);
      if (rows.length > maximum) throw new Error('Cloud route history exceeds the 20,000-record sync limit. Local routes were left unchanged.');
      if (data.length < pageSize) return rows;
    }
    throw new Error('Cloud route history could not be read completely. Local routes were left unchanged.');
  }

  // Compare actual JSON data, not just revision/time/stop count. Supabase's
  // JSONB object key order can differ; array order and every scalar matter.
  function sameJson(a,b,depth=0){
    if(a===b)return true;
    if(depth>64||!a||!b||typeof a!=='object'||typeof b!=='object')return false;
    if(Array.isArray(a)){
      if(!Array.isArray(b)||a.length!==b.length)return false;
      for(let i=0;i<a.length;i++)if(!sameJson(a[i],b[i],depth+1))return false;
      return true;
    }
    if(Array.isArray(b))return false;
    const keys=Object.keys(a);
    if(keys.length!==Object.keys(b).length)return false;
    for(const key of keys)if(!Object.prototype.hasOwnProperty.call(b,key)||!sameJson(a[key],b[key],depth+1))return false;
    return true;
  }
  function cloudCopyCurrent(row,preferred){
    return !row.routeheatNeedsRichnessRepair&&String(row.route_id)===String(preferred.id)
      &&timeKey(row.started_at)===timeKey(preferred.startedAt)&&timeKey(row.ended_at)===timeKey(preferred.endedAt)
      &&row.stop_count===(Array.isArray(preferred.stops)?preferred.stops.length:0)
      &&sameJson(preferred,row.route_data);
  }
  function cancelPassiveSync(){
    clearTimeout(passiveSyncTimer);passiveSyncTimer=0;
  }
  function passiveBusy(){
    return (window.RouteHeatHistory?.backgroundDelay?.()||0)>0||document.visibilityState==='hidden'||!!$('#settingsModal.open,#goalModal.open,#recoveryModal.open,#writerConflictModal.open,#routeToggle.running,#experienceChoice[open],#launchScreen:not(.hide)');
  }
  // Session restoration, INITIAL_SESSION, repeated SIGNED_IN and visibility
  // can arrive together. These are refresh hints, not independent edits.
  // Explicit sync and save/delete/restore/area events still run immediately.
  function schedulePassiveSync(delay=3500){
    if(!session?.user||syncing||passiveSyncTimer)return;
    if(!navigator.onLine){setStatus('offline','Offline. Local tracking remains available.');return;}
    if(!latestCompletedSyncAt)setStatus('pending','Cloud refresh queued · runs between routes. Sync now is available while parked.');
    const elapsed=Date.now()-latestCompletedSyncAt;
    const quiet=window.RouteHeatHistory?.backgroundDelay?.()||0;
    const wait=Math.max(quiet,elapsed>=0&&elapsed<60000?Math.max(delay,60000-elapsed):delay);
    passiveSyncTimer=setTimeout(()=>{
      passiveSyncTimer=0;
      if(!session?.user||!navigator.onLine||document.visibilityState==='hidden')return;
      if(passiveBusy()){schedulePassiveSync(5000);return;}
      void syncNow(false,true);
    },wait);
  }
  async function syncNow(showComplete = false, passive = false) {
    if (!client || !session?.user) return;
    cancelPassiveSync();
    if (window.RouteHeatHistory?.isMutating?.()) { syncRequested = true; return; }
    if (syncing) {
      syncRequested = true;
      return;
    }
    if (!navigator.onLine) {
      if(!passive)retryEditOnReconnect=true;
      setStatus('offline', 'No connection · stops and GPS remain saved on this device and will sync later.');
      return;
    }
    syncing = true;
    syncRequested = false;
    setStatus('syncing', 'Securely syncing route history...');
    try {
      const userId = session.user.id;
      const localSnapshot = await fullLocalRoutes();
      const localSnapshotFingerprint = routeSnapshotFingerprint(localSnapshot);
      ensureOwner(userId, localSnapshot, localDeliveryAreas({strict: true}), areaDeletionQueue({strict: true}));
      await flushRestores(userId);
      await flushDeletions(userId, localSnapshot);
      await flushNeighborhoodSnapshotDeletions();

      const remoteRows = await fetchRemoteRouteRows(userId);
      // A slow network response can arrive after the driver began typing or
      // resumed the shift. Release the old snapshot, never commit it later.
      if(session?.user?.id!==userId)return;
      if(passive&&passiveBusy()){
        setStatus('pending','Cloud refresh queued · runs between routes.');
        return;
      }

      const restoredWinners = winningRestoredRows(remoteRows || []);
      if (restoredWinners.length) {
        const staleDeletion = item => {
          const routeData = item.routeData || item.route_data || {id: item.routeId ?? item.route_id};
          const intentAt = explicitDeletionTime(item);
          return restoredWinners.some(row => remoteRowMatchesRoute(row, routeData)
            && (!intentAt || restoredTime(row.route_data) > intentAt));
        };
        const queuedItems = deletionQueue(), blockedItems = deletionBlocklist();
        const currentQueue = queuedItems.filter(item => !staleDeletion(item));
        const currentBlocklist = blockedItems.filter(item => !staleDeletion(item));
        if (currentQueue.length !== queuedItems.length) saveDeletions(currentQueue);
        if (currentBlocklist.length !== blockedItems.length) saveBlocklist(currentBlocklist);
      }
      const deletedRows = (remoteRows || []).filter(row => row.deleted_at && !restoredWinners.some(restored => {
        const intentAt = explicitDeletionTime(row);
        return remoteRowsMatch(restored, row) && (!intentAt || restoredTime(restored.route_data) > intentAt);
      }));
      const deleted = new Set(deletedRows.map(row => String(row.route_id)));
      const deletedDataIds = new Set(deletedRows.map(row => routeIdOf(row.route_data)).filter(Boolean));
      const deletedStarts = new Set(deletedRows.map(row => timeKey(row.route_data?.startedAt)).filter(Boolean));
      const queuedItems = deletionQueue();
      const queued = new Set(queuedItems.map(item => item.routeId));
      const queuedDataIds = new Set(queuedItems.map(item => routeIdOf(item.routeData)).filter(Boolean));
      const queuedStarts = new Set(queuedItems.map(item => timeKey(item.routeData?.startedAt)).filter(Boolean));
      const blockedSignatures = [
        ...deletionBlocklist().map(item => item.signature || routeSignature(item.routeData)),
        ...deletedRows.map(row => routeSignature(row.route_data)),
        ...queuedItems.map(item => routeSignature(item.routeData))
      ];
      const isDeletedRoute = (saved, rowId = '') => {
        const savedId = routeIdOf(saved), startedAt = timeKey(saved?.startedAt);
        return deleted.has(String(rowId || savedId))
          || (savedId && (deletedDataIds.has(savedId) || queued.has(savedId) || queuedDataIds.has(savedId)))
          || (startedAt && (deletedStarts.has(startedAt) || queuedStarts.has(startedAt)))
          || blockedSignatures.some(signature => signaturesMatch(routeSignature(saved), signature));
      };
      const deletionSources = [
        ...deletionBlocklist(),
        ...queuedItems,
        ...deletedRows
      ];
      const liveAliases = (remoteRows || []).filter(row => !row.deleted_at && row.route_data && isDeletedRoute(row.route_data, row.route_id));
      if (liveAliases.length) {
        for (const alias of liveAliases) {
          const source = deletionSources
            .filter(item => deletionMatchesRoute(item, alias.route_data))
            .sort((first, second) => deletionTime(second) - deletionTime(first))[0];
          const aliasDeletedMs = deletionTime(source) || Date.now();
          const aliasDeletedAt = new Date(aliasDeletedMs).toISOString();
          const intentTime = explicitDeletionTime(source);
          const aliasRouteData = intentTime ? {...alias.route_data, deletionIntentAt: intentTime} : alias.route_data;
          const {error: aliasError} = await client
            .from(TABLE)
            .update({route_data: aliasRouteData, deleted_at: aliasDeletedAt, updated_at: aliasDeletedAt})
            .eq('user_id', userId)
            .eq('route_id', alias.route_id);
          if (aliasError) throw aliasError;
        }
      }
      const local = localSnapshot.filter(saved => saved?.id != null && !isDeletedRoute(saved));
      const localById = new Map();
      local.forEach(saved => {
        const logicalId = routeIdOf(saved), current = localById.get(logicalId);
        if (!current) localById.set(logicalId, saved);
        else {
          const preferred = compareRouteCopies(saved, current) >= 0 ? saved : current;
          localById.set(logicalId, enrichPreferredRouteCopy(preferred, preferred === saved ? current : saved));
        }
      });
      const remoteById = new Map();
      (remoteRows || [])
        .filter(row => !row.deleted_at && row.route_data?.id != null && !isDeletedRoute(row.route_data, row.route_id))
        .forEach(row => {
          const logicalId = routeIdOf(row.route_data), current = remoteById.get(logicalId);
          const comparison = current
            ? compareRouteCopies(row.route_data, current.route_data, row.updated_at, current.updated_at)
            : 1;
          const canonicalTie = comparison === 0
            && String(row.route_id) === logicalId
            && String(current?.route_id) !== logicalId;
          if (!current) remoteById.set(logicalId, row);
          else {
            const preferred = comparison > 0 || canonicalTie ? row : current, alternate = preferred === row ? current : row;
            const enriched = enrichPreferredRouteCopy(preferred.route_data, alternate.route_data);
            remoteById.set(logicalId, {...preferred, route_data:enriched, routeheatNeedsRichnessRepair:preferred.routeheatNeedsRichnessRepair === true || enriched !== preferred.route_data});
          }
        });

      const merged = new Map();
      const upload = [];
      const logicalIds = new Set([...localById.keys(), ...remoteById.keys()]);
      logicalIds.forEach(logicalId => {
        const localRoute = localById.get(logicalId), remoteRow = remoteById.get(logicalId);
        if (!localRoute) {
          merged.set(logicalId, remoteRow.route_data);
          if (remoteRow.routeheatNeedsRichnessRepair) upload.push(remoteRow.route_data);
          return;
        }
        if (!remoteRow) {
          merged.set(logicalId, localRoute);
          upload.push(localRoute);
          return;
        }
        const comparison = compareRouteCopies(localRoute, remoteRow.route_data, null, remoteRow.updated_at);
        if (comparison >= 0) {
          const preferred = enrichPreferredRouteCopy(localRoute, remoteRow.route_data);
          merged.set(logicalId, preferred);
          if(comparison>0||!cloudCopyCurrent(remoteRow,preferred))upload.push(preferred);
        } else {
          const preferred = enrichPreferredRouteCopy(remoteRow.route_data, localRoute);
          merged.set(logicalId, preferred);
          if (preferred !== remoteRow.route_data) upload.push(preferred);
        }
      });

      // A route can keep changing while a slow request is in flight. Never upload or
      // apply a merge built from an older active/finished checkpoint.
      if (await localRoutesChangedSince(localSnapshotFingerprint)) {
        restartForNewerLocalRoute();
        return;
      }

      const rows = upload.map(route => routeRow(route, userId));
      for (const group of chunks(rows)) {
        const {error} = await client.from(TABLE).upsert(group, {onConflict: 'user_id,route_id'});
        if (error) throw error;
      }
      deletionQueue().forEach(item => {
        const deletedStart = timeKey(item.routeData?.startedAt);
        for (const [key, saved] of merged) {
          if (key === item.routeId || (deletedStart && timeKey(saved.startedAt) === deletedStart)) merged.delete(key);
        }
      });
      const finalBlocked = deletionBlocklist().map(item => item.signature || routeSignature(item.routeData));
      for (const [key, saved] of merged) {
        if (finalBlocked.some(signature => signaturesMatch(routeSignature(saved), signature))) merged.delete(key);
      }
      if (await localRoutesChangedSince(localSnapshotFingerprint)) {
        restartForNewerLocalRoute();
        return;
      }
      try {
        await saveLocalRoutes([...merged.values()], localSnapshotFingerprint);
      } catch (error) {
        if (error?.code !== 'ROUTEHEAT_HISTORY_CHANGED') throw error;
        restartForNewerLocalRoute();
        return;
      }
      const areaResult = await syncDeliveryAreas(userId);

      const now = Date.now();
      retryEditOnReconnect = false;
      rememberCompletedSync(now);
      renderAccount();
      setStatus(
        'synced',
        showComplete
          ? `Cloud backup complete - ${merged.size} routes and ${areaResult.count} Areas protected`
          : `${merged.size} routes · ${areaResult.count} Areas protected in cloud`
      );
    } catch (error) {
      if(!passive)retryEditOnReconnect=true;
      setStatus('error', friendlyError(error));
    } finally {
      syncing = false;
      if (syncRequested) {
        syncRequested = false;
        setTimeout(() => syncNow(showComplete), 0);
      }else if(passive&&passiveBusy()&&document.visibilityState!=='hidden')schedulePassiveSync(15000);
    }
  }

  function dispatchDeletedRoutes(status, routes = [], message = '') {
    window.dispatchEvent(new CustomEvent('routeheat:cloud-deleted-routes', {
      detail: {status, routes, ...(message ? {message} : {})}
    }));
  }

  async function requestDeletedRoutes() {
    if (!client) {
      dispatchDeletedRoutes('error', [], 'Cloud backup is unavailable on this device.');
      return;
    }
    if (!session?.user) {
      dispatchDeletedRoutes('signed-out', [], 'Sign in to check cloud recovery.');
      return;
    }
    if (!navigator.onLine) {
      dispatchDeletedRoutes('offline', [], 'Connect to the internet to check cloud recovery.');
      return;
    }
    dispatchDeletedRoutes('checking', [], 'Checking cloud recovery...');
    try {
      const allRows = await fetchRemoteRouteRows(session.user.id);
      const data = allRows.filter(row => row.deleted_at);
      const restoredWinners = winningRestoredRows(allRows);
      const deletedRows = (data || []).filter(row => !restoredWinners.some(restored => {
        const intentAt = explicitDeletionTime(row);
        return remoteRowsMatch(restored, row) && (!intentAt || restoredTime(restored.route_data) > intentAt);
      }));
      const byRoute = new Map();
      deletedRows.forEach(row => {
        const routeData = row.route_data;
        if (!row.deleted_at || !routeData || typeof routeData !== 'object' || routeData.id == null || !routeData.endedAt || !Array.isArray(routeData.stops)) return;
        const candidate = {routeId: String(row.route_id), deletedAt: row.deleted_at, routeData};
        const signature = routeSignature(routeData), existing = [...byRoute.entries()].find(([, saved]) => {
          const savedId = routeIdOf(saved.routeData), candidateId = routeIdOf(routeData);
          return (savedId && candidateId && savedId === candidateId) || signaturesMatch(routeSignature(saved.routeData), signature);
        });
        const key = existing?.[0] || routeIdOf(routeData) || `${signature.startedAt}:${signature.stopCount}:${signature.firstStop}:${signature.lastStop}`;
        const current = existing?.[1];
        if (!current) {
          byRoute.set(key, {...candidate, updatedAt: row.updated_at});
          return;
        }
        const newestDeletedAt = versionTime(row.deleted_at) > versionTime(current.deletedAt) ? row.deleted_at : current.deletedAt;
        const comparison = compareRouteVersions(routeData, current.routeData, row.updated_at, current.updatedAt);
        const richer = routeData.stops.length > current.routeData.stops.length;
        const canonical = comparison === 0 && String(row.route_id) === routeIdOf(routeData) && current.routeId !== routeIdOf(current.routeData);
        if (comparison > 0 || (comparison === 0 && richer) || canonical) byRoute.set(key, {...candidate, deletedAt: newestDeletedAt, updatedAt: row.updated_at});
        else if (newestDeletedAt !== current.deletedAt) byRoute.set(key, {...current, deletedAt: newestDeletedAt});
      });
      const routes = [...byRoute.values()]
        .sort((first, second) => versionTime(second.deletedAt) - versionTime(first.deletedAt))
        .map(({updatedAt, ...candidate}) => candidate);
      dispatchDeletedRoutes('ready', routes, routes.length ? `${routes.length} deleted route${routes.length === 1 ? '' : 's'} found in cloud.` : 'No deleted cloud routes found.');
    } catch (error) {
      dispatchDeletedRoutes('error', [], friendlyError(error));
    }
  }

  function credentials() {
    const email = $('#cloudEmail').value.trim().toLowerCase();
    const password = $('#cloudPassword').value;
    if (!email || !email.includes('@')) {
      setStatus('error', 'Enter a valid email address.');
      return null;
    }
    if (password.length < 8) {
      setStatus('error', 'Use a password with at least 8 characters.');
      return null;
    }
    return {email, password};
  }

  async function signIn() {
    const values = credentials();
    if (!values) return;
    $('#cloudSignIn').disabled = true;
    setStatus('syncing', 'Signing in securely...');
    try {
      const {data, error} = await client.auth.signInWithPassword(values);
      if (error) throw error;
      session = data.session;
      $('#cloudPassword').value = '';
      renderAccount();
      await syncNow(true);
    } catch (error) {
      setStatus('error', friendlyError(error));
    } finally {
      $('#cloudSignIn').disabled = false;
    }
  }

  async function createAccount() {
    const values = credentials();
    if (!values) return;
    $('#cloudCreateAccount').disabled = true;
    setStatus('syncing', 'Creating your secure cloud account...');
    try {
      const {data, error} = await client.auth.signUp(values);
      if (error) throw error;
      if (!data.session) {
        throw new Error('Account created, but email confirmation is still enabled. Turn off Confirm Email in Supabase, then sign in again.');
      }
      session = data.session;
      $('#cloudPassword').value = '';
      renderAccount();
      await syncNow(true);
    } catch (error) {
      setStatus('error', friendlyError(error));
    } finally {
      $('#cloudCreateAccount').disabled = false;
    }
  }

  async function signOut() {
    if (!client) return;
    const {error} = await client.auth.signOut();
    if (error) {
      setStatus('error', friendlyError(error));
      return;
    }
    session = null;
    renderAccount();
    setStatus('', 'Signed out. Local routes remain on this device.');
  }

  function bindUi() {
    $('#cloudBtn').addEventListener('click', openModal);
    $('#closeCloud').addEventListener('click', closeModal);
    $('#cloudModal').addEventListener('click', event => {
      if (event.target.id === 'cloudModal') closeModal();
    });
    $('#cloudSignIn').addEventListener('click', signIn);
    $('#cloudCreateAccount').addEventListener('click', createAccount);
    $('#cloudSyncNow').addEventListener('click', () => syncNow(true));
    $('#cloudSignOut').addEventListener('click', signOut);
    $('#cloudEmail').addEventListener('keydown', event => {
      if (event.key === 'Enter') $('#cloudPassword').focus();
    });
    $('#cloudPassword').addEventListener('keydown', event => {
      if (event.key === 'Enter') signIn();
    });
    window.addEventListener('online', () => { dispatchNeighborhoodState();if(retryEditOnReconnect)void syncNow();else schedulePassiveSync(); });
    window.addEventListener('offline', () => {
      if (session) setStatus('offline', 'Offline. Local tracking remains available.');
      dispatchNeighborhoodState('offline');
    });
    window.addEventListener('routeheat:route-saved', event => {
      if(['neighborhood','atmosphere'].includes(event?.detail?.source))schedulePassiveSync();
      else void syncNow();
    });
    window.addEventListener('routeheat:history-mutation-ended', () => { if (syncRequested) void syncNow(); });
    window.addEventListener('routeheat:route-deleted', event => {
      if (!event.detail?.alreadyQueued) rememberDeletion(event.detail?.route);
      syncNow();
    });
    window.addEventListener('routeheat:route-restored', event => {
      rememberRestore(event.detail?.route);
      syncNow();
    });
    window.addEventListener('routeheat:delivery-areas-changed', rememberDeliveryAreaChange);
    window.addEventListener('routeheat:request-deleted-routes', () => {
      requestDeletedRoutes();
    });
    window.addEventListener('routeheat:neighborhood-request', invokeNeighborhoodSnapshot);
    window.addEventListener('routeheat:neighborhood-delete', deleteNeighborhoodSnapshot);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') schedulePassiveSync();
    });
    window.addEventListener('storage', event => {
      if (event.key !== DELIVERY_AREAS_KEY && event.key !== AREA_DELETIONS_KEY) return;
      knownDeliveryAreas = new Map(localDeliveryAreas().map(area => [area.id, area]));
      syncNow();
    });
  }

  async function init() {
    try { await window.RouteHeatStorageReady; }
    catch {}
    knownDeliveryAreas = new Map(localDeliveryAreas().map(area => [area.id, area]));
    bindUi();
    if (!CONFIG.url || !CONFIG.publishableKey || !window.supabase?.createClient) {
      setStatus('error', 'Cloud backup could not load. Route tracking still works locally.');
      dispatchNeighborhoodState('setup-error','Cloud backup must be configured before Neighborhood Snapshot can run.');
      return;
    }
    client = window.supabase.createClient(CONFIG.url, CONFIG.publishableKey, {
      auth: {persistSession: true, autoRefreshToken: true, detectSessionInUrl: true}
    });
    const {data, error} = await client.auth.getSession();
    if (error) {
      setStatus('error', friendlyError(error));
      return;
    }
    session = data.session;
    renderAccount();
    if (session) schedulePassiveSync();
    else setStatus('', 'Sign in to protect your route history.');
    client.auth.onAuthStateChange((event, nextSession) => {
      const sameUser=!!session?.user?.id&&session.user.id===nextSession?.user?.id;
      if(!sameUser){cancelPassiveSync();latestCompletedSyncAt=0;retryEditOnReconnect=false;}
      session = nextSession;
      if(sameUser&&(event==='INITIAL_SESSION'||event==='TOKEN_REFRESHED'||event==='SIGNED_IN'))return;
      renderAccount();
      setTimeout(() => {
        if (session) schedulePassiveSync();
        else setStatus('', 'Sign in to protect your route history.');
      }, 0);
    });
  }

  // Do not run the account SDK (including its storage probe) during practice.
  const startCloud=()=>init().catch(error=>setStatus('error',friendlyError(error)));
  if(window.supabase?.createClient)startCloud();
  else{
    const sdk=document.createElement('script');
    sdk.src='assets/vendor/supabase-2.112.3/supabase.js';
    sdk.onload=sdk.onerror=startCloud;
    document.head.append(sdk);
  }
})();
