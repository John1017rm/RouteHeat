const DB_NAME = 'routeheat-storage';
const DB_VERSION = 2;
const STATE_STORE = 'state';
const JOURNAL_STORE = 'journal';
const ACTIVE_CHECKPOINT_STORE = 'activeCheckpoints';
const PRIMARY_KEY = 'primary';
const PREVIOUS_KEY = 'previous';
const ACTIVE_CURRENT_KEY = 'active-current';
const MARKER_KEY = 'routeheat.storage.commit.v1';

const requestResult = request => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error || new Error('IndexedDB request failed'));
});

const transactionDone = transaction => new Promise((resolve, reject) => {
  transaction.oncomplete = () => resolve();
  transaction.onabort = () => reject(transaction.error || new Error('IndexedDB transaction aborted'));
  transaction.onerror = () => reject(transaction.error || new Error('IndexedDB transaction failed'));
});

const normalizedValues = values => Object.fromEntries(
  Object.keys(values || {}).sort().map(key => [key, values[key] == null ? null : String(values[key])])
);

function extendHash(hash,text,from=0,end=text.length){
  for(let i=from;i<end;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);
  return hash;
}

export function routeHeatChecksum(values) {
  let hash = 2166136261;
  const feed = (text, from=0, end=text.length) => { hash=extendHash(hash,text,from,end); };
  // Same canonical JSON and FNV-1a as every prior release. Bound the temporary
  // escaped strings instead of creating an additional whole archive per hash.
  const ordered=normalizedValues(values),keys=Object.keys(ordered);
  feed('{');
  for(let i=0;i<keys.length;i++){
    const key=keys[i],raw=ordered[key];
    if(i)feed(',');
    feed(JSON.stringify(key));feed(':');
    if(raw==null||raw.length<=32768){feed(JSON.stringify(raw));continue;}
    feed('"');
    for(let from=0;from<raw.length;){
      let end=Math.min(from+32768,raw.length);
      const last=raw.charCodeAt(end-1);
      if(end<raw.length&&last>=0xd800&&last<=0xdbff)end--;
      const part=JSON.stringify(raw.slice(from,end));
      feed(part,1,part.length-1);from=end;
    }
    feed('"');
  }
  feed('}');
  return `fnv1a-${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

function snapshotValid(snapshot, validateValues) {
  return !!(snapshot
    && snapshot.formatVersion === 1
    && snapshot.values
    && snapshot.checksum === routeHeatChecksum(snapshot.values)
    && validateValues(snapshot.values));
}

function openDatabase(indexedDb) {
  return new Promise((resolve, reject) => {
    const request = indexedDb.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STATE_STORE)) database.createObjectStore(STATE_STORE, {keyPath: 'key'});
      if (!database.objectStoreNames.contains(JOURNAL_STORE)) database.createObjectStore(JOURNAL_STORE, {keyPath: 'sequence'});
      if (!database.objectStoreNames.contains(ACTIVE_CHECKPOINT_STORE)) database.createObjectStore(ACTIVE_CHECKPOINT_STORE, {keyPath: 'sequence'});
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('IndexedDB could not open'));
    request.onblocked = () => reject(new Error('IndexedDB upgrade is blocked by another RouteHeat window'));
  });
}

function markerFromStorage(storage) {
  try {
    const marker = JSON.parse(storage?.getItem(MARKER_KEY) || 'null');
    return marker && typeof marker === 'object' ? marker : null;
  } catch {
    return null;
  }
}

export function createRouteHeatStorage(options = {}) {
  const keys = [...new Set(options.keys || [])];
  const arrayKeys = new Set(options.arrayKeys || []);
  const objectKeys = new Set(options.objectKeys || []);
  const journalLimit = Math.max(5, Math.min(100, Number(options.journalLimit) || 40));
  const activeKey = String(options.activeKey || '');
  const historyKey = String(options.historyKey || '');
  const activeCheckpointLimit = Math.max(6, Math.min(30, Number(options.activeCheckpointLimit) || 16));
  const local = options.localStorage || globalThis.localStorage;
  const indexedDb = options.indexedDB || globalThis.indexedDB;
  const emit = typeof options.onStatus === 'function' ? options.onStatus : () => {};
  const getLogicalClock = typeof options.getLogicalClock === 'function' ? options.getLogicalClock : () => 0;
  let database = null;
  let backend = 'localStorage';
  let sequence = 0;
  let commitQueue = Promise.resolve();
  let initialRecoverySnapshots = [];
  // Reuse verified arrays only during the synchronous reconciliation. Release
  // them before committing or yielding. Never trust a short hash for equality.
  let startupHistoryChecks=null;
  const readHistory=raw=>startupHistoryChecks?.get(raw)??parsedJson(raw);
  // The initial recovery pass reads the journal again to catch a concurrent
  // writer. Compare immutable text, never an ID, revision or short checksum,
  // before reusing just the array-shape check. Still verify every checksum.
  let launchArchive=null,launchExpiry=0;
  const releaseLaunchArchive=()=>{launchArchive=null;clearTimeout(launchExpiry);launchExpiry=0;};

  const validateWithArchive = (values,verifiedArchive=null) => {
    if (!values || typeof values !== 'object') return false;
    for (const key of keys) {
      const raw = values[key];
      if (raw == null || raw === '') continue;
      if(key===historyKey&&(raw===verifiedArchive||startupHistoryChecks?.has(raw)))continue;
      try {
        const parsed = JSON.parse(raw);
        if (arrayKeys.has(key) && !Array.isArray(parsed)) return false;
        if (objectKeys.has(key) && (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))) return false;
        if(key===historyKey&&typeof raw==='string')startupHistoryChecks?.set(raw,parsed);
      } catch {
        if (arrayKeys.has(key) || objectKeys.has(key)) return false;
      }
    }
    return true;
  };
  const validateValues=values=>validateWithArchive(values);

  const capture = overrides => Object.fromEntries(keys.map(key => {
    if (overrides && Object.prototype.hasOwnProperty.call(overrides, key)) return [key, overrides[key]];
    try { return [key, local?.getItem(key) ?? null]; } catch { return [key, null]; }
  }));

  const apply = values => {
    const failures = [];
    keys.forEach(key => {
      try {
        if (values[key] == null) local?.removeItem(key);
        else local?.setItem(key, values[key]);
      } catch (error) {
        failures.push({key, error});
      }
    });
    return failures;
  };

  const stateRecords = async ({includeJournal = true} = {}) => {
    if (!database) return {primary: null, previous: null, activeCurrent: null, journal: [], activeCheckpoints: []};
    const transaction = database.transaction([STATE_STORE, JOURNAL_STORE, ACTIVE_CHECKPOINT_STORE], 'readonly');
    const completed = transactionDone(transaction);
    const state = transaction.objectStore(STATE_STORE);
    const journal = transaction.objectStore(JOURNAL_STORE);
    const activeCheckpoints = transaction.objectStore(ACTIVE_CHECKPOINT_STORE);
    const [primary, previous, activeCurrent, entries, checkpoints] = await Promise.all([
      requestResult(state.get(PRIMARY_KEY)),
      requestResult(state.get(PREVIOUS_KEY)),
      requestResult(state.get(ACTIVE_CURRENT_KEY)),
      includeJournal ? requestResult(journal.getAll()) : [],
      requestResult(activeCheckpoints.getAll())
    ]);
    await completed;
    return {
      primary,
      previous,
      activeCurrent,
      journal: (entries || []).sort((first, second) => second.sequence - first.sequence),
      activeCheckpoints: (checkpoints || []).sort((first, second) => second.sequence - first.sequence)
    };
  };

  const activeRouteMeta = raw => {
    if (!activeKey || raw == null || raw === '') return null;
    try {
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object' || Array.isArray(saved) || saved.endedAt || !saved.id) return null;
      const stops = Array.isArray(saved.stops) ? saved.stops.length : 0;
      const trackPoints = Array.isArray(saved.track) ? saved.track.length : 0;
      const totes = Array.isArray(saved.totes) ? saved.totes.length : 0;
      const phases = Array.isArray(saved.phases) ? saved.phases.length : 0;
      const updatedAt = Math.max(0, Number(saved.draftSavedAt || saved.updatedAt || saved.lastPosition?.timestamp || saved.stops?.at?.(-1)?.timestamp || saved.startedAt) || 0);
      return {routeId: String(saved.id), stops, trackPoints, totes, phases, updatedAt};
    } catch {
      return null;
    }
  };

  const parsedJson = raw => {
    if (typeof raw !== 'string' || !raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  };

  const routeIdentity = saved => String(saved?.id || (Number(saved?.startedAt) > 0 ? `started:${Number(saved.startedAt)}` : ''));

  const stopIdentity = stop => String(stop?.id || (Number(stop?.timestamp) > 0 ? `time:${Number(stop.timestamp)}` : ''));

  const compactFallbackCompatible = (preferred, fallback) => {
    const preferredStops = Array.isArray(preferred?.stops) ? preferred.stops : [];
    const fallbackStops = Array.isArray(fallback?.stops) ? fallback.stops : [];
    if (preferredStops.length !== fallbackStops.length) return false;
    const preferredKeys = preferredStops.map(stopIdentity);
    const fallbackKeys = fallbackStops.map(stopIdentity);
    if (preferredKeys.some(key => !key) || fallbackKeys.some(key => !key) || preferredKeys.some((key, index) => key !== fallbackKeys[index])) return false;
    const preferredRevision = Math.max(0, Number(preferred?.revision) || 0);
    const fallbackRevision = Math.max(0, Number(fallback?.revision) || 0);
    return preferredRevision === fallbackRevision;
  };

  const restoreCompactHistoryFields = (preferred, fallback) => {
    if (!preferred || !fallback || typeof preferred !== 'object' || typeof fallback !== 'object') return preferred;
    const restored = {...preferred};
    const compatible = compactFallbackCompatible(preferred, fallback);
    if (compatible && preferred.localMirrorTrackOmitted === true && Array.isArray(fallback.track) && fallback.track.length) {
      restored.track = fallback.track;
      restored.trackBreakTimes = Array.isArray(fallback.trackBreakTimes) ? fallback.trackBreakTimes : [];
      if (Array.isArray(fallback.trackBreaks)) restored.trackBreaks = fallback.trackBreaks;
      const fallbackStops = new Map((fallback.stops || []).map(stop => [stopIdentity(stop), stop]));
      restored.stops = (preferred.stops || []).map(stop => {
        const fallbackIndex = Number(fallbackStops.get(stopIdentity(stop))?.trackIndex);
        return Number.isInteger(fallbackIndex) && fallbackIndex >= 0 ? {...stop, trackIndex: fallbackIndex} : stop;
      });
      delete restored.localMirrorTrackOmitted;
    }
    if (compatible && preferred.localMirrorConnectionSamplesOmitted === true && Array.isArray(fallback.connectionSamples)) {
      restored.connectionSamples = fallback.connectionSamples;
      delete restored.localMirrorConnectionSamplesOmitted;
    }
    if (compatible && preferred.localMirrorNeighborhoodDetailOmitted === true && fallback.neighborhoodSnapshot && typeof fallback.neighborhoodSnapshot === 'object') {
      restored.neighborhoodSnapshot = fallback.neighborhoodSnapshot;
      delete restored.localMirrorNeighborhoodDetailOmitted;
    }
    return restored;
  };

  const historyCopyIsNewer = (candidate, current) => {
    if (!candidate || typeof candidate !== 'object') return false;
    if (!current || typeof current !== 'object') return true;
    const positive = value => { const parsed = Number(value); return Number.isFinite(parsed) && parsed > 0 ? parsed : 0; };
    const timestamp = value => {
      if (value == null || value === '') return 0;
      const parsed = typeof value === 'number' ? value : Date.parse(value);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    };
    const version = saved => [positive(saved.schemaVersion ?? saved.schema), positive(saved.revision), timestamp(saved.updatedAt) || timestamp(saved.restoredAt) || timestamp(saved.endedAt) || timestamp(saved.startedAt)];
    const first = version(candidate), second = version(current);
    for (let index = 0; index < first.length; index++) {
      if (first[index] !== second[index]) return first[index] > second[index];
    }
    return false;
  };

  const mergedHistoryRaw = (preferredRaw, fallbackRaw) => {
    const preferred = readHistory(preferredRaw);
    const fallback = preferredRaw===fallbackRaw?preferred:readHistory(fallbackRaw);
    if (!Array.isArray(preferred)) return Array.isArray(fallback) ? JSON.stringify(fallback) : preferredRaw;
    if (!Array.isArray(fallback) || !fallback.length) return preferredRaw;
    const fallbackById = new Map(fallback.map(saved => [routeIdentity(saved), saved]).filter(([id]) => id));
    const seen = new Set();
    const merged = preferred.map(saved => {
      const id = routeIdentity(saved);
      if (id) seen.add(id);
      const alternate = fallbackById.get(id);
      const newest = historyCopyIsNewer(alternate, saved) ? alternate : saved;
      return restoreCompactHistoryFields(newest, newest === saved ? alternate : saved);
    });
    fallback.forEach(saved => {
      const id = routeIdentity(saved);
      if (!id || seen.has(id)) return;
      seen.add(id);
      merged.push(saved);
    });
    merged.sort((first, second) => Number(second?.startedAt || 0) - Number(first?.startedAt || 0)
      || Number(second?.endedAt || 0) - Number(first?.endedAt || 0)
      || routeIdentity(first).localeCompare(routeIdentity(second)));
    const result=JSON.stringify(merged);
    startupHistoryChecks?.clear();
    startupHistoryChecks?.set(result,merged);
    return result;
  };

  const newestActiveRaw = (...rawValues) => {
    const candidates = rawValues.map((raw, order) => ({raw, order, meta: activeRouteMeta(raw)})).filter(item => item.meta);
    candidates.sort((first, second) => second.meta.updatedAt - first.meta.updatedAt
      || second.meta.stops - first.meta.stops
      || second.meta.trackPoints - first.meta.trackPoints
      || second.meta.totes - first.meta.totes
      || first.order - second.order);
    return candidates[0]?.raw ?? null;
  };

  const activeCoveredByFinishedHistory = (activeRaw, historyRaw) => {
    if (!activeRaw) return false;
    const active = parsedJson(activeRaw);
    const history = readHistory(historyRaw);
    if (!active || !Array.isArray(history)) return false;
    const hasOpenRescue = active.reopenedForRescue === true
      || (Array.isArray(active.phases) && active.phases.some(phase => phase?.type === 'rescue' && !phase?.endedAt));
    const id = routeIdentity(active);
    const activeStops = Array.isArray(active.stops) ? active.stops.length : 0;
    const activeUpdatedAt = Math.max(Number(active.draftSavedAt) || 0, Number(active.updatedAt) || 0, Number(active.startedAt) || 0);
    return history.some(saved => {
      if (!saved?.endedAt || routeIdentity(saved) !== id || (Array.isArray(saved.stops) ? saved.stops.length : 0) < activeStops) return false;
      const finishedUpdatedAt = Math.max(Number(saved.updatedAt) || 0, Number(saved.endedAt) || 0, Number(saved.startedAt) || 0);
      if (hasOpenRescue && activeUpdatedAt > finishedUpdatedAt) return false;
      if (saved.localMirrorTrackOmitted === true && Array.isArray(active.track) && active.track.length) return false;
      if (saved.localMirrorConnectionSamplesOmitted === true && Array.isArray(active.connectionSamples) && active.connectionSamples.length) return false;
      return true;
    });
  };

  const unsupersededActiveRaw = (historyRaw, ...rawValues) => {
    const raw = newestActiveRaw(...rawValues);
    return activeCoveredByFinishedHistory(raw, historyRaw) ? null : raw;
  };

  const checkpointSnapshot = checkpoint => {
    if (!checkpoint || checkpoint.formatVersion !== 1 || !activeKey || typeof checkpoint.activeRaw !== 'string') return null;
    const values = {[activeKey]: checkpoint.activeRaw};
    if (checkpoint.activeChecksum !== routeHeatChecksum(values)) return null;
    return {
      key: `active-${checkpoint.sequence}`,
      formatVersion: 1,
      sequence: checkpoint.sequence,
      committedAt: checkpoint.committedAt,
      logicalClock: checkpoint.logicalClock,
      reason: checkpoint.reason,
      values,
      checksum: checkpoint.activeChecksum,
      activeCheckpoint: true,
      activeMeta: checkpoint.activeMeta || null
    };
  };

  const activeCurrentSnapshot = record => {
    if (record?.cleared === true && record.activeRaw == null && activeKey) {
      const values = {[activeKey]: null};
      if (record.activeChecksum !== routeHeatChecksum(values)) return null;
      return {
        key: ACTIVE_CURRENT_KEY,
        formatVersion: 1,
        sequence: record.sequence,
        committedAt: record.committedAt,
        logicalClock: record.logicalClock,
        reason: record.reason,
        values,
        checksum: record.activeChecksum,
        activeCurrent: true,
        activeCleared: true,
        clearedRouteId: String(record.clearedRouteId || '')
      };
    }
    const snapshot = checkpointSnapshot(record);
    return snapshot ? {...snapshot, key: ACTIVE_CURRENT_KEY, activeCurrent: true} : null;
  };

  const pruneCheckpointStore = (store, currentRouteId = '') => {
    // The store holds full GPS snapshots. Never retain the entire ring in JS
    // just to decide which sequence to drop. Preserve the old retention rules,
    // and keep pruning in the SAME transaction as the newly written snapshot.
    const count=store.count();
    count.onsuccess=()=>{
      if(count.result<=activeCheckpointLimit)return;
      const records=[],cursorRequest=store.openCursor(null,'prev');
      cursorRequest.onsuccess=()=>{
        const cursor=cursorRequest.result;
        if(cursor){const {sequence,activeMeta}=cursor.value;if(Number.isFinite(Number(sequence)))records.push({sequence,activeMeta});cursor.continue();return;}
        choose(records);
      };
    };
    function choose(records){
      records.sort((a,b)=>Number(b.sequence)-Number(a.sequence));
      const keep = new Set();
      const routeId = String(currentRouteId || records[0]?.activeMeta?.routeId || '');
      const sameRoute = records.filter(item => String(item?.activeMeta?.routeId || '') === routeId);
      const mostStops = sameRoute.slice().sort((a, b) => Number(b.activeMeta?.stops || 0) - Number(a.activeMeta?.stops || 0) || Number(b.sequence) - Number(a.sequence))[0];
      const richestTrail = sameRoute.slice().sort((a, b) => Number(b.activeMeta?.trackPoints || 0) - Number(a.activeMeta?.trackPoints || 0) || Number(b.sequence) - Number(a.sequence))[0];
      [mostStops, richestTrail].filter(Boolean).forEach(item => keep.add(Number(item.sequence)));
      records.forEach(item => { if (keep.size < activeCheckpointLimit) keep.add(Number(item.sequence)); });
      records.filter(item => !keep.has(Number(item.sequence))).forEach(item => store.delete(Number(item.sequence)));
    }
  };

  const bestValidSnapshot = (records,valid=snapshot=>snapshotValid(snapshot,validateValues)) => {
    const candidates = [records.primary, records.previous]
      .filter(Boolean)
      .sort((first, second) => (Number(second.logicalClock) || 0) - (Number(first.logicalClock) || 0)
        || (Number(second.sequence) || 0) - (Number(first.sequence) || 0));
    return candidates.find(valid) || null;
  };

  const commitNow = async (values, meta = {},verifiedArchive=null) => {
    if(meta.isCurrent&&!meta.isCurrent())return {backend,committed:false,reason:'writer-changed'};
    if (!database) return {backend, committed: false, reason: 'indexeddb-unavailable'};
    const normalized = normalizedValues(values);
    if (!validateWithArchive(normalized,verifiedArchive)) throw new Error('RouteHeat refused to journal an invalid storage snapshot');
    const snapshot = await new Promise((resolve, reject) => {
      const transaction = database.transaction([STATE_STORE, JOURNAL_STORE, ACTIVE_CHECKPOINT_STORE], 'readwrite');
      const state = transaction.objectStore(STATE_STORE);
      const journal = transaction.objectStore(JOURNAL_STORE);
      const activeCheckpoints = transaction.objectStore(ACTIVE_CHECKPOINT_STORE);
      let nextSnapshot = null;
      const primaryRequest = state.get(PRIMARY_KEY);
      primaryRequest.onerror = () => transaction.abort();
      primaryRequest.onsuccess = () => {
        // WebKit may throw during put(), before an error event is dispatched.
        // Abort the whole write so a partial checkpoint cannot be promoted.
        try {
          if(meta.optional&&meta.isCurrent&&!meta.isCurrent()){transaction.abort();return;}
          const primary = primaryRequest.result;
          const nextSequence = Math.max(sequence, Number(primary?.sequence) || 0) + 1;
          nextSnapshot = {
            key: PRIMARY_KEY,
            formatVersion: 1,
            sequence: nextSequence,
            committedAt: Date.now(),
            logicalClock: Math.max(0, Number(meta.logicalClock ?? getLogicalClock(normalized)) || 0),
            reason: String(meta.reason || 'app-checkpoint').slice(0, 80),
            values: normalized,
            checksum: routeHeatChecksum(normalized)
          };
          const previousValid = snapshotValid(primary, current=>validateWithArchive(current,verifiedArchive));
          if (previousValid) state.put({...primary, key: PREVIOUS_KEY});
          state.put(nextSnapshot);
          const previousValues = previousValid ? primary.values : {};
          const changedKeys = keys.filter(key => previousValues[key] !== normalized[key]);
          journal.put({
            sequence: nextSnapshot.sequence,
            committedAt: nextSnapshot.committedAt,
            logicalClock: nextSnapshot.logicalClock,
            reason: nextSnapshot.reason,
            checksum: nextSnapshot.checksum,
            changedKeys
          });
          const activeRaw = activeKey ? normalized[activeKey] : null;
          const currentActiveMeta = activeRouteMeta(activeRaw);
          if (activeKey && currentActiveMeta) {
            const activeValues = {[activeKey]: activeRaw};
            state.put({
              key: ACTIVE_CURRENT_KEY,
              formatVersion: 1,
              sequence: nextSnapshot.sequence,
              committedAt: nextSnapshot.committedAt,
              logicalClock: nextSnapshot.logicalClock,
              reason: nextSnapshot.reason,
              actionSignature: `${currentActiveMeta.routeId}:${currentActiveMeta.stops}:${currentActiveMeta.trackPoints}:${nextSnapshot.reason}`,
              activeMeta: currentActiveMeta,
              activeRaw,
              activeChecksum: routeHeatChecksum(activeValues)
            });
          } else if (activeKey) {
            const activeValues = {[activeKey]: null};
            state.put({
              key: ACTIVE_CURRENT_KEY,
              formatVersion: 1,
              sequence: nextSnapshot.sequence,
              committedAt: nextSnapshot.committedAt,
              logicalClock: nextSnapshot.logicalClock,
              reason: nextSnapshot.reason,
              cleared: true,
              clearedRouteId: String(meta.clearedRouteId || ''),
              activeMeta: null,
              activeRaw: null,
              activeChecksum: routeHeatChecksum(activeValues)
            });
          }
          const activeMeta = meta.activeCheckpoint ? currentActiveMeta : null;
          if (activeMeta) {
            const activeValues = {[activeKey]: activeRaw};
            activeCheckpoints.put({
              formatVersion: 1,
              sequence: nextSnapshot.sequence,
              committedAt: nextSnapshot.committedAt,
              logicalClock: nextSnapshot.logicalClock,
              reason: nextSnapshot.reason,
              actionSignature: `${activeMeta.routeId}:${activeMeta.stops}:${activeMeta.trackPoints}:${nextSnapshot.reason}`,
              activeMeta,
              activeRaw,
              activeChecksum: routeHeatChecksum(activeValues)
            });
          }
          const keysRequest = journal.getAllKeys();
          keysRequest.onsuccess = () => {
            const journalKeys = (keysRequest.result || []).map(Number).filter(Number.isFinite).sort((a, b) => a - b);
            journalKeys.slice(0, Math.max(0, journalKeys.length - journalLimit)).forEach(key => journal.delete(key));
          };
          if (activeMeta) pruneCheckpointStore(activeCheckpoints, activeMeta.routeId);
        } catch(error) {
          try { transaction.abort(); } catch { /* Already aborted. */ }
          reject(error);
          return;
        }
      };
      transaction.oncomplete = () => resolve(nextSnapshot);
      transaction.onabort = () => reject(transaction.error || primaryRequest.error || new Error('IndexedDB transaction aborted'));
      transaction.onerror = () => reject(transaction.error || new Error('IndexedDB transaction failed'));
    });
    const nextSequence = snapshot.sequence;
    sequence = nextSequence;
    try {
      local?.setItem(MARKER_KEY, JSON.stringify({formatVersion: 1, sequence, committedAt: snapshot.committedAt, logicalClock: snapshot.logicalClock, checksum: snapshot.checksum}));
    } catch {}
    if(!meta.optional)emit({state: 'saved', backend, sequence, at: snapshot.committedAt, reason: snapshot.reason, message: 'Route data protected on this device'});
    return {backend, committed: true, snapshot};
  };

  const commit = (overrides = null, meta = {}) => {
    const values = capture(overrides);
    if(!meta.optional)emit({state: 'saving', backend, message: backend === 'indexedDB' ? 'Protecting route data…' : 'Saving on this device…'});
    commitQueue = commitQueue.catch(() => {}).then(() => commitNow(values, meta)).catch(error => {
      if(!meta.optional)emit({state: 'error', backend, error, message: 'New checkpoint could not be written · keep this route open; earlier verified checkpoints remain safe'});
      throw error;
    });
    return commitQueue;
  };

  const commitActiveNow = async (activeRaw, meta = {}) => {
    if(meta.isCurrent&&!meta.isCurrent())return {backend,committed:false,reason:'writer-changed'};
    if (!database) return {backend, committed: false, reason: 'indexeddb-unavailable'};
    const raw = activeRaw == null || activeRaw === '' ? null : String(activeRaw);
    const activeMeta = activeRouteMeta(raw);
    if (raw != null && !activeMeta) throw new Error('RouteHeat refused to journal an invalid active route');
    const committedAt = Date.now();
    const nextSequence = sequence + 1;
    const reason = String(meta.reason || 'active-route-checkpoint').slice(0, 80);
    const logicalClock = Math.max(0, Number(meta.logicalClock) || activeMeta?.updatedAt || 0);
    await new Promise((resolve, reject) => {
      const transaction = database.transaction([STATE_STORE, ACTIVE_CHECKPOINT_STORE], 'readwrite');
      const state = transaction.objectStore(STATE_STORE);
      const activeCheckpoints = transaction.objectStore(ACTIVE_CHECKPOINT_STORE);
      // WebKit may throw during put(), before an error event is dispatched.
      // Abort the whole write so a partial checkpoint cannot be promoted.
      try {
        if (!activeMeta) {
          const activeValues = {[activeKey]: null};
          state.put({
            key: ACTIVE_CURRENT_KEY,
            formatVersion: 1,
            sequence: nextSequence,
            committedAt,
            logicalClock,
            reason,
            cleared: true,
            clearedRouteId: String(meta.clearedRouteId || ''),
            activeMeta: null,
            activeRaw: null,
            activeChecksum: routeHeatChecksum(activeValues)
          });
        } else {
          const activeValues = {[activeKey]: raw};
          const record = {
            key: ACTIVE_CURRENT_KEY,
            formatVersion: 1,
            sequence: nextSequence,
            committedAt,
            logicalClock,
            reason,
            actionSignature: `${activeMeta.routeId}:${activeMeta.stops}:${activeMeta.trackPoints}:${reason}`,
            activeMeta,
            activeRaw: raw,
            activeChecksum: routeHeatChecksum(activeValues)
          };
          state.put(record);
          if (meta.activeCheckpoint) {
            const {key, ...checkpoint} = record;
            activeCheckpoints.put(checkpoint);
            pruneCheckpointStore(activeCheckpoints, activeMeta.routeId);
          }
        }
      } catch(error) {
        try { transaction.abort(); } catch { /* Already aborted. */ }
        reject(error);
        return;
      }
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error || new Error('IndexedDB active-route transaction aborted'));
      transaction.onerror = () => reject(transaction.error || new Error('IndexedDB active-route transaction failed'));
    });
    sequence = nextSequence;
    emit({state: 'saved', backend, sequence, at: committedAt, reason, message: activeMeta ? 'Live route checkpoint protected on this device' : 'Finished route checkpoint cleared'});
    return {backend, committed: true, activeMeta, sequence, committedAt};
  };

  const commitActive = (activeRaw, meta = {}) => {
    emit({state: 'saving', backend, message: backend === 'indexedDB' ? 'Protecting live route…' : 'Saving live route…'});
    commitQueue = commitQueue.catch(() => {}).then(() => commitActiveNow(activeRaw, meta)).catch(error => {
      emit({state: 'error', backend, error, message: 'Live route checkpoint could not be written · keep RouteHeat open; the earlier verified checkpoint remains safe'});
      throw error;
    });
    return commitQueue;
  };

  const init = async () => {
    const localValues = capture();
    let localValid;
    if (!indexedDb) {
      localValid=validateValues(localValues);
      emit({state: 'degraded', backend, message: 'Device backup unavailable · local save still active'});
      return {backend, source: 'localStorage', recovered: false, localValid};
    }
    try {
      database = await openDatabase(indexedDb);
      backend = 'indexedDB';
      const records = await stateRecords({includeJournal:false});
      startupHistoryChecks=new Map();
      localValid=validateValues(localValues);
      const verified=new WeakSet();
      const valid=snapshot=>{
        if(verified.has(snapshot))return true;
        if(!snapshotValid(snapshot,validateValues))return false;
        verified.add(snapshot);
        return true;
      };
      // Recovery candidates need an actual draft. Do not repeatedly hash (or
      // retain) both complete history snapshots when neither contains one.
      const activeCurrent = activeCurrentSnapshot(records.activeCurrent);
      // Retain the verified draft, not two unrelated lifetime histories until
      // the tab closes. The complete source snapshots stay untouched in IDB.
      initialRecoverySnapshots=[records.primary,records.previous]
        .filter(snapshot=>snapshot?.values?.[activeKey]&&valid(snapshot))
        .map(snapshot=>{
          if(Object.keys(snapshot.values).length===1)return {...snapshot,values:{...snapshot.values}};
          const values={[activeKey]:snapshot.values[activeKey]};
          return {...snapshot,values,sourceChecksum:snapshot.checksum,checksum:routeHeatChecksum(values)};
        });
      // checkpointSnapshot already checked this exact payload's checksum.
      for(const candidate of [activeCurrent,...records.activeCheckpoints.map(checkpointSnapshot)]){
        if(candidate?.values?.[activeKey]&&validateValues(candidate.values))initialRecoverySnapshots.push(candidate);
      }
      const primary = bestValidSnapshot(records,valid);
      sequence = Math.max(0, Number(primary?.sequence) || 0, Number(records.activeCurrent?.sequence) || 0, ...(records.activeCheckpoints || []).map(item => Number(item?.sequence) || 0));
      const localChecksum = routeHeatChecksum(localValues);
      const localClock = Math.max(0, Number(getLogicalClock(localValues,startupHistoryChecks.get(localValues[historyKey]))) || 0);
      const marker = markerFromStorage(local);
      const activeCurrentRaw = activeCurrent?.activeCleared ? null : activeCurrent?.values?.[activeKey] ?? null;
      const clearedAt = activeCurrent?.activeCleared ? Math.max(Number(activeCurrent.committedAt) || 0, Number(activeCurrent.logicalClock) || 0) : 0;
      const eligibleAfterClear = raw => {
        if (!clearedAt) return raw;
        const meta = activeRouteMeta(raw);
        return meta && meta.updatedAt > clearedAt ? raw : null;
      };
      if (!primary) {
        const migrationHistory = historyKey ? localValues[historyKey] : null;
        const migrationValues = normalizedValues({...localValues, ...(activeKey ? {[activeKey]: unsupersededActiveRaw(migrationHistory, activeCurrentRaw, eligibleAfterClear(localValues[activeKey]))} : {})});
        if (localValid && validateValues(migrationValues)) {
          startupHistoryChecks=null;
          const {snapshot} = await commitNow(migrationValues, {reason: 'legacy-localStorage-migration', logicalClock: Math.max(localClock, activeRouteMeta(migrationValues[activeKey])?.updatedAt || 0)});
          const failures = apply(migrationValues);
          emit({state: 'saved', backend, sequence, message: 'Device protection ready'});
          return {backend, source: 'migration', recovered: false, localValid: true, failures, snapshot};
        }
        emit({state: 'degraded', backend, sequence, message: 'No verified device copy yet · local route data needs attention'});
        return {backend, source: 'invalid-local-without-recovery', recovered: false, localValid: false};
      }
      if (!localValid) {
        const recoveredValues = normalizedValues({...primary.values, ...(activeKey ? {[activeKey]: unsupersededActiveRaw(primary.values[historyKey], activeCurrentRaw, eligibleAfterClear(primary.values[activeKey]))} : {})});
        startupHistoryChecks=null;
        let snapshot = primary;
        if (routeHeatChecksum(recoveredValues) !== primary.checksum) ({snapshot} = await commitNow(recoveredValues, {reason: 'invalid-local-active-merge', logicalClock: Math.max(Number(primary.logicalClock) || 0, activeRouteMeta(recoveredValues[activeKey])?.updatedAt || 0)}));
        const failures = apply(recoveredValues);
        emit({state: failures.length ? 'degraded' : 'recovered', backend, sequence: primary.sequence, message: failures.length ? 'Recovery copy is safe, but the local mirror is full' : 'Recovered the last verified device copy'});
        return {backend, source: 'indexeddb-recovery', recovered: !failures.length, failures, snapshot};
      }
      const primaryClock = Math.max(0, Number(primary.logicalClock) || 0);
      const markerMatchesLocal = marker?.checksum === localChecksum;
      const markerMatchesPrimary = marker?.checksum === primary.checksum;
      const preferPrimary = (primaryClock > localClock || (primaryClock === localClock && markerMatchesPrimary)) && !markerMatchesLocal;
      const preferred = preferPrimary ? primary.values : localValues;
      const fallback = preferPrimary ? localValues : primary.values;
      const reconciledObject = Object.fromEntries(keys.map(key => {
        if (key === activeKey) return [key, null];
        if (key === historyKey) return [key, mergedHistoryRaw(preferred[key], fallback[key])];
        return [key, preferred[key] == null && fallback[key] != null ? fallback[key] : preferred[key]];
      }));
      if (activeKey) reconciledObject[activeKey] = unsupersededActiveRaw(reconciledObject[historyKey], activeCurrentRaw, eligibleAfterClear(localValues[activeKey]), eligibleAfterClear(primary.values[activeKey]));
      const reconciled = normalizedValues(reconciledObject);
      if (!validateValues(reconciled)) throw new Error('RouteHeat could not reconcile a valid device snapshot');
      const verifiedArchive=historyKey&&typeof reconciled[historyKey]==='string'?reconciled[historyKey]:null;
      startupHistoryChecks=null;
      const primaryKeys=Object.keys(primary.values);
      const reconciledChecksum = primaryKeys.length===Object.keys(reconciled).length&&primaryKeys.every(key=>reconciled[key]===primary.values[key])
        ? primary.checksum : routeHeatChecksum(reconciled);
      let snapshot = primary;
      if (reconciledChecksum !== primary.checksum) ({snapshot} = await commitNow(reconciled, {reason: preferPrimary ? 'durable-state-active-merge' : 'valid-newer-local-reconciliation', logicalClock: Math.max(primaryClock, localClock, activeRouteMeta(reconciled[activeKey])?.updatedAt || 0)},verifiedArchive));
      if(verifiedArchive&&initialRecoverySnapshots.length){
        releaseLaunchArchive();launchArchive=verifiedArchive;
        launchExpiry=setTimeout(releaseLaunchArchive,15000);
      }
      const failures = apply(reconciled);
      const changed = reconciledChecksum !== localChecksum;
      emit({state: failures.length ? 'degraded' : changed ? 'recovered' : 'saved', backend, sequence: snapshot.sequence, message: failures.length ? 'Full device copy is safe, but the compact browser mirror is full' : changed ? 'Reconciled the newest verified route data' : 'Device protection ready'});
      return {backend, source: preferPrimary ? 'indexeddb-newer' : reconciledChecksum === primary.checksum ? 'verified' : 'local-newer', recovered: changed&&!failures.length, failures, snapshot};
    } catch (error) {
      database?.close();
      database = null;
      backend = 'localStorage';
      emit({state: 'degraded', backend, error, message: 'Device backup unavailable · local save still active'});
      return {backend, source: 'fallback', recovered: false, error, localValid:localValid??validateValues(localValues)};
    } finally { startupHistoryChecks=null; }
  };

  const recoverLatest = async () => {
    if (!database) return {recovered: false, reason: 'indexeddb-unavailable'};
    const records = await stateRecords();
    const snapshot = bestValidSnapshot(records);
    if (!snapshot) return {recovered: false, reason: 'no-valid-snapshot'};
    const current = capture();
    const currentClock = validateValues(current) ? Math.max(0, Number(getLogicalClock(current)) || 0) : 0;
    if (currentClock > (Number(snapshot.logicalClock) || 0)) return {recovered: false, reason: 'newer-local-state-preserved'};
    const activeCurrent = activeCurrentSnapshot(records.activeCurrent);
    const values = {...snapshot.values};
    if (activeCurrent?.activeCleared && activeKey) {
      const meta = activeRouteMeta(values[activeKey]);
      const clearedAt = Math.max(Number(activeCurrent.committedAt) || 0, Number(activeCurrent.logicalClock) || 0);
      const sameTarget = !activeCurrent.clearedRouteId || String(meta?.routeId || '') === activeCurrent.clearedRouteId;
      if (meta && sameTarget && (Number(snapshot.sequence) <= Number(activeCurrent.sequence) || meta.updatedAt <= clearedAt)) values[activeKey] = null;
    }
    const failures = apply(values);
    return {recovered: !failures.length, failures, snapshot: {...snapshot, values: normalizedValues(values), checksum: routeHeatChecksum(values)}};
  };

  const recoverySnapshots = async () => {
    const current=database?await stateRecords({includeJournal:false}):{primary:null,previous:null,activeCurrent:null,activeCheckpoints:[]};
    const activeSnapshots=(current.activeCheckpoints||[]).map(checkpointSnapshot);
    const activeCurrent=activeCurrentSnapshot(current.activeCurrent),clearedAt=activeCurrent?.activeCleared?Math.max(Number(activeCurrent.committedAt)||0,Number(activeCurrent.logicalClock)||0):0,clearedSequence=activeCurrent?.activeCleared?Number(activeCurrent.sequence)||0:0,clearedRouteId=activeCurrent?.activeCleared?String(activeCurrent.clearedRouteId||''):'';
    // Newly read full snapshots still need validation. The ring and current
    // record arrived through checksum-verifying readers. Compare exact drafts
    // so the same GPS trail isn't parsed repeatedly for the clear-time check.
    const full=[current.primary,current.previous].filter(s=>s?.values?.[activeKey]&&snapshotValid(s,values=>validateWithArchive(values,launchArchive)));
    releaseLaunchArchive();
    const metaByDraft=new Map();
    const unique=new Map();
    for(const snapshot of [...initialRecoverySnapshots,...full,activeCurrent,...activeSnapshots]){
      const raw=snapshot?.values?.[activeKey];
      if(!raw)continue;
      if(!metaByDraft.has(raw))metaByDraft.set(raw,activeRouteMeta(raw));
      const meta=metaByDraft.get(raw);
      if(!meta)continue;
      const sameTarget=!clearedRouteId||meta.routeId===clearedRouteId;
      if(clearedAt&&sameTarget&&!(Number(snapshot.sequence)>clearedSequence&&meta.updatedAt>clearedAt))continue;
      unique.set(`${snapshot.sequence}:${snapshot.sourceChecksum||snapshot.checksum}`,{...snapshot,values:{...snapshot.values}});
    }
    return [...unique.values()].sort((first,second)=>(Number(second.logicalClock)||0)-(Number(first.logicalClock)||0)||(Number(second.sequence)||0)-(Number(first.sequence)||0));
  };

  const discardActiveCheckpointsNow = async routeId => {
    const target = String(routeId || '');
    if (!target) return {discarded: 0, reason: 'route-id-required'};
    const belongsToTarget = snapshot => {
      try {
        const raw = snapshot?.values?.[activeKey];
        return typeof raw === 'string' && String(JSON.parse(raw)?.id || '') === target;
      } catch {
        return false;
      }
    };
    initialRecoverySnapshots = initialRecoverySnapshots.filter(snapshot => !belongsToTarget(snapshot));
    if (!database) return {discarded: 0, reason: 'indexeddb-unavailable'};
    let discarded = 0;
    let clearedCurrent = false;
    const committedAt = Date.now();
    const nextSequence = sequence + 1;
    const transaction = database.transaction([STATE_STORE, ACTIVE_CHECKPOINT_STORE], 'readwrite');
    const completed = transactionDone(transaction);
    const state = transaction.objectStore(STATE_STORE);
    const store = transaction.objectStore(ACTIVE_CHECKPOINT_STORE);
    const activeRequest = state.get(ACTIVE_CURRENT_KEY);
    activeRequest.onsuccess = () => {
      const current = activeRequest.result;
      const currentRouteId = String(current?.activeMeta?.routeId || '');
      const clearedRouteId = String(current?.clearedRouteId || '');
      if (current && currentRouteId && currentRouteId !== target) return;
      if (current?.cleared === true && clearedRouteId && clearedRouteId !== target) return;
      const activeValues = {[activeKey]: null};
      state.put({
        key: ACTIVE_CURRENT_KEY,
        formatVersion: 1,
        sequence: nextSequence,
        committedAt,
        logicalClock: committedAt,
        reason: 'active-route-discarded',
        cleared: true,
        clearedRouteId: target,
        activeMeta: null,
        activeRaw: null,
        activeChecksum: routeHeatChecksum(activeValues)
      });
      clearedCurrent = true;
    };
    const request = store.getAll();
    request.onerror = () => transaction.abort();
    request.onsuccess = () => {
      (request.result || []).forEach(checkpoint => {
        if (String(checkpoint?.activeMeta?.routeId || '') !== target) return;
        discarded += 1;
        store.delete(checkpoint.sequence);
      });
    };
    await completed;
    if (clearedCurrent) sequence = Math.max(sequence, nextSequence);
    return {discarded, clearedCurrent};
  };

  const discardActiveCheckpoints = routeId => {
    commitQueue = commitQueue.catch(() => {}).then(() => discardActiveCheckpointsNow(routeId));
    return commitQueue;
  };

  const activeSnapshot = async () => {
    if (!database) return null;
    // This lookup is also made on launch. Fetch only the draft, rather than
    // cloning two full histories and all the checkpoint records into JS.
    const transaction = database.transaction(STATE_STORE,'readonly');
    const [record] = await Promise.all([requestResult(transaction.objectStore(STATE_STORE).get(ACTIVE_CURRENT_KEY)),transactionDone(transaction)]);
    const current = activeCurrentSnapshot(record);
    // activeCurrentSnapshot has just verified the same payload and checksum.
    return current&&!current.activeCleared&&validateValues(current.values)?current:null;
  };

  const utf8Bytes = value => {
    const text = typeof value === 'string' ? value : JSON.stringify(value ?? null);
    let bytes=text.length;
    for(let i=0;i<text.length;i++){
      const u=text.charCodeAt(i);
      if(u<0x80)continue;
      if(u<0x800){bytes++;continue;}
      if(u>=0xd800&&u<=0xdbff&&i+1<text.length){const v=text.charCodeAt(i+1);if(v>=0xdc00&&v<=0xdfff){bytes+=2;i++;continue;}}
      bytes+=2;
    }
    return bytes;
  };

  const stats = async () => {
    if (!database) return {backend, logicalBytes: 0, stateBytes: 0, checkpointBytes: 0, journalBytes: 0, checkpoints: 0, journalEntries: 0};
    // Same logical totals, one cursor value at a time in a single consistent
    // read-only transaction. No getAll of every GPS/history copy for a label.
    const tx=database.transaction([STATE_STORE,ACTIVE_CHECKPOINT_STORE,JOURNAL_STORE],'readonly'),done=transactionDone(tx);
    const measure=(store,allowed)=>new Promise((resolve,reject)=>{
      let bytes=0,count=0;const req=tx.objectStore(store).openCursor();
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>{const cursor=req.result;if(!cursor){resolve({bytes,count});return;}
        if(!allowed||allowed.has(cursor.key)){bytes+=utf8Bytes(cursor.value);count++;}cursor.continue();};
    });
    const [state,checkpoint,journal]=await Promise.all([measure(STATE_STORE,new Set([PRIMARY_KEY,PREVIOUS_KEY,ACTIVE_CURRENT_KEY])),measure(ACTIVE_CHECKPOINT_STORE),measure(JOURNAL_STORE),done]);
    return {backend,logicalBytes:state.bytes+checkpoint.bytes+journal.bytes,stateBytes:state.bytes,checkpointBytes:checkpoint.bytes,journalBytes:journal.bytes,checkpoints:checkpoint.count,journalEntries:journal.count};
  };

  const optimize = async () => {
    if (!database) return {optimized: false, reason: 'indexeddb-unavailable'};
    const records = await stateRecords();
    const activeRouteId = String(records.activeCurrent?.activeMeta?.routeId || '');
    let removedCheckpoints = 0;
    let removedJournal = 0;
    const transaction = database.transaction([JOURNAL_STORE, ACTIVE_CHECKPOINT_STORE], 'readwrite');
    const completed = transactionDone(transaction);
    const journal = transaction.objectStore(JOURNAL_STORE);
    const checkpoints = transaction.objectStore(ACTIVE_CHECKPOINT_STORE);
    const keepCheckpointSequences = new Set((records.activeCheckpoints || []).filter(item => activeRouteId && String(item?.activeMeta?.routeId || '') === activeRouteId).slice(0, 6).map(item => Number(item.sequence)));
    (records.activeCheckpoints || []).forEach(item => { if (!keepCheckpointSequences.has(Number(item.sequence))) { checkpoints.delete(item.sequence); removedCheckpoints += 1; } });
    (records.journal || []).slice(20).forEach(item => { journal.delete(item.sequence); removedJournal += 1; });
    await completed;
    initialRecoverySnapshots = initialRecoverySnapshots.filter(snapshot => !snapshot.activeCheckpoint || activeRouteId && String(snapshot.activeMeta?.routeId || '') === activeRouteId);
    return {optimized: true, removedCheckpoints, removedJournal};
  };

  const close = () => { releaseLaunchArchive(); database?.close(); database = null; };

  return {
    init,
    commit,
    commitActive,
    capture,
    recoverLatest,
    recoverySnapshots,
    activeSnapshot,
    discardActiveCheckpoints,
    stats,
    optimize,
    close,
    validateValues,
    checksum: routeHeatChecksum,
    get backend() { return backend; },
    get sequence() { return sequence; }
  };
}
