/* RouteHeat web build 12.0.2 */
(() => {
  'use strict';
  const practice=window.RouteHeatPractice;
  // A partially loaded practice page must never fall through to live storage.
  if(new URLSearchParams(window.location?.search||'').get('practice')==='1'&&!practice){
    document.body.textContent='Practice did not load. Return to RouteHeat and retry between routes.';
    return;
  }
  const localStorage=practice?.local??window.localStorage,sessionStorage=practice?.session??window.sessionStorage;
  const $ = s => document.querySelector(s);
  const STORE = 'routeheat.routes.v2';
  const DELETED_ROUTES_STORE = 'routeheat.cloud.deletedRoutes.v1';
  const CLOUD_DELETIONS_STORE = 'routeheat.cloud.deletions.v1';
  const CLOUD_RESTORES_STORE = 'routeheat.cloud.restores.v1';
  const ACTIVE_ROUTE_STORE = 'routeheat.active';
  const HISTORY_SORT_STORE = 'routeheat.historySort.v1';
  const GHOST_SETUP_STORE = 'routeheat.ghostSetup.v1';
  const FAMILY_NAMES_STORE = 'routeheat.familyNames.v1';
  const DELIVERY_AREAS_STORE = 'routeheat.deliveryAreas.v1';
  const DELIVERY_AREA_DELETIONS_STORE = 'routeheat.cloud.areaDeletions.v1';
  const AUTO_MODE_STORE = 'routeheat.autoMode.v1';
  const AUTO_TRAINING_STORE = 'routeheat.autoTraining.v1';
  const DRIVE_MODE_STORE = 'routeheat.driveMode.v1';
  const DRIVE_APPEARANCE_STORE = 'routeheat.driveAppearance.v1';
  const MAP_THEME_STORE = 'routeheat.mapTheme';
  const APP_THEME_STORE = 'routeheat.appTheme.v1';
  const HEAT_OVERLAY_STORE = 'routeheat.heatOverlay.v1';
  const HEAT_DETAIL_STORE = 'routeheat.heatDetail.v1';
  const DELIVERY_FEEDBACK_STORE = 'routeheat.deliveryFeedback.enabled.v1';
  const NEIGHBORHOOD_SNAPSHOT_STORE = 'routeheat.neighborhoodSnapshot.enabled.v1';
  const NEIGHBORHOOD_DELETIONS_STORE = 'routeheat.neighborhood.deletions.v1';
  const NEIGHBORHOOD_PENDING_STORE = 'routeheat.neighborhood.pending.v1';
  const PIT_STOPS_STORE = 'routeheat.pitStops.v1';
  const ATMOSPHERE_ENABLED_STORE = 'routeheat.atmosphere.enabled.v1';
  const WHATS_NEW_STORE = 'routeheat.whatsNewSeen.v1';
  const UNDO_STORE = 'routeheat.undo.v1';
  const WRITER_STORE = 'routeheat.writer.v1';
  const BACKUP_FORMAT = 'routeheat-backup';
  const BACKUP_FORMAT_VERSION = 1;
  const AUTO_MODES = new Set(['off','suggest','auto']);
  const ROUTE_CONTEXT_TAGS = new Set(['apartments','business','rural','heavy-load','new-area','weather']);
  const DURABLE_STORAGE_KEYS = Object.freeze([STORE,ACTIVE_ROUTE_STORE,DELETED_ROUTES_STORE,CLOUD_DELETIONS_STORE,CLOUD_RESTORES_STORE,UNDO_STORE,FAMILY_NAMES_STORE,DELIVERY_AREAS_STORE,DELIVERY_AREA_DELETIONS_STORE,GHOST_SETUP_STORE,AUTO_MODE_STORE,AUTO_TRAINING_STORE,DRIVE_MODE_STORE,DRIVE_APPEARANCE_STORE,DELIVERY_FEEDBACK_STORE,NEIGHBORHOOD_SNAPSHOT_STORE,NEIGHBORHOOD_DELETIONS_STORE,NEIGHBORHOOD_PENDING_STORE,ATMOSPHERE_ENABLED_STORE,PIT_STOPS_STORE,'routeheat.layoutLibrary.v1','routeheat.goals','routeheat.moments.v12']);
  const DURABLE_ARRAY_KEYS = Object.freeze([STORE,DELETED_ROUTES_STORE,CLOUD_DELETIONS_STORE,CLOUD_RESTORES_STORE,DELIVERY_AREAS_STORE,DELIVERY_AREA_DELETIONS_STORE,NEIGHBORHOOD_DELETIONS_STORE,NEIGHBORHOOD_PENDING_STORE]);
  const DURABLE_OBJECT_KEYS = Object.freeze([ACTIVE_ROUTE_STORE,UNDO_STORE,FAMILY_NAMES_STORE,GHOST_SETUP_STORE,AUTO_TRAINING_STORE,PIT_STOPS_STORE,'routeheat.layoutLibrary.v1','routeheat.goals','routeheat.moments.v12']);
  const TAB_ID = `tab-${Date.now()}-${Math.random().toString(36).slice(2,10)}`;
  const WRITER_TTL_MS = 90000;
  const WRITER_RECEIPT='routeheat.writer.receipt.v1';
  let writerClientId='',writerClientPending=null,writerQuiet=false,writerToken='',recoveryBusy=false,recoveryMirror=null,recoveryChecksum=null,readOnlyUntilReload=false;
  function writerClientInfo(prior=''){
    const worker=navigator.serviceWorker?.controller;if(!worker||typeof MessageChannel!=='function')return Promise.resolve(null);
    return new Promise(resolve=>{const ch=new MessageChannel();let done=false;
      const finish=value=>{if(done)return;done=true;clearTimeout(timer);ch.port1.close();resolve(value);};
      const timer=setTimeout(()=>finish(null),650);
      ch.port1.onmessage=e=>finish(typeof e.data?.self==='string'&&typeof e.data?.priorPresent==='boolean'?e.data:null);
      try{worker.postMessage({type:'RH_WRITER_CLIENT',prior},[ch.port2]);}catch{finish(null);}
    });
  }
  function writeWriterReceipt(lease){try{sessionStorage.setItem(WRITER_RECEIPT,JSON.stringify({routeId:lease.routeId,token:lease.token,tabId:lease.tabId}));}catch{}}
  function learnWriterClient(){
    if(writerClientId||writerClientPending||!navigator.serviceWorker?.controller)return;
    writerClientPending=writerClientInfo().then(result=>{if(result?.self){writerClientId=result.self;const lease=readRouteWriter();if(lease?.tabId===TAB_ID&&lease.token===writerToken)try{localStorage.setItem(WRITER_STORE,JSON.stringify({...lease,clientId:writerClientId}));}catch{}}}).finally(()=>{writerClientPending=null;});
  }
  navigator.serviceWorker?.addEventListener('controllerchange',()=>{if(writerToken)learnWriterClient();});
  const HISTORY_SORT_OPTIONS = new Set(['newest','oldest','stops','locations','packages','load','active','distance','fastest','slowest','interval','rescues']);
  const GHOST_DIFFICULTIES = new Set(['adaptive','cruise','standard','expert','personal-best']);
  const GHOST_DIFFICULTY_LABELS = Object.freeze({adaptive:'Adaptive',cruise:'Cruise',standard:'Standard',expert:'Expert','personal-best':'Personal Best'});
  const FAMILY_ADJECTIVES = Object.freeze(['Aspen','Aurora','Canyon','Cedar','Cobalt','Copper','Evergreen','Granite','Mesa','Pine','Slate','Summit']);
  const FAMILY_NOUNS = Object.freeze(['Circuit','Grid','Loop','Run','Trail','Zone']);
  const HEAT_FILTER_DEFAULTS = Object.freeze({time:'all',area:'all',family:'all',phase:'all',day:'all',timeOfDay:'all',pace:'all',source:'all',minVisits:1,dateFrom:'',dateTo:''});
  const HEAT_DAY_INDEX = Object.freeze({sun:0,mon:1,tue:2,wed:3,thu:4,fri:5,sat:6});
  const HEAT_MODES = new Set(['packages','density','streets','pace','visits','recency','totes','stoptime','connection','maxspeed','intervals']);
  const HEAT_MODE_META = Object.freeze({
    packages:Object.freeze({title:'Packages counted by area',badge:'PACKAGES',description:'Recorded packages at completed stops, grouped into approximate GPS areas.',explore:'Most counted package areas',exploreDescription:'Tap an area to see its recorded volume and count coverage.',hint:'Colors show counted packages only. Missing counts stay unknown; multi-location packages are counted once. Areas are approximate, not street addresses.'}),
    density:Object.freeze({title:'Delivery hotspots',badge:'HOTSPOTS',description:'A seamless heat surface showing where your delivery activity is most concentrated.',explore:'Busiest hotspots',exploreDescription:'Tap a hotspot to move the map there.',hint:'Nearby deliveries blend into one continuous heat cloud. Zoom in to reveal neighborhood detail.'}),
    streets:Object.freeze({title:'Road coverage',badge:'ROADS',description:'Recorded GPS paths show the roads your routes actually traveled.',explore:'Recent recorded routes',exploreDescription:'Open a route to inspect its map and replay.',hint:'Brighter paths have more saved route history. Exact street names require a separate geocoding service.'}),
    pace:Object.freeze({title:'Delivery pace by road corridor',badge:'STOPS / HR',description:'Historical stops per hour along recorded GPS roads, including travel and delivery work.',explore:'Explore delivery pace',exploreDescription:'Tap a corridor below or a colored road to inspect its pace and supporting intervals.',hint:'Color compares average delivery pace with the clean intervals in this selection. Bright roads have repeat-route support; faint background roads have no estimate. Corridors are approximate, not named streets.'}),
    visits:Object.freeze({title:'Repeat delivery areas',badge:'REPEATS',description:'Approximate GPS locations where you have delivered on more than one route.',explore:'Most repeated stops',exploreDescription:'Tap a result to center its visit history.',hint:'Counts group saved stops within about 32 meters. They are approximate delivery areas, not exact addresses.'}),
    recency:Object.freeze({title:'Coverage over time',badge:'RECENCY',description:'Older route history fades into the background while recent coverage shines.',explore:'Newest route coverage',exploreDescription:'See which parts of your atlas were updated most recently.',hint:'Route colors run from older coverage to your newest saved workdays.'}),
    totes:Object.freeze({title:'Tote change patterns',badge:'TOTES',description:'See where new totes usually begin and where tote changes happen repeatedly.',explore:'Tote change hotspots',exploreDescription:'Tap a tote hub to center the map there.',hint:'Tote markers use the coordinates saved when New Tote was tapped; older routes may not have a mapped tote.'}),
    maxspeed:Object.freeze({title:'Maximum recorded GPS speed',badge:'GPS SPEED',description:'Each road cell shows its highest corroborated speed estimate from saved GPS motion.',explore:'Highest supported GPS estimates',exploreDescription:'Tap a result to locate its recorded segment.',hint:'Colored segments show the highest supported sample near each cell; faint roads show other recorded coverage. GPS estimates can miss brief peaks.'}),
    intervals:Object.freeze({title:'Average stop-to-stop interval',badge:'INTERVALS',description:'Mean elapsed time between adjacent completed stops, grouped by location.',explore:'Longest average stop intervals',exploreDescription:'Tap an area to see its mean interval and sample count.',hint:'Intervals include travel and delivery work. Phase starts, saved breaks, corrected timing and flagged GPS gaps are excluded.'}),
    stoptime:Object.freeze({title:'Average stop time',badge:'STOP TIME',description:'A seamless surface built only from saved GPS and motion-based service-time estimates.',explore:'Longest estimated service areas',exploreDescription:'Tap an area to inspect its average, median, and sample count.',hint:'Colors show locally blended service-time estimates, not travel time between stops. Coverage may be partial on older routes.'}),
    connection:Object.freeze({title:'Connection experience',badge:'CONNECTION',description:'A private map of where RouteHeat experienced fast, delayed, or unavailable data service.',explore:'Weak connection areas',exploreDescription:'Tap an area to inspect RouteHeat probe results.',hint:'This measures RouteHeat connectivity—not carrier signal bars. Stops and GPS still save on this device when cloud service is unavailable.'})
  });
  const APP_THEMES = new Set(['default','blue','orange','purple']);
  const LEGACY_APP_THEME_MAP = Object.freeze({routeheat:'default',signal:'default',standard:'default',contrast:'default',muted:'default',blueprint:'blue',sunset:'orange',neon:'purple'});
  const APP_THEME_PALETTES = Object.freeze({
    default:Object.freeze({label:'Carbon',description:'graphite surfaces and a precise mint accent',accent:'#22e38d',accentStrong:'#00b86f',accent2:'#69a7ff',accentRgb:'34,227,141',accent2Rgb:'105,167,255',onAccent:'#04130c',fast:'#22e38d',steady:'#ffc857',slow:'#ff6b68',trail:'#36eaa0',tail:'#69a7ff',stop:'#69a7ff',stopEdge:'#07110f',multi:'#ff9f43',tote:'#a879ff',rescue:'#4c9bff',repeatLow:'#8abfff',repeatMid:'#a98bff',repeatHigh:'#ff8c92',densityLow:'#2b7fff',densityMid:'#24d69a',densityHigh:'#ffe45c',densityHot:'#ff574d',dwellLow:'#36d9d0',dwellMid:'#ffd166',dwellHigh:'#ff5d6c'}),
    blue:Object.freeze({label:'Glacier',description:'deep navy surfaces with ice blue and cyan details',accent:'#4da3ff',accentStrong:'#267dd7',accent2:'#37d5d6',accentRgb:'77,163,255',accent2Rgb:'55,213,214',onAccent:'#03101d',fast:'#22e38d',steady:'#ffc857',slow:'#ff6b68',trail:'#37d5d6',tail:'#4da3ff',stop:'#4da3ff',stopEdge:'#061423',multi:'#ffad55',tote:'#8b8cff',rescue:'#37d5d6',repeatLow:'#4da3ff',repeatMid:'#37d5d6',repeatHigh:'#8b8cff',densityLow:'#315efb',densityMid:'#18c7d1',densityHigh:'#ffe06a',densityHot:'#ff5d6c',dwellLow:'#31d5e1',dwellMid:'#ffe06a',dwellHigh:'#ff5d6c'}),
    orange:Object.freeze({label:'Ember',description:'warm charcoal surfaces with copper and amber details',accent:'#ff934d',accentStrong:'#df6423',accent2:'#ffd166',accentRgb:'255,147,77',accent2Rgb:'255,209,102',onAccent:'#211006',fast:'#22e38d',steady:'#ffc857',slow:'#ff6b68',trail:'#ff934d',tail:'#ffd166',stop:'#ffd166',stopEdge:'#241007',multi:'#ff6b35',tote:'#c86bfa',rescue:'#4ea1ff',repeatLow:'#ffd166',repeatMid:'#ff934d',repeatHigh:'#ff5d6c',densityLow:'#536dfe',densityMid:'#36cf9d',densityHigh:'#ffd166',densityHot:'#ff5d5d',dwellLow:'#36cf9d',dwellMid:'#ffd166',dwellHigh:'#ff5d5d'}),
    purple:Object.freeze({label:'Ultraviolet',description:'violet ink surfaces with lavender and soft pink details',accent:'#a879ff',accentStrong:'#7848d7',accent2:'#ff70c8',accentRgb:'168,121,255',accent2Rgb:'255,112,200',onAccent:'#120720',fast:'#22e38d',steady:'#ffc857',slow:'#ff6b68',trail:'#a879ff',tail:'#ff70c8',stop:'#c9a8ff',stopEdge:'#160a24',multi:'#ff9f43',tote:'#ff70c8',rescue:'#6ba8ff',repeatLow:'#739cff',repeatMid:'#a879ff',repeatHigh:'#ff70c8',densityLow:'#3957d8',densityMid:'#a879ff',densityHigh:'#ff70c8',densityHot:'#ff5d6c',dwellLow:'#739cff',dwellMid:'#ffb761',dwellHigh:'#ff5d8f'})
  });
  const SOUND_PROFILES = Object.freeze({
    click:Object.freeze({notes:[880,440],spacing:.02,length:.09,type:'sine',main:.5,overtone:.06,master:.75}),
    chime:Object.freeze({notes:[660,880],spacing:.13,length:.2,type:'sine',main:.38,overtone:.08,master:.78}),
    bell:Object.freeze({notes:[1047,1319],spacing:.2,length:.46,type:'sine',main:.48,overtone:.2,master:.78}),
    sparkle:Object.freeze({notes:[784,1047,1568],spacing:.065,length:.2,type:'sine',main:.34,overtone:.09,master:.76}),
    arcade:Object.freeze({notes:[523.25,659.25,783.99],spacing:.07,length:.12,type:'triangle',main:.42,overtone:.08,master:.8}),
    pulse:Object.freeze({notes:[740,988],spacing:.09,length:.14,type:'triangle',main:.46,overtone:.1,master:.82}),
    beacon:Object.freeze({notes:[698,932,1245],spacing:.1,length:.17,type:'triangle',main:.43,overtone:.11,master:.8}),
    loud:Object.freeze({notes:[880,1175,1568],spacing:.14,length:.25,type:'triangle',main:.55,overtone:.16,master:.95})
  });
  const HEAT_DETAIL_MODES = new Set(['auto','full','lite']);
  const DELIVERY_AREA_COLORS = new Set(['#22e38d','#69a7ff','#ffc857','#ff6b68','#a78bfa','#26c6da','#f472b6','#fb923c']);
  const DELIVERY_AREA_LIMIT = 250;
  const DELIVERY_AREA_VERTEX_LIMIT = 64;
  let route = null, watchId = null, map = null, userMarker = null, routeLayer = null, liveTraceLine = null, timerId = null, historyMap = null, historyReplayLayer = null, stopLocationMap = null, zoneMap = null, reportMap = null, undoTimer = null, replayTimer = null, historyMapInitTimer = null, stopLocationMapInitTimer = null, confirmTimer = null, toteConfirmTimer = null, milestoneTimer = null, toastTimer = null, achievementTimer = null, activeSaveTimer = null, deliveryFeedbackTimer = null, deliveryFeedbackHideTimer = null, hourlyFeedbackTimer = null, connectionProbeTimer = null, connectionProbeController = null, connectionProbeToken = 0, routeFinishing = false, batteryManager = null, pendingRecoveryRoute = null, pendingRecoverySource = 'active', pendingLocationCorrectionStopId = null, lastGpsAt = 0, lastGpsAccuracy = null, lastConnectionProbeAt = 0, lastNativeTrackCheckpoint = 0, lastActiveMirrorAt = 0;
  let autoMode = AUTO_MODES.has(localStorage.getItem(AUTO_MODE_STORE)) ? localStorage.getItem(AUTO_MODE_STORE) : localStorage.getItem('routeheat.autoDetect') === 'true' ? 'auto' : 'off';
  let autoEnabled = autoMode !== 'off', mapFollowEnabled = localStorage.getItem('routeheat.mapFollow') !== 'false', followMap = localStorage.getItem('routeheat.mapFollow') !== 'false';
  let detector = {phase:'moving',anchor:null,stoppedAt:null,last:null,speedWindow:[],motionScore:0,lastAwayM:0,approachAt:null,departureStartedAt:null,maxRadiusM:0,returnedToAnchor:true,foregroundGap:false,revalidationHits:0,speedSource:'derived'};
  let heatRange = 'all', heatMode = HEAT_MODES.has(localStorage.getItem('routeheat.heatMode')) ? localStorage.getItem('routeheat.heatMode') : 'density', heatOverlayVisible = localStorage.getItem(HEAT_OVERLAY_STORE) === 'true', heatFilters = {...HEAT_FILTER_DEFAULTS}, heatIndexCache = null, heatDatasetCache = null, soundEnabled = localStorage.getItem('routeheat.sound') !== 'false', vibrationEnabled = localStorage.getItem('routeheat.vibration') !== 'false';
  let driveMode = ['standard','pro'].includes(localStorage.getItem(DRIVE_MODE_STORE)) ? localStorage.getItem(DRIVE_MODE_STORE) : 'pro';
  let durableDriveAppearanceRaw=null,driveAppearanceRevision=0;
  let driveAppearance=readDriveAppearance();
  let themePreference = localStorage.getItem('routeheat.theme') || 'dark', soundProfile = localStorage.getItem('routeheat.soundProfile') || 'click', soundVolume = Math.max(20,Math.min(100,Number(localStorage.getItem('routeheat.soundVolume'))||100)), distanceUnits = localStorage.getItem('routeheat.units') || 'miles', deliveryFeedbackEnabled = localStorage.getItem(DELIVERY_FEEDBACK_STORE) !== 'false';
  let detailRoute = null, replayEvents = [], replayChapters = [], replayIndex = 0, replayCursor = null, replayPlaying = false, replaySeeking = false, replayGhostEnabled = false, replaySeekTimer = null, historyMapGeneration = 0, stopLocationMapGeneration = 0, pendingStopLocation = null, stopLocationReturnFocus = null, reportText = '', reportBaseText = '', reportRouteId = null, pendingDeleteId = null, pendingRescueRouteId = null, pendingMergeId = null, pendingCheckpointRepairId = null, checkpointRepairReturnFocus = null, pendingMultiLocations = 2, awardFilter = 'all', ghostExpanded = false, replaySpeed = Number(localStorage.getItem('routeheat.replaySpeed')) || 1;
  let cloudDeletedRoutes = [], recentlyDeletedCandidates = [], pendingRestoreCandidate = null, recentlyDeletedRequestTimer = null;
  let recentlyDeletedCloudState = {status:'idle',message:''};
  let historySortMode = HISTORY_SORT_OPTIONS.has(localStorage.getItem(HISTORY_SORT_STORE)) ? localStorage.getItem(HISTORY_SORT_STORE) : 'newest', historyCalendarMonthKey = null, historyCalendarSelectedKey = null;
  let finishReviewTimers = [], pendingFinishAwards = [], finishReviewRouteId = null, reportWasCelebration = false, reportMapInitTimer = null, weeklyRecapShareText = '', weeklyRecapCache = null;
  let detailReturnFocus = null, reportReturnFocus = null, rescueReturnFocus = null, mergeReturnFocus = null, goalReturnFocus = null, confirmReturnFocus = null, familyReturnFocus = null, selectedFamilyId = null, lastKnownPosition = null;
  let familyNamesCache = {raw:null,value:{}}, intelligenceHistoryCache = {store:null,deleted:null,deletions:null,restores:null,reopened:null,value:null};
  let deliveryAreaDefinitionsCache = {raw:null,value:[],signature:'none'}, deliveryAreaDefinitionNormalizationCache = new WeakMap(), deliveryAreaBreakdownCache = new Map(), selectedDeliveryAreaId = null, deliveryAreaDraft = null, deliveryAreasReturnFocus = null, deliveryAreaDeleteArmedUntil = 0;
  let deliveryAreaMap = null, deliveryAreaMapBackgroundLayer = null, deliveryAreaDraftLayer = null, deliveryAreaMapGeneration = 0, deliveryAreaMapInitTimer = null, deliveryAreaLiveLayer = null, deliveryAreaHistoryLayer = null, deliveryAreaReportLayer = null, deliveryAreaHeatLayer = null;
  let durableStorage = null, durableStorageInit = null, durableStorageReady = false, durableCommitTimer = null, durableHistoryRaw = null, durableActiveRaw = null, latestActiveRaw = null, durableStorageStatus = {state:'starting',backend:'localStorage',message:'Preparing device protection'};
  let selectedContextTags = new Set(), pendingAutoSuggestion = null, currentUndo = null, undoExpiresTimer = null, pendingActivityDelete = null, activityDeleteReturnFocus = null, pendingBackupImport = null, backupImportReturnFocus = null;
  let writerHeartbeatTimer = null, writerBlocked = false, pendingWriterTakeover = null, gpsRestartTimer = null, lastGpsRestartAt = 0;
  let serviceWorkerRegistration = null, pendingUpdateWorker = null, updateReloadPending = false;
  const savedMapThemePreference = localStorage.getItem(MAP_THEME_STORE), savedAppThemePreference = localStorage.getItem(APP_THEME_STORE);
  let appThemePreference = APP_THEMES.has(savedAppThemePreference) ? savedAppThemePreference : LEGACY_APP_THEME_MAP[savedMapThemePreference] || 'default';
  let heatDetailPreference = HEAT_DETAIL_MODES.has(localStorage.getItem(HEAT_DETAIL_STORE)) ? localStorage.getItem(HEAT_DETAIL_STORE) : 'auto';
  let zoneTileLayer = null, zoneDataLayer = null, zoneDensityLayer = null, zoneDensityProfile = null, zoneTileFailures = 0, zoneTilesReady = false, zoneMapRenderIssues = 0, zoneMapEmergency = false, heatSessionForcedLite = false, heatLastFitPoints = [], heatLatestPoint = null, heatAreasVisible = true, heatShouldFit = true, heatMapHasView = false;
  let neighborhoodSnapshotEnabled = localStorage.getItem(NEIGHBORHOOD_SNAPSHOT_STORE) === 'true';
  let atmosphereEnabled = localStorage.getItem(ATMOSPHERE_ENABLED_STORE) !== 'false', atmosphereBackfillRemaining = 8, atmosphereQueueRunning = false;
  let pendingRouteIntake = null, routeScanReturnFocus = null, routeScanObjectUrl = null, whatsNewReturnFocus = null;
  const atmosphereRequests = new Map(), atmosphereAttemptedThisSession = new Map();
  let atmosphereBudgetAt = Date.now(), pitStopsController = null;
  let neighborhoodCloudState = {status:'checking',message:'Checking Cloud sign-in and Neighborhood Snapshot setup'};
  const neighborhoodRequests = new Map();
  const awardQualityScoreCache = new Map(), awardAreaTrophyCache = new Map();
  let deliveryYearMap = null, deliveryYearLayers = null, deliveryYearModelState = null, deliveryYearTimer = null, deliveryYearPlaying = false, deliveryYearGeneration = 0, deliveryYearReturnFocus = null;
  let familyProfileMap = null, familyProfileLayer = null, familyProfileGeneration = 0, familyProfileReturnFocus = null, activeFamilyProfile = null;
  let routeQualityMap = null, routeQualityLayer = null, routeQualityGeneration = 0, routeQualityReturnFocus = null, activeQualityRoute = null;
  let momentsReturnFocus = null, rivalryReturnFocus = null, seasonsReturnFocus = null, activeSeasonYear = null, storyAnalyticsCache = {key:null,value:null}, liveRoadPaceCache = new WeakMap();
  const achievementQueue = [];
  if(![0.5,1,2,4].includes(replaySpeed))replaySpeed=1;
  if(themePreference==='sunlight')themePreference='light';
  if(!['dark','light','auto'].includes(themePreference))themePreference='dark';
  if(!['chime','bell','sparkle','arcade','pulse','beacon','voice','loud'].includes(soundProfile))soundProfile='loud';
  if(savedAppThemePreference!==appThemePreference)try{localStorage.setItem(APP_THEME_STORE,appThemePreference);}catch{}
  if(localStorage.getItem('routeheat.heatMode')==='watercolor')try{localStorage.setItem('routeheat.heatMode','density');}catch{}
  if(!['miles','kilometers'].includes(distanceUnits))distanceUnits='miles';
  const defaultCenter = [39.7392, -104.9903];
  const MAX_DELIVERY_LEVEL=100,RANK_TITLES=['Route Starter','Street Scout','Pace Builder','Neighborhood Pro','Route Veteran','Delivery Elite','Road Champion','Route Master','Road Legend','Block Blazer','Stop Specialist','Address Ace','Parcel Pathfinder','Street Sprinter','Route Rhythm','Drop Dynamo','Map Maverick','Pace Pilot','Neighborhood Navigator','Delivery Captain','Block Boss','Street Strategist','Route Ranger','Stop Commander','Quarter-Century Courier','Pace Specialist','Mile Marker Master','Zone Tactician','Delivery Vanguard','Route Commander','Street Ace','Parcel Pro','Momentum Maker','Route Architect','Neighborhood Authority','Pace Professional','Delivery Specialist','Road Scholar','Route Operator','Delivery Major','Street Sentinel','Stop Strategist','Route Ace','Pace Commander','Delivery Colonel','City Pathfinder','Route Virtuoso','Neighborhood Chief','Road Warrior','Halfway Hero','Delivery Veteran','Street Guardian','Route Captain','Pace Authority','Delivery Force','City Navigator','Route General','Street Sovereign','Delivery Titan','Road Royalty','Route Luminary','Pace Powerhouse','Delivery Champion','Metro Master','Route Monarch','Street Icon','Delivery Phenom','Pace Legend','Route Emperor','Grand Courier','Road Commander','Delivery Dynasty','Street Sage','Route Oracle','Three-Quarter Titan','Pace Pioneer','Delivery Visionary','Route Vanguard','Street Immortal','Road Icon','Delivery Hero','Route Hero','Pace Paragon','Street Legend','Delivery Legend','Route Legend Elite','Road Titan','Delivery Mythic','Route Mythic','Apex Courier','Street Royalty','Delivery Royalty','Route Royalty','Road Immortal','Delivery Immortal','Route Immortal','Legendary Pathfinder','RouteHeat Titan','GOAT Contender','RouteHeat GOAT'];
  const rankXpForLevel=level=>(Math.max(1,Math.min(MAX_DELIVERY_LEVEL,Number(level)||1))-1)**2*350;
  function rankForLevel(level){const safe=Math.max(1,Math.min(MAX_DELIVERY_LEVEL,Math.floor(Number(level)||1)));return{level:safe,title:RANK_TITLES[safe-1]};}
  const AWARD_ART = Object.freeze({
    'first-route':{mark:'01',sub:'ROUTE',motif:'route'},
    'century-locations':{mark:'100',sub:'DROPS',motif:'pin'},
    'regular-250':{mark:'250',sub:'LOCAL',motif:'map'},
    'scholar-500':{mark:'500',sub:'STREETS',motif:'grid'},
    'thousand-locations':{mark:'1K',sub:'CLUB',motif:'crown'},
    'five-thousand-locations':{mark:'5K',sub:'LEGACY',motif:'crown'},
    'consistent-10':{mark:'10X',sub:'ROUTES',motif:'loop'},
    'routes-100':{mark:'100',sub:'ROUTES',motif:'stack'},
    'routes-500':{mark:'500',sub:'ROUTES',motif:'stack'},
    'routes-1000':{mark:'1K',sub:'ROUTES',motif:'stack'},
    'routes-1500':{mark:'1.5K',sub:'ROUTES',motif:'stack'},
    'routes-2000':{mark:'2K',sub:'ROUTES',motif:'stack'},
    'lifetime-stops-1000':{mark:'1K',sub:'TOTAL STOPS',motif:'odometer'},
    'lifetime-stops-5000':{mark:'5K',sub:'TOTAL STOPS',motif:'odometer'},
    'lifetime-stops-10000':{mark:'10K',sub:'TOTAL STOPS',motif:'odometer'},
    'lifetime-stops-25000':{mark:'25K',sub:'TOTAL STOPS',motif:'odometer'},
    'lifetime-stops-50000':{mark:'50K',sub:'TOTAL STOPS',motif:'odometer'},
    'lifetime-stops-100000':{mark:'100K',sub:'TOTAL STOPS',motif:'odometer'},
    'lifetime-stops-250000':{mark:'250K',sub:'TOTAL STOPS',motif:'odometer'},
    'century-route':{mark:'100',sub:'STOPS',motif:'route'},
    'stop-club-150':{mark:'150',sub:'STOP CLUB',motif:'route'},
    'stop-club-175':{mark:'175',sub:'STOP APEX',motif:'route'},
    'double-century':{mark:'200',sub:'STOPS',motif:'route'},
    'stop-club-250':{mark:'250',sub:'STOP TITAN',motif:'route'},
    'mega-location-route':{mark:'300',sub:'LOCATIONS',motif:'pin'},
    'route-200-300':{mark:'200/300',sub:'LEGEND CLUB',motif:'fusion'},
    'hundred-by-three':{mark:'100',sub:'BY 3PM',motif:'clock'},
    'half-by-four-100':{mark:'1/2',sub:'BY 4PM',motif:'clock'},
    'pace-setter':{mark:'20+',sub:'PACE',motif:'speed'},
    'lightning-hour':{mark:'25',sub:'ONE HOUR',motif:'bolt'},
    'lunch-legend':{mark:'75',sub:'BY NOON',motif:'sun'},
    'double-door-debut':{mark:'02',sub:'FIRST MULTI',motif:'multi'},
    'multi-route-5':{mark:'05',sub:'MULTI ROUTE',motif:'multi'},
    'multi-route-10':{mark:'10',sub:'MULTI ROUTE',motif:'multi'},
    'multi-route-20':{mark:'20',sub:'MULTI ROUTE',motif:'multi'},
    'triple-threat':{mark:'3+',sub:'TRIPLE FIVE',motif:'fusion'},
    'multi-streak-3':{mark:'3X',sub:'MULTI STREAK',motif:'flame'},
    'multi-streak-5':{mark:'5X',sub:'MULTI STREAK',motif:'flame'},
    'multi-streak-10':{mark:'10X',sub:'MULTI STREAK',motif:'crown'},
    'multi-master':{mark:'2+',sub:'MULTI',motif:'multi'},
    'tote-tactician':{mark:'20',sub:'TOTES',motif:'tote'},
    'street-mapper':{mark:'100',sub:'MILES',motif:'grid'},
    'road-warrior':{mark:'500',sub:'MILES',motif:'flag'},
    'heavy-hitter':{mark:'80',sub:'LOAD',motif:'load'},
    'marathon-route':{mark:'6H',sub:'ROUTE',motif:'hourglass'},
    'streak-starter':{mark:'3',sub:'DAY STREAK',motif:'flame'},
    'week-warrior':{mark:'7',sub:'DAY STREAK',motif:'calendar'},
    'goal-getter':{mark:'5',sub:'GOALS',motif:'target'},
    'pace-perfect-25':{mark:'25',sub:'PERFECT',motif:'check'},
    'location-overload':{mark:'+50',sub:'EXTRA',motif:'multi'},
    'auto-pilot':{mark:'AUTO',sub:'25 STOPS',motif:'radar'},
    'explorer':{mark:'25',sub:'AREAS',motif:'globe'},
    'parcel-counter':{mark:'1K',sub:'PACKAGES',motif:'parcel'},
    'package-mountain':{mark:'10K',sub:'PACKAGES',motif:'parcel'},
    'package-first-count':{mark:'1',sub:'FIRST COUNT',motif:'parcel'},
    'package-big-drop':{mark:'10',sub:'BIG DROP',motif:'parcel'},
    'package-route-200':{mark:'200',sub:'ROUTE',motif:'parcel'},
    'package-hour-50':{mark:'50',sub:'ONE HOUR',motif:'parcel'},
    'package-hour-100':{mark:'100',sub:'ONE HOUR',motif:'parcel'},
    'warehouse-orbit':{mark:'50K',sub:'PACKAGES',motif:'parcel'},
    'helping-hand':{mark:'01',sub:'RESCUE',motif:'rescue'},
    'rescue-regular':{mark:'10',sub:'RESCUES',motif:'rescue'},
    'rescue-veteran':{mark:'50',sub:'RESCUES',motif:'rescue'},
    'rescue-four-week':{mark:'04',sub:'ONE WEEK',motif:'calendar'},
    'rescue-streak-three':{mark:'03',sub:'DAY STREAK',motif:'flame'},
    'rescue-streak-seven':{mark:'07',sub:'DAY STREAK',motif:'flame'},
    'rescue-heavy-lift':{mark:'25',sub:'RESCUE STOPS',motif:'rescue'},
    'rescue-big-save':{mark:'50',sub:'RESCUE STOPS',motif:'rescue'},
    'rescue-extra-mile':{mark:'10',sub:'RESCUE MILES',motif:'odometer'},
    'extra-door-club':{mark:'+100',sub:'DOORS',motif:'multi'},
    'multi-map-legend':{mark:'+500',sub:'DOORS',motif:'pin'},
    'area-regular':{mark:'10X',sub:'ONE AREA',motif:'map'},
    'area-anchor':{mark:'50X',sub:'ONE AREA',motif:'globe'},
    'four-seasons':{mark:'4',sub:'SEASONS',motif:'season'},
    'year-in-motion':{mark:'12',sub:'MONTHS',motif:'calendar'},
    'clean-cartographer':{mark:'90+',sub:'QUALITY',motif:'check'},
    'tote-veteran':{mark:'100',sub:'TOTES',motif:'tote'},
    'tote-dynasty':{mark:'500',sub:'TOTES',motif:'crown'}
  });
  const LIVE_AWARD_IDS = new Set(['package-first-count','package-big-drop','package-route-200','package-hour-50','package-hour-100','century-locations','regular-250','scholar-500','thousand-locations','five-thousand-locations','lifetime-stops-1000','lifetime-stops-5000','lifetime-stops-10000','lifetime-stops-25000','lifetime-stops-50000','lifetime-stops-100000','lifetime-stops-250000','century-route','stop-club-150','stop-club-175','double-century','stop-club-250','mega-location-route','route-200-300','hundred-by-three','lightning-hour','lunch-legend','double-door-debut','multi-route-5','multi-route-10','multi-route-20','triple-threat','multi-streak-3','multi-streak-5','multi-streak-10','multi-master','tote-tactician','location-overload','auto-pilot','explorer']);
  const TOTE_TACTICIAN=Object.freeze({id:'tote-tactician',icon:'▣',title:'Tote Tactician',detail:'Mark 20 new tote openings during routes.',tier:'silver',target:20,unit:'totes'});
  function awardArt(badge,size='card'){
    const art=AWARD_ART[badge.id]||{mark:String(badge.icon||'RH'),sub:'AWARD',motif:'route'};
    return `<span class="award-art award-art-${size} art-${art.motif} art-id-${badge.id}" aria-hidden="true"><span class="award-art-frame"></span><span class="award-art-scene"><i class="award-art-symbol"></i><b>${art.mark}</b><em>${art.sub}</em></span><span class="award-art-ribbon"></span></span>`;
  }

  function initMap() {
    if (!window.L) { $('#gpsStatus').textContent = 'Map offline'; return; }
    // On a restored route the map is opened before the first live fix.
    // Use a recorded coordinate for the camera, never for the GPS marker.
    const point=normalizedMapPoint(trackPoint(route?.track?.at(-1)));
    map = L.map('map', { zoomControl:false, attributionControl:true }).setView(point?[point.lat,point.lng]:defaultCenter,point?16:13);
    const retry=$('#liveTileRetry');
    const tiles=addOpenStreetMapTiles(map,{onError:()=>{if(retry)retry.hidden=false;}});
    if(retry){
      retry.onclick=()=>{retry.hidden=true;tiles.redraw();};
      tiles.on('tileload',()=>{if(!retry.hidden)retry.hidden=true;});
    }
    deliveryAreaLiveLayer = L.layerGroup().addTo(map);
    routeLayer = L.layerGroup().addTo(map);
    drawDeliveryAreaBoundaries(map,deliveryAreaLiveLayer);
    map.on('dragstart',()=>{followMap=false;$('#gpsStatus').textContent='Map follow paused';});
    setTimeout(() => {if(liveMapVisible())map.invalidateSize({pan:false});}, 100);
  }

  const deletionTimeKey = value => {
    if (value == null) return '';
    const parsed = typeof value === 'number' ? value : Date.parse(value);
    return Number.isFinite(parsed) ? String(parsed) : String(value);
  };
  const localDeletionSignature = saved => {
    const stops = Array.isArray(saved?.stops) ? saved.stops : [];
    return {
      id: saved?.id == null ? '' : String(saved.id),
      startedAt: deletionTimeKey(saved?.startedAt),
      stopCount: stops.length,
      firstStop: deletionTimeKey(stops[0]?.timestamp),
      lastStop: deletionTimeKey(stops.at(-1)?.timestamp)
    };
  };
  const localDeletionMatch = (first, second) => {
    if (!first || !second) return false;
    if (first.id && second.id && first.id === second.id) return true;
    if (first.startedAt && second.startedAt && first.startedAt === second.startedAt) return true;
    return first.stopCount === second.stopCount && first.firstStop && first.lastStop
      && first.firstStop === second.firstStop && first.lastStop === second.lastStop;
  };
  const eventId=(prefix='event')=>`${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
  const optionalInteger=(value,max=99999)=>{
    if(value==null||value==='')return null;
    const parsed=Number(value);
    return Number.isFinite(parsed)&&parsed>=0?Math.min(max,Math.round(parsed)):null;
  };
  const optionalNonnegativeMs=value=>{if(value==null||value==='')return null;const numeric=Number(value);return Number.isFinite(numeric)?Math.max(0,Math.round(numeric)):null;};
  const mapCoordinate=value=>{if(typeof value==='number')return Number.isFinite(value)?value:null;if(typeof value==='string'&&value.trim()!==''){const parsed=Number(value);return Number.isFinite(parsed)?parsed:null;}return null;};
  const normalizeBoundedText=(value,fallback='',max=160)=>{const text=String(value??'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,max);return text||fallback;};
  const normalizeIdentifier=(value,fallback='')=>normalizeBoundedText(value,fallback,192);
  const normalizeAutoMode=value=>AUTO_MODES.has(String(value))?String(value):'off';
  function normalizeAutoServiceSession(raw){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;const numericCount=Number(raw.locationCount);if(!Number.isFinite(numericCount)||numericCount<2||numericCount>5)return null;const count=Math.round(numericCount),states=new Set(['selected','candidate','servicing','suspended','needs-review']),state=states.has(String(raw.state))?String(raw.state):'selected',anchorLat=mapCoordinate(raw.anchor?.lat),anchorLng=mapCoordinate(raw.anchor?.lng),anchor=anchorLat==null||anchorLng==null?null:{lat:anchorLat,lng:anchorLng,accuracy:optionalNonnegativeMs(raw.anchor?.accuracy),timestamp:optionalNonnegativeMs(raw.anchor?.timestamp)};return{version:1,id:normalizeIdentifier(raw.id,eventId('multi-arm')),state,locationCount:count,selectedAt:Math.max(0,Number(raw.selectedAt)||Date.now()),updatedAt:Math.max(0,Number(raw.updatedAt)||Date.now()),phaseId:raw.phaseId==null?null:normalizeIdentifier(raw.phaseId),amazonStopNumber:Math.max(1,Math.round(Number(raw.amazonStopNumber)||1)),anchor,serviceStartedAt:optionalNonnegativeMs(raw.serviceStartedAt),qualifiedAt:optionalNonnegativeMs(raw.qualifiedAt),suspendedAt:optionalNonnegativeMs(raw.suspendedAt),maxRadiusM:Math.max(0,Number(raw.maxRadiusM)||0),returnedToAnchor:raw.returnedToAnchor!==false,requiresReview:raw.requiresReview===true,source:'drive-arm'};
  }
  function normalizeAutoDetectionSession(raw){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;const states=new Set(['candidate','servicing','suspended','needs-review']),state=states.has(String(raw.state))?String(raw.state):null,anchor=normalizedMapPoint(raw.anchor);if(!state||!anchor)return null;const startedAt=Math.max(0,Number(raw.serviceStartedAt||raw.anchor?.timestamp)||0),age=Date.now()-startedAt;if(!startedAt||!Number.isFinite(age)||age< -300000||age>6*60*60*1000)return null;return{version:1,state,anchor:{lat:anchor.lat,lng:anchor.lng,accuracy:optionalNonnegativeMs(raw.anchor?.accuracy),timestamp:Math.max(0,Number(raw.anchor?.timestamp)||startedAt)},serviceStartedAt:startedAt,qualifiedAt:optionalNonnegativeMs(raw.qualifiedAt),updatedAt:Math.max(startedAt,Number(raw.updatedAt)||startedAt),departureStartedAt:optionalNonnegativeMs(raw.departureStartedAt),maxRadiusM:Math.max(0,Number(raw.maxRadiusM)||0),returnedToAnchor:raw.returnedToAnchor!==false,requiresReview:raw.requiresReview===true,approachAt:optionalNonnegativeMs(raw.approachAt),speedSource:raw.speedSource==='native'?'native':'derived'};
  }
  function normalizeAutoDepartureGuard(raw){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;const anchor=normalizedMapPoint(raw.anchor),completedAt=Math.max(0,Number(raw.completedAt)||0),age=Date.now()-completedAt;if(!anchor||!completedAt||!Number.isFinite(age)||age< -300000||age>6*60*60*1000)return null;return{version:1,state:'awaiting-departure',stopId:normalizeIdentifier(raw.stopId),anchor:{lat:anchor.lat,lng:anchor.lng,accuracy:optionalNonnegativeMs(raw.anchor?.accuracy),timestamp:Math.max(0,Number(raw.anchor?.timestamp)||completedAt)},completedAt,updatedAt:Math.max(completedAt,Number(raw.updatedAt)||completedAt),movingFixes:Math.max(0,Math.min(3,Math.round(Number(raw.movingFixes)||0))),lastMovingAt:optionalNonnegativeMs(raw.lastMovingAt)};
  }
  const normalizeGhostDifficulty=value=>GHOST_DIFFICULTIES.has(String(value))?String(value):'adaptive';
  const confidenceLabel=value=>Number(value)>=.8?'high':Number(value)>=.58?'medium':'low';
  const boundedCensusNumber=(value,min=0,max=1e12)=>{if(value==null||(typeof value==='string'&&value.trim()===''))return null;const number=Number(value);return Number.isFinite(number)&&number>=min&&number<=max?number:null;};
  const boundedCensusPercent=value=>boundedCensusNumber(value,0,100);
  function normalizeNeighborhoodSummary(raw){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
    const summary={
      typicalDeliveredAreaHomeValue:boundedCensusNumber(raw.typicalDeliveredAreaHomeValue,0,1e9),
      homeValueRange:{min:boundedCensusNumber(raw.homeValueRange?.min,0,1e9),max:boundedCensusNumber(raw.homeValueRange?.max,0,1e9)},
      homeValueMoe90:boundedCensusNumber(raw.homeValueMoe90,0,1e9),
      typicalHouseholdIncome:boundedCensusNumber(raw.typicalHouseholdIncome,0,1e9),
      householdIncomeMoe90:boundedCensusNumber(raw.householdIncomeMoe90,0,1e9),
      typicalGrossRent:boundedCensusNumber(raw.typicalGrossRent,0,1e7),
      grossRentMoe90:boundedCensusNumber(raw.grossRentMoe90,0,1e7),
      ownerOccupiedPercent:boundedCensusPercent(raw.ownerOccupiedPercent),
      medianYearBuilt:boundedCensusNumber(raw.medianYearBuilt,1600,2200)
    };
    if(summary.homeValueRange.min!=null&&summary.homeValueRange.max!=null&&summary.homeValueRange.min>summary.homeValueRange.max)[summary.homeValueRange.min,summary.homeValueRange.max]=[summary.homeValueRange.max,summary.homeValueRange.min];
    return Object.values(summary).some(value=>typeof value==='number')||Object.values(summary.homeValueRange).some(value=>value!=null)?summary:null;
  }
  function normalizeNeighborhoodSnapshot(raw,{allowCompact=false}={}){
    if(!raw||typeof raw!=='object'||Array.isArray(raw)||Number(raw.version)!==1)return null;
    const sourceRaw=raw.source&&typeof raw.source==='object'&&!Array.isArray(raw.source)?raw.source:{},year=Math.round(Number(sourceRaw.year??raw.vintage)),generatedRaw=sourceRaw.generatedAt??raw.generatedAt,generatedAt=Number.isFinite(Number(generatedRaw))?Number(generatedRaw):Date.parse(generatedRaw),summary=normalizeNeighborhoodSummary(raw.summary);
    if(!summary||!Number.isInteger(year)||year<2005||year>2100||!Number.isFinite(generatedAt)||generatedAt<=0)return null;
    const coverageRaw=raw.coverage&&typeof raw.coverage==='object'&&!Array.isArray(raw.coverage)?raw.coverage:{},eligibleStops=Math.min(5000,Math.max(0,Math.round(Number(coverageRaw.eligibleStops)||0))),matchedStops=Math.min(eligibleStops,Math.min(5000,Math.max(0,Math.round(Number(coverageRaw.matchedStops)||0)))),coverage={eligibleStops,matchedStops,matchedPercent:eligibleStops?+(matchedStops/eligibleStops*100).toFixed(1):0,tractCount:Math.min(128,Math.max(0,Math.round(Number(coverageRaw.tractCount)||0))),approximateStops:Math.min(eligibleStops,Math.min(5000,Math.max(0,Math.round(Number(coverageRaw.approximateStops)||0))))};
    const normalizeArea=area=>{if(!area||typeof area!=='object'||Array.isArray(area))return null;const geoid=String(area.geoid??'').replace(/\D/g,'').slice(0,11);if(!/^\d{11}$/.test(geoid))return null;const stopCount=Math.min(5000,Math.max(0,Math.round(Number(area.stopCount)||0))),stopShare=boundedCensusPercent(area.stopShare)??0,homeValue=area.homeValue&&typeof area.homeValue==='object'?{estimate:boundedCensusNumber(area.homeValue.estimate,0,1e9),moe90:boundedCensusNumber(area.homeValue.moe90,0,1e9)}:{estimate:null,moe90:null};return{geoid,name:normalizeBoundedText(area.name,'Census tract',160),stopCount,stopShare:+stopShare.toFixed(1),homeValue,householdIncome:boundedCensusNumber(area.householdIncome,0,1e9),grossRent:boundedCensusNumber(area.grossRent,0,1e7),ownerOccupiedPercent:boundedCensusPercent(area.ownerOccupiedPercent),medianYearBuilt:boundedCensusNumber(area.medianYearBuilt,1600,2200),phaseLabels:[...new Set((Array.isArray(area.phaseLabels)?area.phaseLabels:[]).map(label=>normalizeBoundedText(label,'',64)).filter(Boolean))].slice(0,12)};};
    const areas=(Array.isArray(raw.areas)?raw.areas:[]).map(normalizeArea).filter(Boolean).slice(0,32),normalizePhase=phase=>{if(!phase||typeof phase!=='object'||Array.isArray(phase))return null;const phaseSummary=normalizeNeighborhoodSummary(phase.summary),phaseEligible=Math.min(5000,Math.max(0,Math.round(Number(phase.coverage?.eligibleStops)||0))),phaseMatched=Math.min(phaseEligible,Math.min(5000,Math.max(0,Math.round(Number(phase.coverage?.matchedStops)||0))));if(!phaseSummary||!phaseEligible||!phaseMatched)return null;return{id:normalizeIdentifier(phase.id,'phase-main'),label:normalizeBoundedText(phase.label,'Route phase',64),type:phase.type==='rescue'?'rescue':'original',coverage:{eligibleStops:phaseEligible,matchedStops:phaseMatched,matchedPercent:+(phaseMatched/phaseEligible*100).toFixed(1),tractCount:Math.min(128,Math.max(1,Math.round(Number(phase.coverage?.tractCount)||1)))},summary:phaseSummary};},phases=(Array.isArray(raw.phases)?raw.phases:[]).map(normalizePhase).filter(Boolean).slice(0,24);
    if(!coverage.eligibleStops||!coverage.matchedStops||!coverage.tractCount||(!areas.length&&!allowCompact))return null;
    return{version:1,source:{agency:normalizeBoundedText(sourceRaw.agency,'U.S. Census Bureau',80),dataset:normalizeBoundedText(sourceRaw.dataset,'ACS 5-Year Detailed Tables',120),year,geography:'Census tract',generatedAt:new Date(generatedAt).toISOString()},coverage,summary,areas,phases,inputHash:/^[a-f0-9]{64}$/i.test(String(raw.inputHash||''))?String(raw.inputHash).toLowerCase():'',localFingerprint:/^fnv1a-[a-f0-9]{8}$/i.test(String(raw.localFingerprint||raw.sourceSignature||''))?String(raw.localFingerprint||raw.sourceSignature).toLowerCase():'',routeRevision:optionalInteger(raw.routeRevision,1e9),routeUpdatedAt:optionalNonnegativeMs(raw.routeUpdatedAt),serverGeneration:optionalInteger(raw.serverGeneration,Number.MAX_SAFE_INTEGER),cached:!!raw.cached};
  }
  function normalizeRouteIntake(raw){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;const fields=['stops','multiLocationStops','totalLocations','totalPackages','stopsToDo','stopsSuccessful','packagesToDeliver'],summary={version:1,source:['screenshot','pasted-text','manual-review'].includes(raw.source)?raw.source:'manual-review',capturedAt:Math.max(0,Number(raw.capturedAt)||0),confidence:['high','medium','low'].includes(raw.confidence)?raw.confidence:'low'};let count=0;fields.forEach(field=>{const value=optionalInteger(raw[field],9999);summary[field]=value;if(value!=null)count++;});return count?summary:null;
  }
  function normalizeRouteData(saved){
    if(!saved||typeof saved!=='object')return saved;
    saved.id=normalizeIdentifier(saved.id);saved.stops=Array.isArray(saved.stops)?saved.stops.filter(item=>item&&typeof item==='object'&&!Array.isArray(item)):[];saved.totes=Array.isArray(saved.totes)?saved.totes.filter(item=>item&&typeof item==='object'&&!Array.isArray(item)):[];saved.track=Array.isArray(saved.track)?saved.track:[];saved.trackBreakTimes=Array.isArray(saved.trackBreakTimes)?saved.trackBreakTimes:[];saved.pauses=Array.isArray(saved.pauses)?saved.pauses.filter(item=>item&&typeof item==='object'&&!Array.isArray(item)):[];saved.milestones=Array.isArray(saved.milestones)?saved.milestones.map(item=>normalizeBoundedText(item,'',192)).filter(Boolean).slice(-2000):[];saved.corrections=Array.isArray(saved.corrections)?saved.corrections.filter(item=>item&&typeof item==='object'&&!Array.isArray(item)).slice(-10000):[];saved.schemaVersion=Math.max(4,Number(saved.schemaVersion)||0);
    saved.sweeps=window.RouteHeatDrive1020.normalizeSweeps(saved.sweeps);
    saved.contextTags=[...new Set((Array.isArray(saved.contextTags)?saved.contextTags:[]).map(String).filter(tag=>ROUTE_CONTEXT_TAGS.has(tag)))];
    saved.forecastSnapshots=(Array.isArray(saved.forecastSnapshots)?saved.forecastSnapshots:[]).filter(snapshot=>snapshot&&Number.isFinite(Number(snapshot.capturedAt))).slice(-40).map(snapshot=>({...snapshot,version:1,capturedAt:Number(snapshot.capturedAt),completed:Math.max(0,Math.round(Number(snapshot.completed)||0)),planned:Math.max(0,Math.round(Number(snapshot.planned)||0)),progress:Math.max(0,Math.min(1,Number(snapshot.progress)||0)),confidence:['low','medium','high'].includes(snapshot.confidence)?snapshot.confidence:'low'}));
    saved.autoDetector={version:1,mode:normalizeAutoMode(saved.autoDetector?.mode??saved.autoMode??(saved.stops.some(stop=>stop.source==='auto')?'auto':'off'))};
    saved.autoDetectionSession=normalizeAutoDetectionSession(saved.autoDetectionSession);
    saved.autoDepartureGuard=normalizeAutoDepartureGuard(saved.autoDepartureGuard);
    saved.autoServiceSession=normalizeAutoServiceSession(saved.autoServiceSession);
    saved.autoDetectionLog=(Array.isArray(saved.autoDetectionLog)?saved.autoDetectionLog:[]).filter(item=>item&&typeof item==='object'&&!Array.isArray(item)).slice(-50);
    saved.autoSuggestions=(Array.isArray(saved.autoSuggestions)?saved.autoSuggestions:[]).filter(item=>item&&typeof item==='object'&&!Array.isArray(item)&&item.id).slice(-50).map(item=>({...item,id:normalizeIdentifier(item.id),status:normalizeBoundedText(item.status,'pending',32),confidence:normalizeBoundedText(item.confidence,'low',16)}));
    saved.connectionSamples=(Array.isArray(saved.connectionSamples)?saved.connectionSamples:[]).filter(item=>item&&typeof item==='object'&&!Array.isArray(item)).slice(-500).map(item=>{const lat=mapCoordinate(item.lat),lng=mapCoordinate(item.lng),status=['good','fair','poor','unreachable','offline','unknown'].includes(String(item.status))?String(item.status):'unknown';return{version:1,timestamp:Math.max(0,Number(item.timestamp)||0),lat,lng,accuracy:optionalNonnegativeMs(item.accuracy),reachable:item.reachable===true,latencyMs:optionalNonnegativeMs(item.latencyMs),online:item.online!==false,effectiveType:normalizeBoundedText(item.effectiveType,'',16),downlinkMbps:Number.isFinite(Number(item.downlinkMbps))?Math.max(0,Number(item.downlinkMbps)):null,rttMs:optionalNonnegativeMs(item.rttMs),source:normalizeBoundedText(item.source,'routeheat-probe',32),status};}).filter(item=>item.timestamp&&item.lat!=null&&item.lng!=null&&Math.abs(item.lat)<=90&&Math.abs(item.lng)<=180&&!(item.lat===0&&item.lng===0));
    saved.toteAssistant=saved.toteAssistant&&typeof saved.toteAssistant==='object'&&!Array.isArray(saved.toteAssistant)?{version:1,...saved.toteAssistant,scope:normalizeBoundedText(saved.toteAssistant.scope,'personal history',64)}:null;
    saved.gpsDiagnostics=saved.gpsDiagnostics&&typeof saved.gpsDiagnostics==='object'?{version:1,acceptedFixes:Math.max(0,Number(saved.gpsDiagnostics.acceptedFixes)||0),rejectedWeakFixes:Math.max(0,Number(saved.gpsDiagnostics.rejectedWeakFixes)||0),rejectedOutlierFixes:Math.max(0,Number(saved.gpsDiagnostics.rejectedOutlierFixes)||0),gapCount:Math.max(0,Number(saved.gpsDiagnostics.gapCount)||0),longestGapMs:Math.max(0,Number(saved.gpsDiagnostics.longestGapMs)||0),lastFixAt:Math.max(0,Number(saved.gpsDiagnostics.lastFixAt)||0)}:{version:1,acceptedFixes:0,rejectedWeakFixes:0,rejectedOutlierFixes:0,gapCount:0,longestGapMs:0,lastFixAt:0};
    saved.neighborhoodSnapshot=normalizeNeighborhoodSnapshot(saved.neighborhoodSnapshot,{allowCompact:!!saved.localMirrorNeighborhoodDetailOmitted});
    saved.atmosphere=window.RouteHeatAtmosphere?.normalize(saved.atmosphere)||null;
    saved.totalPackages=optionalInteger(saved.totalPackages);saved.recordedDistanceMeters=Math.max(0,Number(saved.recordedDistanceMeters)||0);saved.localMirrorTrackOmitted=!!saved.localMirrorTrackOmitted;saved.localMirrorNeighborhoodDetailOmitted=!!saved.localMirrorNeighborhoodDetailOmitted;saved.localMirrorConnectionSamplesOmitted=!!saved.localMirrorConnectionSamplesOmitted;
    if(!Array.isArray(saved.phases)||!saved.phases.length)saved.phases=[{id:'phase-main',type:'original',label:'Original route',startedAt:saved.startedAt,endedAt:saved.endedAt||null,startStopIndex:0,endStopIndex:saved.endedAt?saved.stops.length:null,plannedStopsAdded:Number(saved.plannedStops)||saved.stops.length||0}];
    saved.phases=saved.phases.filter(phase=>phase&&typeof phase==='object'&&!Array.isArray(phase));if(!saved.phases.length)saved.phases=[{id:'phase-main',type:'original',label:'Original route',startedAt:saved.startedAt,endedAt:saved.endedAt||null,startStopIndex:0,endStopIndex:saved.endedAt?saved.stops.length:null,plannedStopsAdded:Number(saved.plannedStops)||saved.stops.length||0}];
    saved.phases.forEach((phase,index)=>{phase.id=normalizeIdentifier(phase.id,`phase-${index+1}`);phase.type=phase.type==='rescue'?'rescue':'original';phase.label=normalizeBoundedText(phase.label,!index?'Original route':`Rescue ${index}`,96);phase.firstStopId=phase.firstStopId==null?null:normalizeIdentifier(phase.firstStopId);phase.startStopIndex=Math.max(0,Number(phase.startStopIndex)||0);phase.packagesAdded=optionalInteger(phase.packagesAdded);if(saved.phases.length===1&&index===0&&phase.packagesAdded==null&&saved.totalPackages!=null)phase.packagesAdded=saved.totalPackages;});
    const phaseAt=time=>saved.phases.slice().reverse().find(phase=>Number(time)>=Number(phase.startedAt||saved.startedAt))||saved.phases[0];
    saved.stops.forEach((stop,index)=>{const legacyNumber=Math.max(1,Math.round(Number(stop.amazonStopNumber??stop.number)||index+1));stop.id=normalizeIdentifier(stop.id,`${saved.id||'route'}-stop-${index+1}-${stop.timestamp||index}`);stop.number=index+1;stop.amazonStopNumber=legacyNumber;stop.phaseId=normalizeIdentifier(stop.phaseId,phaseAt(stop.timestamp).id);stop.source=normalizeBoundedText(stop.source,'manual',32);stop.locationCount=Math.max(1,Math.round(Number(stop.locationCount)||1));window.RouteHeatPackages?.normalizeStop(stop);const storedService=Number(stop.serviceEstimateMs);stop.serviceEstimateMs=Number.isFinite(storedService)&&storedService>0?Math.round(storedService):null;stop.gpsAgeMs=optionalNonnegativeMs(stop.gpsAgeMs);stop.locationReason=['stale','weak','unavailable'].includes(String(stop.locationReason))?String(stop.locationReason):null;stop.manualOriginalSource=stop.manualOriginalSource==null?null:normalizeBoundedText(stop.manualOriginalSource,'',32);if(!stop.locationSource){const lat=mapCoordinate(stop.lat),lng=mapCoordinate(stop.lng),hasGps=lat!==null&&lng!==null&&Math.abs(lat)<=90&&Math.abs(lng)<=180&&!(lat===0&&lng===0);stop.locationSource=stop.manualLocation?'manual':stop.corrected&&stop.estimatedLocation?'estimated':hasGps?'gps':'unavailable';}else stop.locationSource=['gps','manual','estimated','unavailable'].includes(String(stop.locationSource))?String(stop.locationSource):'unavailable';});
    saved.phases.forEach(phase=>{if(phase.type!=='rescue'||phase.firstStopId)return;const first=saved.stops.filter(stop=>stop.phaseId===phase.id).sort((a,b)=>Number(a.timestamp)-Number(b.timestamp))[0]||saved.stops[phase.startStopIndex];if(first)phase.firstStopId=first.id;});
    if(typeof saved.packageCountComplete!=='boolean')saved.packageCountComplete=saved.totalPackages!=null&&!saved.phases.some(phase=>phase.type==='rescue'&&phase.packagesAdded==null);
    saved.totes.forEach((tote,index)=>{tote.id=normalizeIdentifier(tote.id,`${saved.id||'route'}-tote-${index+1}-${tote.timestamp||index}`);tote.number=Math.max(1,Math.round(Number(tote.number)||index+1));tote.phaseId=normalizeIdentifier(tote.phaseId,phaseAt(tote.timestamp).id);tote.source=normalizeBoundedText(tote.source,'manual',32);tote.gpsAgeMs=optionalNonnegativeMs(tote.gpsAgeMs);tote.locationReason=['stale','weak','unavailable'].includes(String(tote.locationReason))?String(tote.locationReason):null;});
    saved.corrections.forEach(correction=>{correction.id=correction.id==null?null:normalizeIdentifier(correction.id);correction.type=normalizeBoundedText(correction.type,'correction',64);['stopId','mergedRouteId','sourceRouteId'].forEach(key=>{if(correction[key]!=null)correction[key]=normalizeIdentifier(correction[key]);});});
    saved.amazon=saved.amazon&&typeof saved.amazon==='object'&&!Array.isArray(saved.amazon)?saved.amazon:{};saved.amazon.summary=normalizeRouteIntake(saved.amazon.summary);const lastAmazon=Math.max(0,...saved.stops.map(stop=>Number(stop.amazonStopNumber)||0));saved.amazon.nextStopNumber=Math.max(1,Math.round(Number(saved.amazon.nextStopNumber)||lastAmazon+1));saved.currentToteNumber=Math.max(0,Math.round(Number(saved.currentToteNumber)||Math.max(0,...saved.totes.map(tote=>Number(tote.number)||0))));
    if(saved.autoServiceSession){const session=saved.autoServiceSession,activePhase=saved.phases.slice().reverse().find(phase=>!phase.endedAt)||saved.phases.at(-1),age=Date.now()-Number(session.selectedAt||0),wrongBinding=String(session.phaseId||'')!==String(activePhase?.id||'')||Number(session.amazonStopNumber)!==Number(saved.amazon.nextStopNumber),expired=!Number.isFinite(age)||age< -300000||age>6*60*60*1000;if(saved.endedAt||wrongBinding||expired)saved.autoServiceSession=null;}
    const prepared=window.RouteHeatPackages?.prepared(saved);if(prepared)saved.preparedStop=prepared;else delete saved.preparedStop;
    if(saved.endedAt){saved.autoDetectionSession=null;saved.autoDepartureGuard=null;}
    if(saved.routeFamily&&typeof saved.routeFamily==='object'&&!Array.isArray(saved.routeFamily)&&saved.routeFamily.id){const confidence=Math.max(0,Math.min(1,Number(saved.routeFamily.confidence)||0));saved.routeFamily={version:1,id:normalizeIdentifier(saved.routeFamily.id),name:normalizeBoundedText(saved.routeFamily.name,'Route pattern',96),confidence,confidenceLabel:confidenceLabel(confidence),matchedRoutes:Math.max(1,Math.round(Number(saved.routeFamily.matchedRoutes)||1)),method:'gps-pattern'};}else saved.routeFamily=null;
    if(saved.familyHint&&typeof saved.familyHint==='object'&&!Array.isArray(saved.familyHint)&&saved.familyHint.id)saved.familyHint={id:normalizeIdentifier(saved.familyHint.id),name:normalizeBoundedText(saved.familyHint.name,'Route pattern',96),confidence:Math.max(0,Math.min(1,Number(saved.familyHint.confidence)||0))};else saved.familyHint=null;
    saved.ghostSettings={enabled:saved.ghostSettings?.enabled!==false,difficulty:normalizeGhostDifficulty(saved.ghostSettings?.difficulty||saved.ghostRun?.difficulty)};
    if(saved.ghostRun&&typeof saved.ghostRun==='object'&&!Array.isArray(saved.ghostRun)){saved.ghostRun.routeId=saved.ghostRun.routeId==null?null:normalizeIdentifier(saved.ghostRun.routeId);saved.ghostRun.familyId=saved.ghostRun.familyId==null?null:normalizeIdentifier(saved.ghostRun.familyId);saved.ghostRun.familyName=saved.ghostRun.familyName==null?null:normalizeBoundedText(saved.ghostRun.familyName,'',96);delete saved.ghostRun.areaId;delete saved.ghostRun.areaName;saved.ghostRun.selectionReason=saved.ghostRun.selectionReason==null?'':normalizeBoundedText(saved.ghostRun.selectionReason,'',240);saved.ghostRun.difficulty=normalizeGhostDifficulty(saved.ghostRun.difficulty);saved.ghostRun.difficultyLabel=GHOST_DIFFICULTY_LABELS[saved.ghostRun.difficulty];}
    saved.revision=Math.max(0,Math.round(Number(saved.revision)||0));window.RouteHeatDelays?.normalizeRoute(saved);return saved;
  }
  const parseStoredJson=(raw,fallback=null)=>{try{return raw==null?fallback:JSON.parse(raw);}catch{return fallback;}};
  function routeLogicalTime(saved){
    if(!saved||typeof saved!=='object')return 0;let result=0;
    for(const key of ['updatedAt','restoredAt','deletionIntentAt','draftSavedAt','endedAt','startedAt','revision']){
      const value=saved[key],n=typeof value==='number'?value:Date.parse(value);
      if(Number.isFinite(n)&&n>result)result=n;
    }
    return result;
  }
  function durableLogicalClock(values,verifiedHistory){
    const times=[];
    const add=value=>{const numeric=typeof value==='number'?value:Date.parse(value);if(Number.isFinite(numeric)&&numeric>0)times.push(numeric);};
    const addRoute=saved=>add(routeLogicalTime(saved));
    const routeValues=verifiedHistory??parseStoredJson(values?.[STORE],[]);if(Array.isArray(routeValues))routeValues.forEach(addRoute);
    addRoute(parseStoredJson(values?.[ACTIVE_ROUTE_STORE],null));
    [DELETED_ROUTES_STORE,CLOUD_DELETIONS_STORE,CLOUD_RESTORES_STORE].forEach(key=>{const entries=parseStoredJson(values?.[key],[]);if(Array.isArray(entries))entries.forEach(entry=>{['deletedAt','deleted_at','deletionIntentAt','restoredAt'].forEach(field=>add(entry?.[field]));addRoute(entry?.routeData||entry?.route_data);});});
    const areaValues=parseStoredJson(values?.[DELIVERY_AREAS_STORE],[]);if(Array.isArray(areaValues))areaValues.forEach(area=>{add(area?.createdAt);add(area?.updatedAt);});
    [DELIVERY_AREA_DELETIONS_STORE,NEIGHBORHOOD_DELETIONS_STORE,NEIGHBORHOOD_PENDING_STORE].forEach(key=>{const entries=parseStoredJson(values?.[key],[]);if(Array.isArray(entries))entries.forEach(entry=>add(entry?.updatedAt??entry?.deletedAt??entry?.queuedAt));});
    return Math.max(0,...times);
  }
  function renderDurableStorageStatus(){
    const state=durableStorageStatus.state||'starting',saved=state==='saved'||state==='recovered',warning=state==='degraded'||state==='error';
    const banner=$('#routeSaveBanner'),title=$('#routeSaveBannerTitle'),detail=$('#routeSaveBannerDetail'),retry=$('#retryRouteSave');
    if(banner){banner.hidden=!warning;banner.dataset.state=state;banner.classList.toggle('is-error',warning);}
    if(retry)retry.hidden=!warning;
    if(title)title.textContent=state==='error'?'Route save needs attention':state==='degraded'?'Device protection limited':state==='recovered'?'Route data recovered':'Protecting route data';
    if(detail)detail.textContent=durableStorageStatus.message||'RouteHeat is protecting this route on your device.';
    // The protection/error banner above is live everywhere. These details can
    // include large pending-restore bodies and are only visible in Settings.
    if(!$('#settingsModal')?.classList.contains('open'))return;
    const saveHealth=$('#settingsSaveHealth'),protection=$('#settingsProtectionHealth');
    if(saveHealth)saveHealth.textContent=state==='saving'?'Saving…':state==='error'?'Save failed':state==='recovered'?'Recovered':saved&&durableStorageStatus.at?`Saved ${timeLabel(durableStorageStatus.at)}`:state==='degraded'?'Limited protection':'Checking…';
    if(protection)protection.textContent=durableStorageStatus.backend==='indexedDB'?'Transactional device journal':warning?'Local save only':'Preparing device journal';
    renderPendingSyncHealth();
  }
  function renderPendingSyncHealth(){if(!$('#settingsModal')?.classList.contains('open'))return;const element=$('#settingsPendingSync');if(!element)return;const deletions=storedArray(CLOUD_DELETIONS_STORE).length,restores=storedArray(CLOUD_RESTORES_STORE).length,areaDeletes=storedArray(DELIVERY_AREA_DELETIONS_STORE).length,snapshotDeletes=storedArray(NEIGHBORHOOD_DELETIONS_STORE).length,snapshotBuilds=storedArray(NEIGHBORHOOD_PENDING_STORE).length,pending=deletions+restores+areaDeletes+snapshotDeletes+snapshotBuilds,cloudText=String($('#cloudText')?.textContent||'').trim();element.textContent=pending?`${pending} cloud change${pending===1?'':'s'} queued`:cloudText||'No cloud changes queued';}
  function driveAppearanceStoredRaw(){
    if(durableDriveAppearanceRaw!=null)return durableDriveAppearanceRaw;
    try{return localStorage.getItem(DRIVE_APPEARANCE_STORE);}catch{return null;}
  }
  function readDriveAppearance(raw=driveAppearanceStoredRaw()){
    if(practice&&!raw)return window.RouteHeatCustomize.preset('command');
    return window.RouteHeatCustomize.normalize(raw);
  }
  function setDriveAppearance(next,announce=true){
    const normalized=readDriveAppearance(next),raw=JSON.stringify(normalized),previousPreparedMode=preparedStopMode();
    const permitsManualArm=appearance=>appearance.countPackages||['corners','above','below'].includes(appearance.multiLayout);
    const clearManualArm=route&&autoMode==='off'&&permitsManualArm(driveAppearance)&&!permitsManualArm(normalized)&&route.autoServiceSession;
    driveAppearance=normalized;driveAppearanceRevision++;reconcilePreparedStopMode(previousPreparedMode);
    if(clearManualArm&&ensureRouteWriter())clearAutoMultiSession({save:true,reason:'package-counting-disabled'});
    try{localStorage.setItem(DRIVE_APPEARANCE_STORE,raw);durableDriveAppearanceRaw=null;}
    catch{durableDriveAppearanceRaw=raw;}
    queueDurableCommit('drive-appearance',{[DRIVE_APPEARANCE_STORE]:raw},true);
    applyDriveAppearance();if(typeof renderAutoMultiArm==='function')renderAutoMultiArm();syncDriveAppearanceControls();
    if(announce)toast('Drive appearance updated');
    return normalized;
  }
  function hydrateDriveAppearance(result,startedRevision=driveAppearanceRevision){
    if(startedRevision!==driveAppearanceRevision){
      // A choice made while storage opened takes precedence over its earlier snapshot.
      const raw=JSON.stringify(driveAppearance);
      try{localStorage.setItem(DRIVE_APPEARANCE_STORE,raw);durableDriveAppearanceRaw=null;}catch{durableDriveAppearanceRaw=raw;}
      queueDurableCommit('drive-appearance-after-hydration',{[DRIVE_APPEARANCE_STORE]:raw},true);
      return;
    }
    const failed=(result?.failures||[]).some(item=>item?.key===DRIVE_APPEARANCE_STORE),raw=result?.snapshot?.values?.[DRIVE_APPEARANCE_STORE];
    durableDriveAppearanceRaw=failed&&raw!=null?JSON.stringify(readDriveAppearance(raw)):null;
    driveAppearance=readDriveAppearance();
  }
  function driveAppearanceImportRaw(settings){
    const current=driveAppearanceStoredRaw();
    if(current!=null)return JSON.stringify(readDriveAppearance(current));
    return settings?.driveAppearance==null?null:JSON.stringify(readDriveAppearance(settings.driveAppearance));
  }
  function handleDriveAppearanceStorage(event){
    if(event.key!==DRIVE_APPEARANCE_STORE&&event.key!==null)return;
    if(event.storageArea&&event.storageArea!==localStorage)return;
    let raw=null;try{raw=localStorage.getItem(DRIVE_APPEARANCE_STORE);}catch{raw=event.key===DRIVE_APPEARANCE_STORE?event.newValue:null;}
    driveAppearanceRevision++;durableDriveAppearanceRaw=null;
    if(Object.prototype.hasOwnProperty.call(durablePendingOverrides,DRIVE_APPEARANCE_STORE))durablePendingOverrides[DRIVE_APPEARANCE_STORE]=raw;
    const previousPreparedMode=preparedStopMode();driveAppearance=readDriveAppearance(raw);reconcilePreparedStopMode(previousPreparedMode,{passive:true});
    applyDriveAppearance();syncDriveAppearanceControls();
  }
  function retryDurableSave(){if(route&&!routeFinishing){if(!ensureRouteWriter())return;saveActiveRoute(true,true,'manual-save-retry');return;}if(!durableStorageInit)durableStorageInit=initDurableStorage();queueDurableCommit('manual-save-retry',latestActiveRaw?{[ACTIVE_ROUTE_STORE]:latestActiveRaw}:null,true,true);toast('Retrying the latest device checkpoint');}
  function setDurableStorageStatus(detail={}){
    durableStorageStatus={...durableStorageStatus,...detail,at:detail.at||Date.now()};renderDurableStorageStatus();
    shiftGlance?.status();
    window.dispatchEvent(new CustomEvent('routeheat:storage-status',{detail:{...durableStorageStatus,protection:durableStorageStatus.backend==='indexedDB'?'device-journal':'local-only',cloudProtected:false}}));
  }
  let durablePendingOverrides={},durablePendingReasons=[],durablePendingActiveCheckpoint=false;
  function fullJournalOwner(){const lease=readRouteWriter();return !readOnlyUntilReload&&!writerBlocked&&(!lease||lease.tabId===TAB_ID&&lease.token===writerToken)&&(!route||ownsRouteForWrite());}
  function protectedDurableOverrides(overrides={}){
    const next={...overrides};
    if(durableDriveAppearanceRaw!=null&&!Object.prototype.hasOwnProperty.call(next,DRIVE_APPEARANCE_STORE))next[DRIVE_APPEARANCE_STORE]=durableDriveAppearanceRaw;
    if(durableHistoryRaw!=null&&!Object.prototype.hasOwnProperty.call(next,STORE))next[STORE]=durableHistoryRaw;
    if(latestActiveRaw!=null&&!Object.prototype.hasOwnProperty.call(next,ACTIVE_ROUTE_STORE))next[ACTIVE_ROUTE_STORE]=latestActiveRaw;
    return next;
  }
  function takeDurablePending(reason,overrides=null,activeCheckpoint=false){
    if(overrides)Object.assign(durablePendingOverrides,overrides);durablePendingReasons.push(String(reason));durablePendingActiveCheckpoint=durablePendingActiveCheckpoint||activeCheckpoint;
    const nextOverrides=protectedDurableOverrides(durablePendingOverrides),reasons=durablePendingReasons.splice(0),checkpoint=durablePendingActiveCheckpoint;durablePendingOverrides={};durablePendingActiveCheckpoint=false;
    return{nextOverrides,reasons,checkpoint};
  }
  function queueDurableCommit(reason='app-checkpoint',overrides=null,immediate=false,activeCheckpoint=false){
    if(practice)return;
    if(overrides)Object.assign(durablePendingOverrides,overrides);durablePendingReasons.push(String(reason));durablePendingActiveCheckpoint=durablePendingActiveCheckpoint||activeCheckpoint;clearTimeout(durableCommitTimer);
    const run=()=>{durableCommitTimer=null;if(!durableStorage||!durableStorageReady||historyMutationInProgress){durableCommitTimer=setTimeout(run,250);return;}const pending=takeDurablePending(reason);if(!fullJournalOwner()||pendingRecoveryRoute)return;durableStorage.commit(pending.nextOverrides,{isCurrent:fullJournalOwner,reason:[...new Set(pending.reasons)].slice(-3).join('+')||reason,logicalClock:durableLogicalClock(durableStorage.capture(pending.nextOverrides)),activeCheckpoint:pending.checkpoint}).catch(()=>{});};
    if(immediate)run();else durableCommitTimer=setTimeout(run,450);
  }
  async function flushDurableCommit(reason='critical-checkpoint',overrides=null,activeCheckpoint=false){
    clearTimeout(durableCommitTimer);durableCommitTimer=null;if(!durableStorageInit)durableStorageInit=initDurableStorage();await durableStorageInit;
    const pending=takeDurablePending(reason,overrides,activeCheckpoint);
    if(!fullJournalOwner())return {committed:false,reason:'writer-changed'};
    return durableStorage.commit(pending.nextOverrides,{isCurrent:fullJournalOwner,reason:[...new Set(pending.reasons)].slice(-3).join('+')||reason,logicalClock:durableLogicalClock(durableStorage.capture(pending.nextOverrides)),activeCheckpoint:pending.checkpoint});
  }
  async function initDurableStorage(){
    if(practice){
      durableStorage=practice.journal(DURABLE_STORAGE_KEYS);
      durableStorageReady=true;
      setDurableStorageStatus({state:'practice',backend:'memory',message:'Practice only · not saved'});
      return {backend:'memory',source:'practice'};
    }
    const appearanceRevision=driveAppearanceRevision;
    try{
      const module=await import('./routeheat-storage.js?v=12.0.2-r1');
      durableStorage=module.createRouteHeatStorage({keys:DURABLE_STORAGE_KEYS,arrayKeys:DURABLE_ARRAY_KEYS,objectKeys:DURABLE_OBJECT_KEYS,journalLimit:40,activeKey:ACTIVE_ROUTE_STORE,historyKey:STORE,activeCheckpointLimit:8,getLogicalClock:durableLogicalClock,onStatus:setDurableStorageStatus});
      const result=await durableStorage.init();durableStorageReady=true;hydrateDriveAppearance(result,appearanceRevision);
      const historyFailure=(result.failures||[]).some(item=>item?.key===STORE),activeFailure=(result.failures||[]).some(item=>item?.key===ACTIVE_ROUTE_STORE),journalHistoryRaw=result.snapshot?.values?.[STORE],journalActiveRaw=result.snapshot?.values?.[ACTIVE_ROUTE_STORE];
      // init() only returns a snapshot after the journal validates its entire
      // schema. Don't expand a second lifetime of GPS points to check it again.
      if(historyFailure&&typeof journalHistoryRaw==='string'&&journalHistoryRaw){
        durableHistoryRaw=journalHistoryRaw;
        setDurableStorageStatus({state:'saved',backend:durableStorage.backend,message:'Full history loaded from the device journal · compact local mirror active'});
      }
      const activeSnapshot=await durableStorage.activeSnapshot?.();const currentActiveRaw=activeSnapshot?.values?.[ACTIVE_ROUTE_STORE];
      if(typeof currentActiveRaw==='string'&&parseStoredJson(currentActiveRaw,null))durableActiveRaw=currentActiveRaw;
      else if(activeFailure&&typeof journalActiveRaw==='string'&&parseStoredJson(journalActiveRaw,null))durableActiveRaw=journalActiveRaw;
      latestActiveRaw=durableActiveRaw??localStorage.getItem(ACTIVE_ROUTE_STORE);
      if(navigator.storage?.persist)navigator.storage.persist().then(granted=>{if(!granted&&durableStorageStatus.state==='saved')setDurableStorageStatus({state:'saved',backend:durableStorage.backend,message:'Device checkpoints active · keep a RouteHeat backup for uninstall or cleared browser data'});}).catch(()=>{});
      if(result.recovered||durableHistoryRaw!=null){
        renderHistory();
        if($('#settingsModal')?.classList.contains('open'))updateRecentlyDeletedSummary();
        scheduleHeatMapRender();
      }
      // This promise lives as long as the page. Don't pin the launch archive
      // or a stale trail via the resolved promise after later saves or imports.
      const {snapshot,...ready}=result;return ready;
    }catch(error){durableStorage={backend:'localStorage',capture:overrides=>Object.fromEntries(DURABLE_STORAGE_KEYS.map(key=>[key,overrides&&Object.prototype.hasOwnProperty.call(overrides,key)?overrides[key]:localStorage.getItem(key)])),commit:async()=>({backend:'localStorage',committed:false}),commitActive:async()=>({backend:'localStorage',committed:false}),stats:async()=>({backend:'localStorage',logicalBytes:0})};durableStorageReady=true;latestActiveRaw=localStorage.getItem(ACTIVE_ROUTE_STORE);setDurableStorageStatus({state:'degraded',backend:'localStorage',error,message:'Device journal unavailable · local save still active'});return{backend:'localStorage',source:'fallback',error};}
  }
  const deletionLedger = () => {
    try { const saved=JSON.parse(localStorage.getItem(DELETED_ROUTES_STORE));return Array.isArray(saved)?saved:[]; }
    catch { return []; }
  };
  function rememberLocalDeletion(saved) {
    if (!saved) return;
    const signature=localDeletionSignature(saved),receipts=storedArray(CLOUD_RESTORES_STORE),matchingReceipts=receipts.filter(item=>localDeletionMatch(recoveryEntrySignature(item),signature)),deleteTime=Math.max(Date.now(),...matchingReceipts.map(item=>recoveryRestoreTime(item)+1)),deletedAt=new Date(deleteTime).toISOString(),ledger=deletionLedger().filter(item=>!localDeletionMatch(item.signature||localDeletionSignature(item.routeData),signature));
    ledger.push({deletedAt,signature,routeData:saved});
    localStorage.setItem(DELETED_ROUTES_STORE,JSON.stringify(ledger.slice(-500)));
    const remainingReceipts=receipts.filter(item=>{
      const matches=localDeletionMatch(recoveryEntrySignature(item),signature),restoreTime=recoveryRestoreTime(item);
      return !matches||restoreTime>deleteTime;
    });
    if(remainingReceipts.length!==receipts.length)localStorage.setItem(CLOUD_RESTORES_STORE,JSON.stringify(remainingReceipts));
    queueDurableCommit('route-deletion-ledger',null,true);
  }
  const storedArray = key => {
    try { const value=JSON.parse(localStorage.getItem(key));return Array.isArray(value)?value:[]; }
    catch { return []; }
  };
  const cloneRouteData = value => JSON.parse(JSON.stringify(value));
  const recoveryEntryRoute = item => item?.routeData||item?.route_data||item?.route||item?.data||(Array.isArray(item?.stops)?item:null);
  const recoveryEntrySignature = item => {
    const data=recoveryEntryRoute(item), derived=localDeletionSignature(data), supplied=item?.signature||{};
    return {
      id:derived.id||String(item?.routeId??item?.route_id??supplied.id??''),
      startedAt:derived.startedAt||deletionTimeKey(supplied.startedAt),
      stopCount:Number(derived.stopCount)||Number(supplied.stopCount)||0,
      firstStop:derived.firstStop||deletionTimeKey(supplied.firstStop),
      lastStop:derived.lastStop||deletionTimeKey(supplied.lastStop)
    };
  };
  const recoverySignaturesMatch = (first,second) => {
    if(!first||!second)return false;
    if(first.id&&second.id&&first.id===second.id)return true;
    if(first.startedAt&&second.startedAt&&first.startedAt===second.startedAt){
      if(first.stopCount&&second.stopCount&&first.stopCount!==second.stopCount)return false;
      if(first.firstStop&&second.firstStop&&first.firstStop!==second.firstStop)return false;
      if(first.lastStop&&second.lastStop&&first.lastStop!==second.lastStop)return false;
      return true;
    }
    if(first.id&&second.id)return false;
    return first.stopCount>0&&first.stopCount===second.stopCount&&first.firstStop&&first.lastStop
      &&first.firstStop===second.firstStop&&first.lastStop===second.lastStop;
  };
  const deletedAtMs = value => {const parsed=typeof value==='number'?value:Date.parse(value);return Number.isFinite(parsed)?parsed:0;};
  const recoveryDeletionTime = item => deletedAtMs(item?.deletedAt??item?.deleted_at);
  const recoveryDeletionIntentTime = item => deletedAtMs(item?.deletionIntentAt??recoveryEntryRoute(item)?.deletionIntentAt);
  const recoveryRestoreTime = item => deletedAtMs(item?.restoredAt??recoveryEntryRoute(item)?.restoredAt);
  const isFinishedRecoveryRoute = saved => !!(saved&&typeof saved==='object'&&saved.id!=null
    &&Number.isFinite(Number(saved.startedAt))&&Number.isFinite(Number(saved.endedAt))
    &&Number(saved.endedAt)>=Number(saved.startedAt)&&Array.isArray(saved.stops));
  function preferRecoveryRoute(next,current){
    if(!current)return true;
    const nextScore=[Number(next.revision)||0,deletedAtMs(next.updatedAt),next.stops?.length||0,next.track?.length||0];
    const currentScore=[Number(current.revision)||0,deletedAtMs(current.updatedAt),current.stops?.length||0,current.track?.length||0];
    for(let index=0;index<nextScore.length;index++){if(nextScore[index]!==currentScore[index])return nextScore[index]>currentScore[index];}
    return false;
  }
  const recoveryLogicalMatch = (first,second) => recoverySignaturesMatch(first,second)||localDeletionMatch(first,second);
  const routeSupersedesDeletion = (saved,item) => {
    const restoreTime=deletedAtMs(saved?.restoredAt),intentTime=recoveryDeletionIntentTime(item);
    return restoreTime>0&&(!intentTime||restoreTime>intentTime)&&recoveryLogicalMatch(localDeletionSignature(saved),recoveryEntrySignature(item));
  };
  function routeFromRestoreReceipt(item){
    const data=recoveryEntryRoute(item),restoreTime=recoveryRestoreTime(item);
    if(!restoreTime||!isFinishedRecoveryRoute(data))return null;
    const restored=normalizeRouteData(cloneRouteData(data));
    delete restored.deletionIntentAt;
    restored.restoredAt=Math.max(restoreTime,deletedAtMs(restored.restoredAt));
    restored.updatedAt=Math.max(restored.restoredAt,deletedAtMs(restored.updatedAt));
    restored.schemaVersion=Math.max(4,Number(restored.schemaVersion)||0);
    return restored;
  }
  function hydratePendingRestores(saved,ledger,queue){
    const hydrated=saved.slice(),deletions=[...ledger,...queue];
    storedArray(CLOUD_RESTORES_STORE).forEach(item=>{
      const restored=routeFromRestoreReceipt(item);if(!restored)return;
      const signature=localDeletionSignature(restored),latestIntentionalDeletion=Math.max(0,...deletions.filter(entry=>recoveryLogicalMatch(recoveryEntrySignature(entry),signature)).map(recoveryDeletionIntentTime));
      if(Number(restored.restoredAt)<=latestIntentionalDeletion)return;
      const index=hydrated.findIndex(existing=>recoveryLogicalMatch(localDeletionSignature(existing),signature));
      if(index<0)hydrated.push(restored);else if(preferRecoveryRoute(restored,hydrated[index]))hydrated[index]=restored;
    });
    return hydrated;
  }
  function pruneSupersededLocalDeletions(saved,ledger,queue){
    const restored=saved.filter(item=>deletedAtMs(item?.restoredAt)>0),isSuperseded=item=>restored.some(route=>routeSupersedesDeletion(route,item));
    const nextLedger=ledger.filter(item=>!isSuperseded(item)),nextQueue=queue.filter(item=>!isSuperseded(item));
    try{
      if(nextLedger.length!==ledger.length)localStorage.setItem(DELETED_ROUTES_STORE,JSON.stringify(nextLedger));
      if(nextQueue.length!==queue.length)localStorage.setItem(CLOUD_DELETIONS_STORE,JSON.stringify(nextQueue));
    }catch{}if(nextLedger.length!==ledger.length||nextQueue.length!==queue.length)queueDurableCommit('prune-superseded-deletions');
    return{ledger:nextLedger,queue:nextQueue};
  }
  function collectRecentlyDeleted(){
    const groups=[];
    const add=(item,source)=>{
      const routeData=recoveryEntryRoute(item);
      if(!isFinishedRecoveryRoute(routeData))return;
      const signature=recoveryEntrySignature(item),existing=groups.find(candidate=>recoveryLogicalMatch(candidate.signature,signature));
      const deletedAt=item?.deletedAt??item?.deleted_at??null;
      if(existing){
        existing.sources.add(source);
        if(deletedAtMs(deletedAt)>deletedAtMs(existing.deletedAt))existing.deletedAt=deletedAt;
        if(preferRecoveryRoute(routeData,existing.routeData))existing.routeData=routeData;
        return;
      }
      groups.push({signature,routeData,deletedAt,sources:new Set([source])});
    };
    deletionLedger().forEach(item=>add(item,'local'));
    storedArray(CLOUD_DELETIONS_STORE).forEach(item=>add(item,'pending'));
    cloudDeletedRoutes.forEach(item=>add(item,'cloud'));
    const storedRoutes=storedArray(STORE),blocked=deletionLedger().map(item=>item.signature||localDeletionSignature(item.routeData));
    const visibleStoredRoutes=storedRoutes.filter(saved=>!blocked.some(signature=>localDeletionMatch(localDeletionSignature(saved),signature)));
    const mergedRouteIds=new Set(visibleStoredRoutes.flatMap(saved=>(saved?.corrections||[]).filter(correction=>correction?.type==='merge-rescue-route'&&correction.mergedRouteId!=null).map(correction=>String(correction.mergedRouteId))));
    const restoredCopies=[...storedRoutes.filter(saved=>Number(saved?.restoredAt)>0),...storedArray(CLOUD_RESTORES_STORE).map(routeFromRestoreReceipt).filter(Boolean)];
    return groups.filter(candidate=>!mergedRouteIds.has(candidate.signature.id)&&!restoredCopies.some(saved=>{
      if(!recoveryLogicalMatch(localDeletionSignature(saved),candidate.signature))return false;
      return routeSupersedesDeletion(saved,candidate);
    })).sort((first,second)=>deletedAtMs(second.deletedAt)-deletedAtMs(first.deletedAt)||Number(second.routeData.startedAt)-Number(first.routeData.startedAt));
  }
  function recoveryStatus(candidate){
    if(candidate.sources.has('pending'))return{kind:'pending',label:'Cloud deletion pending',copy:'A complete device copy is ready. Restoring cancels the queued cloud deletion on this device.'};
    if(candidate.sources.has('cloud')&&candidate.sources.has('local'))return{kind:'cloud',label:'Device + cloud copy',copy:'A complete recovery copy is available both here and in your private cloud history.'};
    if(candidate.sources.has('cloud'))return{kind:'cloud',label:'Cloud recovery copy',copy:'This finished route is available from your private cloud history.'};
    return{kind:'local',label:'Device recovery copy',copy:'A complete copy is saved on this device and can be returned to History now.'};
  }
  function deletedTimeLabel(value){
    const time=deletedAtMs(value);
    return time?new Intl.DateTimeFormat([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(time):'Time unavailable';
  }
  function updateRecentlyDeletedSummary(){
    if(!$('#settingsModal')?.classList.contains('open'))return;
    const summary=$('#settingsRecentlyDeletedSummary');if(!summary)return;
    const count=collectRecentlyDeleted().length;
    summary.textContent=count?`${count} recoverable route${count===1?'':'s'} available`:'Check device and cloud recovery copies';
  }
  function renderRecentlyDeletedCloudStatus(){
    const status=$('#recentlyDeletedCloudStatus');if(!status)return;
    const state=recentlyDeletedCloudState.status||'idle',count=cloudDeletedRoutes.filter(item=>isFinishedRecoveryRoute(recoveryEntryRoute(item))).length;
    const defaults={idle:'Device recovery copies are ready.',checking:'Checking private cloud recovery...',ready:count?`${count} cloud recovery cop${count===1?'y':'ies'} included.`:'Cloud checked - no additional recovery copies.',
      'signed-out':'Sign in to check cloud recovery. Device copies remain available.',offline:'Cloud unavailable right now. Device copies remain available.',error:'Cloud recovery could not be checked. Device copies remain available.'};
    status.className=`recently-deleted-cloud-status status-${state}`;
    status.textContent=recentlyDeletedCloudState.message||defaults[state]||defaults.idle;
  }
  function renderRecentlyDeleted(){
    recentlyDeletedCandidates=collectRecentlyDeleted();
    const list=$('#recentlyDeletedList'),empty=$('#recentlyDeletedEmpty');if(!list||!empty)return;
    list.innerHTML=recentlyDeletedCandidates.map((candidate,index)=>{
      const saved=candidate.routeData,status=recoveryStatus(candidate),locations=(saved.stops||[]).reduce((total,stop)=>total+Math.max(1,Math.round(Number(stop?.locationCount)||1)),0);
      return `<article class="recently-deleted-card"><div class="recently-deleted-card-top"><div><p class="recently-deleted-date">${dateLabel(Number(saved.startedAt))}</p><h3>${saved.stops.length} stops · ${locations} locations</h3><span class="recently-deleted-time">${timeLabel(Number(saved.startedAt))} - ${timeLabel(Number(saved.endedAt))}</span></div><span class="recently-deleted-status status-${status.kind}">${status.label}</span></div><div class="recently-deleted-metrics"><div><span>STOPS / LOC.</span><b>${saved.stops.length} / ${locations}</b></div><div><span>DELETED</span><b>${deletedTimeLabel(candidate.deletedAt)}</b></div></div><p class="recently-deleted-status-copy">${status.copy}</p><button class="recently-deleted-restore" data-restore-index="${index}" type="button">Restore</button></article>`;
    }).join('');
    empty.hidden=recentlyDeletedCandidates.length>0;
    renderRecentlyDeletedCloudStatus();updateRecentlyDeletedSummary();
  }
  function openRecentlyDeleted(){
    closeSettings();cloudDeletedRoutes=[];recentlyDeletedCloudState={status:'checking',message:''};renderRecentlyDeleted();
    const modal=$('#recentlyDeletedModal');modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.classList.add('modal-scroll-locked');
    setTimeout(()=>$('#closeRecentlyDeleted').focus(),0);
    window.dispatchEvent(new CustomEvent('routeheat:request-deleted-routes'));
    clearTimeout(recentlyDeletedRequestTimer);recentlyDeletedRequestTimer=setTimeout(()=>{if(recentlyDeletedCloudState.status==='checking'){recentlyDeletedCloudState={status:'offline',message:'Cloud did not respond. Device copies remain available.'};renderRecentlyDeletedCloudStatus();}},3000);
  }
  function closeRestoreRoute(restoreFocus=true){
    const modal=$('#restoreRouteModal');modal.classList.remove('open');modal.setAttribute('aria-hidden','true');
    pendingRestoreCandidate=null;
    if(restoreFocus&&$('#recentlyDeletedModal').classList.contains('open'))setTimeout(()=>$('#closeRecentlyDeleted').focus(),0);
  }
  function closeRecentlyDeleted(){
    clearTimeout(recentlyDeletedRequestTimer);closeRestoreRoute(false);pendingRestoreCandidate=null;
    const modal=$('#recentlyDeletedModal');modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.classList.remove('modal-scroll-locked');
    setTimeout(()=>$('#settingsBtn').focus(),0);
  }
  function openRestoreRoute(index){
    const candidate=recentlyDeletedCandidates[Number(index)];if(!candidate)return;
    pendingRestoreCandidate=candidate;
    const saved=candidate.routeData,locations=(saved.stops||[]).reduce((total,stop)=>total+Math.max(1,Math.round(Number(stop?.locationCount)||1)),0);
    $('#restoreRouteSummary').innerHTML=`<b>${dateLabel(Number(saved.startedAt))}</b><span>${timeLabel(Number(saved.startedAt))} - ${timeLabel(Number(saved.endedAt))}</span><small>${saved.stops.length} stops · ${locations} locations</small>`;
    const modal=$('#restoreRouteModal');modal.classList.add('open');modal.setAttribute('aria-hidden','false');setTimeout(()=>$('#cancelRestoreRoute').focus(),0);
  }
  function restoreStorageSnapshot(snapshot){
    Object.entries(snapshot).forEach(([key,value])=>{try{if(value==null)localStorage.removeItem(key);else localStorage.setItem(key,value);}catch{}});
  }
  function persistRecoveredRoute(candidate){
    if(!candidate?.routeData)throw new Error('Recovery route is unavailable');
    const target=candidate.signature||localDeletionSignature(candidate.routeData),snapshot={[STORE]:localStorage.getItem(STORE),[DELETED_ROUTES_STORE]:localStorage.getItem(DELETED_ROUTES_STORE),[CLOUD_DELETIONS_STORE]:localStorage.getItem(CLOUD_DELETIONS_STORE),[CLOUD_RESTORES_STORE]:localStorage.getItem(CLOUD_RESTORES_STORE)};
    try{
      const ledger=deletionLedger(),queue=storedArray(CLOUD_DELETIONS_STORE),receipts=storedArray(CLOUD_RESTORES_STORE),rawRoutes=storedArray(STORE);
      const matchesTarget=signature=>recoveryLogicalMatch(signature,target),matchingReceipts=receipts.filter(item=>matchesTarget(recoveryEntrySignature(item))),matchingStored=rawRoutes.filter(saved=>matchesTarget(localDeletionSignature(saved)));
      const sourceRoutes=[candidate.routeData,...matchingReceipts.map(recoveryEntryRoute),...matchingStored].filter(Boolean);let source=sourceRoutes[0];
      sourceRoutes.slice(1).forEach(saved=>{if(preferRecoveryRoute(saved,source))source=saved;});
      const restored=normalizeRouteData(cloneRouteData(source)),latestDeletion=Math.max(deletedAtMs(candidate.deletedAt),...ledger.filter(item=>matchesTarget(recoveryEntrySignature(item))).map(recoveryDeletionTime),...queue.filter(item=>matchesTarget(recoveryEntrySignature(item))).map(recoveryDeletionTime)),latestRestore=Math.max(0,...matchingReceipts.map(recoveryRestoreTime),...matchingStored.map(saved=>deletedAtMs(saved.restoredAt)));
      const now=Math.max(Date.now(),latestDeletion+1,latestRestore+1),maxRevision=Math.max(0,...sourceRoutes.map(saved=>Math.round(Number(saved?.revision)||0)),Math.round(Number(restored.revision)||0)),maxSchema=Math.max(4,...sourceRoutes.map(saved=>Number(saved?.schemaVersion)||0));
      delete restored.deletionIntentAt;
      restored.restoredAt=now;restored.updatedAt=now;restored.schemaVersion=maxSchema;restored.revision=maxRevision+1;
      const restoredSignature=localDeletionSignature(restored),matchesRestored=signature=>matchesTarget(signature)||recoveryLogicalMatch(signature,restoredSignature);
      const nextLedger=ledger.filter(item=>!matchesRestored(recoveryEntrySignature(item))),nextQueue=queue.filter(item=>!matchesRestored(recoveryEntrySignature(item))),nextReceipts=receipts.filter(item=>!matchesRestored(recoveryEntrySignature(item)));
      nextReceipts.push({routeId:String(restored.id),restoredAt:now,routeData:restored});
      let replaced=false;
      const nextRoutes=rawRoutes.flatMap(saved=>{if(!matchesRestored(localDeletionSignature(saved)))return[saved];if(replaced)return[];replaced=true;return[restored];});
      if(!replaced)nextRoutes.unshift(restored);
      nextRoutes.sort((first,second)=>Number(second.startedAt)-Number(first.startedAt)||Number(second.endedAt)-Number(first.endedAt)||String(first.id).localeCompare(String(second.id)));
      localStorage.setItem(STORE,JSON.stringify(nextRoutes));
      localStorage.setItem(CLOUD_RESTORES_STORE,JSON.stringify(nextReceipts.slice(-500)));
      localStorage.setItem(CLOUD_DELETIONS_STORE,JSON.stringify(nextQueue));
      localStorage.setItem(DELETED_ROUTES_STORE,JSON.stringify(nextLedger));
      queueDurableCommit('route-restored',null,true);
      return{restored,target:restoredSignature};
    }catch(error){
      restoreStorageSnapshot(snapshot);throw error;
    }
  }
  function confirmRestoreRoute(){
    const candidate=pendingRestoreCandidate;if(!candidate)return;
    let result;
    try{result=persistRecoveredRoute(candidate);}catch(error){toast('Could not restore route - no route data was changed');return;}
    const {restored,target}=result;
    cloudDeletedRoutes=cloudDeletedRoutes.filter(item=>!recoveryLogicalMatch(recoveryEntrySignature(item),target));
    pendingRestoreCandidate=null;closeRestoreRoute(false);renderRecentlyDeleted();renderHistory();if($('#heatView').classList.contains('active'))renderHeatMap();
    window.dispatchEvent(new CustomEvent('routeheat:route-restored',{detail:{route:restored}}));
    const cloudAware=candidate.sources.has('cloud')||candidate.sources.has('pending')||recentlyDeletedCloudState.status==='ready';
    toast(cloudAware?'Route restored · cloud sync pending':'Route restored on this device · cloud sync when available');
  }
  function routes() {
    let saved;
    try { saved=JSON.parse(durableHistoryRaw??localStorage.getItem(STORE)) || []; } catch { saved=[]; }
    if (!Array.isArray(saved)) saved=[];
    let ledger=deletionLedger(),queue=storedArray(CLOUD_DELETIONS_STORE);
    const reopenedCheckpointId=route?.reopenedForRescue&&route.id!=null?String(route.id):null;
    const withoutReopenedCheckpoint=items=>reopenedCheckpointId?items.filter(item=>String(item.id)!==reopenedCheckpointId):items;
    saved=saved.map(normalizeRouteData).filter(Boolean);
    // Route-pattern labels are derived for display. Reading History must not
    // serialize and write every GPS point merely to persist a computed label.
    // Real restore receipts and intentional changes still get a checkpoint.
    const beforeHydration=saved;
    saved=hydratePendingRestores(saved,ledger,queue);assignRouteFamilies(saved);
    if(saved.length!==beforeHydration.length||saved.some((item,i)=>item!==beforeHydration[i])){
      const hydratedRaw=JSON.stringify(saved);if(durableHistoryRaw!=null)durableHistoryRaw=hydratedRaw;
      try{localStorage.setItem(STORE,hydratedRaw);}catch{}
      queueDurableCommit('restore-hydration',{[STORE]:hydratedRaw});
    }
    ({ledger,queue}=pruneSupersededLocalDeletions(saved,ledger,queue));
    const blocked=[...ledger,...queue].map(recoveryEntrySignature);
    if (!blocked.length) return withoutReopenedCheckpoint(saved);
    const visible=saved.filter(item=>!blocked.some(signature=>recoveryLogicalMatch(localDeletionSignature(item),signature)));
    if (visible.length !== saved.length){
      const visibleRaw=JSON.stringify(visible);if(durableHistoryRaw!=null)durableHistoryRaw=visibleRaw;
      try{localStorage.setItem(STORE,visibleRaw);}catch{}
      queueDurableCommit('deletion-filter',{[STORE]:visibleRaw});
    }
    return withoutReopenedCheckpoint(visible);
  }
  function stripLocalMirrorTrail(saved){
    if(!saved?.track?.length)return false;
    const distance=trackDistance(saved);if(distance>0)saved.recordedDistanceMeters=Math.max(Number(saved.recordedDistanceMeters)||0,distance);
    saved.track=[];saved.trackBreakTimes=[];saved.localMirrorTrackOmitted=true;
    (saved.stops||[]).forEach(stop=>{stop.trackIndex=0;});
    return true;
  }
  function stripLocalMirrorNeighborhoodDetail(saved){
    const snapshot=saved?.neighborhoodSnapshot;
    if(!snapshot||(!(snapshot.areas?.length)&&!(snapshot.phases?.length)))return false;
    snapshot.areas=[];snapshot.phases=[];saved.localMirrorNeighborhoodDetailOmitted=true;
    return true;
  }
  function stripLocalMirrorConnectionSamples(saved){
    if(!saved?.connectionSamples?.length)return false;
    saved.connectionSamples=[];saved.localMirrorConnectionSamplesOmitted=true;
    return true;
  }
  function writeLocalRouteHistory(normalized,raw=JSON.stringify(normalized),allowCompact=false){
    // Never remove data from the only copy. Compact only a secondary mirror
    // after the complete journal transaction has succeeded. At most 3 writes,
    // regardless of how many shifts or GPS points are in the archive.
    let trimmedRoutes=0,trimmedSnapshots=0,trimmedConnections=0;
    const attempt=value=>{
      try{
        localStorage.setItem(STORE,value);
        if(localStorage.getItem(STORE)!==value)throw new Error('History write not confirmed');
        return {saved:true,raw:value,trimmedRoutes,trimmedSnapshots,trimmedConnections};
      }catch(error){return {saved:false,error,raw:value,trimmedRoutes,trimmedSnapshots,trimmedConnections};}
    };
    let result=attempt(raw);
    if(result.saved||!allowCompact)return result;
    const mirror=normalized.map(saved=>{
      const copy={...saved};
      if(saved.neighborhoodSnapshot)copy.neighborhoodSnapshot={...saved.neighborhoodSnapshot};
      if(stripLocalMirrorNeighborhoodDetail(copy))trimmedSnapshots++;
      if(stripLocalMirrorConnectionSamples(copy))trimmedConnections++;
      return copy;
    });
    if(trimmedSnapshots||trimmedConnections){
      result=attempt(JSON.stringify(mirror));
      if(result.saved)return result;
    }
    // Keep the newest route intact; historic trails remain in verified IDB.
    for(let i=1;i<mirror.length;i++){
      const copy=mirror[i];
      if(!copy.track?.length)continue;
      copy.stops=(copy.stops||[]).map(stop=>({...stop}));
      if(stripLocalMirrorTrail(copy))trimmedRoutes++;
    }
    return trimmedRoutes?attempt(JSON.stringify(mirror)):result;
  }
  function replaceActiveDraftWithFinishedHistory(normalized,fallbackActiveRaw=null){
    let previousRoutesRaw=null,previousActiveRaw=fallbackActiveRaw,activeReleased=false;
    try{
      previousRoutesRaw=localStorage.getItem(STORE);
      previousActiveRaw=localStorage.getItem(ACTIVE_ROUTE_STORE)??fallbackActiveRaw;
      localStorage.removeItem(ACTIVE_ROUTE_STORE);
      activeReleased=true;
      const result=writeLocalRouteHistory(normalized);
      if(!result.saved)throw result.error;
      return{...result,previousRoutesRaw,previousActiveRaw};
    }catch(error){
      if(activeReleased){
        try{if(previousRoutesRaw==null)localStorage.removeItem(STORE);else localStorage.setItem(STORE,previousRoutesRaw);}catch{}
        try{if(previousActiveRaw==null)localStorage.removeItem(ACTIVE_ROUTE_STORE);else localStorage.setItem(ACTIVE_ROUTE_STORE,previousActiveRaw);}catch{}
      }
      return{saved:false,error,previousRoutesRaw,previousActiveRaw};
    }
  }
  // User edits can hit the small mirror limit, too. Don't announce the edit or
  // fire its cloud event until one complete copy has actually been confirmed.
  const saveRoutes=async data=>{
    if(historyMutationInProgress||routeFinishing||pendingRecoveryRoute||!fullJournalOwner())return false;
    const normalized=data.map(normalizeRouteData).filter(Boolean);
    assignRouteFamilies(normalized);
    const raw=JSON.stringify(normalized);
    if(writeLocalRouteHistory(normalized,raw).saved){
      durableHistoryRaw=null;
      queueDurableCommit('finished-routes',{[STORE]:raw},true);
      return true;
    }
    const before=durableHistoryRaw,mirror=localStorage.getItem(STORE);
    historyMutationInProgress=true;
    try{
      const result=await flushDurableCommit('finished-routes-idb-only',{[STORE]:raw},false);
      if(result?.committed!==true||durableHistoryRaw!==before||localStorage.getItem(STORE)!==mirror)return false;
      durableHistoryRaw=raw;
      return true;
    }catch{return false;}
    finally{historyMutationInProgress=false;window.dispatchEvent(new CustomEvent('routeheat:history-mutation-ended'));}
  };
  const formatDuration = ms => { const t=Math.max(0,Math.floor(ms/1000)), h=String(Math.floor(t/3600)).padStart(2,'0'), m=String(Math.floor(t%3600/60)).padStart(2,'0'), s=String(t%60).padStart(2,'0'); return `${h}:${m}:${s}`; };
  const formatInterval = ms => Number.isFinite(ms)&&ms>0?(ms>=3600000?formatDuration(ms):formatDuration(ms).slice(3)):'—';
  const pace = ms => ms > 0 ? 3600000/ms : 0;
  const paceClass = p => p >= 22 ? 'fast' : p >= 15 ? 'steady' : 'slow';
  const mapPalette = () => APP_THEME_PALETTES[appThemePreference]||APP_THEME_PALETTES.default;
  const paceColor = p => {const palette=mapPalette();return p>=22?palette.fast:p>=15?palette.steady:palette.slow;};
  const densityColor = n => {const palette=mapPalette();return n>=.76?palette.densityHot:n>=.5?palette.densityHigh:n>=.25?palette.densityMid:palette.densityLow;};
  const timeLabel = ts => new Intl.DateTimeFormat([], {hour:'numeric',minute:'2-digit'}).format(ts);
  const dateLabel = ts => new Intl.DateTimeFormat([], {month:'short',day:'numeric',year:'numeric'}).format(ts);
  const toast = msg => { const el=$('#toast'); clearTimeout(toastTimer); el.textContent=msg; el.setAttribute('aria-hidden','false'); el.classList.add('show'); toastTimer=setTimeout(()=>{el.classList.remove('show');el.setAttribute('aria-hidden','true');},2200); };
  const pausedMs = (r, now=Date.now()) => Math.max(0,now-r.startedAt-activeElapsedAt(r,now));
  const activeMs = (r, now=Date.now()) => activeElapsedAt(r,now);
  const medianNumber=values=>{const sorted=values.filter(Number.isFinite).slice().sort((a,b)=>a-b),middle=Math.floor(sorted.length/2);return !sorted.length?0:sorted.length%2?sorted[middle]:(sorted[middle-1]+sorted[middle])/2;};
  const distanceM = (a,b) => {const R=6371000,toRad=n=>n*Math.PI/180,dLat=toRad(b.lat-a.lat),dLng=toRad(b.lng-a.lng),x=Math.sin(dLat/2)**2+Math.cos(toRad(a.lat))*Math.cos(toRad(b.lat))*Math.sin(dLng/2)**2;return 2*R*Math.asin(Math.sqrt(x));};
  const trackPoint = p => Array.isArray(p)?{lat:p[0],lng:p[1],timestamp:p[2]}:p&&typeof p==='object'?p:{};
  const normalizedMapPoint=point=>{if(!point||typeof point!=='object')return null;const lat=mapCoordinate(point.lat),lng=mapCoordinate(point.lng);if(lat===null||lng===null||Math.abs(lat)>90||Math.abs(lng)>180||(lat===0&&lng===0))return null;return{...point,lat,lng};};
  const validMapPoint=point=>normalizedMapPoint(point)!==null;
  const deliveryAreaProjection=(point,latitude)=>{const rad=Math.PI/180,cos=Math.max(.01,Math.cos((Number(latitude)||0)*rad));return{x:Number(point.lng)*111320*cos,y:Number(point.lat)*110540};};
  function deliveryAreaPolygonArea(polygon){
    if(!Array.isArray(polygon)||polygon.length<3)return 0;const latitude=polygon.reduce((sum,point)=>sum+point.lat,0)/polygon.length,points=polygon.map(point=>deliveryAreaProjection(point,latitude));let twice=0;points.forEach((point,index)=>{const next=points[(index+1)%points.length];twice+=point.x*next.y-next.x*point.y;});return Math.abs(twice)/2;
  }
  const deliveryAreaSegmentOrientation=(a,b,c)=>{const value=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);return Math.abs(value)<1e-7?0:Math.sign(value);};
  const deliveryAreaPointOnSegment=(point,a,b)=>Math.abs(deliveryAreaSegmentOrientation(a,b,point))===0&&point.x>=Math.min(a.x,b.x)-1e-6&&point.x<=Math.max(a.x,b.x)+1e-6&&point.y>=Math.min(a.y,b.y)-1e-6&&point.y<=Math.max(a.y,b.y)+1e-6;
  function deliveryAreaSegmentsIntersect(firstA,firstB,secondA,secondB){const o1=deliveryAreaSegmentOrientation(firstA,firstB,secondA),o2=deliveryAreaSegmentOrientation(firstA,firstB,secondB),o3=deliveryAreaSegmentOrientation(secondA,secondB,firstA),o4=deliveryAreaSegmentOrientation(secondA,secondB,firstB);if(o1!==o2&&o3!==o4)return true;return(!o1&&deliveryAreaPointOnSegment(secondA,firstA,firstB))||(!o2&&deliveryAreaPointOnSegment(secondB,firstA,firstB))||(!o3&&deliveryAreaPointOnSegment(firstA,secondA,secondB))||(!o4&&deliveryAreaPointOnSegment(firstB,secondA,secondB));}
  function deliveryAreaPolygonSelfIntersects(polygon){
    if(!Array.isArray(polygon)||polygon.length<3)return true;const latitude=polygon.reduce((sum,point)=>sum+point.lat,0)/polygon.length,points=polygon.map(point=>deliveryAreaProjection(point,latitude)),count=points.length;
    for(let first=0;first<count;first++){const firstNext=(first+1)%count;for(let second=first+1;second<count;second++){const secondNext=(second+1)%count;if(first===second||firstNext===second||secondNext===first)continue;if(first===0&&secondNext===0)continue;if(deliveryAreaSegmentsIntersect(points[first],points[firstNext],points[second],points[secondNext]))return true;}}
    return false;
  }
  function normalizeDeliveryAreaPolygon(raw){
    if(!Array.isArray(raw)||raw.length<3||raw.length>DELIVERY_AREA_VERTEX_LIMIT+1)return null;const polygon=[];
    raw.forEach(candidate=>{const point=normalizedMapPoint(candidate);if(!point)return;const compact={lat:point.lat,lng:point.lng};if(polygon.some(existing=>distanceM(existing,compact)<.75))return;polygon.push(compact);});
    if(polygon.length>3&&distanceM(polygon[0],polygon.at(-1))<.75)polygon.pop();
    if(polygon.length<3||polygon.length>DELIVERY_AREA_VERTEX_LIMIT||deliveryAreaPolygonArea(polygon)<25||deliveryAreaPolygonSelfIntersects(polygon))return null;return polygon;
  }
  function normalizeDeliveryAreaDefinition(raw,{strict=false}={}){
    if(!raw||typeof raw!=='object'||Array.isArray(raw)){if(strict)throw new Error('Delivery Area data is invalid');return null;}if(deliveryAreaDefinitionNormalizationCache.has(raw)){const cached=deliveryAreaDefinitionNormalizationCache.get(raw);if(!cached&&strict)throw new Error('Delivery Area data is invalid');return cached;}const id=normalizeIdentifier(raw.id),name=normalizeBoundedText(raw.name,'',40),polygon=normalizeDeliveryAreaPolygon(raw.polygon),rawColor=String(raw.color||'').toLowerCase(),color=/^#[0-9a-f]{6}$/.test(rawColor)?rawColor:'#22e38d';
    if(!id||!name||!polygon){deliveryAreaDefinitionNormalizationCache.set(raw,null);if(strict)throw new Error(!name?'Enter an Area name':!polygon?'Draw a simple Area outline with 3–64 points':'Delivery Area identifier is missing');return null;}const createdAt=Math.max(0,Math.round(Number(raw.createdAt)||Date.now())),updatedAt=Math.max(createdAt,Math.round(Number(raw.updatedAt)||createdAt)),revision=Math.max(1,Math.round(Number(raw.revision)||1)),priority=Math.max(-100000,Math.min(100000,Math.round(Number(raw.priority)||0))),normalized={version:1,id,name,color,priority,polygon,createdAt,updatedAt,revision};
    deliveryAreaDefinitionNormalizationCache.set(raw,normalized);deliveryAreaDefinitionNormalizationCache.set(normalized,normalized);return normalized;
  }
  function deliveryAreaSort(first,second){return Number(second.priority)-Number(first.priority)||deliveryAreaPolygonArea(first.polygon)-deliveryAreaPolygonArea(second.polygon)||String(first.id).localeCompare(String(second.id));}
  function deliveryAreaDefinitionSignature(definitions){const compact=(definitions||[]).slice().sort((a,b)=>String(a.id).localeCompare(String(b.id))).map(area=>[area.id,area.revision,area.updatedAt,area.priority,area.name,area.color,area.polygon]);return`areas-${stableHash(JSON.stringify(compact)).toString(36)}`;}
  function deliveryAreaDefinitions(){
    const raw=localStorage.getItem(DELIVERY_AREAS_STORE)||'[]';if(raw===deliveryAreaDefinitionsCache.raw)return deliveryAreaDefinitionsCache.value;let parsed=[];try{parsed=JSON.parse(raw);}catch{}const byId=new Map();(Array.isArray(parsed)?parsed:[]).slice(0,DELIVERY_AREA_LIMIT).forEach(item=>{const area=normalizeDeliveryAreaDefinition(item);if(!area)return;const existing=byId.get(area.id);if(!existing||area.updatedAt>existing.updatedAt||(area.updatedAt===existing.updatedAt&&area.revision>existing.revision))byId.set(area.id,area);});const value=[...byId.values()].sort(deliveryAreaSort),signature=deliveryAreaDefinitionSignature(value);deliveryAreaDefinitionsCache={raw,value,signature};return value;
  }
  const deliveryAreaDefinitionsSignature=()=>{deliveryAreaDefinitions();return deliveryAreaDefinitionsCache.signature;};
  function invalidateDeliveryAreaCaches(){deliveryAreaDefinitionsCache={raw:null,value:[],signature:'none'};deliveryAreaBreakdownCache.clear();storyAnalyticsCache={key:null,value:null};}
  function persistDeliveryAreaDefinitions(definitions,{reason='updated',areaId=null,previousArea=null}={}){
    const byId=new Map();(Array.isArray(definitions)?definitions:[]).forEach(raw=>{const area=normalizeDeliveryAreaDefinition(raw,{strict:true});const existing=byId.get(area.id);if(!existing||area.updatedAt>existing.updatedAt||(area.updatedAt===existing.updatedAt&&area.revision>existing.revision))byId.set(area.id,area);});if(byId.size>DELIVERY_AREA_LIMIT)throw new Error(`RouteHeat supports up to ${DELIVERY_AREA_LIMIT} Delivery Areas`);const next=[...byId.values()].sort(deliveryAreaSort),raw=JSON.stringify(next);localStorage.setItem(DELIVERY_AREAS_STORE,raw);invalidateDeliveryAreaCaches();queueDurableCommit(`delivery-areas-${reason}`,{[DELIVERY_AREAS_STORE]:raw},true);const areas=deliveryAreaDefinitions();window.dispatchEvent(new CustomEvent('routeheat:delivery-areas-changed',{detail:{areas,reason,areaId,previousArea}}));renderDeliveryAreasManager();renderHistory();renderLive();return areas;
  }
  function saveDeliveryAreaDefinition(raw){
    const current=deliveryAreaDefinitions(),requestedId=normalizeIdentifier(raw?.id),existing=requestedId?current.find(area=>area.id===requestedId):null,now=Math.max(Date.now(),Number(existing?.updatedAt)||0),maxPriority=current.reduce((max,area)=>Math.max(max,Number(area.priority)||0),0),candidate=normalizeDeliveryAreaDefinition({...raw,id:existing?.id||requestedId||eventId('area'),priority:raw?.priority??existing?.priority??maxPriority+1,createdAt:existing?.createdAt||raw?.createdAt||now,updatedAt:Math.max(now,(Number(existing?.updatedAt)||0)+1),revision:(Number(existing?.revision)||0)+1},{strict:true}),next=existing?current.map(area=>area.id===existing.id?candidate:area):[...current,candidate];persistDeliveryAreaDefinitions(next,{reason:existing?'updated':'created',areaId:candidate.id});return candidate;
  }
  function deleteDeliveryAreaDefinition(id){const safeId=normalizeIdentifier(id),current=deliveryAreaDefinitions(),existing=current.find(area=>area.id===safeId);if(!existing)return false;persistDeliveryAreaDefinitions(current.filter(area=>area.id!==safeId),{reason:'deleted',areaId:safeId,previousArea:existing});return true;}
  function moveDeliveryAreaPriority(id,direction){
    const safeId=normalizeIdentifier(id),ordered=deliveryAreaDefinitions().slice().sort(deliveryAreaSort),index=ordered.findIndex(area=>area.id===safeId),delta=direction==='up'||Number(direction)<0?-1:direction==='down'||Number(direction)>0?1:0,target=index+delta;if(index<0||!delta||target<0||target>=ordered.length)return false;[ordered[index],ordered[target]]=[ordered[target],ordered[index]];const now=Date.now(),next=ordered.map((area,position)=>{const priority=ordered.length-position;if(area.id!==safeId&&area.id!==ordered[target]?.id&&area.id!==ordered[index]?.id&&area.priority===priority)return area;return{...area,priority,updatedAt:Math.max(now,Number(area.updatedAt)+1),revision:Number(area.revision||0)+1};});persistDeliveryAreaDefinitions(next,{reason:'priority',areaId:safeId});return true;
  }
  function deliveryAreaPointInPolygon(point,polygon){
    let inside=false;for(let current=0,previous=polygon.length-1;current<polygon.length;previous=current++){const a=polygon[current],b=polygon[previous],crosses=(a.lat>point.lat)!==(b.lat>point.lat)&&point.lng<(b.lng-a.lng)*(point.lat-a.lat)/((b.lat-a.lat)||Number.EPSILON)+a.lng;if(crosses)inside=!inside;}return inside;
  }
  function deliveryAreaEdgeDistance(point,polygon){const latitude=point.lat,aPoint=deliveryAreaProjection(point,latitude);let closest=Infinity;polygon.forEach((raw,index)=>{const start=deliveryAreaProjection(raw,latitude),end=deliveryAreaProjection(polygon[(index+1)%polygon.length],latitude),dx=end.x-start.x,dy=end.y-start.y,length=dx*dx+dy*dy,ratio=length?Math.max(0,Math.min(1,((aPoint.x-start.x)*dx+(aPoint.y-start.y)*dy)/length)):0,x=start.x+dx*ratio,y=start.y+dy*ratio;closest=Math.min(closest,Math.hypot(aPoint.x-x,aPoint.y-y));});return closest;}
  function deliveryAreaTolerance(point){const source=String(point?.locationSource||'').toLowerCase(),reason=String(point?.locationReason||'').toLowerCase(),accuracy=Number(point?.accuracy),usable=source==='gps'&&!['stale','weak','unavailable'].includes(reason)&&Number.isFinite(accuracy)&&accuracy>0;return usable?Math.max(6,Math.min(35,accuracy)):6;}
  function deliveryAreaMatch(rawPoint,definitions=deliveryAreaDefinitions()){
    const point=normalizedMapPoint(rawPoint);if(!point)return null;const toleranceM=deliveryAreaTolerance(rawPoint),inside=[],border=[];(definitions||[]).forEach(raw=>{const area=normalizeDeliveryAreaDefinition(raw);if(!area)return;const edgeDistanceM=deliveryAreaEdgeDistance(point,area.polygon),exact=edgeDistanceM<=.5||deliveryAreaPointInPolygon(point,area.polygon),candidate={area,match:exact?'inside':'border',edgeDistanceM,toleranceM,approximate:!exact};if(exact)inside.push(candidate);else if(edgeDistanceM<=toleranceM)border.push(candidate);});const pool=inside.length?inside:border;if(!pool.length)return null;pool.sort((first,second)=>deliveryAreaSort(first.area,second.area));return pool[0];
  }
  function deliveryAreaPhaseForStop(saved,stop){const direct=(saved.phases||[]).find(phase=>phase.id===stop.phaseId);if(direct)return direct;const timestamp=Number(stop.timestamp);return(saved.phases||[]).slice().reverse().find(phase=>timestamp>=Number(phase.startedAt))||saved.phases?.[0]||{id:'phase-main',type:'original',label:'Original route'};}
  function deliveryAreaBreakdown(saved,definitions=deliveryAreaDefinitions()){
    if(!saved)return{version:1,totalStops:0,mappedStops:0,assignedStops:0,assignedLocations:0,unassignedStops:0,unassignedLocations:0,primaryArea:null,areas:[],phases:[],assignments:[]};const definitionSignature=deliveryAreaDefinitionSignature(definitions),lastStop=saved.stops?.at(-1),cacheKey=[definitionSignature,String(saved.id||''),Number(saved.revision)||0,Number(saved.updatedAt)||0,saved.stops?.length||0,Number(lastStop?.timestamp)||0].join('|'),cached=deliveryAreaBreakdownCache.get(cacheKey);if(cached)return cached;
    const assignmentByPhase=new Map(),areaTotals=new Map(),assignments=[];let mappedStops=0,assignedStops=0,assignedLocations=0,unassignedStops=0,unassignedLocations=0;
    (saved.stops||[]).forEach(stop=>{const point=normalizedMapPoint(stop),locations=stopLocations(stop),phase=deliveryAreaPhaseForStop(saved,stop),match=point?deliveryAreaMatch(stop,definitions):null;if(point)mappedStops++;if(match){assignedStops++;assignedLocations+=locations;const item=areaTotals.get(match.area.id)||{id:match.area.id,name:match.area.name,color:match.area.color,priority:match.area.priority,stops:0,locations:0,insideStops:0,borderStops:0};item.stops++;item.locations+=locations;item[match.approximate?'borderStops':'insideStops']++;areaTotals.set(item.id,item);}else{unassignedStops++;unassignedLocations+=locations;}const assignment={stopId:stop.id,number:stop.number,phaseId:phase.id,locations,areaId:match?.area.id||null,areaName:match?.area.name||null,color:match?.area.color||null,match:match?.match||null,approximate:!!match?.approximate,edgeDistanceM:match?Math.round(match.edgeDistanceM*10)/10:null,toleranceM:match?.toleranceM??null};assignments.push(assignment);const phaseItems=assignmentByPhase.get(phase.id)||[];phaseItems.push(assignment);assignmentByPhase.set(phase.id,phaseItems);});
    const totalStops=saved.stops?.length||0,totalLocations=routeLocations(saved),summaries=[...areaTotals.values()].map(area=>({...area,stopShare:totalStops?area.stops/totalStops:0,locationShare:totalLocations?area.locations/totalLocations:0})).sort((a,b)=>b.locations-a.locations||b.stops-a.stops||String(a.id).localeCompare(String(b.id))),primaryArea=summaries[0]||null,phases=(saved.phases||[]).map(phase=>{const items=assignmentByPhase.get(phase.id)||[],stops=items.length,locations=items.reduce((sum,item)=>sum+item.locations,0),groups=new Map();items.filter(item=>item.areaId).forEach(item=>{const area=groups.get(item.areaId)||{id:item.areaId,name:item.areaName,color:item.color,stops:0,locations:0,borderStops:0};area.stops++;area.locations+=item.locations;if(item.approximate)area.borderStops++;groups.set(item.areaId,area);});const areas=[...groups.values()].sort((a,b)=>b.locations-a.locations||b.stops-a.stops||String(a.id).localeCompare(String(b.id)));return{phaseId:phase.id,type:phase.type,label:phase.label,stops,locations,assignedStops:items.filter(item=>item.areaId).length,unassignedStops:items.filter(item=>!item.areaId).length,primaryArea:areas[0]||null,areas};});const result={version:1,definitionSignature,totalStops,totalLocations,mappedStops,assignedStops,assignedLocations,unassignedStops,unassignedLocations,primaryArea,areas:summaries,phases,assignments};if(deliveryAreaBreakdownCache.size>=500)deliveryAreaBreakdownCache.clear();deliveryAreaBreakdownCache.set(cacheKey,result);return result;
  }
  function awardAreaTrophyMatch(saved,definitions){
    const key=[deliveryAreaDefinitionSignature(definitions),String(saved?.id||''),Number(saved?.revision)||0,Number(saved?.updatedAt)||0,saved?.stops?.length||0].join('|');if(awardAreaTrophyCache.has(key))return awardAreaTrophyCache.get(key);const primary=deliveryAreaBreakdown(saved,definitions).primaryArea,result=primary?{id:primary.id,stopShare:primary.stopShare}:null;if(awardAreaTrophyCache.size>=5000)awardAreaTrophyCache.clear();awardAreaTrophyCache.set(key,result);return result;
  }
  const routePrimaryDeliveryArea=(saved,definitions=deliveryAreaDefinitions())=>definitions.length?deliveryAreaBreakdown(saved,definitions).primaryArea:null;
  function implausibleTrackJump(first,second){
    if(!validMapPoint(first)||!validMapPoint(second))return false;
    const meters=distanceM(first,second),firstTime=Number(first.timestamp),secondTime=Number(second.timestamp),elapsedSeconds=(secondTime-firstTime)/1000;
    if(!Number.isFinite(elapsedSeconds))return meters>100000;
    if(elapsedSeconds<=0)return meters>250;
    const uncertainty=Math.max(0,Number(first.accuracy)||0)+Math.max(0,Number(second.accuracy)||0),allowance=Math.max(500,elapsedSeconds*70+uncertainty*2);
    return meters>allowance;
  }
  function trackPointSlots(r){
    const raw=Array.isArray(r?.track)?r.track:[],slots=raw.map(item=>normalizedMapPoint(trackPoint(item))),breaks=new Set(trackBreakIndices(r)),trusted=[];let anchor=null;
    slots.forEach((point,index)=>{if(!point){trusted.push(null);return;}if(breaks.has(index)){trusted.push(point);anchor=point;return;}if(anchor&&implausibleTrackJump(anchor,point)){trusted.push(null);return;}trusted.push(point);anchor=point;});
    return trusted;
  }
  const stopLocations = stop => Math.max(1,Math.round(Number(stop?.locationCount)||1));
  const routeLocations = saved => (saved?.stops||[]).reduce((total,stop)=>total+stopLocations(stop),0);
  function routePackageStats(saved){
    const routeTotal=optionalInteger(saved?.totalPackages),phases=Array.isArray(saved?.phases)?saved.phases:[],phaseValues=phases.map(phase=>optionalInteger(phase?.packagesAdded)).filter(value=>value!=null),phaseComplete=phases.length>0&&phaseValues.length===phases.length,total=routeTotal??(saved?.packagePlanUnknownAfterSweep?null:phaseValues.length?phaseValues.reduce((sum,value)=>sum+value,0):null),complete=total!=null&&(saved?.packageCountComplete===true||(routeTotal==null&&phaseComplete)),stops=saved?.stops?.length||0,locations=routeLocations(saved),duration=saved?.startedAt?activeMs(saved,saved.endedAt||Date.now()):0;
    return{total,complete,partial:total!=null&&!complete,perStop:total!=null&&stops?total/stops:null,perLocation:total!=null&&locations?total/locations:null,perHour:total!=null&&duration?total/(duration/3600000):null};
  }
  const packageTotalLabel=stats=>stats.total==null?'—':`${stats.total.toLocaleString()}${stats.partial?'+':''}`;
  const packageRateLabel=(value,stats,digits=1)=>value==null?'—':`${stats.partial?'≥':''}${value.toFixed(digits)}`;
  const displayStopNumber=stop=>Math.max(1,Math.round(Number(stop?.amazonStopNumber??stop?.number)||1));
  const currentRoutePhase=saved=>saved?.phases?.find(phase=>!phase.endedAt)||saved?.phases?.at(-1)||null;
  const routeRescuePhases=saved=>(saved?.phases||[]).filter(phase=>phase.type==='rescue');
  function activeElapsedAt(saved,timestamp){
    const start=Number(saved?.startedAt),requested=Number(timestamp);
    if(saved?.startedAt==null||!Number.isFinite(start)||!Number.isFinite(requested))return 0;
    const end=Math.max(start,requested),intervals=[];
    const addPause=(from,to)=>{if(from==null)return;const first=Number(from),last=to==null?end:Number(to);if(!Number.isFinite(first)||!Number.isFinite(last))return;const left=Math.max(start,first),right=Math.min(end,last);if(right>left)intervals.push([left,right]);};
    (saved.pauses||[]).forEach(pause=>addPause(pause?.startedAt,pause?.endedAt));
    addPause(saved.pausedAt,end);intervals.sort((a,b)=>a[0]-b[0]);
    let paused=0,coveredUntil=start;
    intervals.forEach(([left,right])=>{paused+=Math.max(0,right-Math.max(left,coveredUntil));coveredUntil=Math.max(coveredUntil,right);});
    return Math.max(0,end-start-paused);
  }
  function stopIntervalStats(saved){
    const ordered=(saved?.stops||[]).slice().filter(stop=>Number.isFinite(Number(stop?.timestamp))).sort((a,b)=>Number(a.timestamp)-Number(b.timestamp)),previousByPhase=new Map(),values=[];
    ordered.forEach(stop=>{const phaseId=stop.phaseId||'phase-main',previous=previousByPhase.get(phaseId);if(previous){const interval=activeElapsedAt(saved,stop.timestamp)-activeElapsedAt(saved,previous.timestamp);if(Number.isFinite(interval)&&interval>0)values.push(interval);}previousByPhase.set(phaseId,stop);});
    const total=values.reduce((sum,value)=>sum+value,0);
    return{count:values.length,values,averageMs:values.length?total/values.length:0,medianMs:medianNumber(values),minimumMs:values.length?Math.min(...values):0,maximumMs:values.length?Math.max(...values):0};
  }
  function routePhaseStats(saved){saved=normalizeRouteData(saved);const end=saved.endedAt||Date.now();return saved.phases.map((phase,index)=>{const next=saved.phases[index+1],phaseEnd=phase.endedAt||next?.startedAt||end,stops=saved.stops.filter(stop=>stop.phaseId===phase.id||(!stop.phaseId&&stop.timestamp>=phase.startedAt&&stop.timestamp<phaseEnd)),locations=stops.reduce((total,stop)=>total+stopLocations(stop),0),duration=Math.max(0,activeElapsedAt(saved,phaseEnd)-activeElapsedAt(saved,phase.startedAt)),rate=stops.length&&duration?pace(duration/stops.length):0;return{...phase,phaseEnd,stops:stops.length,locations,duration,rate};});}
  function touchRoute(saved,bump=false){if(!saved)return;saved.schemaVersion=4;saved.updatedAt=Date.now();if(bump)saved.revision=Math.max(0,Number(saved.revision)||0)+1;}
  function nearestTrackIndex(saved,timestamp,maxGap=180000){const target=Number(timestamp),points=trackPointSlots(saved);if(!Number.isFinite(target)||!points.length)return{index:0,point:null};let index=-1,point=null,bestGap=Infinity;points.forEach((candidate,candidateIndex)=>{const candidateTime=Number(candidate?.timestamp);if(!candidate||!Number.isFinite(candidateTime))return;const gap=Math.abs(candidateTime-target);if(gap<bestGap){index=candidateIndex;point=candidate;bestGap=gap;}});return{index:Math.max(0,index),point:bestGap<=maxGap?point:null};}
  function resequenceRoute(saved){normalizeRouteData(saved);saved.stops.sort((a,b)=>a.timestamp-b.timestamp);let previousElapsed=0;saved.stops.forEach((stop,index)=>{stop.number=index+1;stop.activeElapsed=activeElapsedAt(saved,stop.timestamp);stop.segmentMs=Math.max(1000,stop.activeElapsed-previousElapsed);previousElapsed=stop.activeElapsed;const nearest=nearestTrackIndex(saved,stop.timestamp);if(stop.corrected||!Number.isFinite(Number(stop.trackIndex)))stop.trackIndex=nearest.index;});saved.totes.sort((a,b)=>a.timestamp-b.timestamp);saved.totes.forEach(tote=>{tote.afterStop=saved.stops.filter(stop=>stop.timestamp<=tote.timestamp).length;});saved.phases.forEach((phase,index)=>{const next=saved.phases[index+1];phase.startStopIndex=saved.stops.filter(stop=>stop.timestamp<phase.startedAt).length;phase.endStopIndex=phase.endedAt?saved.stops.filter(stop=>stop.timestamp<=phase.endedAt).length:next?saved.stops.filter(stop=>stop.timestamp<next.startedAt).length:null;});touchRoute(saved);return saved;}
  const vibrate = pattern => {if(vibrationEnabled&&navigator.vibrate)navigator.vibrate(pattern);};
  const formatDistance = meters => {if(!meters)return '—';const value=distanceUnits==='kilometers'?meters/1000:meters/1609.344;return `${value.toFixed(1)} ${distanceUnits==='kilometers'?'km':'mi'}`;};
  const trackCoords = r => trackPointSlots(r).filter(Boolean).map(point=>[point.lat,point.lng]);
  const finishedDistances=new WeakMap();
  const trackDistance = (r,knownSlots=null) => {
    // Finished snapshots are replaced on edits/imports; never memoize a live GPS trail.
    const floor=Math.max(0,Number(r?.recordedDistanceMeters)||0),key=r?.endedAt&&Array.isArray(r.track)?r.track:null,rev=r?.revision,breaksKey=r?.trackBreakTimes;
    const cached=key&&finishedDistances.get(key);
    if(cached&&cached.rev===rev&&cached.breaks===breaksKey&&cached.breakCount===(breaksKey?.length||0)&&cached.count===key.length&&cached.tail===key.at(-1))return Math.max(floor,cached.meters);
    const points=knownSlots||trackPointSlots(r),breaks=new Set(trackBreakIndices(r));let meters=0;for(let i=1;i<points.length;i++)if(!breaks.has(i)&&heatTrackEdgeIsContinuous(points[i-1],points[i]))meters+=distanceM(points[i-1],points[i]);if(key)finishedDistances.set(key,{rev,breaks:breaksKey,breakCount:breaksKey?.length||0,count:key.length,tail:key.at(-1),meters});return Math.max(meters,floor);};
  function derivedGpsDwellEstimate(saved,stop){
    if(!saved||!stop||stop.corrected||stop.estimatedLocation||stop.locationSource==='manual'||!validMapPoint(stop))return null;
    const accuracy=Number(stop.accuracy);if(Number.isFinite(accuracy)&&accuracy>45)return null;
    const points=trackPointSlots(saved),stopTime=Number(stop.timestamp);if(points.length<3||!Number.isFinite(stopTime))return null;
    const breaks=new Set(trackBreakIndices(saved)),radius=Math.max(22,Math.min(42,(Number.isFinite(accuracy)&&accuracy>0?accuracy:20)+14)),explicit=Number(stop.trackIndex),lastIndex=Number.isInteger(explicit)&&explicit>=0?Math.min(points.length-1,explicit):points.length-1;let anchor=-1;
    for(let index=lastIndex;index>=0;index--){const point=points[index],time=Number(point?.timestamp);if(!point||!Number.isFinite(time)||time>stopTime)continue;if(stopTime-time>600000)break;if(distanceM(point,stop)<=radius){anchor=index;break;}}
    if(anchor<0)return null;const anchorPoint=points[anchor],anchorTime=Number(anchorPoint?.timestamp);if(!Number.isFinite(anchorTime)||stopTime-anchorTime>60000)return null;
    const samples=[anchorPoint];let laterTime=anchorTime;
    for(let index=anchor-1;index>=0;index--){if(breaks.has(index+1))break;const point=points[index],time=Number(point?.timestamp);if(!point||!Number.isFinite(time)||laterTime-time>90000||stopTime-time>600000||distanceM(point,stop)>radius)break;samples.unshift(point);laterTime=time;}
    const duration=stopTime-Number(samples[0]?.timestamp);if(samples.length<3||duration<30000||duration>600000)return null;
    return{ms:Math.round(duration),source:'gps',confidence:'medium',derived:true};
  }
  function stopServiceEstimate(saved,stop){
    const stored=Number(stop?.serviceEstimateMs);
    if(Number.isFinite(stored)&&stored>0)return{ms:Math.round(stored),source:stop.serviceEstimateSource||'gps',confidence:stop.serviceEstimateConfidence||'medium',derived:false};
    return derivedGpsDwellEstimate(saved,stop);
  }
  function routeServiceStats(saved){const estimates=(saved?.stops||[]).map(stop=>stopServiceEstimate(saved,stop)).filter(Boolean),values=estimates.map(item=>item.ms);return{count:values.length,totalStops:saved?.stops?.length||0,averageMs:values.length?values.reduce((sum,value)=>sum+value,0)/values.length:0,medianMs:medianNumber(values),estimates};}
  const percentileNumber=(values,percentile)=>{const sorted=values.filter(Number.isFinite).slice().sort((a,b)=>a-b);if(!sorted.length)return 0;const position=Math.max(0,Math.min(1,Number(percentile)||0))*(sorted.length-1),lower=Math.floor(position),upper=Math.ceil(position),fraction=position-lower;return sorted[lower]+(sorted[upper]-sorted[lower])*fraction;};
  const escapeHtml=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
  function familyNameOverrides(){const raw=localStorage.getItem(FAMILY_NAMES_STORE)||'';if(raw===familyNamesCache.raw)return familyNamesCache.value;try{const value=JSON.parse(raw||'{}');familyNamesCache={raw,value:value&&typeof value==='object'&&!Array.isArray(value)?value:{}};}catch{familyNamesCache={raw,value:{}};}return familyNamesCache.value;}
  function familyDisplayName(family){if(!family?.id)return'Unassigned route';const alias=String(familyNameOverrides()[family.id]||'').trim();return alias||'Similar route pattern';}
  function stableHash(text){let hash=2166136261;for(const character of String(text)){hash^=character.charCodeAt(0);hash=Math.imul(hash,16777619);}return hash>>>0;}
  function neighborhoodEligibleStops(saved){
    return(saved?.stops||[]).filter(stop=>{const point=normalizedMapPoint(stop),source=stop.locationSource==='manual'||stop.manualLocation===true?'manual':stop.locationSource;if(!point||(source!=='gps'&&source!=='manual'))return false;const accuracy=Number(stop.accuracy);return source==='manual'||!Number.isFinite(accuracy)||accuracy<=100;});
  }
  function neighborhoodFingerprint(saved){
    const parts=[String(saved?.id||''),String(Number(saved?.endedAt)||0),String((saved?.stops||[]).length),...(saved?.phases||[]).map(phase=>`${phase.id}:${phase.type}:${Number(phase.startedAt)||0}:${Number(phase.endedAt)||0}`)];
    (saved?.stops||[]).forEach(stop=>{const point=normalizedMapPoint(stop),accuracy=Number(stop.accuracy);parts.push(`${stop.id}|${stop.phaseId}|${stopLocations(stop)}|${stop.locationSource||''}|${stop.estimatedLocation?'a':'t'}|${point?`${point.lat.toFixed(5)},${point.lng.toFixed(5)}`:'x'}|${Number.isFinite(accuracy)?Math.round(accuracy):'x'}`);});
    return`fnv1a-${stableHash(parts.join('~')).toString(16).padStart(8,'0')}`;
  }
  const neighborhoodCurrency=value=>value==null?'—':new Intl.NumberFormat([],{style:'currency',currency:'USD',maximumFractionDigits:0}).format(value);
  const neighborhoodCompactCurrency=value=>value==null?'—':new Intl.NumberFormat([],{style:'currency',currency:'USD',notation:'compact',maximumFractionDigits:value>=1e6?1:0}).format(value);
  const neighborhoodPercent=value=>value==null?'—':`${Number(value).toFixed(Number(value)%1?1:0)}%`;
  function neighborhoodCardHeader(status='AGGREGATE CENSUS CONTEXT'){
    return`<header class="neighborhood-snapshot-head"><span class="neighborhood-snapshot-mark" aria-hidden="true"><i></i><i></i><i></i></span><div><span>NEIGHBORHOOD SNAPSHOT</span><h3>Housing context along this route</h3><p>${escapeHtml(status)}</p></div></header>`;
  }
  function renderNeighborhoodSnapshotCard(saved,selector){
    const card=$(selector);if(!card||!saved)return;const areasWereOpen=!!card.querySelector('.neighborhood-areas')?.open;card.hidden=false;const routeId=escapeHtml(String(saved.id)),snapshot=normalizeNeighborhoodSnapshot(saved.neighborhoodSnapshot,{allowCompact:!!saved.localMirrorNeighborhoodDetailOmitted}),request=neighborhoodRequests.get(String(saved.id)),eligible=neighborhoodEligibleStops(saved).length,fingerprint=neighborhoodFingerprint(saved),stale=!!snapshot&&snapshot.localFingerprint!==fingerprint,cloudStatus=neighborhoodCloudState.status;
    if(!snapshot&&request?.status==='loading'){
      card.dataset.state='loading';card.innerHTML=neighborhoodCardHeader('BUILDING A PRIVATE, TRACT-LEVEL PROFILE')+`<div class="neighborhood-loading" role="status"><span class="neighborhood-loading-orbit" aria-hidden="true"><i></i></span><div><b>Matching saved stops to Census tracts…</b><small>Your route is already saved. You can close this report; the snapshot will finish separately.</small></div></div>${neighborhoodAttribution()}`;return;
    }
    if(!snapshot){
      let state='disabled',title='Add neighborhood context after a route',copy='Turn this optional feature on to build tract-level housing context after finished routes.',action='settings',actionLabel='Review privacy & enable';
      if(neighborhoodSnapshotEnabled&&!eligible){state='unavailable';title='No trusted mapped stops to analyze';copy='This route needs at least one valid saved stop location. Corrected stops without map locations remain safely excluded.';action='';actionLabel='';}
      else if(neighborhoodSnapshotEnabled&&cloudStatus==='signed-out'){state='signed-out';title='Cloud sign-in required';copy='Sign in so the Edge Function can privately read this finished route through Row Level Security.';action='cloud';actionLabel='Open Cloud sign-in';}
      else if(neighborhoodSnapshotEnabled&&cloudStatus==='offline'){state='offline';title='Internet required to build';copy='The saved route remains available offline. Reconnect, then build the snapshot while parked.';action='generate';actionLabel='Try again';}
      else if(neighborhoodSnapshotEnabled&&(cloudStatus==='setup-error'||cloudStatus==='error')){state='setup';title='Neighborhood service needs setup';copy=neighborhoodCloudState.message||'Deploy the included Supabase Edge Function and Census configuration, then try again.';action='generate';actionLabel='Check again';}
      else if(neighborhoodSnapshotEnabled&&cloudStatus==='checking'){state='checking';title='Checking secure snapshot service';copy='RouteHeat is confirming Cloud sign-in and Edge Function availability.';action='generate';actionLabel='Check & build';}
      else if(neighborhoodSnapshotEnabled){state=request?.status==='error'?'error':'ready';title=request?.status==='error'?'Snapshot was not changed':'Ready to build this snapshot';copy=request?.message||`${eligible} trusted mapped stop${eligible===1?'':'s'} will be processed server-side and reduced to aggregate Census tract estimates.`;action='generate';actionLabel=request?.status==='error'?'Retry snapshot':'Build Neighborhood Snapshot';}
      card.dataset.state=state;card.innerHTML=neighborhoodCardHeader('OPTIONAL · POST-ROUTE · NEVER AN INDIVIDUAL HOME ESTIMATE')+`<div class="neighborhood-teaser"><div class="neighborhood-teaser-art" aria-hidden="true"><span></span><i></i><i></i><i></i></div><div><b>${escapeHtml(title)}</b><p>${escapeHtml(copy)}</p><ul><li>Aggregate 2020–2024 ACS estimates</li><li>No addresses or property-level pricing</li><li>Runs only after the route is safely saved</li></ul></div></div>${action?`<div class="neighborhood-actions"><button type="button" data-neighborhood-action="${action}" data-route-id="${routeId}">${escapeHtml(actionLabel)}</button></div>`:''}${neighborhoodAttribution()}`;return;
    }
    const summary=snapshot.summary,coverage=snapshot.coverage,limited=summary.typicalDeliveredAreaHomeValue&&summary.homeValueMoe90&&summary.homeValueMoe90/summary.typicalDeliveredAreaHomeValue>.3,areaRows=snapshot.areas.map(area=>`<article class="neighborhood-area-row"><span><b>${escapeHtml(area.name)}</b><small>${area.stopCount} matched stop${area.stopCount===1?'':'s'} · ${area.stopShare.toFixed(1)}% of matched stops${area.phaseLabels.length?` · ${escapeHtml(area.phaseLabels.join(' / '))}`:''}</small></span><span><b>${neighborhoodCompactCurrency(area.homeValue.estimate)}</b><small>${area.homeValue.moe90!=null?`± ${neighborhoodCompactCurrency(area.homeValue.moe90)} MOE`:'Value unavailable'}</small></span></article>`).join(''),phaseRows=snapshot.phases.length>1?`<div class="neighborhood-phase-grid">${snapshot.phases.map(phase=>`<div class="${phase.type==='rescue'?'rescue':''}"><span>${escapeHtml(phase.label)}</span><b>${neighborhoodCompactCurrency(phase.summary.typicalDeliveredAreaHomeValue)}</b><small>${phase.coverage.tractCount} tract${phase.coverage.tractCount===1?'':'s'} · ${neighborhoodPercent(phase.coverage.matchedPercent)} matched</small></div>`).join('')}</div>`:'';
    const refreshAction=neighborhoodSnapshotEnabled?`<button type="button" data-neighborhood-action="refresh" data-route-id="${routeId}"${request?.status==='loading'?' disabled':''}>${stale?'Refresh changed route':'Refresh snapshot'}</button>`:'<button type="button" data-neighborhood-action="settings">Enable to refresh</button>';
    card.dataset.state=stale?'stale':'complete';card.innerHTML=neighborhoodCardHeader(stale?'ROUTE CHANGED · REFRESH RECOMMENDED':`${snapshot.source.year} ACS 5-YEAR · CENSUS TRACT ESTIMATES`)+`${request?.status==='loading'?'<div class="neighborhood-inline-status loading" role="status">Refreshing with the latest saved route…</div>':request?.status==='error'?`<div class="neighborhood-inline-status error" role="status">${escapeHtml(request.message||'Refresh failed. Saved values are still available.')}</div>`:stale?'<div class="neighborhood-inline-status stale" role="status">A stop, rescue, or map correction changed after this snapshot was built.</div>':''}<div class="neighborhood-value-hero"><span>TYPICAL DELIVERED-AREA MEDIAN VALUE</span><strong>${neighborhoodCompactCurrency(summary.typicalDeliveredAreaHomeValue)}</strong><p>${summary.homeValueRange.min!=null&&summary.homeValueRange.max!=null?`${neighborhoodCompactCurrency(summary.homeValueRange.min)}–${neighborhoodCompactCurrency(summary.homeValueRange.max)} range across sampled tracts`:'Range unavailable'}${summary.homeValueMoe90!=null?` · selected tract 90% MOE ±${neighborhoodCompactCurrency(summary.homeValueMoe90)}`:''}</p>${limited?'<b class="neighborhood-limited">LIMITED TRACT ESTIMATE</b>':''}</div><div class="neighborhood-metric-grid"><div><span>HOUSEHOLD INCOME</span><b>${neighborhoodCompactCurrency(summary.typicalHouseholdIncome)}</b><small>Tract median</small></div><div><span>GROSS RENT</span><b>${neighborhoodCurrency(summary.typicalGrossRent)}</b><small>Renters paying cash rent</small></div><div><span>OWNER OCCUPIED</span><b>${neighborhoodPercent(summary.ownerOccupiedPercent)}</b><small>Occupied units</small></div><div><span>MEDIAN YEAR BUILT</span><b>${summary.medianYearBuilt==null?'—':Math.round(summary.medianYearBuilt)}</b><small>Housing structures</small></div></div><div class="neighborhood-coverage"><div><span>MAPPED-STOP COVERAGE</span><b>${neighborhoodPercent(coverage.matchedPercent)}</b><small>${coverage.matchedStops} of ${coverage.eligibleStops} eligible stops · ${coverage.tractCount} Census tract${coverage.tractCount===1?'':'s'}</small></div><progress max="100" value="${coverage.matchedPercent}" aria-label="Mapped-stop coverage">${coverage.matchedPercent}%</progress></div>${phaseRows}${areaRows?`<details class="neighborhood-areas"><summary>Explore ${snapshot.areas.length} sampled Census tract${snapshot.areas.length===1?'':'s'}</summary><div>${areaRows}</div></details>`:''}<p class="neighborhood-explainer">Aggregate Census estimate for owner-occupied housing units in neighborhoods containing your stops—not a sale price, appraisal, or estimate for any individual home.</p><div class="neighborhood-actions">${refreshAction}<button class="neighborhood-remove" type="button" data-neighborhood-action="remove" data-route-id="${routeId}">Remove</button></div>${neighborhoodAttribution(snapshot)}`;if(areasWereOpen)card.querySelector('.neighborhood-areas')?.setAttribute('open','');
  }
  function neighborhoodAttribution(snapshot=null){const date=snapshot?.source?.generatedAt?` · built ${dateLabel(Date.parse(snapshot.source.generatedAt))}`:'';return`<footer class="neighborhood-attribution"><b>U.S. Census Bureau · ${snapshot?.source?.year||2024} ACS 5-Year${date}</b><small>This product uses the Census Bureau Data API but is not endorsed or certified by the Census Bureau.</small></footer>`;}
  function renderOpenNeighborhoodCards(routeId=null,{unbuiltOnly=false}={}){
    if(detailRoute&&(!routeId||String(detailRoute.id)===String(routeId))){const updated=routes().find(saved=>String(saved.id)===String(detailRoute.id));if(updated){detailRoute=updated;if(!unbuiltOnly||!updated.neighborhoodSnapshot)renderNeighborhoodSnapshotCard(updated,'#detailNeighborhoodSnapshot');}}
    if(reportRouteId&&(!routeId||String(reportRouteId)===String(routeId))){const updated=routes().find(saved=>String(saved.id)===String(reportRouteId));if(updated&&(!unbuiltOnly||!updated.neighborhoodSnapshot))renderNeighborhoodSnapshotCard(updated,'#reportNeighborhoodSnapshot');}
  }
  function neighborhoodPendingQueue(){return storedArray(NEIGHBORHOOD_PENDING_STORE).filter(item=>item&&normalizeIdentifier(item.routeId));}
  function saveNeighborhoodPendingQueue(items,reason='neighborhood-pending'){const byId=new Map();(items||[]).forEach(item=>{const routeId=normalizeIdentifier(item?.routeId),queuedAt=Date.parse(item?.queuedAt);if(routeId)byId.set(routeId,{routeId,queuedAt:new Date(Number.isFinite(queuedAt)?queuedAt:Date.now()).toISOString()});});const queue=[...byId.values()].slice(-500),raw=JSON.stringify(queue);try{localStorage.setItem(NEIGHBORHOOD_PENDING_STORE,raw);}catch{return false;}// Queue metadata is optional, never a reason to mark a delivery failed.
    if(!route&&fullJournalOwner()&&durableStorageReady&&!historyMutationInProgress&&durableStorage?.backend==='indexedDB'){
      void durableStorage.commit({...protectedDurableOverrides(),[NEIGHBORHOOD_PENDING_STORE]:raw},{reason,logicalClock:Date.now(),isCurrent:()=>fullJournalOwner()&&!route&&localStorage.getItem(NEIGHBORHOOD_PENDING_STORE)===raw,optional:true}).catch(()=>{});
    }
    renderPendingSyncHealth();return true;}
  function queueAutomaticNeighborhood(routeId){const id=normalizeIdentifier(routeId);if(!id)return false;const queue=neighborhoodPendingQueue().filter(item=>item.routeId!==id);queue.push({routeId:id,queuedAt:new Date().toISOString()});return saveNeighborhoodPendingQueue(queue,'neighborhood-build-queued');}
  function dequeueAutomaticNeighborhood(routeId){const id=normalizeIdentifier(routeId),queue=neighborhoodPendingQueue(),next=queue.filter(item=>item.routeId!==id);if(next.length===queue.length)return;saveNeighborhoodPendingQueue(next,'neighborhood-build-complete');}
  // Do not drain old optional jobs on launch or on a cloud "ready" event:
  // the service emits that very event before delivering each result.
  let snapshotNotice='';
  function snapshotBusy(){
    return practice||route||pendingRecoveryRoute||routeFinishing||historyMutationInProgress||
      !durableStorageReady||!fullJournalOwner()||document.hidden||!!localStorage.getItem(ACTIVE_ROUTE_STORE)||
      !!$('#goalModal.open,#recoveryModal.open,#writerConflictModal.open,#launchScreen:not(.hide),#experienceChoice[open]');
  }
  function refreshSnapshotRetry(){
    const button=$('#retryNeighborhoodBuild'),count=neighborhoodPendingQueue().length;
    button.hidden=!neighborhoodSnapshotEnabled||!count;
    button.disabled=[...neighborhoodRequests.values()].some(item=>item.status==='loading');
    button.textContent=button.disabled?'Building snapshot…':'Retry next snapshot · '+count+' pending';
    if(!neighborhoodSnapshotEnabled){snapshotNotice='';return;}
    const status=$('#neighborhoodSettingsStatus');
    if(snapshotNotice)status.textContent=snapshotNotice;
    else if(count)status.textContent+=' Pending snapshots wait for you. Retry while parked between routes.';
  }
  function snapshotProblem(routeId,message){
    neighborhoodRequests.set(String(routeId),{status:'error',message});
    snapshotNotice=message;
    renderNeighborhoodSettingsStatus();renderOpenNeighborhoodCards(routeId);
  }
  function runPendingSnapshot(onlyId=null){
    if(!neighborhoodSnapshotEnabled||[...neighborhoodRequests.values()].some(x=>x.status==='loading'))return;
    if(snapshotBusy()){
      if(onlyId===null)toast('Retry between routes, after recovery or saving finishes.');
      return;
    }
    const queue=neighborhoodPendingQueue(),next=onlyId===null?queue[0]:queue.find(q=>q.routeId===String(onlyId));
    if(!next)return;
    snapshotNotice='';
    const saved=intelligenceHistory().find(item=>String(item.id)===next.routeId);
    if(!saved?.endedAt||saved.neighborhoodSnapshot?.localFingerprint===neighborhoodFingerprint(saved)){
      dequeueAutomaticNeighborhood(next.routeId);renderNeighborhoodSettingsStatus();return;
    }
    requestNeighborhoodSnapshot(next.routeId,{automatic:onlyId!==null});
    renderNeighborhoodSettingsStatus();
  }
  $('#retryNeighborhoodBuild').addEventListener('click',()=>runPendingSnapshot());
  // An optional report must not repack existing GPS, evict recovery data,
  // mark a route saved/failed, or rewrite the archive for every failed trim.
  async function saveReportEnrichment(all,reason,enabled){
    if(snapshotBusy()||!enabled())return false;
    const previous=durableHistoryRaw,mirror=localStorage.getItem(STORE);
    const current=()=>enabled()&&!route&&!pendingRecoveryRoute&&!routeFinishing&&fullJournalOwner()&&
      !localStorage.getItem(ACTIVE_ROUTE_STORE)&&durableHistoryRaw===previous&&localStorage.getItem(STORE)===mirror;
    const raw=JSON.stringify(all);
    historyMutationInProgress=true;
    try{
      let confirmed=false;
      if(durableStorage?.backend==='indexedDB'){
        try{
          const result=await durableStorage.commit({...protectedDurableOverrides(),[STORE]:raw},
            {reason,logicalClock:Date.now(),isCurrent:current,optional:true});
          confirmed=result?.committed===true;
        }catch{/* A single full, checked mirror is also valid. */}
      }
      if(!current())return false;
      const result=writeLocalRouteHistory(all,raw);
      if(!result.saved&&!confirmed)return false;
      durableHistoryRaw=result.saved?null:raw;
      if(durablePendingOverrides[STORE]===mirror||durablePendingOverrides[STORE]===previous)durablePendingOverrides[STORE]=raw;
      return true;
    }finally{
      historyMutationInProgress=false;
      window.dispatchEvent(new CustomEvent('routeheat:history-mutation-ended'));
    }
  }
  function requestNeighborhoodSnapshot(routeId,{forceRefresh=false,automatic=false}={}){
    if(snapshotBusy()){if(!automatic)toast('Build a snapshot between routes.');return;}
    if([...neighborhoodRequests.values()].some(x=>x.status==='loading'))return;
    snapshotNotice='';
    const saved=intelligenceHistory().find(item=>String(item.id)===String(routeId));if(!saved||!saved.endedAt)return;if(!neighborhoodSnapshotEnabled){if(!automatic)toast('Enable Neighborhood Snapshot in Settings first');return;}const eligible=neighborhoodEligibleStops(saved);if(!eligible.length){if(automatic)dequeueAutomaticNeighborhood(saved.id);else toast('No trusted mapped stops available for this snapshot');neighborhoodRequests.set(String(saved.id),{status:'error',message:'No trusted mapped stops are available.'});renderOpenNeighborhoodCards(saved.id);return;}
    if(!navigator.onLine){neighborhoodRequests.set(String(saved.id),{status:'error',message:'Offline · reconnect to build or refresh this snapshot.'});renderOpenNeighborhoodCards(saved.id);if(!automatic)toast('Reconnect to build Neighborhood Snapshot');return;}
    if(neighborhoodCloudState.status==='signed-out'){neighborhoodRequests.set(String(saved.id),{status:'error',message:'Sign in to Cloud before building a snapshot.'});renderOpenNeighborhoodCards(saved.id);if(!automatic)$('#cloudBtn')?.click();return;}
    const requestId=eventId('neighborhood'),fingerprint=neighborhoodFingerprint(saved),revision=Math.max(0,Math.round(Number(saved.revision)||0)),updatedAt=Math.max(0,Number(saved.updatedAt)||0);neighborhoodRequests.set(String(saved.id),{status:'loading',requestId,fingerprint,revision,updatedAt,startedAt:Date.now(),automatic:!!automatic});renderOpenNeighborhoodCards(saved.id);window.dispatchEvent(new CustomEvent('routeheat:neighborhood-request',{detail:{routeId:String(saved.id),requestId,fingerprint,forceRefresh:!!forceRefresh}}));if(!automatic)toast(forceRefresh?'Refreshing Neighborhood Snapshot':'Building Neighborhood Snapshot');
  }
  async function removeNeighborhoodSnapshot(routeId){
    const all=routes(),index=all.findIndex(item=>String(item.id)===String(routeId));if(index<0||!all[index].neighborhoodSnapshot)return;if(!window.confirm('Remove this saved Neighborhood Snapshot? The finished route and every stop will remain unchanged.'))return;const saved=JSON.parse(JSON.stringify(all[index]));saved.neighborhoodSnapshot=null;saved.localMirrorNeighborhoodDetailOmitted=false;saved.schemaVersion=4;all[index]=saved;if(!await saveRoutes(all)){toast('Snapshot could not be removed yet · try again');return;}neighborhoodRequests.delete(String(saved.id));window.dispatchEvent(new CustomEvent('routeheat:route-saved',{detail:{route:saved}}));const cleanup={routeId:String(saved.id),queued:false};window.dispatchEvent(new CustomEvent('routeheat:neighborhood-delete',{detail:cleanup}));renderOpenNeighborhoodCards(saved.id);toast(cleanup.queued?'Snapshot removed · private cloud cleanup queued':'Snapshot removed from route · cloud cache expires automatically');
  }
  function defaultFamilyIdentity(feature){const latitudeCell=Math.round(feature.lat/.028),longitudeScale=.028/Math.max(.35,Math.cos(feature.lat*Math.PI/180)),longitudeCell=Math.round(feature.lng/longitudeScale),hash=stableHash(`${latitudeCell}:${longitudeCell}`),adjective=FAMILY_ADJECTIVES[hash%FAMILY_ADJECTIVES.length],noun=FAMILY_NOUNS[Math.floor(hash/FAMILY_ADJECTIVES.length)%FAMILY_NOUNS.length];return{id:`family-${hash.toString(36)}`,name:`${adjective} ${noun}`};}
  function routeFamilyFeature(saved){
    const phases=Array.isArray(saved?.phases)?saved.phases:[],original=phases.find(phase=>phase.type!=='rescue')||phases[0],originalStops=(saved?.stops||[]).filter(stop=>!original||stop.phaseId===original.id),points=(originalStops.length?originalStops:saved?.stops||[]).map(normalizedMapPoint).filter(Boolean);
    if(points.length<2)return null;
    const lat=medianNumber(points.map(point=>point.lat)),lng=medianNumber(points.map(point=>point.lng)),center={lat,lng},distances=points.map(point=>distanceM(center,point)),stopCount=originalStops.length||points.length,startHour=new Date(Number(saved?.startedAt)||Date.now()).getHours();
    return{lat,lng,stopCount,radiusM:percentileNumber(distances,.75),startHour};
  }
  function familyFeatureSimilarity(first,second){if(!first||!second)return{score:0,distance:Infinity};const distance=distanceM(first,second),geography=Math.max(0,1-distance/8000),countRatio=Math.min(first.stopCount||1,second.stopCount||1)/Math.max(first.stopCount||1,second.stopCount||1),radiusRatio=Math.min((first.radiusM||1)+300,(second.radiusM||1)+300)/Math.max((first.radiusM||1)+300,(second.radiusM||1)+300),rawHour=Math.abs((first.startHour||0)-(second.startHour||0)),hourDifference=Math.min(rawHour,24-rawHour),time=Math.max(0,1-hourDifference/8);return{distance,score:geography*.72+countRatio*.18+radiusRatio*.06+time*.04};}
  function assignRouteFamilies(items){
    const entries=(items||[]).filter(Boolean).map(saved=>({saved,feature:routeFamilyFeature(saved)})),groups=new Map();
    entries.forEach(entry=>{const family=entry.saved.routeFamily;if(!entry.feature||!family?.id)return;const id=String(family.id),group=groups.get(id)||{id,name:String(family.name||'Route pattern'),entries:[]};group.entries.push(entry);groups.set(id,group);});
    entries.filter(entry=>entry.feature&&!entry.saved.routeFamily?.id).sort((a,b)=>Number(a.saved.startedAt)-Number(b.saved.startedAt)).forEach(entry=>{
      let best=null;groups.forEach(group=>{const representative={lat:medianNumber(group.entries.map(item=>item.feature.lat)),lng:medianNumber(group.entries.map(item=>item.feature.lng)),stopCount:medianNumber(group.entries.map(item=>item.feature.stopCount)),radiusM:medianNumber(group.entries.map(item=>item.feature.radiusM)),startHour:medianNumber(group.entries.map(item=>item.feature.startHour))},match=familyFeatureSimilarity(entry.feature,representative);if(match.distance<=8000&&match.score>=.56&&(!best||match.score>best.score))best={group,score:match.score};});
      if(best){entry.saved.routeFamily={version:1,id:best.group.id,name:best.group.name,confidence:best.score,confidenceLabel:confidenceLabel(best.score),matchedRoutes:best.group.entries.length+1,method:'gps-pattern'};best.group.entries.push(entry);return;}
      const identity=defaultFamilyIdentity(entry.feature),existing=groups.get(identity.id);if(existing){entry.saved.routeFamily={version:1,id:existing.id,name:existing.name,confidence:.58,confidenceLabel:'medium',matchedRoutes:existing.entries.length+1,method:'gps-pattern'};existing.entries.push(entry);}else{entry.saved.routeFamily={version:1,...identity,confidence:.42,confidenceLabel:'low',matchedRoutes:1,method:'gps-pattern'};groups.set(identity.id,{...identity,entries:[entry]});}
    });
    groups.forEach(group=>{const count=group.entries.length,representative={lat:medianNumber(group.entries.map(item=>item.feature.lat)),lng:medianNumber(group.entries.map(item=>item.feature.lng)),stopCount:medianNumber(group.entries.map(item=>item.feature.stopCount)),radiusM:medianNumber(group.entries.map(item=>item.feature.radiusM)),startHour:medianNumber(group.entries.map(item=>item.feature.startHour))};group.entries.forEach(entry=>{const similarity=familyFeatureSimilarity(entry.feature,representative).score,confidence=count===1?.46:count===2?Math.min(.79,.52+similarity*.24):Math.min(.96,.56+similarity*.4);entry.saved.routeFamily={version:1,id:group.id,name:group.name,confidence,confidenceLabel:confidenceLabel(confidence),matchedRoutes:count,method:'gps-pattern'};});});
    return items;
  }
  function familyBadgeHtml(saved){const family=saved?.routeFamily;if(!family?.id||deliveryAreaBreakdown(saved).primaryArea)return'';const level=confidenceLabel(family.confidence),alias=String(familyNameOverrides()[family.id]||'').trim();return`<span class="route-family-badge family-confidence ${level}"><b>${escapeHtml(alias||'Similar route pattern')}</b><small>Private GPS comparison · ${level} confidence · not a saved Delivery Area</small></span>`;}
  function deliveryAreaConvexHull(rawPoints){const seen=new Set(),unique=[];rawPoints.map(normalizedMapPoint).filter(Boolean).forEach(point=>{const cosine=Math.max(.2,Math.cos(point.lat*Math.PI/180)),key=`${Math.round(point.lat*50000)}:${Math.round(point.lng*cosine*50000)}`;if(seen.has(key))return;seen.add(key);unique.push({lat:point.lat,lng:point.lng});});unique.sort((a,b)=>a.lng-b.lng||a.lat-b.lat);if(unique.length<3)return[];const cross=(origin,a,b)=>(a.lng-origin.lng)*(b.lat-origin.lat)-(a.lat-origin.lat)*(b.lng-origin.lng),lower=[],upper=[];unique.forEach(point=>{while(lower.length>=2&&cross(lower.at(-2),lower.at(-1),point)<=0)lower.pop();lower.push(point);});unique.slice().reverse().forEach(point=>{while(upper.length>=2&&cross(upper.at(-2),upper.at(-1),point)<=0)upper.pop();upper.push(point);});let hull=[...lower.slice(0,-1),...upper.slice(0,-1)];if(hull.length>DELIVERY_AREA_VERTEX_LIMIT){const stride=hull.length/DELIVERY_AREA_VERTEX_LIMIT;hull=Array.from({length:DELIVERY_AREA_VERTEX_LIMIT},(_,index)=>hull[Math.floor(index*stride)]);}const center={lat:medianNumber(hull.map(point=>point.lat)),lng:medianNumber(hull.map(point=>point.lng))};return normalizeDeliveryAreaPolygon(hull.map(point=>({lat:center.lat+(point.lat-center.lat)*1.08,lng:center.lng+(point.lng-center.lng)*1.08})))||[];}
  function suggestedDeliveryAreas(items=intelligenceHistory(),definitions=deliveryAreaDefinitions()){
    const groups=new Map();(items||[]).forEach(saved=>{const family=saved?.routeFamily;if(!family?.id)return;const original=(saved.phases||[]).find(phase=>phase.type!=='rescue')||saved.phases?.[0],points=(saved.stops||[]).filter(stop=>!original||stop.phaseId===original.id).map(normalizedMapPoint).filter(Boolean),group=groups.get(family.id)||{family,routes:[],points:[],mappedStopCount:0};if(points.length){group.routes.push(saved);group.mappedStopCount+=points.length;const remaining=Math.max(0,2500-group.points.length),take=Math.min(remaining,points.length);if(take)for(let index=0;index<take;index++)group.points.push(points[Math.floor(index*points.length/take)]);groups.set(family.id,group);}});const palette=[...DELIVERY_AREA_COLORS];return[...groups.values()].filter(group=>group.routes.length>=2&&group.points.length>=8).map((group,index)=>{const polygon=deliveryAreaConvexHull(group.points);if(polygon.length<3)return null;const covered=definitions.length?group.points.filter(point=>deliveryAreaMatch({...point,locationSource:'manual'},definitions)).length/group.points.length:0;if(covered>=.6)return null;const sourceFamilyId=String(group.family.id),hash=stableHash(sourceFamilyId),confidence=medianNumber(group.routes.map(saved=>Number(saved.routeFamily?.confidence)||0));return{id:`suggestion-${hash.toString(36)}`,sourceFamilyId,name:`Suggested outline ${index+1}`,color:palette[hash%palette.length],priority:definitions.reduce((max,area)=>Math.max(max,area.priority),0)+1,polygon,sourcePoints:group.points.map(point=>({lat:point.lat,lng:point.lng})).slice(0,2000),routeCount:group.routes.length,stopCount:group.mappedStopCount,confidence,authoritative:false};}).filter(Boolean).sort((a,b)=>b.routeCount-a.routeCount||b.stopCount-a.stopCount||String(a.id).localeCompare(String(b.id))).slice(0,24);
  }
  function deliveryAreaBadgeHtml(saved){const breakdown=deliveryAreaBreakdown(saved),primary=breakdown.primaryArea;if(!primary)return'';const coverage=breakdown.totalStops?Math.round(breakdown.assignedStops/breakdown.totalStops*100):0;return`<span class="delivery-area-badge" style="--area-color:${escapeHtml(primary.color)}"><b>${escapeHtml(primary.name)}</b><small>${coverage}% classified · ${breakdown.areas.length} Area${breakdown.areas.length===1?'':'s'}</small></span>`;}
  function intelligenceHistory(){const snapshot=()=>({store:durableHistoryRaw??localStorage.getItem(STORE)??'',deleted:localStorage.getItem(DELETED_ROUTES_STORE)||'',deletions:localStorage.getItem(CLOUD_DELETIONS_STORE)||'',restores:localStorage.getItem(CLOUD_RESTORES_STORE)||'',reopened:route?.reopenedForRescue&&route.id!=null?String(route.id):''}),before=snapshot(),cache=intelligenceHistoryCache;if(cache.value&&cache.store===before.store&&cache.deleted===before.deleted&&cache.deletions===before.deletions&&cache.restores===before.restores&&cache.reopened===before.reopened)return cache.value;const value=routes(),after=snapshot();intelligenceHistoryCache={...after,value};return value;}
  function historyComparableRoutes(saved,history=null){
    history=history??intelligenceHistory();
    const others=history.filter(item=>String(item.id)!==String(saved?.id)&&item?.stops?.length>=5),areaId=routePrimaryDeliveryArea(saved)?.id||(saved===route?deliveryAreaMatch(lastKnownPosition)?.area.id:null),sameArea=areaId?others.filter(item=>routePrimaryDeliveryArea(item)?.id===areaId):[],familyId=saved?.routeFamily?.id,sameFamily=familyId?others.filter(item=>item.routeFamily?.id===familyId):[],target=Math.max(1,Number(saved?.plannedStops)||saved?.stops?.length||1),tolerance=Math.max(15,Math.round(target*.4)),sizeMatched=others.filter(item=>Math.abs((item.plannedStops||item.stops.length)-target)<=tolerance);
    return sameArea.length?sameArea:sameFamily.length?sameFamily:sizeMatched.length?sizeMatched:others.slice(0,12);
  }
  function readGhostSetup(){try{const saved=JSON.parse(localStorage.getItem(GHOST_SETUP_STORE));return{enabled:saved?.enabled!==false,difficulty:normalizeGhostDifficulty(saved?.difficulty)};}catch{return{enabled:true,difficulty:'adaptive'};}}
  function writeGhostSetup(settings){const normalized={enabled:settings?.enabled!==false,difficulty:normalizeGhostDifficulty(settings?.difficulty)};localStorage.setItem(GHOST_SETUP_STORE,JSON.stringify(normalized));return normalized;}
  function etaEstimate(saved,now=Date.now(),history=null){
    history=history??intelligenceHistory();
    if(!saved)return null;const completed=saved.stops?.length||0,planned=Math.max(completed,Number(saved.plannedStops)||completed),remaining=Math.max(0,planned-completed),elapsed=activeMs(saved,now),overallPace=completed&&elapsed?pace(elapsed/completed):0,intervals=stopIntervalStats(saved),recentIntervals=intervals.values.slice(-10),recentPace=recentIntervals.length?pace(medianNumber(recentIntervals)):0,comparables=historyComparableRoutes(saved,history),historicalPaces=comparables.map(item=>{const duration=activeMs(item,item.endedAt||Date.now());return item.stops.length&&duration?pace(duration/item.stops.length):0;}).filter(value=>value>0),goal=Math.max(1,Number(saved.paceGoal)||20),observed=recentPace||overallPace,historyMedian=medianNumber(historicalPaces),progress=planned?completed/planned:0,observedWeight=observed?Math.max(.2,Math.min(.82,progress+.15)):0,basisPace=observed&&historyMedian?observed*observedWeight+historyMedian*(1-observedWeight):observed||historyMedian||goal,samples=[...historicalPaces,...recentIntervals.map(value=>pace(value)).filter(value=>value>0),...(overallPace?[overallPace]:[])],lowerPace=samples.length>=2?percentileNumber(samples,.25):basisPace*.85,upperPace=samples.length>=2?percentileNumber(samples,.75):basisPace*1.15,safeLow=Math.max(1,Math.min(lowerPace,upperPace,basisPace)),safeHigh=Math.max(safeLow,upperPace,lowerPace,basisPace),centerAt=now+(remaining/Math.max(1,basisPace))*3600000,lowAt=now+(remaining/safeHigh)*3600000,highAt=now+(remaining/safeLow)*3600000,confidence=completed>=20&&intervals.count>=8&&historicalPaces.length>=3?'high':completed>=6&&(intervals.count>=3||historicalPaces.length>=2)?'medium':'low';
    return{remaining,completed,planned,basisPace,lowAt,centerAt,highAt,confidence,historyCount:historicalPaces.length,sampleCount:samples.length,label:remaining?formatEtaRange(lowAt,highAt):'Route goal reached'};
  }
  function formatEtaRange(lowAt,highAt){const low=timeLabel(lowAt),high=timeLabel(highAt);return Math.abs(highAt-lowAt)<60000?low:`${low}–${high}`;}
  function captureForecastSnapshot(saved,stage='progress',now=Date.now(),force=false){
    if(saved?.driveExperience==='basic')return null;
    if(!saved||saved.endedAt)return null;const eta=etaEstimate(saved,now),completed=saved.stops?.length||0,planned=Math.max(completed,Number(saved.plannedStops)||completed||1),progress=planned?completed/planned:0,key=String(stage);saved.forecastSnapshots=Array.isArray(saved.forecastSnapshots)?saved.forecastSnapshots:[];
    if(!force&&saved.forecastSnapshots.some(item=>item.stage===key))return null;if(!eta)return null;
    const snapshot={version:1,id:eventId('forecast'),stage:key,capturedAt:now,completed,planned,progress:+progress.toFixed(4),projectedLowAt:Math.round(eta.lowAt),projectedCenterAt:Math.round(eta.centerAt),projectedHighAt:Math.round(eta.highAt),confidence:eta.confidence,basisPace:+eta.basisPace.toFixed(3),comparableCount:eta.historyCount,sampleCount:eta.sampleCount,familyId:saved.routeFamily?.id||saved.familyHint?.id||null};saved.forecastSnapshots.push(snapshot);saved.forecastSnapshots=saved.forecastSnapshots.slice(-40);return snapshot;
  }
  function maybeCaptureForecastSnapshot(saved,now=Date.now()){
    if(saved?.driveExperience==='basic')return null;
    if(!saved)return null;const planned=Math.max(1,Number(saved.plannedStops)||saved.stops.length||1),progress=saved.stops.length/planned,mark=[.75,.5,.25].find(value=>progress>=value&&!saved.forecastSnapshots?.some(item=>item.stage===`progress-${Math.round(value*100)}`));return mark?captureForecastSnapshot(saved,`progress-${Math.round(mark*100)}`,now):null;
  }
  function forecastReportData(saved){
    const actual=Number(saved?.endedAt),snapshots=(saved?.forecastSnapshots||[]).filter(item=>Number.isFinite(Number(item.projectedCenterAt))&&Number.isFinite(actual)).map(item=>{const errorMs=Number(item.projectedCenterAt)-actual,within=actual>=Number(item.projectedLowAt)&&actual<=Number(item.projectedHighAt);return{...item,errorMs,absoluteErrorMs:Math.abs(errorMs),within};});if(!snapshots.length)return{available:false,snapshots:[]};
    const first=snapshots[0],best=snapshots.slice().sort((a,b)=>a.absoluteErrorMs-b.absoluteErrorMs)[0],late=snapshots.at(-1),withinCount=snapshots.filter(item=>item.within).length;return{available:true,snapshots,first,best,late,withinCount,actualAt:actual,firstAccuracyMs:first.absoluteErrorMs,firstDirection:first.errorMs>0?'earlier':'later'};
  }
  function renderForecastReportCard(saved){
    const data=forecastReportData(saved),card=$('#reportForecastCard'),result=$('#reportForecastResult'),accuracy=$('#reportForecastAccuracy'),factors=$('#reportForecastFactors');if(card)card.hidden=!data.available;if(!data.available)return data;
    const text=window.RouteHeatTimeline.forecastText(data);if(result)result.textContent=text.result;if(accuracy)accuracy.textContent=text.accuracy;if(factors)factors.textContent=text.factors;return data;
  }
  function routeQualityData(saved){
    const stops=saved?.stops||[],raw=(saved?.track||[]).map(item=>normalizedMapPoint(trackPoint(item))),trusted=trackPointSlots(saved),mapped=stops.filter(validMapPoint).length,unavailable=stops.filter(stop=>!validMapPoint(stop)).length,stale=stops.filter(stop=>stop.locationReason==='stale').length,weak=stops.filter(stop=>stop.locationReason==='weak'||Number(stop.accuracy)>60).length,manual=stops.filter(stop=>stop.locationSource==='manual').length,invalidSlots=raw.filter(point=>!point).length,derivedOutliers=raw.reduce((count,point,index)=>count+(point&&!trusted[index]?1:0),0),diagnostics=saved?.gpsDiagnostics||{},outliers=Math.max(derivedOutliers,Number(diagnostics.rejectedOutlierFixes)||0),diagnosticGaps=Math.max(0,Number(diagnostics.gapCount)||0),gapDetails=[],qualityBreaks=new Set(trackBreakIndices(saved));let previous=null,invalidGap=false;
    trusted.forEach((point,index)=>{if(!point){if(previous)invalidGap=true;return;}if(previous){const duration=Math.max(0,(Number(point.timestamp)||0)-(Number(previous.point.timestamp)||0)),explicit=invalidGap||qualityBreaks.has(index)||duration>=300000;if(explicit)gapDetails.push({from:previous.point,to:point,duration,index});}previous={point,index};invalidGap=false;});
    const gaps=Math.max(gapDetails.length,diagnosticGaps),reliableStops=stops.filter(stop=>validMapPoint(stop)&&stop.locationReason!=='stale'&&stop.locationReason!=='weak'&&!(Number(stop.accuracy)>60)).length,coverage=stops.length?reliableStops/stops.length:trusted.filter(Boolean).length?1:0,gpsCoverage=raw.length?trusted.filter(Boolean).length/raw.length:0;let score=100;score-=Math.min(38,Math.round(unavailable/Math.max(1,stops.length)*42));score-=Math.min(16,Math.round((stale+weak)/Math.max(1,stops.length)*30));score-=Math.min(18,outliers*4);score-=Math.min(16,gaps*2);score-=Math.min(10,Math.round(invalidSlots/Math.max(1,raw.length)*20));if(stops.length&&!raw.length)score-=12;score=Math.max(0,Math.min(100,Math.round(score)));const level=score>=90?'excellent':score>=75?'good':score>=55?'caution':'limited',issues=[];
    if(unavailable)issues.push({type:'unavailable-stops',severity:unavailable/Math.max(1,stops.length)>.2?'high':'medium',icon:'⌖',title:`${unavailable} stop${unavailable===1?'':'s'} without a trusted map point`,detail:'Stops still count in every total; location-based comparisons exclude them.'});
    if(stale||weak)issues.push({type:'weak-fixes',severity:stale+weak>3?'high':'medium',icon:'≈',title:`${stale+weak} stale or weak stop fix${stale+weak===1?'':'es'}`,detail:`${stale} stale · ${weak} weak accuracy. RouteHeat did not trust these for precise map analysis.`});
    if(outliers)issues.push({type:'outliers',severity:outliers>2?'high':'medium',icon:'↯',title:`${outliers} implausible GPS jump${outliers===1?'':'s'} ignored`,detail:'Trusted maps, distance, replay, and bounds split at these jumps.'});
    if(gaps)issues.push({type:'gaps',severity:gaps>4?'high':'medium',icon:'Ⅱ',title:`${gaps} recorded GPS gap${gaps===1?'':'s'}`,detail:`Longest reported gap ${Number(diagnostics.longestGapMs)?formatInterval(Number(diagnostics.longestGapMs)):'not available'}. Replay skips across gaps.`});
    if(!raw.length&&stops.length)issues.push({type:'legacy-track',severity:'medium',icon:'⌁',title:'No breadcrumb trail was saved',detail:'Stop totals remain exact; maps and replay use saved event markers only.'});
    const checks=[`${mapped} of ${stops.length} stops mapped`,`${trusted.filter(Boolean).length} trusted breadcrumb${trusted.filter(Boolean).length===1?'':'s'}`,`${gaps} GPS gap${gaps===1?'':'s'}`,`${manual} manual map correction${manual===1?'':'s'}`];return{version:1,score,level,coverage,gpsCoverage,mapped,totalStops:stops.length,unavailable,stale,weak,manual,invalidSlots,outliers,gaps,gapDetails,issues,checks,trustedPoints:trusted.filter(Boolean)};
  }
  function awardRouteQualityScore(saved){
    const key=[String(saved?.id||''),Number(saved?.revision)||0,Number(saved?.updatedAt)||0,saved?.stops?.length||0,saved?.track?.length||0].join('|');if(awardQualityScoreCache.has(key))return awardQualityScoreCache.get(key);const score=routeQualityData(saved).score;if(awardQualityScoreCache.size>=5000)awardQualityScoreCache.clear();awardQualityScoreCache.set(key,score);return score;
  }
  function awardIsFinishedRoute(saved){return Number(saved?.startedAt)>0&&Number(saved?.endedAt)>=Number(saved?.startedAt);}
  function awardConfirmedPackageCount(saved){if(!awardIsFinishedRoute(saved)||!(saved.stops?.length))return 0;const packageStats=routePackageStats(saved),total=Number(packageStats.total);return packageStats.complete&&Number.isInteger(total)&&total>=0?total:0;}
  function awardQualifyingToteCount(saved){
    if(!awardIsFinishedRoute(saved))return 0;const start=Number(saved.startedAt),end=Number(saved.endedAt),stopCount=saved.stops?.length||0,checkpoints=new Set();(saved.totes||[]).forEach(tote=>{const timestamp=Number(tote?.timestamp),rawAfterStop=tote?.afterStop;if(rawAfterStop==null||(typeof rawAfterStop==='string'&&!rawAfterStop.trim()))return;const afterStop=Number(rawAfterStop);if(Number.isFinite(timestamp)&&timestamp>=start&&timestamp<=end&&Number.isInteger(afterStop)&&afterStop>=0&&afterStop<=stopCount)checkpoints.add(afterStop);});return checkpoints.size;
  }
  const RESCUE_AWARD_IDS = new Set(['helping-hand','rescue-regular','rescue-veteran','rescue-four-week','rescue-streak-three','rescue-streak-seven','rescue-heavy-lift','rescue-big-save','rescue-extra-mile']);
  const rescueRouteCache = new Map();
  let rescueOverviewCache = null, awardsReturnFocus = null;
  function rescueDayOrdinal(timestamp) {
    const date = new Date(Number(timestamp));
    return Number.isFinite(date.getTime()) ? Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000) : null;
  }
  function rescueWeekOrdinal(day) { return day - ((day + 3) % 7 + 7) % 7; }
  function rescueRouteSignature(saved) {
    const phases = (saved?.phases || []).map(phase => [phase.id,phase.type,phase.startedAt,phase.endedAt,phase.startStopIndex,phase.endStopIndex,phase.packagesAdded].join(':')).join('|');
    return `${routeCollectionSignature([saved])}:${Number(saved?.startedAt)||0}:${Number(saved?.endedAt)||0}:${new Date(saved?.startedAt).getTimezoneOffset()}:${new Date(saved?.endedAt).getTimezoneOffset()}:${saved?.trackBreakTimes?.length||0}:${saved?.pauses?.length||0}:${phases}`;
  }
  function completedRescueEntries(saved) {
    if (!awardIsFinishedRoute(saved)) return [];
    const routeId = String(saved.id ?? saved.startedAt), signature = rescueRouteSignature(saved), cached = rescueRouteCache.get(routeId);
    if (cached?.signature === signature) return cached.entries;
    const routeStart = Number(saved.startedAt), routeEnd = Number(saved.endedAt), phases = Array.isArray(saved.phases) ? saved.phases : [];
    const entries = [], seenPhases = new Set();
    phases.forEach((phase,index) => {
      if (phase?.type !== 'rescue') return;
      const phaseId = String(phase.id ?? `phase-${index}`);
      if (seenPhases.has(phaseId)) return;
      seenPhases.add(phaseId);
      const phaseStart = Math.max(routeStart, Number(phase.startedAt));
      const nextStart = Number(phases[index+1]?.startedAt), explicitEnd = Number(phase.endedAt);
      const phaseEnd = Math.min(routeEnd, explicitEnd > 0 ? explicitEnd : nextStart > phaseStart ? nextStart : routeEnd);
      if (!Number.isFinite(phaseStart) || !Number.isFinite(phaseEnd) || phaseEnd < phaseStart) return;
      const seenStops = new Set(), stops = (saved.stops || []).filter((stop,stopIndex) => {
        const timestamp = Number(stop?.timestamp), assigned = stop?.phaseId != null && String(stop.phaseId) !== '';
        if (!Number.isFinite(timestamp) || timestamp <= 0 || timestamp < phaseStart || timestamp > phaseEnd) return false;
        if (assigned ? String(stop.phaseId) !== phaseId : index < phases.length-1 && timestamp >= phaseEnd) return false;
        const key = stop.id != null && String(stop.id) ? `id:${stop.id}` : `time:${timestamp}:${stopIndex}`;
        if (seenStops.has(key)) return false;
        seenStops.add(key);return true;
      }).slice().sort((a,b) => Number(a.timestamp)-Number(b.timestamp));
      if (!stops.length) return;
      const firstStopAt = Number(stops[0].timestamp), lastStopAt = Number(stops.at(-1).timestamp), day = rescueDayOrdinal(firstStopAt);
      entries.push({id:`${routeId}:${phaseId}`,routeId,phaseId,label:String(phase.label||'Rescue'),startedAt:phaseStart,endedAt:phaseEnd,firstStopAt,lastStopAt,day,week:rescueWeekOrdinal(day),stops:stops.length,locations:stops.reduce((sum,stop)=>sum+stopLocations(stop),0),packages:optionalInteger(phase.packagesAdded),activeMs:Math.max(0,activeElapsedAt(saved,phaseEnd)-activeElapsedAt(saved,phaseStart)),distanceMeters:null,gpsEdges:0});
    });
    if (entries.length && saved.track?.length > 1) {
      const points = trackPointSlots(saved), breaks = new Set(trackBreakIndices(saved));
      const pauses = (saved.pauses || []).map(pause => [Number(pause?.startedAt),Number(pause?.endedAt)]).filter(([start,end])=>Number.isFinite(start)&&Number.isFinite(end)&&end>start);
      // Build trusted edge records once, then assign only edges wholly inside a
      // rescue's first-to-last delivery window. Transfers and gaps stay excluded.
      for (let index=1;index<points.length;index++) {
        const first = points[index-1], second = points[index], from = Number(first?.timestamp), to = Number(second?.timestamp);
        if (!first || !second || !Number.isFinite(from) || !Number.isFinite(to) || to <= from || breaks.has(index) || !heatTrackEdgeIsContinuous(first,second) || pauses.some(([start,end])=>start<to&&end>from)) continue;
        const entry = entries.find(item=>from>=item.firstStopAt&&to<=item.lastStopAt);
        if (!entry) continue;
        const distance = distanceM(first,second);
        if (!Number.isFinite(distance) || distance < 0) continue;
        entry.distanceMeters = (entry.distanceMeters ?? 0)+distance;entry.gpsEdges++;
      }
    }
    if (rescueRouteCache.size >= 2500 && !rescueRouteCache.has(routeId)) rescueRouteCache.delete(rescueRouteCache.keys().next().value);
    rescueRouteCache.set(routeId,{signature,entries});return entries;
  }
  function rescueStatsSnapshot(all, now=Date.now()) {
    const today = rescueDayOrdinal(now), byRoute = new Map();
    (all||[]).filter(saved=>awardIsFinishedRoute(saved)&&Number(saved.endedAt)<=now).forEach(saved=>{
      const id=String(saved.id??saved.startedAt), current=byRoute.get(id);
      if (!current || Number(saved.revision||0)>Number(current.revision||0) || Number(saved.revision||0)===Number(current.revision||0)&&Number(saved.updatedAt||0)>Number(current.updatedAt||0)) byRoute.set(id,saved);
    });
    const finished=[...byRoute.values()], key=`${today}:${finished.map(rescueRouteSignature).sort().join('~')}`;
    if (rescueOverviewCache?.key===key) return rescueOverviewCache.model;
    const entries=finished.flatMap(completedRescueEntries).filter(entry=>entry.endedAt<=now).sort((a,b)=>a.endedAt-b.endedAt||a.id.localeCompare(b.id));
    const days=new Map(),weeks=new Map();let weeklyFourAt=null;
    entries.forEach(entry=>{
      const day=days.get(entry.day)||{day:entry.day,count:0,at:entry.endedAt};day.count++;day.at=Math.min(day.at,entry.endedAt);days.set(entry.day,day);
      const week=weeks.get(entry.week)||{week:entry.week,count:0,at:entry.endedAt};week.count++;week.at=entry.endedAt;weeks.set(entry.week,week);
      if (week.count>=4&&weeklyFourAt==null) weeklyFourAt=entry.endedAt;
    });
    const orderedDays=[...days.values()].sort((a,b)=>a.day-b.day);let longestStreak=0,run=0,previous=null,runTimes=[],streakThreeAt=null,streakSevenAt=null;
    orderedDays.forEach(day=>{
      const continued=previous!=null&&day.day===previous+1;run=continued?run+1:1;runTimes=continued?[...runTimes.slice(-6),day.at]:[day.at];longestStreak=Math.max(longestStreak,run);previous=day.day;
      if(run>=3){const earnedAt=Math.max(...runTimes.slice(-3));streakThreeAt=streakThreeAt==null?earnedAt:Math.min(streakThreeAt,earnedAt);}
      if(run>=7){const earnedAt=Math.max(...runTimes.slice(-7));streakSevenAt=streakSevenAt==null?earnedAt:Math.min(streakSevenAt,earnedAt);}
    });
    const currentStreak=previous!=null&&(previous===today||previous===today-1)?run:0,weekStart=rescueWeekOrdinal(today);
    const biggest=entries.slice().sort((a,b)=>b.stops-a.stops||b.locations-a.locations||a.endedAt-b.endedAt)[0]||null;
    const mapped=entries.filter(entry=>entry.distanceMeters!=null),farthest=mapped.slice().sort((a,b)=>b.distanceMeters-a.distanceMeters||a.endedAt-b.endedAt)[0]||null;
    const firstMeeting=predicate=>entries.find(predicate)?.endedAt??null;
    const model={entries,total:entries.length,days:days.size,thisWeek:weeks.get(weekStart)?.count||0,bestWeek:Math.max(0,...[...weeks.values()].map(week=>week.count)),weekStart,currentStreak,longestStreak,biggest,farthest,totalStops:entries.reduce((sum,item)=>sum+item.stops,0),totalLocations:entries.reduce((sum,item)=>sum+item.locations,0),totalActiveMs:entries.reduce((sum,item)=>sum+item.activeMs,0),knownPackages:entries.filter(item=>item.packages!=null).length,totalPackages:entries.reduce((sum,item)=>sum+(item.packages??0),0),mappedRescues:mapped.length,totalDistanceMeters:mapped.reduce((sum,item)=>sum+item.distanceMeters,0),milestones:{weeklyFourAt,streakThreeAt,streakSevenAt,stops25At:firstMeeting(item=>item.stops>=25),stops50At:firstMeeting(item=>item.stops>=50),distance10MilesAt:firstMeeting(item=>item.distanceMeters>=16093.44)}};
    rescueOverviewCache={key,model};return model;
  }
  function rescueAchievementDefinitions(model) {
    const distance=model.farthest?.distanceMeters||0;
    return [
      {id:'rescue-four-week',icon:'R4',title:'Four to the Rescue',detail:'Complete 4 rescue phases in one Monday–Sunday week. Every rescue must include a logged stop.',tier:'silver',value:model.bestWeek,target:4,unit:'rescues in one week',unlockedAt:model.milestones.weeklyFourAt,requirementText:'4 completed rescues in one Mon–Sun week · dated by first rescue stop'},
      {id:'rescue-streak-three',icon:'R3',title:'Always There',detail:'Complete rescue work on 3 consecutive calendar dates.',tier:'gold',value:model.longestStreak,target:3,unit:'consecutive rescue days',unlockedAt:model.milestones.streakThreeAt,requirementText:'A completed rescue on each of 3 consecutive calendar dates'},
      {id:'rescue-streak-seven',icon:'R7',title:'A Week of Backup',detail:'Complete rescue work on 7 consecutive calendar dates.',tier:'legendary',value:model.longestStreak,target:7,unit:'consecutive rescue days',unlockedAt:model.milestones.streakSevenAt,requirementText:'A completed rescue on each of 7 consecutive calendar dates'},
      {id:'rescue-heavy-lift',icon:'R25',title:'Heavy Lift',detail:'Finish 25 logged stops in one rescue phase.',tier:'gold',value:model.biggest?.stops||0,target:25,unit:'stops in one rescue',unlockedAt:model.milestones.stops25At},
      {id:'rescue-big-save',icon:'R50',title:'The Big Save',detail:'Finish 50 logged stops in one rescue phase.',tier:'elite',value:model.biggest?.stops||0,target:50,unit:'stops in one rescue',unlockedAt:model.milestones.stops50At},
      {id:'rescue-extra-mile',icon:'R10',title:'Going the Extra Mile',detail:'Record 10 miles (16.1 km) of continuous GPS trail between the first and last stops of one rescue. Transfer travel and GPS gaps are excluded.',tier:'elite',value:distance/1609.344,target:10,unit:'recorded rescue miles',digits:1,unlockedAt:model.milestones.distance10MilesAt,metricText:`${formatDistance(distance)} / ${formatDistance(16093.44)} in one rescue`,remainingText:`${formatDistance(Math.max(0,16093.44-distance))} more recorded trail needed in one rescue`,requirementText:'10 mi / 16.1 km recorded between the first and last rescue stops · no transfer travel or GPS gaps'}
    ];
  }
  function renderRescueStats(all) {
    const card=$('#rescueStats');if(!card)return;
    const model=rescueStatsSnapshot(all),weekly=Math.min(4,model.thisWeek),summary=$('#rescueStatsSummary'),count=$('#rescueStatsTotal'),metrics=$('#rescueStatsMetrics'),records=$('#rescueStatsRecords'),week=$('#rescueStatsWeek');
    card.dataset.state=model.total?'complete':'empty';
    if(count)count.textContent=model.total.toLocaleString();
    if(summary)summary.textContent=model.total?`Extra help across ${model.days.toLocaleString()} rescue day${model.days===1?'':'s'}. Every completed rescue counts.`:'Your rescue story starts with one finished rescue and a logged stop.';
    if(week)week.innerHTML=`<div><span>THIS WEEK · MON–SUN</span><b>${model.thisWeek.toLocaleString()} <small>/ 4 rescues</small></b></div><div class="rescue-week-steps" role="progressbar" aria-label="Rescues this Monday to Sunday week" aria-valuemin="0" aria-valuemax="4" aria-valuenow="${weekly}" aria-valuetext="${model.thisWeek} completed rescues this week, milestone of 4">${Array.from({length:4},(_,index)=>`<i class="${index<weekly?'complete':''}" aria-hidden="true"></i>`).join('')}</div><p>${model.thisWeek>=4?'Four-rescue week reached':`${4-weekly} more for a four-rescue week`}</p>`;
    const metric=(label,value,note)=>`<div><span>${label}</span><strong>${value}</strong><small>${note}</small></div>`;
    const activeMinutes=Math.floor(model.totalActiveMs/60000),activeTime=`${Math.floor(activeMinutes/60).toLocaleString()}h ${activeMinutes%60}m`;
    if(metrics)metrics.innerHTML=metric('STOPS / LOCATIONS',`${model.totalStops.toLocaleString()} / ${model.totalLocations.toLocaleString()}`,'Rescue phases only')+metric('ACTIVE RESCUE TIME',activeTime,'Saved breaks excluded')+metric('PLANNED PACKAGES',model.knownPackages?model.totalPackages.toLocaleString():'—',`Entered for ${model.knownPackages} of ${model.total} rescues`)+metric('RECORDED DELIVERY TRAIL',model.mappedRescues?formatDistance(model.totalDistanceMeters):'—',`${model.mappedRescues} of ${model.total} rescues have usable GPS`);
    const record=(label,value,note,icon,entry)=>`<div class="rescue-record"><span class="rescue-record-icon" aria-hidden="true">${icon}</span><div><span>${label}</span><b>${value}</b><small>${note}</small>${entry?`<button type="button" class="rescue-record-route view-route" data-id="${escapeHtml(entry.routeId)}" aria-label="Open route for ${label.toLowerCase()} on ${escapeHtml(dateLabel(entry.firstStopAt))}">Open route <span aria-hidden="true">›</span></button>`:''}</div></div>`;
    if(records)records.innerHTML=record('RESCUE DAY STREAK',`${model.currentStreak} current · ${model.longestStreak} best`,'Consecutive calendar dates','↗')+record('BIGGEST RESCUE',model.biggest?`${model.biggest.stops} stops · ${model.biggest.locations} locations`:'—',model.biggest?escapeHtml(dateLabel(model.biggest.firstStopAt)):'Finish a rescue to set your first record','▣',model.biggest)+record('LONGEST RESCUE TRAIL',model.farthest?formatDistance(model.farthest.distanceMeters):'—',model.farthest?escapeHtml(dateLabel(model.farthest.firstStopAt)):'GPS between rescue stops is needed','⌁',model.farthest);
  }
  function awardHasGenuineRescue(saved){return awardIsFinishedRoute(saved)&&routePhaseStats(saved).some(phase=>phase.type==='rescue'&&phase.stops>=1&&(phase.stops>=3||phase.duration>=15*60*1000));}
  function awardSeasonKey(saved){const month=new Date(saved.startedAt).getMonth();return month===11||month<=1?'winter':month<=4?'spring':month<=7?'summer':'fall';}
  function awardAreaTimeline(entries){
    const progress=new Map();(entries||[]).slice().sort((a,b)=>Number(a.endedAt)-Number(b.endedAt)).forEach(entry=>{const areaId=String(entry?.areaId||''),day=String(entry?.day||''),endedAt=Number(entry?.endedAt);if(!areaId||!day||!Number.isFinite(endedAt))return;const current=progress.get(areaId)||{id:areaId,count:0,days:new Set(),at10:null,at50:null};if(current.days.has(day))return;current.days.add(day);current.count++;if(current.count>=10&&!current.at10)current.at10=endedAt;if(current.count>=50&&!current.at50)current.at50=endedAt;progress.set(areaId,current);});const results=[...progress.values()],best=results.slice().sort((a,b)=>b.count-a.count||String(a.id).localeCompare(String(b.id)))[0]||null,unlockedAt=target=>{const values=results.map(area=>area[`at${target}`]).filter(Number.isFinite);return values.length?Math.min(...values):null;};return{results,best,unlockedAt};
  }
  function awardCumulativeDate(chronological,valueFor,target,routeEnd){let total=0;for(const saved of chronological){total+=Number(valueFor(saved))||0;if(total>=target)return routeEnd(saved);}return null;}
  function renderTimeBreakdownCard(saved,selector){const card=$(selector);if(!card)return null;const model=timeBreakdown(saved);card.hidden=false;card.innerHTML=window.RouteHeatTimeline.render(saved,model,{timeLabel});return model;}
  function renderLongStopReasonPrompt(){
    const api=window.RouteHeatDelays,panel=$('#longStopPrompt');if(!api||!panel)return;
    const now=Date.now(),visible=document.visibilityState==='visible'&&!routeFinishing&&!writerBlocked&&!document.querySelector('.modal.open')&&!!document.querySelector('#liveView.active,#driveView.active'),show=api.eligible(route,now,visible);
    panel.hidden=!show;if(!show)return;
    if(api.markPrompted(route,now))saveActiveRoute(true,true,'long-stop-prompt');
    const session=route.delaySession;$('#longStopPromptTitle').textContent=`Parked for delivery ${session.amazonStopNumber}?`;
    $('#longStopPromptCopy').textContent='If you’re parked for a delivery, you can add context. Traffic? No action needed. This does not complete a stop.';
  }
  function handleLongStopReasonClick(event){
    const button=event.target.closest('[data-delay-reason]');if(!button||!route||!ensureRouteWriter()||document.visibilityState!=='visible'||routeFinishing)return;
    if(!window.RouteHeatDelays?.choose(route,button.dataset.delayReason,Date.now())){renderLongStopReasonPrompt();return;}
    touchRoute(route);saveActiveRoute(true,true,'long-stop-reason');renderLongStopReasonPrompt();if(button.dataset.delayReason!=='skip')toast('Reason noted for this stop · you can correct it in History');
  }
  function renderLongStopReasonReport(saved,selector){const panel=$(selector);if(!panel||!window.RouteHeatDelays)return;panel.innerHTML=window.RouteHeatDelays.reportHtml(saved);panel.hidden=false;}
  function longStopReasonEditor(saved,stop){
    const api=window.RouteHeatDelays;if(!api)return'';const note=api.normalizeNote(stop.delayReason),label=note?api.reasons[note.code]:'Add reason';if(String(route?.id||'')===String(saved.id))return `<div class="stop-delay-editor"><div><button type="button" disabled>${escapeHtml(label)}</button><small>Finish this route before editing saved stop reasons.</small></div></div>`;
    return `<details class="stop-delay-editor"><summary>${escapeHtml(label)}</summary><div><label>Stop context<select aria-label="Reason for stop ${displayStopNumber(stop)}"><option value="">No reason</option>${Object.entries(api.reasons).map(([code,text])=>`<option value="${code}"${note?.code===code?' selected':''}>${escapeHtml(text)}</option>`).join('')}</select></label><button type="button" class="save-stop-delay" data-route-id="${escapeHtml(saved.id)}" data-stop-id="${escapeHtml(stop.id)}">Save reason</button><small>Changing a reason does not change stop timing.</small></div></details>`;
  }
  async function saveLongStopReasonEdit(button){
    const api=window.RouteHeatDelays,editor=button.closest('.stop-delay-editor'),value=editor?.querySelector('select')?.value,routeId=String(button.dataset.routeId||''),stopId=String(button.dataset.stopId||'');if(!api||value==null||button.disabled)return;
    if(String(route?.id||'')===routeId){toast('Finish this route before editing saved stop reasons.');return;}
    button.disabled=true;
    try{
      const result=await applyHistoryMutation(()=>{if(String(route?.id||'')===routeId)throw new Error('Finish this route before editing saved stop reasons.');const all=routes(),index=all.findIndex(item=>String(item.id)===routeId);if(index<0)throw new Error('Saved route is no longer available.');const saved=cloneRouteData(all[index]),stop=saved.stops.find(item=>String(item.id)===stopId);if(!stop)throw new Error('Stop is no longer available.');if(!api.edit(stop,value))throw new Error('Choose one of the listed reasons.');touchRoute(saved,true);all[index]=saved;return{saved,overrides:{[STORE]:JSON.stringify(all)}};},'stop-reason-edited');
      if(!result)return;const saved=result.saved;window.dispatchEvent(new CustomEvent('routeheat:route-saved',{detail:{route:saved,source:'stop-reason'}}));renderHistory();
      if(String(detailRoute?.id)===routeId){detailRoute=saved;const latest=saved.stops.find(item=>String(item.id)===stopId),summary=editor?.querySelector('summary');if(summary)summary.textContent=latest?.delayReason?api.reasons[latest.delayReason.code]:'Add reason';if(editor)editor.open=false;renderLongStopReasonReport(saved,'#detailDelayReasons');}
      if(String(reportRouteId)===routeId&&$('#reportModal')?.classList.contains('open'))showReport(saved.id);toast(value?'Stop reason saved':'Stop reason cleared');
    }catch(error){toast(error?.message||'Reason could not be saved. Please retry.');}finally{if(button.isConnected)button.disabled=false;}
  }
  function longStopReasonShareText(saved){const data=window.RouteHeatDelays?.summary(saved);return data?.taggedStops?`\nStop context: ${data.rows.map(row=>`${row.label} ${row.stops}`).join(' · ')} · ${data.taggedStops}/${data.totalStops} stops tagged. Reasons are notes, not measured causes of delay.`:'';}

  function renderRouteQualityCard(saved,selector,quality=routeQualityData(saved)){const card=$(selector);if(!card)return null;card.hidden=false;card.dataset.quality=quality.level;card.innerHTML=`<h3>Route Quality Review · ${quality.score}/100</h3><p>${quality.level[0].toUpperCase()+quality.level.slice(1)} data completeness. Every saved stop remains in performance totals.</p><div class="route-quality-checks">${quality.checks.map(item=>`<div>${escapeHtml(item)}</div>`).join('')}</div><button type="button" class="open-route-quality" data-route-id="${escapeHtml(String(saved.id))}">Review GPS and timing</button>`;return quality;}
  function renderRouteQualityReview(saved,quality=routeQualityData(saved)){const card=$('#routeQualityReview'),score=$('#routeQualityReviewScore'),summary=$('#routeQualityReviewSummary'),checks=$('#routeQualityChecks');if(card){card.hidden=false;card.dataset.quality=quality.level;}if(score)score.textContent=`${quality.score}/100`;if(summary)summary.textContent=`${quality.level[0].toUpperCase()+quality.level.slice(1)} data completeness · every saved stop remains in totals`;if(checks)checks.innerHTML=quality.checks.map(item=>`<div>${escapeHtml(item)}</div>`).join('');return quality;}
  function smartCoachInsight(saved,eta){
    if(!saved)return{tone:'neutral',title:'Ready when you are',text:'Start a route to unlock live coaching.'};if(saved.pausedAt)return{tone:'neutral',title:'Pace clock paused',text:'Resume when you are safely ready to continue.'};const completed=saved.stops?.length||0;if(!completed)return{tone:'neutral',title:'Settle into the route',text:saved.ghostRun?'Your real-route Ghost is ready after the first stop.':'Complete a few stops to build a reliable pace signal.'};
    const intervals=stopIntervalStats(saved),recent=intervals.values.slice(-5),recentPace=recent.length?pace(recent.reduce((sum,value)=>sum+value,0)/recent.length):0,elapsed=activeMs(saved),overall=completed&&elapsed?pace(elapsed/completed):0,ghost=buildGhostDeltaModel(saved),remaining=eta?.remaining||0;
    if(ghost&&ghost.todayStop>=5&&ghost.state==='behind')return{tone:'warning',title:'Ghost gap to recover',text:`A steady ${formatGhostGap(Math.abs(ghost.deltaNow))} gain brings you back to even.`};
    if(recentPace&&overall&&recentPace>=overall*1.12)return{tone:'positive',title:'Momentum building',text:`Your last ${recent.length} intervals are running ${Math.abs(recentPace-overall).toFixed(1)}/hr faster than today’s average.`};
    if(recentPace&&overall&&recentPace<=overall*.86)return{tone:'warning',title:'Protect the rhythm',text:`Your last ${recent.length} intervals eased ${Math.abs(overall-recentPace).toFixed(1)}/hr below today’s average.`};
    if(ghost&&ghost.state==='ahead')return{tone:'positive',title:'Ahead of your Ghost',text:`You have ${formatGhostGap(ghost.deltaNow)} in hand; keep the same rhythm.`};
    if(!remaining)return{tone:'positive',title:'Plan complete',text:'The planned stop total is covered. Finish when safely parked.'};
    return{tone:'neutral',title:'Pace is holding',text:`ETA ${eta?.label||'is still building'} · ${eta?.confidence||'low'} confidence.`};
  }
  function resolvedTheme(){return themePreference==='auto'?(matchMedia('(prefers-color-scheme:light)').matches?'sunlight':'dark'):themePreference==='light'?'sunlight':'dark';}
  function resolvedAppTheme(){return APP_THEMES.has(appThemePreference)?appThemePreference:'default';}
  function applyAppTheme(){
    const theme=resolvedAppTheme(),palette=APP_THEME_PALETTES[theme]||APP_THEME_PALETTES.default,root=document.documentElement,themes=[...APP_THEMES],legacy=['routeheat','neon','sunset','blueprint','signal','standard','contrast','muted'];
    root.dataset.appTheme=theme;delete root.dataset.mapTheme;
    [...themes,...legacy].forEach(value=>root.classList.remove(`map-theme-${value}`));
    ['accent','accent-strong','accent-2','accent-rgb','accent-2-rgb','on-accent','green','green2'].forEach(name=>root.style.removeProperty(`--${name}`));
    const mapVariables={fast:palette.fast,steady:palette.steady,slow:palette.slow,trail:palette.trail,tail:palette.tail,stop:palette.stop,'stop-edge':palette.stopEdge,multi:palette.multi,tote:palette.tote,rescue:palette.rescue,'repeat-low':palette.repeatLow,'repeat-mid':palette.repeatMid,'repeat-high':palette.repeatHigh,'density-low':palette.densityLow,'density-mid':palette.densityMid,'density-high':palette.densityHigh,'density-hot':palette.densityHot,'dwell-low':palette.dwellLow,'dwell-mid':palette.dwellMid,'dwell-high':palette.dwellHigh};
    Object.entries(mapVariables).forEach(([name,value])=>root.style.setProperty(`--map-${name}`,value));
    document.querySelectorAll('.leaflet-container').forEach(container=>{container.dataset.appTheme=theme;delete container.dataset.mapTheme;legacy.forEach(value=>container.classList.remove(`map-theme-${value}`));});
    document.querySelectorAll('#appThemeChoices button[data-app-theme]').forEach(button=>{const selected=button.dataset.appTheme===appThemePreference;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));});
    const status=$('#appThemeStatus');if(status)status.textContent=`${palette.label} · ${palette.description}. Streets and labels stay familiar.`;
  }
  function refreshAppThemeLayers(){
    const palette=mapPalette();
    if(userMarker?.setStyle)userMarker.setStyle({color:palette.stopEdge,fillColor:palette.stop});
    if(route&&routeLayer)drawRoute();
    if(zoneMap&&($('#heatView')?.classList.contains('active')||$('#heatMapCard')?.classList.contains('map-fullscreen')))scheduleHeatMapRender(0);
    if(deliveryYearMap&&deliveryYearModelState)renderDeliveryYear($('#deliveryYearScrubber')?.value||1000,{force:true});
    if(familyProfileMap&&activeFamilyProfile)drawFamilyProfileMap(activeFamilyProfile);
    if(routeQualityMap&&activeQualityRoute)drawRouteQualityMap(activeQualityRoute,routeQualityData(activeQualityRoute));
    if(historyMap&&historyReplayLayer&&detailRoute){stopReplay('App theme updated');historyReplayLayer.clearLayers();replayCursor=null;if(replayIndex)seekReplay(replayIndex,{pan:false,status:'App theme updated'});else routeEvents(detailRoute).forEach(event=>drawSavedEvent(detailRoute,event,historyReplayLayer));}
    [map,zoneMap,historyMap,stopLocationMap,reportMap,deliveryAreaMap,deliveryYearMap,familyProfileMap,routeQualityMap].forEach(instance=>instance?.invalidateSize());
  }
  const applyMapTheme=applyAppTheme;
  const refreshMapThemeLayers=refreshAppThemeLayers;
  function applyTheme(){const theme=resolvedTheme();document.documentElement.dataset.theme=theme;const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=theme==='sunlight'?'#edf2f5':'#080f16';document.querySelectorAll('#themeChoices button').forEach(button=>button.classList.toggle('active',button.dataset.theme===themePreference));applyAppTheme();}
  function writeActiveRouteLocal(raw){
    // Never evict a different route or the user's entire history in order to
    // make room for a mirror. The independent IndexedDB transaction is next.
    try{localStorage.setItem(ACTIVE_ROUTE_STORE,raw);return localStorage.getItem(ACTIVE_ROUTE_STORE)===raw;}catch{return false;}
  }
  let fieldAction=null;
  function describeFieldStop(stop){return 'Stop '+displayStopNumber(stop)+' · '+stopLocations(stop)+' loc'+(stop.packageCount==null?'':' · '+stop.packageCount+' pkg');}
  function beginFieldAction(label,eventId=null){
    if(!route)return;
    fieldAction={routeId:String(route.id),label,eventId,state:'pending',attempt:0};
    renderFieldAction();
  }
  function renderFieldAction(){
    const row=$('#driveLastAction'),text=$('#driveLastActionText'),undo=$('#driveLastActionUndo');
    if(!row||!text||!undo)return;
    const valid=!!(route&&fieldAction&&fieldAction.routeId===String(route.id));
    row.hidden=!valid;
    if(!valid){undo.hidden=true;return;}
    const status=practice?'Practice only':fieldAction.state==='saved'?'Saved on device':fieldAction.state==='error'?'Not saved · keep app open; retry while parked':'Saving on device…';
    const label=fieldAction.label+' · '+status;
    if(text.textContent!==label)text.textContent=label;
    row.dataset.state=fieldAction.state;
    undo.hidden=!(currentUndo&&fieldAction.eventId!=null&&String(currentUndo.eventId)===String(fieldAction.eventId)&&String(currentUndo.routeId)===String(route.id)&&Number(currentUndo.expiresAt)>Date.now());
  }
  function settleFieldWrite(action,attempt,ok){
    if(!action||action!==fieldAction||!route||String(route.id)!==action.routeId)return;
    if(ok)action.state='saved';
    else if(action.state!=='saved'&&attempt===action.attempt)action.state='error';
    renderFieldAction();
    shiftGlance?.status();
  }
  // Geometry is normally append-only, but imports, repairs and undo can alter
  // earlier fixes, including in place. Verify every source coordinate/time
  // against its packed block before reusing bytes. A weak key and size cap
  // keep this an optional in-memory accelerator, never a recovery source.
  const saveTrailBlocks=new WeakMap(),saveBlockSize=128,emptySaveSlot=Symbol();
  function packedSavePoint(raw){
    if(raw==null)return null;
    const p=trackPoint(raw);return p?[+p.lat.toFixed(6),+p.lng.toFixed(6),Math.round(Number(p.timestamp)||Date.now())]:null;
  }
  function packedSaveTrail(track){
    if(track.length<256||track.length>24000)return JSON.stringify(track.map(packedSavePoint));
    let blocks=saveTrailBlocks.get(track);if(!blocks){blocks=[];saveTrailBlocks.set(track,blocks);}
    const pieces=[];
    for(let i=0,b=0;i<track.length;i+=saveBlockSize,b++){
      const n=Math.min(saveBlockSize,track.length-i),old=blocks[b];let same=old?.length===n&&!old.volatile;
      if(same)for(let j=0,k=0;j<n;j++,k+=3){const p=track[i+j],a=Array.isArray(p);
        if((p==null?emptySaveSlot:a?p[0]:p.lat)!==old.values[k]||(p==null?null:a?p[1]:p.lng)!==old.values[k+1]||(p==null?null:a?p[2]:p.timestamp)!==old.values[k+2]){same=false;break;}
      }
      if(!same){
        const values=[],packed=[];let volatile=false;
        for(let j=0;j<n;j++){const raw=track[i+j],p=raw==null?null:trackPoint(raw);
          packed.push(packedSavePoint(raw));
          if(raw==null)values.push(emptySaveSlot,null,null);
          else {values.push(p.lat,p.lng,p.timestamp);if(!Number(p.timestamp))volatile=true;}
        }
        blocks[b]={length:n,values,volatile,text:JSON.stringify(packed).slice(1,-1)};
      }
      pieces.push(blocks[b].text);
    }
    blocks.length=pieces.length;return '['+pieces.join(',')+']';
  }
  function serializeActiveRoute(saved){
    if(!saved)return null;
    // Preserve the previous serializer's exact field order and bytes; don't
    // search/replace a placeholder that might also occur in user-provided data.
    const track=saved.track||[];
    if(track.length<256||track.length>24000)return JSON.stringify({...saved,track:track.map(packedSavePoint)});
    const first=Object.create(null),last=Object.create(null);let target=first;
    for(const key of Object.keys(saved)){if(key==='track')target=last;else target[key]=saved[key];}
    const left=JSON.stringify(first).slice(1,-1),right=JSON.stringify(last).slice(1,-1);
    return '{'+(left?left+',':'')+'"track":'+packedSaveTrail(track)+(right?','+right:'')+'}';
  }
  async function flushActiveCommit(raw,reason='active-route',checkpoint=false,logicalClock=null){
    const token=writerToken,isCurrent=token?()=>{const lease=readRouteWriter();return !readOnlyUntilReload&&!writerBlocked&&lease?.tabId===TAB_ID&&lease.token===token;}:null;
    if(!durableStorageInit)durableStorageInit=initDurableStorage();await durableStorageInit;if(isCurrent&&!isCurrent())return {committed:false,reason:'writer-changed'};if(typeof durableStorage?.commitActive==='function')return durableStorage.commitActive(raw,{reason,logicalClock:logicalClock??durableLogicalClock({[ACTIVE_ROUTE_STORE]:raw}),activeCheckpoint:checkpoint,isCurrent});return flushDurableCommit(reason,{[ACTIVE_ROUTE_STORE]:raw},checkpoint);
  }
  function saveActiveRoute(immediate=false,checkpoint=false,reason='active-route'){
    if(route&&/undone|deleted|edited|missed|corrected|rescue|swept|recovered/.test(reason))runMoment('reconcile');
    if(routeFinishing&&!String(reason).startsWith('route-finish'))return;
    if(!route){if(!writerToken||writerBlocked||readOnlyUntilReload||readRouteWriter()?.token!==writerToken)return;clearTimeout(activeSaveTimer);activeSaveTimer=null;latestActiveRaw=null;durableActiveRaw=null;try{localStorage.removeItem(ACTIVE_ROUTE_STORE);}catch{}void flushActiveCommit(null,'active-route-cleared',false).catch(()=>{});return;}
    const write=()=>{
      activeSaveTimer=null;if(!route||route.endedAt||!ownsRouteForWrite())return;
      const activeId=String(route.id),action=fieldAction?.routeId===activeId?fieldAction:null,attempt=action?++action.attempt:0;
      let raw;
      try {route.draftSavedAt=Date.now();raw=serializeActiveRoute(route);}
      catch{settleFieldWrite(action,attempt,false);setDurableStorageStatus({state:'error',message:'Device save failed · keep RouteHeat open and retry while parked.'});return;}
      latestActiveRaw=raw;const mirrored=writeActiveRouteLocal(raw);lastActiveMirrorAt=Date.now();
      if(mirrored){durableActiveRaw=raw;settleFieldWrite(action,attempt,true);}
      else if(action&&action.state!=='saved'){action.state='pending';renderFieldAction();}
      if(practice)return;
      const finishJournal=ok=>{
        // A superseded write may still confirm this exact action, but not a
        // different stop, a subsequent undo, or a later route.
        if(!route||String(route.id)!==activeId)return;
        if(ok&&latestActiveRaw===raw)durableActiveRaw=raw;
        if(!mirrored)settleFieldWrite(action,attempt,ok);
        if(!ok&&!mirrored&&latestActiveRaw===raw)setDurableStorageStatus({state:'error',message:'Not saved on this device. Keep RouteHeat open; retry while parked or export a backup. Internet is not required.'});
      };
      void flushActiveCommit(raw,mirrored?reason:reason+'-journal-only',checkpoint,routeLogicalTime(route))
        .then(result=>finishJournal(result?.committed===true),()=>finishJournal(false));
    };
    if(immediate){clearTimeout(activeSaveTimer);activeSaveTimer=null;write();return;}
    if(activeSaveTimer)return;const delay=Math.max(0,15000-(Date.now()-lastActiveMirrorAt));activeSaveTimer=setTimeout(write,delay);
  }
  function clearActiveRoute(skipDurable=false){clearTimeout(activeSaveTimer);activeSaveTimer=null;cancelRouteConnectionProbe();latestActiveRaw=null;durableActiveRaw=null;try{localStorage.removeItem(ACTIVE_ROUTE_STORE);}catch{}if(!skipDurable)void flushActiveCommit(null,'active-route-cleared',false).catch(()=>{});clearUniversalUndo();releaseRouteWriter();}
  function readActiveRoute(){try{const raw=latestActiveRaw??durableActiveRaw??localStorage.getItem(ACTIVE_ROUTE_STORE),saved=normalizeRouteData(parseStoredJson(raw,null));if(!saved||saved.endedAt||!saved.id||!saved.startedAt)return null;if(saved.driveExperience==='basic')return saved;saved.paceGoal=Math.max(1,Number(saved.paceGoal)||20);saved.plannedStops=saved.plannedStops==null?null:Math.max(0,Number(saved.plannedStops)||0);return saved;}catch(error){return null;}}
  function readRouteWriter(){try{const value=JSON.parse(localStorage.getItem(WRITER_STORE)||'null');return value&&typeof value==='object'?value:null;}catch{return null;}}
  const foreignWriterActive=value=>!!(value&&value.tabId!==TAB_ID&&Date.now()-Number(value.updatedAt||0)<WRITER_TTL_MS);
  function ownsRouteForWrite(){
    if(writerBlocked||readOnlyUntilReload||!writerToken)return false;
    const lease=readRouteWriter();return !!lease&&lease.tabId===TAB_ID&&lease.token===writerToken&&String(lease.routeId)===String(route?.id);
  }
  function heartbeatRouteWriter(){
    if(!route?.id||readOnlyUntilReload)return;const existing=readRouteWriter();if(!ownsRouteForWrite()){writerBlocked=true;if(!writerQuiet&&!$('#writerConflictModal')?.classList.contains('open'))openWriterConflict(null,route.id);return;}
    if(Date.now()-Number(existing.updatedAt)<5000&&!!existing.finishing===!!routeFinishing)return;
    const value={...existing,finishing:!!routeFinishing,clientId:writerClientId||existing.clientId,updatedAt:Date.now()};
    try{localStorage.setItem(WRITER_STORE,JSON.stringify(value));writerBlocked=false;}catch{}
  }
  function startWriterHeartbeat(){clearInterval(writerHeartbeatTimer);heartbeatRouteWriter();writerHeartbeatTimer=setInterval(heartbeatRouteWriter,10000);}
  const sameWriterLease=(a,b)=>!!(a&&b&&a.token&&a.tabId&&a.token===b.token&&a.tabId===b.tabId&&a.clientId===b.clientId&&String(a.routeId)===String(b.routeId));
  function claimRouteWriter(routeId,force=false,check=null){
    const existing=readRouteWriter();
    // Bind any asynchronous liveness check to precisely the lease we examined.
    // Never use proof about one document to displace its successor.
    if(check&&!sameWriterLease(existing,check.lease))return false;
    if(existing?.tabId!==TAB_ID&&existing?.finishing){
      if(check?.info?.priorPresent===true)return false;
      if((existing.clientId||foreignWriterActive(existing))&&!(check?.info?.priorPresent===false&&check.info.self)&&!(force&&check?.explicit&& !foreignWriterActive(existing)))return false;
    }
    if(!force&&existing?.tabId!==TAB_ID&&(existing?.clientId||foreignWriterActive(existing)))return false;
    const claim={version:1,tabId:TAB_ID,routeId:String(routeId||''),token:eventId('writer'),updatedAt:Date.now(),clientId:writerClientId};
    try{localStorage.setItem(WRITER_STORE,JSON.stringify(claim));const confirmed=readRouteWriter();if(confirmed?.tabId!==TAB_ID||confirmed?.token!==claim.token)return false;}catch{return false;}
    writerQuiet=false;writerToken=claim.token;writeWriterReceipt(claim);learnWriterClient();writerBlocked=false;return true;
  }
  function releaseRouteWriter(){clearInterval(writerHeartbeatTimer);writerHeartbeatTimer=null;const current=readRouteWriter();if(current?.tabId===TAB_ID&&current.token===writerToken)try{localStorage.removeItem(WRITER_STORE);}catch{}writerToken='';}
  function openWriterConflict(resume=null,routeId=null){
    pendingWriterTakeover={resume,routeId:String(routeId||route?.id||'')};const modal=$('#writerConflictModal'),summary=$('#writerConflictSummary');
    if(summary)summary.textContent='A different window holds the save lease, or this window has an older copy. Nothing was discarded. If you closed the other window, continue here while parked to load the latest saved stops.';
    if(modal){modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.classList.add('modal-scroll-locked');setTimeout(()=>$('#cancelWriterTakeover')?.focus(),0);}else toast('Route is active in another RouteHeat window');
  }
  function closeWriterConflict(){const modal=$('#writerConflictModal');if(modal){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');}if(!document.querySelector('.modal.open'))document.body.classList.remove('modal-scroll-locked');pendingWriterTakeover=null;}
  function reloadLatestDraft(){readOnlyUntilReload=true;writerBlocked=true;clearTimeout(activeSaveTimer);activeSaveTimer=null;window.RouteHeatLaunch?.markDraftRefresh?.();location.reload();}
  async function takeOverRouteWriter(){
    const pending=pendingWriterTakeover;if(!pending)return;
    const lease=readRouteWriter();let check=null;
    if(lease?.finishing&&lease.tabId!==TAB_ID){
      const info=lease.clientId?await writerClientInfo(lease.clientId):null;
      if(pending!==pendingWriterTakeover)return;
      if(info?.self)writerClientId=info.self;
      check={lease,info,explicit:true};
      if(info?.priorPresent||(!info&&foreignWriterActive(lease))){
        const copy=info?.priorPresent?'The other window is still finishing. Let it finish there, then reopen this window to load the saved route.':'The previous finish could not be verified. If the other window is closed, wait 90 seconds and retry here while parked.';
        $('#writerConflictSummary').textContent=copy;toast(copy);return;
      }
    }
    if(!claimRouteWriter(pending.routeId,true,check)){toast('Could not claim the current route. Nothing was discarded. Recheck the other window, then retry while parked.');return;}closeWriterConflict();reloadLatestDraft();
  }
  function ensureRouteWriter(){if(!route?.id)return true;if(ownsRouteForWrite()){heartbeatRouteWriter();return true;}writerBlocked=true;if(!readOnlyUntilReload&&!$('#writerConflictModal')?.classList.contains('open'))openWriterConflict(null,route.id);return false;}
  async function claimRecoveryWriter(id){
    const existing=readRouteWriter();
    if(!existing?.clientId||existing.tabId===TAB_ID)return claimRouteWriter(id);
    let receipt=null;try{receipt=JSON.parse(sessionStorage.getItem(WRITER_RECEIPT)||'null');}catch{}
    const sameSession=receipt?.token===existing.token&&receipt?.tabId===existing.tabId&&String(receipt?.routeId)===String(id)&&String(existing.routeId)===String(id);
    const info=await writerClientInfo(existing.clientId),now=readRouteWriter();
    if(!now||now.tabId===TAB_ID)return claimRouteWriter(id);
    if(!info||info.priorPresent||now.token!==existing.token||now.tabId!==existing.tabId)return false;
    // A copied sessionStorage token alone is never proof. A silent, frozen,
    // or merely backgrounded window must not lose ownership based on timeout.
    if(!sameSession&&foreignWriterActive(now))return false;
    writerClientId=info.self;return claimRouteWriter(id,true,{lease:existing,info});
  }
  function renderUniversalUndo(){
    renderFieldAction();
    const banner=$('#universalUndoBanner'),summary=$('#universalUndoSummary'),title=$('#universalUndoTitle');if(!banner)return;
    const active=!!(currentUndo&&route&&String(currentUndo.routeId)===String(route.id)&&Number(currentUndo.expiresAt)>Date.now());banner.hidden=!active;
    if(summary)summary.textContent=active?'Tap to undo · 30 second safety window':'';
    if(title)title.textContent=!active?'Undo route change':currentUndo.summary|| (currentUndo.kind==='deleted-stop'?'Undo removed stop':currentUndo.kind==='deleted-tote'?'Undo removed tote':currentUndo.kind==='tote'?'Undo tote marker':'Undo completed stop');
    if(active)$('#undoLastAction')?.setAttribute('aria-label',`${title?.textContent||'Undo last route change'}. Available for 30 seconds.`);
  }
  function clearUniversalUndo(){clearTimeout(undoExpiresTimer);undoExpiresTimer=null;currentUndo=null;try{localStorage.removeItem(UNDO_STORE);}catch{}const banner=$('#universalUndoBanner');if(banner)banner.hidden=true;renderFieldAction();}
  function setUniversalUndo(checkpoint){
    clearTimeout(undoExpiresTimer);currentUndo={version:1,routeId:String(route?.id||''),createdAt:Date.now(),expiresAt:Date.now()+30000,...checkpoint};const raw=JSON.stringify(currentUndo);
    try{localStorage.setItem(UNDO_STORE,raw);}catch{}renderUniversalUndo();startUndoWindowAnimation();undoExpiresTimer=setTimeout(clearUniversalUndo,Math.max(0,currentUndo.expiresAt-Date.now()));
  }
  function startUndoWindowAnimation(){const banner=$('#universalUndoBanner');if(!banner||!currentUndo)return;const remaining=Math.max(0,Number(currentUndo.expiresAt)-Date.now());banner.style.setProperty('--undo-window',`${remaining}ms`);banner.classList.remove('undo-counting');const token=currentUndo;requestAnimationFrame(()=>{if(currentUndo===token)banner.classList.add('undo-counting');});}
  function restoreUniversalUndo(){
    hideDeliveryFeedback();
    if(!currentUndo||!route||String(currentUndo.routeId)!==String(route.id)||Number(currentUndo.expiresAt)<=Date.now()){clearUniversalUndo();toast('Undo window expired');return;}
    if(!ensureRouteWriter())return;
    const checkpoint=currentUndo;
    if(checkpoint.kind==='stop'){
      const index=route.stops.findIndex(stop=>String(stop.id)===String(checkpoint.eventId));
      if(index<0){clearUniversalUndo();return;}
      const [removed]=route.stops.splice(index,1);
      if(route.deliveryFeedback?.pending)route.deliveryFeedback.pending=null;
      (route.corrections??=[]).push({id:eventId('correction'),type:'undo-stop',timestamp:Date.now(),stopId:removed.id,amazonStopNumber:displayStopNumber(removed)});
      route.amazon.nextStopNumber=Math.max(1,Number(checkpoint.amazonNextBefore)||displayStopNumber(removed));
      route.milestones=Array.isArray(checkpoint.milestonesBefore)?checkpoint.milestonesBefore:route.milestones;
      route.forecastSnapshots=(route.forecastSnapshots||[]).filter(item=>Number(item.capturedAt)<Number(checkpoint.createdAt));
      if(checkpoint.suggestionId){
        const suggestion=(route.autoSuggestions||[]).find(item=>String(item.id)===String(checkpoint.suggestionId));
        if(suggestion)suggestion.status='pending';
        pendingAutoSuggestion=suggestion||null;
      }
      if(String(route.autoDepartureGuard?.stopId||'')===String(removed.id))delete route.autoDepartureGuard;
      resequenceRoute(route);
      if(preparedStopMode()&&checkpoint.preparedBefore)window.RouteHeatPackages?.prepare(route,{packageCount:checkpoint.preparedBefore.packageCount,locationCount:checkpoint.preparedBefore.locationCount});
      if(removed.source==='auto')recordAutoTraining('undone',removed.serviceEstimateMs||0);
    }else if(checkpoint.kind==='tote'){
      const index=route.totes.findIndex(tote=>String(tote.id)===String(checkpoint.eventId));
      if(index<0){clearUniversalUndo();return;}
      route.totes.splice(index,1);
      route.currentToteNumber=Math.max(0,Number(checkpoint.currentToteBefore)||0);
      route.milestones=Array.isArray(checkpoint.milestonesBefore)?checkpoint.milestonesBefore:route.milestones;
      touchRoute(route);
    }else if(checkpoint.kind==='deleted-stop'){
      route.stops.splice(Math.max(0,Math.min(route.stops.length,Number(checkpoint.index)||0)),0,checkpoint.item);
      const amazonNumbers=new Map(Array.isArray(checkpoint.amazonNumbersBefore)?checkpoint.amazonNumbersBefore:[]);
      route.stops.forEach(stop=>{if(amazonNumbers.has(String(stop.id)))stop.amazonStopNumber=amazonNumbers.get(String(stop.id));});
      route.amazon.nextStopNumber=Math.max(1,Number(checkpoint.amazonNextBefore)||1);
      const phaseFirstStops=new Map(Array.isArray(checkpoint.phaseFirstStopsBefore)?checkpoint.phaseFirstStopsBefore:[]);
      route.phases.forEach(phase=>{if(phaseFirstStops.has(String(phase.id)))phase.firstStopId=phaseFirstStops.get(String(phase.id));});
      route.milestones=Array.isArray(checkpoint.milestonesBefore)?checkpoint.milestonesBefore:route.milestones;
      route.corrections=(route.corrections||[]).filter(item=>String(item.id)!==String(checkpoint.correctionId));
      if(checkpoint.suggestionStateBefore){
        const suggestion=(route.autoSuggestions||[]).find(item=>String(item.id)===String(checkpoint.suggestionStateBefore.id));
        if(suggestion)suggestion.status=checkpoint.suggestionStateBefore.status;
        pendingAutoSuggestion=suggestion?.status==='pending'?suggestion:null;
      }
      resequenceRoute(route);
    }else if(checkpoint.kind==='deleted-tote'){
      route.totes.splice(Math.max(0,Math.min(route.totes.length,Number(checkpoint.index)||0)),0,checkpoint.item);
      const toteNumbers=new Map(Array.isArray(checkpoint.toteNumbersBefore)?checkpoint.toteNumbersBefore:[]);
      route.totes.forEach(tote=>{if(toteNumbers.has(String(tote.id)))tote.number=toteNumbers.get(String(tote.id));});
      route.currentToteNumber=Math.max(0,Number(checkpoint.currentToteBefore)||0);
      route.milestones=Array.isArray(checkpoint.milestonesBefore)?checkpoint.milestonesBefore:route.milestones;
      route.corrections=(route.corrections||[]).filter(item=>String(item.id)!==String(checkpoint.correctionId));
      resequenceRoute(route);
    }else{
      clearUniversalUndo();
      return;
    }
    const restoredKind=checkpoint.kind;
    beginFieldAction(restoredKind==='tote'?'Tote marker undone':restoredKind==='stop'?'Stop '+(checkpoint.amazonNextBefore||'')+' undone':'Route edit undone');
    clearUniversalUndo();
    clearTimeout(undoTimer);
    if($('#autoUndo'))$('#autoUndo').hidden=true;
    resetDetector();
    drawRoute();
    renderLive();
    saveActiveRoute(true,true,'route-action-undone');
    toast(restoredKind==='deleted-stop'?'Stop restored':restoredKind==='deleted-tote'?'Tote restored':restoredKind==='tote'?'Tote marker undone':'Last completed stop undone');
  }
  function loadUniversalUndo(){
    const saved=parseStoredJson(localStorage.getItem(UNDO_STORE),null);if(!saved||Number(saved.expiresAt)<=Date.now()||!route||String(saved.routeId)!==String(route.id)){if(saved)clearUniversalUndo();return;}currentUndo=saved;renderUniversalUndo();startUndoWindowAnimation();undoExpiresTimer=setTimeout(clearUniversalUndo,Math.max(0,Number(saved.expiresAt)-Date.now()));
  }
  function workloadScore(saved){const stops=Math.max(1,saved?.stops?.length||0),locations=routeLocations(saved),extra=Math.max(0,locations-stops),multi=(saved?.stops||[]).filter(stop=>stopLocations(stop)>1).length,miles=trackDistance(saved)/1609.344,totes=(saved?.totes||[]).length;const score=Math.max(10,Math.min(100,Math.round(28+Math.min(27,extra/stops*55)+Math.min(17,multi/stops*55)+Math.min(20,miles/stops*42)+Math.min(8,totes/stops*45))));const label=score>=82?'Extreme':score>=65?'Heavy':score>=45?'Moderate':'Light';return{score,label,extra,multi,locations};}
  function comparisonFor(saved){const pool=historyComparableRoutes(saved);if(!pool.length)return null;const averages=pool.reduce((sum,item)=>{const duration=activeMs(item,item.endedAt||Date.now());sum.pace+=item.stops.length&&duration?pace(duration/item.stops.length):0;sum.load+=workloadScore(item).score;sum.locations+=routeLocations(item);return sum;},{pace:0,load:0,locations:0});averages.pace/=pool.length;averages.load/=pool.length;averages.locations/=pool.length;const duration=activeMs(saved,saved.endedAt||Date.now()),currentPace=saved.stops.length&&duration?pace(duration/saved.stops.length):0,currentLoad=workloadScore(saved).score;return{count:pool.length,paceDelta:currentPace-averages.pace,loadDelta:currentLoad-averages.load,locationDelta:routeLocations(saved)-averages.locations,familyMatched:!!saved.routeFamily?.id&&pool.every(item=>item.routeFamily?.id===saved.routeFamily.id)};}
  function ghostCurve(saved){return(saved?.stops||[]).map((stop,index)=>({elapsed:Number(stop.activeElapsed)||activeElapsedAt(saved,stop.timestamp),stops:index+1})).filter(point=>point.elapsed>=0).sort((a,b)=>a.stops-b.stops);}
  function selectGhostSnapshot(plannedStops,excludeId=null,options={}){
    const setup={...readGhostSetup(),...options,difficulty:normalizeGhostDifficulty(options.difficulty??readGhostSetup().difficulty)};if(setup.enabled===false)return null;
    const target=Math.max(1,Number(plannedStops)||1),nowHour=new Date().getHours(),history=setup.history??intelligenceHistory(),all=history.filter(saved=>String(saved.id)!==String(excludeId)&&saved.stops?.length>=5).map(saved=>{const duration=activeMs(saved,saved.endedAt||Date.now()),count=saved.stops.length,paceValue=duration?pace(duration/count):0,rawHour=Math.abs(new Date(saved.startedAt).getHours()-nowHour),hourDistance=Math.min(rawHour,24-rawHour);return{saved,duration,count,pace:paceValue,hourDistance};}).filter(item=>item.pace>0),areaId=String(setup.areaId||''),areaPool=areaId?all.filter(item=>routePrimaryDeliveryArea(item)?.id===areaId):[],familyId=String(setup.familyId||''),familyPool=familyId?all.filter(item=>item.saved.routeFamily?.id===familyId):[],tolerance=Math.max(15,Math.round(target*.4)),sizePool=all.filter(item=>Math.abs((item.saved.plannedStops||item.count)-target)<=tolerance),pool=(areaPool.length?areaPool:familyPool.length?familyPool:sizePool.length?sizePool:all).sort((a,b)=>a.pace-b.pace||b.saved.startedAt-a.saved.startedAt);
    if(!pool.length)return null;let chosen;
    if(setup.difficulty==='adaptive'){const recent=pool.slice().sort((a,b)=>b.saved.startedAt-a.saved.startedAt).slice(0,5),recentMedian=medianNumber(recent.map(item=>item.pace)),targetPace=Number(setup.paceGoal)>0?Number(setup.paceGoal):recentMedian||medianNumber(pool.map(item=>item.pace));chosen=pool.slice().sort((a,b)=>Math.abs(a.pace-targetPace)-Math.abs(b.pace-targetPace)||Math.abs((a.saved.plannedStops||a.count)-target)-Math.abs((b.saved.plannedStops||b.count)-target)||a.hourDistance-b.hourDistance)[0];}else{const percentile={cruise:.25,standard:.5,expert:.75,'personal-best':1}[setup.difficulty]??.5,targetPace=percentileNumber(pool.map(item=>item.pace),percentile);chosen=pool.slice().sort((a,b)=>Math.abs(a.pace-targetPace)-Math.abs(b.pace-targetPace)||Math.abs((a.saved.plannedStops||a.count)-target)-Math.abs((b.saved.plannedStops||b.count)-target)||a.hourDistance-b.hourDistance)[0];}
    if(setup.previewOnly)return{date:chosen.saved.startedAt,stopCount:chosen.count,pace:chosen.pace,difficultyLabel:GHOST_DIFFICULTY_LABELS[setup.difficulty]};
    const rank=Math.max(0,pool.findIndex(item=>item===chosen)),percentile=pool.length===1?100:Math.round(rank/(pool.length-1)*100),chosenArea=routePrimaryDeliveryArea(chosen.saved),sameArea=!!areaId&&chosenArea?.id===areaId,sameFamily=!!familyId&&chosen.saved.routeFamily?.id===familyId,difficultyLabel=GHOST_DIFFICULTY_LABELS[setup.difficulty];
    return{routeId:chosen.saved.id,date:chosen.saved.startedAt,stopCount:chosen.count,plannedStops:chosen.saved.plannedStops||chosen.count,duration:chosen.duration,pace:chosen.pace,rescueCount:routeRescuePhases(chosen.saved).length,curve:ghostCurve(chosen.saved),difficulty:setup.difficulty,difficultyLabel,comparableCount:pool.length,percentile,familyId:chosen.saved.routeFamily?.id||null,familyName:chosen.saved.routeFamily?familyDisplayName(chosen.saved.routeFamily):null,selectionReason:`${difficultyLabel} uses an actual ${sameArea?'same Delivery Area ':sameFamily?'similar GPS-pattern ':'comparable '}route near the ${percentile}th pace percentile.`};
  }
  function ghostElapsedAtStop(curve,stopNumber,preparedPoints=null){const points=preparedPoints||[{elapsed:0,stops:0},...(curve||[])].filter(point=>Number.isFinite(Number(point.elapsed))&&Number.isFinite(Number(point.stops))).sort((a,b)=>a.stops-b.stops),target=Math.max(0,Number(stopNumber)||0);if(!points.length||!target)return 0;let low=1,high=points.length;while(low<high){const middle=(low+high)>>>1;if(target<=points[middle].stops)high=middle;else low=middle+1;}if(low<points.length){const before=points[low-1],after=points[low],span=Math.max(.001,after.stops-before.stops),ratio=(target-before.stops)/span;return before.elapsed+(after.elapsed-before.elapsed)*Math.max(0,Math.min(1,ratio));}return points.at(-1).elapsed;}
  function ghostStopAtElapsed(curve,elapsed){const points=[{elapsed:0,stops:0},...(curve||[])].filter(point=>Number.isFinite(Number(point.elapsed))&&Number.isFinite(Number(point.stops))).sort((a,b)=>a.elapsed-b.elapsed),target=Math.max(0,Number(elapsed)||0);if(!points.length||!target)return 0;for(let index=1;index<points.length;index++){const before=points[index-1],after=points[index];if(target<=after.elapsed){const span=Math.max(1,after.elapsed-before.elapsed),ratio=(target-before.elapsed)/span;return before.stops+(after.stops-before.stops)*Math.max(0,Math.min(1,ratio));}}return points.at(-1).stops;}
  const formatGhostGap=value=>{const seconds=Math.round(Math.abs(Number(value)||0)/1000),hours=Math.floor(seconds/3600),minutes=Math.floor(seconds%3600/60),remainder=seconds%60;return hours?`${hours}h ${minutes}m`:minutes?`${minutes}m ${remainder}s`:`${remainder}s`;};
  // Prepare the saved curve once per tick; binary lookup keeps full-route Ghost comparisons cheap.
  function buildGhostDeltaModel(saved,now=saved?.endedAt||Date.now()){const ghost=saved?.ghostRun,curve=ghost?.curve||[];if(!saved||!ghost||!curve.length)return null;const preparedGhost=[{elapsed:0,stops:0},...curve].filter(point=>Number.isFinite(Number(point.elapsed))&&Number.isFinite(Number(point.stops))).sort((a,b)=>a.stops-b.stops),today=ghostCurve(saved),comparableStopCount=Math.min(today.length,Math.max(0,Math.floor(Number(ghost.stopCount)||curve.at(-1)?.stops||0))),series=[{stop:0,deltaMs:0,changeMs:0,trend:'steady'}];for(let stop=1;stop<=comparableStopCount;stop++){const todayElapsed=today[stop-1]?.elapsed??0,deltaMs=ghostElapsedAtStop(curve,stop,preparedGhost)-todayElapsed,changeMs=deltaMs-series.at(-1).deltaMs,trend=changeMs>=10000?'gained':changeMs<=-10000?'lost':'steady';series.push({stop,deltaMs,changeMs,trend});}const elapsed=activeMs(saved,now),todayStop=today.length,ghostStopNow=ghostStopAtElapsed(curve,elapsed),stopDelta=todayStop-ghostStopNow,deltaNow=series.at(-1)?.deltaMs||0,state=deltaNow>10000?'ahead':deltaNow<-10000?'behind':'even';let strongest=null,toughest=null;for(let end=2;end<series.length;end++){const start=Math.max(0,end-10),change=series[end].deltaMs-series[start].deltaMs,item={changeMs:change,startStop:series[start].stop,endStop:series[end].stop};if(!strongest||change>strongest.changeMs)strongest=item;if(!toughest||change<toughest.changeMs)toughest=item;}const latestTrend=series.at(-1)?.trend||'steady',description=!todayStop?'Your saved ghost is ready. Complete a stop to begin the comparison.':`Today has ${todayStop} completed stops. At the same active time the ghost was at ${ghostStopNow.toFixed(1)} stops. Today is ${formatGhostGap(deltaNow)} ${state==='ahead'?'ahead':state==='behind'?'behind':'from even'} at ${comparableStopCount} comparable stops.`;return{ghost,series,todayStop,ghostStopNow,stopDelta,deltaNow,state,latestTrend,strongest,toughest,comparableStopCount,description};}
  const ghostDeltaState=value=>Number(value)>10000?'ahead':Number(value)<-10000?'behind':'even';
  function renderGhostDeltaChart(model){const chart=$('#ghostChart');if(!chart||!model)return;const series=model.series,maxStop=Math.max(1,model.comparableStopCount,model.todayStop,Math.ceil(model.ghostStopNow)),left=36,right=326,zero=112,top=56,bottom=166,scale=Math.max(60000,...series.map(point=>Math.abs(point.deltaMs))),x=stop=>left+Math.max(0,Math.min(maxStop,stop))/maxStop*(right-left),y=delta=>zero-Math.max(-1,Math.min(1,delta/scale))*(zero-top),points=series.map(point=>`${x(point.stop).toFixed(1)},${y(point.deltaMs).toFixed(1)}`),area=`M${left},${zero} L${points.join(' L')} L${x(series.at(-1)?.stop||0).toFixed(1)},${zero} Z`,segments=series.slice(1).map((point,index)=>{const before=series[index],state=ghostDeltaState(point.deltaMs);return`<path class="ghost-delta-segment ${point.trend} ${state} ${state}-segment" d="M${x(before.stop).toFixed(1)} ${y(before.deltaMs).toFixed(1)} L${x(point.stop).toFixed(1)} ${y(point.deltaMs).toFixed(1)}"/>`;}).join(''),heat=series.slice(1).map(point=>{const state=ghostDeltaState(point.deltaMs);return`<rect class="ghost-heat ${point.trend} ${state}" x="${(x(point.stop-1)+1).toFixed(1)}" y="174" width="${Math.max(2,x(point.stop)-x(point.stop-1)-2).toFixed(1)}" height="7" rx="2"><title>Stop ${point.stop}: ${state}, ${point.trend}</title></rect>`;}).join(''),todayX=x(model.todayStop),ghostX=x(model.ghostStopNow),last=series.at(-1)||series[0];chart.classList.remove('ahead','behind','even');chart.classList.add(model.state);chart.dataset.state=model.state;chart.setAttribute('aria-label',model.description);chart.innerHTML=`<svg viewBox="0 0 340 190" aria-hidden="true"><path class="ghost-race-lane" d="M${left} 18H${right}M${left} 36H${right}"/><text class="ghost-axis-label" x="4" y="21">TODAY</text><text class="ghost-axis-label" x="4" y="39">GHOST</text><circle class="ghost-marker today ghost-current-marker ${model.state}" cx="${todayX.toFixed(1)}" cy="18" r="6"/><circle class="ghost-marker past ghost-saved-marker" cx="${ghostX.toFixed(1)}" cy="36" r="6"/><path class="ghost-grid" d="M${left} ${top}H${right}M${left} ${zero}H${right}M${left} ${bottom}H${right}"/><text class="ghost-axis-label" x="2" y="${top+3}">AHEAD</text><text class="ghost-axis-label" x="7" y="${zero+3}">EVEN</text><text class="ghost-axis-label" x="1" y="${bottom+3}">BEHIND</text><path class="ghost-delta-fill ${model.state}" d="${area}"/><path class="ghost-zero-line" d="M${left} ${zero}H${right}"/>${segments}<circle class="ghost-live-marker ${model.state}" cx="${x(last.stop).toFixed(1)}" cy="${y(last.deltaMs).toFixed(1)}" r="5"/>${heat}<text class="ghost-axis-label" x="${left}" y="188">0</text><text class="ghost-axis-label" x="${right-20}" y="188">${maxStop}</text></svg>`;}
  function renderGhostRun(){
    const card=$('#ghostCard');if(!card)return;const model=buildGhostDeltaModel(route);
    if(!model){card.hidden=true;if(ghostExpanded)closeGhostRun(false);return;}
    const difficulty=normalizeGhostDifficulty(model.ghost.difficulty);card.hidden=false;card.classList.remove('ahead','behind','even','ghost-ahead','ghost-behind','ghost-even',...Array.from(GHOST_DIFFICULTIES,value=>`ghost-${value}`));card.classList.add(model.state,`ghost-${model.state}`,`ghost-${difficulty}`);card.dataset.state=model.state;card.dataset.trend=model.latestTrend;card.dataset.difficulty=difficulty;
    const raceChip=$('#ghostRaceChip');if(raceChip){raceChip.classList.remove('ahead','behind','even');raceChip.classList.add(model.state);raceChip.dataset.state=model.state;}if($('#ghostRaceDelta'))$('#ghostRaceDelta').textContent=model.todayStop?`${formatGhostGap(model.deltaNow)} ${model.state==='even'?'from even':model.state}`:'Ready';
    $('#ghostToggle').setAttribute('aria-expanded',String(ghostExpanded));$('#ghostLabel').textContent=`${model.ghost.difficultyLabel||GHOST_DIFFICULTY_LABELS[difficulty]} GHOST · ${dateLabel(model.ghost.date)}`;const lead=Math.abs(model.stopDelta),leadCopy=lead<.05?'Running even right now':`${lead.toFixed(lead<10?1:0)} stop${Math.abs(lead-1)<.05?'':'s'} ${model.stopDelta>0?'ahead':'behind'} right now`;$('#ghostHeadline').textContent=model.todayStop?leadCopy:'Your actual past route is on the line';$('#ghostSubline').textContent=!model.todayStop?`${model.ghost.stopCount} stops · ${model.ghost.pace.toFixed(1)}/hr${model.ghost.familyName?` · ${model.ghost.familyName}`:''} · view while parked`:`${formatGhostGap(model.deltaNow)} ${model.state==='ahead'?'ahead':model.state==='behind'?'behind':'from even'} at ${model.comparableStopCount} comparable stops`;
    if(!ghostExpanded)return;$('#ghostRunDescription').textContent=`${model.description} ${model.ghost.selectionReason||''}`.trim();renderGhostDeltaChart(model);const stretch=item=>item&&Math.abs(item.changeMs)>=10000?`${formatGhostGap(item.changeMs)} ${item.changeMs>0?'gained':'lost'} · ${item.startStop}–${item.endStop}`:'Building after 5+ stops';$('#ghostMetrics').innerHTML=`<div><span>CURRENT GAP</span><b class="${model.state}">${formatGhostGap(model.deltaNow)} ${model.state}</b></div><div><span>GHOST NOW</span><b>${model.ghostStopNow.toFixed(1)} stops</b></div><div><span>REFERENCE</span><b>${model.ghost.difficultyLabel||GHOST_DIFFICULTY_LABELS[difficulty]} · real route</b></div><div><span>STRONGEST GAIN</span><b>${stretch(model.strongest)}</b></div><div><span>TOUGHEST STRETCH</span><b>${stretch(model.toughest)}</b></div>`;
  }
  function openGhostRun(){if(!route?.ghostRun){toast('Complete more routes to unlock Ghost Run');return;}ghostExpanded=true;const modal=$('#ghostRunModal');modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.classList.add('modal-scroll-locked');renderGhostRun();setTimeout(()=>$('#closeGhostRun').focus(),0);}
  function closeGhostRun(restoreFocus=true){ghostExpanded=false;const modal=$('#ghostRunModal');modal.classList.remove('open');modal.setAttribute('aria-hidden','true');$('#ghostToggle')?.setAttribute('aria-expanded','false');if(!document.querySelector('.modal.open'))document.body.classList.remove('modal-scroll-locked');if(restoreFocus)setTimeout(()=>$('#ghostToggle')?.focus(),0);}
  function ghostResultFor(saved){const model=buildGhostDeltaModel(saved,saved.endedAt||Date.now());if(!model||!model.comparableStopCount)return null;return{...model,result:model.state==='ahead'?'ahead':model.state==='behind'?'behind':'even',text:`${formatGhostGap(model.deltaNow)} ${model.state==='ahead'?'ahead':model.state==='behind'?'behind':'from even'} at ${model.comparableStopCount} comparable stops${model.todayStop!==model.ghost.stopCount?' · route sizes differ':''}`};}
  function keepDriveClear(){
    if(!route)return false;
    const s=route.delaySession;
    const parked=s?.stationary===true&&s.stationaryHits>=2&&s.lastAt&&Date.now()-s.lastAt>=0&&Date.now()-s.lastAt<=12000;
    return $('#driveView').classList.contains('active')||!parked;
  }
  function showMilestone(icon,title,detail){if(keepDriveClear())return;clearTimeout(milestoneTimer);const banner=$('#milestoneBanner');$('#milestoneIcon').textContent=icon;$('#milestoneTitle').textContent=title;$('#milestoneDetail').textContent=detail;banner.hidden=false;banner.setAttribute('aria-hidden','false');banner.classList.add('show');milestoneTimer=setTimeout(()=>{banner.classList.remove('show');banner.setAttribute('aria-hidden','true');banner.hidden=true;},3200);}
  function playAchievementSound(){return fieldAudio?.play(context=>{const now=context.currentTime+.04,master=context.createGain(),compressor=context.createDynamicsCompressor(),volume=soundVolume/100;compressor.threshold.setValueAtTime(-20,now);compressor.ratio.setValueAtTime(6,now);compressor.attack.setValueAtTime(.003,now);compressor.release.setValueAtTime(.28,now);master.gain.setValueAtTime(volume*.78,now);master.connect(compressor).connect(context.destination);[523.25,659.25,783.99,1046.5,1318.51].forEach((frequency,index)=>{const start=now+index*.105,end=start+.48,oscillator=context.createOscillator(),gain=context.createGain();oscillator.type=index<3?'triangle':'sine';oscillator.frequency.setValueAtTime(frequency,start);gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(index===4?.34:.25,start+.025);gain.gain.exponentialRampToValueAtTime(.0001,end);oscillator.connect(gain).connect(master);oscillator.start(start);oscillator.stop(end+.02);});return true;},{priority:0});}
  function hideAchievementCelebration(){clearTimeout(achievementTimer);achievementTimer=null;const overlay=$('#achievementCelebration');overlay.classList.remove('show');overlay.setAttribute('aria-hidden','true');delete overlay.dataset.awardId;if(achievementQueue.length)achievementTimer=setTimeout(showNextAchievement,280);}
  function showNextAchievement(){clearTimeout(achievementTimer);achievementTimer=null;if(!achievementQueue.length)return;for(let i=achievementQueue.length-1;i>=0;i--){const a=achievementQueue[i];if(a.routeKey!=null&&a.routeKey!==String(route?.id)||Date.now()-a.queuedAt>12000)achievementQueue.splice(i,1);}if(!achievementQueue.length||document.hidden||route?.pausedAt||route&&!deliveryFeedbackEnabled){achievementQueue.length=0;return;}if(keepDriveClear()){const badge=achievementQueue.at(-1);achievementQueue.length=0;const item={group:'streak',badge:'✦',eyebrow:'ACHIEVEMENT UNLOCKED',title:badge.title,detail:badge.detail,priority:3};if(deliveryFeedbackEnabled&&route&&!route.pausedAt&&$('#driveView').classList.contains('active')&&Date.now()-Number(badge.queuedAt||0)<=12000){window.RouteHeatMoments.present(document,String(route.id),item);rememberDriveRouteMoment(item);}return;}const badge=achievementQueue.shift(),overlay=$('#achievementCelebration'),tier=badge.tier||'gold';overlay.className=`achievement-celebration ${tier} show`;overlay.dataset.awardId=String(badge.id||'');overlay.setAttribute('aria-hidden','false');$('#achievementCelebrationArt').innerHTML=awardArt(badge,'detail');$('#achievementCelebrationKicker').textContent=badge.milestone?'ROUTE MILESTONE':'ACHIEVEMENT UNLOCKED';$('#achievementCelebrationTitle').textContent=badge.title;$('#achievementCelebrationDetail').textContent=badge.detail;overlay.querySelector('.achievement-celebration-card>small').textContent=badge.milestone?'Keep the momentum going':'Saved to your lifetime trophy case';playAchievementSound();vibrate([90,45,90,45,180,60,240]);achievementTimer=setTimeout(hideAchievementCelebration,3900);}
  function queueAchievements(items,delay=720){if(route&&studio12){const stop=route.stops.at(-1);runMoment('record',items.filter(Boolean).map(b=>({category:'records',id:'earned:'+b.id,title:b.title,detail:b.detail,value:b.icon,kind:'award',priority:87,at:Date.now(),stopId:stop?.id})),stop&&'delivery:'+stop.id);return;}items.filter(Boolean).forEach(item=>achievementQueue.push({...item,queuedAt:Date.now(),routeKey:route?String(route.id):null}));if(!items.length||achievementTimer||$('#achievementCelebration').classList.contains('show'))return;achievementTimer=setTimeout(showNextAchievement,delay);}
  function newAwardsBetween(before,after,liveOnly=false){const prior=new Set(before.unlocked.map(badge=>badge.id));return after.unlocked.filter(badge=>!prior.has(badge.id)&&(!liveOnly||LIVE_AWARD_IDS.has(badge.id)));}
  // Ordinary stop taps used to recalculate the entire trophy room twice.
  // Local badges can change only when this route crosses their threshold.
  // Account for lifetime totals separately, then let the original definitions
  // decide the actual winners (including deduplication and earlier records).
  const liveArchiveTotals=new WeakMap();
  function stopAwardChanges(history,before,after){
    const full=()=>newAwardsBetween(awardSnapshot([...history,before],true),awardSnapshot([...history,after],true),true);
    if(!history.length||history.some(s=>String(s.id)===String(after.id)))return full();
    let totals=liveArchiveTotals.get(history);
    const areaKey=s=>s.lat==null||s.lng==null?null:Math.round(s.lat/.01)+':'+Math.round(s.lng/.01);
    const add=(a,s)=>{
      a.stops++;a.locations+=stopLocations(s);
      if(stopLocations(s)>1)a.multi++;
      if(s.source==='auto')a.auto++;
      if(a.areas.size<25){const k=areaKey(s);if(k!==null)a.areas.add(k);}
    };
    if(!totals){
      totals={stops:0,locations:0,multi:0,auto:0,areas:new Set()};
      for(const saved of window.RouteHeatPackageInsights?.dedupeRoutes(history)||history)
        for(const s of saved.stops||[])add(totals,s);
      liveArchiveTotals.set(history,totals);
    }
    const progress=saved=>{const v={...totals,areas:new Set(totals.areas)};for(const s of saved.stops||[])add(v,s);return v;};
    const a=progress(before),b=progress(after),crosses=(name,marks)=>marks.some(m=>a[name]<m&&b[name]>=m);
    if(crosses('locations',[100,250,500,1000,5000])||crosses('stops',[1000,5000,10000,25000,50000,100000,250000])||
       crosses('multi',[1,25])||crosses('auto',[25])||(a.areas.size<25&&b.areas.size>=25))return full();
    // No live stop award uses the driven polyline: Explorer uses stop fixes.
    // Use copies so analytic normalization cannot mutate the active route.
    const single=r=>awardSnapshot([r],true);
    return newAwardsBetween(single(before),single(after),true).length?full():[];
  }
  function checkMilestones(suppressCelebration=false,history=intelligenceHistory(),actionAt=Date.now()){
    if(!route)return;
    const api=window.RouteHeatMoments,achieved=new Set(route.milestones||[]),count=route.stops.length,planned=route.plannedStops,notifications=[];
    const prior=api.archive(history,routeLocations,fastestHour),spot=api.stopsEvent(route,count,planned,achieved,prior);
    if(spot)notifications.push([spot.badge,spot.title,spot.detail]);
    if(count>0&&count%25===0&&!achieved.has('stop-interval-'+count)){achieved.add('stop-interval-'+count);notifications.push(['◆',count+' stops complete','Stop '+count+' is in the books']);}
    const lifetime=prior.priorLocations+routeLocations(route);
    for(const mark of [100,250,500,1000,2500,5000,10000])if(prior.priorLocations<mark&&lifetime>=mark&&!achieved.has('lifetime-'+mark)){achieved.add('lifetime-'+mark);notifications.push(['◎',mark.toLocaleString()+' lifetime locations','A RouteHeat milestone']);}
    const currentBest=fastestHour(route.stops).count;
    if(currentBest>=20&&currentBest>prior.fastHour&&!achieved.has('personal-hour')){achieved.add('personal-hour');notifications.push(['✦','New fastest hour',currentBest+' deliveries in a rolling hour']);}
    route.milestones=[...achieved];if(!notifications.length||Date.now()-actionAt>12000||document.hidden)return;
    const [badge,title,detail]=notifications[0];
    if($('#driveView').classList.contains('active')&&deliveryFeedbackEnabled){
      const item=spot||{badge,eyebrow:'ROUTE MILESTONE',title,detail,group:'milestone',priority:4};
      api.present(document,String(route.id),item);rememberDriveRouteMoment(item);return;
    }
    if(deliveryFeedbackEnabled&&!keepDriveClear()&&!suppressCelebration)queueAchievements([{id:'route-milestone',icon:badge,title,detail,tier:count>=200?'legendary':count>=100?'gold':'silver',milestone:true}],760);
  }
  // Match the existing geometry filter exactly. Imported or recovered routes
  // are scanned once; ordinary subsequent fixes only inspect the validated tip.
  // A replaced trail, edit revision, or explicit break invalidates the shortcut.
  const liveTrailTips=new WeakMap();
  function rememberTrailTip(r,last,invalidTail){
    const a=r.track,b=r.trackBreakTimes,tip={a,b,n:a?.length??0,nb:b?.length??0,first:a?.[0],tail:a?.at(-1),lastBreak:b?.at(-1),revision:r.revision,last,invalidTail};
    liveTrailTips.set(r,tip);return tip;
  }
  function readTrailTip(r){
    const a=r.track,b=r.trackBreakTimes,v=liveTrailTips.get(r);
    if(v&&v.a===a&&v.b===b&&v.n===(a?.length??0)&&v.nb===(b?.length??0)&&v.first===a?.[0]&&v.tail===a?.at(-1)&&v.lastBreak===b?.at(-1)&&v.revision===r.revision)return v;
    const slots=trackPointSlots(r),i=slots.findLastIndex(Boolean);
    return rememberTrailTip(r,i<0?null:slots[i],i>=0&&i<slots.length-1);
  }
  function recordTrackPoint(pos){
    if(!route||route.pausedAt||routeFinishing)return{accepted:false,recorded:false,reason:'inactive',point:null};
    const accuracy=Number(pos?.coords?.accuracy),timestamp=Number(pos?.timestamp)||Date.now(),point=normalizedMapPoint({lat:pos?.coords?.latitude,lng:pos?.coords?.longitude,timestamp,accuracy:Number.isFinite(accuracy)?accuracy:null,speed:Number.isFinite(Number(pos?.coords?.speed))?Number(pos.coords.speed):null,heading:Number.isFinite(Number(pos?.coords?.heading))?Number(pos.coords.heading):null});
    if(!point)return{accepted:false,recorded:false,reason:'unavailable',point:null};
    if(Number.isFinite(accuracy)&&accuracy>60)return{accepted:false,recorded:false,reason:'weak',point};
    const {last,invalidTail}=readTrailTip(route);
    if(last&&!route.breakTrackOnNextPoint&&implausibleTrackJump(last,point)){const diagnostics=route.gpsDiagnostics??={version:1,acceptedFixes:0,rejectedWeakFixes:0,rejectedOutlierFixes:0,gapCount:0,longestGapMs:0,lastFixAt:0};diagnostics.rejectedOutlierFixes=Math.max(0,Number(diagnostics.rejectedOutlierFixes)||0)+1;route.breakTrackOnNextPoint=true;touchRoute(route);saveActiveRoute();return{accepted:false,recorded:false,reason:'outlier',point};}
    const elapsed=last?point.timestamp-last.timestamp:Infinity,moved=last?distanceM(last,point):Infinity,breakNow=!!route.breakTrackOnNextPoint||invalidTail||(elapsed>=120000&&moved>=250),shouldRecord=!last||breakNow||(elapsed>=3000&&moved>=12)||elapsed>=30000;
    if(shouldRecord){if(breakNow){(route.trackBreakTimes??=[]).push(point.timestamp);route.breakTrackOnNextPoint=false;}(route.track??=[]).push(point);if(breakNow){liveTrailTips.delete(route);liveTraceLine=null;drawRoute();}else{rememberTrailTip(route,point,false);updateLiveTrace(point);}saveActiveRoute();}
    return{accepted:true,recorded:shouldRecord,reason:null,point};
  }
  let liveMapDirty=false;
  const liveMapVisible=()=>document.visibilityState!=='hidden'&&$('#liveView')?.classList.contains('active');
  function updateLiveTrace(point){if(!liveMapVisible()){liveMapDirty=true;return;}if(!routeLayer)return;if(liveMapDirty||!liveTraceLine){drawRoute();return;}liveTraceLine.addLatLng([point.lat,point.lng]);}
  function compactTrack(r){
    if(!r.track?.length)return;
    const fullDistance=trackDistance(r);if(fullDistance>0)r.recordedDistanceMeters=Math.max(Number(r.recordedDistanceMeters)||0,fullDistance);
    const trusted=trackPointSlots(r),entries=r.track.map((raw,index)=>({raw,index,point:trusted[index]})).filter(entry=>entry.point),compactPoints=[],breakTimes=new Set(r.trackBreakTimes||[]);
    entries.forEach((entry,validIndex)=>{const p=entry.point,previousEntry=entries[validIndex-1],invalidGap=!!previousEntry&&entry.index>previousEntry.index+1,prev=compactPoints.at(-1)||null;if(invalidGap)breakTimes.add(p.timestamp);if(!prev||validIndex===entries.length-1||invalidGap||breakTimes.has(p.timestamp)||distanceM(prev,p)>=10||Number(p.timestamp)-Number(prev.timestamp)>=30000){compactPoints.push({...p,lat:+p.lat.toFixed(5),lng:+p.lng.toFixed(5),timestamp:Number(p.timestamp)||Date.now()});}});
    r.track=compactPoints.map(point=>[point.lat,point.lng,point.timestamp]);r.trackBreakTimes=[...new Set([...breakTimes].map(Number).filter(Number.isFinite))].sort((a,b)=>a-b);r.stops.forEach(stop=>{let index=0;for(let i=0;i<compactPoints.length&&Number(compactPoints[i].timestamp)<=Number(stop.timestamp);i++)index=i;stop.trackIndex=index;});
  }
  function trackBreakIndices(r){if(!r.trackBreakTimes?.length)return [];const points=(r.track||[]).map(trackPoint);return r.trackBreakTimes.map(time=>{const index=points.findIndex(p=>p.timestamp>=time);return index<0?points.length:index;}).filter(i=>i>0&&i<points.length);}
  function drawTrackSlice(r,layer,start,end,style,prepared=null){const points=prepared?.points||trackPointSlots(r),first=Math.max(0,Math.floor(Number(start)||0)),last=Math.min(points.length-1,Math.floor(Number(end)||0));if(!points.length||last<=first)return null;const breaks=prepared?.breaks||new Set(trackBreakIndices(r)),flush=()=>{if(part.length>1)lastLine=L.polyline(part,style).addTo(layer);part=[];};let part=[],lastLine=null;for(let index=first;index<=last;index++){const point=points[index];if(!point){flush();continue;}if(index>first&&(breaks.has(index)||!heatTrackEdgeIsContinuous(points[index-1],point)))flush();part.push([point.lat,point.lng]);}flush();return lastLine;}
  function autoTrainingData(){const saved=parseStoredJson(localStorage.getItem(AUTO_TRAINING_STORE),{});return{version:1,accepted:Math.max(0,Number(saved?.accepted)||0),rejected:Math.max(0,Number(saved?.rejected)||0),undone:Math.max(0,Number(saved?.undone)||0),dwellSamples:Array.isArray(saved?.dwellSamples)?saved.dwellSamples.map(Number).filter(value=>Number.isFinite(value)&&value>0).slice(-50):[],updatedAt:Math.max(0,Number(saved?.updatedAt)||0)};}
  function recordAutoTraining(outcome,dwellMs=0){const data=autoTrainingData();if(['accepted','rejected','undone'].includes(outcome))data[outcome]++;if(outcome==='accepted'&&Number.isFinite(Number(dwellMs))&&Number(dwellMs)>0)data.dwellSamples.push(Math.round(Number(dwellMs)));data.dwellSamples=data.dwellSamples.slice(-50);data.updatedAt=Date.now();const raw=JSON.stringify(data);try{localStorage.setItem(AUTO_TRAINING_STORE,raw);}catch{}renderAutoTrainingStatus();}
  function renderAutoTrainingStatus(){
    document.querySelectorAll('#autoStopModeChoices [data-auto-stop-mode]').forEach(button=>{const active=button.dataset.autoStopMode===autoMode;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
    const data=autoTrainingData(),observations=data.accepted+data.rejected+data.undone,status=$('#autoStopTrainingStatus'),progress=$('#autoStopTrainingProgress');
    if(status)status.textContent=preparedStopMode()?'Prepared-stop mode · counting waits for your Finish tap':autoMode==='off'?'Off · manual controls stay ready':autoMode==='suggest'?`${observations} reviewed suggestion${observations===1?'':'s'} · RouteHeat asks before counting`:`Automatic counting · ${observations} reviewed result${observations===1?'':'s'}`;
    if(progress){progress.max=20;progress.value=Math.min(20,observations);progress.setAttribute('aria-valuetext',`${Math.min(20,observations)} of 20 training reviews`);}
    updateAutoStatus();
  }
  const armedMultiLocationCount=()=>preparedStopMode()?preparedStopCounts().locationCount:route?.autoServiceSession?Math.max(2,Math.min(5,Number(route.autoServiceSession.locationCount)||2)):1;
  function renderAutoMultiArm(){
    const group=$('#autoMultiArm'),status=$('#autoMultiArmStatus'),manualMulti=$('#driveMultiStopBtn'),actions=manualMulti?.closest('.drive-actions'),visible=!!route&&(autoMode!=='off'||driveAppearance.countPackages===true||['corners','above','below'].includes(driveAppearance.multiLayout)),session=preparedStopMode()?window.RouteHeatPackages?.prepared(route):route?.autoServiceSession||null,count=session?armedMultiLocationCount():1,actionCopy=$('#driveStopBtn .drive-speed-action b');
    if(group){group.hidden=!visible;group.querySelectorAll('[data-auto-locations]').forEach(button=>{const selected=!!session&&Number(button.dataset.autoLocations)===count;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));button.disabled=!visible||!!route?.pausedAt;});}
    if(status){
      status.hidden=!visible;status.className=`auto-multi-status${session?' armed':''}${session?.state==='servicing'?' servicing':''}`;
      const preparing=preparedStopMode(),pkg=preparing?preparedStopCounts().packageCount:0;
      const copy=preparing?`${count} location${count===1?'':'s'} · ${pkg} package${pkg===1?'':'s'} ready`
        :driveAppearance.countPackages||autoMode==='off'?session?`${count} locations selected for this stop`:'Select 2–5 for a multi-location stop.'
        :!session?'Select 2–5 locations before delivery. Tap again to cancel.'
        :session.state==='servicing'?`${count} locations armed · departure finishes the stop`:`${count} locations armed for stop ${session.amazonStopNumber||route?.amazon?.nextStopNumber||'—'}`;
      // The live region is the single pending-selection summary. Avoid re-announcing
      // identical counts during an ordinary clock tick or layout refresh.
      if(status.textContent!==copy)status.textContent=copy;
    }
    if(actionCopy)actionCopy.textContent=preparedStopMode()?'FINISH STOP':'STOP COMPLETE';
    if(manualMulti)manualMulti.hidden=visible;if(actions)actions.classList.toggle('auto-multi-active',visible);renderPackageControls();
  }
  function clearAutoMultiSession({save=false,announce=false,reason='multi-arm-cleared'}={}){if(!route?.autoServiceSession){renderAutoMultiArm();return;}delete route.autoServiceSession;touchRoute(route);renderAutoMultiArm();if(save)saveActiveRoute(true,true,reason);if(announce&&!$('#driveView').classList.contains('active'))toast('Multi-location arming canceled');}
  function armAutoMultiLocations(value){
    if(preparedStopMode()){const locations=Math.max(2,Math.min(5,Math.round(Number(value)||2)));selectPreparedStop({locationCount:preparedStopCounts().locationCount===locations?1:locations});return;}
    if(!route||route.pausedAt||(autoMode==='off'&&!driveAppearance.countPackages&&!['corners','above','below'].includes(driveAppearance.multiLayout))||!ensureRouteWriter())return;const count=Math.max(2,Math.min(5,Math.round(Number(value)||2))),current=route.autoServiceSession;if(current&&Number(current.locationCount)===count){clearAutoMultiSession({save:true,announce:true});return;}const now=Date.now(),bound=['candidate','servicing'].includes(detector.phase)&&!!detector.anchor,servicing=detector.phase==='servicing',anchor=bound?{lat:detector.anchor.lat,lng:detector.anchor.lng,accuracy:detector.anchor.accuracy??lastGpsAccuracy,timestamp:detector.stoppedAt||now}:null;route.autoServiceSession={version:1,id:current?.id||eventId('multi-arm'),state:servicing?'servicing':bound?'candidate':'selected',locationCount:count,selectedAt:current?.selectedAt||now,updatedAt:now,phaseId:currentRoutePhase(route)?.id||'phase-main',amazonStopNumber:route.amazon.nextStopNumber,anchor,serviceStartedAt:bound?detector.stoppedAt:null,suspendedAt:null,maxRadiusM:Math.max(0,Number(detector.maxRadiusM)||0),returnedToAnchor:detector.returnedToAnchor!==false,requiresReview:current?.requiresReview===true,source:'drive-arm'};touchRoute(route);renderAutoMultiArm();saveActiveRoute(true,true,'multi-location-armed');vibrate([45,30,80]);if(!$('#driveView').classList.contains('active'))toast(driveAppearance.countPackages||autoMode==='off'?`${count} locations selected · tap ${driveAppearance.countPackages?'packages or ':''}Stop complete when finished`:`${count} locations armed · complete the delivery, then drive away`);
  }
  function setAutoStopMode(value,announce=true){const previousMode=autoMode;autoMode=normalizeAutoMode(value);autoEnabled=autoMode!=='off';try{localStorage.setItem(AUTO_MODE_STORE,autoMode);localStorage.setItem('routeheat.autoDetect',String(autoMode==='auto'));}catch{}if(route){route.autoDetector={version:1,mode:autoMode};if(previousMode!==autoMode){delete route.autoServiceSession;delete route.autoDetectionSession;delete route.autoDepartureGuard;}saveActiveRoute(true,true,'auto-mode-changed');}if(previousMode!==autoMode)resetDetector();else updateAutoStatus();renderAutoTrainingStatus();renderAutoMultiArm();queueDurableCommit('auto-mode');if(announce)toast(autoMode==='auto'?'Automatic stop counting on':autoMode==='suggest'?'Stop suggestions on · confirm while parked':'Automatic stop detection off');}
  function renderAutoSuggestion(){
    const suggestion=pendingAutoSuggestion&&pendingAutoSuggestion.status==='pending'?pendingAutoSuggestion:null,banner=$('#autoStopSuggestion'),summary=$('#autoStopSuggestionSummary');if(!banner)return;
    banner.hidden=!suggestion||preparedStopMode();if(summary&&suggestion)summary.textContent=`Possible stop · ${Math.max(1,Number(suggestion.locationCount)||1)} location${Number(suggestion.locationCount)===1?'':'s'} · ${formatInterval(suggestion.dwellMs)} dwell · ${suggestion.confidence} confidence`;
    if(suggestion)banner.setAttribute('aria-label',`Possible stop detected after ${Math.round(suggestion.dwellMs/1000)} seconds. Accept or dismiss while parked.`);else banner.removeAttribute('aria-label');
  }
  function createAutoSuggestion(point,serviceStartedAt,now,accuracy,locationCount=1){
    if(pendingAutoSuggestion?.status==='pending'){const prior=(route.autoSuggestions||[]).find(item=>String(item.id)===String(pendingAutoSuggestion.id));if(prior){prior.status='superseded';prior.resolvedAt=now;}}const dwellMs=Math.max(0,now-serviceStartedAt),suggestion={id:eventId('suggestion'),status:'pending',detectedAt:now,serviceStartedAt,dwellMs,lat:point.lat,lng:point.lng,accuracy:Number.isFinite(Number(accuracy))?Number(accuracy):null,locationCount:Math.max(1,Math.min(5,Math.round(Number(locationCount)||1))),confidence:Number(accuracy)<=25&&dwellMs>=45000?'high':'medium'};const timing=window.RouteHeatDrive1020?.evidence(route,'candidate',point,now,serviceStartedAt);if(timing)suggestion.clockCandidate=timing;const delayReason=window.RouteHeatDelays?.take(route,{source:'auto',position:point},now);if(delayReason)suggestion.delayReason=delayReason;(route.autoSuggestions??=[]).push(suggestion);route.autoSuggestions=route.autoSuggestions.slice(-50);delete route.autoServiceSession;pendingAutoSuggestion=suggestion;touchRoute(route);saveActiveRoute(true,true,'auto-suggestion-created');renderAutoSuggestion();renderAutoMultiArm();toast(`Possible ${suggestion.locationCount>1?`${suggestion.locationCount}-location `:''}stop detected · review while parked`);window.dispatchEvent(new CustomEvent('routeheat:auto-stop-suggested',{detail:{routeId:route.id,suggestion:{...suggestion}}}));return suggestion;
  }
  function acceptAutoSuggestion(){if(preparedStopMode()){toast('Prepared stop ready · use the center button to finish');return;}if(!route||!pendingAutoSuggestion||pendingAutoSuggestion.status!=='pending')return;if(!ensureRouteWriter())return;const suggestion={...pendingAutoSuggestion},savedStop=logStop('suggested',{lat:suggestion.lat,lng:suggestion.lng,accuracy:suggestion.accuracy,timestamp:suggestion.detectedAt},suggestion.locationCount||1,{serviceStartedAt:suggestion.serviceStartedAt,detectedAt:suggestion.detectedAt,suggestionId:suggestion.id,delayReason:suggestion.delayReason,clockCandidate:suggestion.clockCandidate});if(savedStop?.suggestionId===suggestion.id){const persisted=(route.autoSuggestions||[]).find(item=>String(item.id)===String(suggestion.id));if(persisted){persisted.status='accepted';persisted.resolvedAt=Date.now();}pendingAutoSuggestion=null;recordAutoTraining('accepted',suggestion.dwellMs);renderAutoSuggestion();saveActiveRoute(true,true,'auto-suggestion-accepted');}}
  function dismissAutoSuggestion(){if(!route||!pendingAutoSuggestion)return;const suggestion={...pendingAutoSuggestion},persisted=(route.autoSuggestions||[]).find(item=>String(item.id)===String(suggestion.id));if(persisted){persisted.status='rejected';persisted.resolvedAt=Date.now();}delete route.autoServiceSession;pendingAutoSuggestion=null;recordAutoTraining('rejected',suggestion.dwellMs);renderAutoSuggestion();renderAutoMultiArm();saveActiveRoute(true,true,'auto-suggestion-dismissed');toast('Stop suggestion dismissed');}
  function resetAutoTraining(){const empty={version:1,accepted:0,rejected:0,undone:0,dwellSamples:[],updatedAt:Date.now()},raw=JSON.stringify(empty);try{localStorage.setItem(AUTO_TRAINING_STORE,raw);}catch{}queueDurableCommit('auto-training-reset',{[AUTO_TRAINING_STORE]:raw},true);renderAutoTrainingStatus();toast('Auto-stop training reset');}
  function resetDetector({foregroundGap=false,preserveSession=false}={}){const approachAt=detector?.approachAt||null;detector={phase:'moving',anchor:null,stoppedAt:null,last:null,speedWindow:[],motionScore:0,lastAwayM:0,approachAt,departureStartedAt:null,maxRadiusM:0,returnedToAnchor:true,foregroundGap,revalidationHits:0,speedSource:'derived'};if(route&&!preserveSession)delete route.autoDetectionSession;updateAutoStatus();}
  function syncDetectorSession(now=Date.now(),state=detector.phase){if(!route||!detector.anchor||!['candidate','servicing'].includes(detector.phase))return;route.autoDetectionSession={version:1,state,anchor:{lat:detector.anchor.lat,lng:detector.anchor.lng,accuracy:detector.anchor.accuracy??null,timestamp:detector.anchor.time||detector.stoppedAt},serviceStartedAt:detector.stoppedAt,qualifiedAt:detector.qualifiedAt||null,updatedAt:now,departureStartedAt:detector.departureStartedAt,maxRadiusM:Math.round(detector.maxRadiusM||0),returnedToAnchor:detector.returnedToAnchor!==false,requiresReview:detector.foregroundGap===true,approachAt:detector.approachAt,speedSource:detector.speedSource};}
  function restoreDetectorFromRouteSession(foregroundGap=true){const session=route?.autoDetectionSession||route?.autoServiceSession,anchor=normalizedMapPoint(session?.anchor);if(!session||!anchor||!['candidate','servicing','suspended','needs-review'].includes(session.state))return false;const review=foregroundGap||session.requiresReview===true||['suspended','needs-review'].includes(session.state),startedAt=Number(session.serviceStartedAt)||Number(session.anchor.timestamp)||Date.now(),qualifiedAt=Number(session.qualifiedAt),qualified=Number.isFinite(qualifiedAt)&&qualifiedAt-startedAt>=60000&&qualifiedAt<=Number(session.updatedAt);session.requiresReview=review;detector={phase:qualified?'servicing':'candidate',qualifiedAt:qualified?qualifiedAt:null,anchor:{lat:anchor.lat,lng:anchor.lng,time:Number(session.anchor.timestamp)||Number(session.serviceStartedAt)||Date.now(),accuracy:Number(session.anchor.accuracy)||null},stoppedAt:Number(session.serviceStartedAt)||Number(session.anchor.timestamp)||Date.now(),last:null,speedWindow:[],motionScore:0,lastAwayM:0,approachAt:Number(session.approachAt)||null,departureStartedAt:Number(session.departureStartedAt)||null,maxRadiusM:Math.max(0,Number(session.maxRadiusM)||0),returnedToAnchor:session.returnedToAnchor!==false,foregroundGap:review,revalidationHits:0,speedSource:session.speedSource==='native'?'native':'derived'};syncDetectorSession(Date.now(),review?'needs-review':detector.phase);updateAutoStatus();return true;}
  let currentStopSpeech=null, speechExpiry=0;
  function cancelStopSpeech(){
    clearTimeout(speechExpiry); speechExpiry=0;
    if(!currentStopSpeech)return;
    currentStopSpeech=null;
    try{window.speechSynthesis?.cancel();}catch{}
  }
  function speakStop(stop,preview){
    if(!soundEnabled||document.hidden||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return false;
    cancelStopSpeech();
    const count=stop?stopLocations(stop):1,n=stop?displayStopNumber(stop):'';
    const words=preview?'RouteHeat confirmation':count>1?`Multi stop ${n} counted. ${count} locations`:`Stop ${n} counted`;
    try{
      const synth=window.speechSynthesis,u=new window.SpeechSynthesisUtterance(words);
      u.rate=1.08;u.pitch=1.05;u.volume=soundVolume/100;
      currentStopSpeech=u;
      const freshUntil=Date.now()+800;
      u.onstart=()=>{if(currentStopSpeech!==u)return;if(document.hidden||!soundEnabled||Date.now()>freshUntil){cancelStopSpeech();return;}clearTimeout(speechExpiry);};
      u.onend=u.onerror=()=>{if(currentStopSpeech===u){clearTimeout(speechExpiry);currentStopSpeech=null;}};
      speechExpiry=setTimeout(()=>{if(currentStopSpeech===u)cancelStopSpeech();},800);
      synth.resume();synth.speak(u);return true;
    }catch{cancelStopSpeech();return false;}
  }
  function soundStatus(state){
    const panel=$('#soundRecoveryPanel'),note=$('#soundRecoveryStatus'),button=$('#testSound');
    if(!panel||!note||!button)return;
    const labels={off:'Confirmation sounds are off.',idle:'Test your selected stop sound while parked.',ready:'Audio is ready to play. Use Test sound to check the output.',recovering:'Reconnecting to phone audio…',tap:'Your browser needs a tap to reconnect sound.',unavailable:'Web Audio is unavailable in this browser.'};
    const voiceOnly=state==='unavailable'&&soundProfile==='voice'&&!!window.speechSynthesis&&!!window.SpeechSynthesisUtterance;
    const copy=voiceOnly?'Tone playback is unavailable. You can still test Voice.':labels[state]||labels.idle;
    if(note.textContent!==copy)note.textContent=copy;
    panel.dataset.state=state==='tap'?'needs-tap':state;
    button.disabled=state==='off'||(state==='unavailable'&&!voiceOnly);
    const label=state==='tap'?'Restore and test sound':'Test sound';
    if(button.textContent!==label)button.textContent=label;
  }
  // Presentation is optional. It never owns a route or a storage writer.
  let studio12=null;
  const runMoment=(method,...args)=>{
    try{return studio12?.[method]?.(...args);}catch{ return false; }
  };
  function setupMoments(){
    const enabled=()=>soundEnabled&&soundVolume>0&&!route?.muteShift12;
    studio12=window.RouteHeatStudio.create({
      route:()=>route,enabled:()=>deliveryFeedbackEnabled,audible:enabled,history:intelligenceHistory,
      finishing:()=>routeFinishing,writable:()=>!!route&&!routeFinishing&&ownsRouteForWrite(),
      blocked:()=>routeFinishing||!!pendingRecoveryRoute||writerBlocked||!!route?.pausedAt||!!pendingAutoSuggestion,
      saved:()=>!!route&&(!fieldAction||fieldAction.state==='saved')&&durableStorageStatus.state!=='error',
      undoable:id=>!!id&&currentUndo?.kind==='stop'&&String(currentUndo.eventId)===String(id)&&currentUndo.expiresAt>Date.now()&&route?.stops.at(-1)?.id===id,
      undo:restoreUniversalUndo,notice:toast,remember:f=>rememberDriveRouteMoment({...f,eyebrow:'ROUTE MOMENT'}),
      cue:(f,preview)=>{
        if(!enabled()||document.hidden)return;
        if(!preview&&vibrationEnabled&&f.kind!=='warning')vibrate([35,55,55]);
        const scored=f.kind==='insight'||f.kind==='hourly';
        void fieldAudio?.play(ctx=>enabled()&&!document.hidden&&(scored
          ?window.RouteHeatAudio.playUpdate(ctx,window.RouteHeatArt.tone(f),soundVolume)
          :window.RouteHeatArt.ring(ctx,f,soundVolume)),{priority:3,userInitiated:preview});
      },
      mute:()=>{fieldAudio?.refresh();cancelStopSpeech();},
      persist:reason=>{if(route&&!routeFinishing&&ownsRouteForWrite()){touchRoute(route);saveActiveRoute(true,false,reason);}},
      setting:(key,value)=>queueDurableCommit('moment-preference',{[key]:value}),
      enable:()=>{const toggle=$('#settingsDeliveryFeedback');if(!deliveryFeedbackEnabled){toggle.checked=true;toggle.dispatchEvent(new Event('change'));}}
    });
  }
  const fieldAudio=window.RouteHeatAudio?.create({enabled:()=>soundEnabled&&soundVolume>0&&!route?.muteShift12,warmOnGesture:()=>!!route,onStatus:soundStatus,onInterrupt:cancelStopSpeech});
  fieldAudio?.bind();
  function primeAudio(){return fieldAudio?.warm();}
  function playStopSound(stop=null,preview=false){
    if(!soundEnabled||document.hidden)return false;
    if(route?.muteShift12)return false;
    const selected=soundProfile;
    const voice=selected==='voice'&&!!window.speechSynthesis&&!!window.SpeechSynthesisUtterance;
    if(voice&&fieldAudio?.status()==='unavailable')return speakStop(stop,preview);
    return fieldAudio?.play(context=>{
      if(!soundEnabled||document.hidden||soundProfile!==selected)return false;
      if(voice)return speakStop(stop,preview);
      if(selected==='click')return window.RouteHeatArt.ring(context,{kind:'click'},soundVolume);
      const profile=SOUND_PROFILES[soundProfile]||SOUND_PROFILES.loud,now=context.currentTime+.015,compressor=context.createDynamicsCompressor(),master=context.createGain();compressor.threshold.setValueAtTime(-18,now);compressor.knee.setValueAtTime(10,now);compressor.ratio.setValueAtTime(5,now);compressor.attack.setValueAtTime(.003,now);compressor.release.setValueAtTime(.2,now);master.gain.setValueAtTime((soundVolume/100)*profile.master,now);master.connect(compressor).connect(context.destination);profile.notes.forEach((frequency,index)=>{const start=now+index*profile.spacing,end=start+profile.length,main=context.createOscillator(),mainGain=context.createGain(),overtone=context.createOscillator(),overtoneGain=context.createGain();main.type=profile.type;main.frequency.setValueAtTime(frequency,start);overtone.type='sine';overtone.frequency.setValueAtTime(frequency*2,start);mainGain.gain.setValueAtTime(.0001,start);mainGain.gain.exponentialRampToValueAtTime(profile.main,start+.018);mainGain.gain.exponentialRampToValueAtTime(.0001,end);overtoneGain.gain.setValueAtTime(.0001,start);overtoneGain.gain.exponentialRampToValueAtTime(profile.overtone,start+.018);overtoneGain.gain.exponentialRampToValueAtTime(.0001,end);main.connect(mainGain).connect(master);overtone.connect(overtoneGain).connect(master);main.start(start);overtone.start(start);main.stop(end+.01);overtone.stop(end+.01);});
      return true;
    },{priority:2,userInitiated:preview||!!stop&&['manual','multi','suggested'].includes(stop.source)})??false;
  }
  async function playToteSound(preview=false){
    if(!soundEnabled){if(preview)toast('Turn confirmation sounds on in Settings first');return false;}
    const style=driveAppearance.toteSound||'bloom';
    if(style==='off'){if(preview)toast('Choose a tote sound to preview');return false;}
    const played=await fieldAudio?.play(context=>soundEnabled&&!document.hidden&&(driveAppearance.toteSound||'bloom')===style&&window.RouteHeatToteSound?.play(context,{style,volume:soundVolume})===true,{priority:2,userInitiated:true});
    if(preview&&!played&&!document.hidden)toast('Sound not ready · test it in Settings while parked');
    return played===true;
  }
  function playDeliveryFeedbackSound(insight){
    return fieldAudio?.play(ctx=>window.RouteHeatAudio.playUpdate(ctx,insight?.tone,soundVolume),{priority:0});
  }
  function showStopConfirmation(stop){if($('#driveView').classList.contains('active')||stop.source==='auto'){playStopSound(stop);return;}const dial=$('#driveStopBtn');dial.classList.remove('stop-recorded');requestAnimationFrame(()=>{dial.classList.add('stop-recorded');setTimeout(()=>dial.classList.remove('stop-recorded'),600);});clearTimeout(confirmTimer);clearTimeout(toteConfirmTimer);const toteOverlay=$('#toteConfirm');toteOverlay.classList.remove('show');toteOverlay.setAttribute('aria-hidden','true');toteOverlay.hidden=true;$('#toteBtn').classList.remove('confirmed');$('#driveToteBtn').classList.remove('confirmed');const locations=stopLocations(stop),multi=locations>1,stopNumber=displayStopNumber(stop),overlay=$('#stopConfirm'),buttons=multi?[$('#multiStopBtn'),$('#driveMultiStopBtn')]:[$('#stopBtn'),$('#driveStopBtn')];$('#confirmStopNumber').textContent=multi?`MULTI STOP ${stopNumber} COUNTED`:`STOP ${stopNumber} COUNTED`;$('#confirmStopPace').textContent=stop.packageCount!=null?`${stop.packageCount} packages · ${locations} location${locations===1?'':'s'} · ${pace(stop.segmentMs).toFixed(1)}/hr`:multi?`${locations} locations · ${pace(stop.segmentMs).toFixed(1)} stops/hr`:`${pace(stop.segmentMs).toFixed(1)} stops/hr · ${stop.source==='auto'?'Auto-detected':'Delivery counted'}`;overlay.classList.toggle('multi-confirm',multi);overlay.hidden=false;overlay.setAttribute('aria-hidden','false');overlay.classList.add('show');buttons.forEach(button=>button.classList.add('confirmed'));playStopSound(stop);confirmTimer=setTimeout(()=>{overlay.classList.remove('show','multi-confirm');overlay.setAttribute('aria-hidden','true');overlay.hidden=true;buttons.forEach(button=>button.classList.remove('confirmed'));},950);}
  function renderLastStopPackageEditor(){const last=route?.stops?.at(-1),edit=$('#editLastStopPackages');if(edit){edit.disabled=!last||!!route?.pausedAt;$('#lastStopPackagesSummary').textContent=last?`Stop ${displayStopNumber(last)} · ${last.packageCount==null?'packages not counted':`${last.packageCount} packages`}`:'Complete a stop first';}}
  function renderRouteToolsLocationCorrection(){renderLastStopPackageEditor();const panel=$('#toolsLastStopLocations'),stop=route?.stops?.at(-1);if(!panel)return;panel.hidden=!stop;if(!stop){pendingLocationCorrectionStopId=null;return;}pendingLocationCorrectionStopId=String(stop.id);const count=stopLocations(stop),summary=$('#toolsLastStopSummary');if(summary)summary.textContent=`Amazon stop ${displayStopNumber(stop)} is listed with ${count} delivery location${count===1?'':'s'}.`;panel.querySelectorAll('[data-correct-locations]').forEach(button=>{const selected=Number(button.dataset.correctLocations)===count;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));});}
  function correctLastStopLocations(value){if(!route||!pendingLocationCorrectionStopId||!ensureRouteWriter())return;const stop=route.stops.find(item=>String(item.id)===pendingLocationCorrectionStopId);if(!stop){renderRouteToolsLocationCorrection();return;}const before=stopLocations(stop),count=Math.max(1,Math.min(5,Math.round(Number(value)||1)));if(before===count){toast(`Stop ${displayStopNumber(stop)} already has ${count} location${count===1?'':'s'}`);return;}const beforeAwards=awardSnapshot([...routes(),cloneRouteData(route)]);stop.locationCount=count;(route.corrections??=[]).push({id:eventId('correction'),type:'locations',timestamp:Date.now(),stopId:stop.id,beforeLocations:before,locationCount:count});touchRoute(route);reconcileActiveAwardMilestones();const afterAwards=awardSnapshot([...routes(),route]),unlockedIds=new Set(afterAwards.unlocked.map(badge=>badge.id)),newLiveAwards=newAwardsBetween(beforeAwards,afterAwards,true);for(let index=achievementQueue.length-1;index>=0;index--){const id=achievementQueue[index]?.id;if(LIVE_AWARD_IDS.has(id)&&!unlockedIds.has(id))achievementQueue.splice(index,1);}const activeAwardId=$('#achievementCelebration')?.dataset.awardId;if(activeAwardId&&LIVE_AWARD_IDS.has(activeAwardId)&&!unlockedIds.has(activeAwardId))hideAchievementCelebration();if(newLiveAwards.length){const achieved=new Set(route.milestones||[]);newLiveAwards.forEach(badge=>achieved.add(`award-${badge.id}`));route.milestones=[...achieved];queueAchievements(newLiveAwards);}if(currentUndo?.kind==='stop'&&String(currentUndo.eventId)===String(stop.id)){currentUndo.summary=count>1?`Undo multi stop ${displayStopNumber(stop)} · ${count} locations`:`Undo completed stop ${displayStopNumber(stop)}`;try{localStorage.setItem(UNDO_STORE,JSON.stringify(currentUndo));}catch{}renderUniversalUndo();}renderLive();drawRoute();renderRouteToolsLocationCorrection();saveActiveRoute(true,true,'stop-location-count-corrected');toast(`Stop ${displayStopNumber(stop)} corrected · ${count} location${count===1?'':'s'}`);}
  // Drive facts are display-only: the last shown popup stays in memory for this route.
  let driveLatestMoment=null,driveIntervalFactCache=null;
  function driveFactsRouteKey(saved){return saved&&!saved.endedAt?JSON.stringify([saved.id??null,saved.startedAt??null]):'';}
  function rememberDriveRouteMoment(insight,shownAt=Date.now()){
    const routeKey=driveFactsRouteKey(route);if(!routeKey||!insight||!deliveryFeedbackEnabled)return;
    driveLatestMoment={routeKey,shownAt:Number(shownAt)||Date.now(),stopCount:route.stops?.length||0,title:String(insight.title??''),detail:String(insight.detail??''),eyebrow:String(insight.eyebrow||'ROUTE MOMENT'),metrics:(Array.isArray(insight.metrics)?insight.metrics:[]).slice(0,2).map(String),evidence:String(insight.evidence||'Built from this route’s saved timing'),tone:['positive','steady','notice','rare','data'].includes(insight.tone)?insight.tone:'steady'};
    renderDriveFacts();
  }
  function driveIntervalExclusion(saved,previous,stop){
    const edited=item=>item?.corrected===true||/^(?:correction|recovered|recovery)(?:-|$)/.test(String(item?.source||''));
    if(edited(stop)||edited(previous))return'Edited or recovered timing · no recent comparison.';
    if(!previous||String(previous.phaseId||'phase-main')!==String(stop.phaseId||'phase-main'))return'First stop in this phase · no stop-to-stop comparison.';
    const from=Number(previous.timestamp),to=Number(stop.timestamp);
    if(previous.timestamp==null||stop.timestamp==null||!Number.isFinite(from)||!Number.isFinite(to)||to<=from)return'Completed-stop timestamps are unavailable.';
    const crossesPause=(saved.pauses||[]).some(pause=>Number(pause.startedAt)<to&&Number(pause.endedAt??to)>from)||saved.pausedAt!=null&&Number(saved.pausedAt)<to;
    if(crossesPause)return'This interval crossed a pause · no recent comparison.';
    if((saved.trackBreakTimes||[]).some(value=>Number(value)>from&&Number(value)<=to))return'A recorded GPS break crossed this interval · no recent comparison.';
    const duration=Number(stop.segmentMs);
    if(!Number.isFinite(duration)||duration<=0)return'Completed-stop timing is unavailable.';
    if(duration<20000||duration>1200000)return'Recorded interval · outside the 20-second to 20-minute comparison range.';
    return'';
  }
  function driveIntervalFact(saved){
    if(!driveFactsRouteKey(saved))return{value:'—',comparison:'Start a route to see completed-stop timing.',state:'waiting'};
    const stops=saved.stops||[],last=stops.at(-1),phase=saved.phases?.find(item=>!item.endedAt)||saved.phases?.at(-1),lastPause=saved.pauses?.at(-1),lastCorrection=saved.corrections?.at(-1),key=[stops.length,last?.id,last?.timestamp,last?.segmentMs,last?.phaseId,last?.source,last?.corrected,saved.corrections?.length||0,lastCorrection?.id,lastCorrection?.timestamp,phase?.id,phase?.startedAt,saved.pausedAt,saved.pauses?.length||0,lastPause?.startedAt,lastPause?.endedAt,saved.trackBreakTimes?.length||0,saved.trackBreakTimes?.at(-1)].join('|');
    if(driveIntervalFactCache?.saved===saved&&driveIntervalFactCache.key===key)return driveIntervalFactCache.value;
    let value={value:'—',comparison:'Complete a stop to begin.',state:'waiting'};
    if(last&&phase?.id&&String(phase.id)!==String(last.phaseId||'phase-main'))value.comparison='Complete a stop in the current phase to begin.';
    else if(last){
      const current=Number(last.segmentMs),excluded=driveIntervalExclusion(saved,stops.at(-2),last);
      value={value:Number.isFinite(current)&&current>0?formatInterval(current):'—',comparison:excluded||'Building a recent same-phase baseline · three comparable intervals needed.',state:excluded?'limited':'learning'};
      if(!excluded){
        const prior=[];
        for(let index=stops.length-2;index>0&&prior.length<8;index--){const stop=stops[index];if(String(stop.phaseId||'phase-main')!==String(last.phaseId||'phase-main'))break;if(!driveIntervalExclusion(saved,stops[index-1],stop))prior.push(Number(stop.segmentMs));}
        if(prior.length>=3){const baseline=medianNumber(prior),difference=current-baseline,matching=Math.abs(difference)<1000;value={value:formatInterval(current),comparison:matching?`Matches the recent ${formatInterval(baseline)} median · ${prior.length} intervals`:`${formatInterval(Math.abs(difference))} ${difference>0?'longer':'shorter'} than the recent ${formatInterval(baseline)} median · ${prior.length} intervals`,state:matching?'steady':difference>0?'longer':'shorter'};}
      }
    }
    driveIntervalFactCache={saved,key,value};return value;
  }
  function driveGhostEmptyState(saved){
    if(!driveFactsRouteKey(saved))return{visible:true,title:'Your Ghost is ready for a future route',detail:'Start a route with Personal Ghost enabled to compare with one of your saved routes.'};
    if(saved.ghostRun?.curve?.length)return{visible:false,title:'',detail:''};
    if(saved.ghostSettings?.enabled===false)return{visible:true,title:'Personal Ghost is off for this route',detail:'You can enable Personal Ghost when setting up your next route.'};
    if(saved.ghostRun)return{visible:true,title:'No Ghost timing available',detail:'This route’s Ghost does not contain a usable stop timeline.'};
    return{visible:true,title:'No Ghost matched this route',detail:'A live comparison appears when RouteHeat can use a suitable route from your saved history.'};
  }
  function renderDriveFacts(){
    const routeKey=driveFactsRouteKey(route),cards=driveAppearance.cards||[],write=(selector,value)=>{const element=$(selector),text=String(value??'');if(element&&element.textContent!==text)element.textContent=text;};
    window.RouteHeatHourly?.render(document,route?.hourlyCheckIn,deliveryFeedbackEnabled&&!!routeKey&&!route?.endedAt);
    if(!routeKey||driveLatestMoment&&driveLatestMoment.routeKey!==routeKey)driveLatestMoment=null;
    if(!routeKey||driveIntervalFactCache?.saved!==route)driveIntervalFactCache=null;
    const empty=$('#driveGhostEmpty');if(empty){const state=cards.includes('ghost')?driveGhostEmptyState(route):{visible:false};empty.hidden=!state.visible;if(state.visible){write('#driveGhostEmptyTitle',state.title);write('#driveGhostEmptyDetail',state.detail);}}
    if(cards.includes('moment')){
      const moment=deliveryFeedbackEnabled?driveLatestMoment:null,disabled=!deliveryFeedbackEnabled,card=$('#driveMomentCard');
      if(card){card.dataset.tone=moment?.tone||'steady';card.dataset.routeState=!routeKey?'idle':route.pausedAt?'paused':'active';}
      write('#driveMomentEyebrow',moment?.eyebrow||'LATEST ROUTE MOMENT');
      write('#driveMomentTitle',moment?.title||(!routeKey?'Your next route at a glance':disabled?'Route Moments are off':'Waiting for a Route Moment'));
      write('#driveMomentDetail',moment?.detail||(!routeKey?'Start a route to keep your latest insight here.':disabled?'Enable Route Moments & hourly check-ins in Settings to show insights here.':'The next Route Moment shown on this device will stay here after its popup closes.'));
      write('#driveMomentEvidence',moment?.evidence||'');write('#driveMomentWhen',moment?`Shown ${timeLabel(moment.shownAt)} · ${moment.stopCount} stop${moment.stopCount===1?'':'s'} recorded`:'');
      const metrics=$('#driveMomentMetrics'),html=(moment?.metrics||[]).map(item=>`<span>${escapeHtml(item)}</span>`).join('');if(metrics&&metrics.innerHTML!==html)metrics.innerHTML=html;
    }
    if(cards.includes('interval')){const interval=driveIntervalFact(route);write('#driveFactInterval',interval.value);write('#driveFactComparison',interval.comparison);const card=$('#driveIntervalCard');if(card)card.dataset.state=interval.state;}
  }
  function deliveryFeedbackState(saved=route){
    if(!saved)return null;const raw=saved.deliveryFeedback&&typeof saved.deliveryFeedback==='object'?saved.deliveryFeedback:{},count=saved.stops?.length||0,seed=stableHash(`${saved.id||saved.startedAt||'route'}:feedback`),shownKeys=Array.isArray(raw.shownKeys)?raw.shownKeys.map(value=>normalizeBoundedText(value,'',120)).filter(Boolean).slice(-48):[],pending=raw.pending&&typeof raw.pending==='object'&&Number(raw.pending.expiresAt)>Date.now()?raw.pending:null,state={version:2,lastShownStop:Math.max(0,Number(raw.lastShownStop)||0),lastShownAt:Math.max(0,Number(raw.lastShownAt)||0),nextStop:Math.max(0,Number(raw.nextStop)||0),shownKeys,pending};if(!state.nextStop)state.nextStop=4+seed%3;if(state.nextStop<=state.lastShownStop)state.nextStop=state.lastShownStop+5+seed%5;if(state.nextStop>Math.max(count+18,state.lastShownStop+18))state.nextStop=count+5+seed%5;saved.deliveryFeedback=state;return state;
  }
  function deliveryFeedbackComparableStops(saved,latest){return(saved.stops||[]).filter(stop=>stop!==latest&&stop.phaseId===latest.phaseId&&!['correction','recovered'].includes(String(stop.source||''))&&Number(stop.segmentMs)>=20000&&Number(stop.segmentMs)<=1200000).slice(-8);}
  function deliveryFeedbackPhrase(options,latest,key){return options[stableHash(`${latest.id||latest.timestamp}:${key}`)%options.length];}
  function deliveryFeedbackInsight(saved,latest){
    const prior=deliveryFeedbackComparableStops(saved,latest),current=Number(latest.segmentMs);if(prior.length<3||!Number.isFinite(current)||current<20000||current>1200000)return null;const baseline=medianNumber(prior.map(stop=>Number(stop.segmentMs))),ratio=current/Math.max(1,baseline),difference=Math.abs(current-baseline),count=saved.stops.length,elapsed=activeMs(saved,latest.timestamp),overall=count&&elapsed?pace(elapsed/count):0,goal=Math.max(1,Number(saved.paceGoal)||20),recent=[...prior.slice(-2).map(stop=>Number(stop.segmentMs)),current],earlier=prior.slice(-6,-3).map(stop=>Number(stop.segmentMs)),recentMedian=medianNumber(recent),earlierMedian=medianNumber(earlier);
    const base={eyebrow:'LIVE ROUTE INSIGHT',priority:1,key:`rhythm:${latest.id||latest.timestamp}`,metrics:[`${formatInterval(current)} interval`,overall?`${overall.toFixed(1)}/hr overall`:`Stop ${count}`],evidence:`Compared with ${prior.length} recent same-phase stops`};
    if(ratio>=1.35)return{...base,tone:'notice',value:Math.round((ratio-1)*100)+'%',unit:'longer',icon:'↘',title:deliveryFeedbackPhrase(['Longer section','Route rhythm check','Extra time between stops'],latest,'long'),timing:[formatInterval(current),formatInterval(baseline)],detail:`${formatInterval(current)} between stops · ${formatInterval(baseline)} recent median`};
    if(ratio<=.78)return{...base,tone:'positive',value:Math.round((1-ratio)*100)+'%',unit:'quicker',icon:'↗',title:deliveryFeedbackPhrase(['Fast section','Quick interval','Rhythm up'],latest,'fast'),timing:[formatInterval(current),formatInterval(baseline)],detail:`${formatInterval(current)} between stops · ${formatInterval(baseline)} recent median`};
    if(earlier.length>=3&&recentMedian<=earlierMedian*.86)return{...base,tone:'positive',icon:'⌁',title:deliveryFeedbackPhrase(['Momentum building','Section pace improving','Rhythm getting stronger'],latest,'momentum'),metrics:[`${pace(recentMedian).toFixed(1)}/hr recent`,`${Math.round((1-recentMedian/earlierMedian)*100)}% quicker`],detail:'Your latest three intervals are moving faster than the three before them.'};
    if(overall>=goal*1.05)return{...base,tone:'positive',icon:'◆',title:deliveryFeedbackPhrase(['On goal pace','Route rhythm looks strong','Good overall flow'],latest,'goal'),metrics:[`${overall.toFixed(1)}/hr overall`,`${goal.toFixed(1)}/hr goal`],detail:`You are ${Math.abs(overall-goal).toFixed(1)}/hr above your selected route goal.`,evidence:`Based on all ${count} completed stops`};
    if(ratio>=.9&&ratio<=1.1)return{...base,tone:'steady',icon:'→',title:deliveryFeedbackPhrase(['Steady section','Consistent rhythm','Pace holding'],latest,'steady'),detail:`This stop stayed close to your recent ${formatInterval(baseline)} rhythm.`};
    return{...base,tone:'steady',icon:'⌁',title:deliveryFeedbackPhrase(['Route check-in','Section update','Current rhythm'],latest,'check'),detail:`Recent baseline ${formatInterval(baseline)} · your route rhythm is still taking shape.`};
  }
  function previousLocalDayKey(timestamp){const date=new Date(Number(timestamp)||Date.now());date.setHours(12,0,0,0);date.setDate(date.getDate()-1);return routeLocalDayKey(date.getTime());}
  function exactPreviousDayRoutes(saved){const key=previousLocalDayKey(saved?.startedAt||Date.now()),id=String(saved?.id||'');return intelligenceHistory().filter(item=>item?.endedAt&&String(item.id)!==id&&routeLocalDayKey(item.startedAt)===key);}
  function clockMinute(timestamp){const date=new Date(Number(timestamp)||0);return date.getHours()*60+date.getMinutes()+date.getSeconds()/60;}
  function coincidenceInsight(saved,latest,state){
    if(state.shownKeys.some(key=>key.startsWith('coincidence:'))||!validMapPoint(latest)||Number(latest.accuracy)>60)return null;const candidates=exactPreviousDayRoutes(saved).flatMap(item=>(item.stops||[]).map(stop=>({stop,item}))).filter(({stop})=>validMapPoint(stop)&&!(Number(stop.accuracy)>60));let best=null;for(const candidate of candidates){const meters=distanceM(latest,candidate.stop),minutes=Math.abs(clockMinute(latest.timestamp)-clockMinute(candidate.stop.timestamp));if(meters>35||minutes>8)continue;const score=meters+minutes*3;if(!best||score<best.score)best={...candidate,meters,minutes,score};}if(!best)return null;const key=`coincidence:${routeLocalDayKey(latest.timestamp)}:${best.item.id}:${best.stop.id}`;return{tone:'rare',icon:'✦',eyebrow:'ROUTE COINCIDENCE',title:'Same place, almost the same time',detail:`You completed a stop here within ${Math.max(1,Math.round(best.minutes))} minutes of yesterday’s clock time.`,metrics:[`${Math.round(best.meters)} m apart`,`${Math.max(1,Math.round(best.minutes))} min apart`],evidence:'Approximate match from trusted saved GPS · shown once per route',priority:5,key};
  }
  // Optional insights need only per-road timing totals, never drawable map
  // geometry. Yield between saved shifts and abandon work on route changes.
  let insightGeneration=0;
  async function liveHistoricalPaceModel(saved,current){
    const archive=intelligenceHistory(),cached=liveRoadPaceCache.get(archive);
    if(cached?.owner===saved.id)return cached;
    const history=archive.filter(r=>r?.endedAt&&String(r.id)!==String(saved.id));
    if(history.length<2)return null;
    let latitude=0,points=0;
    for(const r of history)for(const s of r.stops||[]){
      const point=normalizedMapPoint(s);if(point){latitude+=point.lat;points++;}
    }
    if(!points)return null;
    const model={owner:saved.id,referenceLatitude:latitude/points,byKey:new Map(),ms:0,n:0};
    for(const r of history){
      await new Promise(resolve=>setTimeout(resolve,0));
      if(!current()||intelligenceHistoryCache.value!==archive)return null;
      buildHistoricalPaceTrails([r],0,{liveIndex:model});
    }
    if(intelligenceHistory()!==archive)return null;
    model.baseline=model.n?pace(model.ms/model.n):18;
    liveRoadPaceCache.set(archive,model);
    return model;
  }
  async function historicalRoadInsight(saved,latest,state,current){
    if((saved.stops?.length||0)<5||!validMapPoint(latest)||Number(latest.accuracy)>60)return null;
    const slots=trackPointSlots(saved),end=slots.findLastIndex(p=>p&&p.timestamp<=latest.timestamp);
    if(end<1||trackBreakIndices(saved).includes(end))return null;
    const first=slots[end-1],second=slots[end];
    if(!heatTrackEdgeIsContinuous(first,second)||latest.timestamp-second.timestamp>120000)return null;
    const meters=distanceM(first,second);if(meters<4||meters>500)return null;
    const model=await liveHistoricalPaceModel(saved,current);if(!model?.byKey.size)return null;
    const parts=paceSectionKey(first,second,model.referenceLatitude).split(':').map(Number);
    let best=null;
    for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let turn=-1;turn<=1;turn++){
      const direction=(parts[2]+turn+6)%6,section=model.byKey.get(`${parts[0]+dx}:${parts[1]+dy}:${direction}`);
      if(!section||section.routeCount<2)continue;
      if(!best||section.routeCount>best.routeCount||section.routeCount===best.routeCount&&section.count>best.count)best=section;
    }
    if(!best)return null;
    const average=pace(best.totalMs/best.count);
    const key=`road:${best.key}`;if(state.shownKeys.includes(key))return null;const ratio=average/Math.max(1,model.baseline),today=Number(latest.segmentMs)>0?pace(Number(latest.segmentMs)):0,kind=ratio>=1.12?'Historically quick road section':ratio<=.88?'Historically tougher road section':'Familiar road section',tone=ratio>=1.12?'positive':ratio<=.88?'notice':'data';return{tone,icon:'⌁',eyebrow:'FAMILIAR ROAD',title:kind,detail:`Your saved history averages ${average.toFixed(1)} stops/hr through this approximate recorded section.`,metrics:[`${average.toFixed(1)}/hr history`,today?`${today.toFixed(1)}/hr today`:`${best.count} samples`],evidence:`${best.count} observations across ${best.routeCount} routes · GPS section, not a street address`,priority:3,key};
  }
  function deliveryFeedbackCanDisplay(){return deliveryFeedbackEnabled&&route&&!route.pausedAt&&document.visibilityState==='visible'&&!document.querySelector('.modal.open')&&!$('#achievementCelebration')?.classList.contains('show')&&!$('#milestoneBanner')?.classList.contains('show')&&!$('#stopConfirm')?.classList.contains('show')&&!$('#toteConfirm')?.classList.contains('show')&&$('#autoStopSuggestion')?.hidden!==false;}
  function hideDeliveryFeedback(){insightGeneration++;clearTimeout(deliveryFeedbackTimer);clearTimeout(deliveryFeedbackHideTimer);deliveryFeedbackTimer=null;deliveryFeedbackHideTimer=null;const banner=$('#deliveryFeedbackBanner');if(banner)banner.hidden=true;}
  function showDeliveryFeedback(insight){const banner=$('#deliveryFeedbackBanner');if(!banner||!insight)return;if(keepDriveClear()){rememberDriveRouteMoment(insight);return;}banner.classList.remove('positive','steady','notice','rare','data','hourly');banner.classList.add(insight.tone||'steady');if(String(insight.key||'').startsWith('hour:'))banner.classList.add('hourly');$('#deliveryFeedbackIcon').textContent=insight.icon||'◆';$('#deliveryFeedbackEyebrow').textContent=insight.eyebrow||'ROUTE MOMENT';$('#deliveryFeedbackTitle').textContent=insight.title;$('#deliveryFeedbackDetail').textContent=insight.detail;const metrics=$('#deliveryFeedbackMetrics');if(metrics)metrics.innerHTML=(insight.metrics||[]).slice(0,2).map(item=>`<span>${escapeHtml(String(item))}</span>`).join('');const evidence=$('#deliveryFeedbackEvidence');if(evidence)evidence.textContent=insight.evidence||'Built from this route’s saved timing';banner.hidden=false;rememberDriveRouteMoment(insight);void playDeliveryFeedbackSound(insight);const timer=banner.querySelector('.delivery-feedback-timer');if(timer){timer.style.animation='none';void timer.offsetWidth;timer.style.animation='';}clearTimeout(deliveryFeedbackHideTimer);deliveryFeedbackHideTimer=setTimeout(hideDeliveryFeedback,13000);}
  function displayPendingDeliveryFeedback(routeId,stopId){
    deliveryFeedbackTimer=null;
    if(String(route?.id)!==routeId||!deliveryFeedbackEnabled||routeFinishing||!ownsRouteForWrite())return;
    const state=deliveryFeedbackState(route),pending=state.pending,stop=route.stops.at(-1);
    if(!pending||!stop||stop.id!==(pending.stopId||stopId)||pending.expiresAt<=Date.now()){
      state.pending=null;return;
    }
    if(!deliveryFeedbackCanDisplay()){
      deliveryFeedbackTimer=setTimeout(()=>displayPendingDeliveryFeedback(routeId,stopId),5000);return;
    }
    state.pending=null;
    if(!runMoment('insight',pending,stop))return;
    state.lastShownStop=route.stops.length;state.lastShownAt=Date.now();
    state.shownKeys=[...new Set([...state.shownKeys,pending.key])].slice(-48);
    if(pending.priority<=1)state.nextStop=route.stops.length+5+stableHash(`${routeId}:${route.stops.length}:next`)%5;
    touchRoute(route);saveActiveRoute(true,true,'route-insight-shown');
  }
  function scheduleDeliveryFeedback(latest){
    clearTimeout(deliveryFeedbackTimer);deliveryFeedbackTimer=null;
    const generation=++insightGeneration;
    if(!deliveryFeedbackEnabled||!route||route.driveExperience==='basic'||!latest||['correction','recovered'].includes(latest.source))return;
    const routeId=String(route.id),stopId=latest.id,now=Date.now();
    if(now-Number(route.deliveryFeedback?.lastShownAt||0)<7*60000)return;
    const current=()=>generation===insightGeneration&&deliveryFeedbackEnabled&&!document.hidden&&
      route&&!route.pausedAt&&!routeFinishing&&!route.endedAt&&String(route.id)===routeId&&
      route.stops.at(-1)?.id===stopId&&Date.now()-now<30000;
    // Stop acknowledgement and its checkpoint always go first. Never run
    // historic GPS work synchronously in Stop Complete or during the cooldown.
    deliveryFeedbackTimer=setTimeout(async()=>{
      deliveryFeedbackTimer=null;
      if(!current()||!ownsRouteForWrite()||fieldAction?.state==='error')return;
      try{
        const stop=route.stops.at(-1),state=deliveryFeedbackState(route);
        const parcel=packageDeliveryInsight(route,stop,state);
        const road=parcel?.priority>3?null:await historicalRoadInsight(route,stop,state,current);
        if(!current()||!ownsRouteForWrite()||fieldAction?.state==='error')return;
        const next=deliveryFeedbackState(route),count=route.stops.length;
        const insight=road||parcel||(count>=next.nextStop&&deliveryFeedbackInsight(route,stop));
        if(!insight||next.shownKeys.includes(insight.key))return;
        next.pending={...insight,stopId,generatedAt:now,expiresAt:now+15*60000};
        deliveryFeedbackTimer=setTimeout(()=>displayPendingDeliveryFeedback(routeId,stopId),Math.max(0,1350-(Date.now()-now)));
      }catch(error){console.warn('Optional route insight skipped',error);}
    },300);
  }
  function maybeScheduleHourlyFeedback(){
    if(!deliveryFeedbackEnabled||!route||route.pausedAt||routeFinishing||writerBlocked||document.visibilityState!=='visible')return;
    const now=Date.now(), hourly=window.RouteHeatHourly, state=deliveryFeedbackState(route);
    // An older release could leave an hourly popup queued. The passive reading
    // replaces it; unrelated stop insights still get their own display slot.
    if(String(state.pending?.key||'').startsWith('hour:'))state.pending=null;
    if(state.pending&&Number(state.pending.expiresAt)>now&&!deliveryFeedbackTimer){
      deliveryFeedbackTimer=setTimeout(()=>displayPendingDeliveryFeedback(String(route?.id),'resume'),500);
    }
    if(!hourly||!hourly.eligible(route,now)||route.hourlyCheckIn?.key===hourly.keyAt(now)||foreignWriterActive(readRouteWriter()))return;
    const history=intelligenceHistory(),eta=(route.stops?.length>=6&&route.plannedStops>route.stops.length)?etaEstimate(route,now,history):null;
    const latest=hourly.compute(route,now,history,eta);if(!latest)return;
    route.hourlyCheckIn=latest;
    hourly.render(document,latest,true);
    runMoment('hourly',latest,hourly.copy(latest));
    touchRoute(route);saveActiveRoute(true,false,'hourly-check-in');
  }
  function startHourlyFeedback(){clearInterval(hourlyFeedbackTimer);hourlyFeedbackTimer=null;if(!route)return;maybeScheduleHourlyFeedback();hourlyFeedbackTimer=setInterval(maybeScheduleHourlyFeedback,15000);}
  // Locally anchored, two-line visual receipt. It occupies the tote button itself;
  // it never intercepts a hit, moves the dial or opens a dialog. The separate
  // last-action status announces device-save success/failure and exposes Undo.
  let driveToteNoticeTimer=0;
  function showDriveToteNotice(tote){
    const button=$('#driveToteBtn'),s=route?.delaySession,age=Date.now()-Number(s?.lastAt);
    if(!button||document.hidden||s&&age>=0&&age<=12000&&!s.stationary&&Number(s.lastSpeed)>=1.9)return;
    let notice=button.querySelector('.drive-tote-notice');
    if(!notice){notice=document.createElement('em');notice.className='drive-tote-notice';notice.setAttribute('aria-hidden','true');notice.append(document.createElement('b'),document.createElement('small'));button.append(notice);}
    const n=Number(tote.number),first=n===1;
    notice.firstChild.textContent=first?'Tote 1 opened':`Tote ${n-1} finished`;
    notice.lastChild.textContent=first?(tote.afterStop?`After stop ${tote.afterStop}`:'Before stop 1'):`Opening tote ${n}`;
    notice.dataset.toteId=tote.id;
    notice.hidden=false;button.classList.add('tote-notice-on');
    clearTimeout(driveToteNoticeTimer);driveToteNoticeTimer=setTimeout(()=>{notice.hidden=true;button.classList.remove('tote-notice-on');},2400);
  }
  function showToteConfirmation(tote){if($('#driveView').classList.contains('active')){showDriveToteNotice(tote);return;}clearTimeout(toteConfirmTimer);clearTimeout(confirmTimer);const stopOverlay=$('#stopConfirm'),toteOverlay=$('#toteConfirm');stopOverlay.classList.remove('show','multi-confirm');stopOverlay.setAttribute('aria-hidden','true');stopOverlay.hidden=true;[$('#stopBtn'),$('#driveStopBtn'),$('#multiStopBtn'),$('#driveMultiStopBtn')].forEach(button=>button.classList.remove('confirmed'));const first=Number(tote.number)===1,locationCopy=validMapPoint(tote)&&!tote.locationReason?'location marked':'GPS point unavailable';$('#confirmToteNumber').textContent=first?'TOTE 1 OPENED':`TOTE ${Number(tote.number)-1} FINISHED`;$('#confirmToteDetail').textContent=first?`Starting Tote 1 · ${tote.afterStop?`after stop ${tote.afterStop}`:'before stop 1'} · ${locationCopy}`:`Opening Tote ${tote.number} · after stop ${tote.afterStop||0} · ${locationCopy}`;toteOverlay.hidden=false;toteOverlay.setAttribute('aria-hidden','false');toteOverlay.classList.add('show');$('#toteBtn').classList.add('confirmed');$('#driveToteBtn').classList.add('confirmed');toteConfirmTimer=setTimeout(()=>{toteOverlay.classList.remove('show');toteOverlay.setAttribute('aria-hidden','true');toteOverlay.hidden=true;$('#toteBtn').classList.remove('confirmed');$('#driveToteBtn').classList.remove('confirmed');},1300);}
  function updateAutoStatus(text) {
  const enabled = autoMode !== 'off';
  const preparing = preparedStopMode();
  const modeLabel = preparing ? 'Manual finish' : autoMode === 'suggest' ? 'Suggest' : autoMode === 'auto' ? 'Auto' : 'Off';
  const badge = $('#autoModeBadge');
  const card = badge?.closest('.auto-detect-card');
  const hint = $('#autoTrainingHint');
  autoEnabled = enabled;
  if (badge) badge.textContent = modeLabel.toUpperCase();
  if (card) {
    card.classList.toggle('auto', !preparing && autoMode === 'auto');
    card.classList.toggle('suggest', !preparing && autoMode === 'suggest');
  }
  ['#autoToggle', '#settingsAutoDetect'].forEach(selector => {
    const input = $(selector);
    if (input) input.checked = enabled;
  });
  if (hint) hint.textContent = preparing ? 'Prepared stops wait for the center button. Your Auto Stop setting is remembered.' : autoMode === 'auto'
    ? 'Waits at least 60 seconds stopped, then counts after departure. Manual completion is immediate.'
    : autoMode === 'suggest'
      ? 'Waits at least 60 seconds stopped and for departure. Review suggestions while parked.'
      : 'Manual stop completion is ready. Choose Suggest or Auto to enable the assistant.';
  const el = $('#autoStatus');
  if (!el) return;
  if (preparing) { el.textContent = route?.pausedAt ? 'Prepared stop kept · route paused' : 'Manual finish · package and location selections wait for your tap'; return; }
  if (text) { el.textContent = text; return; }
  const locations = route?.autoServiceSession ? ` · ${armedMultiLocationCount()} locations armed` : '';
  el.textContent = !enabled ? 'Off · manual button still available'
    : !route ? `${modeLabel} · ready when route starts`
    : route.pausedAt ? `${modeLabel} · paused with route`
    : route.autoDepartureGuard ? `${modeLabel} · manual stop counted, next departure will not count twice`
    : detector.phase === 'candidate' ? `${modeLabel} · possible stop, checking at least 60 seconds stopped${locations}`
    : detector.phase === 'servicing' ? `${modeLabel} · service stop active, waiting for vehicle departure${locations}`
    : `${modeLabel} · monitoring movement${locations}`;
}
  function healthSnapshot(){const age=lastGpsAt?Math.max(0,Math.round((Date.now()-lastGpsAt)/1000)):Infinity;let gpsLabel='Waiting for GPS',gpsKind='warn';if(Number.isFinite(age)){if(age>35){gpsLabel=`Signal stale · ${age}s`;gpsKind='error';}else if(lastGpsAccuracy>45){gpsLabel=`Weak · ±${Math.round(lastGpsAccuracy)}m`;gpsKind='warn';}else if(lastGpsAccuracy>25){gpsLabel=`Fair · ±${Math.round(lastGpsAccuracy)}m`;gpsKind='warn';}else{gpsLabel=`Strong · ±${Math.round(lastGpsAccuracy)}m`;gpsKind='good';}}let batteryLabel='Unavailable',batteryKind='good';if(batteryManager){const percent=Math.round(batteryManager.level*100);batteryLabel=`${percent}%${batteryManager.charging?' · charging':''}`;batteryKind=percent<=15&&!batteryManager.charging?'error':percent<=30&&!batteryManager.charging?'warn':'good';}return{gpsLabel,gpsKind,batteryLabel,batteryKind};}
  function renderHealth(){shiftGlance?.status();const health=healthSnapshot(),gpsDot=$('#gpsDot');$('#settingsGpsHealth').textContent=health.gpsLabel;$('#settingsBatteryHealth').textContent=health.batteryLabel;if(lastGpsAt&&health.gpsKind==='error'){gpsDot.classList.remove('live');gpsDot.classList.add('warn');$('#gpsStatus').textContent='GPS stale';if(route&&document.visibilityState==='visible')scheduleGpsRestart();}else if(lastGpsAt){gpsDot.classList.remove('warn');gpsDot.classList.add('live');}}
  async function initBatteryHealth(){if(!navigator.getBattery){renderHealth();return;}try{batteryManager=await navigator.getBattery();['levelchange','chargingchange'].forEach(event=>batteryManager.addEventListener(event,renderHealth));}catch(error){}renderHealth();}
  function renderNeighborhoodSettingsStatus(){const toggle=$('#settingsNeighborhoodSnapshot'),status=$('#neighborhoodSettingsStatus');if(toggle)toggle.checked=neighborhoodSnapshotEnabled;if(!status)return;if(!neighborhoodSnapshotEnabled){refreshSnapshotRetry();status.textContent='Off · no Census lookup will run. Existing saved snapshots remain available until removed.';status.dataset.state='off';return;}const messages={ready:'On · signed in and ready to build after finished routes.',checking:'On · checking Cloud sign-in and Edge Function setup.','signed-out':'On · sign in to Cloud before RouteHeat can build snapshots.',offline:'On · saved snapshots work offline; new lookups wait for internet.','setup-error':'On · deploy the included Supabase Edge Function to finish setup.',error:'On · Neighborhood service needs attention before the next lookup.'};status.textContent=neighborhoodCloudState.message&&['setup-error','error'].includes(neighborhoodCloudState.status)?neighborhoodCloudState.message:(messages[neighborhoodCloudState.status]||messages.checking);status.dataset.state=neighborhoodCloudState.status;refreshSnapshotRetry();}
  function renderAtmosphereSettingsStatus(){if(!$('#settingsModal')?.classList.contains('open'))return;const toggle=$('#settingsRouteAtmosphere'),status=$('#atmosphereSettingsStatus'),missing=atmosphereEnabled&&window.RouteHeatAtmosphere?intelligenceHistory().filter(saved=>saved.endedAt&&window.RouteHeatAtmosphere.needsRefresh(saved)&&window.RouteHeatAtmosphere.coarseRoutePoint(saved)).length:0;if(toggle)toggle.checked=atmosphereEnabled;if(status)status.textContent=atmosphereEnabled?`On · ${missing?`${missing} saved route day${missing===1?' is':'s are'} ready to fill.`:'new saved routes will build automatically.'}`:'Off · existing saved atmosphere cards are kept.';if($('#backfillRouteAtmosphere'))$('#backfillRouteAtmosphere').disabled=!atmosphereEnabled||!missing;}
  let driveStudioReturnFocus=null,driveDistanceDisplayCache=null,driveDockObserver=null,lastDriveProgressSnapshot=null;
  function applyDriveAppearance(){
    const view=$('#driveView'),appearance=window.RouteHeatCustomize.normalize(driveAppearance);if(!view)return;
    for(const [name,value] of Object.entries({driveLayout:appearance.layout,drivePosition:appearance.position,driveSize:appearance.size,driveDial:appearance.dial,driveProgress:appearance.progress,cardColumns:appearance.cardColumns,cornerSize:appearance.cornerSize}))view.dataset[name]=value;
    document.body.dataset.driveLayout=appearance.layout;
    const selected=new Set(appearance.cards),wasGhostHidden=view.querySelector('[data-drive-card="ghost"]')?.hidden;
    view.querySelectorAll('[data-drive-card]').forEach(card=>{card.hidden=!selected.has(card.dataset.driveCard);card.style.order=String(appearance.cards.indexOf(card.dataset.driveCard));});
    if(wasGhostHidden&&selected.has('ghost')&&view.classList.contains('active'))renderGhostRun();
    view.dataset.cardsEmpty=String(!appearance.cards.length);
    $('#driveCards').hidden=!appearance.cards.length;$('#driveProgress').hidden=!appearance.showProgress;
    // Restyle the already-computed counters immediately. Changing appearance
    // does not scan stops or GPS, nor wait for the next full-panel refresh.
    if(view.classList.contains('active')&&lastDriveProgressSnapshot?.routeId===(route?.id??null)&&lastDriveProgressSnapshot){
      paintDriveProgress(lastDriveProgressSnapshot);
      if(appearance.progress==='ribbon'&&appearance.showProgress)paintPaceInstrument(route?activeMs(route):0);
    }
    if(typeof renderDriveFacts==='function')renderDriveFacts();
    renderDriveExtraReadings(routePackageStats(route));renderPackageControls();window.RouteHeatDriveGrid?.apply(appearance);
  }
  const driveControlPresets=Object.freeze({classic:{multiLayout:'dock',totePosition:'dock',toteStyle:'detailed',routeControlsPosition:'dock',routeControlsStyle:'split'},orbit:{multiLayout:'corners',totePosition:'below',toteStyle:'pill',routeControlsPosition:'dock',routeControlsStyle:'compact'},minimal:{multiLayout:'above',totePosition:'dock',toteStyle:'compact',routeControlsPosition:'dock',routeControlsStyle:'compact'},steady:{screenMode:'steady',position:'bottom',size:'small',cards:['stops','packages','remaining','finish'],showProgress:true,packagePosition:'below',multiLayout:'corners',totePosition:'dock',toteStyle:'compact',routeControlsPosition:'dock',routeControlsStyle:'minimized'}});
  function driveStudioMiniature(layout){return `<span class="studio-mini" data-mini-position="${layout.position}" data-mini-size="${layout.size}" data-mini-layout="${layout.id||layout.layout}" aria-hidden="true"><i class="studio-mini-dial"></i><i class="studio-mini-cards"><b></b><b></b><b></b><b></b></i></span>`;}
  function initDriveStudio(){
    if(!driveDockObserver&&typeof ResizeObserver==='function'){const dock=$('#driveView .drive-action-dock');if(dock){driveDockObserver=new ResizeObserver(()=>{const height=dock.getBoundingClientRect().height;$('#driveView').style.setProperty('--drive-dock-height',`${Math.ceil(height)}px`);});driveDockObserver.observe(dock);}}
    const api=window.RouteHeatCustomize,presets=$('#driveLayoutChoices'),cards=$('#driveCardChoices');if(!api||!presets||presets.dataset.ready)return;
    presets.innerHTML=Object.values(api.layouts).filter(item=>item.id!=='custom').map(item=>`<button type="button" data-drive-preset="${item.id}" aria-pressed="false">${driveStudioMiniature(item)}<span><b>${escapeHtml(item.label)}</b><small>${escapeHtml(item.description)}</small></span><i class="studio-selected-mark" aria-hidden="true">✓</i></button>`).join('');
    cards.innerHTML=api.cards.map(card=>`<div class="studio-card-choice" data-card-row="${card.id}"><label><input type="checkbox" data-drive-card-choice="${card.id}"><span><b>${escapeHtml(card.label)}</b><small>${escapeHtml(card.description)}</small></span></label><span class="studio-card-order" aria-hidden="true"></span><div class="studio-card-moves"><button type="button" data-move-card="${card.id}" data-direction="-1" aria-label="Move ${escapeHtml(card.label)} earlier">↑</button><button type="button" data-move-card="${card.id}" data-direction="1" aria-label="Move ${escapeHtml(card.label)} later">↓</button></div></div>`).join('');presets.dataset.ready='true';
  }
  function syncDriveAppearanceControls(studioOpening=false){
    initDriveStudio();const api=window.RouteHeatCustomize,appearance=api.normalize(driveAppearance),layout=api.layouts[appearance.layout];
    document.querySelectorAll('[data-drive-preset]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.drivePreset===appearance.layout)));
    for(const [id,key] of [['driveInfoPosition','position'],['driveDialSize','size'],['driveDialStyle','dial'],['driveProgressStyle','progress'],['driveMultiLayout','multiLayout'],['driveTotePosition','totePosition'],['driveToteStyle','toteStyle'],['driveRouteControlsPosition','routeControlsPosition'],['driveRouteControlsStyle','routeControlsStyle'],['driveToteSound','toteSound'],['driveScreenMode','screenMode'],['driveRouteBars','routeBars'],['driveCardColumns','cardColumns'],['driveCornerSize','cornerSize']])if($('#'+id))$('#'+id).value=appearance[key];
    if($('#driveShowProgress'))$('#driveShowProgress').checked=appearance.showProgress;
    const ribbonOptions=$('#driveRibbonOptions'),useRibbon=appearance.progress==='ribbon';
    if(ribbonOptions&&(studioOpening||$('#driveCustomizeModal').classList.contains('open'))){
      ribbonOptions.hidden=!useRibbon;
      if(useRibbon){
        $('#driveRibbonLook').value=appearance.ribbonLook;$('#driveRibbonPalette').value=appearance.ribbonPalette;
        $('#driveRibbonGlow').checked=appearance.ribbonGlow;
        $('#driveRibbonPaletteHelp').textContent=appearance.ribbonPalette==='aurora'?'Aurora keeps a teal and violet palette.':appearance.ribbonPalette==='ember'?'Ember keeps a gold and coral palette.':'Pace colors change with your recent delivery pace.';
        for(const input of ribbonOptions.querySelectorAll('input[data-ribbon-field]'))input.checked=appearance.ribbonFields.includes(input.dataset.ribbonField);
        $('#driveRibbonFieldCount').textContent=appearance.ribbonFields.length?appearance.ribbonFields.length+' selected':'Stops only';
        window.RouteHeatPaceRibbon?.preview($('#driveRibbonSample'),appearance);
      }
    }
    for(const button of document.querySelectorAll('[data-control-preset]')){const preset=driveControlPresets[button.dataset.controlPreset];button.setAttribute('aria-pressed',String(!!preset&&Object.entries(preset).every(([key,value])=>Array.isArray(value)?JSON.stringify(appearance[key])===JSON.stringify(value):appearance[key]===value)));}
    if($('#toteSoundStatus'))$('#toteSoundStatus').textContent=!soundEnabled?'Confirmation sounds are off in Settings.':appearance.toteSound==='off'?'Tote sound is off.':`Uses your confirmation sound volume · ${soundVolume}%.`;
    document.querySelectorAll('[data-card-row]').forEach(row=>{const id=row.dataset.cardRow,index=appearance.cards.indexOf(id),shown=index>=0;row.querySelector('input').checked=shown;row.style.order=String(shown?index:100+api.cards.findIndex(card=>card.id===id));row.querySelector('.studio-card-order').textContent=shown?String(index+1):'';row.querySelectorAll('button').forEach(button=>{button.disabled=!shown||(button.dataset.direction==='-1'?index===0:index===appearance.cards.length-1);});});
    if($('#driveCardCount'))$('#driveCardCount').textContent=`${appearance.cards.length} shown`;
    const summary=`${layout.label} · ${appearance.size} dial · ${appearance.cards.length} cards`;
    if($('#driveStudioStatus'))$('#driveStudioStatus').textContent=summary;
    if($('#settingsDriveSummary'))$('#settingsDriveSummary').textContent=summary;
    const preview=$('#driveStudioPreview');if(preview){preview.dataset.miniDial=appearance.dial;preview.dataset.miniProgress=appearance.progress;preview.innerHTML=`${driveStudioMiniature(appearance)}<div class="studio-preview-copy"><b>${escapeHtml(layout.label)}</b><span>Information ${appearance.position==='top'?'above':appearance.position==='bottom'?'below':`on the ${appearance.position}`}</span><small>${appearance.cards.length?appearance.cards.slice(0,3).map(id=>escapeHtml(api.cards.find(card=>card.id===id).label)).join(' · ')+(appearance.cards.length>3?' + more':''):'Dial and delivery controls'}</small></div>`;}
    document.querySelectorAll('[data-studio-theme]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.studioTheme===appThemePreference)));
    document.querySelectorAll('[data-studio-brightness]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.studioBrightness===themePreference)));
  }
  function openDriveStudio(opener=document.activeElement){
    window.RouteHeatLayoutLibrary?.open({
      capture:()=>({appearance:driveAppearance,mode:driveMode}),
      apply:p=>{setDriveAppearance(p.appearance,false);if(driveMode!==p.mode)setDriveMode(p.mode==='pro',false);},
      checkpoint:raw=>queueDurableCommit('layout-library',{[window.RouteHeatLayoutLibrary.key]:raw},true)
    });
    driveStudioReturnFocus=opener;hideDeliveryFeedback();if($('#settingsModal').classList.contains('open'))closeSettings();syncDriveAppearanceControls(true);const modal=$('#driveCustomizeModal');modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.classList.add('modal-scroll-locked');setTimeout(()=>$('#closeDriveStudio').focus(),0);
  }
  function closeDriveStudio(viewDrive=false){
    const modal=$('#driveCustomizeModal');modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.classList.remove('modal-scroll-locked');
    if(viewDrive){document.querySelector('.nav-item[data-view="driveView"]')?.click();setTimeout(()=>(document.body.classList.contains('drive-bars-minimized')?$('#driveCompactLayout'):$('#driveCustomizeBtn')).focus({preventScroll:true}),0);}else if(driveStudioReturnFocus?.id==='settingsDriveStudio'){openSettings();setTimeout(()=>$('#settingsDriveStudio').focus(),0);}else{const focus=driveStudioReturnFocus;(focus?.getClientRects?.().length?focus:document.body.classList.contains('drive-bars-minimized')?$('#driveCompactLayout'):$('#driveCustomizeBtn'))?.focus?.({preventScroll:true});}
  }
  function changeDriveStudioField(field,value){setDriveAppearance({...driveAppearance,layout:'custom',[field]:value,...(field==='position'&&['left','right'].includes(value)?{cardColumns:'auto'}:{})},false);if(field==='multiLayout')renderAutoMultiArm();}
  function moveDriveCard(id,direction){const cards=[...driveAppearance.cards],index=cards.indexOf(id),next=index+direction;if(index<0||next<0||next>=cards.length)return;[cards[index],cards[next]]=[cards[next],cards[index]];changeDriveStudioField('cards',cards);}
  function setDriveStudioTheme(value){if(!APP_THEMES.has(value))return;appThemePreference=value;try{localStorage.setItem(APP_THEME_STORE,value);}catch{}applyAppTheme();refreshAppThemeLayers();renderDrive();syncDriveAppearanceControls();}
  function setDriveStudioBrightness(value){if(!['dark','light','auto'].includes(value))return;themePreference=value;try{localStorage.setItem('routeheat.theme',value);}catch{}applyTheme();syncDriveAppearanceControls();}
  function renderDriveExtraReadings(packages,sharedEta=null,counted=window.RouteHeatPackages?.summary(route)){
    if(driveAppearance.cards.includes('projections')){const now=Date.now();window.RouteHeatProjections?.renderInto($('#driveProjections'),route,route?(sharedEta||etaEstimate(route,now)):null,now);}
    if($('#drivePackages'))$('#drivePackages').textContent=counted?.countedStops?`${counted.delivered.toLocaleString()}${counted.complete?'':'+'}`:route&&packages.total!=null?packageTotalLabel(packages):'—';
    if($('#drivePackageCoverage'))$('#drivePackageCoverage').textContent=!route?'Start a route':counted?.countedStops?`${counted.countedStops}/${counted.totalStops} stops counted${counted.loaded==null?'':` · ${counted.loaded} planned`}`:packages.total==null?'No count entered':packages.partial?'Partial route plan':'Entered route plan';
    if(driveAppearance.cards.includes('distance')){const key=route?`${route.id}:${route.track?.length||0}:${route.track?.at(-1)?.timestamp||''}:${route.recordedDistanceMeters||0}:${distanceUnits}`:'idle';if(driveDistanceDisplayCache?.key!==key)driveDistanceDisplayCache={key,text:route?formatDistance(trackDistance(route)):'—'};if($('#driveDistance'))$('#driveDistance').textContent=driveDistanceDisplayCache.text;}
  }

  function applyDriveMode(){const view=$('#driveView'),pro=driveMode==='pro';view?.classList.toggle('drive-pro',pro);if($('#driveProBadge'))$('#driveProBadge').hidden=!pro;if($('#settingsDrivePro'))$('#settingsDrivePro').checked=pro;}
  function setDriveMode(enabled,announce=true){driveMode=enabled?'pro':'standard';try{localStorage.setItem(DRIVE_MODE_STORE,driveMode);}catch{}queueDurableCommit('drive-mode',{[DRIVE_MODE_STORE]:driveMode},true);applyDriveMode();renderDrive();if(announce)toast(driveMode==='pro'?'Pace edge lighting on':'Pace edge lighting off');}
  function syncSettingsUi(reapply=true){if(reapply){applyTheme();applyDriveMode();applyDriveAppearance();syncDriveAppearanceControls();}$('#settingsDrivePro').checked=driveMode==='pro';$('#settingsRouteAtmosphere').checked=atmosphereEnabled;$('#settingsSound').checked=soundEnabled;$('#settingsVibration').checked=vibrationEnabled;$('#settingsAutoDetect').checked=autoEnabled;$('#settingsMapFollow').checked=mapFollowEnabled;if($('#settingsDeliveryFeedback'))$('#settingsDeliveryFeedback').checked=deliveryFeedbackEnabled;$('#soundVolume').value=String(soundVolume);$('#soundVolumeValue').textContent=`${soundVolume}%`;document.querySelectorAll('#soundChoices button').forEach(button=>button.classList.toggle('active',button.dataset.sound===soundProfile));document.querySelectorAll('#unitChoices button').forEach(button=>button.classList.toggle('active',button.dataset.units===distanceUnits));renderNeighborhoodSettingsStatus();if(reapply)renderAtmosphereSettingsStatus();renderHealth();}
  const storageSizeLabel=bytes=>{const value=Math.max(0,Number(bytes)||0);return value<1048576?`${Math.max(value?1:0,Math.round(value/1024))} KB`:`${(value/1048576).toFixed(value<10485760?1:0)} MB`;};
  async function updateStorageEstimate(){
    let localBytes=0;try{for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i),value=localStorage.getItem(key)||'';localBytes+=(key.length+value.length)*2;}}catch{}
    let journal={logicalBytes:0,checkpoints:0,journalEntries:0};try{if(!durableStorageInit)durableStorageInit=initDurableStorage();await durableStorageInit;journal=await durableStorage?.stats?.()||journal;}catch{}
    const controlledBytes=localBytes+Math.max(0,Number(journal.logicalBytes)||0),label=$('#settingsStorage'),detail=$('#settingsStorageDetail');if(label)label.textContent=`${storageSizeLabel(controlledBytes)} records`;
    let browserText='Safari/browser total is an approximate origin estimate',pressureText='';try{if(navigator.storage?.estimate){const estimate=await navigator.storage.estimate(),usage=Number(estimate.usage),quota=Number(estimate.quota);if(Number.isFinite(usage)&&usage>=0)browserText=`Browser estimate ${storageSizeLabel(usage)} (approximate${usage>Math.max(25*1048576,controlledBytes*8)?' and much larger than RouteHeat records':''})`;if(Number.isFinite(usage)&&Number.isFinite(quota)&&quota>0){const percent=Math.round(usage/quota*100);pressureText=percent>=85?` · storage pressure ${percent}% — free device space soon`:` · ${percent}% of browser quota`;}}}catch{}
    if(detail)detail.textContent=`RouteHeat controls ${storageSizeLabel(controlledBytes)} across its mirror and protected journal · ${browserText}${pressureText}. ${journal.checkpoints||0} recovery checkpoint${Number(journal.checkpoints)===1?'':'s'} retained.`;
    return{localBytes,journalBytes:Number(journal.logicalBytes)||0,controlledBytes};
  }
  async function optimizeRouteHeatStorage(){const button=$('#settingsOptimizeStorage');if(button){button.disabled=true;button.textContent='Optimizing…';}try{const result=await durableStorage?.optimize?.();await updateStorageEstimate();toast(result?.optimized?`Storage optimized · ${result.removedCheckpoints||0} redundant checkpoint${result?.removedCheckpoints===1?'':'s'} removed`:'RouteHeat records are already lean');}catch{toast('Storage optimization could not finish · no route data was removed');}finally{if(button){button.disabled=false;button.textContent='Optimize safely';}}}
  function readinessSnapshot(){
    const health=healthSnapshot(),gpsReady=lastGpsAt&&Date.now()-lastGpsAt<=35000&&Number(lastGpsAccuracy)<=60,audioReady=!soundEnabled||fieldAudio?.status()==='ready',storageReady=durableStorageStatus.state==='saved'||durableStorageStatus.state==='recovered',cloudText=String($('#cloudText')?.textContent||''),cloudReady=navigator.onLine&&/synced|syncing/i.test(cloudText),batteryWarning=health.batteryKind==='error';
    return{version:1,checkedAt:Date.now(),gps:{state:gpsReady?(lastGpsAccuracy<=25?'ready':'warning'):'warning',label:gpsReady?health.gpsLabel:'Waiting for a fresh GPS fix'},audio:{state:audioReady?'ready':'warning',label:!soundEnabled?'Confirmation sound is off':audioReady?'Confirmation sound ready':'Tap check to unlock sound'},storage:{state:storageReady?'ready':durableStorageStatus.state==='error'?'error':'warning',label:durableStorageStatus.backend==='indexedDB'?'Transactional device journal ready':durableStorageStatus.message||'Local device save active'},cloud:{state:cloudReady?'ready':navigator.onLine?'warning':'warning',label:cloudReady?cloudText:navigator.onLine?'Cloud backup not yet verified':'Offline · finished routes will sync later'},battery:{state:batteryWarning?'warning':'ready',label:health.batteryLabel}};
  }
  // The preview is optional; only Start reads and commits the actual form.
  // Don't normalize years of saved GPS data on a numeric keyboard event.
  let goalPreviewTimer=0,goalPreviewIdle=0,goalPreviewRevision=0,goalSheetRevision=0;
  function cancelGoalPreview(){
    ++goalPreviewRevision;
    clearTimeout(goalPreviewTimer);goalPreviewTimer=0;
    if(goalPreviewIdle)window.cancelIdleCallback?.(goalPreviewIdle);
    goalPreviewIdle=0;
  }
  function scheduleGoalPreview(delay=420){
    cancelGoalPreview();
    const modal=$('#goalModal'),revision=goalPreviewRevision;
    if(!modal.classList.contains('open'))return;
    const deliver=()=>{
      if(revision!==goalPreviewRevision||route||!modal.classList.contains('open'))return;
      goalPreviewIdle=0;
      renderRouteSetupIntelligence();
    };
    goalPreviewTimer=setTimeout(()=>{
      if(revision!==goalPreviewRevision)return;
      goalPreviewTimer=0;
      if(typeof window.requestIdleCallback==='function')goalPreviewIdle=window.requestIdleCallback(deliver,{timeout:300});
      else deliver();
    },delay);
  }
  function onGoalPreviewChange(event){
    if(event.type==='change'){
      const enabled=$('#ghostEnabledInput').checked;
      $('#ghostDifficultyInput').disabled=!enabled;
      if(!enabled)$('#ghostSetupSummary').textContent='Ghost Run off for this route. You can still review pace and ETA.';
      scheduleGoalPreview(0);
    }else scheduleGoalPreview();
  }
  // Package entry does not affect the prediction. Only postpone a pending one.
  $('#totalPackagesInput')?.addEventListener('input',()=>{if(goalPreviewTimer||goalPreviewIdle)scheduleGoalPreview();});
  function beginGoalPreview(modal,event){
    const sheet=modal.querySelector('.goal-modal-card'),epoch=++goalSheetRevision;
    const enabled=$('#ghostEnabledInput').checked;
    $('#ghostDifficultyInput').disabled=!enabled;
    $('#ghostSetupSummary').textContent=enabled?'Checking saved routes…':'Ghost Run off for this route. You can still review pace and ETA.';
    $('#preRouteForecastRange').textContent='Checking route plan…';
    $('#preRouteForecastFactors').textContent='Pace goal and planned stops';
    $('#preRouteForecastConfidence').textContent='Waiting';
    $('#preRouteForecastConfidence').className='eta-confidence waiting';
    const opener=document.activeElement;
    // Paint the target fields before optional sections and never move focus off
    // a field the driver has already chosen while the sheet was opening.
    const staged=event?.detail>0;
    sheet.classList.toggle('target-fields-first',staged);
    if(!staged)$('#paceGoalInput').focus({preventScroll:true});
    else requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(epoch!==goalSheetRevision||!modal.classList.contains('open'))return;
      sheet.classList.remove('target-fields-first');
      if(document.activeElement===opener||document.activeElement===document.body)$('#paceGoalInput').focus({preventScroll:true});
    }));
    scheduleGoalPreview();
  }
  function renderPreRouteForecast(history,prediction){
    const range=$('#preRouteForecastRange'),confidence=$('#preRouteForecastConfidence'),factors=$('#preRouteForecastFactors');if(!range&&!confidence&&!factors)return;
    const now=Date.now(),planned=Math.max(1,Number($('#plannedStopsInput')?.value)||100),paceGoal=Math.max(1,Number($('#paceGoalInput')?.value)||20),sample={id:'setup-preview',startedAt:now,plannedStops:planned,paceGoal,stops:[],totes:[],track:[],pauses:[],phases:[{id:'phase-main',type:'original',startedAt:now}],routeFamily:prediction?.family||null},eta=etaEstimate(sample,now,history);
    if(range)range.textContent=eta?.label||'Waiting for route plan';if(confidence){confidence.textContent=eta?`${eta.confidence} confidence`:'No forecast yet';confidence.className=`eta-confidence ${eta?.confidence||'waiting'}`;}if(factors)factors.textContent=eta?.historyCount?`${eta.historyCount} comparable route${eta.historyCount===1?'':'s'} · ${planned} planned stops`:`Pace goal + ${planned} planned stops · history will tighten the range`;
  }
  function renderRouteReadiness(snapshot=readinessSnapshot()){
    const container=$('#routeReadiness'),summary=$('#routeReadinessSummary'),list=$('#routeReadinessList');if(container)container.dataset.state=Object.values(snapshot).some(item=>item?.state==='error')?'error':Object.values(snapshot).some(item=>item?.state==='warning')?'warning':'ready';
    const checks=['gps','audio','storage','cloud'],ready=checks.filter(key=>snapshot[key]?.state==='ready').length;if(summary)summary.textContent=ready===checks.length?'Ready to protect and track this route':`${ready} of ${checks.length} checks ready · route can still start`;
    checks.forEach(key=>{const item=list?.querySelector(`[data-readiness="${key}"]`)||document.querySelector(`[data-readiness="${key}"]`);if(!item)return;item.dataset.state=snapshot[key].state;const copy=item.querySelector('small')||item.querySelector('span:last-child');if(copy)copy.textContent=snapshot[key].label;});return snapshot;
  }
  async function runReadinessCheck(){getPosition(false);if(soundEnabled)await primeAudio();await updateStorageEstimate();renderRouteReadiness();scheduleGoalPreview(0);toast('Route readiness refreshed');}
  let settingsOpenEpoch=0,settingsSectionObserver=null;
  function cancelSettingsSections(){settingsOpenEpoch++;settingsSectionObserver?.disconnect();settingsSectionObserver=null;}
  function readSettingsSections(epoch){
    const modal=$('#settingsModal');if(epoch!==settingsOpenEpoch||!modal.classList.contains('open'))return;
    const tasks=new Map([[$('#atmosphereSettingsStatus')?.closest('.settings-section'),renderAtmosphereSettingsStatus],[$('#settingsStorage')?.closest('.settings-section'),()=>{renderDurableStorageStatus();void updateStorageEstimate();}],[$('#settingsRecentlyDeletedSummary')?.closest('.settings-section'),updateRecentlyDeletedSummary]]);
    tasks.delete(null);tasks.delete(undefined);
    if(typeof IntersectionObserver!=='function'){tasks.forEach(read=>read());return;}
    const observer=new IntersectionObserver(entries=>{if(epoch!==settingsOpenEpoch)return;for(const entry of entries){const read=tasks.get(entry.target);if(!entry.isIntersecting||!read)continue;observer.unobserve(entry.target);tasks.delete(entry.target);read();}if(!tasks.size)observer.disconnect();},{root:null,rootMargin:'80px 0px'});
    settingsSectionObserver=observer;tasks.forEach((_,el)=>observer.observe(el));
  }
  function openSettings({revealAll=false,pointerType=""}={}){
    cancelSettingsSections();const epoch=settingsOpenEpoch,modal=$('#settingsModal');
    const opener=document.activeElement,keyboard=opener?.matches?.(':focus-visible');
    // For a fresh touch opening, paint the actual header, close button and
    // top controls before revealing the long sheet. Preserve a scrolled reopen.
    const staged=!keyboard&&!settingsWasScrolled&&!revealAll;
    modal.classList.toggle('settings-entering',staged);
    modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.classList.add('modal-scroll-locked');
    syncSettingsUi(false);
    // Give the opened sheet a paint opportunity. Never scan an entire route
    // archive or re-parent dial controls just because the user tapped Settings.
    // Move focus once, not after a scroll/tap. Delayed focus can scroll a
    // sheet back to its header in WebKit even with preventScroll specified.
    const sheet=modal.querySelector('.settings-sheet');
    const focusTarget=settingsWasScrolled&&!keyboard?sheet:$('#closeSettings');
    const touch=pointerType==='touch'&&!keyboard;
    if(!touch)focusTarget.focus({preventScroll:true});
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(epoch!==settingsOpenEpoch||!modal.classList.contains('open'))return;
      // Give a touch-opened sheet a paint before a focus operation can force
      // layout. Never take focus back from an input, nested dialog or scroll.
      if(touch&&!sheet.scrollTop&&document.activeElement===document.body&&
          !modal.inert&&!document.querySelector('dialog[open]')){
        focusTarget.focus({preventScroll:true});
      }
      modal.classList.remove('settings-entering');readSettingsSections(epoch);
    }));
  }
  let settingsWasScrolled=false;
  function closeSettings(){const modal=$('#settingsModal');settingsWasScrolled=modal.querySelector('.settings-sheet').scrollTop>0;cancelSettingsSections();modal.classList.remove('open','settings-entering');modal.setAttribute('aria-hidden','true');document.body.classList.remove('modal-scroll-locked');const trigger=$('#settingsBtn'),epoch=settingsOpenEpoch;queueMicrotask(()=>{if(epoch===settingsOpenEpoch&&!document.querySelector('.modal.open,dialog[open]')&&(document.activeElement===document.body||modal.contains(document.activeElement)))trigger.focus({preventScroll:true});});if(!map)scheduleInitialLiveMap();}

  const ROUTE_SCAN_FIELDS=Object.freeze({stops:'scanStops',multiLocationStops:'scanMultiLocationStops',totalLocations:'scanTotalLocations',totalPackages:'scanTotalPackages',stopsToDo:'scanStopsToDo',stopsSuccessful:'scanStopsSuccessful',packagesToDeliver:'scanPackagesToDeliver'});
  function routeScanProgress(title,detail,state='') {const card=$('#routeScanProgress');if(!card)return;card.className=`route-scan-progress${state?` ${state}`:''}`;const strong=card.querySelector('b'),small=card.querySelector('small');if(strong)strong.textContent=title;if(small)small.textContent=detail;}
  function writeRouteScanReview(parsed){const fields=parsed?.fields||{};Object.entries(ROUTE_SCAN_FIELDS).forEach(([key,id])=>{const input=$(`#${id}`);if(input)input.value=fields[key]==null?'':String(fields[key]);});const warnings=[...(parsed?.errors||[]),...(parsed?.warnings||[])],confidence=$('#routeScanConfidence'),warningBox=$('#routeScanWarnings');if(confidence){const level=parsed?.confidenceLevel||'low',percent=Math.round(Number(parsed?.confidence||0)*100);confidence.textContent=parsed?.capturedCount?`${level.toUpperCase()} · ${percent}%`:'REVIEW';confidence.dataset.level=level;}if(warningBox){warningBox.textContent=warnings.length?warnings.join(' '):'All detected values look internally consistent. Please confirm them against the screenshot.';warningBox.classList.toggle('has-warning',warnings.length>0);}if($('#applyRouteScan'))$('#applyRouteScan').disabled=!parsed?.capturedCount;}
  function readRouteScanReview(){const raw={};Object.entries(ROUTE_SCAN_FIELDS).forEach(([key,id])=>raw[key]=$(`#${id}`)?.value??'');return window.RouteHeatIntake?.validate(raw)||{valid:false,fields:raw,errors:['Route summary reader is unavailable.'],warnings:[],capturedCount:0};}
  function openRouteScan(){if(!window.RouteHeatIntake){toast('Route summary reader could not start');return;}routeScanReturnFocus=document.activeElement;const modal=$('#routeScanModal');modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.classList.add('modal-scroll-locked');writeRouteScanReview({fields:pendingRouteIntake||{},capturedCount:pendingRouteIntake?Object.values(pendingRouteIntake).filter(value=>Number.isFinite(value)).length:0,confidenceLevel:pendingRouteIntake?.confidence||'low',confidence:pendingRouteIntake?.confidence==='high'?.92:pendingRouteIntake?.confidence==='medium'?.76:.5,warnings:[],errors:[]});routeScanProgress('Waiting for a screenshot','You can also paste text copied with Apple Live Text below.');setTimeout(()=>$('#routeScanImage').focus(),0);}
  function closeRouteScan(restoreFocus=true){
    const modal=$('#routeScanModal'),focus=routeScanReturnFocus;
    modal.classList.remove('open');modal.setAttribute('aria-hidden','true');routeScanReturnFocus=null;
    if(routeScanObjectUrl){URL.revokeObjectURL(routeScanObjectUrl);routeScanObjectUrl=null;}
    const preview=$('#routeScanPreview'),input=$('#routeScanImage'),text=$('#routeScanText');
    if(preview){preview.removeAttribute('src');preview.hidden=true;}
    if(input)input.value='';
    if(text)text.value='';
    Object.values(ROUTE_SCAN_FIELDS).forEach(id=>{const field=$(`#${id}`);if(field)field.value='';});
    if($('#applyRouteScan'))$('#applyRouteScan').disabled=true;
    if(!document.querySelector('.modal.open'))document.body.classList.remove('modal-scroll-locked');
    if(restoreFocus&&focus?.isConnected&&focus.getClientRects().length)setTimeout(()=>focus.focus(),0);
  }
  function parseRouteScanText(){const parsed=window.RouteHeatIntake?.parse($('#routeScanText')?.value||'');if(!parsed)return;writeRouteScanReview(parsed);routeScanProgress(parsed.capturedCount?`${parsed.capturedCount} values found`:'No route values found',parsed.capturedCount?'Review every number below before applying.':'Paste the visible summary labels and numbers, then try again.',parsed.capturedCount?'ready':'error');}
  async function scanRouteSummaryImage(file){if(!file)return;if(routeScanObjectUrl)URL.revokeObjectURL(routeScanObjectUrl);routeScanObjectUrl=URL.createObjectURL(file);const preview=$('#routeScanPreview');preview.src=routeScanObjectUrl;preview.hidden=false;$('#applyRouteScan').disabled=true;routeScanProgress('Preparing private scan','The screenshot stays on this device.','scanning');try{const result=await window.RouteHeatIntake.recognizeImage(file,progress=>{const percent=Math.round(Math.max(0,Math.min(1,Number(progress?.progress)||0))*100),stage=progress?.stage==='library'?'Loading private reader':progress?.stage==='image'?'Preparing screenshot':'Reading route summary';routeScanProgress(stage,progress?.status==='ready'?'Reader ready':`${progress?.status||'working'}${percent?` · ${percent}%`:''}`,'scanning');});if(!$('#routeScanModal').classList.contains('open'))return;$('#routeScanText').value=result.text||'';writeRouteScanReview(result.parsed);routeScanProgress(result.parsed.capturedCount?`${result.parsed.capturedCount} values found`:'Scan needs a little help',result.parsed.capturedCount?'Compare them with the screenshot and edit anything that is off.':'Use Apple Live Text or type the numbers into the review fields.',result.parsed.capturedCount?'ready':'error');}catch(error){console.warn('[RouteHeat] Private screenshot intake unavailable',error);routeScanProgress('Screenshot could not be read',navigator.onLine?'Use Apple Live Text or enter the numbers below.':'The first scan needs internet; paste or enter the visible numbers instead.','error');toast('Scan unavailable · manual review is ready');}}
  function applyRouteScan(){const checked=readRouteScanReview();if(!checked.valid){writeRouteScanReview({...checked,confidenceLevel:'low',confidence:0});toast(checked.errors?.[0]||'Enter at least one route number');return;}const fields=checked.fields,contradiction=checked.warnings.some(message=>/does not match|greater than|lower than/i.test(message));pendingRouteIntake=normalizeRouteIntake({...fields,source:$('#routeScanImage')?.files?.length?'screenshot':'pasted-text',capturedAt:Date.now(),confidence:contradiction?'low':checked.capturedCount>=5?'high':'medium'});if(fields.stops!=null)$('#plannedStopsInput').value=String(Math.max(1,fields.stops));if(fields.totalPackages!=null)$('#totalPackagesInput').value=String(fields.totalPackages);const applied=$('#routeScanApplied'),parts=[];if(fields.stops!=null)parts.push(`${fields.stops} stops`);if(fields.totalLocations!=null)parts.push(`${fields.totalLocations} locations`);if(fields.multiLocationStops!=null)parts.push(`${fields.multiLocationStops} multis`);if(fields.totalPackages!=null)parts.push(`${fields.totalPackages} packages`);applied.textContent=`Summary applied · ${parts.join(' · ')||`${checked.capturedCount} values saved`}`;applied.hidden=false;scheduleGoalPreview(0);closeRouteScan(false);setTimeout(()=>$('#plannedStopsInput').focus(),0);toast('Route summary applied · review before starting');}

  function renderAtmosphereCard(saved,selector){const card=$(selector),api=window.RouteHeatAtmosphere;if(!card||!saved||!api)return;const request=atmosphereRequests.get(String(saved.id));let state=request?.status||(!atmosphereEnabled?'off':'idle'),message=request?.message||'';if(state==='idle'&&!saved.atmosphere){if(!api.coarseRoutePoint(saved)){state='error';message='A trustworthy GPS trail or mapped stop is needed.';}else if(!navigator.onLine){state='error';message='Connect to the internet to build the full-route weather report.';}}api.renderCard(card,saved,{units:distanceUnits,state,message});}
  function syncReportAtmosphereText(saved){if(!saved||String(saved.id)!==String(reportRouteId))return;const phrase=window.RouteHeatAtmosphere?.shortPhrase(saved.atmosphere,distanceUnits)||'';reportText=reportBaseText+(phrase?' · '+phrase:'');}
  function renderOpenAtmosphereCards(routeId=null){if(detailRoute&&(!routeId||String(detailRoute.id)===String(routeId))){detailRoute=routes().find(saved=>String(saved.id)===String(detailRoute.id))||detailRoute;renderAtmosphereCard(detailRoute,'#detailAtmosphere');}if(reportRouteId&&(!routeId||String(reportRouteId)===String(routeId))){const saved=routes().find(item=>String(item.id)===String(reportRouteId));if(saved){renderAtmosphereCard(saved,'#reportAtmosphere');syncReportAtmosphereText(saved);}}}
  async function requestRouteAtmosphere(routeId,{automatic=false}={}){
    routeId=String(routeId||'');const atmosphereApi=window.RouteHeatAtmosphere;
    if(!routeId||!atmosphereApi||automatic&&!atmosphereEnabled||atmosphereRequests.get(routeId)?.status==='loading')return false;
    const original=(automatic?intelligenceHistory():routes()).find(saved=>String(saved.id)===routeId);if(!original?.endedAt)return false;
    if(!atmosphereApi.coarseRoutePoint(original)){atmosphereRequests.set(routeId,{status:'error',message:'A trustworthy GPS trail or mapped stop is needed.'});renderOpenAtmosphereCards(routeId);return false;}
    if(!navigator.onLine){atmosphereRequests.set(routeId,{status:'error',message:'Connect to the internet to add modeled conditions.'});renderOpenAtmosphereCards(routeId);return false;}
    const previousAttempt=atmosphereAttemptedThisSession.get(routeId),attemptAt=Date.now();
    atmosphereAttemptedThisSession.set(routeId,{at:attemptAt,failures:previousAttempt?.failures||0,nextAttemptAt:attemptAt+300000});
    atmosphereRequests.set(routeId,{status:'loading',message:'Matching route hours to up to three rounded areas.'});renderOpenAtmosphereCards(routeId);
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);
    try{
      const atmosphere=await atmosphereApi.fetchForRoute(original,{signal:controller.signal});
      // A passive response that outlived the idle window must not re-write the
      // archive under numeric entry or an active/recovering shift.
      if(automatic&&(!atmosphereEnabled||backgroundDelay()>0||weatherBackfillBusy())){
        atmosphereRequests.delete(routeId);atmosphereAttemptedThisSession.delete(routeId);renderOpenAtmosphereCards(routeId);return false;
      }
      const all=routes().slice(),index=all.findIndex(saved=>String(saved.id)===routeId);if(index<0)return false;
      const saved=cloneRouteData(all[index]);if(atmosphereApi.fingerprint(saved)!==atmosphere.fingerprint)throw new Error('Route changed during atmosphere lookup');
      // An observation may have been added, changed, or removed during this lookup.
      saved.atmosphere=atmosphereApi.withObservation(atmosphere,saved.atmosphere?.observation);touchRoute(saved,true);all[index]=saved;
      if(!await saveReportEnrichment(all,'weather-report',()=>atmosphereEnabled||!automatic))throw new Error('The atmosphere card could not be saved yet');
      atmosphereAttemptedThisSession.set(routeId,{at:Date.now(),failures:0,nextAttemptAt:Date.now()+atmosphereApi.refreshDelayMs(atmosphere)});atmosphereRequests.delete(routeId);
      window.dispatchEvent(new CustomEvent('routeheat:route-saved',{detail:{route:saved,source:'atmosphere'}}));renderHistory();renderOpenAtmosphereCards(routeId);renderAtmosphereSettingsStatus();if(!automatic)toast('Route Atmosphere saved');return true;
    }catch(error){
      const failures=Math.min(6,(previousAttempt?.failures||0)+1),message=atmosphereApi.errorMessage(error);
      atmosphereAttemptedThisSession.set(routeId,{at:Date.now(),failures,nextAttemptAt:Date.now()+Math.min(3600000,300000*2**(failures-1))});
      atmosphereRequests.set(routeId,{status:'error',message});renderOpenAtmosphereCards(routeId);if(!automatic)toast(message);return false;
    }finally{clearTimeout(timeout);}
  }
  // A fresh Home Screen launch is for the driver. Never start a background
  // archive scan in the middle of a gesture, keyboard entry or navigation.
  let backgroundAfter=performance.now()+10000;
  const deferBackground=()=>{backgroundAfter=Math.max(backgroundAfter,performance.now()+5000);};
  for(const type of ['pointerdown','input','wheel','keydown','scroll'])
    document.addEventListener(type,deferBackground,{capture:true,passive:true});
  const backgroundDelay=()=>Math.max(0,backgroundAfter-performance.now());
  let weatherIdleTimer=0,weatherIdleAfter=performance.now()+15000;
  const weatherBackfillBusy=()=>route||pendingRecoveryRoute||routeFinishing||document.visibilityState==='hidden'||historyMutationInProgress||!!$('#settingsModal.open,#goalModal.open,#recoveryModal.open,#writerConflictModal.open,#experienceChoice[open],#launchScreen:not(.hide)');
  async function resumeAutomaticAtmosphereQueue({manual=false}={}){
    if(manual||Date.now()-atmosphereBudgetAt>=86400000){atmosphereBackfillRemaining=manual?50:8;atmosphereBudgetAt=Date.now();if(manual)atmosphereAttemptedThisSession.clear();}
    if(atmosphereQueueRunning||!atmosphereEnabled||!window.RouteHeatAtmosphere||!navigator.onLine||route||document.visibilityState==='hidden'||atmosphereBackfillRemaining<=0)return;
    clearTimeout(weatherIdleTimer);weatherIdleTimer=0;
    const idleWait=manual?0:Math.max(backgroundDelay(),weatherIdleAfter-performance.now());
    if(weatherBackfillBusy()||idleWait>0){
      weatherIdleTimer=setTimeout(()=>resumeAutomaticAtmosphereQueue(),Math.max(3000,idleWait));return;
    }
    // Evaluate the newest candidate first. Don't run geometry checks for
    // every old route, then throw all but one result away.
    const next=intelligenceHistory().slice().sort((a,b)=>Number(b.startedAt)-Number(a.startedAt)).find(saved=>saved.endedAt&&(atmosphereAttemptedThisSession.get(String(saved.id))?.nextAttemptAt||0)<=Date.now()&&window.RouteHeatAtmosphere.needsRefresh(saved)&&window.RouteHeatAtmosphere.coarseRoutePoint(saved));if(!next)return;
    atmosphereQueueRunning=true;atmosphereBackfillRemaining--;
    try{await requestRouteAtmosphere(next.id,{automatic:true});}finally{atmosphereQueueRunning=false;}
    if(atmosphereBackfillRemaining>0)weatherIdleTimer=setTimeout(()=>resumeAutomaticAtmosphereQueue(),2500);
  }
  async function saveAtmosphereObservation(routeId,observation){
    const api=window.RouteHeatAtmosphere,all=routes().slice(),index=all.findIndex(saved=>String(saved.id)===String(routeId));if(index<0||!api)return false;
    const saved=cloneRouteData(all[index]),updated=api.withObservation(saved.atmosphere,observation);if(!updated){toast('Build the route weather report before adding an observation');return false;}
    if(observation&&!updated.observation){toast('Choose the weather and when you experienced it');return false;}
    saved.atmosphere=updated;touchRoute(saved,true);all[index]=saved;if(!await saveRoutes(all)){toast('Could not save the observation. Try again after freeing device storage.');return false;}
    window.dispatchEvent(new CustomEvent('routeheat:route-saved',{detail:{route:saved,source:'atmosphere'}}));renderHistory();renderOpenAtmosphereCards(routeId);toast(observation?'Your weather observation is saved':'Weather observation removed');return true;
  }
  function openWhatsNew(force=false){if(!force&&(route||document.querySelector('.modal.open')))return false;whatsNewReturnFocus=document.activeElement;try{localStorage.setItem(WHATS_NEW_STORE,'12.0.2');}catch{}const modal=$('#whatsNewModal'),closeButton=$('#closeWhatsNew'),doneButton=$('#doneWhatsNew');closeButton.onclick=()=>closeWhatsNew();doneButton.onclick=()=>closeWhatsNew();modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.classList.add('modal-scroll-locked');setTimeout(()=>doneButton.focus(),0);return true;}
  function closeWhatsNew(restoreFocus=true){const modal=$('#whatsNewModal'),focus=whatsNewReturnFocus;modal.classList.remove('open');modal.setAttribute('aria-hidden','true');whatsNewReturnFocus=null;if(!document.querySelector('.modal.open'))document.body.classList.remove('modal-scroll-locked');if(restoreFocus&&focus?.isConnected&&focus.getClientRects().length)setTimeout(()=>focus.focus(),0);}
  // Release notes are available in Settings. Do not put a timed modal over the first navigation gesture.
  function renderOrchestraCard(saved,selector,{compact=false}={}){const card=$(selector);if(!card||!saved||!window.RouteHeatOrchestra)return;card.innerHTML=window.RouteHeatOrchestra.renderCard(saved,{compact});card.hidden=false;}

  function freshRoutePosition(position=route?.lastPosition,now=Date.now(),maxAgeMs=60000,maxAccuracy=60){
    const point=normalizedMapPoint(position),timestamp=Number(position?.timestamp),accuracy=Number(position?.accuracy),ageMs=Number.isFinite(timestamp)?Math.max(0,now-timestamp):Infinity;
    if(!point)return{point:null,ageMs:null,reason:'unavailable'};
    if(!Number.isFinite(timestamp)||ageMs>maxAgeMs)return{point:null,ageMs:Number.isFinite(ageMs)?Math.round(ageMs):null,reason:'stale'};
    if(Number.isFinite(accuracy)&&accuracy>maxAccuracy)return{point:null,ageMs:Math.round(ageMs),reason:'weak'};
    return{point:{...point,accuracy:Number.isFinite(accuracy)?accuracy:null,timestamp},ageMs:Math.round(ageMs),reason:null};
  }
  function cancelGpsRestart(){clearTimeout(gpsRestartTimer);gpsRestartTimer=null;}
  function scheduleGpsRestart(delay=1200){
    if(!route||document.visibilityState==='hidden'||gpsRestartTimer!==null)return;
    // Keep one actual retry. An early timeout must not be silently dropped
    // inside the rate limit, nor rescheduled forever by health polling.
    const wait=Math.max(delay,20000-Math.max(0,Date.now()-lastGpsRestartAt));
    gpsRestartTimer=setTimeout(()=>{gpsRestartTimer=null;ensureGpsWatch('watchdog');},wait);
  }
  let basicWatchGeneration=0;
  function ensureGpsWatch(reason='session'){
    if(!route||!navigator.geolocation||document.visibilityState==='hidden')return;
    cancelGpsRestart();lastGpsRestartAt=Date.now();
    // Errors do not necessarily stop a browser watch. Invalidate the old
    // generation first, then clear it, including on Pro and after page restore.
    // Match by route ID: a failed finish can restore a copy of the same draft.
    const ownerId=route.id,generation=++basicWatchGeneration;
    const valid=()=>route&&route.id===ownerId&&generation===basicWatchGeneration;
    if(watchId!==null)navigator.geolocation.clearWatch(watchId);
    watchId=null;
    const failed=error=>{
      if(!valid())return;
      basicWatchGeneration++;
      if(watchId!==null)navigator.geolocation.clearWatch(watchId);
      watchId=null;
      window.RouteHeatBasicDetection?.reset(route);window.RouteHeatDelays?.suspend(route);
      runMoment('fix',null,false);$('#gpsStatus').textContent=error?.code===1?'Location blocked':'GPS reconnecting…';
      $('#gpsDot').classList.remove('live');$('#gpsDot').classList.add('warn');
      cancelGpsRestart();scheduleGpsRestart(error?.code===1?30000:2500);
    };
    try{
      const id=navigator.geolocation.watchPosition(position=>{
        if(!valid())return;
        cancelGpsRestart();updatePosition(position);
      },failed,{enableHighAccuracy:true,maximumAge:3000,timeout:20000});
      if(valid())watchId=id;else navigator.geolocation.clearWatch(id);
    }catch(error){failed(error);}
  }
  function getPosition(center=false) {
    if (!navigator.geolocation) { $('#gpsStatus').textContent='GPS unavailable'; return; }
    $('#gpsStatus').textContent='Locating…';
    const owner=route,valid=()=>route===owner;
    navigator.geolocation.getCurrentPosition(pos => {if(valid())updatePosition(pos, center);}, error => {if(!valid())return; $('#gpsStatus').textContent=error?.code===1?'Location blocked':'GPS unavailable';if(error?.code===1)toast('Enable location access for GPS logging');else scheduleGpsRestart(1800); }, {enableHighAccuracy:true,timeout:10000,maximumAge:5000});
  }
  const connectionProbeUrl=()=>location.hostname==='appassets.androidplatform.net'?'https://john1017rm.github.io/RouteHeat/assets/connection-probe.txt':new URL('assets/connection-probe.txt',document.baseURI).href;
  function showConnectionGuidance(show=true){const banner=$('#connectionGuidanceBanner');if(banner)banner.hidden=!!practice||!show;}
  function connectionSampleStatus({online,reachable,latencyMs}){if(!online)return'offline';if(!reachable)return'unreachable';if(!Number.isFinite(Number(latencyMs)))return'unknown';return latencyMs<=850?'good':latencyMs<=2100?'fair':'poor';}
  function cancelRouteConnectionProbe(){connectionProbeToken++;clearTimeout(connectionProbeTimer);connectionProbeTimer=null;try{connectionProbeController?.abort();}catch{}connectionProbeController=null;}
  async function probeRouteConnection(position=route?.lastPosition,{force=false}={}){
    if(!route||route.endedAt||route.pausedAt||routeFinishing||document.visibilityState==='hidden')return;const targetRoute=route,targetId=String(route.id||''),point=normalizedMapPoint(position),now=Date.now();if(!point)return;const last=(targetRoute.connectionSamples||[]).at(-1);if(!force&&(now-lastConnectionProbeAt<150000||last&&distanceM(last,point)<120))return;lastConnectionProbeAt=now;cancelRouteConnectionProbe();const token=connectionProbeToken,targetStillActive=()=>token===connectionProbeToken&&route===targetRoute&&String(route?.id||'')===targetId&&!route?.endedAt&&!route?.pausedAt&&!routeFinishing&&document.visibilityState!=='hidden',network=navigator.connection||navigator.mozConnection||navigator.webkitConnection,online=navigator.onLine!==false,start=performance.now();let reachable=false,latencyMs=null;
    if(online){const controller=new AbortController();connectionProbeController=controller;connectionProbeTimer=setTimeout(()=>controller.abort(),7500);try{const url=new URL(connectionProbeUrl());url.searchParams.set('rh_probe',String(now));const response=await fetch(url.href,{cache:'no-store',credentials:'omit',signal:controller.signal});reachable=response.ok;latencyMs=Math.round(performance.now()-start);}catch{}finally{if(token===connectionProbeToken){clearTimeout(connectionProbeTimer);connectionProbeTimer=null;connectionProbeController=null;}}}
    if(!targetStillActive())return;const status=connectionSampleStatus({online,reachable,latencyMs}),sample={version:1,timestamp:now,lat:point.lat,lng:point.lng,accuracy:Number(position?.accuracy)||null,reachable,latencyMs,online,effectiveType:String(network?.effectiveType||''),downlinkMbps:Number.isFinite(Number(network?.downlink))?Number(network.downlink):null,rttMs:Number.isFinite(Number(network?.rtt))?Number(network.rtt):null,source:'routeheat-probe',status};(targetRoute.connectionSamples??=[]).push(sample);targetRoute.connectionSamples=targetRoute.connectionSamples.slice(-500);touchRoute(targetRoute);saveActiveRoute(true,false,'connection-sample');if(['offline','unreachable','poor'].includes(status))showConnectionGuidance(true);else if(status==='good')showConnectionGuidance(false);
  }
  function updatePosition(pos, center=false) {
    const basic=route?.driveExperience==='basic',basicEngine=window.RouteHeatBasicDetection;
    if(basic&&(routeFinishing||route.pausedAt||document.hidden||!basicEngine?.timely(route,pos?.timestamp)))return;
    const point=normalizedMapPoint({lat:pos?.coords?.latitude,lng:pos?.coords?.longitude});if(!point){runMoment('fix',null,false);if(basic)basicEngine.reset(route);window.RouteHeatDelays?.suspend(route);if(window.RouteHeatDelays)renderLongStopReasonPrompt();$('#gpsStatus').textContent='GPS unavailable';$('#gpsDot').classList.remove('live');$('#gpsDot').classList.add('warn');renderHealth();return;}const ll=[point.lat,point.lng],accuracy=Number(pos.coords.accuracy),fixAt=Number(pos.timestamp)||Date.now(),trackResult=route&&!route.pausedAt&&!routeFinishing?recordTrackPoint(pos):null,weak=Number.isFinite(accuracy)&&accuracy>60,outlier=trackResult?.reason==='outlier',trusted=!weak&&!outlier;
    runMoment('fix',pos,trusted);
    lastGpsAt=fixAt;lastGpsAccuracy=Number.isFinite(accuracy)?accuracy:null;if(trusted)lastKnownPosition={lat:point.lat,lng:point.lng,accuracy:Number.isFinite(accuracy)?accuracy:null,timestamp:fixAt};
    $('#gpsStatus').textContent=outlier?'GPS jump ignored':weak?`GPS weak ±${Math.round(accuracy)}m`:`GPS ±${Math.round(accuracy||0)}m`;$('#gpsDot').classList.toggle('live',trusted);$('#gpsDot').classList.toggle('warn',!trusted);
    if(map&&trusted&&liveMapVisible()){const palette=mapPalette();if(!userMarker)userMarker=L.circleMarker(ll,{radius:8,color:palette.stopEdge,weight:3,fillColor:palette.stop,fillOpacity:1}).addTo(map);else userMarker.setLatLng(ll).setStyle({color:palette.stopEdge,fillColor:palette.stop});if(center){followMap=mapFollowEnabled;map.setView(ll,16);}else if(route&&followMap){const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;map.panTo(ll,{animate:!reduced,duration:reduced?0:.45});}}
    if(route&&!routeFinishing){const diagnostics=route.gpsDiagnostics??={version:1,acceptedFixes:0,rejectedWeakFixes:0,rejectedOutlierFixes:0,gapCount:0,longestGapMs:0,lastFixAt:0},priorFix=Number(diagnostics.lastFixAt)||0;if(weak)diagnostics.rejectedWeakFixes=Math.max(0,Number(diagnostics.rejectedWeakFixes)||0)+1;if(trusted){const gap=priorFix?fixAt-priorFix:0;if(gap>=120000){diagnostics.gapCount=Math.max(0,Number(diagnostics.gapCount)||0)+1;diagnostics.longestGapMs=Math.max(Number(diagnostics.longestGapMs)||0,gap);}diagnostics.lastFixAt=fixAt;diagnostics.acceptedFixes=Math.max(0,Number(diagnostics.acceptedFixes)||0)+1;route.lastPosition={lat:ll[0],lng:ll[1],accuracy:Number.isFinite(accuracy)?accuracy:null,timestamp:fixAt};const phase=currentRoutePhase(route);if(phase&&phase.type!=='rescue'&&phase.lat==null){phase.lat=ll[0];phase.lng=ll[1];phase.accuracy=Number.isFinite(accuracy)?accuracy:null;}}touchRoute(route);const protectTrail=trackResult?.recorded&&fixAt-lastNativeTrackCheckpoint>=60000;if(protectTrail){lastNativeTrackCheckpoint=fixAt;saveActiveRoute(true,true,'gps-trail-checkpoint');}else saveActiveRoute();}
    if(!basic&&window.RouteHeatDelays&&route&&!routeFinishing){if(trusted){if(window.RouteHeatDelays.observe(route,{lat:point.lat,lng:point.lng,accuracy:pos.coords.accuracy,speed:pos.coords.speed,timestamp:pos.timestamp}))saveActiveRoute();}else window.RouteHeatDelays.suspend(route);renderLongStopReasonPrompt();}if(basic){
      if(!trusted||writerBlocked){basicEngine.reset(route);}
      else{const e=basicEngine.observe(route,{t:pos.timestamp,lat:point.lat,lng:point.lng,accuracy:pos.coords.accuracy,speed:pos.coords.speed});
        if(e&&logStop('auto',e.anchor,1,{basicSample:true,serviceStartedAt:e.from,stationaryThrough:e.to,detectedAt:e.detectedAt,confidence:'estimated'}))basicEngine.counted(route,e);}
    }
    if(trusted){if(!basic&&!document.hidden)processAutoDetection(pos);void probeRouteConnection(route?.lastPosition);}pitStopsController?.updatePosition(trusted?lastKnownPosition:null,{activeRoute:!!route&&!route.pausedAt&&!routeFinishing});renderHealth();
  }
  function adaptiveAutoDwellMs(){const samples=autoTrainingData().dwellSamples,learned=samples.length>=3?medianNumber(samples)*.55:60000;return Math.round(Math.max(60000,Math.min(90000,learned)));}
  function recordAutoDetectionResult(result){if(!route)return;(route.autoDetectionLog??=[]).push({version:1,timestamp:Date.now(),...result});route.autoDetectionLog=route.autoDetectionLog.slice(-50);}
  function processAutoDetection(pos){
    const rawAccuracy=pos?.coords?.accuracy,reportedAccuracy=Number(rawAccuracy);if(rawAccuracy==null||preparedStopMode()||!autoEnabled||!route||route.pausedAt||routeFinishing||!Number.isFinite(reportedAccuracy)||reportedAccuracy<0||reportedAccuracy>55)return;const now=Number(pos.timestamp)||Date.now(),mapPoint=normalizedMapPoint({lat:pos.coords.latitude,lng:pos.coords.longitude});if(!mapPoint)return;const point={lat:mapPoint.lat,lng:mapPoint.lng,time:now,accuracy:reportedAccuracy},previous=detector.last,nativeRaw=pos.coords.speed,native=Number(nativeRaw),nativeAvailable=nativeRaw!=null&&Number.isFinite(native)&&native>=0;let speed=nativeAvailable?native:null;if(previous&&now<=previous.time)return;if(previous&&now-previous.time>30000&&detector.anchor&&['candidate','servicing'].includes(detector.phase)){detector.foregroundGap=true;detector.revalidationHits=0;if(route.autoServiceSession)route.autoServiceSession.requiresReview=true;}
    if(speed==null&&previous){const seconds=(now-previous.time)/1000,accurate=Number(point.accuracy)<=40&&Number(previous.accuracy)<=40;if(accurate&&seconds>=.5&&seconds<=30)speed=distanceM(previous,point)/seconds;}
    if(detector.phase==='candidate'&&(speed==null||!previous||now-previous.time>30000)){detector.anchor={...point};detector.stoppedAt=now;detector.qualifiedAt=null;detector.speedWindow=[];const session=route.autoServiceSession;if(session){session.anchor={lat:point.lat,lng:point.lng,accuracy:point.accuracy,timestamp:now};session.serviceStartedAt=now;session.qualifiedAt=null;session.updatedAt=now;}syncDetectorSession(now,'candidate');}
    detector.last=point;if(speed==null)return;detector.speedSource=nativeAvailable?'native':'derived';detector.speedWindow=(detector.speedWindow||[]).filter(item=>now-item.time<=30000);detector.speedWindow.push({time:now,speed,source:detector.speedSource});detector.speedWindow=detector.speedWindow.slice(-6);
    const stopped=speed<1.15,moving=speed>=1.9,guard=route.autoDepartureGuard;
    if(guard){
      const away=distanceM(guard.anchor,point),accurate=Number(point.accuracy)<=40,strongNative=nativeAvailable&&speed>=2.5&&accurate&&away>=10,derivedMoving=!nativeAvailable&&moving&&Number(point.accuracy)<=35&&away>=12;
      if(derivedMoving){const previousMovingAt=Number(guard.lastMovingAt)||0;guard.movingFixes=previousMovingAt&&now-previousMovingAt<=15000?Math.min(3,(Number(guard.movingFixes)||0)+1):1;guard.lastMovingAt=now;guard.updatedAt=now;}else if(stopped){guard.movingFixes=0;guard.lastMovingAt=null;}
      const derivedDeparture=derivedMoving&&Number(guard.movingFixes)>=2&&away>=16;
      if(strongNative||derivedDeparture){recordAutoDetectionResult({outcome:'manual-departure-consumed',stopId:guard.stopId,distanceM:Math.round(away),speedSource:nativeAvailable?'native':'derived'});delete route.autoDepartureGuard;resetDetector();detector.last=point;detector.approachAt=now;touchRoute(route);saveActiveRoute(true,true,'manual-departure-consumed');updateAutoStatus();return;}
      if(derivedMoving)saveActiveRoute();
      return;
    }
    if(detector.phase==='moving'&&speed>=2.4)detector.approachAt=now;
    if(detector.phase==='moving'&&stopped){const recent=detector.speedWindow.slice(-2);if(recent.length<2||recent.some(item=>item.speed>=1.15))return;detector.phase='candidate';detector.anchor={...point};detector.stoppedAt=recent[0].time;detector.qualifiedAt=null;detector.motionScore=0;detector.lastAwayM=0;detector.departureStartedAt=null;detector.maxRadiusM=0;detector.returnedToAnchor=true;syncDetectorSession(now,'candidate');const session=route.autoServiceSession;if(session){session.state='candidate';session.anchor={lat:point.lat,lng:point.lng,accuracy:point.accuracy,timestamp:detector.stoppedAt};session.serviceStartedAt=detector.stoppedAt;session.qualifiedAt=null;session.updatedAt=now;}updateAutoStatus();return;}
    if(detector.phase==='candidate'){
      const drift=distanceM(detector.anchor,point),dwellMs=now-detector.stoppedAt,threshold=adaptiveAutoDwellMs();
      // Confirm a full stationary interval before accepting any departure. A delayed
      // moving fix, creeping traffic, or GPS drift must not qualify the old anchor.
      if(!stopped||drift>35){const gap=detector.foregroundGap,session=route.autoServiceSession;recordAutoDetectionResult({outcome:'short-stop',dwellMs:Math.max(0,dwellMs),distanceM:Math.round(drift)});if(session){session.state='selected';session.anchor=null;session.serviceStartedAt=null;session.qualifiedAt=null;session.suspendedAt=null;session.maxRadiusM=0;session.returnedToAnchor=true;session.requiresReview=false;session.updatedAt=now;}resetDetector({foregroundGap:gap});detector.last=point;if(moving)detector.approachAt=now;renderAutoMultiArm();return;}
      if(dwellMs>=threshold&&reportedAccuracy<=35){detector.phase='servicing';detector.qualifiedAt=now;detector.motionScore=0;detector.lastAwayM=drift;const session=route.autoServiceSession;if(session){session.state='servicing';session.updatedAt=now;session.qualifiedAt=now;session.anchor={lat:detector.anchor.lat,lng:detector.anchor.lng,accuracy:detector.anchor.accuracy,timestamp:detector.stoppedAt};session.serviceStartedAt=detector.stoppedAt;session.maxRadiusM=0;session.returnedToAnchor=true;}syncDetectorSession(now,'servicing');touchRoute(route);renderAutoMultiArm();updateAutoStatus();}
      else syncDetectorSession(now,'candidate');
      return;
    }
    if(detector.phase==='servicing'){
      const away=distanceM(detector.anchor,point),outward=away>=Math.max(0,(detector.lastAwayM||0)-4);detector.maxRadiusM=Math.max(detector.maxRadiusM||0,away);detector.lastAwayM=Math.max(detector.lastAwayM||0,away);if(away<=24)detector.returnedToAnchor=true;else if(away>42&&!moving)detector.returnedToAnchor=false;if(moving&&!detector.departureStartedAt)detector.departureStartedAt=now;
      if(moving&&outward)detector.motionScore=Math.min(6,(detector.motionScore||0)+(nativeAvailable&&speed>=2.5?2.5:speed>=2.1?1.45:.85));else detector.motionScore=Math.max(0,(detector.motionScore||0)-.3);
      const session=route.autoServiceSession;if(detector.foregroundGap){const reliableStationary=stopped&&away<=24&&Number(point.accuracy)<=35;detector.revalidationHits=reliableStationary?Math.min(3,(detector.revalidationHits||0)+1):moving?0:detector.revalidationHits||0;if(detector.revalidationHits>=2){detector.foregroundGap=false;if(session){session.requiresReview=false;session.state='servicing';session.suspendedAt=null;}if(route.autoDetectionSession)route.autoDetectionSession.requiresReview=false;}}if(session){session.maxRadiusM=Math.round(detector.maxRadiusM);session.returnedToAnchor=detector.returnedToAnchor;session.updatedAt=now;}syncDetectorSession(now,'servicing');const recent=detector.speedWindow.filter(item=>now-item.time<=24000).slice(-4),movingFixes=recent.filter(item=>item.speed>=1.9).length,fastPath=nativeAvailable&&speed>=2.5&&Number(point.accuracy)<=40&&away>=12,normalPath=movingFixes>=2&&(detector.motionScore||0)>=1.8&&away>=18,slowPath=(detector.motionScore||0)>=2.6&&away>=28,returnedSafely=(detector.maxRadiusM||0)<=42||detector.returnedToAnchor===true,departed=returnedSafely&&(fastPath||normalPath||slowPath);if(!departed)return;
      const detectedAt=detector.departureStartedAt||now,stopPoint={lat:detector.anchor.lat,lng:detector.anchor.lng,accuracy:detector.anchor.accuracy??pos.coords.accuracy,timestamp:detectedAt},serviceStartedAt=detector.stoppedAt,locationCount=session?armedMultiLocationCount():1,recentApproach=Number(detector.approachAt)>0&&detector.stoppedAt-Number(detector.approachAt)<=180000,derivedConfident=!nativeAvailable&&movingFixes>=2&&(detector.motionScore||0)>=2.6&&away>=24&&Number(point.accuracy)<=30,needsReview=detector.foregroundGap||!recentApproach||!nativeAvailable&&!derivedConfident||session?.requiresReview===true||session?.state==='suspended'||session?.state==='needs-review',confidence=fastPath&&recentApproach||derivedConfident&&recentApproach?'high':normalPath?'medium':'low';recordAutoDetectionResult({outcome:autoMode==='auto'&&!needsReview?'counted':'suggested',dwellMs:Math.max(0,detectedAt-serviceStartedAt),departureDelayMs:Math.max(0,now-detectedAt),distanceM:Math.round(away),confidence,speedSource:detector.speedSource,locationCount});
      if(autoMode==='auto'&&!needsReview){if(!logStop('auto',stopPoint,locationCount,{serviceStartedAt,detectedAt,confidence})){detector.motionScore=0;return;}}else createAutoSuggestion(stopPoint,serviceStartedAt,detectedAt,stopPoint.accuracy,locationCount);
      resetDetector();detector.last=point;
    }
  }

  function startRouteSession(center=false,recovered=false){
    runMoment('session');fieldAudio?.refresh();
    fieldAction=null;
    if(!route)return;route=normalizeRouteData(route);if(route.driveExperience==='basic')window.RouteHeatBasicDetection?.reset(route,Date.now(),false);if(recovered){window.RouteHeatDelays?.suspend(route);if(route.driveExperience!=='basic'){autoMode=normalizeAutoMode(route.autoDetector?.mode||autoMode);autoEnabled=autoMode!=='off';}}pendingAutoSuggestion=(route.autoSuggestions||[]).slice().reverse().find(item=>item.status==='pending')||null;followMap=mapFollowEnabled;resetDetector({preserveSession:true});if(route.autoDetectionSession||route.autoServiceSession)restoreDetectorFromRouteSession(true);renderAutoTrainingStatus();renderAutoSuggestion();renderAutoMultiArm();primeAudio();closeGoalSetup(false);$('#recoveryModal').classList.remove('open');$('#recoveryModal').setAttribute('aria-hidden','true');
    $('#routeToggle').classList.add('running');$('#routeToggle').innerHTML='<span class="play">■</span><span>Finish</span>';$('#pauseBtn').hidden=false;$('#routeTitle').textContent=route.pausedAt?'On break':routeRescuePhases(route).length?'Rescue in progress':'Route in progress';$('#pauseBtn').innerHTML=route.pausedAt?'<span>▶</span><span>Resume</span>':'<span>Ⅱ</span><span>Pause</span>';const disabled=!!route.pausedAt;$('#stopBtn').disabled=disabled;$('#multiStopBtn').disabled=disabled;$('#toteBtn').disabled=disabled;$('#driveToolsBtn').disabled=false;$('#stopButtonHint').textContent=`Amazon stop ${route.amazon.nextStopNumber} • tap once when parked`;$('#toteButtonHint').textContent=route.currentToteNumber?`Open Tote ${route.currentToteNumber+1} and mark this spot`:'Mark the start of Tote 1';
    if(route.driveExperience==='basic')window.RouteHeatBasicDrive?.goDrive();clearInterval(timerId);timerId=setInterval(tickRouteClocks,1000);startHourlyFeedback();if(watchId!==null&&navigator.geolocation)navigator.geolocation.clearWatch(watchId);watchId=null;getPosition(center);ensureGpsWatch('session');startWriterHeartbeat();drawRoute();renderLive();loadUniversalUndo();saveActiveRoute(true,true,recovered?'route-recovered':'route-started');if(!map&&liveMapVisible())scheduleInitialLiveMap();toast(practice?'Practice only · not saved':recovered?'Route restored — all progress recovered':'Route started — drive safe');setTimeout(()=>(($('#driveView').classList.contains('active')?(route?.driveExperience==='basic'?$('#basicActionsToggle'):$('#driveStopBtn')):$('#routeToggle')))?.focus(),0);
  }
  async function fullerJournalRouteCandidate(localDraft=null){
    if(typeof durableStorage?.recoverySnapshots!=='function')return null;
    let snapshots=[];
    try{snapshots=await durableStorage.recoverySnapshots();}catch{return null;}
    const baseline=[localDraft].filter(saved=>saved&&!saved.endedAt),sameRoute=(first,second)=>String(first?.id||'')===String(second?.id||'')||(Number(first?.startedAt)>0&&Number(first.startedAt)===Number(second?.startedAt));
    const progress=saved=>({stops:saved?.stops?.length||0,track:saved?.track?.length||0,totes:saved?.totes?.length||0,events:(saved?.corrections?.length||0)+(saved?.phases?.length||0),savedAt:Number(saved?.draftSavedAt||saved?.updatedAt||saved?.lastPosition?.timestamp||saved?.stops?.at(-1)?.timestamp||saved?.startedAt)||0});
    const explicitlyReducedAfter=(newer,older)=>{const missing=Math.max(0,(older?.stops?.length||0)-(newer?.stops?.length||0));if(!missing)return false;const olderAt=progress(older).savedAt,newerIds=new Set((newer?.stops||[]).map(stop=>String(stop?.id||'')).filter(Boolean)),missingIds=(older?.stops||[]).map(stop=>String(stop?.id||'')).filter(id=>id&&!newerIds.has(id)),reductions=(newer?.corrections||[]).filter(item=>Number(item?.timestamp)>=olderAt&&['deleted-stop','undo-stop'].includes(String(item?.type))),correctedIds=new Set(reductions.map(item=>String(item?.stopId||'')).filter(Boolean));if(missingIds.length===missing)return missingIds.every(id=>correctedIds.has(id));return new Set(reductions.map(item=>String(item?.stopId||item?.id||item?.timestamp||''))).size>=missing;};
    const better=(candidate,current)=>{if(!current)return true;const a=progress(candidate),b=progress(current);if(a.stops!==b.stops){if(a.stops>b.stops&&explicitlyReducedAfter(current,candidate))return false;return a.stops>b.stops;}if(a.track!==b.track)return a.track>b.track;if(a.totes!==b.totes)return a.totes>b.totes;if(a.events!==b.events)return a.events>b.events;return a.savedAt>b.savedAt;};
    // Keep the winning draft and small compatibility descriptors in memory,
    // not an independently expanded full GPS track for EVERY checkpoint.
    const stopKey=stop=>stop?.id?`id:${String(stop.id)}`:Number(stop?.timestamp)>0?`time:${Number(stop.timestamp)}`:'';
    const describe=(saved,snapshot)=>({id:saved.id,startedAt:saved.startedAt,keys:(saved.stops||[]).map(stopKey),points:saved.track?.length||0,snapshot});
    const seenDrafts=new Set(),journal=[],unpack=raw=>normalizeRouteData(parseStoredJson(raw,null));
    let anchor=localDraft&&{id:localDraft.id,startedAt:localDraft.startedAt},chosenSaved=baseline[0]||null,chosenSnapshot=null;
    for(const snapshot of snapshots){
      const raw=snapshot?.values?.[ACTIVE_ROUTE_STORE];if(!raw||seenDrafts.has(raw))continue;seenDrafts.add(raw);
      const saved=unpack(raw);if(!saved?.id||!saved.startedAt||saved.endedAt)continue;
      anchor??={id:saved.id,startedAt:saved.startedAt};if(!sameRoute(saved,anchor))continue;
      journal.push(describe(saved,snapshot));
      if(better(saved,chosenSaved)){chosenSaved=saved;chosenSnapshot=snapshot;}
    }
    if(!journal.length||!chosenSaved||chosenSaved.endedAt)return null;
    const relevantBaseline=baseline.filter(saved=>sameRoute(saved,anchor)),finishedCopies=intelligenceHistory().filter(saved=>saved?.endedAt&&sameRoute(saved,anchor));
    const strongestFinished=finishedCopies.reduce((best,saved)=>better(saved,best)?saved:best,null);if(strongestFinished){const finishedProgress=progress(strongestFinished),unfinishedProgress=progress(chosenSaved);if(explicitlyReducedAfter(strongestFinished,chosenSaved)||finishedProgress.stops>=unfinishedProgress.stops)return null;}
    const chosenKeys=new Set((chosenSaved.stops||[]).map(stopKey).filter(Boolean)),chosenN=chosenSaved.stops?.length||0;
    let selected=null,points=chosenSaved.track?.length||0;
    for(const d of [...relevantBaseline.map(s=>describe(s,null)),...journal]){
      if(d.points<=points||!sameRoute(d,chosenSaved)||d.keys.length>chosenN)continue;
      if(d.keys.length?!d.keys.every(k=>k&&chosenKeys.has(k)):chosenN!==0)continue;
      selected=d;points=d.points;
    }
    const richest=selected?{saved:selected.snapshot?unpack(selected.snapshot.values[ACTIVE_ROUTE_STORE]):localDraft,snapshot:selected.snapshot}:{saved:chosenSaved,snapshot:chosenSnapshot};
    let recovered=chosenSaved,geometryRestored=false;if(richest.saved!==chosenSaved&&(richest.saved.track?.length||0)>(chosenSaved.track?.length||0)){recovered=normalizeRouteData(JSON.parse(JSON.stringify(chosenSaved)));recovered.track=JSON.parse(JSON.stringify(richest.saved.track||[]));recovered.trackBreakTimes=JSON.parse(JSON.stringify(richest.saved.trackBreakTimes||[]));if(Array.isArray(richest.saved.trackBreaks))recovered.trackBreaks=JSON.parse(JSON.stringify(richest.saved.trackBreaks));recovered.recordedDistanceMeters=Math.max(Number(recovered.recordedDistanceMeters)||0,Number(richest.saved.recordedDistanceMeters)||0);const richStops=new Map((richest.saved.stops||[]).map(stop=>[stopKey(stop),stop]));recovered.stops.forEach(stop=>{const match=richStops.get(stopKey(stop)),index=Number(match?.trackIndex);if(Number.isInteger(index)&&index>=0)stop.trackIndex=index;});geometryRestored=true;}
    const strongestBaseline=relevantBaseline.reduce((best,saved)=>better(saved,best)?saved:best,null),progressImproved=chosenSnapshot&&better(chosenSaved,strongestBaseline);if(!progressImproved&&!geometryRestored)return null;const checkpoint=chosenSnapshot||richest.snapshot||journal.at(-1)?.snapshot;recovered.recoveryCheckpoint={sequence:Number(checkpoint?.sequence)||0,reason:geometryRestored?'progress plus richest GPS checkpoint':String(checkpoint?.reason||'device checkpoint'),committedAt:Number(checkpoint?.committedAt)||progress(recovered).savedAt};return recovered;
  }
  async function offerRouteRecovery(){
    // Remember what the prompt describes. Never write that snapshot if a second
    // window moved on (or finished) while this question sat on screen.
    recoveryMirror=localStorage.getItem(ACTIVE_ROUTE_STORE);recoveryChecksum=(await durableStorage?.activeSnapshot?.())?.checksum??null;
    const localDraft=readActiveRoute(),journalDraft=await fullerJournalRouteCandidate(localDraft),savedDraft=localDraft;
    const progress=saved=>[saved?.stops?.length||0,saved?.track?.length||0,saved?.totes?.length||0],journalWins=journalDraft&&(!savedDraft||progress(journalDraft).some((value,index)=>value>progress(savedDraft)[index]&&progress(journalDraft).slice(0,index).every((prior,priorIndex)=>prior===progress(savedDraft)[priorIndex]))),saved=journalWins?journalDraft:savedDraft;
    if(!saved)return;
    pendingRecoveryRoute=saved;pendingRecoverySource=journalWins?'journal':'active';
    const locations=routeLocations(saved),packages=routePackageStats(saved),savedAt=saved.draftSavedAt||saved.lastPosition?.timestamp||saved.startedAt;
    $('#recoveryEyebrow').textContent=journalWins?'FULLER COPY FOUND':'ROUTE PROTECTED';
    $('#recoveryTitle').textContent=journalWins?`Recover all ${saved.stops.length} stops?`:'Resume your route?';
    $('#recoveryCopy').textContent=journalWins?'RouteHeat found a fuller unfinished checkpoint, including its saved GPS trail. Compare the count and save time before choosing.':'RouteHeat found an unfinished route saved on this device. Cloud connection is not required to resume it.';
    $('#recoverySummary').innerHTML=`<div><span>STARTED</span><b>${timeLabel(saved.startedAt)}</b></div><div><span>STOPS / LOC.</span><b>${saved.stops.length} / ${locations}</b></div><div><span>GPS POINTS</span><b>${saved.track?.length||0}</b></div><div><span>LAST SAVED</span><b>${timeLabel(savedAt)}</b></div>`;
    $('#discardRecovery').textContent=journalWins?'Keep current copy':'Discard draft…';
    $('#resumeRecovery').textContent=journalWins?`Recover ${saved.stops.length} stops`:'Resume route';
    $('#recoveryModal').classList.add('open');$('#recoveryModal').setAttribute('aria-hidden','false');
  }
  async function freshRecoveryClaim(saved){
    if(!await claimRecoveryWriter(saved.id)){openWriterConflict(null,saved.id);return false;}
    const state=await durableStorage?.activeSnapshot?.(),lease=readRouteWriter();
    if(lease?.tabId!==TAB_ID||lease.token!==writerToken){openWriterConflict(null,saved.id);return false;}
    if(recoveryMirror!==localStorage.getItem(ACTIVE_ROUTE_STORE)||recoveryChecksum!==(state?.checksum??null)){reloadLatestDraft();return false;}
    return true;
  }
  async function resumeRecoveredRoute(){
    if(!pendingRecoveryRoute||recoveryBusy)return;
    recoveryBusy=true;const saved=pendingRecoveryRoute;
    try{if(!await freshRecoveryClaim(saved))return;
      if(intelligenceHistory().some(item=>String(item.id)===String(saved.id)))saved.reopenedForRescue=true;
      route=saved;pendingRecoveryRoute=null;pendingRecoverySource='active';recoveryMirror=null;startRouteSession(true,true);
    }catch{toast('Could not verify the current draft. Keep this window open and retry while parked.');}finally{recoveryBusy=false;}
  }
  async function discardRecoveredRoute(){
    if(!pendingRecoveryRoute||recoveryBusy)return;
    const journalRecovery=pendingRecoverySource==='journal',discardedRouteId=pendingRecoveryRoute?.id,keptStops=Math.max(0,...routes().map(saved=>saved.stops?.length||0));
    if(!journalRecovery&&!window.confirm('Discard the unfinished '+pendingRecoveryRoute.stops.length+'-stop route on this device? Cancel to keep it.'))return;
    recoveryBusy=true;
    try{
    if(!journalRecovery&&!await freshRecoveryClaim(pendingRecoveryRoute))return;
    pendingRecoveryRoute=null;pendingRecoverySource='active';
    if(!journalRecovery){clearTimeout(activeSaveTimer);latestActiveRaw=null;durableActiveRaw=null;localStorage.removeItem(ACTIVE_ROUTE_STORE);await flushActiveCommit(null,'active-route-discarded',false);await durableStorage?.discardActiveCheckpoints?.(discardedRouteId);clearUniversalUndo();releaseRouteWriter();}
    recoveryMirror=null;
    $('#recoveryModal').classList.remove('open');$('#recoveryModal').setAttribute('aria-hidden','true');
    toast(journalRecovery?`Current ${keptStops}-stop copy kept`:'Unfinished route discarded');
    }catch{toast('Discard was not confirmed. Reopen while parked to check the protected draft.');}finally{recoveryBusy=false;}
  }

  function renderRouteContextTags(){
    document.querySelectorAll('#routeContextTags .route-context-tag[data-context-tag]').forEach(button=>{const active=selectedContextTags.has(button.dataset.contextTag);button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
    const summary=$('#routeContextSummary');if(summary)summary.textContent=selectedContextTags.size?`${selectedContextTags.size} route context tag${selectedContextTags.size===1?'':'s'} selected · private to your history`:'Optional · add only context that may explain today’s route';
  }
  function toggleRouteContextTag(tag){if(!ROUTE_CONTEXT_TAGS.has(tag))return;if(selectedContextTags.has(tag))selectedContextTags.delete(tag);else selectedContextTags.add(tag);renderRouteContextTags();}
  function toteAssistantBaseline(familyId=null){
    const history=intelligenceHistory(),preferred=familyId?history.filter(saved=>saved.routeFamily?.id===familyId):[],pool=preferred.length?preferred:history,segments=toteSegments(pool).filter(segment=>segment.stops>0&&segment.stops<=80).slice(-120),values=segments.map(segment=>segment.stops);return{stops:values.length?Math.max(1,Math.round(medianNumber(values))):null,samples:values.length,scope:preferred.length?'family':'history'};
  }
  function toteAssistantModel(saved=route){
    if(!saved)return null;const assistant=saved.toteAssistant||{},baseline=Math.max(0,Number(assistant.baselineStopsPerTote)||0),lastTote=(saved.totes||[]).at(-1),startStop=Math.max(0,Number(lastTote?.afterStop)||0),used=Math.max(0,(saved.stops?.length||0)-startStop),remaining=baseline?Math.max(0,baseline-used):null;
    return{baseline,samples:Math.max(0,Number(assistant.sampleRoutes)||0),currentTote:Math.max(0,Number(saved.currentToteNumber)||0),used,remaining,progress:baseline?Math.min(1,used/baseline):0,ready:baseline>0};
  }
  function renderToteAssistant(){
    const model=toteAssistantModel();['','drive'].forEach(prefix=>{const cap=prefix?'Drive':'',card=$(`#${prefix?'driveToteAssistant':'toteAssistant'}`),title=$(`#${prefix?'driveToteAssistantTitle':'toteAssistantTitle'}`),message=$(`#${prefix?'driveToteAssistantMessage':'toteAssistantMessage'}`),progress=$(`#${prefix?'driveToteAssistantProgress':'toteAssistantProgress'}`),action=$(`#${prefix?'driveToteAssistantAction':'toteAssistantAction'}`);if(!card)return;card.hidden=!route;if(!model)return;if(title)title.textContent=model.currentTote?`Tote ${model.currentTote} · ${model.used} stops used`:'Ready for Tote 1';if(message)message.textContent=!model.currentTote?'Mark the first tote when you open it.':!model.ready?'RouteHeat is learning your typical tote size.':model.remaining>0?`About ${model.remaining} stop${model.remaining===1?'':'s'} until your personal ${model.baseline}-stop tote baseline.`:`This tote has reached your ${model.baseline}-stop personal baseline.`;if(progress){progress.max=Math.max(1,model.baseline||1);progress.value=Math.min(progress.max,model.used);progress.setAttribute('aria-valuetext',model.ready?`${model.used} of ${model.baseline} typical stops`:`${model.used} stops in this tote`);}if(action){action.textContent=model.currentTote?`Finish Tote ${model.currentTote} · Open ${model.currentTote+1}`:'Open Tote 1';action.disabled=!!route?.pausedAt;}});
  }
  function predictRouteFamily(plannedStops,source=intelligenceHistory()){const history=source.filter(saved=>saved.routeFamily?.id&&saved.stops?.length),target=Math.max(1,Number(plannedStops)||1);if(!history.length)return null;const grouped=new Map();history.forEach(saved=>{const id=saved.routeFamily.id,group=grouped.get(id)||{family:saved.routeFamily,routes:[]};group.routes.push(saved);grouped.set(id,group);});const ranked=[...grouped.values()].map(group=>{const planned=medianNumber(group.routes.map(saved=>Number(saved.plannedStops)||saved.stops.length)),countMatch=Math.min(planned,target)/Math.max(planned,target),latest=Math.max(...group.routes.map(saved=>Number(saved.startedAt)||0)),ageDays=Math.max(0,(Date.now()-latest)/86400000),recency=Math.max(0,1-ageDays/90),lastRoute=group.routes.slice().sort((a,b)=>b.startedAt-a.startedAt)[0],startPoint=normalizedMapPoint(lastRoute?.phases?.[0])||normalizedMapPoint(trackPoint(lastRoute?.track?.[0])),nearStart=lastKnownPosition&&startPoint?Math.max(0,1-distanceM(lastKnownPosition,startPoint)/25000):0,score=countMatch*.62+recency*.23+nearStart*.15;return{family:group.family,count:group.routes.length,score,confidence:Math.min(.76,.34+score*.34+Math.min(.08,group.routes.length*.02))};}).sort((a,b)=>b.score-a.score||b.count-a.count);return ranked[0]||null;}
  function renderRouteSetupIntelligence(){if(!(Number($('#plannedStopsInput').value)>0)){$('#ghostSetupSummary').textContent='Add a stop plan for Ghost comparisons.';$('#routeFamilyPreview').textContent='Unplanned route';$('#preRouteForecastRange').textContent='No estimate yet';$('#preRouteForecastFactors').textContent='Enter planned stops to get a finish window.';$('#preRouteForecastConfidence').textContent='No plan';return;}const ghostToggle=$('#ghostEnabledInput'),difficultyInput=$('#ghostDifficultyInput'),summary=$('#ghostSetupSummary'),familyPreview=$('#routeFamilyPreview'),planned=Math.max(1,Number($('#plannedStopsInput')?.value)||100),paceGoal=Math.max(1,Number($('#paceGoalInput')?.value)||20),settings={enabled:ghostToggle?ghostToggle.checked:true,difficulty:normalizeGhostDifficulty(difficultyInput?.value)},history=intelligenceHistory(),prediction=predictRouteFamily(planned,history),areaHint=deliveryAreaMatch(lastKnownPosition)?.area;if(difficultyInput)difficultyInput.disabled=!settings.enabled;if(familyPreview)familyPreview.textContent=areaHint?`Near ${areaHint.name} · saved boundaries will refine comparisons`:prediction?`Likely similar route pattern · ${confidenceLabel(prediction.confidence)} confidence · GPS stops will confirm`:'A similar route pattern will be identified after enough GPS stops.';renderPreRouteForecast(history,prediction);if(!summary)return;if(!settings.enabled){summary.textContent='Ghost Run off for this route. You can still review pace and ETA.';return;}const ghost=selectGhostSnapshot(planned,null,{...settings,history,previewOnly:true,paceGoal,areaId:areaHint?.id||null,familyId:prediction?.confidence>=.58?prediction.family.id:null});summary.textContent=ghost?`${ghost.difficultyLabel}: ${dateLabel(ghost.date)} · ${ghost.stopCount} stops · ${ghost.pace.toFixed(1)}/hr · actual saved route${areaHint?` · ${areaHint.name}`:''}`:'Complete at least one 5-stop route to unlock a real Ghost reference.';}
  function openGoalSetup(event){if(window.RouteHeatBasicDrive?.effective(route)==='basic'){window.RouteHeatBasicDrive.goDrive();paintBasicExperience();return;}const saved=JSON.parse(localStorage.getItem('routeheat.goals')||'null');if(saved){$('#paceGoalInput').value=saved.pace;$('#plannedStopsInput').value=saved.stops;}const packagesInput=$('#totalPackagesInput'),modal=$('#goalModal'),ghostSetup=readGhostSetup(),ghostToggle=$('#ghostEnabledInput'),difficultyInput=$('#ghostDifficultyInput');if(!modal.classList.contains('open')){goalReturnFocus=document.activeElement;pendingRouteIntake=null;if($('#routeScanApplied'))$('#routeScanApplied').hidden=true;}if(packagesInput)packagesInput.value='';if(ghostToggle)ghostToggle.checked=ghostSetup.enabled;if(difficultyInput)difficultyInput.value=ghostSetup.difficulty;selectedContextTags=new Set();modal.classList.add('open');modal.setAttribute('aria-hidden','false');renderRouteContextTags();renderAutoTrainingStatus();renderRouteReadiness();beginGoalPreview(modal,event);}
  function closeGoalSetup(restoreFocus=true){cancelGoalPreview();++goalSheetRevision;const modal=$('#goalModal'),focus=goalReturnFocus;if(modal.classList.contains('open'))modal.querySelector('.goal-modal-card').scrollTop=0;modal.classList.remove('open');modal.querySelector('.goal-modal-card').classList.remove('target-fields-first');modal.setAttribute('aria-hidden','true');goalReturnFocus=null;if(restoreFocus&&focus?.isConnected&&focus.getClientRects().length)setTimeout(()=>focus.focus(),0);}
  function paintBasicExperience(){
    const basic=window.RouteHeatBasicDrive;if(!basic)return false;
    const on=basic.effective(route)==='basic',visible=on&&$('#driveView').classList.contains('active');
    basic.render(route,visible&&route?activeMs(route):0,visible&&route?window.RouteHeatBasicDetection?.current(route):null);
    if(visible&&($('#shiftGlance').open||$('#basicBrief').hidden===!!route))shiftGlance?.render(route,null);
    return visible;
  }
  function startBasicRoute(forceWriter=false,presetId=null){
    if(route||routeFinishing||pendingRecoveryRoute||historyMutationInProgress||!durableStorageReady||window.RouteHeatBasicDrive?.effective(null)!=='basic')return;
    if(readActiveRoute()){void offerRouteRecovery();return;}
    const now=Date.now(),id=presetId||`rh-${now}`;if(!claimRouteWriter(id,forceWriter)){openWriterConflict(()=>startBasicRoute(true,id),id);return;}
    route={id,driveExperience:'basic',schemaVersion:4,revision:0,startedAt:now,updatedAt:now,endedAt:null,pausedAt:null,pauses:[],stops:[],totes:[],track:[],trackBreakTimes:[],lastPosition:null,paceGoal:null,plannedStops:null,totalPackages:null,packageCountComplete:false,amazon:{nextStopNumber:1},currentToteNumber:0,phases:[{id:'phase-main',type:'original',label:'Hands-free route',startedAt:now,endedAt:null,startStopIndex:0,endStopIndex:null,plannedStopsAdded:null,packagesAdded:null}],ghostSettings:{enabled:false},autoDetector:{version:1,mode:'auto'},contextTags:[],timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone,timeZoneOffsetMinutes:new Date(now).getTimezoneOffset()};
    startRouteSession(false,false);
  }
  function startRoute(forceWriter=false,presetId=null) {
    const paceGoal=Math.max(1,Number($('#paceGoalInput').value)||20),plannedStops=Number($('#plannedStopsInput').value)>0?Math.min(999,Math.max(1,Math.round(Number($('#plannedStopsInput').value)))):null,packagesInput=$('#totalPackagesInput'),totalPackages=packagesInput?optionalInteger(packagesInput.value,9999):null,intake=normalizeRouteIntake(pendingRouteIntake),ghostSettings=writeGhostSetup({enabled:$('#ghostEnabledInput')?.checked!==false,difficulty:$('#ghostDifficultyInput')?.value}),familyPrediction=plannedStops&&predictRouteFamily(plannedStops);localStorage.setItem('routeheat.goals',JSON.stringify({pace:paceGoal,stops:plannedStops}));
    const now=Date.now(),id=presetId||`rh-${now}`;if(!claimRouteWriter(id,forceWriter)){openWriterConflict(()=>startRoute(true,id),id);return;}const familyHint=familyPrediction?{id:familyPrediction.family.id,name:familyDisplayName(familyPrediction.family),confidence:familyPrediction.confidence}:null,areaHint=deliveryAreaMatch(lastKnownPosition)?.area,baseline=toteAssistantBaseline(familyPrediction?.confidence>=.58?familyPrediction.family.id:null),nextAmazonStop=Math.max(1,(intake?.stopsSuccessful||0)+1);route={schemaVersion:4,revision:0,updatedAt:now,id,startedAt:now,endedAt:null,stops:[],totes:[],track:[],trackBreakTimes:[],breakTrackOnNextPoint:false,lastPosition:null,paceGoal,plannedStops,totalPackages,packageCountComplete:totalPackages!=null,pauses:[],pausedAt:null,milestones:[],corrections:[],amazon:{nextStopNumber:nextAmazonStop,summary:intake},currentToteNumber:0,phases:[{id:'phase-main',type:'original',label:'Original route',startedAt:now,endedAt:null,startStopIndex:0,endStopIndex:null,plannedStopsAdded:plannedStops,packagesAdded:totalPackages}],ghostSettings,familyHint,ghostRun:plannedStops&&selectGhostSnapshot(plannedStops,id,{...ghostSettings,paceGoal,areaId:areaHint?.id||null,familyId:familyPrediction?.confidence>=.58?familyPrediction.family.id:null}),readinessAtStart:renderRouteReadiness(),contextTags:[...selectedContextTags],autoDetector:{version:1,mode:autoMode},autoDetectionSession:null,autoDetectionLog:[],autoSuggestions:[],connectionSamples:[],deliveryFeedback:{version:1,lastShownStop:0,lastShownAt:0,nextStop:4+stableHash(`${id}:feedback`)%3},toteAssistant:{version:1,baselineStopsPerTote:baseline.stops,sampleRoutes:baseline.samples,scope:baseline.scope,startedAt:now},forecastSnapshots:[],gpsDiagnostics:{version:1,acceptedFixes:0,rejectedWeakFixes:0,rejectedOutlierFixes:0,gapCount:0,longestGapMs:0,lastFixAt:0},timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone,timeZoneOffsetMinutes:new Date(now).getTimezoneOffset()};pendingRouteIntake=null;if(plannedStops)captureForecastSnapshot(route,'start',now,true);queueDurableCommit('route-start-settings');startRouteSession(true,false);
  }
  function togglePause(){ if(!route||!ensureRouteWriter())return;window.RouteHeatBasicDetection?.reset(route);hideDeliveryFeedback();cancelRouteConnectionProbe();window.RouteHeatDelays?.suspend(route); if(route.pausedAt){const now=Date.now();route.pauses.push({startedAt:route.pausedAt,endedAt:now});route.pausedAt=null;route.breakTrackOnNextPoint=true;liveTraceLine=null;$('#pauseBtn').innerHTML='<span>Ⅱ</span><span>Pause</span>';$('#routeTitle').textContent=routeRescuePhases(route).length?'Rescue in progress':'Route in progress';$('#stopBtn').disabled=false;$('#multiStopBtn').disabled=false;$('#toteBtn').disabled=false;resetDetector();toast('Route resumed');}else{route.pausedAt=Date.now();$('#pauseBtn').innerHTML='<span>▶</span><span>Resume</span>';$('#routeTitle').textContent='On break';$('#stopBtn').disabled=true;$('#multiStopBtn').disabled=true;$('#toteBtn').disabled=true;resetDetector();delete route.autoServiceSession;renderAutoMultiArm();toast(preparedStopMode()?'Pace timer paused · prepared stop kept':'Pace timer paused · multi-location arming cleared');}touchRoute(route);saveActiveRoute(true,true,route.pausedAt?'route-paused':'route-resumed');renderLive();}
  function askFinish(){ const modal=$('#confirmModal');if(!modal.classList.contains('open')){const active=document.activeElement,toggle=active===$('#finishBasicRoute')?$('#basicActionsToggle'):active===$('#driveFinishBtn')?$('#driveActionsToggle'):null;confirmReturnFocus=toggle&&!toggle.hidden?toggle:active;}modal.classList.add('open');modal.setAttribute('aria-hidden','false');setTimeout(()=>$('#cancelFinish').focus(),0); }
  function closeFinishConfirmation(restoreFocus=true){const modal=$('#confirmModal'),focus=confirmReturnFocus;modal.classList.remove('open');modal.setAttribute('aria-hidden','true');confirmReturnFocus=null;if(restoreFocus&&focus?.isConnected&&focus.getClientRects().length)setTimeout(()=>focus.focus(),0);}
  function finishRecordHighlights(saved,previous){if(!previous.length)return[{icon:'◆',label:'First saved workday',value:`${saved.stops.length} stops`,detail:'Your RouteHeat story starts here'}];const duration=activeMs(saved,saved.endedAt||Date.now()),currentPackages=routePackageStats(saved),current={stops:saved.stops.length,locations:routeLocations(saved),packages:currentPackages.total,pace:saved.stops.length&&duration?pace(duration/saved.stops.length):0,hour:fastestHour(saved.stops).count,load:workloadScore(saved).score,distance:trackDistance(saved)},prior={stops:Math.max(0,...previous.map(item=>item.stops?.length||0)),locations:Math.max(0,...previous.map(routeLocations)),packages:Math.max(-1,...previous.map(item=>{const stats=routePackageStats(item);return stats.complete&&stats.total!=null?stats.total:-1;})),pace:Math.max(0,...previous.map(item=>{const ms=activeMs(item,item.endedAt||Date.now());return item.stops?.length&&ms?pace(ms/item.stops.length):0;})),hour:Math.max(0,...previous.map(item=>fastestHour(item.stops||[]).count)),load:Math.max(0,...previous.map(item=>workloadScore(item).score)),distance:Math.max(0,...previous.map(trackDistance))},items=[{key:'stops',icon:'✓',label:'Most stops',value:`${current.stops} stops`,detail:'New single-route record'},{key:'locations',icon:'◎',label:'Most locations',value:`${current.locations} locations`,detail:'New delivery-location record'},{key:'packages',icon:'▣',label:'Highest complete package count',value:current.packages==null?'—':`${current.packages} packages`,detail:'New fully entered package record',known:current.packages!=null&&currentPackages.complete},{key:'pace',icon:'⚡',label:'Fastest route pace',value:`${current.pace.toFixed(1)}/hr`,detail:'New overall pace record',known:saved.stops.length>=5},{key:'hour',icon:'ϟ',label:'Fastest rolling hour',value:`${current.hour} stops`,detail:'New rolling-hour record'},{key:'load',icon:'◇',label:'Highest Route Load',value:String(current.load),detail:'New workload record'},{key:'distance',icon:'≋',label:'Longest recorded trail',value:formatDistance(current.distance),detail:'New GPS distance record',known:current.distance>0}];return items.filter(item=>item.known!==false&&current[item.key]>prior[item.key]+(item.key==='pace'?.05:0)).slice(0,5);}
  async function finishRoute(){
    if(!route||!ensureRouteWriter())return;const lease=readRouteWriter();try{localStorage.setItem(WRITER_STORE,JSON.stringify({...lease,finishing:true,updatedAt:Date.now()}));}catch{}routeFinishing=true;clearTimeout(activeSaveTimer);activeSaveTimer=null;clearInterval(hourlyFeedbackTimer);hourlyFeedbackTimer=null;cancelRouteConnectionProbe();hideDeliveryFeedback();void primeAudio();const finishButton=$('#confirmFinish');if(finishButton){finishButton.disabled=true;finishButton.textContent=practice?'Reviewing practice…':'Protecting route…';}
    const unfinished=cloneRouteData(route),unfinishedRaw=serializeActiveRoute(unfinished);latestActiveRaw=unfinishedRaw;durableActiveRaw=unfinishedRaw;const activeMirrorSaved=writeActiveRouteLocal(unfinishedRaw);let intentResult=null,intentError=null;try{intentResult=await flushDurableCommit('route-finish-intent',{[ACTIVE_ROUTE_STORE]:unfinishedRaw},true);}catch(error){intentError=error;}
    // If the finish transaction is interrupted, do not replace a good draft
    // with a completed route while the Home Screen window is being reloaded.
    const interrupted=intentError?.name==='AbortError'||intentResult?.reason==='writer-changed'||document.hidden;
    if(interrupted||(!activeMirrorSaved&&intentResult?.committed!==true)){
      routeFinishing=false;
      if(ownsRouteForWrite()){heartbeatRouteWriter();startHourlyFeedback();}
      setDurableStorageStatus({state:'error',message:interrupted?'Finish interrupted · check the active route and retry while parked':'Finish paused · the active route remains open with its earlier verified checkpoint'});if(finishButton){finishButton.disabled=false;finishButton.textContent='Finish route';}toast('Finish paused · keep RouteHeat open and retry while parked');return;}if(intentError)setDurableStorageStatus({state:'degraded',message:'Live route mirror verified · device journal needs storage attention'});
    if(!ownsRouteForWrite()){routeFinishing=false;reloadLatestDraft();return;}
    const endedAt=Date.now();if(route.pausedAt){route.pauses.push({startedAt:route.pausedAt,endedAt});route.pausedAt=null;}route.endedAt=endedAt;const phase=currentRoutePhase(route);if(phase&&!phase.endedAt){phase.endedAt=endedAt;phase.endStopIndex=route.stops.length;}delete route.reopenedForRescue;delete route.autoServiceSession;delete route.autoDetectionSession;delete route.autoDepartureGuard;compactTrack(route);resequenceRoute(route);route.forecastOutcome=forecastReportData(route);route.routeQuality=routeQualityData(route);touchRoute(route,true);const finishedRoute=route,all=routes().filter(saved=>String(saved.id)!==String(finishedRoute.id)),records=finishRecordHighlights(finishedRoute,all),awardsBeforeFinish=awardSnapshot(all),alreadyCelebrated=new Set(finishedRoute.milestones||[]);if(!practice)all.unshift(finishedRoute);const finishedRaw=JSON.stringify(all);let durableFinish=false,durableFinishError=null,localResult=null;
    let finishAwards=[];
    if(practice){
      // Render the existing receipt from the final object, never from saved History.
      clearActiveRoute(true);routeFinishing=false;
    }else{
    try{localResult=replaceActiveDraftWithFinishedHistory(all,unfinishedRaw);}catch(error){localResult={saved:false,error};}try{const durableResult=await flushDurableCommit('route-finished',{[STORE]:finishedRaw,[ACTIVE_ROUTE_STORE]:null},false);durableFinish=durableResult?.committed===true;}catch(error){durableFinishError=error;}const localMirrorComplete=!!(localResult?.saved&&!(localResult.trimmedRoutes||localResult.trimmedSnapshots||localResult.trimmedConnections)),localSavedHistory=parseStoredJson(localResult?.raw,[]),localFinishedCopy=Array.isArray(localSavedHistory)?localSavedHistory.find(saved=>String(saved?.id||'')===String(finishedRoute.id)):null,localRouteFinish=!!(localFinishedCopy?.endedAt&&(localFinishedCopy.stops?.length||0)>=finishedRoute.stops.length&&localFinishedCopy.localMirrorTrackOmitted!==true);if(!localRouteFinish&&!durableFinish){routeFinishing=false;route=normalizeRouteData(unfinished);if(ownsRouteForWrite()){heartbeatRouteWriter();startHourlyFeedback();}latestActiveRaw=unfinishedRaw;durableActiveRaw=unfinishedRaw;if(localResult&&Object.prototype.hasOwnProperty.call(localResult,'previousRoutesRaw')){try{if(localResult.previousRoutesRaw==null)localStorage.removeItem(STORE);else localStorage.setItem(STORE,localResult.previousRoutesRaw);}catch{}}writeActiveRouteLocal(unfinishedRaw);void flushActiveCommit(unfinishedRaw,'route-finish-rollback',true).catch(()=>{});closeFinishConfirmation();if(finishButton){finishButton.disabled=false;finishButton.textContent='Finish route';}setDurableStorageStatus({state:'error',message:'Finish paused · your active route and full GPS trail were kept'});toast('Finish paused · your active route and GPS trail were kept');return;}
    let cleanupError=null;try{if(!durableFinish&&durableStorage?.backend==='indexedDB')await flushActiveCommit(null,'route-finished-active-clear',false);await durableStorage?.discardActiveCheckpoints?.(finishedRoute.id);}catch(error){cleanupError=error;}durableHistoryRaw=localMirrorComplete?null:finishedRaw;latestActiveRaw=null;durableActiveRaw=null;try{localStorage.removeItem(ACTIVE_ROUTE_STORE);}catch{}const protectedBy=durableFinish&&localResult?.saved?'device journal + local mirror':durableFinish?'device journal':'full current-route mirror';setDurableStorageStatus({state:durableFinishError||cleanupError?'degraded':'saved',backend:durableStorage?.backend||'localStorage',message:`${finishedRoute.stops.length} stops saved in the ${protectedBy} · cloud can sync later`});finishAwards=newAwardsBetween(awardsBeforeFinish,awardSnapshot(all)).filter(badge=>!alreadyCelebrated.has(`award-${badge.id}`));clearActiveRoute(true);routeFinishing=false;window.dispatchEvent(new CustomEvent('routeheat:route-saved',{detail:{route:finishedRoute}}));
    }
    cancelGpsRestart();basicWatchGeneration++;
    if(watchId!==null) navigator.geolocation.clearWatch(watchId); clearInterval(timerId); watchId=null; timerId=null;
    const finishedLoad=workloadScore(finishedRoute);route=null;pendingAutoSuggestion=null;renderAutoSuggestion();if($('#autoUndo'))$('#autoUndo').hidden=true;resetDetector();if(routeLayer)routeLayer.clearLayers();
    closeFinishConfirmation(false);if(finishButton){finishButton.disabled=false;finishButton.textContent=practice?'Finish practice':'Finish route';} $('#pauseBtn').hidden=true; $('#routeToggle').classList.remove('running'); $('#routeToggle').innerHTML='<span class="play">▶</span><span>Start route</span>';
    $('#routeTitle').textContent='Ready when you are'; $('#stopBtn').disabled=true; $('#multiStopBtn').disabled=true; $('#toteBtn').disabled=true;$('#driveToolsBtn').disabled=true; $('#stopButtonHint').textContent='Start your route first'; renderLive(); renderHistory();
    if(practice){showReport(finishedRoute.id,{practiceRoute:finishedRoute});runMoment("savedFinish",finishedRoute,routeLocations(finishedRoute));return;}
    showReport(finishedRoute.id,{celebrate:true,records,awards:finishAwards});runMoment('savedFinish',finishedRoute,routeLocations(finishedRoute));if(neighborhoodSnapshotEnabled){queueAutomaticNeighborhood(finishedRoute.id);setTimeout(()=>runPendingSnapshot(finishedRoute.id),4500);}if(atmosphereEnabled)setTimeout(()=>resumeAutomaticAtmosphereQueue(),1150);toast(`${finishedRoute.stops.length} stops saved on this device · cloud can sync later`);
  }
  let packagePickerBinding=null,packagePickerReturnFocus=null,packageDialObserver=null;
  let packageDialMeasure=null;
  let packageNarrow=window.innerWidth<350;
  window.addEventListener('resize',()=>{
    packageNarrow=window.innerWidth<350;
    packageDialMeasure=null;
  },{passive:true});
  function packageDialWidth(shell){
    if(!shell)return 0;
    // A stop changes numbers, not the space reserved for the keypad. Reading
    // the live rect after all those writes forces synchronous layout on each
    // GPS refresh. Re-measure on layout changes and use ResizeObserver for
    // the settled size (including Dynamic Type and safe-area changes).
    const cached=packageDialMeasure;
    if(packageDialObserver&&cached?.appearance===driveAppearance&&cached.viewport===window.innerWidth&&cached.height===window.innerHeight)return cached.width;
    const width=shell.getBoundingClientRect().width||0;
    packageDialMeasure=width>0?{appearance:driveAppearance,viewport:window.innerWidth,height:window.innerHeight,width}:null;
    return width;
  }
  let packageFontProbe=null,packageUsesLargeType=false;
  function observePackageTypeSize(){
    if(packageFontProbe)return;
    // Root text size can change without resizing the viewport (accessibility
    // text settings). Observe one inert rem, not computed styles on each fix.
    const probe=document.createElement('span');probe.className='drive-type-probe';probe.setAttribute('aria-hidden','true');document.body.appendChild(probe);packageFontProbe=probe;
    const rootPx=()=>Number.parseFloat(getComputedStyle(document.documentElement).fontSize)||16;
    packageUsesLargeType=rootPx()>=20;
    const update=px=>{if(!Number.isFinite(px)||px<=0)return;const large=px>=20;if(large!==packageUsesLargeType){packageUsesLargeType=large;renderPackageControls();}};
    if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(([entry])=>update(entry?.contentRect.width));observer.observe(probe);}
    // After a text-size/viewport change, the browser can deliver the rem
    // observer *after* the next input. Resolve the accessibility fallback on
    // the resize event too; unchanged sizes do not cause a panel render.
    window.addEventListener('resize',()=>update(rootPx()),{passive:true});
  }
  function preparedStopMode(){return driveAppearance.countPackages===true&&driveAppearance.stopEntryMode==='prepare';}
  function preparedStopCounts(){return window.RouteHeatPackages?.prepared(route)||{packageCount:1,locationCount:1};}
  function selectPreparedStop(changes){
    if(!preparedStopMode()||!route||route.pausedAt||routeFinishing||!ensureRouteWriter())return null;
    const selected=window.RouteHeatPackages.prepare(route,changes);if(!selected)return null;
    touchRoute(route);renderAutoMultiArm();saveActiveRoute(true,true,'stop-prepared');vibrate(35);
    if(!$('#driveView').classList.contains('active'))toast(`${selected.packageCount} packages · ${selected.locationCount} locations ready`);return selected;
  }
  function reconcilePreparedStopMode(previous,{passive=false}={}){
    if(previous===preparedStopMode())return;
    if(route&&(passive?readRouteWriter()?.tabId===TAB_ID&&!writerBlocked:ensureRouteWriter())){delete route.preparedStop;delete route.autoServiceSession;delete route.autoDetectionSession;touchRoute(route);saveActiveRoute(true,true,'stop-entry-mode-changed');}
    resetDetector({preserveSession:true});renderAutoSuggestion();renderAutoTrainingStatus();
  }
  function setStopEntryMode(value){
    setDriveAppearance({...driveAppearance,layout:'custom',stopEntryMode:value==='prepare'?'prepare':'instant'},false);renderAutoMultiArm();renderPackageControls();syncDriveAppearanceControls();
    toast(preparedStopMode()?'Prepare stop on · select packages, then finish with the center button':driveAppearance.stopEntryMode==='prepare'?'Prepare stop selected · enable package counting to use it':'Instant finish on · a package tap completes the stop');
  }
  function packageAutoTarget(){
    if(preparedStopMode())return null;
    const last=route?.stops?.at(-1),now=Date.now();
    if(!last||last.source!=='auto'||last.packageCount!=null||now-Number(last.timestamp)>90000||now<Number(last.timestamp)||route.autoServiceSession||['candidate','servicing'].includes(detector.phase))return null;
    const current=freshRoutePosition().point;
    return current&&validMapPoint(last)&&distanceM(current,last)<=120?last:null;
  }
  function packageStopLocations(){return preparedStopMode()?preparedStopCounts().locationCount:route?.autoServiceSession?armedMultiLocationCount():pendingAutoSuggestion?.status==='pending'?Math.max(1,Math.min(20,Number(pendingAutoSuggestion.locationCount)||1)):1;}
  function completePackageStop(value){
    const count=window.RouteHeatPackages.count(value);
    if(!driveAppearance.countPackages||count===null||!route||route.pausedAt)return null;
    if(preparedStopMode())return selectPreparedStop({packageCount:count});
    const automatic=packageAutoTarget();
    if(automatic)return updateStopPackages(automatic.id,count);
    return completeManualStop(count);
  }
  function updateStopPackages(id,count){
    if(!route||route.pausedAt||routeFinishing||!ensureRouteWriter())return null;
    const stop=route.stops.find(item=>String(item.id)===String(id));if(!stop)return null;
    const value=window.RouteHeatPackages.count(count),before=window.RouteHeatPackages.count(stop.packageCount);
    if(value===before)return stop;
    const awardHistory=intelligenceHistory(),beforeRoute={...route,stops:route.stops.map(item=>({...item})),totes:(route.totes||[]).slice()};
    if(value===null)delete stop.packageCount;else stop.packageCount=value;
    (route.corrections??=[]).push({id:eventId('correction'),type:'packages',timestamp:Date.now(),stopId:stop.id,beforePackages:before,packageCount:value});
    touchRoute(route);beginFieldAction(describeFieldStop(stop)+(value===null?' · packages cleared':''),null);saveActiveRoute(true,true,'stop-packages-corrected');renderLive();renderRouteToolsLocationCorrection();const updatedRoute=route;setTimeout(()=>{if(route!==updatedRoute||routeFinishing||route.endedAt||!route.stops.some(s=>s.id===stop.id&&(s.packageCount??null)===value))return;try{const prior=JSON.stringify(route.milestones||[]);refreshPackageAchievements(awardSnapshot([...awardHistory,beforeRoute]));const added=value!=null&&before==null&&runMoment('onStop',stop,awardHistory,[],true);if(added||JSON.stringify(route.milestones||[])!==prior)saveActiveRoute(true,true,'package-achievements');}catch(error){console.warn('Optional package achievement refresh deferred',error);}},80);
    const autoAge=Date.now()-Number(stop.timestamp);if(value!==null&&before===null&&stop===route.stops.at(-1)&&stop.source==='auto'&&autoAge>=0&&autoAge<=90000)scheduleDeliveryFeedback(stop);
    if(!$('#driveView').classList.contains('active'))toast(`Stop ${displayStopNumber(stop)} · ${value===null?'package count cleared':`${value} packages counted`}`);return stop;
  }
  function openPackagePicker(edit=false,opener=document.activeElement){
    if(!route||route.pausedAt||(!edit&&!driveAppearance.countPackages))return;
    const target=edit?route.stops.at(-1):packageAutoTarget();if(edit&&!target)return;
    packagePickerBinding={routeId:String(route.id),stopId:target?.id||null,amazonNumber:target?displayStopNumber(target):route.amazon.nextStopNumber,locations:target?stopLocations(target):packageStopLocations(),edit:!!target,preparing:!target&&preparedStopMode()};
    packagePickerReturnFocus=opener;$('#packagePickerTitle').textContent=target?'Edit stop packages':packagePickerBinding.preparing?'Prepare package count':'How many packages?';
    $('#packagePickerSummary').textContent=`Stop ${packagePickerBinding.amazonNumber} · ${packagePickerBinding.locations} location${packagePickerBinding.locations===1?'':'s'}${target?' · existing stop':packagePickerBinding.preparing?' · select now, finish with the center button':' · one tap below completes it'}`;
    $('#packagePickerInput').value=target?.packageCount!=null?String(target.packageCount):packagePickerBinding.preparing?String(preparedStopCounts().packageCount):'';$('#packagePickerError').textContent='';$('#clearStopPackages').hidden=!target;
    $('#savePackageCount').textContent=target?'Save package count':packagePickerBinding.preparing?'Use this count':'Finish stop';$('#packagePickerModal').classList.add('open');$('#packagePickerModal').setAttribute('aria-hidden','false');setTimeout(()=>$('#packagePickerInput').focus(),0);
  }
  function closePackagePicker(){const opener=packagePickerReturnFocus;packagePickerBinding=null;$('#packagePickerModal').classList.remove('open');$('#packagePickerModal').setAttribute('aria-hidden','true');setTimeout(()=>opener?.focus?.(),0);}
  function savePackagePicker(value=$('#packagePickerInput').value,clear=false){
    const binding=packagePickerBinding,count=window.RouteHeatPackages.count(value);
    if(!binding||!route||route.pausedAt||String(route.id)!==binding.routeId){$('#packagePickerError').textContent='The route changed. Close this picker and try again.';return;}
    if(!binding.edit&&binding.preparing!==preparedStopMode()){$('#packagePickerError').textContent='Stop entry mode changed. Close this picker and try again.';return;}
    if(!clear&&count===null){$('#packagePickerError').textContent='Enter a whole number from 1 to 999.';return;}
    let stop=binding.stopId?route.stops.find(item=>String(item.id)===String(binding.stopId)):null;
    // Auto Stop may finish this exact stop while the number picker is open.
    if(!stop&&!binding.stopId&&route.amazon.nextStopNumber!==binding.amazonNumber)stop=route.stops.find(item=>displayStopNumber(item)===binding.amazonNumber&&item.source==='auto'&&item.packageCount==null);
    if(binding.stopId&&!stop||!stop&&(clear||route.amazon.nextStopNumber!==binding.amazonNumber||packageStopLocations()!==binding.locations)){$('#packagePickerError').textContent='This stop changed. Close the picker and check the latest stop.';return;}
    const saved=stop?updateStopPackages(stop.id,clear?null:count):completePackageStop(count);
    if(saved)closePackagePicker();
  }
  function renderPackageControls(){
    const view=$('#driveView'),composer=$('#drivePackageComposer'),api=window.RouteHeatPackages;if(!view||!composer||!api)return;
    const enabled=driveAppearance.countPackages===true,shell=$('#packageDialShell'),card=$('#drivePackageCard'),below=$('#packageBelowDial');
    if(enabled&&driveAppearance.packagePosition==='dial')observePackageTypeSize();
    const width=enabled&&driveAppearance.packagePosition==='dial'&&view.classList.contains('active')?packageDialWidth(shell):0;
    const minimumDial=driveAppearance.cardColumns==='three'&&driveAppearance.size==='large'&&['top','bottom'].includes(driveAppearance.position)?256:272;
    // Reading innerWidth on a dirty mobile layout can synchronously lay out the
    // whole page. No width or breakpoint is needed for an inactive keypad.
    const narrowCorners=enabled&&driveAppearance.multiLayout==='corners'&&packageNarrow;
    let placement=driveAppearance.packagePosition||'dial';if(placement==='dial'&&(packageUsesLargeType||narrowCorners||!['large','xl'].includes(driveAppearance.size)||['left','right'].includes(driveAppearance.position)&&driveAppearance.cards.length||width>0&&width<minimumDial))placement='below';
    const parent=placement==='card'?card:placement==='dial'?shell:below;if(parent&&composer.parentElement!==parent)parent.appendChild(composer);
    composer.hidden=!enabled;below.hidden=!enabled||placement!=='below';card.hidden=!enabled||placement!=='card';view.dataset.packagePlacement=enabled?placement:'off';
    const target=packageAutoTarget(),locations=target?stopLocations(target):packageStopLocations(),disabled=!route||!!route.pausedAt;
    const preparing=preparedStopMode(),selected=preparedStopCounts();view.dataset.stopEntryMode=preparing?'prepare':'instant';
    $('#packageComposerTitle').textContent=preparing?'SELECT PACKAGES':target?`PACKAGES · STOP ${displayStopNumber(target)}`:'TAP PACKAGES TO FINISH';$('#packageComposerLocations').textContent=`${locations} location${locations===1?'':'s'}`;
    $('#packageComposerFooter').textContent=!route?'Start a route to count packages':route.pausedAt?'Resume your route to continue':preparing?`${selected.packageCount} package${selected.packageCount===1?'':'s'} ready · center to finish`:target?'Adds packages to the automatic stop':`${locations} location${locations===1?'':'s'} · one completed stop`;
    composer.querySelectorAll('button').forEach(button=>{button.disabled=disabled;if(button.id==='preparedStopFinish')return;const count=Number(button.dataset.completePackages),more=button.id==='moreStopPackages',active=preparing&&(more?selected.packageCount>4:count===selected.packageCount);button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));if(count)button.setAttribute('aria-label',`${preparing?'Select':'Complete stop with'} ${count} package${count===1?'':'s'}`);if(more){button.textContent=preparing&&selected.packageCount>4?String(selected.packageCount):'More';button.setAttribute('aria-label',preparing?`Choose more packages${selected.packageCount>4?`, ${selected.packageCount} selected`:''}`:'Complete stop with more packages');}});
    const preparedFinish=$('#preparedStopFinish');if(preparedFinish){preparedFinish.hidden=!preparing;preparedFinish.setAttribute('aria-label',`Finish one stop with ${selected.packageCount} package${selected.packageCount===1?'':'s'} and ${locations} location${locations===1?'':'s'}`);}if($('#preparedStopFinishCount'))$('#preparedStopFinishCount').textContent=`${selected.packageCount} pkg · ${locations} loc`;
    if(enabled&&route&&!route.pausedAt)$('#driveStopHint').textContent=preparing?'Press the center to finish this stop.':target?`Package count updates stop ${displayStopNumber(target)}; no new stop.`:placement==='dial'?'Tap a package count · dial saves without a count':'Tap a package count to finish this stop.';
    else $('#driveStopHint').textContent=!route?'Start your route first':route.pausedAt?'Route paused':route.autoServiceSession?'Tap center to record manually.':`Tap once · Amazon stop ${route.amazon.nextStopNumber}`;
    renderLastStopPackageEditor();
    for(const id of ['settingsCountPackages','driveCountPackages'])if($('#'+id))$('#'+id).checked=enabled;
    if($('#drivePackagePosition'))$('#drivePackagePosition').value=driveAppearance.packagePosition||'dial';
    for(const id of ['driveStopEntryMode','settingsStopEntryMode'])if($('#'+id))$('#'+id).value=driveAppearance.stopEntryMode||'instant';
    $('#driveStopBtn')?.setAttribute('aria-label',preparing?`Finish one stop with ${selected.packageCount} package${selected.packageCount===1?'':'s'} and ${locations} location${locations===1?'':'s'}`:'Complete one stop');
    window.RouteHeatDriveControls?.apply(driveAppearance);
    window.RouteHeatDriveViewport?.sync(window.RouteHeatBasicDrive?.effective(route)==='basic'?{screenMode:'scroll',routeBars:'expanded'}:driveAppearance,{routeId:route?.id,paused:!!route?.pausedAt});
    if(!packageDialObserver&&typeof ResizeObserver==='function'&&shell){
      packageDialObserver=new ResizeObserver(([entry])=>{
        if(!view.classList.contains('active')||!driveAppearance.countPackages||driveAppearance.packagePosition!=='dial')return;
        const width=entry?.borderBoxSize?.[0]?.inlineSize;
        packageDialMeasure=width>0?{appearance:driveAppearance,viewport:window.innerWidth,height:window.innerHeight,width}:null;
        renderPackageControls();
      });
      packageDialObserver.observe(shell);
    }
  }
  function setPackageCounting(enabled){setDriveAppearance({...driveAppearance,layout:'custom',countPackages:enabled},false);renderAutoMultiArm();renderPackageControls();syncDriveAppearanceControls();toast(enabled?(preparedStopMode()?'Package counting on · select a count, then finish with the center button':'Package counting on · tap a count to finish each stop'):'Package counting off · saved counts are kept');}
  function packageReportHtml(saved){const summary=window.RouteHeatPackages?.summary(saved);if(!summary?.countedStops)return '';return `<div class="report-highlight"><span>Packages counted at stops</span><b>${summary.delivered.toLocaleString()}${summary.complete?'':'+'} packages · ${summary.countedStops} / ${summary.totalStops} stops counted</b><p class="package-report-note">${summary.unknownStops?`${summary.unknownStops} stop${summary.unknownStops===1?'':'s'} without a package count. `:''}${summary.loaded==null?'No loaded package total entered.':`${summary.loaded} packages in the entered route plan${summary.overPlan?' · counted packages exceed the plan':''}.`}</p></div>`;}

  function completeManualStop(packageCount=null){if(preparedStopMode()){const selected=preparedStopCounts();return logStop('manual',null,selected.locationCount,null,selected.packageCount);}const pendingCount=pendingAutoSuggestion?.status==='pending'?Math.max(1,Math.min(5,Math.round(Number(pendingAutoSuggestion.locationCount)||1))):1;return logStop('manual',null,route?.autoServiceSession&&(autoMode!=='off'||driveAppearance.countPackages||['corners','above','below'].includes(driveAppearance.multiLayout))?armedMultiLocationCount():pendingCount,null,window.RouteHeatPackages?.count(packageCount)??null);}
  function logStop(source='manual',overridePos=null,locationCount=1,serviceTiming=null,packageCount=null){
    const basicStop=route?.driveExperience==='basic';
    if(basicStop?(source!=='auto'||serviceTiming?.basicSample!==true):(preparedStopMode()&&(source==='auto'||source==='suggested')))return null;
    if(!route||route.pausedAt||routeFinishing||!ensureRouteWriter()) return null;const actionAt=Date.now();if(source==='suggested'&&serviceTiming?.suggestionId&&route.stops.some(s=>s.suggestionId===serviceTiming.suggestionId))return null;const pendingSuggestionId=source==='suggested'?null:String(pendingAutoSuggestion?.id||'');route=normalizeRouteData(route);const prev=route.stops.at(-1),requestedAt=(source==='auto'||source==='suggested')?Number(serviceTiming?.detectedAt):NaN,now=Number.isFinite(requestedAt)?Math.max(Number(route.startedAt)||0,Number(prev?.timestamp||0)+1,Math.min(actionAt,requestedAt)):actionAt;if(pendingSuggestionId){const pending=(route.autoSuggestions||[]).find(item=>String(item.id)===pendingSuggestionId&&item.status==='pending');if(pending){pending.status='superseded';pending.resolvedAt=actionAt;}pendingAutoSuggestion=null;renderAutoSuggestion();}const currentActive=activeMs(route,now),segmentMs=currentActive-(prev?.activeElapsed||0),position=freshRoutePosition(overridePos||route.lastPosition,now,overridePos?180000:60000,60),pos=position.point,awardHistory=basicStop?null:intelligenceHistory(),beforeAwardsRoute=route.driveExperience==='basic'?null:{...route,stops:route.stops.slice(),totes:(route.totes||[]).slice()},amazonStopNumber=route.amazon.nextStopNumber,phase=currentRoutePhase(route),milestonesBefore=(route.milestones||[]).slice(),preparedBefore=preparedStopMode()?{...preparedStopCounts()}:null;
    const clock=window.RouteHeatDrive1020,clockReading=source==='suggested'?clock?.acceptedEvidence(route,serviceTiming?.clockCandidate,now):clock?.evidence(route,source,pos,now,serviceTiming?.serviceStartedAt);
    const locations=Math.max(1,Math.min(20,Math.round(Number(locationCount)||1))),serviceStartedAt=Number(serviceTiming?.serviceStartedAt),motionServiceMs=basicStop?serviceTiming.stationaryThrough-serviceStartedAt:(source==='auto'||source==='suggested')&&Number.isFinite(serviceStartedAt)&&serviceStartedAt>=route.startedAt&&serviceStartedAt<now?now-serviceStartedAt:0,stop={id:eventId('stop'),number:route.stops.length+1,amazonStopNumber,phaseId:phase?.id||'phase-main',timestamp:now,segmentMs,activeElapsed:currentActive,source,delayReason:window.RouteHeatDelays?.take(route,{source,position:overridePos||pos,delayReason:serviceTiming?.delayReason},actionAt),suggestionId:serviceTiming?.suggestionId||null,locationSource:pos?'gps':'unavailable',locationReason:position.reason,gpsAgeMs:position.ageMs,locationCount:locations,trackIndex:Math.max(0,(route.track?.length||1)-1),lat:pos?.lat??null,lng:pos?.lng??null,accuracy:pos?.accuracy??null,serviceEstimateMs:motionServiceMs>=18000&&motionServiceMs<=1800000?Math.round(motionServiceMs):null,serviceEstimateSource:motionServiceMs>=18000&&motionServiceMs<=1800000?'motion':null,serviceEstimateConfidence:motionServiceMs>=18000&&motionServiceMs<=1800000?normalizeBoundedText(serviceTiming?.confidence,'medium',12):null};if(basicStop){stop.basicDwellMs=motionServiceMs;stop.serviceEstimateMs=motionServiceMs;stop.serviceEstimateSource='basic-stationary';stop.serviceEstimateConfidence='estimated';}if(clockReading)stop.deliveryClock=clockReading;if(!stop.delayReason)delete stop.delayReason;const deliveredCount=window.RouteHeatPackages?.count(packageCount);if(deliveredCount!=null)stop.packageCount=deliveredCount;route.stops.push(stop);if(phase?.type==='rescue'&&!phase.firstStopId)phase.firstStopId=stop.id;if(!basicStop&&!route.routeFamily&&route.stops.filter(validMapPoint).length>=3){assignRouteFamilies([...awardHistory,route]);delete route.familyHint;}if(!stop.serviceEstimateMs){const dwell=derivedGpsDwellEstimate(route,stop);if(dwell){stop.serviceEstimateMs=dwell.ms;stop.serviceEstimateSource=dwell.source;stop.serviceEstimateConfidence=dwell.confidence;}}route.amazon.nextStopNumber=amazonStopNumber+1;delete route.preparedStop;if(source==='suggested'&&route.delaySession&&!route.delaySession.consumed)route.delaySession.amazonStopNumber=route.amazon.nextStopNumber;if(!basicStop)maybeCaptureForecastSnapshot(route,now);touchRoute(route);
    const completedRoute=route;if(route.driveExperience!=='basic')setTimeout(()=>{if(route?.id!==completedRoute.id||routeFinishing||route.endedAt||!route.stops.some(item=>item.id===stop.id))return;try{const milestoneSignature=JSON.stringify(route.milestones||[]),liveAwards=stopAwardChanges(awardHistory,beforeAwardsRoute,route);if(Date.now()-actionAt>12000||document.hidden)liveAwards.length=0;if(liveAwards.length){const achieved=new Set(route.milestones||[]);liveAwards.forEach(badge=>achieved.add(`award-${badge.id}`));route.milestones=[...achieved];}const added=runMoment('onStop',stop,awardHistory,liveAwards);if((added||JSON.stringify(route.milestones||[])!==milestoneSignature)&&fieldAction?.state!=='error'){touchRoute(route);saveActiveRoute(true,true,'stop-achievements');}}catch(error){console.warn('Optional achievement refresh deferred',error);}},80);
    const departureAnchor=normalizedMapPoint(stop)||normalizedMapPoint(detector.anchor)||normalizedMapPoint(route.lastPosition)||normalizedMapPoint(lastKnownPosition);if(autoEnabled&&source==='manual'&&departureAnchor)route.autoDepartureGuard={version:1,state:'awaiting-departure',stopId:stop.id,anchor:{lat:departureAnchor.lat,lng:departureAnchor.lng,accuracy:stop.accuracy??detector.anchor?.accuracy??route.lastPosition?.accuracy??lastKnownPosition?.accuracy??null,timestamp:stop.timestamp},completedAt:actionAt,updatedAt:actionAt,movingFixes:0,lastMovingAt:null};else if(source==='auto')delete route.autoDepartureGuard;
    if(source==='suggested'){if(route.autoServiceSession)route.autoServiceSession.amazonStopNumber=route.amazon.nextStopNumber;}else{delete route.autoServiceSession;delete route.autoDetectionSession;}
    beginFieldAction(describeFieldStop(stop),stop.id);setUniversalUndo({kind:'stop',eventId:stop.id,amazonNextBefore:amazonStopNumber,milestonesBefore,preparedBefore,summary:'Undo completed stop '+amazonStopNumber,suggestionId:stop.suggestionId});saveActiveRoute(true,true,'stop-completed');
    vibrate(locations>1?[110,45,110,45,150]:[90,45,120]);drawRoute();if(map&&pos?.lat!=null&&liveMapVisible()){followMap=mapFollowEnabled;const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;map.panTo([pos.lat,pos.lng],{animate:!reduced,duration:reduced?0:.5});}renderLive();if($('#routeToolsModal').classList.contains('open'))renderRouteToolsLocationCorrection();showStopConfirmation(stop);scheduleDeliveryFeedback(stop);if(!$('#driveView').classList.contains('active')&&source!=='auto')toast(position.reason?`Stop ${amazonStopNumber} counted · ${position.reason==='stale'?'GPS was stale':'no reliable map point'}`:locations>1?`Multi stop ${amazonStopNumber} · ${locations} locations`:`Stop ${amazonStopNumber} complete • ${pace(segmentMs).toFixed(1)}/hr`);
    if(source!=='suggested')resetDetector();else updateAutoStatus();return stop;
  }
  function undoAutoStop(){if(currentUndo?.kind==='stop'&&route?.stops.find(stop=>String(stop.id)===String(currentUndo.eventId))?.source==='auto'){restoreUniversalUndo();return;}if(!route||route.stops.at(-1)?.source!=='auto')return;const removed=route.stops.pop();route.amazon.nextStopNumber=displayStopNumber(removed);(route.corrections??=[]).push({id:eventId('correction'),type:'undo-stop',timestamp:Date.now(),stopId:removed.id,amazonStopNumber:displayStopNumber(removed)});touchRoute(route);recordAutoTraining('undone',removed.serviceEstimateMs||0);if($('#autoUndo'))$('#autoUndo').hidden=true;clearTimeout(undoTimer);drawRoute();renderLive();saveActiveRoute(true,true,'auto-stop-undone');toast('Automatic stop removed');}
  // Opening a tote only advances this live trophy. Keep the same route deduplication
  // as the trophy case, without rebuilding every award from every GPS fix and stop.
  function lifetimeToteCount(history,active){const all=[...history,active];return (window.RouteHeatPackageInsights?.dedupeRoutes(all)||all).reduce((sum,r)=>sum+(r.totes?.length||0),0);}
  function renderToteControls(drive){
    if(drive){const button=$('#driveToteBtn'),notice=button?.querySelector('.drive-tote-notice');if(notice&&!notice.hidden&&route?.totes?.at(-1)?.id!==notice.dataset.toteId){notice.hidden=true;button.classList.remove('tote-notice-on');}}
    const tote=route?.currentToteNumber||0,label=tote?`FINISH TOTE ${tote}`:'OPEN TOTE 1',hint=!route?'Mark its starting point':tote?`Open Tote ${tote+1} and mark this spot`:'Mark the start of Tote 1';
    $(drive?'#driveToteLabel':'#toteButtonLabel').textContent=label;$(drive?'#driveToteHint':'#toteButtonHint').textContent=hint;
    $(drive?'#driveToteBtn':'#toteBtn').setAttribute('aria-label',route?`${label}. ${hint}. Use only while parked.`:'Open Tote 1. Start a route first.');
    if(!drive){const count=route?.stops.length||0,totes=route?.totes?.length||0;$('#stopBadge').textContent=`${count} stop${count===1?'':'s'} · ${totes} tote${totes===1?'':'s'}`;}
  }
  function openNewTote(){if(!route||route.pausedAt||routeFinishing||!ensureRouteWriter())return;route=normalizeRouteData(route);const history=intelligenceHistory(),totesBefore=lifetimeToteCount(history,route),position=freshRoutePosition(),pos=position.point,number=route.currentToteNumber+1,phase=currentRoutePhase(route),milestonesBefore=(route.milestones||[]).slice(),currentToteBefore=route.currentToteNumber,tote={id:eventId('tote'),number,phaseId:phase?.id||'phase-main',source:'manual',timestamp:Date.now(),afterStop:route.stops.length,locationReason:position.reason,gpsAgeMs:position.ageMs,assistantExpectedStops:optionalInteger(route.toteAssistant?.baselineStopsPerTote),lat:pos?.lat??null,lng:pos?.lng??null,accuracy:pos?.accuracy??null};route.currentToteNumber=number;(route.totes??=[]).push(tote);touchRoute(route);beginFieldAction(number===1?'Tote 1 opened':'Tote '+(number-1)+' finished · tote '+number+' opened',tote.id);if(totesBefore<TOTE_TACTICIAN.target&&lifetimeToteCount(history,route)>=TOTE_TACTICIAN.target){route.milestones=[...new Set([...(route.milestones||[]),`award-${TOTE_TACTICIAN.id}`])];queueAchievements([TOTE_TACTICIAN],850);}setUniversalUndo({kind:'tote',eventId:tote.id,currentToteBefore,milestonesBefore,summary:'Undo Tote '+number+' marker'});saveActiveRoute(true,true,'tote-opened');vibrate([60,40,60]);drawRoute();if(map&&tote.lat!=null&&liveMapVisible()){followMap=mapFollowEnabled;const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;map.panTo([tote.lat,tote.lng],{animate:!reduced,duration:reduced?0:.5});}renderToteControls($('#driveView').classList.contains('active'));showToteConfirmation(tote);void playToteSound();renderToteAssistant();if(!$('#driveView').classList.contains('active'))toast(position.reason?`Opening Tote ${number} · GPS point unavailable`:number===1?'Tote 1 opened · location marked':`Tote ${number-1} finished · opening Tote ${number}`);}
  function removeActiveStopRecord(saved,id,correctionId=eventId('correction')){
    const index=saved.stops.findIndex(stop=>String(stop.id)===String(id));
    if(index<0)return null;
    const item=saved.stops[index],removedAmazonNumber=displayStopNumber(item);
    const checkpoint={
      kind:'deleted-stop',
      item,
      index,
      amazonNumbersBefore:saved.stops.map(stop=>[String(stop.id),displayStopNumber(stop)]),
      amazonNextBefore:saved.amazon.nextStopNumber,
      phaseFirstStopsBefore:saved.phases.map(phase=>[String(phase.id),phase.firstStopId??null]),
      milestonesBefore:(saved.milestones||[]).slice(),
      correctionId
    };
    if(item.suggestionId){
      const suggestion=(saved.autoSuggestions||[]).find(entry=>String(entry.id)===String(item.suggestionId));
      if(suggestion){
        checkpoint.suggestionStateBefore={id:String(suggestion.id),status:suggestion.status};
        suggestion.status='pending';
        pendingAutoSuggestion=suggestion;
      }
    }
    saved.stops.splice(index,1);
    delete saved.autoServiceSession;
    saved.stops.forEach(stop=>{if(displayStopNumber(stop)>removedAmazonNumber)stop.amazonStopNumber=displayStopNumber(stop)-1;});
    if(Number(saved.amazon.nextStopNumber)>removedAmazonNumber)saved.amazon.nextStopNumber=Math.max(1,Number(saved.amazon.nextStopNumber)-1);
    saved.phases.forEach(phase=>{
      if(phase.type!=='rescue')return;
      const first=saved.stops.filter(stop=>String(stop.phaseId)===String(phase.id)).sort((a,b)=>Number(a.timestamp)-Number(b.timestamp))[0];
      phase.firstStopId=first?.id??null;
    });
    (saved.corrections??=[]).push({id:correctionId,type:'deleted-stop',timestamp:Date.now(),stopId:item.id,amazonStopNumber:removedAmazonNumber});
    resequenceRoute(saved);
    return checkpoint;
  }
  function removeActiveToteRecord(saved,id,correctionId=eventId('correction')){
    const index=saved.totes.findIndex(tote=>String(tote.id)===String(id));
    if(index<0)return null;
    const item=saved.totes[index],removedToteNumber=Math.max(0,Number(item.number)||index+1);
    const checkpoint={
      kind:'deleted-tote',
      item,
      index,
      toteNumbersBefore:saved.totes.map((tote,toteIndex)=>[String(tote.id),Math.max(0,Number(tote.number)||toteIndex+1)]),
      currentToteBefore:saved.currentToteNumber,
      milestonesBefore:(saved.milestones||[]).slice(),
      correctionId
    };
    saved.totes.splice(index,1);
    saved.totes.forEach((tote,toteIndex)=>{
      const number=Math.max(0,Number(tote.number)||toteIndex+1);
      if(number>removedToteNumber)tote.number=number-1;
    });
    if(Number(saved.currentToteNumber)>=removedToteNumber)saved.currentToteNumber=Math.max(0,Number(saved.currentToteNumber)-1);
    (saved.corrections??=[]).push({id:correctionId,type:'deleted-tote',timestamp:Date.now(),toteId:item.id,toteNumber:removedToteNumber});
    resequenceRoute(saved);
    return checkpoint;
  }
  function reconcileActiveAwardMilestones(){
    if(!route)return;
    const count=route.stops.length,planned=Math.max(1,Number(route.plannedStops)||1),percent=count/planned*100;
    const priorRoutes=routes(),priorLocations=priorRoutes.reduce((total,item)=>total+routeLocations(item),0),lifetime=priorLocations+routeLocations(route);
    const previousBest=Math.max(0,...priorRoutes.map(item=>fastestHour(item.stops||[]).count)),currentBest=fastestHour(route.stops||[]).count;
    const unlocked=new Set(awardSnapshot([...priorRoutes,route]).unlocked.map(badge=>badge.id));
    route.milestones=(route.milestones||[]).filter(key=>{
      const interval=String(key).match(/^stop-interval-(\d+)$/);
      if(interval)return Number(interval[1])<=count;
      const progress=String(key).match(/^progress-(\d+)$/);
      if(progress)return percent>=Number(progress[1]);
      const lifetimeMark=String(key).match(/^lifetime-(\d+)$/);
      if(lifetimeMark)return lifetime>=Number(lifetimeMark[1]);
      if(key==='personal-hour')return currentBest>=20&&currentBest>previousBest;
      if(String(key).startsWith('award-'))return unlocked.has(String(key).slice(6));
      return true;
    });
  }
  function recentRouteActivity(){
    if(!route)return[];
    return[
      ...(route.stops||[]).map(item=>({kind:'stop',item,timestamp:Number(item.timestamp)||0})),
      ...(route.totes||[]).map(item=>({kind:'tote',item,timestamp:Number(item.timestamp)||0}))
    ].sort((a,b)=>b.timestamp-a.timestamp).slice(0,6);
  }
  function renderRecentActivity(){
    const box=$('#recentStops'),activity=recentRouteActivity();
    if(!activity.length){
      box.className='empty-state';
      const empty='<div class="empty-icon">◎</div><p>Your completed stops and tote changes will appear here.</p>';
      if(box.innerHTML!==empty)box.innerHTML=empty;
      return;
    }
    box.className='stop-list activity-list';
    const html=activity.map(({kind,item})=>{
      if(kind==='stop'){
        const segmentPace=pace(item.segmentMs),locationCount=stopLocations(item),number=displayStopNumber(item);
        return `<div class="stop-row activity-row${locationCount>1?' multi-stop-row':''}${item.corrected?' missed-stop-row':''}"><span class="stop-number">${number}</span><div class="stop-info"><b>Stop ${number}${item.source==='auto'?' · Auto':''}${item.corrected?' <em class="correction-badge">Corrected</em>':''}${locationCount>1?` · ${locationCount} locations`:''}</b><span>${timeLabel(item.timestamp)}${item.packageCount==null?'':` · ${item.packageCount} package${item.packageCount===1?'':'s'}`} · ${formatDuration(item.segmentMs).slice(3)} segment</span></div><span class="activity-actions"><span class="pace-pill ${paceClass(segmentPace)}">${segmentPace.toFixed(1)}/hr</span><button class="activity-remove" type="button" data-activity-kind="stop" data-activity-id="${escapeHtml(item.id)}" aria-label="Remove stop ${number} from the active route">Remove</button></span></div>`;
      }
      const number=Math.max(0,Number(item.number)||1);
      return `<div class="stop-row activity-row tote-activity-row"><span class="stop-number tote-activity-number">T${number}</span><div class="stop-info"><b>Tote ${number}</b><span>${timeLabel(item.timestamp)} · after ${Math.max(0,Number(item.afterStop)||0)} stop${Number(item.afterStop)===1?'':'s'}</span></div><span class="activity-actions"><span class="activity-kind-pill">TOTE</span><button class="activity-remove" type="button" data-activity-kind="tote" data-activity-id="${escapeHtml(item.id)}" aria-label="Remove tote ${number} from the active route">Remove</button></span></div>`;
    }).join('');
    // Preserve focused Remove buttons and avoid rebuilding unchanged rows on the live clock.
    if(box.innerHTML!==html)box.innerHTML=html;
  }
  function openActivityDelete(kind,id,returnFocus=null){
    if(!route||!['stop','tote'].includes(kind))return;
    const collection=kind==='stop'?route.stops:route.totes,item=collection.find(entry=>String(entry.id)===String(id));
    if(!item){toast('That active-route item is no longer available');renderLive();return;}
    pendingActivityDelete={routeId:String(route.id),kind,id:String(item.id)};
    activityDeleteReturnFocus=returnFocus||document.activeElement;
    const number=kind==='stop'?displayStopNumber(item):Math.max(0,Number(item.number)||1);
    $('#activityDeleteTitle').textContent=`Remove ${kind} ${number}?`;
    $('#activityDeleteSummary').textContent=kind==='stop'
      ?'Later Amazon stop numbers, segment timing, rescue anchors, and tote positions will be repaired automatically.'
      :'Later tote numbers and the current tote will be repaired automatically.';
    $('#confirmActivityDelete').textContent=`Remove ${kind}`;
    $('#activityDeleteModal').classList.add('open');
    $('#activityDeleteModal').setAttribute('aria-hidden','false');
    document.body.classList.add('modal-scroll-locked');
    setTimeout(()=>$('#cancelActivityDelete').focus(),0);
  }
  function closeActivityDelete(restoreFocus=true){
    $('#activityDeleteModal').classList.remove('open');
    $('#activityDeleteModal').setAttribute('aria-hidden','true');
    document.body.classList.remove('modal-scroll-locked');
    pendingActivityDelete=null;
    const focusTarget=activityDeleteReturnFocus;
    activityDeleteReturnFocus=null;
    if(restoreFocus&&focusTarget?.isConnected)setTimeout(()=>focusTarget.focus(),0);
  }
  function confirmActivityDelete(){
    if(!pendingActivityDelete||!route||String(route.id)!==pendingActivityDelete.routeId){closeActivityDelete(false);toast('Active route changed · nothing removed');return;}
    if(!ensureRouteWriter())return;
    route=normalizeRouteData(route);
    const {kind,id}=pendingActivityDelete,correctionId=eventId('correction');
    const checkpoint=kind==='stop'?removeActiveStopRecord(route,id,correctionId):removeActiveToteRecord(route,id,correctionId);
    if(!checkpoint){closeActivityDelete(false);toast('That active-route item is no longer available');renderLive();return;}
    closeActivityDelete(false);
    reconcileActiveAwardMilestones();
    setUniversalUndo({...checkpoint,summary:kind==='stop'?`Restore removed stop ${displayStopNumber(checkpoint.item)}`:`Restore removed Tote ${Math.max(0,Number(checkpoint.item.number)||1)}`});
    resetDetector();
    drawRoute();
    renderLive();
    saveActiveRoute(true,true,kind==='stop'?'active-stop-deleted':'active-tote-deleted');
    vibrate([70,45,70]);
    toast(kind==='stop'?'Stop removed · numbering repaired':'Tote removed · numbering repaired');
  }
  function updateMultiStopPicker(){pendingMultiLocations=Math.max(2,Math.min(20,pendingMultiLocations));$('#multiLocationCount').textContent=pendingMultiLocations;$('#multiMinus').disabled=pendingMultiLocations<=2;$('#multiPlus').disabled=pendingMultiLocations>=20;$('#confirmMultiStop').textContent=`${preparedStopMode()?'Select':'Save'} ${pendingMultiLocations} locations`;}
  function openMultiStop(){if(!route||route.pausedAt)return;pendingMultiLocations=2;updateMultiStopPicker();$('#multiStopModal').classList.add('open');$('#multiStopModal').setAttribute('aria-hidden','false');setTimeout(()=>$('#confirmMultiStop').focus(),0);}
  function closeMultiStop(restoreFocus=true){$('#multiStopModal').classList.remove('open');$('#multiStopModal').setAttribute('aria-hidden','true');if(restoreFocus)setTimeout(()=>($('#driveView').classList.contains('active')?$('#driveMultiStopBtn'):$('#multiStopBtn')).focus(),0);}
  function saveMultiStop(){const locations=pendingMultiLocations;if(preparedStopMode()){if(selectPreparedStop({locationCount:locations}))closeMultiStop(false);return;}closeMultiStop(false);logStop('manual',null,locations);}
  const cloneRoute=saved=>normalizeRouteData(JSON.parse(JSON.stringify(saved)));
  function updateRouteToolsSummary(){if(!route)return;$('#routeToolsSummary').textContent=`${route.stops.length} completed · Amazon next stop ${route.amazon.nextStopNumber}${routeRescuePhases(route).length?` · Rescue ${routeRescuePhases(route).length}`:''}`;}
  function openRouteTools(){if(!route){toast('Start a route first');return;}route=normalizeRouteData(route);$('#toolsNextStop').value=String(route.amazon.nextStopNumber);$('#toolsCurrentTote').value=String(route.currentToteNumber);$('#missedStopNumber').value=String(Math.max(1,route.amazon.nextStopNumber-1));updateRouteToolsSummary();renderRouteToolsLocationCorrection();$('#routeToolsModal').classList.add('open');$('#routeToolsModal').setAttribute('aria-hidden','false');document.body.classList.add('modal-scroll-locked');setTimeout(()=>$('#closeRouteTools').focus(),0);}
  function closeRouteTools(){const modal=$('#routeToolsModal');modal.classList.remove('open');modal.setAttribute('aria-hidden','true');pendingLocationCorrectionStopId=null;document.body.classList.remove('modal-scroll-locked');}
  function addCorrection(type,details={}){if(!route)return;(route.corrections??=[]).push({id:eventId('correction'),type,timestamp:Date.now(),...details});touchRoute(route);}
  function saveRouteSequence(){if(!route||!ensureRouteWriter())return;const next=Math.max(1,Math.min(9999,Math.round(Number($('#toolsNextStop').value)||1))),tote=Math.max(0,Math.min(999,Math.round(Number($('#toolsCurrentTote').value)||0))),beforeNext=route.amazon.nextStopNumber,beforeTote=route.currentToteNumber;route.amazon.nextStopNumber=next;route.currentToteNumber=tote;if(next!==beforeNext)delete route.autoServiceSession;addCorrection('sequence',{beforeNextStop:beforeNext,nextStopNumber:next,beforeTote,currentToteNumber:tote});$('#toolsNextStop').value=String(next);$('#toolsCurrentTote').value=String(tote);updateRouteToolsSummary();renderLive();saveActiveRoute(true,true,'route-sequence-edited');vibrate([55,30,55]);toast(`Next stop ${next} · Tote ${tote||'not set'}`);}
  function addMissedStop(){
    if(!route||!ensureRouteWriter())return;route=normalizeRouteData(route);
    const amazonStopNumber=Math.max(1,Math.min(9999,Math.round(Number($('#missedStopNumber').value)||route.amazon.nextStopNumber))),minutes=Math.max(0,Math.min(240,Number($('#missedStopMinutes').value)||0)),locations=Math.max(1,Math.min(20,Math.round(Number($('#missedStopLocations').value)||1))),now=Date.now(),timestamp=Math.max(route.startedAt+1000,Math.min(now-1000,now-minutes*60000)),nearest=nearestTrackIndex(route,timestamp),fallback=route.lastPosition&&Math.abs((route.lastPosition.timestamp||now)-timestamp)<=180000?route.lastPosition:null,pos=nearest.point||fallback,phase=route.phases.slice().reverse().find(item=>timestamp>=item.startedAt)||route.phases[0],priorNext=route.amazon.nextStopNumber,targetOccupied=route.stops.some(stop=>displayStopNumber(stop)===amazonStopNumber);let shifted=false;
    if(targetOccupied)route.stops.forEach(stop=>{if(displayStopNumber(stop)>=amazonStopNumber){stop.amazonStopNumber=displayStopNumber(stop)+1;shifted=true;}});
    const stop={id:eventId('stop'),number:route.stops.length+1,amazonStopNumber,phaseId:phase.id,timestamp,segmentMs:1000,activeElapsed:activeElapsedAt(route,timestamp),source:'correction',corrected:true,estimatedLocation:!!pos,locationSource:pos?'estimated':'unavailable',locationCount:locations,trackIndex:nearest.index,lat:pos?.lat??null,lng:pos?.lng??null,accuracy:pos?.accuracy??null};route.stops.push(stop);delete route.autoServiceSession;if(phase?.type==='rescue'&&!phase.firstStopId)phase.firstStopId=stop.id;route.amazon.nextStopNumber=Math.max(priorNext+(shifted?1:0),amazonStopNumber>=priorNext?amazonStopNumber+1:priorNext,...route.stops.map(item=>displayStopNumber(item)+1));(route.corrections??=[]).push({id:eventId('correction'),type:'missed-stop',timestamp:now,insertedStopId:stop.id,amazonStopNumber,minutesAgo:minutes});resequenceRoute(route);touchRoute(route);$('#toolsNextStop').value=String(route.amazon.nextStopNumber);$('#missedStopNumber').value=String(Math.max(1,route.amazon.nextStopNumber-1));updateRouteToolsSummary();drawRoute();renderLive();saveActiveRoute(true,true,'missed-stop-added');vibrate([70,35,70]);toast(`Corrected stop ${amazonStopNumber} added`);
  }
  function closeRescueModal(restoreFocus=true){pendingRescueRouteId=null;const modal=$('#rescueModal'),focus=rescueReturnFocus;modal.classList.remove('open');modal.setAttribute('aria-hidden','true');rescueReturnFocus=null;if(restoreFocus&&focus?.isConnected&&focus.getClientRects().length)setTimeout(()=>focus.focus(),0);}
  function openRescueModal(savedId=null,returnFocus=null){const saved=savedId?routes().find(item=>String(item.id)===String(savedId)):route;if(!saved){toast('Route not found');return;}if(savedId&&route){toast('Finish the active route before reopening another');return;}const modal=$('#rescueModal');if(!modal.classList.contains('open'))rescueReturnFocus=returnFocus||document.activeElement||document.querySelector('.nav-item.active');pendingRescueRouteId=savedId?String(savedId):'active';const number=routeRescuePhases(saved).length+1,packages=routePackageStats(saved);$('#rescueTitle').textContent=`Start Rescue ${number}?`;$('#rescueSummary').textContent=`Keep ${saved.stops.length} completed stops${packages.total!=null?` and ${packageTotalLabel(packages)} entered packages`:''}; Amazon numbering continues at stop ${normalizeRouteData(saved).amazon.nextStopNumber}.`;$('#rescueStopsInput').value='25';if($('#rescuePackagesInput'))$('#rescuePackagesInput').value='';closeRouteTools();closeFinishConfirmation(false);modal.classList.add('open');modal.setAttribute('aria-hidden','false');syncModalIsolation();$('#rescueStopsInput').focus({preventScroll:true});}
  function beginRescue(forceWriter=false){if(!pendingRescueRouteId)return;const reopening=pendingRescueRouteId!=='active',savedId=pendingRescueRouteId;let working=reopening?routes().find(item=>String(item.id)===savedId):route;if(!working)return;if(reopening&&!claimRouteWriter(working.id,forceWriter)){openWriterConflict(()=>beginRescue(true),working.id);return;}if(!reopening&&!ensureRouteWriter())return;working=reopening?cloneRoute(working):normalizeRouteData(working);delete working.autoServiceSession;const now=Date.now(),oldEnd=working.endedAt||now,previousPackages=routePackageStats(working);if(reopening){working.endedAt=null;working.reopenedForRescue=true;if(now>oldEnd+1000)(working.pauses??=[]).push({startedAt:oldEnd,endedAt:now,type:'between-phases'});}if(working.pausedAt){working.pauses.push({startedAt:working.pausedAt,endedAt:now});working.pausedAt=null;}const openPhase=working.phases.find(phase=>!phase.endedAt);if(openPhase){openPhase.endedAt=now;openPhase.endStopIndex=working.stops.length;}const rescueNumber=routeRescuePhases(working).length+1,added=Math.max(0,Math.min(999,Math.round(Number($('#rescueStopsInput').value)||0))),addedPackages=optionalInteger($('#rescuePackagesInput')?.value,9999),phase={id:eventId('phase-rescue'),type:'rescue',label:`Rescue ${rescueNumber}`,startedAt:now,endedAt:null,startStopIndex:working.stops.length,endStopIndex:null,plannedStopsAdded:added,packagesAdded:addedPackages,firstStopId:null};working.phases.push(phase);if(addedPackages!=null)working.totalPackages=(previousPackages.total??0)+addedPackages;else working.totalPackages=previousPackages.total;working.packageCountComplete=addedPackages!=null&&previousPackages.total!=null&&previousPackages.complete;working.plannedStops=Math.max(working.stops.length,Number(working.plannedStops)||0)+added;working.breakTrackOnNextPoint=true;const ghostSettings=working.ghostSettings||readGhostSetup(),nextGhost=selectGhostSnapshot(working.plannedStops,working.id,{...ghostSettings,paceGoal:working.paceGoal,areaId:routePrimaryDeliveryArea(working)?.id||null,familyId:working.routeFamily?.id});working.ghostRun=ghostSettings.enabled===false?null:(nextGhost||working.ghostRun);captureForecastSnapshot(working,`rescue-${rescueNumber}-start`,now,true);touchRoute(working,true);route=working;runMoment('reconcile');pendingRescueRouteId=null;closeRescueModal(false);closeReport();closeRouteDetail();startRouteSession(true,reopening);toast(`Rescue ${rescueNumber} started · +${added} planned stops${addedPackages!=null?` · +${addedPackages} packages`:''}`);}
  const routeDayKey=saved=>{const date=new Date(saved.startedAt);return`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;};
  function openMergeModal(id,returnFocus=null){const saved=routes().find(item=>String(item.id)===String(id));if(!saved)return;const candidates=routes().filter(item=>String(item.id)!==String(id)&&routeDayKey(item)===routeDayKey(saved));if(!candidates.length){toast('No other saved route from this day');return;}const modal=$('#mergeModal');if(!modal.classList.contains('open'))mergeReturnFocus=returnFocus||document.activeElement;pendingMergeId=String(id);$('#mergeCandidate').innerHTML=candidates.sort((a,b)=>a.startedAt-b.startedAt).map(item=>`<option value="${escapeHtml(item.id)}">${timeLabel(item.startedAt)} · ${item.stops.length} stops${routeRescuePhases(item).length?' · rescue':''}</option>`).join('');$('#mergeSummary').textContent=`Combine the ${saved.stops.length}-stop route with another saved route from ${dateLabel(saved.startedAt)}. The later one becomes a rescue phase.`;modal.classList.add('open');modal.setAttribute('aria-hidden','false');setTimeout(()=>$('#mergeCandidate').focus(),0);}
  function closeMergeModal(restoreFocus=true){pendingMergeId=null;const modal=$('#mergeModal'),focus=mergeReturnFocus;modal.classList.remove('open');modal.setAttribute('aria-hidden','true');mergeReturnFocus=null;if(restoreFocus&&focus?.isConnected&&focus.getClientRects().length)setTimeout(()=>focus.focus(),0);}
  function buildMergedRoutesPlan(){
    if(!pendingMergeId)return;
    const otherId=String($('#mergeCandidate').value),all=routes(),first=all.find(item=>String(item.id)===pendingMergeId),second=all.find(item=>String(item.id)===otherId);
    if(!first||!second)return;
    const [earlier,later]=[first,second].sort((a,b)=>a.startedAt-b.startedAt),earlierEnd=Number(earlier.endedAt)||Number(earlier.startedAt)||0;
    if(Number(later.startedAt)<earlierEnd){toast('These routes overlap in time and cannot be combined');return;}
    const merged=cloneRoute(earlier),addition=cloneRoute(later),trackOffset=merged.track.length,rescueOffset=routeRescuePhases(merged).length,phaseMap=new Map();
    addition.phases.forEach((oldPhase,index)=>{const phaseId=eventId('phase-rescue'),phase={...oldPhase,id:phaseId,type:'rescue',label:`Rescue ${rescueOffset+index+1}`,startStopIndex:merged.stops.length+(oldPhase.startStopIndex||0),endStopIndex:oldPhase.endStopIndex==null?null:merged.stops.length+oldPhase.endStopIndex};phaseMap.set(oldPhase.id,phaseId);merged.phases.push(phase);});
    const fallbackPhase=merged.phases.at(-1).id,amazonBase=Math.max(0,...merged.stops.map(stop=>displayStopNumber(stop))),toteBase=Math.max(0,...merged.totes.map(tote=>Number(tote.number)||0));
    addition.stops.sort((a,b)=>a.timestamp-b.timestamp).forEach((stop,index)=>merged.stops.push({...stop,id:stop.id||eventId('stop'),amazonStopNumber:amazonBase+index+1,phaseId:phaseMap.get(stop.phaseId)||fallbackPhase,trackIndex:Math.max(0,Number(stop.trackIndex)||0)+trackOffset}));
    addition.totes.sort((a,b)=>a.timestamp-b.timestamp).forEach((tote,index)=>merged.totes.push({...tote,id:tote.id||eventId('tote'),number:toteBase+index+1,phaseId:phaseMap.get(tote.phaseId)||fallbackPhase}));
    if(addition.track.length){const firstPoint=trackPoint(addition.track[0]);(merged.trackBreakTimes??=[]).push(firstPoint.timestamp||addition.startedAt);merged.track=merged.track.concat(addition.track);}
    (merged.trackBreakTimes??=[]).push(...(addition.trackBreakTimes||[]));
    merged.connectionSamples=[...(merged.connectionSamples||[]),...(addition.connectionSamples||[])].sort((a,b)=>Number(a.timestamp)-Number(b.timestamp)).slice(-500);
    if(addition.startedAt>(earlier.endedAt||earlier.startedAt))(merged.pauses??=[]).push({startedAt:earlier.endedAt||earlier.startedAt,endedAt:addition.startedAt,type:'between-phases'});
    merged.sweeps=window.RouteHeatDrive1020.normalizeSweeps([...(merged.sweeps||[]),...(addition.sweeps||[]).map(item=>({...item,sourceRouteId:item.sourceRouteId||addition.id,afterCompletedStop:(Number(item.afterCompletedStop)||0)+earlier.stops.length}))]);merged.packagePlanUnknownAfterSweep=!!(merged.packagePlanUnknownAfterSweep||addition.packagePlanUnknownAfterSweep);merged.pauses.push(...(addition.pauses||[]));merged.corrections.push(...(addition.corrections||[]),{id:eventId('correction'),type:'merge-rescue-route',timestamp:Date.now(),mergedRouteId:addition.id});merged.milestones=[...new Set([...(merged.milestones||[]),...(addition.milestones||[])])];merged.plannedStops=Math.max(merged.stops.length,(Number(earlier.plannedStops)||earlier.stops.length)+(Number(later.plannedStops)||later.stops.length));const earlierPackages=routePackageStats(earlier),laterPackages=routePackageStats(later),bothPackagesKnown=earlierPackages.total!=null&&laterPackages.total!=null;merged.totalPackages=bothPackagesKnown?earlierPackages.total+laterPackages.total:earlierPackages.total??laterPackages.total??null;merged.packageCountComplete=bothPackagesKnown&&earlierPackages.complete&&laterPackages.complete;merged.endedAt=Math.max(earlier.endedAt||earlier.startedAt,later.endedAt||later.startedAt);merged.amazon.nextStopNumber=Math.max(...merged.stops.map(stop=>displayStopNumber(stop)+1),1);merged.currentToteNumber=Math.max(0,...merged.totes.map(tote=>Number(tote.number)||0));
    compactTrack(merged);resequenceRoute(merged);merged.revision=Math.max(Number(earlier.revision)||0,Number(later.revision)||0);touchRoute(merged,true);
    const remaining=all.filter(item=>String(item.id)!==String(earlier.id)&&String(item.id)!==String(later.id));
    const history=[merged,...remaining].sort((a,b)=>b.startedAt-a.startedAt);
    return {merged,later,overrides:{[STORE]:JSON.stringify(history),...mergedRouteDeletionOverrides(later)}};
  }
  async function mergeSavedRoutes(){
    if(!pendingMergeId||historyMutationInProgress)return;
    const button=$('#confirmMerge');if(button)button.disabled=true;
    try{
      const plan=await applyHistoryMutation(buildMergedRoutesPlan,'merge-saved-routes');if(!plan)return;
      window.dispatchEvent(new CustomEvent('routeheat:route-deleted',{detail:{route:plan.later,alreadyQueued:true}}));
      window.dispatchEvent(new CustomEvent('routeheat:route-saved',{detail:{route:plan.merged}}));
      closeMergeModal(false);closeRouteDetail();renderHistory();if($('#heatView').classList.contains('active'))renderHeatMap();toast(`Routes combined · ${plan.merged.stops.length} total stops`);
    }catch(error){toast(error?.message||'Routes could not be combined. Both original routes were kept.');}
    finally{if(button)button.disabled=false;}
  }
  function firstPhaseStop(saved,phase){if(!saved||!phase)return null;const byId=phase.firstStopId?(saved.stops||[]).find(stop=>String(stop.id)===String(phase.firstStopId)):null;if(byId)return byId;const assigned=(saved.stops||[]).filter(stop=>stop.phaseId===phase.id).sort((a,b)=>Number(a.timestamp)-Number(b.timestamp))[0];return assigned||(saved.stops||[])[Math.max(0,Number(phase.startStopIndex)||0)]||null;}
  function rescueMarkerPoint(saved,phase){const stop=firstPhaseStop(saved,phase);if(stop){const direct=normalizedMapPoint(stop),nearest=direct?null:nearestTrackIndex(saved,stop.timestamp,180000).point;return{point:direct||nearest,stop};}const legacy=normalizedMapPoint(phase),nearest=legacy?null:nearestTrackIndex(saved,phase.startedAt,180000).point;return{point:legacy||nearest,stop:null};}
  function drawRoute(){
    if(!liveMapVisible()){liveMapDirty=true;return;}if(!routeLayer||!route)return;liveMapDirty=false;routeLayer.clearLayers();liveTraceLine=null;const palette=mapPalette(),slots=trackPointSlots(route),trackLength=slots.length,prepared={points:slots,breaks:new Set(trackBreakIndices(route))};let start=0;
    if(trackLength){route.stops.forEach(s=>{const end=Math.min(trackLength-1,s.trackIndex??start);drawTrackSlice(route,routeLayer,start,end,{color:paceColor(pace(s.segmentMs)),weight:5,opacity:.92,lineJoin:'round'},prepared);start=end;});const traceStyle={color:palette.tail,weight:5,opacity:.78,lineJoin:'round',dashArray:'8 7'},breaks=[...prepared.breaks].filter(i=>i>start),tailStart=breaks.length?breaks.at(-1):start;liveTraceLine=drawTrackSlice(route,routeLayer,start,trackLength-1,traceStyle,prepared);if(trackLength-tailStart===1&&slots[tailStart])liveTraceLine=L.polyline([[slots[tailStart].lat,slots[tailStart].lng]],traceStyle).addTo(routeLayer);}
    route.stops.forEach(s=>{const point=normalizedMapPoint(s);if(!point)return;const locations=stopLocations(s),multi=locations>1;L.circleMarker([point.lat,point.lng],{radius:multi?9:7,color:s.corrected?palette.rescue:multi?palette.multi:palette.stopEdge,weight:multi||s.corrected?5:3,dashArray:s.corrected?'2 3':multi?'3 2':null,fillColor:paceColor(pace(s.segmentMs)),fillOpacity:1}).bindTooltip(`Amazon stop ${displayStopNumber(s)}${s.corrected?' · corrected':''}${multi?` · ${locations} locations`:''}`).addTo(routeLayer);});
    (route.totes||[]).forEach(t=>{const point=normalizedMapPoint(t);if(!point)return;const icon=L.divIcon({className:'',html:`<div class="tote-marker"><span>T${t.number}</span></div>`,iconSize:[30,30]});L.marker([point.lat,point.lng],{icon,zIndexOffset:500}).bindTooltip(`New Tote ${t.number} · after stop ${t.afterStop}`).addTo(routeLayer);});
    routeRescuePhases(route).forEach((phase,index)=>{const anchor=rescueMarkerPoint(route,phase);if(!anchor.stop||!anchor.point)return;const icon=L.divIcon({className:'',html:`<div class="rescue-map-marker"><span>R${index+1}</span></div>`,iconSize:[38,38],iconAnchor:[19,19]});L.marker([anchor.point.lat,anchor.point.lng],{icon,zIndexOffset:700}).bindTooltip(`${escapeHtml(phase.label)} started · ${timeLabel(phase.startedAt)}`).addTo(routeLayer);});
  }
  let nextPanelRefresh=0;
  function tickRouteClocks(){
    if(!route||document.visibilityState==='hidden')return;
    const drive=$('#driveView').classList.contains('active'),live=liveMapVisible();
    if(drive&&route.driveExperience==='basic'&&paintBasicExperience())return;
    if(!drive&&!live)return;
    if(performance.now()>=nextPanelRefresh){renderLive();return;}
    const activeElapsed=activeMs(route),elapsed=formatDuration(activeElapsed),clock=$(drive?'#driveTime':'#routeTime');
    const label=drive?elapsed.slice(0,5):elapsed+' active time';
    if(clock.textContent!==label)clock.textContent=label;
    if(drive){paintPaceInstrument(activeElapsed);renderStopClock();}
    renderLongStopReasonPrompt();
  }
  function renderLive(){
    if(paintBasicExperience())return;
    renderFieldAction();
    if(document.visibilityState==='hidden')return;
    if(!document.querySelector('#liveView.active,#driveView.active'))return;
    nextPanelRefresh=performance.now()+10000;
    if(liveMapVisible()&&liveMapDirty)drawRoute();
    if(window.RouteHeatDelays)renderLongStopReasonPrompt();
    const count=route?.stops.length||0, locations=liveMapVisible()?routeLocations(route):0, packages=liveMapVisible()?routePackageStats(route):null, elapsed=route?activeMs(route):0, last=route?.stops.at(-1), eta=route?etaEstimate(route):null, coach=smartCoachInsight(route,eta);
    if(liveMapVisible()){
    $('#stopCount').textContent=count; $('#routeTime').textContent=`${formatDuration(elapsed)} active time`; $('#overallPace').textContent=route&&count?pace(elapsed/count).toFixed(1):'—';
    $('#segmentPace').textContent=last?pace(last.segmentMs).toFixed(1):'—'; $('#segmentTime').textContent=last?`${formatDuration(last.segmentMs).slice(3)} segment`:'Complete a stop';
    renderToteControls(false);if(route)$('#stopButtonHint').textContent=`Amazon stop ${route.amazon.nextStopNumber} • tap once when parked`;
    const strip=$('#goalStrip');strip.classList.remove('ahead','behind');if(route){const actual=count&&elapsed?pace(elapsed/count):0,delta=actual-route.paceGoal,packageCopy=packages.total!=null?` · ${packageTotalLabel(packages)} planned packages`:'';$('#goalStatus').textContent=count?`${Math.abs(delta).toFixed(1)}/hr ${delta>=0?'ahead':'behind'} · goal ${route.paceGoal}/hr${packageCopy}`:`Goal ${route.paceGoal}/hr${route.plannedStops>0?' · '+route.plannedStops+' stops':''}${packageCopy}`;strip.classList.add(delta>=0?'ahead':'behind');$('#finishProjection').textContent=eta?.label||'—';}else{$('#goalStatus').textContent='Set a goal before starting';$('#finishProjection').textContent='—';}
    const etaConfidence=$('#etaConfidence');if(etaConfidence){etaConfidence.className=`eta-confidence ${route?eta?.confidence||'low':'waiting'}`;etaConfidence.textContent=route?`${eta.confidence} confidence · ${eta.historyCount} comparable route${eta.historyCount===1?'':'s'}`:'ETA confidence builds after route start';}const coachElement=$('#smartCoach');if(coachElement){coachElement.hidden=!route;coachElement.className=`smart-coach coach-insight ${coach.tone}`;if($('#smartCoachTitle'))$('#smartCoachTitle').textContent=coach.title;if($('#smartCoachMessage'))$('#smartCoachMessage').textContent=coach.text;}const familyElement=$('#routeFamilyLive');if(familyElement){const family=route?.routeFamily||route?.familyHint,level=confidenceLabel(family?.confidence);familyElement.className=`route-family-badge family-confidence ${level}${route?.routeFamily?'':' is-predicted'}`;familyElement.textContent=family?`${route?.routeFamily?familyDisplayName(family):'Likely similar route pattern'} · ${level}`:'Pattern learns after GPS stops';}
    }
    renderLiveDeliveryArea();if($('#driveView').classList.contains('active'))renderDrive(eta,coach);renderToteAssistant();renderAutoSuggestion();renderUniversalUndo();
    shiftGlance?.render(route,eta);
    if(liveMapVisible())renderRecentActivity();
  }
  function renderStopClock(){
    const value=window.RouteHeatDrive1020.stopClock(route),panel=$('#driveStopClock');if(!panel)return;
    const seconds=Math.floor(value.ms/1000),text=!value.showTime?'—:—':String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
    if($('#driveStopClockTime').textContent!==text)$('#driveStopClockTime').textContent=text;
    if($('#driveStopClockNote').textContent!==value.detail)$('#driveStopClockNote').textContent=value.detail;
    if(panel.dataset.state!==value.state)panel.dataset.state=value.state;
    window.RouteHeatStopTimes?.checkMotion(route);
  }
  window.RouteHeatStopTimes?.bind(document.getElementById('driveStopClock'),()=>route);
  let pendingSweepRouteId=null;
  function updateSweepPreview(){const completed=route?.stops.length||0,remaining=Math.max(0,(route?.plannedStops||0)-completed),value=Number($('#sweepStops').value);$('#sweepStops').max=remaining;$('#sweepPreview').textContent=completed+' stops completed · '+remaining+' remaining now. After handoff: '+Math.max(0,remaining-(Number.isFinite(value)?Math.max(0,value):0))+' remaining. Unknown transferred packages will make the remaining package plan unknown.';}
  function closeSweep(){pendingSweepRouteId=null;$('#sweepModal').classList.remove('open');$('#sweepModal').setAttribute('aria-hidden','true');$('#driveToolsBtn')?.focus();}
  function openSweep(){if(!route||routeFinishing||!ensureRouteWriter())return;if(route.plannedStops<=route.stops.length){toast('There are no planned stops remaining to hand off');return;}pendingSweepRouteId=String(route.id);closeRouteTools();$('#sweepStops').value='';$('#sweepPackages').value='';$('#sweepError').textContent='';updateSweepPreview();$('#sweepModal').classList.add('open');$('#sweepModal').setAttribute('aria-hidden','false');syncModalIsolation();$('#sweepStops').focus({preventScroll:true});}
  function confirmSweep(){if(!route||routeFinishing||String(route.id)!==pendingSweepRouteId||!ensureRouteWriter())return;try{const session=route.delaySession;if(session?.lastAt&&Date.now()-session.lastAt<12000&&session.lastSpeed>=1.9)throw new Error('Wait until you are parked to record a handoff.');const event=window.RouteHeatDrive1020.applySweep(route,{stops:$('#sweepStops').value,packages:$('#sweepPackages').value},Date.now(),eventId('sweep'));if(!event)return;touchRoute(route,true);saveActiveRoute(true,true,'route-swept');closeSweep();renderLive();toast(event.stops+' stops handed off · your delivered count is unchanged');}catch(error){$('#sweepError').textContent=error.message;}}
  $('#toolsGotSwept').addEventListener('click',openSweep);$('#sweepStops').addEventListener('input',updateSweepPreview);$('#cancelSweep').addEventListener('click',closeSweep);$('#confirmSweep').addEventListener('click',confirmSweep);$('#sweepModal').addEventListener('click',event=>{if(event.target.id==='sweepModal')closeSweep();});document.addEventListener('keydown',event=>{if(event.key==='Escape'&&$('#sweepModal').classList.contains('open'))closeSweep();});
  function driveWorkloadReadout(active,count,locations,planned,remaining,packages,delivered,ribbonHost=null){
    const text=(id,value)=>{const el=document.getElementById(id);if(el&&el.textContent!==value)el.textContent=value;};
    const suffix=(done,total)=>done>total?`${done-total} over plan`:`${total-done} left`;
    const scan=active?route.amazon?.summary:null,scannedLocations=optionalInteger(scan?.totalLocations);
    // The screenshot describes the original assignment. A rescue, sweep, changed
    // stop plan or mid-route scan is not an updated full-day location denominator.
    const locPlan=scannedLocations!=null&&optionalInteger(scan?.stops)===planned
      &&!Number(scan?.stopsSuccessful)&&!routeRescuePhases(route).length&&!route?.sweeps?.length?scannedLocations:null;
    const known=Number(delivered?.countedStops)||0,missing=Math.max(0,count-known);
    const pkgDone=known?delivered.delivered:count===0?0:null,packagePlan=packages.total;
    if(ribbonHost){
      window.RouteHeatPaceRibbon.workload(ribbonHost,driveAppearance,{active,count,locations,planned,locPlan,pkgDone,packagePlan,missing,partialPlan:packages.partial});
      return;
    }
    const packageValue=pkgDone==null?'—':String(pkgDone)+(missing?'+':'');
    const maxLeft=missing&&packages.complete&&packagePlan!=null&&packagePlan>(pkgDone??0)?packagePlan-(pkgDone??0):null;
    const packageNote=packagePlan!=null&&packages.complete&&!missing&&pkgDone!=null?suffix(pkgDone,packagePlan)
      :maxLeft!=null?`≤ ${maxLeft} left`:missing?'Left unknown':packages.partial?'Partial plan':'No package plan';
    const write=(stem,val,note)=>{text('steady'+stem+'Count',active?val:'—');text('steady'+stem+'Left',active?note:'No route');};
    write('Stops',`${count} / ${planned}`,suffix(count,planned));
    write('Locations',locPlan!=null?`${locations} / ${locPlan}`:String(locations),locPlan!=null?suffix(locations,locPlan):'Delivered');
    write('Packages',packagePlan!=null?`${packageValue} / ${packageTotalLabel(packages)}`:packageValue,packageNote);
    if(!active)return 'No active route';
    const coverage=missing?`, ${missing} stop${missing===1?'':'s'} without package counts; ${maxLeft==null?'packages left unknown':'at most '+maxLeft+' packages left'}`:'';
    return `${count} of ${planned} stops, ${remaining} stops left. ${locations}${locPlan!=null?' of '+locPlan:''} locations delivered. ${pkgDone==null?'No packages counted yet':pkgDone+' packages counted'}${packagePlan==null?', package plan unknown':' of '+(packages.partial?'at least ':'')+packagePlan+' planned'}${coverage}${!missing&&pkgDone!=null&&packages.complete&&packagePlan!=null?', '+suffix(pkgDone,packagePlan):''}.`;
  }
  // The instrument runs on the existing foreground clock. Only changed text
  // or style values are written. No GPS/history scans, backups, or layout reads.
  let paceInstrumentParts=null;
  function paintPaceInstrument(elapsed,packageStats){
    const d=paceInstrumentParts||(paceInstrumentParts={
      view:$('#driveView'),face:$('#driveStopBtn'),number:$('#drivePace'),label:$('#drivePaceState'),
      delta:$('#driveProDelta'),goalText:$('#driveGoal'),description:$('#drivePaceDescription'),ribbonHost:$('#driveProgress'),
      numerals:[...document.querySelectorAll('.drive-heritage-gauge .instrument-numerals text')]
    });
    if(document.hidden||!d.view.classList.contains('active'))return;
    const count=route?.stops?.length||0,goal=Number(route?.paceGoal)||20;
    const actual=count&&elapsed>0?count*3600000/elapsed:0;
    const valid=Number.isFinite(actual)&&actual>0,display=valid?actual.toFixed(1):'—';
    const ratio=valid?actual/Math.max(1,goal):0;
    const state=!route||count<2||!valid?'neutral':ratio>=1.03?'fast':ratio>=.93?'steady':'slow';
    if(driveAppearance.progress==='ribbon'&&!d.ribbonHost.hidden){
      window.RouteHeatPaceRibbon?.reading(d.ribbonHost,driveAppearance,{active:!!route,paused:!!route?.pausedAt,stops:route?.stops,phaseId:route?.phases?.at(-1)?.id,goal:Number(route?.paceGoal)});
    }
    const text=(el,s)=>{if(el&&el.textContent!==s)el.textContent=s;};
    const prop=(style,key,s)=>{if(style.getPropertyValue(key)!==s)style.setProperty(key,s);};
    const ds=d.view.dataset,fs=d.face.style,modern=Math.min(1,ratio/1.5);
    // Traditional faces retain their printed 0..75 scale at ordinary goals.
    // Higher goals extend that scale in 25-stop/h steps, rather than burying
    // the goal marker past the end of the dial.
    const scale=Math.max(75,Math.ceil(goal*1.5/25)*25);
    const heritage=valid?Math.min(1,actual/scale):0;
    if(d.face.dataset.hasPace!==String(valid))d.face.dataset.hasPace=String(valid);
    if(ds.paceState!==state)ds.paceState=state;
    const palette=mapPalette(),edge=state==='fast'?palette.fast:state==='steady'?palette.steady:state==='slow'?palette.slow:palette.accent2;
    prop(d.view.style,'--drive-edge-color',edge);
    text(d.number,display);
    text(d.label,!route?'READY':route.pausedAt?'PAUSED':count<2?'LEARNING':state==='fast'?'ABOVE GOAL':state==='steady'?'ON PACE':'BELOW GOAL');
    const difference=actual-goal;
    if(packageStats)d.packageSuffix=packageStats.total!=null?' · '+packageTotalLabel(packageStats)+' pkg':'';
    text(d.goalText,!route?'Set a route goal to begin':(valid?Math.abs(difference).toFixed(1)+'/hr '+(difference>=0?'ahead of ':'behind ')+goal+'/hr goal':'Goal '+goal+'/hr · '+(route.plannedStops||0)+' stops')+(d.packageSuffix||''));
    if(d.goalText.classList.contains('ahead')!==(valid&&difference>=0))d.goalText.classList.toggle('ahead',valid&&difference>=0);
    if(d.goalText.classList.contains('behind')!==(valid&&difference<0))d.goalText.classList.toggle('behind',valid&&difference<0);
    text(d.delta,!route?'SET GOAL':valid?(difference>=0?'+':'')+difference.toFixed(1)+'/HR':'GOAL '+goal+'/HR');
    prop(fs,'--pace-arc',(modern*75).toFixed(3)+' 100');
    prop(fs,'--pace-progress',(modern*270).toFixed(2)+'deg');
    prop(fs,'--instrument-angle',(-120+heritage*240).toFixed(2)+'deg');
    prop(fs,'--heritage-arc',(heritage*200/3).toFixed(3)+' 100');
    prop(fs,'--pace-goal-angle',(-120+goal/scale*240).toFixed(2)+'deg');
    if(d.scale!==scale){d.numerals.forEach((el,i)=>text(el,String(i*scale/5)));d.scale=scale;}
    text(d.description,!route?'Overall delivery stops per active hour. Start a route to see your pace.':
      (valid?display+' completed stops per active hour. ':'No pace yet. ')+'Diamond: goal '+goal+' stops per hour. Paused time is excluded.');
  }
  function paintDriveProgress(snapshot){
    const {active,count,locations,planned,remaining,packages,delivered,rawProgress,barProgress}=snapshot,progress=$('#driveProgress');
    if(driveAppearance.progress==='ribbon'&&window.RouteHeatPaceRibbon){
      if(!progress.hidden){driveWorkloadReadout(active,count,locations,planned,remaining,packages,delivered,progress);}
    }else{
      if(!planned){
        progress.removeAttribute('aria-valuenow');progress.removeAttribute('aria-valuemax');
        progress.setAttribute('aria-valuetext',active?count+' stops, no target':'No route started');
        $('#driveProgressFill').style.width='0%';$('#driveProgressPercent').textContent='—';
        $('#driveProgressCount').textContent=count+' stops';$('#driveProgressLeft').textContent=active?'No target':'Set your stop goal to begin';
        progress.classList.remove('complete');
        if(active)driveWorkloadReadout(active,count,locations,planned,remaining,packages,delivered);
        return;
      }
      progress.setAttribute('aria-valuemax',String(planned||100));progress.setAttribute('aria-valuenow',String(active?Math.min(count,planned):0));progress.setAttribute('aria-valuetext',driveWorkloadReadout(active,count,locations,planned,remaining,packages,delivered));$('#driveProgressFill').style.width=`${barProgress}%`;$('#driveProgressPercent').textContent=active?`${Math.min(count>=planned?100:99,Math.round(rawProgress))}%`:'0%';$('#driveProgressCount').textContent=active?`${count} of ${planned} stops · ${locations} location${locations===1?'':'s'}${delivered?.countedStops?` · ${delivered.delivered}${delivered.complete?'':'+'}${packages.total!=null?`/${packageTotalLabel(packages)}`:''} pkg`:packages.total!=null?` · ${packageTotalLabel(packages)} planned pkg`:''}`:'0 of 0 stops';$('#driveProgressLeft').textContent=!active?'Set your stop goal to begin':remaining?`${remaining} stop${remaining===1?'':'s'} left`:count>planned?`${count-planned} beyond today’s goal`:'Stop goal reached';progress.classList.toggle('complete',active&&remaining===0);
    }
  }
  // The parked overview reads the live route. The extra break is never a
  // recorded event; only Pause/Resume can change active time.
  const shiftGlance=window.RouteHeatDrive1020?.createGlance?.({
    route:()=>route,estimate:etaEstimate,formatRange:formatEtaRange,retry:retryDurableSave,
    status:()=>({
      device:durableStorageStatus.state,action:route&&fieldAction?.routeId===String(route.id)?fieldAction.state:null,
      verified:!!route&&!activeSaveTimer&&!!latestActiveRaw&&latestActiveRaw===durableActiveRaw,
      blocked:writerBlocked||readOnlyUntilReload,unresolved:pendingAutoSuggestion?.status==='pending'||!!route?.autoServiceSession?.requiresReview,
      gps:healthSnapshot()
    }),
    breakdown:saved=>{
      const at=Date.now(),ms=activeMs(saved,at),count=saved.stops.length;
      const rows=[['Delivered stops',count],['Active time',formatDuration(ms)],['Breaks',formatDuration(Math.max(0,at-saved.startedAt-ms))]];
      if(saved.driveExperience==='basic')return rows;
      const packages=window.RouteHeatPackages.summary(saved),plan=routePackageStats(saved);
      const handoff=window.RouteHeatDrive1020.sweepSummary(saved),rescue=new Set(routeRescuePhases(saved).map(p=>p.id));
      rows.push(['Stop target',saved.plannedStops>0?saved.plannedStops:'—'],
        ['Stops left',saved.plannedStops>0?Math.max(0,saved.plannedStops-count):'—'],
        ['Locations',routeLocations(saved)],['Multi-location stops',saved.stops.filter(s=>stopLocations(s)>1).length],
        ['Packages counted',packages.delivered==null?'—':packages.delivered+(packages.complete?'':' + unknown')],
        ['Planned packages',packageTotalLabel(plan)],['Packages left',packages.remaining??'Unknown'],
        ['Current tote',saved.currentToteNumber||'Not opened'],['Delays tagged',window.RouteHeatDelays?.summary(saved).taggedStops??'—'],
        ['Rescue stops',saved.stops.filter(s=>rescue.has(s.phaseId)).length],['Stops handed off',handoff.stops],
        ['Next Amazon stop',saved.amazon?.nextStopNumber??'—']);
      return rows;
    }
  });
  function renderDrive(sharedEta=null,sharedCoach=null){
    const active=!!route,count=route?.stops.length||0,locations=routeLocations(route),packages=routePackageStats(route),planned=active?Math.max(0,route.plannedStops):0,elapsed=active?activeMs(route):0,last=route?.stops.at(-1),actual=count&&elapsed?pace(elapsed/count):0,remaining=active?Math.max(0,planned-count):0,paused=!!route?.pausedAt,rawProgress=active&&planned?count/planned*100:0,barProgress=Math.min(100,rawProgress),eta=active?(sharedEta||etaEstimate(route)):null,coach=sharedCoach||smartCoachInsight(route,eta);
    $('#driveState').textContent=!active?'Ready to start':paused?'Route paused':routeRescuePhases(route).length?`${currentRoutePhase(route)?.label||'Rescue'} in progress`:'Route in progress';$('#driveStops').textContent=active?`${count} / ${locations}`:'0 / 0';$('#driveTime').textContent=formatDuration(elapsed).slice(0,5);$('#driveLast').textContent=last?`${pace(last.segmentMs).toFixed(1)}/hr`:'—';$('#driveFinish').textContent=active?(eta?.label||'—'):'—';const driveConfidence=$('#driveEtaConfidence');if(driveConfidence){driveConfidence.className=`eta-confidence ${active?eta?.confidence||'low':'waiting'}`;driveConfidence.textContent=active?`${eta.confidence} confidence`:'Starts after stop data';}const driveCoach=$('#driveCoach');if(driveCoach){driveCoach.hidden=!active;driveCoach.className=`drive-coach coach-insight ${coach.tone}`;const title=driveCoach.querySelector('b'),message=driveCoach.querySelector('p');if(title)title.textContent=coach.title;if(message)message.textContent=coach.text;}
    const delivered=window.RouteHeatPackages?.summary(route);
    lastDriveProgressSnapshot={routeId:route?.id??null,active,count,locations,planned,remaining,packages,delivered,rawProgress,barProgress};
    paintDriveProgress(lastDriveProgressSnapshot);
    const stopButton=$('#driveStopBtn'),stopDisabled=!active||paused,nextStop=active?route.amazon.nextStopNumber:1;$('#driveStartBtn').hidden=active;$('#driveToolsBtn').disabled=!active;stopButton.disabled=stopDisabled;stopButton.setAttribute('aria-label',!active?'Stop complete. Start a route first.':paused?'Stop complete unavailable while route is paused.':`Stop complete. Next is Amazon stop ${nextStop}. Current pace ${actual?actual.toFixed(1):'not yet available'} stops per hour.`);$('#driveMultiStopBtn').disabled=stopDisabled;$('#driveToteBtn').disabled=stopDisabled;$('#drivePauseBtn').disabled=!active;$('#driveFinishBtn').disabled=!active;$('#drivePauseBtn').textContent=paused?'▶ Resume':'Ⅱ Pause';$('#driveStopHint').textContent=!active?'Start your route first':paused?'Route paused':route?.autoServiceSession?`${armedMultiLocationCount()} locations armed · tap for manual save`:`Tap once · Amazon stop ${nextStop}`;renderToteControls(true);$('#driveView').dataset.routeState=!active?'idle':paused?'paused':'active';paintPaceInstrument(elapsed,packages);if($('#driveProRemaining'))$('#driveProRemaining').textContent=!active?'READY':!planned?'—':remaining?`${remaining} LEFT`:'GOAL MET';if($('#driveProFinish'))$('#driveProFinish').textContent=active?(eta?.label||'LEARNING'):'NO ETA';if(ghostExpanded||driveAppearance.cards.includes('ghost'))renderGhostRun();renderAutoMultiArm();renderDriveFacts();renderDriveExtraReadings(packages,eta,delivered);renderStopClock();
  }

  function openDeleteConfirmation(id){const saved=routes().find(r=>String(r.id)===String(id));if(!saved)return;pendingDeleteId=String(id);$('#deleteRouteSummary').textContent=`${dateLabel(saved.startedAt)} · ${saved.stops.length} stop${saved.stops.length===1?'':'s'}`;$('#deleteModal').classList.add('open');$('#deleteModal').setAttribute('aria-hidden','false');setTimeout(()=>$('#cancelDelete').focus(),0);}
  function closeDeleteConfirmation(){pendingDeleteId=null;$('#deleteModal').classList.remove('open');$('#deleteModal').setAttribute('aria-hidden','true');}
  async function confirmDeleteRoute(){if(!pendingDeleteId)return;const id=pendingDeleteId,all=routes(),removed=all.find(r=>String(r.id)===id);if(removed)rememberLocalDeletion(removed);if(!await saveRoutes(all.filter(r=>String(r.id)!==id))){toast("Could not verify removal · check Recently Deleted");return;}closeDeleteConfirmation();if(removed)window.dispatchEvent(new CustomEvent('routeheat:route-deleted',{detail:{route:removed}}));renderHistory();toast('Route moved to Recently Deleted');}
  // Reusing Intl.NumberFormat avoids constructing hundreds of formatters per
  // award snapshot. The decimal precision is supplied by the badge definition.
  const awardFormats=new Map();
  function awardValueFormat(digits){
    if(!awardFormats.has(digits))awardFormats.set(digits,new Intl.NumberFormat(undefined,{minimumFractionDigits:digits,maximumFractionDigits:digits}).format);
    return awardFormats.get(digits);
  }
  function awardSnapshot(all=routes(),liveOnly=false){
    all=window.RouteHeatPackageInsights?.dedupeRoutes(all)||all;
    const rescueModel=liveOnly?null:rescueStatsSnapshot(all);
    const chronological=all.slice().sort((a,b)=>a.startedAt-b.startedAt),routeEnd=saved=>saved.endedAt||saved.startedAt,totalRoutes=chronological.length,totalStops=chronological.reduce((n,saved)=>n+(saved.stops||[]).length,0),totalLocations=chronological.reduce((n,saved)=>n+routeLocations(saved),0),totalMs=chronological.reduce((n,saved)=>n+activeMs(saved,saved.endedAt||Date.now()),0),totalDistance=liveOnly?0:chronological.reduce((n,saved)=>n+trackDistance(saved),0),distanceMiles=totalDistance/1609.344,totalTotes=chronological.reduce((n,saved)=>n+(saved.totes||[]).length,0),multiStops=chronological.reduce((n,saved)=>n+(saved.stops||[]).filter(stop=>stopLocations(stop)>1).length,0),autoStops=chronological.reduce((n,saved)=>n+(saved.stops||[]).filter(stop=>stop.source==='auto').length,0),goalHits=chronological.filter(saved=>Number(saved.plannedStops)>0&&(saved.stops||[]).length>=Number(saved.plannedStops)).length;
    const routePace=saved=>{const duration=activeMs(saved,saved.endedAt||Date.now());return saved.stops?.length&&duration?pace(duration/saved.stops.length):0;},bestRoute=chronological.reduce((best,saved)=>routePace(saved)>routePace(best||{stops:[]})?saved:best,null),biggestRoute=chronological.reduce((best,saved)=>routeLocations(saved)>routeLocations(best)?saved:best,null),longestRoute=liveOnly?null:chronological.reduce((best,saved)=>trackDistance(saved)>trackDistance(best||{track:[]})?saved:best,null),mostStopsRoute=chronological.reduce((best,saved)=>(saved.stops?.length||0)>(best?.stops?.length||0)?saved:best,null),heaviestRoute=liveOnly?null:chronological.reduce((best,saved)=>!best||workloadScore(saved).score>workloadScore(best).score?saved:best,null),longestActiveRoute=chronological.reduce((best,saved)=>activeMs(saved,saved.endedAt||Date.now())>activeMs(best||{startedAt:0,pauses:[]},0)?saved:best,null);
    const comboScore=saved=>saved?Math.min((saved.stops?.length||0)/200,routeLocations(saved)/300):0,comboRoute=chronological.reduce((best,saved)=>comboScore(saved)>comboScore(best)?saved:best,null),comboStops=comboRoute?.stops?.length||0,comboLocations=comboRoute?routeLocations(comboRoute):0,comboPercent=Math.floor(Math.min(1,comboScore(comboRoute))*100),comboNeeds=[];if(comboStops<200)comboNeeds.push(`${200-comboStops} stops`);if(comboLocations<300)comboNeeds.push(`${300-comboLocations} locations`);const comboRemaining=comboNeeds.length?`${comboNeeds.join(' and ')} needed on one route`:'Unlocked';
    const bestHour=chronological.reduce((best,saved)=>{const current=fastestHour(saved.stops||[]);return current.count>best.count?{...current,route:saved}:best;},{count:0,start:null,route:null});
    const dayRoutes=new Map();chronological.forEach(saved=>{const date=new Date(saved.startedAt),day=Math.round(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);if(!dayRoutes.has(day))dayRoutes.set(day,routeEnd(saved));});let streak=0,longestStreak=0,previousDay=null,threeDayAt=null,sevenDayAt=null;[...dayRoutes.entries()].sort((a,b)=>a[0]-b[0]).forEach(([day,timestamp])=>{streak=previousDay!==null&&day===previousDay+1?streak+1:1;previousDay=day;if(streak>longestStreak)longestStreak=streak;if(streak>=3&&!threeDayAt)threeDayAt=timestamp;if(streak>=7&&!sevenDayAt)sevenDayAt=timestamp;});
    const areaSet=new Set();let area25At=null;chronological.forEach(saved=>{(saved.stops||[]).filter(stop=>stop.lat!=null&&stop.lng!=null).forEach(stop=>areaSet.add(`${Math.round(stop.lat/.01)}:${Math.round(stop.lng/.01)}`));if(areaSet.size>=25&&!area25At)area25At=routeEnd(saved);});const coverageAreas=areaSet.size;
    const clockDeadline=(saved,hour,minute=0)=>{const date=new Date(saved.startedAt);date.setHours(hour,minute,0,0);return date.getTime();},stopsByClock=(saved,hour,minute=0)=>{const end=clockDeadline(saved,hour,minute);return(saved.stops||[]).filter(stop=>Number(stop.timestamp)<=end).length},bestStopsBy3=Math.max(0,...chronological.map(saved=>stopsByClock(saved,15))),bestStopsByNoon=Math.max(0,...chronological.map(saved=>stopsByClock(saved,12))),halfBy4Routes=chronological.filter(saved=>Number(saved.plannedStops)>0&&stopsByClock(saved,16)>=Math.ceil(Number(saved.plannedStops)/2)),halfBy4Count=halfBy4Routes.length,goalPaceRoutes=chronological.filter(saved=>Number(saved.paceGoal)>0&&routePace(saved)>=Number(saved.paceGoal)),goalPaceCount=goalPaceRoutes.length,extraLocationsFor=saved=>Math.max(0,routeLocations(saved)-(saved.stops?.length||0)),maxExtraLocations=Math.max(0,...chronological.map(extraLocationsFor));
    const routeMultiCount=saved=>(saved.stops||[]).filter(stop=>stopLocations(stop)>1).length,routeTripleCount=saved=>(saved.stops||[]).filter(stop=>stopLocations(stop)>=3).length,longestMultiStreakFor=saved=>{let current=0,best=0;(saved.stops||[]).forEach(stop=>{current=stopLocations(stop)>1?current+1:0;best=Math.max(best,current);});return best;},bestMultiRoute=Math.max(0,...chronological.map(routeMultiCount)),bestTripleRoute=Math.max(0,...chronological.map(routeTripleCount)),bestMultiStreak=Math.max(0,...chronological.map(longestMultiStreakFor));
    const isFinishedRoute=awardIsFinishedRoute,finishedRoutes=liveOnly?[]:chronological.filter(isFinishedRoute),confirmedPackagesFor=awardConfirmedPackageCount,totalConfirmedPackages=finishedRoutes.reduce((sum,saved)=>sum+confirmedPackagesFor(saved),0),totalExtraLocations=finishedRoutes.reduce((sum,saved)=>sum+extraLocationsFor(saved),0),routeDayKey=saved=>{const date=new Date(saved.startedAt);return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;};
    const finishedExtraLocationsFor=saved=>isFinishedRoute(saved)?extraLocationsFor(saved):0,hasGenuineRescue=awardHasGenuineRescue,genuineRescueDays=[];{const seenDays=new Set();finishedRoutes.forEach(saved=>{const day=routeDayKey(saved);if(!seenDays.has(day)&&hasGenuineRescue(saved)){seenDays.add(day);genuineRescueDays.push(routeEnd(saved));}});}const genuineRescueDayCount=genuineRescueDays.length;
    const qualifyingTotesFor=awardQualifyingToteCount,totalQualifyingTotes=finishedRoutes.reduce((sum,saved)=>sum+qualifyingTotesFor(saved),0);
    const substantialFinishedRoute=saved=>isFinishedRoute(saved)&&(saved.stops?.length||0)>=50&&activeMs(saved,saved.endedAt)>=30*60*1000,substantialRoutes=finishedRoutes.filter(substantialFinishedRoute);
    const seasonFor=awardSeasonKey,seasonsCovered=new Set(),calendarMonthsCovered=new Set();let fourSeasonsAt=null,yearInMotionAt=null;substantialRoutes.forEach(saved=>{seasonsCovered.add(seasonFor(saved));calendarMonthsCovered.add(new Date(saved.startedAt).getMonth());if(seasonsCovered.size>=4&&!fourSeasonsAt)fourSeasonsAt=routeEnd(saved);if(calendarMonthsCovered.size>=12&&!yearInMotionAt)yearInMotionAt=routeEnd(saved);});
    const cleanCartographerRoutes=substantialRoutes.filter(saved=>(saved.stops?.length||0)>=75&&awardRouteQualityScore(saved)>=90),awardAreaDefinitions=liveOnly?[]:deliveryAreaDefinitions(),areaEntries=[];if(awardAreaDefinitions.length)substantialRoutes.forEach(saved=>{const primary=awardAreaTrophyMatch(saved,awardAreaDefinitions);if(!primary||primary.stopShare<.70)return;areaEntries.push({areaId:primary.id,day:routeDayKey(saved),endedAt:routeEnd(saved)});});const areaTimeline=awardAreaTimeline(areaEntries),bestAwardArea=areaTimeline.best,areaUnlockedAt=areaTimeline.unlockedAt,areaMetric=target=>`${(bestAwardArea?.count||0).toLocaleString()} / ${target} same-Area routes`,areaRemaining=target=>bestAwardArea&&bestAwardArea.count>=target?'Unlocked':`${Math.max(0,target-(bestAwardArea?.count||0)).toLocaleString()} more qualifying routes in one Area`;
    const cumulativeDate=(valueFor,target)=>awardCumulativeDate(chronological,valueFor,target,routeEnd),firstMatchingDate=predicate=>{const saved=chronological.find(predicate);return saved?routeEnd(saved):null;};
    const makeBadge=({id,icon,title,detail,tier='bronze',value,target,unit,unlockedAt,digits=0,metricText=null,remainingText=null,requirementText=null})=>{const amount=Math.max(0,Number(value)||0),goal=Math.max(1,Number(target)||1),unlocked=amount>=goal,format=awardValueFormat(digits);return{id,icon,title,detail,tier,value:amount,target:goal,unit,unlocked,unlockedAt:unlocked?(unlockedAt||routeEnd(chronological.at(-1)||{startedAt:Date.now()})):null,progress:Math.min(1,amount/goal),metric:metricText||`${format(Math.min(amount,goal))} / ${format(goal)} ${unit}`,remaining:unlocked?'Unlocked':(remainingText||`${format(Math.max(0,goal-amount))} ${unit} to go`),requirement:requirementText||`${format(goal)} ${unit}`};};
    const badges=[
      makeBadge({id:'first-route',icon:'◈',title:'First Route',detail:'Finish and save your first RouteHeat route.',value:totalRoutes,target:1,unit:'route',unlockedAt:firstMatchingDate(()=>true)}),
      makeBadge({id:'century-locations',icon:'✦',title:'Century Club',detail:'Deliver to 100 lifetime locations.',tier:'bronze',value:totalLocations,target:100,unit:'locations',unlockedAt:cumulativeDate(routeLocations,100)}),
      makeBadge({id:'regular-250',icon:'◆',title:'Neighborhood Regular',detail:'Deliver to 250 lifetime locations.',tier:'silver',value:totalLocations,target:250,unit:'locations',unlockedAt:cumulativeDate(routeLocations,250)}),
      makeBadge({id:'scholar-500',icon:'◉',title:'Street Scholar',detail:'Deliver to 500 lifetime locations.',tier:'silver',value:totalLocations,target:500,unit:'locations',unlockedAt:cumulativeDate(routeLocations,500)}),
      makeBadge({id:'thousand-locations',icon:'♛',title:'Thousand Drop Club',detail:'Deliver to 1,000 lifetime locations.',tier:'gold',value:totalLocations,target:1000,unit:'locations',unlockedAt:cumulativeDate(routeLocations,1000)}),
      makeBadge({id:'five-thousand-locations',icon:'5K',title:'Five Thousand Club',detail:'Deliver to 5,000 lifetime locations.',tier:'elite',value:totalLocations,target:5000,unit:'locations',unlockedAt:cumulativeDate(routeLocations,5000)}),
      makeBadge({id:'consistent-10',icon:'↻',title:'Consistent Courier',detail:'Complete 10 saved routes.',tier:'silver',value:totalRoutes,target:10,unit:'routes',unlockedAt:cumulativeDate(()=>1,10)}),
      makeBadge({id:'routes-100',icon:'100',title:'100 Route Centurion',detail:'Complete and save 100 lifetime routes.',tier:'gold',value:totalRoutes,target:100,unit:'routes',unlockedAt:cumulativeDate(()=>1,100)}),
      makeBadge({id:'routes-500',icon:'500',title:'500 Route Veteran',detail:'Complete and save 500 lifetime routes.',tier:'elite',value:totalRoutes,target:500,unit:'routes',unlockedAt:cumulativeDate(()=>1,500)}),
      makeBadge({id:'routes-1000',icon:'1K',title:'1,000 Route Dynasty',detail:'Complete and save 1,000 lifetime routes.',tier:'legendary',value:totalRoutes,target:1000,unit:'routes',unlockedAt:cumulativeDate(()=>1,1000)}),
      makeBadge({id:'routes-1500',icon:'1.5K',title:'1,500 Route Ironman',detail:'Complete and save 1,500 lifetime routes.',tier:'legendary',value:totalRoutes,target:1500,unit:'routes',unlockedAt:cumulativeDate(()=>1,1500)}),
      makeBadge({id:'routes-2000',icon:'2K',title:'2,000 Route Legend',detail:'Complete and save an extraordinary 2,000 lifetime routes.',tier:'legendary',value:totalRoutes,target:2000,unit:'routes',unlockedAt:cumulativeDate(()=>1,2000)}),
      makeBadge({id:'lifetime-stops-1000',icon:'1K',title:'1,000 Stop Club',detail:'Complete 1,000 total Amazon stops across all saved routes.',tier:'silver',value:totalStops,target:1000,unit:'lifetime stops',unlockedAt:cumulativeDate(saved=>(saved.stops||[]).length,1000)}),
      makeBadge({id:'lifetime-stops-5000',icon:'5K',title:'5,000 Stop Veteran',detail:'Complete 5,000 total Amazon stops across all saved routes.',tier:'gold',value:totalStops,target:5000,unit:'lifetime stops',unlockedAt:cumulativeDate(saved=>(saved.stops||[]).length,5000)}),
      makeBadge({id:'lifetime-stops-10000',icon:'10K',title:'10,000 Stop Master',detail:'Complete 10,000 total Amazon stops across all saved routes.',tier:'gold',value:totalStops,target:10000,unit:'lifetime stops',unlockedAt:cumulativeDate(saved=>(saved.stops||[]).length,10000)}),
      makeBadge({id:'lifetime-stops-25000',icon:'25K',title:'25,000 Stop Elite',detail:'Complete 25,000 total Amazon stops across all saved routes.',tier:'elite',value:totalStops,target:25000,unit:'lifetime stops',unlockedAt:cumulativeDate(saved=>(saved.stops||[]).length,25000)}),
      makeBadge({id:'lifetime-stops-50000',icon:'50K',title:'50,000 Stop Legend',detail:'Complete 50,000 total Amazon stops across all saved routes.',tier:'elite',value:totalStops,target:50000,unit:'lifetime stops',unlockedAt:cumulativeDate(saved=>(saved.stops||[]).length,50000)}),
      makeBadge({id:'lifetime-stops-100000',icon:'100K',title:'100,000 Stop Dynasty',detail:'Reach six figures with 100,000 total Amazon stops.',tier:'legendary',value:totalStops,target:100000,unit:'lifetime stops',unlockedAt:cumulativeDate(saved=>(saved.stops||[]).length,100000)}),
      makeBadge({id:'lifetime-stops-250000',icon:'250K',title:'250,000 Stop Immortal',detail:'Complete a quarter-million Amazon stops across your RouteHeat lifetime.',tier:'legendary',value:totalStops,target:250000,unit:'lifetime stops',unlockedAt:cumulativeDate(saved=>(saved.stops||[]).length,250000)}),
      makeBadge({id:'century-route',icon:'100',title:'Century Route',detail:'Complete 100 Amazon stops in one route.',tier:'gold',value:mostStopsRoute?.stops?.length||0,target:100,unit:'stops',unlockedAt:firstMatchingDate(saved=>(saved.stops?.length||0)>=100)}),
      makeBadge({id:'stop-club-150',icon:'150',title:'150 Stop Club',detail:'Complete 150 Amazon stops in a single route.',tier:'gold',value:mostStopsRoute?.stops?.length||0,target:150,unit:'stops',unlockedAt:firstMatchingDate(saved=>(saved.stops?.length||0)>=150)}),
      makeBadge({id:'stop-club-175',icon:'175',title:'175 Stop Apex',detail:'Complete 175 Amazon stops in a single route.',tier:'elite',value:mostStopsRoute?.stops?.length||0,target:175,unit:'stops',unlockedAt:firstMatchingDate(saved=>(saved.stops?.length||0)>=175)}),
      makeBadge({id:'double-century',icon:'200',title:'Double Century',detail:'Complete 200 Amazon stops in a single route.',tier:'elite',value:mostStopsRoute?.stops?.length||0,target:200,unit:'stops',unlockedAt:firstMatchingDate(saved=>(saved.stops?.length||0)>=200)}),
      makeBadge({id:'stop-club-250',icon:'250',title:'250 Stop Titan',detail:'Complete an extraordinary 250 Amazon stops in one route.',tier:'legendary',value:mostStopsRoute?.stops?.length||0,target:250,unit:'stops',unlockedAt:firstMatchingDate(saved=>(saved.stops?.length||0)>=250)}),
      makeBadge({id:'mega-location-route',icon:'300',title:'Mega Route',detail:'Deliver to 300 actual locations in one route.',tier:'elite',value:biggestRoute?routeLocations(biggestRoute):0,target:300,unit:'locations',unlockedAt:firstMatchingDate(saved=>routeLocations(saved)>=300)}),
      makeBadge({id:'route-200-300',icon:'200/300',title:'200 / 300 Club',detail:'Complete at least 200 Amazon stops and 300 actual delivery locations in the same route.',tier:'legendary',value:comboPercent,target:100,unit:'combined goal',unlockedAt:firstMatchingDate(saved=>(saved.stops?.length||0)>=200&&routeLocations(saved)>=300),metricText:`${Math.min(comboStops,200)} / 200 stops · ${Math.min(comboLocations,300)} / 300 locations`,remainingText:comboRemaining,requirementText:'200 stops + 300 locations on one route'}),
      makeBadge({id:'hundred-by-three',icon:'3PM',title:'100 by 3',detail:'Complete 100 Amazon stops by 3:00 PM on one route.',tier:'elite',value:bestStopsBy3,target:100,unit:'stops by 3',unlockedAt:firstMatchingDate(saved=>stopsByClock(saved,15)>=100)}),
      makeBadge({id:'half-by-four-100',icon:'½',title:'4 O’Clock Century',detail:'Reach at least half of your planned stops by 4:00 PM on 100 routes.',tier:'elite',value:halfBy4Count,target:100,unit:'qualifying routes',unlockedAt:halfBy4Routes[99]?routeEnd(halfBy4Routes[99]):null}),
      makeBadge({id:'pace-setter',icon:'⚡',title:'Pace Setter',detail:'Average at least 20 stops per hour on a saved route.',tier:'silver',value:routePace(bestRoute||{stops:[]}),target:20,unit:'stops/hr',unlockedAt:firstMatchingDate(saved=>routePace(saved)>=20),digits:1}),
      makeBadge({id:'lightning-hour',icon:'ϟ',title:'Lightning Hour',detail:'Complete 25 stops inside one rolling hour.',tier:'gold',value:bestHour.count,target:25,unit:'stops',unlockedAt:firstMatchingDate(saved=>fastestHour(saved.stops||[]).count>=25)}),
      makeBadge({id:'lunch-legend',icon:'12',title:'Lunch Legend',detail:'Complete 75 Amazon stops by noon on one route.',tier:'gold',value:bestStopsByNoon,target:75,unit:'stops by noon',unlockedAt:firstMatchingDate(saved=>stopsByClock(saved,12)>=75)}),
      makeBadge({id:'double-door-debut',icon:'2',title:'Double Door Debut',detail:'Confirm your first multi-location Amazon stop.',tier:'bronze',value:multiStops,target:1,unit:'multi stop',unlockedAt:cumulativeDate(routeMultiCount,1)}),
      makeBadge({id:'multi-route-5',icon:'5',title:'Cluster Five',detail:'Complete five multi-location stops in one route.',tier:'silver',value:bestMultiRoute,target:5,unit:'multis in one route',unlockedAt:firstMatchingDate(saved=>routeMultiCount(saved)>=5)}),
      makeBadge({id:'multi-route-10',icon:'10',title:'Double-Digit Multis',detail:'Complete ten multi-location stops in one route.',tier:'gold',value:bestMultiRoute,target:10,unit:'multis in one route',unlockedAt:firstMatchingDate(saved=>routeMultiCount(saved)>=10)}),
      makeBadge({id:'multi-route-20',icon:'20',title:'Multi Marathon',detail:'Complete twenty multi-location stops in one route.',tier:'elite',value:bestMultiRoute,target:20,unit:'multis in one route',unlockedAt:firstMatchingDate(saved=>routeMultiCount(saved)>=20)}),
      makeBadge({id:'triple-threat',icon:'3+',title:'Triple Threat',detail:'Complete five stops with at least three delivery locations in one route.',tier:'gold',value:bestTripleRoute,target:5,unit:'3+ location stops',unlockedAt:firstMatchingDate(saved=>routeTripleCount(saved)>=5)}),
      makeBadge({id:'multi-streak-3',icon:'3×',title:'Multi Hat Trick',detail:'Complete three multi-location stops in a row.',tier:'silver',value:bestMultiStreak,target:3,unit:'multis in a row',unlockedAt:firstMatchingDate(saved=>longestMultiStreakFor(saved)>=3)}),
      makeBadge({id:'multi-streak-5',icon:'5×',title:'Doorstep Chain',detail:'Complete five multi-location stops in a row.',tier:'gold',value:bestMultiStreak,target:5,unit:'multis in a row',unlockedAt:firstMatchingDate(saved=>longestMultiStreakFor(saved)>=5)}),
      makeBadge({id:'multi-streak-10',icon:'10×',title:'Multi-Stop Inferno',detail:'Complete ten multi-location stops in a row.',tier:'legendary',value:bestMultiStreak,target:10,unit:'multis in a row',unlockedAt:firstMatchingDate(saved=>longestMultiStreakFor(saved)>=10)}),
      makeBadge({id:'multi-master',icon:'M',title:'Multi Master',detail:'Log 25 multi-location Amazon stops.',tier:'silver',value:multiStops,target:25,unit:'multi stops',unlockedAt:cumulativeDate(routeMultiCount,25)}),
      makeBadge({...TOTE_TACTICIAN,value:totalTotes,unlockedAt:cumulativeDate(saved=>(saved.totes||[]).length,TOTE_TACTICIAN.target)}),
      ...(liveOnly?[]:[
      makeBadge({id:'street-mapper',icon:'≋',title:'Street Mapper',detail:'Record 100 miles of driven street traces.',tier:'silver',value:distanceMiles,target:100,unit:'mi',unlockedAt:cumulativeDate(saved=>trackDistance(saved)/1609.344,100),digits:1}),
      makeBadge({id:'road-warrior',icon:'⇢',title:'Road Warrior',detail:'Record 500 miles of driven street traces.',tier:'gold',value:distanceMiles,target:500,unit:'mi',unlockedAt:cumulativeDate(saved=>trackDistance(saved)/1609.344,500),digits:1}),
      makeBadge({id:'heavy-hitter',icon:'◇',title:'Heavy Hitter',detail:'Finish a route with a Route Load Index of 80.',tier:'gold',value:heaviestRoute?workloadScore(heaviestRoute).score:0,target:80,unit:'load score',unlockedAt:firstMatchingDate(saved=>workloadScore(saved).score>=80)}),
      makeBadge({id:'marathon-route',icon:'◷',title:'Marathon Route',detail:'Log six active hours in one saved route.',tier:'gold',value:activeMs(longestActiveRoute||{startedAt:0,pauses:[]},longestActiveRoute?.endedAt||0)/3600000,target:6,unit:'hours',unlockedAt:firstMatchingDate(saved=>activeMs(saved,saved.endedAt||Date.now())>=21600000),digits:1}),
      makeBadge({id:'streak-starter',icon:'▲',title:'Streak Starter',detail:'Complete routes on three consecutive days.',tier:'silver',value:longestStreak,target:3,unit:'days',unlockedAt:threeDayAt}),
      makeBadge({id:'week-warrior',icon:'7',title:'Week Warrior',detail:'Complete routes on seven consecutive days.',tier:'elite',value:longestStreak,target:7,unit:'days',unlockedAt:sevenDayAt}),
      makeBadge({id:'goal-getter',icon:'◎',title:'Goal Getter',detail:'Reach your planned-stop goal on five routes.',tier:'gold',value:goalHits,target:5,unit:'goal routes',unlockedAt:cumulativeDate(saved=>Number(saved.plannedStops)>0&&(saved.stops||[]).length>=Number(saved.plannedStops)?1:0,5)}),
      makeBadge({id:'pace-perfect-25',icon:'✓',title:'Pace Perfect',detail:'Finish 25 routes at or above the pace goal you set.',tier:'elite',value:goalPaceCount,target:25,unit:'pace-goal routes',unlockedAt:goalPaceRoutes[24]?routeEnd(goalPaceRoutes[24]):null}),
      ]),
      makeBadge({id:'location-overload',icon:'+50',title:'Location Overload',detail:'Deliver to 50 more locations than Amazon stops on one route.',tier:'gold',value:maxExtraLocations,target:50,unit:'extra locations',unlockedAt:firstMatchingDate(saved=>routeLocations(saved)-(saved.stops?.length||0)>=50)}),
      makeBadge({id:'auto-pilot',icon:'A',title:'Auto Pilot',detail:'Record 25 stops with automatic detection.',tier:'silver',value:autoStops,target:25,unit:'auto stops',unlockedAt:cumulativeDate(saved=>(saved.stops||[]).filter(stop=>stop.source==='auto').length,25)}),
      makeBadge({id:'explorer',icon:'⌖',title:'Neighborhood Explorer',detail:'Record deliveries in 25 distinct GPS areas.',tier:'elite',value:coverageAreas,target:25,unit:'areas',unlockedAt:area25At}),
      ...(liveOnly?[]:[
      makeBadge({id:'parcel-counter',icon:'1K',title:'Parcel Counter',detail:'Save 1,000 planned packages across finished routes with complete entered route plans. This legacy trophy tracks planned workload.',tier:'silver',value:totalConfirmedPackages,target:1000,unit:'planned packages',unlockedAt:cumulativeDate(confirmedPackagesFor,1000)}),
      makeBadge({id:'package-mountain',icon:'10K',title:'Package Mountain',detail:'Save 10,000 planned packages across finished routes with complete entered route plans. This legacy trophy tracks planned workload.',tier:'gold',value:totalConfirmedPackages,target:10000,unit:'planned packages',unlockedAt:cumulativeDate(confirmedPackagesFor,10000)}),
      makeBadge({id:'warehouse-orbit',icon:'50K',title:'Warehouse Orbit',detail:'Save 50,000 planned packages across finished routes with complete entered route plans. This legacy trophy tracks planned workload.',tier:'legendary',value:totalConfirmedPackages,target:50000,unit:'planned packages',unlockedAt:cumulativeDate(confirmedPackagesFor,50000)}),
      makeBadge({id:'helping-hand',icon:'R1',title:'Helping Hand',detail:'Complete one rescue workday with at least one logged rescue stop and either 3 rescue stops total or 15 active rescue minutes.',tier:'bronze',value:genuineRescueDayCount,target:1,unit:'rescue workdays',unlockedAt:genuineRescueDays[0]}),
      makeBadge({id:'rescue-regular',icon:'R10',title:'Rescue Regular',detail:'Complete meaningful rescue work on 10 different workdays.',tier:'gold',value:genuineRescueDayCount,target:10,unit:'rescue workdays',unlockedAt:genuineRescueDays[9]}),
      makeBadge({id:'rescue-veteran',icon:'R50',title:'Rescue Veteran',detail:'Complete meaningful rescue work on 50 different workdays.',tier:'legendary',value:genuineRescueDayCount,target:50,unit:'rescue workdays',unlockedAt:genuineRescueDays[49]}),
      ]),
      ...(liveOnly?[]:rescueAchievementDefinitions(rescueModel).map(makeBadge)),
      ...(window.RouteHeatPackageInsights?.achievementDefinitions(all)||[]).map(makeBadge),
      ...(liveOnly?[]:[
      makeBadge({id:'extra-door-club',icon:'+100',title:'Extra Door Club',detail:'Deliver to 100 lifetime locations beyond the Amazon stop count.',tier:'silver',value:totalExtraLocations,target:100,unit:'extra locations',unlockedAt:cumulativeDate(finishedExtraLocationsFor,100)}),
      makeBadge({id:'multi-map-legend',icon:'+500',title:'Multi Map Legend',detail:'Deliver to 500 lifetime locations beyond the Amazon stop count.',tier:'elite',value:totalExtraLocations,target:500,unit:'extra locations',unlockedAt:cumulativeDate(finishedExtraLocationsFor,500)}),
      makeBadge({id:'area-regular',icon:'A10',title:'Area Regular',detail:'Finish 10 substantial workdays with at least 70% of stops inside the same current saved Delivery Area.',tier:'silver',value:bestAwardArea?.count||0,target:10,unit:'same-Area routes',unlockedAt:areaUnlockedAt(10),metricText:areaMetric(10),remainingText:areaRemaining(10),requirementText:'10 finished 50+ stop workdays · 70% in one current saved Area'}),
      makeBadge({id:'area-anchor',icon:'A50',title:'Area Anchor',detail:'Finish 50 substantial workdays with at least 70% of stops inside the same current saved Delivery Area.',tier:'elite',value:bestAwardArea?.count||0,target:50,unit:'same-Area routes',unlockedAt:areaUnlockedAt(50),metricText:areaMetric(50),remainingText:areaRemaining(50),requirementText:'50 finished 50+ stop workdays · 70% in one current saved Area'}),
      makeBadge({id:'four-seasons',icon:'4S',title:'Four Seasons',detail:'Finish a substantial route in winter, spring, summer, and fall.',tier:'gold',value:seasonsCovered.size,target:4,unit:'seasons',unlockedAt:fourSeasonsAt,requirementText:'A finished 50+ stop workday in all four seasons'}),
      makeBadge({id:'year-in-motion',icon:'12M',title:'Year in Motion',detail:'Finish substantial routes across all 12 calendar months.',tier:'legendary',value:calendarMonthsCovered.size,target:12,unit:'calendar months',unlockedAt:yearInMotionAt,requirementText:'A finished 50+ stop workday in every calendar month'}),
      makeBadge({id:'clean-cartographer',icon:'90+',title:'Clean Cartographer',detail:'Finish 10 substantial routes with a Route Quality score of 90 or higher.',tier:'elite',value:cleanCartographerRoutes.length,target:10,unit:'quality routes',unlockedAt:cleanCartographerRoutes[9]?routeEnd(cleanCartographerRoutes[9]):null,requirementText:'10 finished 75+ stop workdays · Route Quality 90+'}),
      makeBadge({id:'tote-veteran',icon:'100',title:'Tote Veteran',detail:'Mark 100 distinct tote-opening checkpoints across finished routes.',tier:'gold',value:totalQualifyingTotes,target:100,unit:'tote checkpoints',unlockedAt:cumulativeDate(qualifyingTotesFor,100)}),
      makeBadge({id:'tote-dynasty',icon:'500',title:'Tote Dynasty',detail:'Mark 500 distinct tote-opening checkpoints across finished routes.',tier:'legendary',value:totalQualifyingTotes,target:500,unit:'tote checkpoints',unlockedAt:cumulativeDate(qualifyingTotesFor,500)})
      ]),
    ];
    if(liveOnly)return {unlocked:badges.filter(b=>LIVE_AWARD_IDS.has(b.id)&&b.unlocked).sort((a,b)=>(b.unlockedAt||0)-(a.unlockedAt||0))};
    const xp=Math.round(totalRoutes*125+totalStops*6+totalLocations*2+multiStops*8+totalTotes*10+Math.min(distanceMiles,1000)*2+goalHits*35+autoStops*3),level=Math.min(MAX_DELIVERY_LEVEL,Math.floor(Math.sqrt(xp/350))+1),levelFloor=rankXpForLevel(level),levelCeiling=level>=MAX_DELIVERY_LEVEL?levelFloor:rankXpForLevel(level+1),levelProgress=level>=MAX_DELIVERY_LEVEL?1:Math.max(0,Math.min(1,(xp-levelFloor)/(levelCeiling-levelFloor||1))),rankTitle=rankForLevel(level).title,unlocked=badges.filter(badge=>badge.unlocked).sort((a,b)=>(b.unlockedAt||0)-(a.unlockedAt||0)),locked=badges.filter(badge=>!badge.unlocked).sort((a,b)=>b.progress-a.progress||a.target-b.target),records=[
      ...packageRecordRows(all),
      {icon:'⚡',label:'Best route pace',value:bestRoute?`${routePace(bestRoute).toFixed(1)}/hr`:'—',detail:bestRoute?dateLabel(bestRoute.startedAt):'Complete a route'},
      {icon:'ϟ',label:'Fastest rolling hour',value:bestHour.count?`${bestHour.count} stop${bestHour.count===1?'':'s'}`:'—',detail:bestHour.start?dateLabel(bestHour.start):'No rolling-hour record'},
      {icon:'◎',label:'Biggest route',value:biggestRoute?`${routeLocations(biggestRoute)} loc.`:'—',detail:biggestRoute?`${biggestRoute.stops?.length||0} Amazon stops`:'Complete a route'},
      {icon:'3',label:'Most stops by 3 PM',value:bestStopsBy3?`${bestStopsBy3} stops`:'—',detail:bestStopsBy3>=100?'100 by 3 achieved':'Clock-time route record'},
      {icon:'½',label:'Half done by 4 PM',value:halfBy4Count?`${halfBy4Count} route${halfBy4Count===1?'':'s'}`:'—',detail:'Based on planned stop goals'},
      {icon:'≋',label:'Longest recorded route',value:longestRoute?formatDistance(trackDistance(longestRoute)):'—',detail:longestRoute?dateLabel(longestRoute.startedAt):'GPS trace needed'},
      {icon:'◇',label:'Highest route load',value:heaviestRoute?`${workloadScore(heaviestRoute).score}`:'—',detail:heaviestRoute?workloadScore(heaviestRoute).label:'Complete a route'},
      {icon:'▲',label:'Longest route streak',value:longestStreak?`${longestStreak} day${longestStreak===1?'':'s'}`:'—',detail:longestStreak>=3?'Consistency unlocked':'Routes on consecutive days'},
      {icon:'2+',label:'Longest multi-stop streak',value:bestMultiStreak?`${bestMultiStreak} in a row`:'—',detail:bestMultiStreak?`${bestMultiRoute} multi-location stops on the busiest route`:'Log confirmed multi-location stops'}
    ];
    return{stats:{totalRoutes,totalStops,totalLocations,totalMs,totalDistance,totalTotes,totalQualifyingTotes,multiStops,bestMultiRoute,bestTripleRoute,bestMultiStreak,autoStops,goalHits,coverageAreas,totalConfirmedPackages,genuineRescueDayCount,totalExtraLocations,bestAwardAreaCount:bestAwardArea?.count||0,seasonsCovered:seasonsCovered.size,calendarMonthsCovered:calendarMonthsCovered.size,cleanCartographerRoutes:cleanCartographerRoutes.length,bestRoutePace:routePace(bestRoute||{stops:[]}),bestHour:bestHour.count,longestStreak,bestStopsBy3,bestStopsByNoon,halfBy4Count,goalPaceCount,maxExtraLocations},badges,unlocked,locked,records,xp,level,levelFloor,levelCeiling,levelProgress,rankTitle};
  }
  function renderAwardsPreview(all=routes()){
    const snapshot=awardSnapshot(all),latest=snapshot.unlocked.slice(0,5),next=snapshot.locked[0],preview=latest.length?latest:snapshot.locked.slice(0,3);$('#awardsPreviewTitle').textContent=snapshot.unlocked.length?snapshot.rankTitle:'Begin your legacy';$('#awardsPreviewDetail').textContent=`${snapshot.unlocked.length} badges · ${snapshot.stats.totalLocations.toLocaleString()} lifetime location${snapshot.stats.totalLocations===1?'':'s'}`;$('#awardsPreviewCount').textContent=`${snapshot.unlocked.length} / ${snapshot.badges.length}`;$('#awardsPreviewLevel').textContent=`LEVEL ${snapshot.level}`;$('#awardsPreviewNext').textContent=next?`${next.title} · ${next.remaining}`:'Every lifetime badge unlocked';$('#awardsPreviewFill').style.width=`${Math.round(snapshot.levelProgress*100)}%`;$('#awardsPreviewBadges').innerHTML=preview.map(badge=>`<span class="award-mini ${badge.tier}${badge.unlocked?'':' locked'}" title="${badge.title}">${awardArt(badge,'mini')}</span>`).join('');
  }
  function renderAwards(){
    const snapshot=awardSnapshot(),nextBadges=snapshot.locked.slice(0,3),visible=snapshot.badges.filter(badge=>awardFilter==='rescue'?RESCUE_AWARD_IDS.has(badge.id):awardFilter==='all'||(awardFilter==='unlocked'?badge.unlocked:!badge.unlocked));$('#awardsLevelRing').style.setProperty('--award-progress',`${Math.round(snapshot.levelProgress*360)}deg`);$('#awardsLevelNumber').textContent=snapshot.level;$('#awardsLevelTitle').textContent=snapshot.rankTitle;$('#awardsLevelXP').textContent=`${snapshot.xp.toLocaleString()} lifetime XP`;$('#awardsLevelBar').style.width=`${Math.round(snapshot.levelProgress*100)}%`;$('#awardsLevelNext').textContent=snapshot.level>=MAX_DELIVERY_LEVEL?'Maximum rank achieved':`${Math.max(0,snapshot.levelCeiling-snapshot.xp).toLocaleString()} XP to ${rankForLevel(snapshot.level+1).title}`;
    $('#awardsQuickStats').innerHTML=`<div><span>ROUTES</span><b>${snapshot.stats.totalRoutes.toLocaleString()}</b></div><div><span>STOPS / LOC.</span><b>${snapshot.stats.totalStops.toLocaleString()} / ${snapshot.stats.totalLocations.toLocaleString()}</b></div><div><span>RECORDED</span><b>${formatDistance(snapshot.stats.totalDistance)}</b></div><div><span>ACTIVE TIME</span><b>${Math.round(snapshot.stats.totalMs/3600000).toLocaleString()}h</b></div>`;
    $('#awardsNext').innerHTML=nextBadges.length?nextBadges.map(badge=>`<article class="award-next-card" data-award-id="${badge.id}" role="button" tabindex="0" aria-label="View ${badge.title} achievement details"><span class="award-next-icon ${badge.tier}">${awardArt(badge,'mini')}</span><div><b>${badge.title}</b><small>${badge.remaining}</small><i><span style="width:${Math.round(badge.progress*100)}%"></span></i></div><strong>${Math.round(badge.progress*100)}%</strong></article>`).join(''):'<div class="awards-complete"><span>RH</span><b>Collection complete</b><small>You unlocked every current RouteHeat badge.</small></div>';
    $('#awardsBadgeCount').textContent=awardFilter==='rescue'?`${visible.filter(badge=>badge.unlocked).length} of ${visible.length} rescue trophies unlocked`:`${snapshot.unlocked.length} of ${snapshot.badges.length} unlocked`;document.querySelectorAll('#awardFilters button').forEach(button=>{const active=button.dataset.awardFilter===awardFilter;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});$('#awardsBadges').innerHTML=visible.length?visible.map(badge=>`<article class="award-badge ${badge.tier}${badge.unlocked?' unlocked':' locked'}" data-award-id="${badge.id}" role="button" tabindex="0" aria-label="View ${badge.title} achievement details"><div class="award-badge-stage"><div class="award-badge-medal">${awardArt(badge,'card')}${badge.unlocked?'':'<span class="award-lock-seal" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path class="award-lock-shackle" d="M7 10V7.5a5 5 0 0 1 10 0V10"/><rect class="award-lock-body" x="4.5" y="9" width="15" height="11" rx="2.5"/><circle class="award-lock-keyhole" cx="12" cy="14" r="1.45"/><path class="award-lock-keyhole-stem" d="M12 15.2v2.1"/></svg></span>'}</div><span class="award-badge-rarity">${badge.tier.toUpperCase()}</span></div><div class="award-badge-copy"><span>LIFETIME ACHIEVEMENT</span><h4>${badge.title}</h4><p>${badge.detail}</p><div class="award-badge-progress"><i><span style="width:${Math.round(badge.progress*100)}%"></span></i><div><small>${badge.unlocked?`Earned ${dateLabel(badge.unlockedAt)}`:badge.metric}</small><b>${badge.unlocked?'VIEW':'DETAILS'} ›</b></div></div></div></article>`).join(''):'<div class="empty-state"><p>No awards match this filter yet.</p></div>';
    $('#awardsRecords').innerHTML=snapshot.records.map(record=>`<article><span>${record.icon}</span><div><small>${record.label}</small><b>${record.value}</b><em>${record.detail}</em></div></article>`).join('');$('#awardsRecent').innerHTML=snapshot.unlocked.length?snapshot.unlocked.slice(0,8).map(badge=>`<article data-award-id="${badge.id}" role="button" tabindex="0" aria-label="View ${badge.title} achievement details"><span class="award-recent-art ${badge.tier}">${awardArt(badge,'mini')}</span><div><b>${badge.title}</b><small>${badge.detail}</small></div><time>${dateLabel(badge.unlockedAt)}</time></article>`).join(''):'<div class="awards-empty"><span>RH</span><b>Your first badge is ready</b><small>Finish a route and return here to begin your collection.</small></div>';
  }
  function openAwards(filter='all'){awardsReturnFocus=document.activeElement;awardFilter=filter==='rescue'?'rescue':'all';renderAwards();$('#awardsModal').classList.add('open');$('#awardsModal').setAttribute('aria-hidden','false');document.body.classList.add('modal-scroll-locked');setTimeout(()=>$('#closeAwards').focus(),0);}
  function renderRankRoadmap(){const snapshot=awardSnapshot(),nextRank=snapshot.level<MAX_DELIVERY_LEVEL?rankForLevel(snapshot.level+1):null;$('#rankRoadmapLevel').textContent=`LEVEL ${snapshot.level}`;$('#rankRoadmapCurrent').textContent=snapshot.rankTitle;$('#rankRoadmapXP').textContent=`${snapshot.xp.toLocaleString()} lifetime XP`;$('#rankRoadmapProgress').style.width=`${Math.round((snapshot.level-1)/(MAX_DELIVERY_LEVEL-1)*100)}%`;$('#rankRoadmapNext').textContent=nextRank?`${Math.max(0,snapshot.levelCeiling-snapshot.xp).toLocaleString()} XP to ${nextRank.title}`:'Maximum rank achieved · RouteHeat GOAT';$('#rankRoadmapList').innerHTML=Array.from({length:MAX_DELIVERY_LEVEL},(_,index)=>{const itemLevel=index+1,rank=rankForLevel(itemLevel),required=rankXpForLevel(itemLevel),current=itemLevel===snapshot.level,earned=itemLevel<snapshot.level||(itemLevel===MAX_DELIVERY_LEVEL&&snapshot.level===MAX_DELIVERY_LEVEL),remaining=Math.max(0,required-snapshot.xp),state=earned?'earned':current?'current':'locked',detail=earned?'Rank earned':current?(itemLevel===MAX_DELIVERY_LEVEL?'Maximum rank achieved':`${Math.max(0,snapshot.xp-required).toLocaleString()} XP earned at this level`):`${remaining.toLocaleString()} XP away`;return `<li class="rank-roadmap-row ${state}${itemLevel===MAX_DELIVERY_LEVEL?' goat':''}" data-rank-level="${itemLevel}"${current?' aria-current="step"':''}><span class="rank-roadmap-number"><small>LEVEL</small><b>${itemLevel}</b></span><div class="rank-roadmap-copy"><strong>${rank.title}</strong><span>${detail} · ${required.toLocaleString()} total XP</span></div><em>${earned?'EARNED':current?'YOU ARE HERE':'LOCKED'}</em></li>`;}).join('');}
  function openRankRoadmap(){renderRankRoadmap();const modal=$('#rankRoadmapModal');modal.classList.add('open');modal.setAttribute('aria-hidden','false');setTimeout(()=>{modal.querySelector('[aria-current="step"]')?.scrollIntoView({block:'center'});$('#closeRankRoadmap').focus();},30);}
  function closeRankRoadmap(restoreFocus=true){$('#rankRoadmapModal').classList.remove('open');$('#rankRoadmapModal').setAttribute('aria-hidden','true');if(restoreFocus)setTimeout(()=>$('#awardsRankTrigger').focus(),0);}
  function openAwardDetail(id){const badge=awardSnapshot().badges.find(item=>item.id===id);if(!badge)return;const modal=$('#awardDetailModal'),card=modal.querySelector('.award-detail-card'),percent=Math.round(badge.progress*100);modal.dataset.awardId=badge.id;card.className=`award-detail-card ${badge.tier}${badge.unlocked?' unlocked':' locked'}`;$('#awardDetailArt').className=`award-detail-art ${badge.tier}${badge.unlocked?' unlocked':' locked'}`;$('#awardDetailArt').innerHTML=awardArt(badge,'detail');$('#awardDetailState').textContent=badge.unlocked?'UNLOCKED':'LOCKED';$('#awardDetailState').className=`award-detail-state${badge.unlocked?' unlocked':''}`;$('#awardDetailTier').textContent=`${badge.tier.toUpperCase()} ACHIEVEMENT`;$('#awardDetailTitle').textContent=badge.title;$('#awardDetailDescription').textContent=badge.detail;$('#awardDetailProgressLabel').textContent=badge.unlocked?'ACHIEVEMENT COMPLETE':'CURRENT PROGRESS';$('#awardDetailProgressValue').textContent=`${percent}%`;$('#awardDetailProgressFill').style.width=`${percent}%`;$('#awardDetailMetric').textContent=badge.unlocked?'Earned from current saved history':badge.metric;$('#awardDetailRequirement').textContent=badge.requirement;$('#awardDetailStatus').textContent=badge.unlocked?`Earned ${dateLabel(badge.unlockedAt)}`:badge.remaining;modal.classList.add('open');modal.setAttribute('aria-hidden','false');setTimeout(()=>$('#closeAwardDetail').focus(),0);}
  function closeAwardDetail(restoreFocus=true){const modal=$('#awardDetailModal'),id=modal.dataset.awardId;modal.classList.remove('open');modal.setAttribute('aria-hidden','true');if(restoreFocus&&id)setTimeout(()=>document.querySelector(`#awardsBadges [data-award-id="${id}"]`)?.focus(),0);}
  function closeAwards(){closeRankRoadmap(false);closeAwardDetail(false);$('#awardsModal').classList.remove('open');$('#awardsModal').setAttribute('aria-hidden','true');document.body.classList.remove('modal-scroll-locked');const returnFocus=awardsReturnFocus?.isConnected?awardsReturnFocus:$('#awardsPreview');returnFocus?.focus();awardsReturnFocus=null;}
  async function shareAwards(){const snapshot=awardSnapshot(),text=`RouteHeat ${snapshot.rankTitle} · Level ${snapshot.level}\n${snapshot.unlocked.length} of ${snapshot.badges.length} badges · ${snapshot.stats.totalRoutes} routes · ${snapshot.stats.totalStops} stops · ${snapshot.stats.totalLocations} delivery locations · best pace ${snapshot.stats.bestRoutePace?snapshot.stats.bestRoutePace.toFixed(1):'—'}/hr`;try{if(navigator.share)await navigator.share({title:'My RouteHeat awards',text});else{await navigator.clipboard.writeText(text);toast('Achievement summary copied');}}catch(error){if(error?.name!=='AbortError')toast('Could not share achievements');}}
  function historyMetricSnapshot(routeData){
    const ms=activeMs(routeData,routeData.endedAt||Date.now()),locations=routeLocations(routeData),
      packages=routePackageStats(routeData),intervals=stopIntervalStats(routeData),
      routePace=routeData.stops.length&&ms?pace(ms/routeData.stops.length):null;
    // The first History screen needs counts, not every recorded GPS segment.
    // Resolve geometry only on distance/load sorts, rows and detailed panels.
    let distance,load;
    return {route:routeData,startedAt:Number(routeData.startedAt)||0,endedAt:Number(routeData.endedAt)||0,
      stops:routeData.stops.length,locations,packages,active:ms,pace:routePace,intervals,rescues:routeRescuePhases(routeData).length,
      get distance(){
        if(distance===undefined){
          const points=trackPointSlots(routeData),first=points.findIndex(Boolean);
          distance=first>=0&&points.some((p,i)=>i>first&&p)?trackDistance(routeData,points):null;
        }
        return distance;
      },
      get load(){return load??(load=workloadScore(routeData));}
    };
  }
  const HISTORY_SORT_LABELS={newest:'Newest first',oldest:'Oldest first',stops:'Most stops',locations:'Most locations',packages:'Most planned packages',load:'Highest load',active:'Longest active time',distance:'Most recorded distance',fastest:'Fastest pace',slowest:'Slowest pace',interval:'Shortest median interval',rescues:'Most rescues'};
  function sortHistorySnapshots(items,mode){
    const compareKnown=(first,second,read,direction=-1,known=value=>Number.isFinite(value))=>{const a=read(first),b=read(second),aKnown=known(a),bKnown=known(b);if(aKnown!==bKnown)return aKnown?-1:1;if(!aKnown)return 0;return(a-b)*direction;},tie=(first,second)=>second.startedAt-first.startedAt||second.endedAt-first.endedAt||String(first.route.id).localeCompare(String(second.route.id));
    return items.slice().sort((first,second)=>{let result=0;if(mode==='oldest')result=first.startedAt-second.startedAt||first.endedAt-second.endedAt;else if(mode==='stops')result=compareKnown(first,second,item=>item.stops);else if(mode==='locations')result=compareKnown(first,second,item=>item.locations);else if(mode==='packages')result=compareKnown(first,second,item=>item.packages.total);else if(mode==='load')result=compareKnown(first,second,item=>item.load.score);else if(mode==='active')result=compareKnown(first,second,item=>item.active);else if(mode==='distance')result=compareKnown(first,second,item=>item.distance);else if(mode==='fastest')result=compareKnown(first,second,item=>item.pace,-1,value=>Number.isFinite(value)&&value>0);else if(mode==='slowest')result=compareKnown(first,second,item=>item.pace,1,value=>Number.isFinite(value)&&value>0);else if(mode==='interval')result=compareKnown(first,second,item=>item.intervals.medianMs,1,value=>Number.isFinite(value)&&value>0);else if(mode==='rescues')result=compareKnown(first,second,item=>item.rescues);else result=second.startedAt-first.startedAt||second.endedAt-first.endedAt;return result||tie(first,second);});
  }
  function routeCollectionSignature(all){return(all||[]).map(saved=>`${String(saved.id??saved.startedAt??'')}:${Number(saved.revision)||0}:${Number(saved.updatedAt)||0}:${Number(saved.restoredAt)||0}:${saved.stops?.length||0}:${saved.totes?.length||0}:${saved.track?.length||0}:${saved.connectionSamples?.length||0}:${saved.routeFamily?.id||''}`).join('|');}
  function recapWindow(snapshots,start,end){
    const items=snapshots.filter(item=>item.startedAt>=start&&item.startedAt<end),stops=items.reduce((sum,item)=>sum+item.stops,0),locations=items.reduce((sum,item)=>sum+item.locations,0),active=items.reduce((sum,item)=>sum+item.active,0),distance=items.reduce((sum,item)=>sum+(Number(item.distance)||0),0),rescues=items.reduce((sum,item)=>sum+item.rescues,0),knownPackages=items.filter(item=>item.packages.total!=null),packages=knownPackages.reduce((sum,item)=>sum+item.packages.total,0),partialPackageRoutes=knownPackages.filter(item=>item.packages.partial).length,paceValue=stops&&active?pace(active/stops):0,days=new Set(items.map(item=>routeDayKey(item.route))).size,weekdayTotals=new Map(),areaTotals=new Map();
    items.forEach(item=>{const day=new Date(item.startedAt).getDay(),current=weekdayTotals.get(day)||{stops:0,routes:0};current.stops+=item.stops;current.routes++;weekdayTotals.set(day,current);deliveryAreaBreakdown(item.route).areas.forEach(area=>{const group=areaTotals.get(area.id)||{area,stops:0,locations:0,routes:0};group.stops+=area.stops;group.locations+=area.locations;group.routes++;areaTotals.set(area.id,group);});});
    const busiest=[...weekdayTotals.entries()].sort((first,second)=>second[1].stops-first[1].stops||second[1].routes-first[1].routes)[0],fastest=items.filter(item=>item.stops>=5&&item.pace>0).sort((first,second)=>second.pace-first.pace)[0],topArea=[...areaTotals.values()].sort((first,second)=>second.stops-first.stops||second.locations-first.locations||second.routes-first.routes||String(first.area.id).localeCompare(String(second.area.id)))[0]||null;
    return{start,end,items,routes:items.length,days,stops,locations,active,distance,rescues,packages,knownPackageRoutes:knownPackages.length,partialPackageRoutes,pace:paceValue,busiestDay:busiest?.[0]??null,busiestStops:busiest?.[1]?.stops||0,fastestPace:fastest?.pace||0,topArea};
  }
  function buildWeeklyRecap(snapshots,now=Date.now()){
    const today=new Date(now);today.setHours(0,0,0,0);const dayStart=today.getTime(),currentStart=days=>dayStart-(days-1)*86400000,current7Start=currentStart(7),current30Start=currentStart(30),previous7Start=current7Start-7*86400000;
    return{generatedAt:now,week:recapWindow(snapshots,current7Start,now+1),month:recapWindow(snapshots,current30Start,now+1),previousWeek:recapWindow(snapshots,previous7Start,current7Start)};
  }
  function recapMetric(label,value,detail){return`<article class="weekly-recap-metric"><span>${label}</span><b>${value}</b><small>${detail}</small></article>`;}
  function recapHighlight(label,value,detail){return`<article class="weekly-recap-highlight"><span>${label}</span><b>${value}</b><small>${detail}</small></article>`;}
  function renderWeeklyRecap(snapshots,all){
    const card=$('#weeklyRecap');if(!card)return;if(!all.length){card.hidden=true;weeklyRecapShareText='';return;}const now=Date.now(),key=`${routeCollectionSignature(all)}:${deliveryAreaDefinitionsSignature()}:${new Date(now).toDateString()}`;if(!weeklyRecapCache||weeklyRecapCache.key!==key)weeklyRecapCache={key,model:buildWeeklyRecap(snapshots,now)};const {week,month,previousWeek}=weeklyRecapCache.model,weekdayName=day=>new Intl.DateTimeFormat([],{weekday:'long'}).format(new Date(2024,0,7+day)),stopDelta=week.stops-previousWeek.stops,paceDelta=week.pace&&previousWeek.pace?week.pace-previousWeek.pace:null,state=stopDelta>0?'ahead':stopDelta<0?'behind':'even',trend=previousWeek.routes?`${Math.abs(stopDelta)} stop${Math.abs(stopDelta)===1?'':'s'} ${stopDelta>0?'more':stopDelta<0?'fewer':'different'} than your prior 7 days${paceDelta==null?'':` · pace ${paceDelta>=0?'+':''}${paceDelta.toFixed(1)}/hr`}`:'Your first active week in this comparison window.';
    card.hidden=false;card.dataset.routes7=String(week.routes);card.dataset.stops7=String(week.stops);card.dataset.routes30=String(month.routes);card.dataset.stops30=String(month.stops);$('#weeklyRecapTitle').textContent=week.routes?'Your weekly recap':'A quiet week so far';$('#weeklyRecapRange').textContent=`${dateLabel(week.start)} – ${dateLabel(now)} · 30-day view included`;$('#weeklyRecapSummary').textContent=week.routes?`${week.routes} workday${week.routes===1?'':'s'} across ${week.days} active day${week.days===1?'':'s'} · ${week.stops} stops and ${week.locations} delivery locations.`:'No finished routes in the latest 7 days. Your 30-day history is still summarized below.';
    $('#weeklyRecapMetrics').innerHTML=recapMetric('7-DAY STOPS / LOC.',`${week.stops} / ${week.locations}`,`${week.routes} route${week.routes===1?'':'s'}`)+recapMetric('7-DAY PACE',week.pace?`${week.pace.toFixed(1)}/hr`:'—',`${(week.active/3600000).toFixed(1)} active hours`)+recapMetric('7-DAY PACKAGE PLAN',week.knownPackageRoutes?`${week.packages.toLocaleString()}${week.partialPackageRoutes?'+':''}`:'—',week.knownPackageRoutes?`Entered for ${week.knownPackageRoutes} of ${week.routes} routes${week.partialPackageRoutes?' · partial totals marked +':''}`:'No package plans entered')+recapMetric('7-DAY ROADS',formatDistance(week.distance),`${week.rescues} rescue phase${week.rescues===1?'':'s'}`)+recapMetric('30-DAY STOPS',month.stops.toLocaleString(),`${month.routes} routes · ${month.days} active days`);
    $('#weeklyRecapHighlights').innerHTML=recapHighlight('30-DAY PACE',month.pace?`${month.pace.toFixed(1)}/hr`:'—',`${month.locations.toLocaleString()} delivery locations`)+recapHighlight('MOST-ACTIVE AREA',month.topArea?escapeHtml(month.topArea.area.name):'—',month.topArea?`${month.topArea.stops} stops · ${month.topArea.locations} locations · ${month.topArea.routes} route${month.topArea.routes===1?'':'s'}`:'No stops inside a saved Delivery Area yet')+recapHighlight('BUSIEST WEEKDAY',month.busiestDay==null?'—':weekdayName(month.busiestDay),month.busiestDay==null?'No recent routes':`${month.busiestStops} stops in 30 days`)+recapHighlight('FASTEST RECENT ROUTE',month.fastestPace?`${month.fastestPace.toFixed(1)}/hr`:'—','Personal history only');
    const trendElement=$('#weeklyRecapTrend');trendElement.className=`weekly-recap-trend ${state}`;trendElement.textContent=trend;weeklyRecapShareText=`RouteHeat weekly recap · ${dateLabel(week.start)}–${dateLabel(now)}\nLast 7 days: ${week.routes} routes · ${week.stops} stops · ${week.locations} delivery locations · ${week.pace?week.pace.toFixed(1):'—'} stops/hr · ${(week.active/3600000).toFixed(1)} active hours${week.knownPackageRoutes?` · ${week.packages.toLocaleString()}${week.partialPackageRoutes?'+':''} planned packages (${week.knownPackageRoutes}/${week.routes} routes)`:''}\nLast 30 days: ${month.routes} routes · ${month.stops} stops · ${month.locations} delivery locations · ${month.pace?month.pace.toFixed(1):'—'} stops/hr${month.knownPackageRoutes?` · ${month.packages.toLocaleString()}${month.partialPackageRoutes?'+':''} planned packages entered`:''}\nPrivate self-history summary · no leaderboard, route maps, addresses, Delivery Area names, or GPS coordinates included.`;
  }
  async function shareWeeklyRecap(){if(!weeklyRecapShareText){toast('No recent recap to share');return;}try{if(navigator.share)await navigator.share({title:'My RouteHeat recap',text:weeklyRecapShareText});else{await navigator.clipboard.writeText(weeklyRecapShareText);toast('Weekly recap copied');}}catch(error){if(error?.name!=='AbortError')toast('Could not share recap');}}

  function timestampValue(value){if(typeof value==='number')return Number.isFinite(value)?value:null;if(typeof value==='string'&&value.trim()){const numeric=Number(value);if(Number.isFinite(numeric))return numeric;const parsed=Date.parse(value);return Number.isFinite(parsed)?parsed:null;}return null;}
  function clampInterval(start,end,min,max){const from=Math.max(min,Number(start)||0),to=Math.min(max,Number(end)||0);return to>from?[from,to]:null;}
  function mergeIntervals(intervals){const sorted=intervals.filter(Boolean).map(item=>[Number(item[0]),Number(item[1])]).filter(item=>Number.isFinite(item[0])&&Number.isFinite(item[1])&&item[1]>item[0]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),merged=[];sorted.forEach(item=>{const last=merged.at(-1);if(last&&item[0]<=last[1])last[1]=Math.max(last[1],item[1]);else merged.push(item.slice());});return merged;}
  function subtractIntervals(intervals,blockers){const mergedBlockers=mergeIntervals(blockers);return mergeIntervals(intervals).flatMap(interval=>{let pieces=[interval];mergedBlockers.forEach(blocker=>{pieces=pieces.flatMap(piece=>{if(blocker[1]<=piece[0]||blocker[0]>=piece[1])return[piece];const output=[];if(blocker[0]>piece[0])output.push([piece[0],Math.min(blocker[0],piece[1])]);if(blocker[1]<piece[1])output.push([Math.max(blocker[1],piece[0]),piece[1]]);return output;});});return pieces;});}
  const intervalDuration=intervals=>mergeIntervals(intervals).reduce((sum,item)=>sum+item[1]-item[0],0);
  function sampledTrackSegment(points,limit=150){if(points.length<=limit)return points.map(point=>({...point}));const output=[],step=(points.length-1)/(limit-1);for(let index=0;index<limit;index++)output.push({...points[Math.min(points.length-1,Math.round(index*step))]});return output;}
  function derivedTrackSegments(saved,limit=180){const slots=trackPointSlots(saved),breaks=new Set(trackBreakIndices(saved)),segments=[];let part=[];const flush=()=>{if(part.length){segments.push(sampledTrackSegment(part,limit));part=[];}};slots.forEach((point,index)=>{if(!point||breaks.has(index)){flush();if(!point)return;}part.push(point);});flush();return segments;}
  function routeHistoryKey(items){return`${localStorage.getItem(STORE)||''}|${localStorage.getItem(FAMILY_NAMES_STORE)||''}|${items.map(saved=>`${saved.id}:${saved.revision}:${saved.updatedAt}:${saved.stops?.length||0}:${saved.track?.length||0}`).join(';')}`;}

  function deliveryYearModel(items,year){
    const safeYear=Math.max(2000,Math.min(2200,Math.floor(Number(year)||new Date().getFullYear()))),start=new Date(safeYear,0,1).getTime(),end=new Date(safeYear+1,0,1).getTime(),totalDays=Math.round((Date.UTC(safeYear+1,0,1)-Date.UTC(safeYear,0,1))/86400000),daily=Array.from({length:totalDays},()=>({routes:0,stops:0,locations:0,distance:0,rescues:0,families:new Set()}));
    const entries=items.map(saved=>{const startedAt=timestampValue(saved.startedAt);if(startedAt==null)return null;const date=new Date(startedAt);if(date.getFullYear()!==safeYear)return null;const dayIndex=Math.max(0,Math.min(totalDays-1,Math.floor((Date.UTC(safeYear,date.getMonth(),date.getDate())-Date.UTC(safeYear,0,1))/86400000))),segments=derivedTrackSegments(saved),distance=trackDistance(saved),locations=routeLocations(saved),rescues=routeRescuePhases(saved).length;return{saved,startedAt,dayIndex,segments,distance,locations,rescues};}).filter(Boolean).sort((a,b)=>a.startedAt-b.startedAt);
    entries.forEach(entry=>{const bucket=daily[entry.dayIndex];bucket.routes++;bucket.stops+=entry.saved.stops.length;bucket.locations+=entry.locations;bucket.distance+=entry.distance;bucket.rescues+=entry.rescues;if(entry.saved.routeFamily?.id)bucket.families.add(entry.saved.routeFamily.id);});
    const prefix=[],totals={routes:0,stops:0,locations:0,distance:0,rescues:0,families:new Set()};daily.forEach(bucket=>{totals.routes+=bucket.routes;totals.stops+=bucket.stops;totals.locations+=bucket.locations;totals.distance+=bucket.distance;totals.rescues+=bucket.rescues;bucket.families.forEach(id=>totals.families.add(id));prefix.push({routes:totals.routes,stops:totals.stops,locations:totals.locations,distance:totals.distance,rescues:totals.rescues,families:totals.families.size});});
    return{year:safeYear,start,end,totalDays,entries,daily,prefix};
  }
  function deliveryYearDay(model,perMille){return Math.max(0,Math.min(model.totalDays-1,Math.round(Math.max(0,Math.min(1000,Number(perMille)||0))/1000*(model.totalDays-1))));}

  function routeHeatMoments(items){
    const ordered=items.slice().filter(saved=>timestampValue(saved.startedAt)!=null).sort((a,b)=>Number(a.startedAt)-Number(b.startedAt)),moments=[],add=(saved,type,icon,title,detail,weight=0)=>{if(!saved)return;moments.push({id:`moment-${stableHash(`${saved.id}:${type}`).toString(36)}`,routeId:String(saved.id),timestamp:Number(saved.startedAt)||0,type,icon,title,detail,weight});};if(!ordered.length)return moments;
    add(ordered[0],'first-route','✦','The story began',`${ordered[0].stops.length} stops on your first saved RouteHeat workday.`,10);
    const metrics=[['stops','Most stops',saved=>saved.stops.length,value=>`${value} completed stops`],['locations','Most delivery locations',saved=>routeLocations(saved),value=>`${value} delivery locations`],['distance','Longest recorded roads',saved=>trackDistance(saved),value=>formatDistance(value)],['packages','Largest planned package day',saved=>routePackageStats(saved).total??-1,value=>`${value.toLocaleString()} planned packages`]];
    metrics.forEach(([type,title,valueFor,detailFor])=>{const best=ordered.map(saved=>({saved,value:valueFor(saved)})).filter(item=>Number.isFinite(item.value)&&item.value>0).sort((a,b)=>b.value-a.value||Number(b.saved.startedAt)-Number(a.saved.startedAt))[0];if(best)add(best.saved,`record-${type}`,type==='distance'?'⌁':'↑',title,detailFor(best.value),8);});
    ordered.filter(saved=>routeRescuePhases(saved).length).slice(-6).forEach(saved=>add(saved,'rescue','R','A rescue stayed in one workday',`${routeRescuePhases(saved).length} rescue phase${routeRescuePhases(saved).length===1?'':'s'} · ${saved.stops.length} total stops`,6));
    ordered.filter(saved=>saved.stops.length>=200).slice(-4).forEach(saved=>add(saved,'double-century','200','A 200-stop workday',`${saved.stops.length} stops · ${routeLocations(saved)} delivery locations`,7));
    ordered.forEach(saved=>{const ghost=ghostResultFor(saved);if(ghost?.strongest&&ghost.strongest.changeMs>=120000)add(saved,'ghost-comeback','G','A strong Ghost recovery',`${formatGhostGap(ghost.strongest.changeMs)} gained across stops ${ghost.strongest.startStop}–${ghost.strongest.endStop}`,5);});
    const groups=new Map();ordered.forEach(saved=>{const id=saved.routeFamily?.id;if(!id)return;const group=groups.get(id)||[];group.push(saved);groups.set(id,group);});groups.forEach(group=>{if(group.length>=5){const saved=group.at(-1);add(saved,`family-${saved.routeFamily.id}`,'⌂','A familiar route pattern emerged',`${familyDisplayName(saved.routeFamily)} · ${group.length} saved workdays`,4);}});
    moments.push(...packageSavedMoments(ordered));
    const unique=new Map();moments.forEach(moment=>{if(!unique.has(moment.id))unique.set(moment.id,moment);});return[...unique.values()].sort((a,b)=>b.timestamp-a.timestamp||b.weight-a.weight||a.id.localeCompare(b.id));
  }

  function ghostRivalryModel(items){
    const groups=new Map();items.forEach(saved=>{const result=ghostResultFor(saved);if(!result)return;const ghost=result.ghost,key=String(ghost.routeId||`${ghost.familyId||'history'}:${ghost.date||'unknown'}`),group=groups.get(key)||{id:key,ghostRouteId:ghost.routeId?String(ghost.routeId):null,label:ghost.familyName||`Saved route · ${dateLabel(ghost.date||saved.startedAt)}`,meetings:[],ahead:0,behind:0,even:0,latestAt:0};group.meetings.push({saved,result});group[result.result]++;group.latestAt=Math.max(group.latestAt,Number(saved.startedAt)||0);groups.set(key,group);});return[...groups.values()].map(group=>{const deltas=group.meetings.map(item=>Number(item.result.deltaNow)||0),latest=group.meetings.slice().sort((a,b)=>Number(b.saved.startedAt)-Number(a.saved.startedAt))[0],median=medianNumber(deltas),trend=deltas.length>1?deltas.at(-1)-deltas[0]:0;return{...group,medianDelta:median,trend,latest,meetingsCount:group.meetings.length};}).sort((a,b)=>b.meetingsCount-a.meetingsCount||b.latestAt-a.latestAt);}

  function seasonIdentity(timestamp){const date=new Date(timestamp),month=date.getMonth(),year=date.getFullYear();if(month===11)return{type:'winter',year:year+1,label:`Winter ${year}–${String(year+1).slice(-2)}`};if(month<=1)return{type:'winter',year,label:`Winter ${year-1}–${String(year).slice(-2)}`};if(month<=4)return{type:'spring',year,label:`Spring ${year}`};if(month<=7)return{type:'summer',year,label:`Summer ${year}`};return{type:'fall',year,label:`Fall ${year}`};}
  function personalSeasons(items,year){const safeYear=Math.floor(Number(year)||new Date().getFullYear()),types=['winter','spring','summer','fall'],labels={winter:`Winter ${safeYear-1}–${String(safeYear).slice(-2)}`,spring:`Spring ${safeYear}`,summer:`Summer ${safeYear}`,fall:`Fall ${safeYear}`},buckets=new Map(types.map(type=>[type,[]]));items.forEach(saved=>{const time=timestampValue(saved.startedAt);if(time==null)return;const identity=seasonIdentity(time);if(identity.year===safeYear)buckets.get(identity.type).push(saved);});const summary=type=>{const routes=buckets.get(type),stops=routes.reduce((sum,saved)=>sum+saved.stops.length,0),locations=routes.reduce((sum,saved)=>sum+routeLocations(saved),0),active=routes.reduce((sum,saved)=>sum+activeMs(saved,saved.endedAt||Date.now()),0),distance=routes.reduce((sum,saved)=>sum+trackDistance(saved),0),rescues=routes.reduce((sum,saved)=>sum+routeRescuePhases(saved).length,0),packages=routes.map(routePackageStats).filter(item=>item.total!=null),packageTotal=packages.reduce((sum,item)=>sum+item.total,0);return{type,label:labels[type],routes,routeCount:routes.length,stops,locations,active,distance,rescues,pace:stops&&active?pace(active/stops):0,packageTotal,packageCoverage:packages.length};};return{year:safeYear,seasons:types.map(summary)};}

  function familyProfileModel(items,familyId){const groups=new Map();items.forEach(saved=>{const id=saved.routeFamily?.id;if(!id)return;const group=groups.get(id)||[];group.push(saved);groups.set(id,group);});let id=familyId&&groups.has(String(familyId))?String(familyId):[...groups.entries()].sort((a,b)=>b[1].length-a[1].length||Math.max(...b[1].map(saved=>saved.startedAt))-Math.max(...a[1].map(saved=>saved.startedAt)))[0]?.[0];if(!id)return null;const routes=groups.get(id).slice().sort((a,b)=>Number(a.startedAt)-Number(b.startedAt)),family=routes.at(-1).routeFamily,stops=routes.reduce((sum,saved)=>sum+saved.stops.length,0),locations=routes.reduce((sum,saved)=>sum+routeLocations(saved),0),active=routes.reduce((sum,saved)=>sum+activeMs(saved,saved.endedAt||Date.now()),0),distance=routes.reduce((sum,saved)=>sum+trackDistance(saved),0),rescues=routes.reduce((sum,saved)=>sum+routeRescuePhases(saved).length,0),paces=routes.map(saved=>{const duration=activeMs(saved,saved.endedAt||Date.now());return saved.stops.length&&duration?pace(duration/saved.stops.length):0;}).filter(Boolean),medianPace=medianNumber(paces),packageRows=routes.map(routePackageStats).filter(item=>item.total!=null),packages=packageRows.reduce((sum,item)=>sum+item.total,0),recent=paces.slice(-Math.max(1,Math.ceil(paces.length/2))),earlier=paces.slice(0,Math.floor(paces.length/2)),trend=recent.length&&earlier.length?medianNumber(recent)-medianNumber(earlier):0,representative=routes.slice().sort((a,b)=>Math.abs(a.stops.length-stops/routes.length)-Math.abs(b.stops.length-stops/routes.length))[0];return{id,family,name:familyDisplayName(family),routes,stops,locations,active,distance,rescues,medianPace,packages,packageCoverage:packageRows.length,trend,representative,firstAt:Number(routes[0].startedAt),latestAt:Number(routes.at(-1).startedAt),otherFamilies:[...groups.entries()].filter(([other])=>other!==id).map(([other,values])=>({id:other,name:familyDisplayName(values.at(-1).routeFamily),routes:values.length})).sort((a,b)=>b.routes-a.routes)};}
  function deliveryAreaProfileTrackPairInside(first,second,area,definitions){
    if(!first||!second)return false;const midpoint={lat:(first.lat+second.lat)/2,lng:(first.lng+second.lng)/2,locationSource:'gps'},samples=[first,midpoint,second];if(samples.some(point=>!deliveryAreaPointInPolygon(point,area.polygon)||deliveryAreaMatch({...point,locationSource:'gps'},definitions)?.area.id!==area.id))return false;const latitude=(first.lat+second.lat)/2,start=deliveryAreaProjection(first,latitude),end=deliveryAreaProjection(second,latitude);return!(definitions||[]).some(definition=>definition.polygon.some((point,index)=>deliveryAreaSegmentsIntersect(start,end,deliveryAreaProjection(point,latitude),deliveryAreaProjection(definition.polygon[(index+1)%definition.polygon.length],latitude))));
  }
  function deliveryAreaProfileTrackSegments(saved,area,definitions){
    const slots=trackPointSlots(saved),breaks=new Set(trackBreakIndices(saved)),segments=[];let current=[];const flush=()=>{if(current.length>1)segments.push(current);current=[];};for(let index=1;index<slots.length;index++){const first=slots[index-1],second=slots[index];if(!first||!second||breaks.has(index)||!deliveryAreaProfileTrackPairInside(first,second,area,definitions)){flush();continue;}if(!current.length)current.push(first);current.push(second);}flush();return segments;
  }
  function deliveryAreaProfileModel(items,areaId=null){
    const definitions=deliveryAreaDefinitions();if(!definitions.length)return null;const rowsByArea=new Map(definitions.map(area=>[area.id,{area,entries:[],stops:0,locations:0}]));(items||[]).forEach(saved=>{const breakdown=deliveryAreaBreakdown(saved,definitions);definitions.forEach(area=>{const assignments=breakdown.assignments,selected=(saved.stops||[]).map((stop,index)=>({stop,index,assignment:assignments[index]})).filter(item=>item.assignment?.areaId===area.id&&item.assignment.match==='inside'),stops=selected.map(item=>item.stop);if(!stops.length)return;const locations=stops.reduce((sum,stop)=>sum+stopLocations(stop),0),segmentPaces=selected.map(item=>{if(item.index<1||assignments[item.index-1]?.areaId!==area.id||assignments[item.index-1]?.match!=='inside')return 0;const previous=saved.stops[item.index-1],phase=deliveryAreaPhaseForStop(saved,item.stop),previousPhase=deliveryAreaPhaseForStop(saved,previous);if(phase.id!==previousPhase.id)return 0;const interval=Number(item.stop.segmentMs)||Number(item.stop.timestamp)-Number(previous.timestamp);return interval>0?pace(interval):0;}).filter(value=>value>0),rate=medianNumber(segmentPaces),segments=deliveryAreaProfileTrackSegments(saved,area,definitions),distance=segments.reduce((sum,segment)=>{for(let index=1;index<segment.length;index++)sum+=distanceM(segment[index-1],segment[index]);return sum;},0),rescuePhases=new Set(stops.map(stop=>deliveryAreaPhaseForStop(saved,stop)).filter(phase=>phase.type==='rescue').map(phase=>phase.id)),entry={saved,stops,locations,rate,segments,distance,rescues:rescuePhases.size,firstAt:Math.min(...stops.map(stop=>Number(stop.timestamp)||Number(saved.startedAt)||0)),latestAt:Math.max(...stops.map(stop=>Number(stop.timestamp)||Number(saved.startedAt)||0))},row=rowsByArea.get(area.id);row.entries.push(entry);row.stops+=stops.length;row.locations+=locations;});});
    const ranked=[...rowsByArea.values()].sort((first,second)=>second.stops-first.stops||second.locations-first.locations||deliveryAreaSort(first.area,second.area)),requested=areaId?rowsByArea.get(String(areaId)):null,row=requested||ranked[0];if(!row)return null;const entries=row.entries.sort((first,second)=>first.firstAt-second.firstAt),paces=entries.map(entry=>entry.rate).filter(value=>value>0),half=Math.floor(paces.length/2),earlier=paces.slice(0,half),recent=paces.slice(Math.max(0,half)),trend=earlier.length&&recent.length?medianNumber(recent)-medianNumber(earlier):0,distance=entries.reduce((sum,entry)=>sum+entry.distance,0),rescues=entries.reduce((sum,entry)=>sum+entry.rescues,0),otherAreas=ranked.filter(item=>item.area.id!==row.area.id&&item.stops>0).map(item=>({id:item.area.id,name:item.area.name,routes:item.entries.length,stops:item.stops}));return{id:row.area.id,area:row.area,name:row.area.name,entries,routes:entries.map(entry=>entry.saved),stops:row.stops,locations:row.locations,medianPace:medianNumber(paces),paceSamples:paces.length,trend,distance,rescues,firstAt:entries[0]?.firstAt||null,latestAt:entries.at(-1)?.latestAt||null,otherAreas};
  }

  function timeBreakdown(saved){
    const start=timestampValue(saved?.startedAt)||0,end=Math.max(start,timestampValue(saved?.endedAt)||Date.now()),wall=Math.max(0,end-start),whole=wall?[[start,end]]:[],breakIntervals=(saved?.pauses||[]).map(pause=>clampInterval(pause.startedAt,pause.endedAt||end,start,end)).filter(Boolean),serviceRows=(saved?.stops||[]).map(stop=>({stop,estimate:stopServiceEstimate(saved,stop)})).filter(item=>item.estimate),serviceIntervals=serviceRows.map(item=>{const timestamp=Number(item.stop.timestamp),duration=Math.max(0,Number(item.estimate.ms)||0);return clampInterval(timestamp-duration,timestamp,start,end);}).filter(Boolean),transitionIntervals=routeRescuePhases(saved).map(phase=>{const first=saved.stops.find(stop=>stop.phaseId===phase.id),from=Number(phase.startedAt),to=Number(first?.timestamp);return to-from<=7200000?clampInterval(from,to,start,end):null;}).filter(Boolean),slots=trackPointSlots(saved),breaks=new Set(trackBreakIndices(saved)),movementIntervals=[];
    for(let index=1;index<slots.length;index++){const first=slots[index-1],second=slots[index];if(!first||!second||breaks.has(index))continue;const from=Number(first.timestamp),to=Number(second.timestamp),duration=to-from;if(!Number.isFinite(duration)||duration<=0||duration>600000)continue;const speed=distanceM(first,second)/(duration/1000);if(speed>=.8&&speed<=70){const interval=clampInterval(from,to,start,end);if(interval)movementIntervals.push(interval);}}
    const breaksMerged=mergeIntervals(breakIntervals),service=subtractIntervals(serviceIntervals,breaksMerged),transition=subtractIntervals(transitionIntervals,[...breaksMerged,...service]),drive=subtractIntervals(movementIntervals,[...breaksMerged,...service,...transition]),classified=[...breaksMerged,...service,...transition,...drive],unclassified=subtractIntervals(whole,classified),segments=[{kind:'drive',label:'Recorded movement',ms:intervalDuration(drive)},{kind:'service',label:'Estimated service',ms:intervalDuration(service)},{kind:'break',label:'Saved breaks',ms:intervalDuration(breaksMerged)},{kind:'transition',label:'Rescue transfer',ms:intervalDuration(transition)},{kind:'unclassified',label:'Unclassified',ms:intervalDuration(unclassified)}];return{wall,segments,serviceCoverage:serviceRows.length,totalStops:saved?.stops?.length||0,gpsPoints:slots.filter(Boolean).length,gpsSlots:slots.length,intervals:{drive,service,break:breaksMerged,transition,unclassified}};
  }

  function storyModels(items){const key=routeHistoryKey(items);if(storyAnalyticsCache.key===key)return storyAnalyticsCache.value;const value={moments:routeHeatMoments(items),rivalries:ghostRivalryModel(items),family:familyProfileModel(items,null)};storyAnalyticsCache={key,value};return value;}
  function storyEmpty(icon,title,detail){return`<div class="story-empty"><span aria-hidden="true">${icon}</span><h3>${title}</h3><p>${detail}</p></div>`;}
  function renderStoryPreviews(items){const models=storyModels(items),preview=$('#momentsPreviewList'),summary=$('#momentsPreviewSummary');if(summary)summary.textContent=models.moments.length?`${models.moments.length} personal moment${models.moments.length===1?'':'s'} found across your own saved workdays.`:'Complete more routes to reveal personal moments.';if(preview)preview.innerHTML=models.moments.slice(0,2).map(moment=>`<span><b>${escapeHtml(moment.title)}</b><small>${escapeHtml(dateLabel(moment.timestamp))}</small></span>`).join('');const yearSummary=$('#deliveryYearPreviewSummary');if(yearSummary){const latest=items.map(saved=>timestampValue(saved.startedAt)).filter(time=>time!=null).sort((a,b)=>b-a)[0],year=latest?new Date(latest).getFullYear():new Date().getFullYear(),count=items.filter(saved=>{const time=timestampValue(saved.startedAt);return time!=null&&new Date(time).getFullYear()===year;}).length;yearSummary.textContent=count?`${count} saved route${count===1?'':'s'} ready to unfold across ${year}.`:'Finish a route to begin your private Delivery Year.';}}

  function openSimpleStoryModal(id,closeId,focusStore){const modal=$(`#${id}`);if(!modal)return null;focusStore.value=document.activeElement;modal.classList.add('open');modal.setAttribute('aria-hidden','false');setTimeout(()=>$(closeId)?.focus(),0);return modal;}
  function closeSimpleStoryModal(id,focusStore){const modal=$(`#${id}`);if(!modal)return;modal.classList.remove('open');modal.setAttribute('aria-hidden','true');const focus=focusStore.value;focusStore.value=null;if(focus?.isConnected)setTimeout(()=>focus.focus(),0);}
  function openMoments(){const items=routes(),moments=storyModels(items).moments,list=$('#momentsList');momentsReturnFocus=document.activeElement;if(list)list.innerHTML=moments.length?moments.map(moment=>`<button type="button" class="routeheat-moment" data-moment-id="${escapeHtml(moment.id)}" data-route-id="${escapeHtml(moment.routeId)}"><span aria-hidden="true">${escapeHtml(moment.icon)}</span><span><b>${escapeHtml(moment.title)}</b><small>${escapeHtml(moment.detail)} · ${escapeHtml(dateLabel(moment.timestamp))}</small></span><span aria-hidden="true">›</span></button>`).join(''):storyEmpty('✦','Your story is still forming','Moments appear after more finished routes.');$('#momentsSummary').textContent=moments.length?`${moments.length} meaningful point${moments.length===1?'':'s'} from your private route history.`:'Meaningful moments found only in your own saved workdays.';const modal=$('#momentsModal');modal.classList.add('open');modal.setAttribute('aria-hidden','false');setTimeout(()=>$('#closeMoments').focus(),0);}
  function closeMoments(restore=true){const modal=$('#momentsModal');modal.classList.remove('open');modal.setAttribute('aria-hidden','true');const focus=momentsReturnFocus;momentsReturnFocus=null;if(restore&&focus?.isConnected)setTimeout(()=>focus.focus(),0);}
  function openGhostRivalry(){const rivalries=ghostRivalryModel(routes()),total=rivalries.reduce((sum,item)=>sum+item.meetingsCount,0),ahead=rivalries.reduce((sum,item)=>sum+item.ahead,0),even=rivalries.reduce((sum,item)=>sum+item.even,0);rivalryReturnFocus=document.activeElement;$('#ghostRivalryMetrics').innerHTML=`<div><span>PRIVATE REMATCHES</span><b>${total}</b><small>Your history only</small></div><div><span>PAST ROUTES MET</span><b>${rivalries.length}</b><small>Real saved references</small></div><div><span>AHEAD FINISHES</span><b>${ahead}</b><small>Same-stop comparison</small></div><div><span>EVEN FINISHES</span><b>${even}</b><small>Within 10 seconds</small></div>`;$('#ghostRivalryList').innerHTML=rivalries.length?rivalries.map(item=>`<button type="button" class="ghost-rivalry-row" data-ghost-route-id="${escapeHtml(item.ghostRouteId||item.id)}" data-route-id="${escapeHtml(String(item.latest.saved.id))}"><span aria-hidden="true">G</span><span><b>${escapeHtml(item.label)}</b><small>${item.meetingsCount} meeting${item.meetingsCount===1?'':'s'} · ${item.ahead} ahead · ${item.even} even · ${item.behind} behind</small></span><span>${formatGhostGap(item.medianDelta)}</span></button>`).join(''):storyEmpty('G','No private rematches yet','Enable Ghost Run on comparable saved routes to build this history.');$('#ghostRivalrySummary').textContent=total?`${total} private rematch${total===1?'':'es'} against your own saved routes.`:'Private rematches against comparable routes from your own history.';const modal=$('#ghostRivalryModal');modal.classList.add('open');modal.setAttribute('aria-hidden','false');setTimeout(()=>$('#closeGhostRivalry').focus(),0);}
  function closeGhostRivalry(restore=true){const modal=$('#ghostRivalryModal');modal.classList.remove('open');modal.setAttribute('aria-hidden','true');const focus=rivalryReturnFocus;rivalryReturnFocus=null;if(restore&&focus?.isConnected)setTimeout(()=>focus.focus(),0);}
  function seasonYears(items){const years=new Set([new Date().getFullYear()]);items.forEach(saved=>{const time=timestampValue(saved.startedAt);if(time==null)return;years.add(seasonIdentity(time).year);});return[...years].sort((a,b)=>b-a);}
  function renderSeasons(){const items=routes(),model=personalSeasons(items,activeSeasonYear),maxStops=Math.max(1,...model.seasons.map(item=>item.stops)),totalRoutes=model.seasons.reduce((sum,item)=>sum+item.routeCount,0),totalStops=model.seasons.reduce((sum,item)=>sum+item.stops,0);$('#seasonSummary').textContent=`${totalRoutes} route${totalRoutes===1?'':'s'} and ${totalStops} stops across the ${model.year} seasonal cycle.`;$('#seasonMetrics').innerHTML=model.seasons.map(item=>`<div><span>${item.type.toUpperCase()}</span><b>${item.stops}</b><small>${item.routeCount} routes · ${item.pace?`${item.pace.toFixed(1)}/hr`:'—'}</small></div>`).join('');const width=360,height=170,bar=54,gap=28,baseline=145;$('#seasonChart').setAttribute('aria-label',model.seasons.map(item=>`${item.label}: ${item.stops} stops`).join('. '));$('#seasonChart').innerHTML=`<svg viewBox="0 0 ${width} ${height}" aria-hidden="true">${model.seasons.map((item,index)=>{const h=Math.max(2,item.stops/maxStops*112),x=26+index*(bar+gap),y=baseline-h;return`<rect x="${x}" y="${y.toFixed(1)}" width="${bar}" height="${h.toFixed(1)}" rx="9" fill="${['#69a7ff','#22e38d','#ffc857','#aa8cff'][index]}" opacity=".78"/><text x="${x+bar/2}" y="${baseline+16}" text-anchor="middle" fill="currentColor" font-size="9">${item.type.slice(0,3).toUpperCase()}</text><text x="${x+bar/2}" y="${Math.max(12,y-5)}" text-anchor="middle" fill="currentColor" font-size="9">${item.stops}</text>`;}).join('')}</svg>`;$('#seasonList').innerHTML=model.seasons.map(item=>`<article class="season-card"><span aria-hidden="true">${{winter:'❄',spring:'✦',summer:'☀',fall:'◒'}[item.type]}</span><span><b>${item.label}</b><small>${item.routeCount} routes · ${item.locations} locations · ${formatDistance(item.distance)} recorded</small></span><span>${item.pace?`${item.pace.toFixed(1)}/hr`:'—'}</span></article>`).join('');}
  function openSeasons(){const years=seasonYears(routes()),select=$('#seasonYearSelect');seasonsReturnFocus=document.activeElement;select.replaceChildren(...years.map(year=>{const option=document.createElement('option');option.value=String(year);option.textContent=String(year);return option;}));activeSeasonYear=years.includes(activeSeasonYear)?activeSeasonYear:years[0];select.value=String(activeSeasonYear);renderSeasons();const modal=$('#seasonsModal');modal.classList.add('open');modal.setAttribute('aria-hidden','false');setTimeout(()=>$('#closeSeasons').focus(),0);}
  function closeSeasons(restore=true){const modal=$('#seasonsModal');modal.classList.remove('open');modal.setAttribute('aria-hidden','true');const focus=seasonsReturnFocus;seasonsReturnFocus=null;if(restore&&focus?.isConnected)setTimeout(()=>focus.focus(),0);}
  function addOpenStreetMapTiles(target,{onLoad=null,onError=null}={}){const layer=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'});if(typeof onLoad==='function')layer.on('load',onLoad);if(typeof onError==='function')layer.on('tileerror',onError);const added=layer.addTo(target);queueMicrotask(()=>pitStopsController?.refreshMaps());return added;}
  function fitPointList(target,points,padding=[28,28]){const safe=points.filter(point=>Array.isArray(point)&&validMapPoint({lat:point[0],lng:point[1]}));if(safe.length>1)target.fitBounds(safe,{padding});else if(safe.length===1)target.setView(safe[0],15);else target.setView(defaultCenter,10);}
  const deliveryAreaMapColor=value=>/^#[0-9a-f]{6}$/i.test(String(value||''))?String(value).toLowerCase():'#22e38d';
  function deliveryAreaBoundaryPoints(definitions=deliveryAreaDefinitions()){return(definitions||[]).flatMap(raw=>{const area=normalizeDeliveryAreaDefinition(raw);return area?area.polygon.map(point=>[point.lat,point.lng]):[];});}
  function renderDeliveryAreaMapLegend(definitions=deliveryAreaDefinitions()){
    const legend=$('#deliveryAreaMapLegend');if(!legend)return;const areas=(definitions||[]).map(raw=>normalizeDeliveryAreaDefinition(raw)).filter(Boolean).sort(deliveryAreaSort);legend.hidden=!areas.length||!heatAreasVisible;legend.replaceChildren(...areas.map((area,index)=>{const item=document.createElement('span');item.setAttribute('role','listitem');item.style.setProperty('--area-color',deliveryAreaMapColor(area.color));item.textContent=`${area.name} · priority ${areas.length-index}`;return item;}));
  }
  function drawDeliveryAreaBoundaries(targetMap,targetLayer,{definitions=deliveryAreaDefinitions(),activeId=null,interactive=false,fillOpacity=.1,weight=2}={}){
    if(!targetMap||!targetLayer||!window.L)return[];targetLayer.clearLayers();const areas=(definitions||[]).map(raw=>normalizeDeliveryAreaDefinition(raw)).filter(Boolean).sort(deliveryAreaSort),points=[];
    areas.slice().reverse().forEach(area=>{const coords=area.polygon.map(point=>[point.lat,point.lng]),active=String(area.id)===String(activeId||''),color=deliveryAreaMapColor(area.color);points.push(...coords);const polygon=L.polygon(coords,{className:`delivery-area-boundary${active?' active':''}`,color,weight:active?Math.max(4,weight+1):weight,opacity:active?1:.76,fillColor:color,fillOpacity:active?Math.max(.18,fillOpacity):fillOpacity,interactive,smoothFactor:.6}).addTo(targetLayer);if(interactive)polygon.bindTooltip(`${escapeHtml(area.name)} · saved Delivery Area`,{sticky:true});});return points;
  }
  function redrawDeliveryAreaMapOverlays(){
    const definitions=deliveryAreaDefinitions();drawDeliveryAreaBoundaries(map,deliveryAreaLiveLayer,{definitions});drawDeliveryAreaBoundaries(historyMap,deliveryAreaHistoryLayer,{definitions,interactive:true});drawDeliveryAreaBoundaries(reportMap,deliveryAreaReportLayer,{definitions});drawDeliveryAreaBoundaries(zoneMap,deliveryAreaHeatLayer,{definitions,interactive:true,fillOpacity:.08});renderDeliveryAreaMapLegend(definitions);if(deliveryAreaMap)renderDeliveryAreaDraftMap();
  }
  function deliveryAreaEditorFocusPoints(){
    const draft=deliveryAreaEditorDraft(),polygon=(draft?.polygon||[]).filter(validMapPoint).map(point=>[point.lat,point.lng]),samples=(draft?.sourcePoints||[]).filter(validMapPoint).map(point=>[point.lat,point.lng]);if(polygon.length)return polygon;if(samples.length)return samples;const current=normalizedMapPoint(lastKnownPosition);if(current)return[[current.lat,current.lng]];const active=(route?.stops||[]).filter(validMapPoint).slice(-80).map(point=>[Number(point.lat),Number(point.lng)]);if(active.length)return active;const recent=routes().slice(0,4).flatMap(saved=>(saved.stops||[]).filter(validMapPoint).map(point=>[Number(point.lat),Number(point.lng)]));return recent;
  }
  function fitDeliveryAreaEditorMap(){if(!deliveryAreaMap)return;const points=deliveryAreaEditorFocusPoints();if(points.length>1)deliveryAreaMap.fitBounds(points,{padding:[34,34],maxZoom:16,animate:false});else if(points.length===1)deliveryAreaMap.setView(points[0],16,{animate:false});else deliveryAreaMap.setView(defaultCenter,10,{animate:false});}
  function deliveryAreaVertexIcon(index,color){const icon=L.divIcon({className:index===0?'delivery-area-first-vertex':'delivery-area-vertex-icon',html:'',iconSize:index===0?[22,22]:[18,18],iconAnchor:index===0?[11,11]:[9,9]});icon.options.areaColor=color;return icon;}
  function renderDeliveryAreaDraftMap({fit=false}={}){
    if(!deliveryAreaMap||!deliveryAreaMapBackgroundLayer||!deliveryAreaDraftLayer||!window.L)return;const draft=deliveryAreaEditorDraft(),definitions=deliveryAreaDefinitions().filter(area=>area.id!==draft?.id);drawDeliveryAreaBoundaries(deliveryAreaMap,deliveryAreaMapBackgroundLayer,{definitions,interactive:false,fillOpacity:.055,weight:2});deliveryAreaDraftLayer.clearLayers();if(!draft){if(fit)fitDeliveryAreaEditorMap();return;}const color=deliveryAreaMapColor(draft.color),points=(draft.polygon||[]).map(normalizedMapPoint).filter(Boolean),coords=points.map(point=>[point.lat,point.lng]);
    (draft.sourcePoints||[]).map(normalizedMapPoint).filter(Boolean).slice(0,160).forEach(point=>L.circleMarker([point.lat,point.lng],{radius:2,color:'#ffffff',weight:1,fillColor:color,fillOpacity:.38,opacity:.48,interactive:false}).addTo(deliveryAreaDraftLayer));
    if(coords.length>1){if(draft.closed&&coords.length>=3)L.polygon(coords,{className:'delivery-area-boundary active',color,weight:4,opacity:1,fillColor:color,fillOpacity:.18,smoothFactor:.4}).addTo(deliveryAreaDraftLayer);else{L.polyline(coords,{className:'delivery-area-boundary active',color,weight:4,opacity:1,lineJoin:'round'}).addTo(deliveryAreaDraftLayer);if(coords.length>=3)L.polyline([coords.at(-1),coords[0]],{color,weight:3,opacity:.72,dashArray:'5 7',interactive:false}).addTo(deliveryAreaDraftLayer);}}
    points.forEach((point,index)=>{const marker=L.marker([point.lat,point.lng],{icon:deliveryAreaVertexIcon(index,color),draggable:true,keyboard:true,bubblingMouseEvents:false,title:index===0?'First corner · tap to finish outline':`Corner ${index+1} · drag to adjust`,alt:`Delivery Area corner ${index+1}`,zIndexOffset:900+index}).addTo(deliveryAreaDraftLayer),paint=()=>{const element=marker.getElement();if(element)element.style.setProperty('background-color',color);};paint();marker.on('add',paint);marker.on('click',event=>{if(event.originalEvent)L.DomEvent.stopPropagation(event.originalEvent);if(index===0&&!deliveryAreaDraft?.closed&&(deliveryAreaDraft?.polygon?.length||0)>=3)finishDeliveryAreaPolygon();});marker.on('dragend',()=>{const moved=normalizedMapPoint(marker.getLatLng());if(!moved||!deliveryAreaDraft)return;const next=(deliveryAreaDraft.polygon||[]).map(item=>({lat:item.lat,lng:item.lng}));next[index]={lat:moved.lat,lng:moved.lng};setDeliveryAreaDraftPolygon(next,{closed:!!deliveryAreaDraft.closed});});});if(fit)fitDeliveryAreaEditorMap();
  }
  function initDeliveryAreaMap(){
    const modal=$('#deliveryAreasModal');if(!modal)return;const generation=++deliveryAreaMapGeneration;clearTimeout(deliveryAreaMapInitTimer);deliveryAreaMapInitTimer=setTimeout(()=>{if(generation!==deliveryAreaMapGeneration||!modal.classList.contains('open'))return;if(!window.L){const status=$('#deliveryAreaMapStatus');if(status)status.textContent='Map unavailable offline · saved Areas and route totals are unchanged';return;}if(deliveryAreaMap)deliveryAreaMap.remove();deliveryAreaMap=L.map('deliveryAreaMap',{zoomControl:true,attributionControl:true,preferCanvas:true,doubleClickZoom:false}).setView(defaultCenter,10);addOpenStreetMapTiles(deliveryAreaMap);deliveryAreaMapBackgroundLayer=L.layerGroup().addTo(deliveryAreaMap);deliveryAreaDraftLayer=L.layerGroup().addTo(deliveryAreaMap);deliveryAreaMap.on('click',event=>{if(!deliveryAreaDraft)beginDeliveryAreaDraft();if(deliveryAreaDraft.closed){toast('Undo or clear a point before extending this finished outline');return;}if((deliveryAreaDraft.polygon?.length||0)>=DELIVERY_AREA_VERTEX_LIMIT){toast(`Delivery Areas support up to ${DELIVERY_AREA_VERTEX_LIMIT} corners`);return;}const point=normalizedMapPoint(event.latlng);if(!point)return;setDeliveryAreaDraftPolygon([...(deliveryAreaDraft.polygon||[]),{lat:point.lat,lng:point.lng}],{closed:false});});applyMapTheme();renderDeliveryAreaDraftMap({fit:true});setTimeout(()=>deliveryAreaMap?.invalidateSize({pan:false}),60);},70);
  }
  function destroyDeliveryAreaMap(){clearTimeout(deliveryAreaMapInitTimer);deliveryAreaMapInitTimer=null;deliveryAreaMapGeneration++;if(deliveryAreaMap){deliveryAreaMap.remove();deliveryAreaMap=null;}deliveryAreaMapBackgroundLayer=null;deliveryAreaDraftLayer=null;}
  function undoDeliveryAreaVertex(){if(!deliveryAreaDraft?.polygon?.length)return;setDeliveryAreaDraftPolygon(deliveryAreaDraft.polygon.slice(0,-1),{closed:false});}
  function clearDeliveryAreaPolygon(){if(!deliveryAreaDraft)return;setDeliveryAreaDraftPolygon([],{closed:false});}
  function finishDeliveryAreaPolygon(){if(!deliveryAreaDraft)return;const issue=deliveryAreaPolygonIssue(deliveryAreaDraft.polygon);if(issue){toast(issue);return;}setDeliveryAreaDraftPolygon(deliveryAreaDraft.polygon,{closed:true});toast('Outline finished · review the name and save');}
  function saveDeliveryAreaDraft(){try{if(!deliveryAreaDraft?.closed){toast('Finish the outline before saving');return;}const saved=commitDeliveryAreaDraft();renderDeliveryAreasManager();selectDeliveryAreaForEditing(saved.id);renderDeliveryAreaDraftMap({fit:true});}catch(error){toast(error?.message||'Could not save this Delivery Area');if(!normalizeBoundedText($('#deliveryAreaName')?.value,'',40))$('#deliveryAreaName')?.focus();}}
  function deliveryYearRoutePoints(entry){const track=entry.segments.flatMap(segment=>segment.map(point=>[point.lat,point.lng]));return track.length?track:(entry.saved.stops||[]).filter(validMapPoint).map(stop=>[Number(stop.lat),Number(stop.lng)]);}
  function drawDeliveryYearEntry(entry,layer,highlight=false){const palette=mapPalette(),color=entry.rescues?palette.rescue:palette.trail;if(entry.segments.some(segment=>segment.length>1))entry.segments.forEach(segment=>{if(segment.length>1)L.polyline(segment.map(point=>[point.lat,point.lng]),{color,weight:highlight?5:3,opacity:highlight?.9:.24,lineJoin:'round',interactive:false}).addTo(layer);});else(entry.saved.stops||[]).filter(validMapPoint).forEach(stop=>L.circleMarker([stop.lat,stop.lng],{radius:highlight?4:2,color,weight:1,fillColor:palette.stop,fillOpacity:highlight?.85:.3,interactive:false}).addTo(layer));}
  function renderDeliveryYear(perMille,{force=false}={}){const model=deliveryYearModelState,scrubber=$('#deliveryYearScrubber');if(!model)return;const day=deliveryYearDay(model,perMille),date=new Date(model.year,0,day+1),desired=model.entries.filter(entry=>entry.dayIndex<=day),metrics=model.prefix[day]||{routes:0,stops:0,locations:0,distance:0,rescues:0,families:0};if(scrubber){scrubber.value=String(Math.round(day/Math.max(1,model.totalDays-1)*1000));scrubber.setAttribute('aria-valuetext',`${dateLabel(date.getTime())} · ${metrics.routes} routes shown`);}$('#deliveryYearDate').textContent=dateLabel(date.getTime());$('#deliveryYearStatus').textContent=deliveryYearPlaying?'Playing private route history':`${desired.length} route${desired.length===1?'':'s'} through this date`;$('#deliveryYearMetrics').innerHTML=`<div><span>ROUTES / DAYS</span><b>${metrics.routes} / ${new Set(desired.map(entry=>entry.dayIndex)).size}</b><small>Through ${date.toLocaleDateString([],{month:'short',day:'numeric'})}</small></div><div><span>STOPS / LOC.</span><b>${metrics.stops} / ${metrics.locations}</b><small>GPS-less stops included</small></div><div><span>RECORDED ROADS</span><b>${formatDistance(metrics.distance)}</b><small>Trusted segments only</small></div><div><span>ROUTE PATTERNS / RESCUES</span><b>${metrics.families} / ${metrics.rescues}</b><small>Private history</small></div>`;document.querySelectorAll('#deliveryYearChapters .delivery-year-chapter').forEach(button=>button.classList.toggle('active',Number(button.dataset.day)<=day&&(!button.nextElementSibling||Number(button.nextElementSibling.dataset.day)>day)));if(!deliveryYearMap||!deliveryYearLayers)return;if(force||day<(deliveryYearLayers.day??-1)){deliveryYearLayers.routes.clearLayers();deliveryYearLayers.drawn=0;}while(deliveryYearLayers.drawn<desired.length){drawDeliveryYearEntry(desired[deliveryYearLayers.drawn],deliveryYearLayers.routes,false);deliveryYearLayers.drawn++;}deliveryYearLayers.active.clearLayers();model.entries.filter(entry=>entry.dayIndex===day).forEach(entry=>drawDeliveryYearEntry(entry,deliveryYearLayers.active,true));deliveryYearLayers.day=day;}
  function renderDeliveryYearChapters(model){const container=$('#deliveryYearChapters');container.replaceChildren(...Array.from({length:12},(_,month)=>{const button=document.createElement('button'),day=Math.max(0,Math.round((Date.UTC(model.year,month,1)-Date.UTC(model.year,0,1))/86400000));button.type='button';button.className='delivery-year-chapter';button.dataset.day=String(day);button.dataset.permille=String(Math.round(day/Math.max(1,model.totalDays-1)*1000));button.textContent=new Intl.DateTimeFormat([],{month:'short'}).format(new Date(model.year,month,1));return button;}));}
  function setDeliveryYear(value){clearTimeout(deliveryYearTimer);deliveryYearPlaying=false;$('#deliveryYearPlay').innerHTML='<span aria-hidden="true">▶</span> Play';renderDeliveryYear(value);}
  function playDeliveryYear(){if(!deliveryYearModelState)return;if(deliveryYearPlaying){clearTimeout(deliveryYearTimer);deliveryYearPlaying=false;$('#deliveryYearPlay').innerHTML='<span aria-hidden="true">▶</span> Play';renderDeliveryYear($('#deliveryYearScrubber').value);return;}let value=Number($('#deliveryYearScrubber').value)||0;if(value>=1000)value=0;deliveryYearPlaying=true;$('#deliveryYearPlay').innerHTML='<span aria-hidden="true">Ⅱ</span> Pause';const step=()=>{if(!deliveryYearPlaying)return;value=Math.min(1000,value+8);renderDeliveryYear(value);if(value>=1000){deliveryYearPlaying=false;$('#deliveryYearPlay').innerHTML='<span aria-hidden="true">↻</span> Replay';$('#deliveryYearStatus').textContent='Delivery Year complete';return;}deliveryYearTimer=setTimeout(step,65);};renderDeliveryYear(value,{force:value===0});deliveryYearTimer=setTimeout(step,120);}
  function openDeliveryYear(){const items=routes(),years=[...new Set(items.map(saved=>timestampValue(saved.startedAt)).filter(time=>time!=null).map(time=>new Date(time).getFullYear()))].sort((a,b)=>b-a),select=$('#deliveryYearSelect');deliveryYearReturnFocus=document.activeElement;if(!years.length)years.push(new Date().getFullYear());select.replaceChildren(...years.map(year=>{const option=document.createElement('option');option.value=String(year);option.textContent=String(year);return option;}));const year=years[0];select.value=String(year);deliveryYearModelState=deliveryYearModel(items,year);renderDeliveryYearChapters(deliveryYearModelState);const modal=$('#deliveryYearModal');modal.classList.add('open');modal.setAttribute('aria-hidden','false');$('#deliveryYearSummary').textContent=deliveryYearModelState.entries.length?`${deliveryYearModelState.entries.length} saved route${deliveryYearModelState.entries.length===1?'':'s'} ready to unfold in calendar order.`:'No finished routes were saved in this year.';const generation=++deliveryYearGeneration;setTimeout(()=>{if(generation!==deliveryYearGeneration||!modal.classList.contains('open'))return;if(!window.L){$('#deliveryYearStatus').textContent='Map unavailable offline · year totals are still ready';renderDeliveryYear(1000);return;}if(deliveryYearMap)deliveryYearMap.remove();deliveryYearMap=L.map('deliveryYearMap',{zoomControl:true,attributionControl:true}).setView(defaultCenter,10);addOpenStreetMapTiles(deliveryYearMap);deliveryYearLayers={routes:L.layerGroup().addTo(deliveryYearMap),active:L.layerGroup().addTo(deliveryYearMap),drawn:0,day:-1};applyMapTheme();const allPoints=deliveryYearModelState.entries.flatMap(deliveryYearRoutePoints);fitPointList(deliveryYearMap,allPoints);renderDeliveryYear(1000,{force:true});setTimeout(()=>deliveryYearMap?.invalidateSize(),50);},70);setTimeout(()=>$('#closeDeliveryYear').focus(),0);}
  function changeDeliveryYear(year){deliveryYearModelState=deliveryYearModel(routes(),year);renderDeliveryYearChapters(deliveryYearModelState);if(deliveryYearLayers){deliveryYearLayers.routes.clearLayers();deliveryYearLayers.active.clearLayers();deliveryYearLayers.drawn=0;deliveryYearLayers.day=-1;fitPointList(deliveryYearMap,deliveryYearModelState.entries.flatMap(deliveryYearRoutePoints));}renderDeliveryYear(1000,{force:true});}
  function closeDeliveryYear(restore=true){clearTimeout(deliveryYearTimer);deliveryYearPlaying=false;deliveryYearGeneration++;if(deliveryYearMap){deliveryYearMap.remove();deliveryYearMap=null;}deliveryYearLayers=null;deliveryYearModelState=null;const modal=$('#deliveryYearModal');modal.classList.remove('open');modal.setAttribute('aria-hidden','true');const focus=deliveryYearReturnFocus;deliveryYearReturnFocus=null;if(restore&&focus?.isConnected)setTimeout(()=>focus.focus(),0);}

  function renderFamilyProfile(model){
    activeFamilyProfile=model;$('#familyProfileTitle').textContent=model.name;$('#familyProfileSubtitle').textContent=model.entries.length?`${model.entries.length} workday${model.entries.length===1?'':'s'} with visits · ${dateLabel(model.firstAt)} to ${dateLabel(model.latestAt)}`:'No saved stops fall inside this boundary yet';$('#familyProfileMetrics').innerHTML=`<div><span>WORKDAYS / AREA STOPS</span><b>${model.entries.length} / ${model.stops}</b><small>${model.locations} delivery locations</small></div><div><span>MEDIAN MATCHED PACE</span><b>${model.medianPace?`${model.medianPace.toFixed(1)}/hr`:'—'}</b><small>Consecutive in-Area stops only</small></div><div><span>RECORDED ROADS</span><b>${formatDistance(model.distance)}</b><small>Inside the boundary only</small></div><div><span>RESCUE PHASES</span><b>${model.rescues}</b><small>With stops inside this Area</small></div>`;$('#familyProfileTrend').innerHTML=`<h3>Area trend</h3><p>${model.paceSamples<2?'Complete another visit with consecutive in-Area stops to build a pace trend.':Math.abs(model.trend)<.25?'Recent matched pace is holding close to the earlier Area median.':`Recent Area visits are ${Math.abs(model.trend).toFixed(1)}/hr ${model.trend>0?'faster':'slower'} than the earlier half.`}</p>`;$('#familyProfileRoutes').innerHTML=`<h3>Area visits</h3>${model.entries.length?model.entries.slice().reverse().slice(0,12).map(entry=>`<button type="button" class="family-profile-route" data-route-id="${escapeHtml(String(entry.saved.id))}"><b>${escapeHtml(dateLabel(entry.saved.startedAt))}</b><small>${entry.stops.length} Area stop${entry.stops.length===1?'':'s'} · ${entry.locations} location${entry.locations===1?'':'s'}</small></button>`).join(''):'<div class="empty-state"><p>No saved route has an exact stop inside this Area yet.</p></div>'}`;$('#familyProfileReport').innerHTML=`<h3>Area report</h3><p>${escapeHtml(model.name)} contains ${model.stops} matched stop${model.stops===1?'':'s'} and ${model.locations} delivery location${model.locations===1?'':'s'} across ${model.entries.length} private workday${model.entries.length===1?'':'s'}. Every metric and map segment is clipped to the saved polygon.</p>${model.otherAreas.length?`<div class="family-profile-switch"><span>OTHER AREAS</span>${model.otherAreas.slice(0,8).map(item=>`<button type="button" class="open-family-profile" data-family-id="${escapeHtml(item.id)}">${escapeHtml(item.name)} · ${item.stops} stops</button>`).join('')}</div>`:''}`;
  }
  function drawFamilyProfileMap(model){
    if(!familyProfileMap||!familyProfileLayer)return;const points=drawDeliveryAreaBoundaries(familyProfileMap,familyProfileLayer,{definitions:[model.area],activeId:model.id,fillOpacity:.12,weight:3}),color=deliveryAreaMapColor(model.area.color),latest=model.entries.at(-1);model.entries.forEach(entry=>{entry.segments.forEach(segment=>{const coords=segment.map(point=>[point.lat,point.lng]);points.push(...coords);if(coords.length>1)L.polyline(coords,{color,weight:entry===latest?5:3,opacity:entry===latest ? .82 : .3,interactive:false,lineCap:'round',lineJoin:'round'}).addTo(familyProfileLayer);});entry.stops.forEach(stop=>{const point=normalizedMapPoint(stop);if(!point)return;points.push([point.lat,point.lng]);L.circleMarker([point.lat,point.lng],{radius:entry===latest?4:2.5,color,weight:1.5,fillColor:color,fillOpacity:entry===latest ? .88 : .42,interactive:false}).addTo(familyProfileLayer);});});fitPointList(familyProfileMap,points);
  }
  function openFamilyProfile(areaId=null){const model=deliveryAreaProfileModel(routes(),areaId);if(!model){toast('Create a Delivery Area first');return;}if(!$('#familyProfileModal').classList.contains('open'))familyProfileReturnFocus=document.activeElement;renderFamilyProfile(model);const modal=$('#familyProfileModal');modal.classList.add('open');modal.setAttribute('aria-hidden','false');const generation=++familyProfileGeneration;setTimeout(()=>{if(generation!==familyProfileGeneration||!modal.classList.contains('open'))return;if(!window.L){$('#familyProfileMap').textContent='Map unavailable offline · Area metrics are still complete';return;}if(familyProfileMap)familyProfileMap.remove();familyProfileMap=L.map('familyProfileMap',{zoomControl:true,attributionControl:true}).setView(defaultCenter,10);addOpenStreetMapTiles(familyProfileMap);familyProfileLayer=L.layerGroup().addTo(familyProfileMap);applyMapTheme();drawFamilyProfileMap(model);setTimeout(()=>familyProfileMap?.invalidateSize(),50);},70);setTimeout(()=>$('#closeFamilyProfile').focus(),0);}
  function closeFamilyProfile(restore=true){familyProfileGeneration++;if(familyProfileMap){familyProfileMap.remove();familyProfileMap=null;}familyProfileLayer=null;activeFamilyProfile=null;const modal=$('#familyProfileModal');modal.classList.remove('open');modal.setAttribute('aria-hidden','true');const focus=familyProfileReturnFocus;familyProfileReturnFocus=null;if(restore&&focus?.isConnected)setTimeout(()=>focus.focus(),0);}
  async function shareFamilyProfile(){const model=activeFamilyProfile;if(!model){toast('Open a Delivery Area first');return;}const text=`RouteHeat Delivery Area summary\n${model.entries.length} private workday${model.entries.length===1?'':'s'} · ${model.stops} matched stops · ${model.locations} delivery locations · ${model.medianPace?model.medianPace.toFixed(1):'—'} stops/hr · ${formatDistance(model.distance)} recorded inside the boundary.\nAggregate self-history only · no Area name, route ID, exact time, address, map, or GPS coordinates included.`;try{if(navigator.share)await navigator.share({title:'My RouteHeat Delivery Area summary',text});else{await navigator.clipboard.writeText(text);toast('Area summary copied');}}catch(error){if(error?.name!=='AbortError')toast('Could not share Area summary');}}

  function renderRouteQualityModal(saved){const quality=routeQualityData(saved);activeQualityRoute=saved;$('#routeQualityTitle').textContent=`Route quality · ${dateLabel(saved.startedAt)}`;$('#routeQualitySummary').textContent=`${quality.level[0].toUpperCase()+quality.level.slice(1)} data completeness. A lower score never erases saved stops.`;const score=$('#routeQualityScore');score.textContent=String(quality.score);score.setAttribute('aria-label',`Route quality ${quality.score} out of 100, ${quality.level}`);score.dataset.quality=quality.level;$('#routeQualityMetrics').innerHTML=`<div><span>STOP COVERAGE</span><b>${quality.mapped}/${quality.totalStops}</b></div><div><span>TRUSTED GPS</span><b>${quality.trustedPoints.length}</b></div><div><span>GAPS</span><b>${quality.gaps}</b></div><div><span>IGNORED JUMPS</span><b>${quality.outliers}</b></div>`;$('#routeQualityIssues').innerHTML=quality.issues.length?quality.issues.map(issue=>`<article class="route-quality-issue${issue.severity==='high'?' severe':''}" data-issue-type="${issue.type}" data-severity="${issue.severity}"><span aria-hidden="true">${issue.icon}</span><span><b>${escapeHtml(issue.title)}</b><small>${escapeHtml(issue.detail)}</small></span></article>`).join(''):`<article class="route-quality-issue" data-issue-type="clear"><span aria-hidden="true">✓</span><span><b>No major data-quality warnings</b><small>Saved GPS continuity and stop coverage look strong.</small></span></article>`;return quality;}
  function drawRouteQualityMap(saved,quality){if(!routeQualityMap||!routeQualityLayer)return;routeQualityLayer.clearLayers();const palette=mapPalette(),points=[];derivedTrackSegments(saved).forEach(segment=>{const coords=segment.map(point=>[point.lat,point.lng]);points.push(...coords);if(coords.length>1)L.polyline(coords,{color:palette.trail,weight:4,opacity:.68,interactive:false}).addTo(routeQualityLayer);});(saved.stops||[]).filter(validMapPoint).forEach(stop=>{const problem=stop.locationReason==='stale'||stop.locationReason==='weak'||Number(stop.accuracy)>60,manual=stop.locationSource==='manual',color=problem?palette.steady:manual?palette.tail:palette.fast;points.push([stop.lat,stop.lng]);L.circleMarker([stop.lat,stop.lng],{radius:problem?5:3,color,weight:2,fillColor:color,fillOpacity:.72}).bindTooltip(problem?`Stop ${displayStopNumber(stop)} · ${stop.locationReason||'weak accuracy'}`:manual?`Stop ${displayStopNumber(stop)} · manual correction`:`Stop ${displayStopNumber(stop)}`).addTo(routeQualityLayer);});quality.gapDetails.forEach(gap=>{[gap.from,gap.to].filter(Boolean).forEach(point=>{points.push([point.lat,point.lng]);L.circleMarker([point.lat,point.lng],{radius:6,color:palette.steady,weight:2,fillOpacity:.1}).bindTooltip(`GPS gap · ${formatInterval(gap.duration)}`).addTo(routeQualityLayer);});});fitPointList(routeQualityMap,points);}
  function openRouteQuality(routeId){const saved=routes().find(item=>String(item.id)===String(routeId));if(!saved){toast('Saved route is no longer available');return;}routeQualityReturnFocus=document.activeElement;const quality=renderRouteQualityModal(saved),modal=$('#routeQualityModal');modal.classList.add('open');modal.setAttribute('aria-hidden','false');const generation=++routeQualityGeneration;setTimeout(()=>{if(generation!==routeQualityGeneration||!modal.classList.contains('open'))return;if(!window.L){$('#routeQualityMap').textContent='Map unavailable offline · issue details are still ready';return;}if(routeQualityMap)routeQualityMap.remove();routeQualityMap=L.map('routeQualityMap',{zoomControl:true,attributionControl:true}).setView(defaultCenter,10);addOpenStreetMapTiles(routeQualityMap);routeQualityLayer=L.layerGroup().addTo(routeQualityMap);applyMapTheme();drawRouteQualityMap(saved,quality);setTimeout(()=>routeQualityMap?.invalidateSize(),50);},70);setTimeout(()=>$('#closeRouteQuality').focus(),0);}
  function closeRouteQuality(restore=true){routeQualityGeneration++;if(routeQualityMap){routeQualityMap.remove();routeQualityMap=null;}routeQualityLayer=null;activeQualityRoute=null;const modal=$('#routeQualityModal');modal.classList.remove('open');modal.setAttribute('aria-hidden','true');const focus=routeQualityReturnFocus;routeQualityReturnFocus=null;if(restore&&focus?.isConnected)setTimeout(()=>focus.focus(),0);}
  function routeFamilyGroups(){const groups=new Map();routes().forEach(saved=>{const family=saved.routeFamily;if(!family?.id)return;const group=groups.get(family.id)||{id:family.id,family,routes:0,lastUsed:0};group.routes++;group.lastUsed=Math.max(group.lastUsed,Number(saved.startedAt)||0);if(Number(family.confidence)>Number(group.family.confidence))group.family=family;groups.set(family.id,group);});return[...groups.values()].sort((a,b)=>b.routes-a.routes||b.lastUsed-a.lastUsed);}
  function selectFamilyForEditing(id){const group=routeFamilyGroups().find(item=>String(item.id)===String(id));if(!group)return;selectedFamilyId=group.id;document.querySelectorAll('#familyList .family-list-option').forEach(button=>{const selected=button.dataset.familyId===selectedFamilyId;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));});const label=$('#familyEditorLabel'),input=$('#familyNameInput');if(label)label.textContent=`Rename ${familyDisplayName(group.family)}`;if(input){input.value=familyDisplayName(group.family);input.disabled=false;}if($('#saveFamilyName'))$('#saveFamilyName').disabled=false;if($('#resetFamilyName'))$('#resetFamilyName').disabled=!familyNameOverrides()[group.id];}
  function renderFamilyManager(){const list=$('#familyList');if(!list)return;const groups=routeFamilyGroups();if(!groups.length){selectedFamilyId=null;list.innerHTML='<div role="listitem"><div class="empty-state"><p>Families appear after routes have enough saved GPS stops.</p></div></div>';if($('#familyEditorLabel'))$('#familyEditorLabel').textContent='No route family selected';if($('#familyNameInput')){$('#familyNameInput').value='';$('#familyNameInput').disabled=true;}if($('#saveFamilyName'))$('#saveFamilyName').disabled=true;if($('#resetFamilyName'))$('#resetFamilyName').disabled=true;return;}list.innerHTML=groups.map(group=>`<div role="listitem"><button type="button" class="family-list-option" data-family-id="${escapeHtml(group.id)}" aria-pressed="false"><span><b>${escapeHtml(familyDisplayName(group.family))}</b><small>${group.routes} route${group.routes===1?'':'s'} · ${confidenceLabel(group.family.confidence)} confidence</small></span></button></div>`).join('');selectFamilyForEditing(groups.some(group=>group.id===selectedFamilyId)?selectedFamilyId:groups[0].id);}
  function openFamilyManager(){const modal=$('#familyModal');if(!modal)return;familyReturnFocus=document.activeElement;renderFamilyManager();modal.classList.add('open');modal.setAttribute('aria-hidden','false');setTimeout(()=>$('#closeFamilyModal')?.focus(),0);}
  function closeFamilyManager(restoreFocus=true){const modal=$('#familyModal');if(!modal)return;modal.classList.remove('open');modal.setAttribute('aria-hidden','true');selectedFamilyId=null;const focus=familyReturnFocus;familyReturnFocus=null;if(restoreFocus&&focus?.isConnected)setTimeout(()=>focus.focus(),0);}
  function saveFamilyName(){if(!selectedFamilyId)return;const input=$('#familyNameInput'),name=String(input?.value||'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,32);if(!name){toast('Enter a family name');input?.focus();return;}const aliases=familyNameOverrides();aliases[selectedFamilyId]=name;localStorage.setItem(FAMILY_NAMES_STORE,JSON.stringify(aliases));renderFamilyManager();renderHistory();renderLive();window.dispatchEvent(new CustomEvent('routeheat:family-names-changed',{detail:{familyId:selectedFamilyId,name}}));toast(`Route family renamed ${name}`);}
  function resetFamilyName(){if(!selectedFamilyId)return;const aliases=familyNameOverrides();delete aliases[selectedFamilyId];localStorage.setItem(FAMILY_NAMES_STORE,JSON.stringify(aliases));renderFamilyManager();renderHistory();renderLive();window.dispatchEvent(new CustomEvent('routeheat:family-names-changed',{detail:{familyId:selectedFamilyId,name:null}}));toast('Default family name restored');}
  function deliveryAreaPolygonIssue(raw){
    if(!Array.isArray(raw)||raw.length<3)return'Add at least 3 outline points';if(raw.length>DELIVERY_AREA_VERTEX_LIMIT)return`Keep the outline to ${DELIVERY_AREA_VERTEX_LIMIT} points`;const valid=raw.map(normalizedMapPoint).filter(Boolean);if(valid.length!==raw.length)return'One or more outline points are invalid';const polygon=normalizeDeliveryAreaPolygon(valid);if(!polygon)return deliveryAreaPolygonSelfIntersects(valid)?'Outline crosses itself · undo or clear a point':'Outline is too small or contains duplicate points';return'';
  }
  function deliveryAreaPolygonsOverlap(first,second){if(!normalizeDeliveryAreaPolygon(first)||!normalizeDeliveryAreaPolygon(second))return false;if(first.some(point=>deliveryAreaPointInPolygon(point,second))||second.some(point=>deliveryAreaPointInPolygon(point,first)))return true;const latitude=medianNumber([...first,...second].map(point=>point.lat)),a=first.map(point=>deliveryAreaProjection(point,latitude)),b=second.map(point=>deliveryAreaProjection(point,latitude));for(let ai=0;ai<a.length;ai++)for(let bi=0;bi<b.length;bi++)if(deliveryAreaSegmentsIntersect(a[ai],a[(ai+1)%a.length],b[bi],b[(bi+1)%b.length]))return true;return false;}
  function deliveryAreaEditorDraft(){return deliveryAreaDraft?{...deliveryAreaDraft,polygon:(deliveryAreaDraft.polygon||[]).map(point=>({...point})),sourcePoints:(deliveryAreaDraft.sourcePoints||[]).map(point=>({...point}))}:null;}
  function beginDeliveryAreaDraft(source=null){
    const isSuggestion=String(source?.id||'').startsWith('suggestion-'),existing=source?.id&&!isSuggestion?deliveryAreaDefinitions().find(area=>area.id===source.id):null,now=Date.now(),polygon=(source?.polygon||existing?.polygon||[]).map(point=>({lat:Number(point.lat),lng:Number(point.lng)}));selectedDeliveryAreaId=existing?.id||null;deliveryAreaDraft={version:1,id:existing?.id||null,name:isSuggestion?'':normalizeBoundedText(source?.name||existing?.name,'',40),color:String(source?.color||existing?.color||'#22e38d').toLowerCase(),priority:Number(source?.priority??existing?.priority??deliveryAreaDefinitions().reduce((max,area)=>Math.max(max,area.priority),0)+1),polygon,closed:polygon.length>=3,createdAt:existing?.createdAt||now,sourceSuggestionId:isSuggestion?source.id:null,sourceFamilyId:source?.sourceFamilyId||null,sourcePoints:(source?.sourcePoints||[]).map(point=>({lat:Number(point.lat),lng:Number(point.lng)}))};refreshDeliveryAreaEditor();window.dispatchEvent(new CustomEvent('routeheat:delivery-area-selected',{detail:{area:existing||null,draft:deliveryAreaEditorDraft(),suggestion:source?.authoritative===false?source:null}}));return deliveryAreaEditorDraft();
  }
  function setDeliveryAreaDraftPolygon(points,{closed=false}={}){if(!deliveryAreaDraft)beginDeliveryAreaDraft();const normalized=[];(Array.isArray(points)?points:[]).slice(0,DELIVERY_AREA_VERTEX_LIMIT).forEach(raw=>{const point=normalizedMapPoint(raw);if(!point||normalized.some(existing=>distanceM(existing,point)<.75))return;normalized.push({lat:point.lat,lng:point.lng});});deliveryAreaDraft.polygon=normalized;deliveryAreaDraft.closed=!!closed;refreshDeliveryAreaEditor();window.dispatchEvent(new CustomEvent('routeheat:delivery-area-editor-change',{detail:{draft:deliveryAreaEditorDraft(),field:'polygon'}}));return deliveryAreaEditorDraft();}
  function refreshDeliveryAreaEditor(){
    const draft=deliveryAreaDraft,name=$('#deliveryAreaName'),count=$('#deliveryAreaVertexCount'),status=$('#deliveryAreaMapStatus'),overlap=$('#deliveryAreaOverlapStatus'),coverage=$('#deliveryAreaCoverageSummary'),save=$('#saveDeliveryArea'),remove=$('#deleteDeliveryArea'),up=$('#deliveryAreaPriorityUp'),down=$('#deliveryAreaPriorityDown'),undo=$('#undoDeliveryAreaVertex'),clear=$('#clearDeliveryAreaPolygon'),finish=$('#finishDeliveryAreaPolygon'),cancel=$('#cancelDeliveryAreaEdit'),modal=$('#deliveryAreasModal'),title=$('#deliveryAreaEditorTitle'),state=$('#deliveryAreaEditorState'),colorField=$('#deliveryAreaColorChoices')?.closest('fieldset');
    if(name){name.disabled=!draft;if(draft&&document.activeElement!==name)name.value=draft.name||'';}if(colorField)colorField.disabled=!draft;document.querySelectorAll('#deliveryAreaColorChoices .delivery-area-color[data-area-color]').forEach(button=>{const active=String(button.dataset.areaColor).toLowerCase()===String(draft?.color).toLowerCase();button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));button.disabled=!draft;});
    const issue=draft?deliveryAreaPolygonIssue(draft.polygon):'Choose an Area or start a new one',polygon=issue?null:normalizeDeliveryAreaPolygon(draft.polygon),closed=!!draft?.closed,overlaps=polygon?deliveryAreaDefinitions().filter(area=>area.id!==draft.id&&deliveryAreaPolygonsOverlap(polygon,area.polygon)):[],pointCount=draft?.polygon?.length||0;if(count)count.textContent=`${pointCount} / ${DELIVERY_AREA_VERTEX_LIMIT} corners`;if(status)status.textContent=issue||(!closed?'Outline open · tap the first corner or Finish outline':'Outline ready to save');
    if(overlap){overlap.classList.toggle('delivery-area-overlap-warning',!!overlaps.length);const heading=!polygon?'Waiting for a valid outline':overlaps.length?`${overlaps.length} overlapping Area${overlaps.length===1?'':'s'}`:'No overlap detected',detail=!polygon?'Add a simple outline to check shared borders.':overlaps.length?'Higher-listed Areas win wherever boundaries overlap.':'This boundary does not cross another saved Area.';overlap.innerHTML=`<span aria-hidden="true">${overlaps.length?'!':'◎'}</span><span><b>${heading}</b><small>${detail}</small></span>`;}
    if(coverage){let routesCovered=0,stopsCovered=0;if(polygon){const temporary={version:1,id:draft.id||'area-preview',name:draft.name||'Area preview',color:draft.color||'#22e38d',priority:draft.priority||0,polygon,createdAt:Date.now(),updatedAt:Date.now(),revision:1};routes().forEach(saved=>{const matched=(saved.stops||[]).filter(stop=>deliveryAreaMatch(stop,[temporary])).length;if(matched){routesCovered++;stopsCovered+=matched;}});}coverage.textContent=polygon?`${stopsCovered} historic stop${stopsCovered===1?'':'s'} across ${routesCovered} route${routesCovered===1?'':'s'}`:'Historic coverage will appear after the outline is valid';}
    if(modal)modal.dataset.editorState=!draft?'idle':selectedDeliveryAreaId?'editing':'new';if(title)title.textContent=!draft?'Choose an Area':selectedDeliveryAreaId?`Edit ${draft.name||'Delivery Area'}`:draft.sourceSuggestionId?`Review ${draft.name||'suggested outline'}`:'Draw a new Area';if(state)state.textContent=!draft?'Not editing':selectedDeliveryAreaId?'Editing':'New Area';if(save)save.disabled=!draft||!!issue||!closed||!normalizeBoundedText(draft.name,'',40);if(remove){remove.hidden=!selectedDeliveryAreaId;remove.disabled=!selectedDeliveryAreaId;}if(cancel)cancel.disabled=!draft;if(undo)undo.disabled=!pointCount;if(clear)clear.disabled=!pointCount;if(finish)finish.disabled=!draft||closed||!!issue;if(up)up.disabled=!selectedDeliveryAreaId||deliveryAreaDefinitions().findIndex(area=>area.id===selectedDeliveryAreaId)<=0;if(down){const index=deliveryAreaDefinitions().findIndex(area=>area.id===selectedDeliveryAreaId);down.disabled=index<0||index>=deliveryAreaDefinitions().length-1;}return{draft:deliveryAreaEditorDraft(),issue,overlaps,polygon};
  }
  function commitDeliveryAreaDraft(){if(!deliveryAreaDraft)throw new Error('Start or select a Delivery Area first');if(!deliveryAreaDraft.closed)throw new Error('Finish the outline before saving');const name=normalizeBoundedText($('#deliveryAreaName')?.value||deliveryAreaDraft.name,'',40),color=String(document.querySelector('#deliveryAreaColorChoices .delivery-area-color.active')?.dataset.areaColor||deliveryAreaDraft.color||'#22e38d').toLowerCase(),saved=saveDeliveryAreaDefinition({...deliveryAreaDraft,id:selectedDeliveryAreaId||null,name,color});selectedDeliveryAreaId=saved.id;beginDeliveryAreaDraft(saved);toast(`${saved.name} Area saved · history reanalyzed`);return saved;}
  function selectDeliveryAreaForEditing(id){const area=deliveryAreaDefinitions().find(item=>item.id===String(id));if(!area)return null;document.querySelectorAll('#deliveryAreaList .delivery-area-option').forEach(button=>{const selected=button.dataset.areaId===area.id;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));});return beginDeliveryAreaDraft(area);}
  function renderDeliveryAreaSuggestions(){const list=$('#deliveryAreaSuggestions'),empty=$('#deliveryAreaSuggestionsEmpty');if(!list&&!empty)return;const suggestions=suggestedDeliveryAreas();if(empty)empty.hidden=!!suggestions.length;if(list)list.innerHTML=suggestions.map(item=>`<article class="delivery-area-suggestion" data-suggestion-id="${escapeHtml(item.id)}"><span class="delivery-area-swatch" style="--area-color:${escapeHtml(item.color)}"></span><div><b>${escapeHtml(item.name)}</b><small>${item.routeCount} related routes · ${item.stopCount} GPS stops · suggested, not active</small></div><button type="button" class="review-delivery-area-suggestion" data-suggestion-id="${escapeHtml(item.id)}">Review outline</button></article>`).join('');return suggestions;}
  function renderDeliveryAreasManager(){
    const areas=deliveryAreaDefinitions(),list=$('#deliveryAreaList'),empty=$('#deliveryAreaEmpty'),settings=$('#deliveryAreaSettingsSummary'),summary=$('#deliveryAreasSummary');if(settings)settings.textContent=areas.length?`${areas.length} saved Area${areas.length===1?'':'s'} · protected on this device`:'No Delivery Areas yet';if(summary)summary.innerHTML=`<span><i aria-hidden="true"></i><b>${areas.length} saved Area${areas.length===1?'':'s'}</b></span><small>Stops outside every boundary remain Unassigned.</small>`;if(empty)empty.hidden=!!areas.length;if(list)list.innerHTML=areas.map((area,index)=>`<button type="button" class="delivery-area-option${area.id===selectedDeliveryAreaId?' active':''}" data-area-id="${escapeHtml(area.id)}" aria-pressed="${area.id===selectedDeliveryAreaId}"><span class="delivery-area-swatch" style="--area-color:${escapeHtml(area.color)}"></span><span><b>${escapeHtml(area.name)}</b><small>Priority ${areas.length-index} · ${area.polygon.length} points</small></span></button>`).join('');renderDeliveryAreaSuggestions();if(selectedDeliveryAreaId&&!areas.some(area=>area.id===selectedDeliveryAreaId))beginDeliveryAreaDraft();else if(!deliveryAreaDraft&&areas.length)beginDeliveryAreaDraft(areas[0]);else refreshDeliveryAreaEditor();populateHistoryDeliveryAreaFilter();populateHeatDeliveryAreaFilter();renderDeliveryAreaMapLegend(areas);return areas;
  }
  function openDeliveryAreas(returnFocus=null){const modal=$('#deliveryAreasModal');if(!modal)return;deliveryAreasReturnFocus=returnFocus||document.activeElement;renderDeliveryAreasManager();if(!deliveryAreaDraft)beginDeliveryAreaDraft();modal.classList.add('open');modal.setAttribute('aria-hidden','false');initDeliveryAreaMap();setTimeout(()=>$('#closeDeliveryAreas')?.focus(),0);}
  function closeDeliveryAreas(restoreFocus=true){const modal=$('#deliveryAreasModal');if(!modal)return;modal.classList.remove('open');modal.setAttribute('aria-hidden','true');destroyDeliveryAreaMap();deliveryAreaDeleteArmedUntil=0;const focus=deliveryAreasReturnFocus;deliveryAreasReturnFocus=null;if(restoreFocus&&focus?.isConnected)setTimeout(()=>focus.focus(),0);}
  function armOrDeleteDeliveryArea(){const button=$('#deleteDeliveryArea');if(!selectedDeliveryAreaId||!button)return;if(Date.now()>deliveryAreaDeleteArmedUntil){deliveryAreaDeleteArmedUntil=Date.now()+5000;button.textContent='Tap again to delete';toast('Tap Delete again to remove this Area definition');setTimeout(()=>{if(Date.now()>=deliveryAreaDeleteArmedUntil&&button.isConnected){deliveryAreaDeleteArmedUntil=0;button.textContent='Delete Area';}},5100);return;}const removed=deliveryAreaDefinitions().find(area=>area.id===selectedDeliveryAreaId);if(!removed)return;deleteDeliveryAreaDefinition(removed.id);selectedDeliveryAreaId=null;deliveryAreaDraft=null;deliveryAreaDeleteArmedUntil=0;button.textContent='Delete Area';renderDeliveryAreasManager();renderDeliveryAreaDraftMap({fit:true});toast(`${removed.name} removed · route history is unchanged`);}
  function reviewDeliveryAreaSuggestion(id){const suggestion=suggestedDeliveryAreas().find(item=>item.id===String(id));if(!suggestion){toast('That suggestion is no longer available');return;}beginDeliveryAreaDraft(suggestion);window.dispatchEvent(new CustomEvent('routeheat:delivery-area-suggestion-review',{detail:{suggestion,draft:deliveryAreaEditorDraft()}}));}
  function populateDeliveryAreaFilter(select,allLabel='All Delivery Areas'){if(!select)return;const value=select.value||'all',areas=deliveryAreaDefinitions();select.replaceChildren(new Option(allLabel,'all'),new Option('Any stop in a saved Area','assigned'),new Option('Outside saved Areas','unassigned'),...areas.map(area=>new Option(area.name,area.id)));select.value=[...select.options].some(option=>option.value===value)?value:'all';}
  function populateHistoryDeliveryAreaFilter(){populateDeliveryAreaFilter($('#historyDeliveryAreaFilter'));}
  function populateHeatDeliveryAreaFilter(){populateDeliveryAreaFilter($('#heatDeliveryAreaFilter'),'All areas');}
  function renderDeliveryAreaBreakdown(saved,selectors=[]){const breakdown=deliveryAreaBreakdown(saved),primary=breakdown.primaryArea,summary=!breakdown.totalStops?'No stops to classify':!deliveryAreaDefinitions().length?'Create a Delivery Area to reanalyze this route':primary?`${primary.name} · ${primary.stops} stops / ${primary.locations} locations · ${breakdown.assignedStops} of ${breakdown.totalStops} stops classified`:`Outside saved Delivery Areas · ${breakdown.unassignedStops} stops`;selectors.forEach(selector=>{const element=$(selector);if(!element)return;element.innerHTML=breakdown.areas.length?`<div class="delivery-area-breakdown"><div><span class="delivery-area-swatch" style="--area-color:${escapeHtml(primary.color)}"></span><b>${escapeHtml(summary)}</b></div>${breakdown.phases.length>1?`<ul>${breakdown.phases.map(phase=>`<li><span>${escapeHtml(phase.label)}</span><b>${phase.primaryArea?`${escapeHtml(phase.primaryArea.name)} · ${phase.primaryArea.stops} stops`:'Outside saved Areas'}</b></li>`).join('')}</ul>`:''}</div>`:`<p>${escapeHtml(summary)}</p>`;});return breakdown;}
  function renderLiveDeliveryArea(){const definitions=deliveryAreaDefinitions(),lastStop=route?.stops?.at(-1),match=deliveryAreaMatch(lastStop||lastKnownPosition,definitions),text=!definitions.length?'No saved Delivery Areas':match?`${match.area.name}${match.approximate?' · near border':''}`:'Outside saved Areas',color=match?deliveryAreaMapColor(match.area.color):'#91a59d',visible=!!route||definitions.length>0;['#liveDeliveryArea','#driveDeliveryArea'].forEach(selector=>{const element=$(selector);if(element){element.textContent=text;element.hidden=!visible;element.classList.toggle('delivery-area-unassigned',!match);element.style.setProperty('--area-color',color);}});const live=$('#liveDeliveryAreaChip');if(live){live.hidden=!visible;live.classList.toggle('delivery-area-unassigned',!match);live.style.setProperty('--area-color',color);const label=live.querySelector('span');if(label)label.textContent=text;}const drive=$('#driveDeliveryAreaChip');if(drive){drive.hidden=!route;drive.classList.toggle('delivery-area-unassigned',!match);drive.style.setProperty('--area-color',color);const label=drive.querySelector('b');if(label)label.textContent=text;}}
  const routeLocalDayKey=timestamp=>{const date=new Date(Number(timestamp)||0);return`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;};
  const routeMonthKey=timestamp=>{const date=new Date(Number(timestamp)||Date.now());return`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`;};
  function recentHistoryCard(item){const saved=item.route,id=escapeHtml(String(saved.id)),area=deliveryAreaBreakdown(saved).primaryArea?.name||'Outside saved Areas';return`<article class="history-recent-card"><div class="history-recent-date"><span>${new Intl.DateTimeFormat([],{weekday:'short'}).format(saved.startedAt)}</span><b>${new Date(saved.startedAt).getDate()}</b><small>${new Intl.DateTimeFormat([],{month:'short'}).format(saved.startedAt)}</small></div><div><h3>${escapeHtml(dateLabel(saved.startedAt))}</h3><p>${item.stops} stops · ${item.locations} locations · ${item.pace?`${item.pace.toFixed(1)}/hr`:'pace unavailable'}</p><small>${escapeHtml(area)}${item.rescues?` · ${item.rescues} rescue${item.rescues===1?'':'s'}`:''}</small></div><button class="view-route" type="button" data-id="${id}" aria-label="Open ${escapeHtml(dateLabel(saved.startedAt))} route">›</button></article>`;}
  function renderHistoryTimeline(snapshots){
    const newest=snapshots.slice().sort((a,b)=>Number(b.route.startedAt)-Number(a.route.startedAt)),recent=$('#historyRecentList');
    if(recent)recent.innerHTML=newest.length?newest.slice(0,4).map(recentHistoryCard).join(''):'<div class="empty-state"><p>Your latest four finished routes will appear here.</p></div>';
    const anchor=newest[0]?.route?.startedAt||Date.now();
    if(!historyCalendarMonthKey)historyCalendarMonthKey=routeMonthKey(anchor);
    const [year,month]=historyCalendarMonthKey.split('-').map(Number),first=new Date(year,month-1,1),days=new Date(year,month,0).getDate(),groups=new Map();
    snapshots.forEach(item=>{const key=routeLocalDayKey(item.route.startedAt),group=groups.get(key)||[];group.push(item);groups.set(key,group);});
    if(!historyCalendarSelectedKey?.startsWith(`${historyCalendarMonthKey}-`)||!groups.has(historyCalendarSelectedKey))historyCalendarSelectedKey=[...groups.keys()].filter(key=>key.startsWith(`${historyCalendarMonthKey}-`)).sort().at(-1)||null;
    const summaries=new Map(),summaryApi=window.RouteHeatDaySummary;
    if(summaryApi)groups.forEach((items,key)=>{if(key.startsWith(`${historyCalendarMonthKey}-`))summaries.set(key,summaryApi.summarize(items.map(item=>item.route),{activeMs,packageStats:routePackageStats,rescueEntries:completedRescueEntries,delaySummary:window.RouteHeatDelays?.summary,atmosphereModule:window.RouteHeatAtmosphere}));});
    const label=$('#historyCalendarLabel');
    if(label)label.textContent=new Intl.DateTimeFormat([],{month:'long',year:'numeric'}).format(first);
    const cells=[],dateFormat=new Intl.DateTimeFormat([],{weekday:'long',month:'long',day:'numeric',year:'numeric'});
    for(let blank=0;blank<first.getDay();blank++)cells.push('<span class="history-calendar-blank" aria-hidden="true"></span>');
    for(let day=1;day<=days;day++){
      const key=`${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`,items=groups.get(key)||[],stops=items.reduce((sum,item)=>sum+item.stops,0),selected=historyCalendarSelectedKey===key,fullDate=items.length?dateFormat.format(new Date(year,month-1,day)):'';
      if(items.length){const summary=summaries.get(key),routeLabel=`${fullDate}, ${stops} stops, ${items.length} saved route${items.length===1?'':'s'}`;cells.push(summary?summaryApi.tileHtml(summary,day,{key,selected,fullDate}):`<button type="button" class="history-calendar-day has-route${selected?' selected':''}" data-history-day="${key}" aria-pressed="${selected}" aria-label="${escapeHtml(routeLabel)}"><span>${day}</span><b>${stops}</b><small>${items.length>1?`${items.length} routes`:'stops'}</small></button>`);}
      else cells.push(`<span class="history-calendar-day no-route" aria-hidden="true"><span>${day}</span><i></i></span>`);
    }
    const grid=$('#historyCalendarGrid');
    if(grid)grid.innerHTML=cells.join('');
    const selection=$('#historyCalendarSelection'),selectedItems=groups.get(historyCalendarSelectedKey)||[],selectedSummary=summaries.get(historyCalendarSelectedKey);
    if(selection)selection.innerHTML=selectedItems.length?`${selectedSummary?summaryApi.detailHtml(selectedSummary,{dateLabel:dateLabel(selectedItems[0].route.startedAt),units:distanceUnits}):''}<div class="history-calendar-selection-head"><b>Saved routes</b><span>${selectedItems.length} route${selectedItems.length===1?'':'s'}</span></div>${selectedItems.map(recentHistoryCard).join('')}`:'<p>No saved routes this month. Use the arrows to explore another month.</p>';
  }
  function moveHistoryCalendar(monthDelta){const [year,month]=String(historyCalendarMonthKey||routeMonthKey(Date.now())).split('-').map(Number),next=new Date(year,month-1+monthDelta,1);historyCalendarMonthKey=routeMonthKey(next);historyCalendarSelectedKey=null;renderHistoryTimeline(intelligenceHistory().map(historyDisplayMetric));}
  // The metrics describe finalized records, not live mutable routes. The
  // source objects come from the existing read-only, ledger-aware snapshot.
  const historyDisplayMetrics=new WeakMap();
  $('.history-delay-patterns')?.addEventListener('toggle',e=>{if(e.currentTarget.open&&$('#historyView').classList.contains('active')&&window.RouteHeatDelays)renderLongStopReasonReport(intelligenceHistory(),'#historyDelayReasons');});
  $('#historyArchive')?.addEventListener('toggle',e=>{if(e.currentTarget.open)renderHistory();else $('#historyList').replaceChildren();});
  function historyDisplayMetric(saved){
    if(!saved?.endedAt)return historyMetricSnapshot(saved);
    let item=historyDisplayMetrics.get(saved);
    if(!item){item=historyMetricSnapshot(saved);historyDisplayMetrics.set(saved,item);}
    return item;
  }
  let historyPanelEpoch=0,historyPanelFrame=0,historyPanelObserver=null;
  function cancelHistoryPanels(){historyPanelEpoch++;cancelAnimationFrame(historyPanelFrame);historyPanelFrame=0;historyPanelObserver?.disconnect();historyPanelObserver=null;}
  // Visual trend uses the same active-time pace as each History row. Nulls break the line.
  function drawShiftTrend(rows){
    const el=$('#shiftTrend'),series=rows.slice().sort((a,b)=>b.startedAt-a.startedAt).slice(0,12).reverse();
    if(!el)return;
    const rates=series.map(s=>s.pace).filter(v=>Number.isFinite(v)&&v>0);
    el.hidden=rates.length<2;if(el.hidden){el.replaceChildren();return;}
    const lo=Math.floor(Math.min(...rates))-1,hi=Math.ceil(Math.max(...rates))+1;
    let open=false,d='',dots='';
    series.forEach((item,i)=>{
      const v=item.pace;if(!Number.isFinite(v)||v<=0){open=false;return;}
      const x=8+i*324/(series.length-1),y=61-53*(v-lo)/(hi-lo);
      d+=(open?'L':'M')+x+' '+y;open=true;
      dots+='<circle cx="'+x+'" cy="'+y+'" r="'+(i===series.length-1?4:2.7)+'"/>';
    });
    el.innerHTML='<div><span>Recent pace</span><small>Last '+series.length+' routes · stops/hr</small></div><svg viewBox="0 0 340 70" preserveAspectRatio="none" role="img"><path class="rh-guide" d="M8 10H332M8 35H332M8 60H332"/><path class="rh-paceline" d="'+d+'"/>'+dots+'</svg>';
    el.querySelector('svg').setAttribute('aria-label',series.map(s=>dateLabel(s.startedAt)+': '+(s.pace?s.pace.toFixed(1)+' per hour':'unavailable')).join(' · '));
    el.querySelector('span').textContent='Pace · '+Math.min(...rates).toFixed(1)+'–'+Math.max(...rates).toFixed(1);
  }
  let archivePage=1,archiveSearchTimer=0;
  $('#archiveQuery').oninput=()=>{clearTimeout(archiveSearchTimer);archivePage=1;archiveSearchTimer=setTimeout(()=>renderHistory(),150);};
  $('#archiveMore').onclick=()=>{archivePage++;renderHistory();};
  $('#jumpToArchive').onclick=()=>{const a=$('#historyArchive');a.open=true;a.scrollIntoView({block:'start'});$('#archiveQuery').focus({preventScroll:true});};
  function archiveMatch(s,q){
    const r=s.route;
    return [dateLabel(s.startedAt),routeLocalDayKey(s.startedAt),s.stops+' stops',s.locations+' locations',s.rescues?'rescue':'',...(Array.isArray(r.contextTags)?r.contextTags:[])].join(' ').toLowerCase().includes(q);
  }
  function renderHistory(fromTab=false){
    // History navigation always renders after making this view active.
    if(!$('#historyView').classList.contains('active'))return;
    const all=intelligenceHistory(),snapshots=all.map(historyDisplayMetric),control=$('#historySort');if(control){if(!HISTORY_SORT_OPTIONS.has(historySortMode))historySortMode='newest';control.value=historySortMode;}populateHistoryDeliveryAreaFilter();const areaFilter=$('#historyDeliveryAreaFilter')?.value||'all',filtered=areaFilter==='all'?snapshots:snapshots.filter(item=>{const breakdown=deliveryAreaBreakdown(item.route);return areaFilter==='assigned'?breakdown.assignedStops>0:areaFilter==='unassigned'?breakdown.unassignedStops>0:breakdown.areas.some(area=>area.id===areaFilter);}),queryText=$('#archiveQuery').value.trim().toLowerCase(),visible=sortHistorySnapshots(queryText?filtered.filter(item=>archiveMatch(item,queryText)):filtered,historySortMode),totalStops=snapshots.reduce((n,item)=>n+item.stops,0),totalLocations=snapshots.reduce((n,item)=>n+item.locations,0),totalMs=snapshots.reduce((n,item)=>n+item.active,0),avg=totalStops&&totalMs?pace(totalMs/totalStops):0,knownPackageRoutes=snapshots.filter(item=>item.packages.total!=null),totalPackages=knownPackageRoutes.reduce((n,item)=>n+item.packages.total,0),resultCount=$('#historyResultCount');
    $('#historySummary').innerHTML=`<div class="summary-tile"><span>ROUTES</span><strong>${all.length}</strong></div><div class="summary-tile"><span>STOPS / LOC.</span><strong>${totalStops} / ${totalLocations}</strong></div><div class="summary-tile"><span>PLANNED PACKAGES</span><strong>${knownPackageRoutes.length?totalPackages.toLocaleString():'—'}</strong><small>Entered for ${knownPackageRoutes.length} of ${all.length} routes</small></div><div class="summary-tile"><span>AVG /HR</span><strong>${avg?avg.toFixed(1):'—'}</strong></div>`;
    drawShiftTrend(snapshots);
    $('#archiveMore').hidden=visible.length<=archivePage*16;
    if(resultCount)resultCount.textContent=`${visible.length} route${visible.length===1?'':'s'} · ${HISTORY_SORT_LABELS[historySortMode]||HISTORY_SORT_LABELS.newest}${areaFilter!=='all'?' · Area filtered':''}`;
    const areaHistory=$('#deliveryAreaHistorySummary'),definitions=deliveryAreaDefinitions();if(areaHistory)areaHistory.textContent=definitions.length?`${definitions.length} Area${definitions.length===1?'':'s'} · boundaries reanalyze all ${all.length} route${all.length===1?'':'s'}`:'Create your first Delivery Area to organize route history by your own boundaries.';
    cancelHistoryPanels();
    if(window.RouteHeatDelays&&$('.history-delay-patterns')?.open)renderLongStopReasonReport(all,'#historyDelayReasons');
    const panels=[()=>renderWeeklyRecap(snapshots,all),()=>renderRescueStats(all),()=>renderStoryPreviews(all),()=>renderAwardsPreview(all),()=>renderToteAnalytics(all)];
    // The calendar and latest routes lead this screen. Don't calculate awards,
    // stories, etc. during the driver's first taps when they are screens away.
    // The recap is initially hidden, so observe its visible preceding anchor.
    const epoch=historyPanelEpoch,ready=[];
    function queue(paint){
      ready.push(paint);
      if(!historyPanelFrame)historyPanelFrame=requestAnimationFrame(function next(){
        historyPanelFrame=0;
        if(epoch!==historyPanelEpoch||!$('#historyView').classList.contains('active'))return;
        ready.shift()?.();if(ready.length)historyPanelFrame=requestAnimationFrame(next);
      });
    }
    if('IntersectionObserver' in window){
      const targets=['#historyCalendarSelection','#rescueStats','.story-studio','#awardsPreview','#toteAnalytics'],jobs=new Map(targets.map((key,i)=>[$(key),panels[i]]));
      historyPanelObserver=new IntersectionObserver((entries,observer)=>{
        if(epoch!==historyPanelEpoch)return;
        entries.forEach(entry=>{if(entry.isIntersecting&&jobs.has(entry.target)){const paint=jobs.get(entry.target);jobs.delete(entry.target);observer.unobserve(entry.target);queue(paint);}});
      },{rootMargin:'220px 0px'});
      jobs.forEach((paint,anchor)=>{if(anchor)historyPanelObserver.observe(anchor);else queue(paint);});
    }else panels.forEach(queue);
    renderHistoryTimeline(snapshots);
    if(!$('#historyArchive')?.open){$('#historyList').replaceChildren();return;}
    const list=$('#historyList'); if(!all.length){list.innerHTML='<div class="recent-card empty-state"><div class="empty-icon">▥</div><p>Finished routes will be saved here on this device.</p></div>';return;}if(!visible.length){list.innerHTML='<div class="recent-card empty-state"><div class="empty-icon">⌖</div><p>No matches. Try a date or remove a filter.</p></div>';return;}
    list.innerHTML=visible.slice(0,archivePage*16).map(item=>{const r=item.route,breaks=(r.pauses||[]).length,corrections=(r.corrections||[]).length,packageDetail=item.packages.total==null?'Not entered':`${packageRateLabel(item.packages.perStop,item.packages)} planned/stop`,routeDate=dateLabel(r.startedAt),routeId=escapeHtml(r.id),safeDate=escapeHtml(routeDate),atmosphereChip=window.RouteHeatAtmosphere?.historyChip(r.atmosphere,distanceUnits)||'';return `<article class="history-card${item.rescues?' rescue-history-card':''}"><div class="history-card-top"><div><h3>${safeDate}${item.rescues?` <span class="rescue-badge">${item.rescues} rescue${item.rescues===1?'':'s'}</span>`:''}</h3><p>${timeLabel(r.startedAt)} – ${timeLabel(r.endedAt||Date.now())}${breaks?` · ${breaks} break${breaks===1?'':'s'}`:''}${corrections?` · ${corrections} correction${corrections===1?'':'s'}`:''} · ${item.load.label} load ${item.load.score}</p>${deliveryAreaBadgeHtml(r)}${familyBadgeHtml(r)}${atmosphereChip}</div><div class="history-actions"><button class="text-btn report-route" type="button" data-id="${routeId}" aria-label="Open route report for ${safeDate}">Report</button><button class="text-btn view-route" type="button" data-id="${routeId}" aria-label="Open map and replay for ${safeDate}">Map & replay</button><button class="text-btn export-one" type="button" data-id="${routeId}" aria-label="Export ${safeDate} route as CSV">CSV</button><button class="text-btn delete-one" type="button" data-id="${routeId}" aria-label="Delete route from ${safeDate}">Delete</button></div></div><div class="history-metrics"><div><span>STOPS / LOC.</span><b>${item.stops} / ${item.locations}</b></div><div><span>PACKAGE PLAN</span><b>${packageTotalLabel(item.packages)}</b><small>${packageDetail}</small></div><div><span>PACE</span><b>${item.pace?item.pace.toFixed(1):'—'} /hr</b></div><div><span>AVG / MED INTERVAL</span><b>${item.intervals.count?`${formatInterval(item.intervals.averageMs)} / ${formatInterval(item.intervals.medianMs)}`:'—'}</b></div><div><span>ACTIVE TIME</span><b>${formatDuration(item.active).slice(0,5)}</b></div><div><span>RECORDED</span><b>${item.distance==null?'—':formatDistance(item.distance)}</b></div></div></article>`}).join('');
  }
  function toteSegments(all){const segments=[];all.forEach(r=>{const totes=(r.totes||[]).slice().sort((a,b)=>a.timestamp-b.timestamp);totes.forEach((t,i)=>{const next=totes[i+1],end=next?.timestamp||(r.endedAt||Date.now()),startIndex=t.afterStop||0,startStop=startIndex+1,endStop=next?.afterStop??r.stops.length,segmentStops=r.stops.slice(startIndex,endStop),stops=segmentStops.length,locations=segmentStops.reduce((total,stop)=>total+stopLocations(stop),0),duration=Math.max(0,end-t.timestamp);segments.push({route:r,number:t.number,startedAt:t.timestamp,endedAt:end,startStop,endStop,stops,locations,duration,date:r.startedAt,rate:stops&&duration?pace(duration/stops):0});});});return segments;}
  function renderToteAnalytics(all){const data=toteSegments(all),totalStops=data.reduce((n,t)=>n+t.stops,0),totalLocations=data.reduce((n,t)=>n+t.locations,0),avgStops=data.length?totalStops/data.length:0,avgLocations=data.length?totalLocations/data.length:0,avgTime=data.length?data.reduce((n,t)=>n+t.duration,0)/data.length:0,best=data.slice().sort((a,b)=>b.locations-a.locations||b.stops-a.stops)[0];$('#toteAnalyticsBadge').textContent=`${data.length} tracked`;$('#toteMetrics').innerHTML=`<div class="tote-metric"><span>TOTES</span><b>${data.length}</b></div><div class="tote-metric"><span>AVG STOPS / LOC.</span><b>${data.length?`${avgStops.toFixed(1)} / ${avgLocations.toFixed(1)}`:'—'}</b></div><div class="tote-metric"><span>AVG TIME</span><b>${data.length?formatDuration(avgTime).slice(0,5):'—'}</b></div><div class="tote-metric"><span>BEST TOTE LOC.</span><b>${best?best.locations:'—'}</b></div>`;$('#toteRanking').innerHTML=data.length?data.slice().sort((a,b)=>b.date-a.date).slice(0,4).map(t=>`<div class="tote-rank-row"><span>T${t.number}</span><div><b>${dateLabel(t.date)}</b><small>${formatDuration(t.duration).slice(0,5)} elapsed span</small></div><strong>${t.stops} stop${t.stops===1?'':'s'} · ${t.locations} loc.</strong></div>`).join(''):'<div class="empty-state"><p>Open a new tote during a route to begin tracking tote performance.</p></div>';}
  function openToteAnalytics(){const data=toteSegments(routes()).sort((a,b)=>b.startedAt-a.startedAt),totalStops=data.reduce((n,t)=>n+t.stops,0),totalLocations=data.reduce((n,t)=>n+t.locations,0),totalTime=data.reduce((n,t)=>n+t.duration,0),avgStops=data.length?totalStops/data.length:0,avgLocations=data.length?totalLocations/data.length:0,avgTime=data.length?totalTime/data.length:0,best=data.slice().sort((a,b)=>b.locations-a.locations||b.stops-a.stops||b.rate-a.rate)[0],fastest=data.filter(t=>t.rate>0).sort((a,b)=>b.rate-a.rate)[0];$('#toteDetailMetrics').innerHTML=`<div><span>TOTAL TOTES</span><b>${data.length}</b></div><div><span>STOPS / LOCATIONS</span><b>${totalStops} / ${totalLocations}</b></div><div><span>AVG STOP / LOC.</span><b>${data.length?`${avgStops.toFixed(1)} / ${avgLocations.toFixed(1)}`:'—'}</b></div><div><span>AVG TOTE TIME</span><b>${data.length?formatDuration(avgTime).slice(0,5):'—'}</b></div><div><span>MOST LOCATIONS</span><b>${best?best.locations:'—'}</b></div><div><span>FASTEST PACE</span><b>${fastest?`${fastest.rate.toFixed(1)}/hr`:'—'}</b></div>`;$('#toteDetailCount').textContent=`${data.length} tote${data.length===1?'':'s'}`;$('#toteDetailList').innerHTML=data.length?data.map(t=>{const range=t.stops?(t.startStop===t.endStop?`Stop ${t.startStop}`:`Stops ${t.startStop}–${t.endStop}`):'No stops recorded';return `<article class="tote-detail-row"><span class="tote-detail-number">T${t.number}</span><div><b>${dateLabel(t.date)} · ${timeLabel(t.startedAt)}</b><small>${range} · ${formatDuration(t.duration).slice(0,5)} tote time</small></div><div class="tote-detail-score"><strong>${t.stops} stops · ${t.locations} loc.</strong><span>${t.rate?`${t.rate.toFixed(1)}/hr`:'—'}</span></div></article>`}).join(''):'<div class="empty-state"><div class="empty-icon">▧</div><p>No tote changes have been recorded yet.</p></div>';$('#toteAnalyticsModal').classList.add('open');$('#toteAnalyticsModal').setAttribute('aria-hidden','false');document.body.classList.add('modal-scroll-locked');setTimeout(()=>$('#closeToteAnalytics').focus(),0);}
  function closeToteAnalytics(){$('#toteAnalyticsModal').classList.remove('open');$('#toteAnalyticsModal').setAttribute('aria-hidden','true');document.body.classList.remove('modal-scroll-locked');$('#toteAnalytics').focus();}
  function heatDateBoundary(value,endOfDay=false){if(!/^\d{4}-\d{2}-\d{2}$/.test(String(value||'')))return null;const [year,month,day]=String(value).split('-').map(Number),date=new Date(year,month-1,day,endOfDay?23:0,endOfDay?59:0,endOfDay?59:0,endOfDay?999:0);return date.getFullYear()===year&&date.getMonth()===month-1&&date.getDate()===day?date.getTime():null;}
  function heatTimeOfDayMatches(timestamp,band){if(band==='all')return true;const value=Number(timestamp);if(!Number.isFinite(value)||value<=0)return false;const hour=new Date(value).getHours();if(band==='morning')return hour<9;if(band==='before-noon'||band==='midday')return hour>=9&&hour<12;if(band==='afternoon')return hour>=12&&hour<17;if(band==='evening')return hour>=17;return true;}
  function heatPaceBand(value,baseline){if(!(value>0))return'unknown';const center=baseline>0?baseline:18;return value>center*1.1?'fast':value<center*.9?'slow':'steady';}
  function buildHeatIndex(all){
    const signature=routeCollectionSignature(all);if(heatIndexCache?.signature===signature)return heatIndexCache;const entries=all.map(saved=>{const active=activeMs(saved,saved.endedAt||Date.now()),stops=saved.stops?.length||0,paceValue=stops&&active?pace(active/stops):0,phases=routePhaseStats(saved),phaseById=new Map(phases.map(phase=>[phase.id,phase]));return{route:saved,startedAt:Number(saved.startedAt)||0,weekday:new Date(Number(saved.startedAt)||0).getDay(),active,pace:paceValue,phases,phaseById,familyId:saved.routeFamily?.id||null};}),baseline=medianNumber(entries.map(entry=>entry.pace).filter(value=>value>0))||18;heatIndexCache={signature,entries,baseline};heatDatasetCache=null;return heatIndexCache;
  }
  function syncHeatFamilyOptions(index){const control=$('#heatRouteFamilyFilter');if(!control)return;const selected=heatFilters.family,groups=new Map(),unassigned=index.entries.filter(entry=>!entry.familyId).length;index.entries.forEach(entry=>{if(!entry.familyId)return;const group=groups.get(entry.familyId)||{id:entry.familyId,family:entry.route.routeFamily,count:0,lastAt:0};group.count++;group.lastAt=Math.max(group.lastAt,entry.startedAt);if(Number(entry.route.routeFamily?.confidence)>Number(group.family?.confidence))group.family=entry.route.routeFamily;groups.set(entry.familyId,group);});const option=(value,label)=>{const item=document.createElement('option');item.value=value;item.textContent=label;return item;},options=[option('all','All route families'),...[...groups.values()].sort((a,b)=>b.count-a.count||b.lastAt-a.lastAt).map(group=>option(group.id,`${familyDisplayName(group.family)} · ${group.count}`))];if(unassigned)options.push(option('__unassigned__',`Unassigned routes · ${unassigned}`));control.replaceChildren(...options);if(options.some(item=>item.value===selected))control.value=selected;else{heatFilters={...heatFilters,family:'all'};control.value='all';heatDatasetCache=null;}}
  function syncHeatFilterControls(){
    const values={heatTimeFilter:heatFilters.time,heatDeliveryAreaFilter:heatFilters.area,heatRouteFamilyFilter:heatFilters.family,heatPhaseFilter:heatFilters.phase,heatDayFilter:heatFilters.day,heatTimeOfDayFilter:heatFilters.timeOfDay,heatPaceBand:heatFilters.pace,heatLocationSource:heatFilters.source,heatMinVisits:String(heatFilters.minVisits),heatDateFrom:heatFilters.dateFrom,heatDateTo:heatFilters.dateTo};
    Object.entries(values).forEach(([id,value])=>{const control=$(`#${id}`);if(!control)return;if(control instanceof HTMLSelectElement){if([...control.options].some(option=>option.value===value))control.value=value;}else control.value=value;});
    document.querySelectorAll('#heatRange button').forEach(button=>{const active=button.dataset.range===heatRange;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
    let activeModeButton=null;document.querySelectorAll('#heatMode button').forEach(button=>{const active=button.dataset.mode===heatMode;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));if(active)activeModeButton=button;});const modeStrip=$('#heatMode');if(modeStrip&&activeModeButton)requestAnimationFrame(()=>{const left=Math.max(0,activeModeButton.offsetLeft-(modeStrip.clientWidth-activeModeButton.offsetWidth)/2);modeStrip.scrollTo({left,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});});
    const fullscreenMode=$('#heatFullscreenMode');if(fullscreenMode)fullscreenMode.value=heatMode;
    const connectionMode=['connection','maxspeed'].includes(heatMode);['heatLocationSource','heatMinVisits'].forEach(id=>{const control=$(`#${id}`);if(control){control.disabled=connectionMode;control.title=connectionMode?(heatMode==='maxspeed'?'GPS speed uses recorded motion, independent of stop-source and repeat-visit filters':'Connection experience uses its own private probe checks'): '';}});
    const meta=HEAT_MODE_META[heatMode]||HEAT_MODE_META.density;
    if($('#heatModeTitle'))$('#heatModeTitle').textContent=meta.title;
    if($('#heatModeDescription'))$('#heatModeDescription').textContent=meta.description;
    if($('#heatModeBadge'))$('#heatModeBadge').textContent=meta.badge;
    if($('#heatExploreTitle'))$('#heatExploreTitle').textContent=meta.explore;
    if($('#heatExploreDescription'))$('#heatExploreDescription').textContent=meta.exploreDescription;
    if($('#heatMapHint'))$('#heatMapHint').textContent=meta.hint;
    const areaButton=$('#toggleHeatAreas');if(areaButton){areaButton.classList.toggle('active',heatAreasVisible);areaButton.setAttribute('aria-pressed',String(heatAreasVisible));areaButton.innerHTML=`<span aria-hidden="true">${heatAreasVisible?'◆':'◇'}</span> Areas`;}
    const overlayButton=$('#toggleHeatOverlay');if(overlayButton){const inherent=heatMode==='density',blocked=['packages','stoptime','connection','maxspeed','intervals'].includes(heatMode),blockedName=HEAT_MODE_META[heatMode]?.title||'This view',shown=inherent||(!blocked&&heatOverlayVisible);overlayButton.disabled=inherent||blocked;overlayButton.classList.toggle('active',shown);overlayButton.setAttribute('aria-pressed',String(shown));overlayButton.setAttribute('aria-label',inherent?'Hotspots are the current map view':blocked?`Hotspot underlay is unavailable while ${blockedName} is shown`:`Turn hotspot underlay ${heatOverlayVisible?'off':'on'}`);overlayButton.title=inherent?'Hotspots are this view':blocked?`${blockedName} uses a clean map surface`:`Hotspot underlay ${heatOverlayVisible?'on':'off'}`;overlayButton.innerHTML=`<span aria-hidden="true">${shown?'◉':'○'}</span> Hotspots <b>${shown?'On':'Off'}</b>`;}
  }
  function readHeatFilterControls(){const read=(id,fallback)=>String($(`#${id}`)?.value??fallback),minVisits=Math.max(1,Math.min(99,Math.round(Number(read('heatMinVisits',1))||1))),next={time:read('heatTimeFilter','all'),area:read('heatDeliveryAreaFilter','all'),family:read('heatRouteFamilyFilter','all'),phase:read('heatPhaseFilter','all'),day:read('heatDayFilter','all'),timeOfDay:read('heatTimeOfDayFilter','all'),pace:read('heatPaceBand','all'),source:read('heatLocationSource','all'),minVisits,dateFrom:read('heatDateFrom',''),dateTo:read('heatDateTo','')},from=heatDateBoundary(next.dateFrom),to=heatDateBoundary(next.dateTo,true);if(next.dateFrom&&!from||next.dateTo&&!to||from&&to&&from>to)return null;return next;}
  function heatFilterLabels(filters){const labels=[],selectedLabel=id=>{const control=$(`#${id}`);return control?.selectedOptions?.[0]?.textContent||'';};if(filters.time!=='all')labels.push(selectedLabel('heatTimeFilter'));if(filters.area!=='all')labels.push(selectedLabel('heatDeliveryAreaFilter'));if(filters.family!=='all')labels.push(selectedLabel('heatRouteFamilyFilter'));if(filters.phase!=='all')labels.push(selectedLabel('heatPhaseFilter'));if(filters.day!=='all')labels.push(selectedLabel('heatDayFilter'));if(filters.timeOfDay!=='all')labels.push(selectedLabel('heatTimeOfDayFilter'));if(filters.pace!=='all')labels.push(selectedLabel('heatPaceBand'));if(!['connection','maxspeed'].includes(heatMode)&&filters.source!=='all')labels.push(selectedLabel('heatLocationSource'));if(!['connection','maxspeed'].includes(heatMode)&&filters.minVisits>1)labels.push(`${filters.minVisits}+ visits`);if(filters.dateFrom||filters.dateTo)labels.push(`${filters.dateFrom||'earliest'} to ${filters.dateTo||'latest'}`);return labels.filter(Boolean);}
  function updateHeatFilterStatus(dataset){const labels=heatFilterLabels(heatFilters),count=$('#heatFilterCount'),summary=$('#heatFilterSummary');if(count)count.textContent=labels.length?`${labels.length} active`:'All data';if(summary)summary.textContent=dataset.routes.length?`Showing ${dataset.routes.length} matching route${dataset.routes.length===1?'':'s'}${labels.length?` · ${labels.join(' · ')}`:'.'}`:`No saved routes match ${labels.length?labels.join(' · '):'these filters'}.`;}
  function heatRouteMatches(entry,filters,now){const started=entry.startedAt,recency=filters.time==='all'?0:Number(filters.time);if(recency&&started<now-recency*86400000)return false;const from=heatDateBoundary(filters.dateFrom),to=heatDateBoundary(filters.dateTo,true);if(from&&started<from||to&&started>to)return false;if(filters.family==='__unassigned__'&&entry.familyId||filters.family!=='all'&&filters.family!=='__unassigned__'&&entry.familyId!==filters.family)return false;if(filters.day==='weekdays'&&(entry.weekday===0||entry.weekday===6)||filters.day==='weekends'&&entry.weekday!==0&&entry.weekday!==6)return false;if(HEAT_DAY_INDEX[filters.day]!=null&&entry.weekday!==HEAT_DAY_INDEX[filters.day])return false;return true;}
  function heatProjectRoute(entry,filters,baseline){
    const saved=entry.route,phaseFilter=filters.phase,areaFilter=filters.area||'all',phaseAt=timestamp=>entry.phases.slice().reverse().find(phase=>Number(timestamp)>=Number(phase.startedAt))||entry.phases[0],phaseMatches=item=>{if(phaseFilter==='all')return true;const phase=entry.phaseById.get(item?.phaseId)||phaseAt(item?.timestamp);return phase?.type===phaseFilter;},timeMatches=item=>heatTimeOfDayMatches(item?.timestamp,filters.timeOfDay),sourceMatches=stop=>['connection','maxspeed'].includes(heatMode)||filters.source==='all'||filters.source==='manual'?(['connection','maxspeed'].includes(heatMode)||filters.source==='all'||stop.locationSource==='manual'||stop.manualLocation===true):stop.locationSource==='gps',areaMatches=item=>{if(areaFilter==='all')return true;const match=deliveryAreaMatch(item);if(areaFilter==='assigned')return!!match;if(areaFilter==='unassigned')return!match;return match?.area.id===areaFilter;};
    const stops=(saved.stops||[]).filter(stop=>phaseMatches(stop)&&timeMatches(stop)&&sourceMatches(stop)&&areaMatches(stop)),totes=(saved.totes||[]).filter(tote=>phaseMatches(tote)&&timeMatches(tote)&&areaMatches(tote)),connectionSamples=(saved.connectionSamples||[]).filter(sample=>phaseMatches(sample)&&timeMatches(sample)&&areaMatches(sample)),track=(saved.track||[]).map(raw=>{if(phaseFilter==='all'&&filters.timeOfDay==='all'&&areaFilter==='all')return raw;const point=normalizedMapPoint(trackPoint(raw));return point&&phaseMatches(point)&&timeMatches(point)&&areaMatches(point)?raw:null;}),validTrack=trackPointSlots({track}).some(Boolean);if(!stops.length&&!totes.length&&!connectionSamples.length&&!validTrack)return null;const segmentActive=stops.reduce((sum,stop)=>sum+(Number(stop.segmentMs)>0?Number(stop.segmentMs):0),0),fallbackActive=entry.active*((saved.stops?.length?stops.length/saved.stops.length:0)||1),active=segmentActive||fallbackActive,paceValue=stops.length&&active?pace(active/stops.length):0;if(filters.pace!=='all'&&heatPaceBand(paceValue,baseline)!==filters.pace)return null;return{route:{...saved,stops,totes,connectionSamples,track,recordedDistanceMeters:phaseFilter==='all'&&filters.timeOfDay==='all'&&areaFilter==='all'?saved.recordedDistanceMeters:0,_heatPaceStops:saved.stops,_heatIntervalRanges:['pace','intervals'].includes(heatMode)?atlasMetricRanges(saved):null},active,pace:paceValue};
  }
  function heatStopMemberId(saved,stop,routeIndex=0,stopIndex=0){const routeId=String(saved?.id??saved?.startedAt??routeIndex),stopId=String(stop?.id??`${stopIndex}:${stop?.timestamp??''}`);return`${routeId}::${stopId}`;}
  function buildHeatDataset(index,filters,now=Date.now()){
    const effectiveMinVisits=['connection','maxspeed'].includes(heatMode)?1:filters.minVisits,cacheKey=`${heatMode}:${index.signature}:${Math.floor(now/3600000)}:${JSON.stringify(filters)}`;if(heatDatasetCache?.key===cacheKey)return heatDatasetCache.dataset;const projected=index.entries.filter(entry=>heatRouteMatches(entry,filters,now)).map(entry=>({entry,projection:heatProjectRoute(entry,filters,index.baseline)})).filter(item=>item.projection),baseRoutes=projected.map(item=>item.projection.route),allClusters=buildStopVisitClusters(baseRoutes),visitClusters=allClusters.filter(cluster=>cluster.visits>=effectiveMinVisits);let viewRoutes=baseRoutes;if(effectiveMinVisits>1){const allowed=new Set(visitClusters.flatMap(cluster=>cluster.members));viewRoutes=baseRoutes.map((saved,routeIndex)=>({...saved,stops:(saved.stops||[]).filter((stop,stopIndex)=>allowed.has(heatStopMemberId(saved,stop,routeIndex,stopIndex)))})).filter(saved=>saved.stops.length);}const points=viewRoutes.flatMap(saved=>saved.stops||[]).filter(validMapPoint),zones=buildZones(viewRoutes),stops=viewRoutes.reduce((sum,saved)=>sum+(saved.stops?.length||0),0),locations=viewRoutes.reduce((sum,saved)=>sum+routeLocations(saved),0),stopActive=viewRoutes.reduce((sum,saved)=>sum+(saved.stops||[]).reduce((total,stop)=>total+(Number(stop.segmentMs)>0?Number(stop.segmentMs):0),0),0),active=stops?(stopActive||projected.reduce((sum,item)=>sum+item.projection.active,0)):0,distance=viewRoutes.reduce((sum,saved)=>sum+trackDistance(saved),0),dataset={routes:viewRoutes,points,zones,visitClusters,allClusters,stops,locations,active,distance,pace:stops&&active?pace(active/stops):0,days:new Set(viewRoutes.map(saved=>routeDayKey(saved))).size,paceTrails:null};heatDatasetCache={key:cacheKey,dataset};return dataset;
  }
  function applyHeatFilters(){const next=readHeatFilterControls();if(!next){toast('Choose a valid date range');return;}heatFilters=next;heatRange=next.dateFrom||next.dateTo?'custom':['all','30','365'].includes(next.time)?next.time:'custom';heatDatasetCache=null;heatShouldFit=true;syncHeatFilterControls();renderHeatMap();}
  function resetHeatFilters(){heatFilters={...HEAT_FILTER_DEFAULTS};heatRange='all';heatDatasetCache=null;heatShouldFit=true;syncHeatFilterControls();renderHeatMap();}
  function blendMapColor(first,second,amount){const safe=Math.max(0,Math.min(1,amount)),parse=value=>[1,3,5].map(index=>parseInt(value.slice(index,index+2),16)),a=parse(first),b=parse(second);return`#${a.map((value,index)=>Math.round(value+(b[index]-value)*safe).toString(16).padStart(2,'0')).join('')}`;}
  function historicalPaceColor(value,baseline){const palette=mapPalette(),center=baseline>0?baseline:18,ratio=Math.max(.65,Math.min(1.35,value/center));return ratio<=1?blendMapColor(palette.slow,palette.steady,(ratio-.65)/.35):blendMapColor(palette.steady,palette.fast,(ratio-1)/.35);}
  function visitFrequencyColor(value){const palette=mapPalette(),ratio=Math.max(0,Math.min(1,value));return ratio<=.5?blendMapColor(palette.repeatLow,palette.repeatMid,ratio*2):blendMapColor(palette.repeatMid,palette.repeatHigh,(ratio-.5)*2);}
  function historicalTrackIndex(points,stop,fallback=0){
    const timestamp=Number(stop?.timestamp),explicit=Number(stop?.trackIndex),hasExplicit=stop?.trackIndex!=null&&stop.trackIndex!==''&&Number.isInteger(explicit)&&explicit>=0&&explicit<points.length&&!!points[explicit];
    if(Number.isFinite(timestamp)&&timestamp>0){let index=Math.max(0,Math.min(points.length-1,fallback)),hasTimes=false;for(let i=index;i<points.length;i++){const pointTime=Number(points[i]?.timestamp);if(!Number.isFinite(pointTime)||pointTime<=0)continue;hasTimes=true;if(pointTime<=timestamp)index=i;else break;}if(hasTimes)return index;}
    return hasExplicit?explicit:fallback;
  }
  function paceSectionKey(first,second,referenceLatitude,cellMeters=34){const midLat=(first.lat+second.lat)/2,midLng=(first.lng+second.lng)/2,cosine=Math.max(.12,Math.abs(Math.cos(referenceLatitude*Math.PI/180))),x=Math.round(midLng*111320*cosine/cellMeters),y=Math.round(midLat*110574/cellMeters),bearing=(Math.atan2((second.lng-first.lng)*Math.cos(midLat*Math.PI/180),second.lat-first.lat)*180/Math.PI+360)%180,direction=Math.round(bearing/30)%6;return`${x}:${y}:${direction}`;}
  function atlasDeliveryIntervals(saved,pointSlots=null){
    const selected=new Set(saved.stops||[]),ordered=(saved._heatPaceStops||saved.stops||[]).slice(),ranges=saved._heatIntervalRanges||atlasMetricRanges(saved,true,pointSlots),phases=saved.phases||[],phaseOf=stop=>stop.phaseId||phases.slice().reverse().find(phase=>Number(stop.timestamp)>=Number(phase.startedAt))?.id||'phase-main',trusted=stop=>validMapPoint(stop)&&!(Number(stop.accuracy)>75)&&!['stale','weak'].includes(stop.locationReason)&&!['estimated','unavailable'].includes(stop.locationSource)&&!stop.estimatedLocation,intervals=[];
    let candidateCount=0;
    if(ordered.every(stop=>Number(stop.timestamp)>0))ordered.sort((a,b)=>Number(a.timestamp)-Number(b.timestamp));
    for(let index=1;index<ordered.length;index++){
      const before=ordered[index-1],stop=ordered[index];
      // Preserve original adjacency: a filtered-out stop never joins its neighbors.
      if(!selected.has(before)||!selected.has(stop))continue;
      candidateCount++;
      const from=Number(before.timestamp),to=Number(stop.timestamp),ms=to-from;
      if(!(from>0&&to>0)||phaseOf(before)!==phaseOf(stop)||!(ms>0)||!Number.isFinite(ms)||!trusted(before)||!trusted(stop)||[before,stop].some(item=>item.corrected===true||/^(correction|recover)/i.test(String(item.source||'')))||atlasMetricRangeOverlaps(ranges,from,to))continue;
      intervals.push({before,stop,from,to,ms});
    }
    return{intervals,ordered,candidateCount};
  }
  function buildHistoricalPaceTrails(all,personalBaseline,{pieceBudget=Infinity,liveIndex=null}={}){
    const bounded=Number.isFinite(pieceBudget),sourceRoutes=Array.isArray(all)?all:[];
    let latitudeTotal=0,pointCount=0,candidateCount=0,eligibleIntervals=0,mappedIntervals=0,mappedMs=0;
    if(!liveIndex)sourceRoutes.forEach(saved=>(saved.stops||[]).forEach(stop=>{const point=normalizedMapPoint(stop);if(point){latitudeTotal+=point.lat;pointCount++;}}));
    const referenceLatitude=liveIndex?.referenceLatitude??(pointCount?latitudeTotal/pointCount:defaultCenter[0]),sectionMap=new Map(),routePieces=[];
    sourceRoutes.forEach((saved,routeIndex)=>{
      const points=trackPointSlots(saved),breaks=new Set(trackBreakIndices(saved)),clean=atlasDeliveryIntervals(saved,points),indices=new Map(),pieces=[],routeId=String(saved.id??saved.startedAt??routeIndex);let cursor=0,chain=0;
      candidateCount+=clean.candidateCount;eligibleIntervals+=clean.intervals.length;
      clean.ordered.forEach(stop=>{cursor=Math.max(cursor,historicalTrackIndex(points,stop,cursor));indices.set(stop,cursor);});
      clean.intervals.forEach(interval=>{
        const start=indices.get(interval.before),end=indices.get(interval.stop),firstTime=Number(points[start]?.timestamp),lastTime=Number(points[end]?.timestamp);
        // Untimed and stale endpoint tracks cannot establish a local pace sample.
        if(!(end>start)||!(firstTime>0&&lastTime>0)||firstTime>interval.from||lastTime>interval.to||interval.from-firstTime>120000||interval.to-lastTime>120000){chain++;return;}
        const seen=new Set(),beforePieces=pieces.length;let part=[];
        const flush=()=>{
          if(part.length>1){
            // Identical 3 m corridor geometry keeps sample totals and values independent of display detail.
            const coords=simplifyHeatPath(part,3);
            for(let index=1;index<coords.length;index++){
              const first={lat:coords[index-1][0],lng:coords[index-1][1]},second={lat:coords[index][0],lng:coords[index][1]},meters=distanceM(first,second);if(!meters)continue;
              const steps=Math.max(1,Math.ceil(meters/30));
              for(let step=0;step<steps;step++){
                const from=step/steps,to=(step+1)/steps,a={lat:first.lat+(second.lat-first.lat)*from,lng:first.lng+(second.lng-first.lng)*from},b={lat:first.lat+(second.lat-first.lat)*to,lng:first.lng+(second.lng-first.lng)*to},key=paceSectionKey(a,b,referenceLatitude);
                if(liveIndex){
                  if(seen.has(key))continue;
                  seen.add(key);
                  const cell=liveIndex.byKey.get(key)||{key,count:0,totalMs:0,routeCount:0};
                  if(cell.lastRoute!==routeId){cell.routeCount++;cell.lastRoute=routeId;}
                  cell.count++;cell.totalMs+=interval.ms;liveIndex.byKey.set(key,cell);
                  continue;
                }
                pieces.push({a,b,key,chain});
                if(!seen.has(key)){
                  seen.add(key);const section=sectionMap.get(key)||{key,lat:(a.lat+b.lat)/2,lng:(a.lng+b.lng)/2,samples:[],totalMs:0,routeIds:new Set()};
                  // One interval contributes once to each traversed corridor cell.
                  // Locations and packages never multiply its delivery pace.
                  section.samples.push(pace(interval.ms));section.totalMs+=interval.ms;section.routeIds.add(routeId);sectionMap.set(key,section);
                }
              }
            }
          }
          part=[];
        };
        for(let index=start+1;index<=end;index++){
          const first=points[index-1],second=points[index];
          if(breaks.has(index)||!heatTrackEdgeIsContinuous(first,second)){flush();chain++;continue;}
          if(!part.length)part.push([first.lat,first.lng]);part.push([second.lat,second.lng]);
        }
        flush();chain++;
        if(liveIndex&&seen.size){liveIndex.n++;liveIndex.ms+=interval.ms;}
        if(pieces.length>beforePieces){mappedIntervals++;mappedMs+=interval.ms;}
      });
      if(pieces.length)routePieces.push(pieces);
    });
    if(liveIndex)return;
    const sections=[...sectionMap.values()].map(section=>({...section,averageMs:section.totalMs/section.samples.length,averagePace:pace(section.totalMs/section.samples.length),medianPace:medianNumber(section.samples),routeCount:section.routeIds.size,reliable:section.routeIds.size>=2})),byKey=new Map(sections.map(section=>[section.key,section])),baseline=mappedIntervals?pace(mappedMs/mappedIntervals):personalBaseline>0?personalBaseline:18,runs=[];
    sections.forEach(section=>{const ratio=Math.max(.65,Math.min(1.35,section.averagePace/baseline));section.band=Math.round(ratio*16)/16;section.color=historicalPaceColor(section.band*baseline,baseline);});
    const sameCoordinate=(first,second)=>first&&second&&Math.abs(first[0]-second.lat)<1e-7&&Math.abs(first[1]-second.lng)<1e-7;
    routePieces.forEach(pieces=>{
      let run=null;
      const flush=()=>{if(!run||run.coords.length<2)return;const stats=[...run.sectionKeys].map(key=>byKey.get(key)).filter(Boolean);runs.push({coords:bounded?simplifyHeatPath(run.coords,6):run.coords,color:run.color,reliable:run.reliable,pace:medianNumber(stats.map(stat=>stat.averagePace)),observations:Math.max(...stats.map(stat=>stat.samples.length)),routeCount:Math.max(...stats.map(stat=>stat.routeCount))});};
      pieces.forEach(piece=>{
        const section=byKey.get(piece.key);if(!section)return;
        const band=section.band,color=section.color,token=`${piece.chain}:${band}:${section.reliable?1:0}`;
        if(!run||run.token!==token||!sameCoordinate(run.coords.at(-1),piece.a)){flush();run={token,color,reliable:section.reliable,coords:[[piece.a.lat,piece.a.lng],[piece.b.lat,piece.b.lng]],sectionKeys:new Set([piece.key])};}
        else{run.coords.push([piece.b.lat,piece.b.lng]);run.sectionKeys.add(piece.key);}
      });flush();
    });
    return{runs,sections,byKey,baseline,referenceLatitude,reliableSections:sections.filter(section=>section.reliable).length,candidateCount,eligibleIntervals,mappedIntervals,mappedMs};
  }
  function groupHeatPaceRuns(runs){
    const groups=new Map();
    (runs||[]).forEach(run=>{
      // A bounded set of visual styles shares SVG paths; local tooltip values
      // are resolved from the touched cell, never from unrelated grouped roads.
      const key=[run.color,run.reliable?1:0].join('|');let group=groups.get(key);
      if(!group){group={...run,coords:[]};groups.set(key,group);}group.coords.push(run.coords);
    });
    return [...groups.values()];
  }
  function atlasPaceSectionAt(model,point,reliable,color=null){
    if(!point||!model?.byKey)return null;
    const cosine=Math.max(.12,Math.abs(Math.cos(model.referenceLatitude*Math.PI/180))),x=Math.round(point.lng*111320*cosine/34),y=Math.round(point.lat*110574/34);let nearest=80,best=null;
    for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let direction=0;direction<6;direction++){
      const section=model.byKey.get(`${x+dx}:${y+dy}:${direction}`);if(!section||section.reliable!==reliable||color&&section.color!==color)continue;
      const meters=distanceM(point,section);if(meters<nearest){nearest=meters;best=section;}
    }
    return best;
  }
  function atlasPaceTooltip(section){
    if(!section)return'Delivery pace · tap a colored road for its local estimate';
    return`<b>${section.averagePace.toFixed(1)} stops/hr</b><br>${formatInterval(section.averageMs)} average interval<br>${section.samples.length} interval${section.samples.length===1?'':'s'} · ${section.routeCount} route${section.routeCount===1?'':'s'}${section.reliable?' · repeat-supported':' · preliminary'}<br>Travel + delivery work; not driving speed<br>Approximate GPS corridor, not a named street`;
  }
  function drawHistoricalPaceTrails(model,targetLayer){
    return groupHeatPaceRuns(model.runs).map(run=>{
      const line=L.polyline(run.coords,{className:'historical-pace-trail',color:run.color,weight:run.reliable?6:4,opacity:run.reliable?.9:.6,dashArray:null,lineCap:'round',lineJoin:'round',smoothFactor:.75}),update=event=>line.setTooltipContent(atlasPaceTooltip(atlasPaceSectionAt(model,event.latlng,run.reliable,run.color)));
      return line.bindTooltip(atlasPaceTooltip(null),{direction:'top'}).on('mouseover mousemove',update).on('click',event=>{update(event);line.openTooltip(event.latlng);}).addTo(targetLayer);
    });
  }
  function atlasPaceFindings(model){
    if(!model.sections.length)return{list:'<div class="empty-state"><p>No eligible delivery-pace corridors in this selection yet. This view needs two adjacent stops in one phase and a continuous timed GPS path between them. Recorded roads provide background context when available.</p></div>',title:'Delivery pace needs a little more history',text:'Phase starts, saved breaks, corrected stop timing and GPS gaps are excluded. The first stop alone never becomes a street pace estimate.'};
    const supported=model.sections.filter(section=>section.reliable),pool=supported.length?supported:model.sections,chosen=[];
    const choose=(order,label)=>{for(const section of pool.slice().sort((a,b)=>order*(a.averagePace-b.averagePace)||b.samples.length-a.samples.length)){if(chosen.some(item=>distanceM(item.section,section)<150))continue;chosen.push({section,label});break;}};
    const range=pool.reduce((span,section)=>[Math.min(span[0],section.averagePace),Math.max(span[1],section.averagePace)],[Infinity,0]),consistent=range[1]-range[0]<=Math.max(.5,model.baseline*.03);
    if(consistent)choose(-1,supported.length?'Consistent supported corridor':'Consistent preliminary corridor');
    else{choose(-1,supported.length?'Fastest supported corridor':'Quickest preliminary corridor');choose(1,supported.length?'Slowest supported corridor':'Slowest preliminary corridor');}
    const list=`<div class="pace-trail-summary"><b>${model.mappedIntervals.toLocaleString()} mapped stop intervals · ${model.baseline.toFixed(1)} stops/hr</b><span>${model.reliableSections.toLocaleString()} corridor cells have repeat-route support. Lighter trails are preliminary.</span></div>`+chosen.map(({section,label})=>`<button type="button" class="zone-row heat-focus-row atlas-pace-finding" data-heat-lat="${section.lat}" data-heat-lng="${section.lng}"><span class="zone-letter" style="background:${historicalPaceColor(section.averagePace,model.baseline)}">${label.startsWith('Consistent')?'≈':label.startsWith('Fast')||label.startsWith('Quick')?'↑':'↓'}</span><span><b>${label}</b><small>${section.samples.length} interval${section.samples.length===1?'':'s'} · ${section.routeCount} route${section.routeCount===1?'':'s'} · tap to locate</small></span><span class="zone-score"><strong>${section.averagePace.toFixed(1)}/hr</strong><span>${formatInterval(section.averageMs)} avg</span></span></button>`).join('');
    return{list,title:'Delivery stops per hour, along your roads',text:`The ${model.baseline.toFixed(1)} stops/hr baseline uses ${model.mappedIntervals.toLocaleString()} clean, mapped intervals in this selection. Each interval includes travel and delivery work and informs the GPS corridors it crossed. This is an approximate delivery pattern, not vehicle speed or an exact measurement of one named street.`};
  }

  function buildStopVisitClusters(all,radiusMeters=32){
    const events=[];all.forEach((saved,routeIndex)=>(saved.stops||[]).forEach((stop,stopIndex)=>{if(!validMapPoint(stop))return;const accuracy=Number(stop.accuracy);if(Number.isFinite(accuracy)&&accuracy>75)return;events.push({lat:Number(stop.lat),lng:Number(stop.lng),accuracy:Number.isFinite(accuracy)&&accuracy>0?accuracy:25,timestamp:Number(stop.timestamp)||Number(saved.startedAt)||0,segmentMs:Number(stop.segmentMs),locations:stopLocations(stop),routeId:String(saved.id??saved.startedAt??routeIndex),memberId:heatStopMemberId(saved,stop,routeIndex,stopIndex)});}));if(!events.length)return[];
    const referenceLatitude=events.reduce((total,event)=>total+event.lat,0)/events.length,cosine=Math.max(.12,Math.abs(Math.cos(referenceLatitude*Math.PI/180))),project=event=>({x:event.lng*111320*cosine,y:event.lat*110574}),grid=new Map(),clusters=[];events.sort((a,b)=>a.accuracy-b.accuracy||a.timestamp-b.timestamp);
    events.forEach(event=>{const projected=project(event),cellX=Math.floor(projected.x/radiusMeters),cellY=Math.floor(projected.y/radiusMeters),candidates=new Set();for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)(grid.get(`${cellX+x}:${cellY+y}`)||[]).forEach(cluster=>candidates.add(cluster));let best=null,bestDistance=Infinity;candidates.forEach(cluster=>{const meters=distanceM(cluster,event);if(meters<=radiusMeters&&meters<bestDistance){best=cluster;bestDistance=meters;}});if(!best){const weight=1/Math.max(8,event.accuracy)**2;best={id:`visit-${clusters.length+1}`,lat:event.lat,lng:event.lng,weight,visits:0,routeIds:new Set(),days:new Set(),firstAt:event.timestamp,lastAt:event.timestamp,totalSegment:0,paceSamples:0,totalLocations:0,members:[]};clusters.push(best);const key=`${cellX}:${cellY}`;(grid.get(key)||grid.set(key,[]).get(key)).push(best);}const weight=1/Math.max(8,event.accuracy)**2;if(best.visits){best.lat=(best.lat*best.weight+event.lat*weight)/(best.weight+weight);best.lng=(best.lng*best.weight+event.lng*weight)/(best.weight+weight);best.weight+=weight;}if(!best.routeIds.has(event.routeId))best.visits++;best.routeIds.add(event.routeId);best.days.add(new Date(event.timestamp).toDateString());best.firstAt=Math.min(best.firstAt,event.timestamp);best.lastAt=Math.max(best.lastAt,event.timestamp);if(Number.isFinite(event.segmentMs)&&event.segmentMs>0){best.totalSegment+=event.segmentMs;best.paceSamples++;}best.totalLocations+=event.locations;best.members.push(event.memberId);const center=project(best),centerKey=`${Math.floor(center.x/radiusMeters)}:${Math.floor(center.y/radiusMeters)}`;const bucket=grid.get(centerKey)||[];if(!bucket.includes(best)){bucket.push(best);grid.set(centerKey,bucket);}});
    return clusters.sort((a,b)=>b.visits-a.visits||b.lastAt-a.lastAt);
  }
  function addStopVisitCluster(cluster,targetMap,{compact=false,maxVisits=cluster.visits}={}){const count=cluster.visits,multi=cluster.totalLocations>count,size=compact?(count>=10?28:24):count>=100?42:count>=10?36:count>1?32:22,color=visitFrequencyColor(count/Math.max(1,maxVisits)),icon=L.divIcon({className:'visit-cluster-icon',html:`<span class="visit-cluster-marker${count>1?' repeat':''}${multi?' multi':''}${compact?' compact':''}" style="--visit-color:${color}"><b>${count}</b>${multi?'<i>M</i>':''}</span>`,iconSize:[size,size],iconAnchor:[size/2,size/2],popupAnchor:[0,-size/2]}),average=cluster.paceSamples?pace(cluster.totalSegment/cluster.paceSamples):0,title=`${count} visit${count===1?'':'s'} to this GPS delivery area`,popup=`<div class="visit-cluster-popup"><strong class="visit-cluster-title">${title}</strong><span class="visit-cluster-meta">${cluster.routeIds.size} route${cluster.routeIds.size===1?'':'s'} · ${cluster.days.size} delivery day${cluster.days.size===1?'':'s'}${average?` · ${average.toFixed(1)}/hr average segment`:''}</span><span class="visit-cluster-dates">First ${dateLabel(cluster.firstAt)} · latest ${dateLabel(cluster.lastAt)}</span>${multi?`<span class="visit-cluster-meta">${cluster.totalLocations} delivery locations recorded across these visits</span>`:''}<small class="visit-cluster-note">Approximate match grouped within 32 m using saved GPS.</small></div>`;return L.marker([cluster.lat,cluster.lng],{icon,zIndexOffset:compact?550:600,title,alt:title,keyboard:true}).bindTooltip(title,{direction:'top',offset:[0,-size/2]}).bindPopup(popup,{className:'visit-cluster-leaflet-popup',maxWidth:280}).addTo(targetMap);}
  function addStopVisitDot(point,targetMap){const palette=mapPalette(),savedAt=point.lastAt??point.timestamp,title=`Saved delivery${savedAt?` · ${dateLabel(savedAt)}`:''}`;return L.circleMarker([point.lat,point.lng],{className:'alltime-stop-dot',radius:3.5,color:palette.stopEdge,fillColor:palette.stop,weight:1.25,opacity:.92,fillOpacity:.82}).bindTooltip(title,{direction:'top'}).addTo(targetMap);}
  function prepareDensitySurface(rawPoints,profile){
    const viewport=heatViewportPoints(rawPoints),allowed=new Set(viewport.map(point=>`${Number(point[0]).toFixed(6)}:${Number(point[1]).toFixed(6)}`)),trusted=(rawPoints||[]).map(raw=>{const point=normalizedMapPoint(raw),accuracy=Number(raw?.accuracy);if(!point||Number.isFinite(accuracy)&&accuracy>75||!allowed.has(`${point.lat.toFixed(6)}:${point.lng.toFixed(6)}`))return null;return{lat:point.lat,lng:point.lng,weight:Math.max(1,stopLocations(raw))};}).filter(Boolean),limit=profile.mode==='lite'?900:2500;
    if(!trusted.length)return{points:[],bins:[],cellMeters:profile.mode==='lite'?34:22,sourceCount:0,p95:1};
    const latitude=medianNumber(trusted.map(point=>point.lat)),cosine=Math.max(.12,Math.abs(Math.cos(latitude*Math.PI/180))),project=point=>({x:point.lng*111320*cosine,y:point.lat*110574}),projected=trusted.map(point=>({...point,...project(point)}));let cellMeters=profile.mode==='lite'?34:22,bins=[];
    for(let attempt=0;attempt<14;attempt++){
      const groups=new Map();projected.forEach(point=>{const key=`${Math.floor(point.x/cellMeters)}:${Math.floor(point.y/cellMeters)}`,group=groups.get(key)||{latTotal:0,lngTotal:0,weight:0,events:0};group.latTotal+=point.lat*point.weight;group.lngTotal+=point.lng*point.weight;group.weight+=point.weight;group.events++;groups.set(key,group);});bins=[...groups.values()].map(group=>({lat:group.latTotal/group.weight,lng:group.lngTotal/group.weight,weight:group.weight,events:group.events}));if(bins.length<=limit)break;cellMeters*=1.34;
    }
    if(bins.length>limit)bins=bins.sort((a,b)=>b.weight-a.weight).slice(0,limit);const weights=bins.map(bin=>bin.weight).sort((a,b)=>a-b),p95=weights[Math.min(weights.length-1,Math.floor((weights.length-1)*.95))]||1;bins=bins.map(bin=>({...bin,intensity:Math.max(.16,Math.min(1,Math.sqrt(bin.weight/p95)))}));return{points:bins.map(bin=>[bin.lat,bin.lng,bin.intensity]),bins,cellMeters,sourceCount:trusted.length,p95};
  }
  // Derived review maps. No new GPS collection or persisted telemetry.
  function atlasMetricRanges(saved,includeTrack=true,pointSlots=null){
    const ranges=[],end=Number(saved?.endedAt)||Date.now(),add=(from,to)=>{from=Number(from);to=Number(to);if(Number.isFinite(from)&&from>0&&Number.isFinite(to)&&to>=from)ranges.push([from,to]);};
    (saved?.pauses||[]).forEach(pause=>add(pause.startedAt,pause.endedAt||end));
    (saved?.trackBreakTimes||[]).forEach(time=>add(time,time));
    if(includeTrack){const slots=pointSlots||trackPointSlots(saved);let previous=null,invalid=false;slots.forEach(point=>{if(!point){if(previous)invalid=true;return;}if(previous&&(invalid||!heatTrackEdgeIsContinuous(previous,point)))add(previous.timestamp,point.timestamp);previous=point;invalid=false;});}
    ranges.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const merged=[];ranges.forEach(range=>{const last=merged.at(-1);if(last&&range[0]<=last[1])last[1]=Math.max(last[1],range[1]);else merged.push(range.slice());});return merged;
  }
  function atlasMetricRangeOverlaps(ranges,from,to){
    let left=0,right=ranges.length;while(left<right){const middle=(left+right)>>1;if(ranges[middle][1]<=from)left=middle+1;else right=middle;}
    const range=ranges[left];return!!range&&(range[0]<to||range[0]===range[1]&&range[0]===to);
  }
  function atlasMetricReferenceLatitude(all){let total=0,count=0;(all||[]).forEach(saved=>{const point=(saved.stops||[]).find(validMapPoint)||trackPoint((saved.track||[]).find(raw=>validMapPoint(trackPoint(raw))));if(validMapPoint(point)){total+=Number(point.lat);count++;}});return count?total/count:defaultCenter[0];}
  function atlasMetricGrid(kind,profile,referenceLatitude,{bounded=false,initialCellMeters=kind==='maxspeed'?60:100}={}){
    const limit=bounded?(profile?.mode==='lite'?320:640):Infinity,cosine=Math.max(.12,Math.abs(Math.cos(referenceLatitude*Math.PI/180)));let cellMeters=initialCellMeters,groups=new Map(),sourceCount=0,latestPoint=null;
    const key=group=>`${group.cellX}:${group.cellY}:${group.direction}`;
    const merge=(into,other)=>{into.count+=other.count;into.totalMs+=other.totalMs;into.firstAt=Math.min(into.firstAt,other.firstAt);into.lastAt=Math.max(into.lastAt,other.lastAt);other.routeIds.forEach(id=>into.routeIds.add(id));const prefer=kind==='maxspeed'?(other.maxMps>into.maxMps||other.maxMps===into.maxMps&&other.anchor.timestamp<into.anchor.timestamp):other.anchor.timestamp>into.anchor.timestamp;if(prefer){into.anchor=other.anchor;into.maxMps=other.maxMps;}return into;};
    const coarsen=()=>{const wider=new Map();groups.forEach(group=>{group.cellX=Math.floor(group.cellX/2);group.cellY=Math.floor(group.cellY/2);const id=key(group),prior=wider.get(id);wider.set(id,prior?merge(prior,group):group);});groups=wider;cellMeters*=2;};
    return{add(sample){const count=Number(sample.count)||1,anchor=sample.anchor||sample,group={cellX:Math.floor(sample.lng*111320*cosine/cellMeters),cellY:Math.floor(sample.lat*110574/cellMeters),direction:kind==='maxspeed'?sample.direction:0,count,totalMs:sample.totalMs??(sample.ms||0)*count,maxMps:sample.maxMps??sample.mps??0,firstAt:sample.firstAt??anchor.timestamp,lastAt:sample.lastAt??anchor.timestamp,routeIds:sample.routeIds?new Set(sample.routeIds):new Set([sample.routeId]),anchor},id=key(group),prior=groups.get(id);groups.set(id,prior?merge(prior,group):group);sourceCount+=count;if(!latestPoint||anchor.timestamp>latestPoint.timestamp)latestPoint={lat:anchor.lat,lng:anchor.lng,timestamp:anchor.timestamp};while(groups.size>limit)coarsen();},finish(){const bins=[...groups.values()].map(group=>({...group,key:key(group),lat:group.anchor.lat,lng:group.anchor.lng,coords:group.anchor.coords,averageMs:group.totalMs/group.count,routeCount:group.routeIds.size}));bins.sort((a,b)=>kind==='maxspeed'?b.maxMps-a.maxMps||b.count-a.count:b.averageMs-a.averageMs||b.count-a.count);let minValue=Infinity,maxValue=0,totalMs=0;bins.forEach(bin=>{const value=kind==='maxspeed'?bin.maxMps:bin.averageMs;minValue=Math.min(minValue,value);maxValue=Math.max(maxValue,value);totalMs+=bin.totalMs;});return{kind,bins,sourceCount,latestPoint,cellMeters,limit,referenceLatitude,minValue:Number.isFinite(minValue)?minValue:0,maxValue,maxMps:bins[0]?.maxMps||0,averageMs:sourceCount?totalMs/sourceCount:0};}};
  }
  function atlasSpeedEdge(first,second,broken=false){
    if(broken||!first||!second)return null;
    const from=Number(first.timestamp),to=Number(second.timestamp),seconds=(to-from)/1000;
    if(!(from>0&&to>0&&seconds>=2&&seconds<=20)||[first,second].some(point=>Number(point.accuracy)>50))return null;
    // The 2–20 s and <=55 m/s bounds are stricter than the shared GPS-gap/jump
    // guards. One measured distance therefore covers both continuity and speed.
    const meters=distanceM(first,second),mps=meters/seconds;if(!(meters>=8&&mps>=2&&mps<=55))return null;
    const latitude=(first.lat+second.lat)/2*Math.PI/180,x=(second.lng-first.lng)*Math.cos(latitude),y=second.lat-first.lat,length=Math.hypot(x,y);
    return{first,second,from,to,mps,meters,dx:x/length,dy:y/length,direction:Math.round(((Math.atan2(x,y)*180/Math.PI+360)%180)/30)%6};
  }
  function atlasSpeedPieces(edge,referenceLatitude,visit){const steps=Math.max(1,Math.ceil(edge.meters/45)),cosine=Math.max(.12,Math.abs(Math.cos(referenceLatitude*Math.PI/180)));for(let index=0;index<steps;index++){const at=value=>[edge.first.lat+(edge.second.lat-edge.first.lat)*value,edge.first.lng+(edge.second.lng-edge.first.lng)*value],coords=[at(index/steps),at((index+1)/steps)],lat=(coords[0][0]+coords[1][0])/2,lng=(coords[0][1]+coords[1][1])/2,key=`${Math.floor(lng*111320*cosine/60)}:${Math.floor(lat*110574/60)}:${edge.direction}`;visit({lat,lng,coords,key});}}
  function buildMaxSpeedMap(all,profile){
    const referenceLatitude=atlasMetricReferenceLatitude(all),grid=atlasMetricGrid('maxspeed',profile,referenceLatitude),traces=[];let candidateCount=0,acceptedEdges=0;
    (all||[]).forEach((saved,routeIndex)=>{const slots=trackPointSlots(saved),breaks=new Set(trackBreakIndices(saved)),ranges=atlasMetricRanges(saved,false),edges=slots.map((point,index)=>index?atlasSpeedEdge(slots[index-1],point,breaks.has(index)):null),routeId=String(saved.id??saved.startedAt??routeIndex),indices=[];
      for(let index=2;index<edges.length-1;index++){const edge=edges[index];if(!edge)continue;candidateCount++;const before=edges[index-1],after=edges[index+1];if(!before||!after||atlasMetricRangeOverlaps(ranges,before.from,after.to))continue;
        if([before,after].some(neighbor=>neighbor.mps<edge.mps*.6||neighbor.mps>edge.mps*1.65||neighbor.dx*edge.dx+neighbor.dy*edge.dy<.35))continue;
        indices.push(index);acceptedEdges++;const seen=new Set();atlasSpeedPieces(edge,referenceLatitude,piece=>{if(seen.has(piece.key))return;seen.add(piece.key);grid.add({...piece,mps:edge.mps,direction:edge.direction,timestamp:edge.to,routeId});});
      }
      if(indices.length)traces.push({saved,indices:Uint32Array.from(indices)});
    });const result=grid.finish();return{...result,sourceCount:acceptedEdges,cellObservations:result.sourceCount,candidateCount,traces,byKey:new Map(result.bins.map(bin=>[bin.key,bin]))};
  }
  function buildStopIntervalMap(all,profile){
    const grid=atlasMetricGrid('intervals',profile,atlasMetricReferenceLatitude(all));let candidateCount=0;
    (all||[]).forEach((saved,routeIndex)=>{const clean=atlasDeliveryIntervals(saved),routeId=String(saved.id??saved.startedAt??routeIndex);candidateCount+=clean.candidateCount;clean.intervals.forEach(({stop,to,ms})=>grid.add({lat:Number(stop.lat),lng:Number(stop.lng),ms,timestamp:to,routeId}));});
    return{...grid.finish(),candidateCount};
  }
  function atlasSpeedLabel(mps){return`${(Number(mps||0)*(distanceUnits==='kilometers'?3.6:2.2369362921)).toFixed(0)} ${distanceUnits==='kilometers'?'km/h':'mph'}`;}
  function atlasMetricColor(bin,model){const palette=mapPalette(),minimum=model.minValue,maximum=model.maxValue,value=model.kind==='maxspeed'?bin.maxMps:bin.averageMs,ratio=maximum-minimum>(model.kind==='maxspeed'?.5:0)?Math.max(0,Math.min(1,(value-minimum)/(maximum-minimum))):.5;return blendMapColor(palette.tail,palette.repeatHigh,ratio);}
  function atlasMetricTooltip(bin,model){const speed=model.kind==='maxspeed',value=speed?`${atlasSpeedLabel(bin.maxMps)} max GPS estimate`:`${formatInterval(bin.averageMs)} average stop interval`;return`<b>${escapeHtml(value)}</b><br>${bin.count} ${speed?'corroborated speed sample':'stop interval'}${bin.count===1?'':'s'} · ${bin.routeCount} route${bin.routeCount===1?'':'s'}${speed?`<br>Peak ${escapeHtml(dateLabel(bin.anchor.timestamp))} · ${escapeHtml(timeLabel(bin.anchor.timestamp))}`:''}<br>${speed?'Recorded motion only · GPS estimate':'Travel + stop work · saved breaks excluded'}`;}
  function atlasSpeedBand(bin,model){return model.maxValue-model.minValue>.5?Math.min(15,Math.max(0,Math.floor((bin.maxMps-model.minValue)/(model.maxValue-model.minValue)*15))):7;}
  function atlasSpeedDrawGroups(model,profile){
    const detail=profile?.mode==='lite'?'lite':'full';if(model.drawGroupsDetail===detail&&model.drawGroups)return model.drawGroups;
    const groups=new Map(),seenPieces=new Map(),cosine=Math.max(.12,Math.abs(Math.cos(model.referenceLatitude*Math.PI/180)));
    // Lite combines repeat strokes only when both endpoints are within 3 m.
    // Its additional 3 m shape simplification keeps total display error bounded
    // by the existing 6 m Lite tolerance. Statistical cells remain unchanged.
    const coordinateKey=point=>detail==='lite'?`${Math.round(point[0]*110574/3)},${Math.round(point[1]*111320*cosine/3)}`:point.join(','),near=(a,b)=>Math.hypot((a[0]-b[0])*111320,(a[1]-b[1])*111320)<=3;
    const alreadyDrawn=(coords,band)=>{const a=coordinateKey(coords[0]),b=coordinateKey(coords[1]),forward=a<b,key=`${band}:${forward?`${a}:${b}`:`${b}:${a}`}`,first=coords[forward?0:1],second=coords[forward?1:0],prior=seenPieces.get(key);if(prior&&(detail==='full'||prior.some(piece=>near(first,piece[0])&&near(second,piece[1]))))return true;if(prior)prior.push([first,second]);else seenPieces.set(key,[[first,second]]);return false;};
    model.traces.forEach(trace=>{
      let run=null,previousIndex=-2;
      const flush=()=>{if(!run||run.coords.length<2)return;const group=groups.get(run.band)||{band:run.band,coords:[],sampleBin:run.bin};group.coords.push(detail==='lite'?simplifyHeatPath(run.coords,3):run.coords);groups.set(run.band,group);run=null;};
      trace.indices.forEach(index=>{
        const first=normalizedMapPoint(trackPoint(trace.saved.track[index-1])),second=normalizedMapPoint(trackPoint(trace.saved.track[index])),edge=atlasSpeedEdge(first,second);if(!edge){flush();return;}if(index!==previousIndex+1)flush();previousIndex=index;
        atlasSpeedPieces(edge,model.referenceLatitude,piece=>{const bin=model.byKey.get(piece.key);if(!bin){flush();return;}const band=atlasSpeedBand(bin,model);if(alreadyDrawn(piece.coords,band)){flush();return;}if(!run||run.band!==band){flush();run={band,bin,coords:piece.coords};}else run.coords.push(piece.coords[1]);});
      });flush();
    });model.drawGroupsDetail=detail;model.drawGroups=[...groups.values()];return model.drawGroups;
  }
  function atlasSpeedBinAt(model,point,band){const cosine=Math.max(.12,Math.abs(Math.cos(model.referenceLatitude*Math.PI/180))),x=Math.floor(point.lng*111320*cosine/60),y=Math.floor(point.lat*110574/60);let best=null,nearest=Infinity;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let direction=0;direction<6;direction++){const bin=model.byKey.get(`${x+dx}:${y+dy}:${direction}`);if(!bin||atlasSpeedBand(bin,model)!==band)continue;const distance=distanceM(point,bin);if(distance<nearest){best=bin;nearest=distance;}}return best;}
  function atlasVisibleIntervalMap(model,bounds,profile){const grid=atlasMetricGrid('intervals',profile,model.referenceLatitude,{bounded:true,initialCellMeters:100});model.bins.forEach(bin=>{if(!bounds||bin.lat>=bounds.south&&bin.lat<=bounds.north&&bin.lng>=bounds.west&&bin.lng<=bounds.east)grid.add(bin);});return grid.finish();}
  function drawAtlasMetricMap(model,targetLayer,profile){
    if(model.kind==='maxspeed'){atlasSpeedDrawGroups(model,profile).forEach(group=>{const color=blendMapColor(mapPalette().tail,mapPalette().repeatHigh,group.band/15),line=L.polyline(group.coords,{className:'atlas-maxspeed-trail',color,weight:6,opacity:.9,lineCap:'round',lineJoin:'round',smoothFactor:.75}),update=event=>{const bin=atlasSpeedBinAt(model,event.latlng,group.band);line.setTooltipContent(bin?atlasMetricTooltip(bin,model):'Corroborated GPS speed estimate · zoom in for local details');};line.bindTooltip('GPS speed estimate',{direction:'top'}).on('mouseover mousemove',update).on('click',event=>{update(event);line.openTooltip(event.latlng);}).addTo(targetLayer);});return;}
    const instance=zoneMap,layer=L.layerGroup().addTo(targetLayer),redraw=()=>{const bounds=instance?.getBounds?.().pad(.08),view=bounds?{south:bounds.getSouth(),north:bounds.getNorth(),west:bounds.getWest(),east:bounds.getEast()}:null,visible=atlasVisibleIntervalMap(model,view,profile);layer.clearLayers();visible.bins.forEach(bin=>{const color=atlasMetricColor(bin,model);L.circleMarker([bin.lat,bin.lng],{className:'atlas-interval-marker',radius:Math.min(12,7+Math.log2(bin.count+1)),color,fillColor:color,weight:2,opacity:.9,fillOpacity:.5}).bindTooltip(atlasMetricTooltip(bin,model),{direction:'top'}).addTo(layer);});};
    instance?.on('moveend zoomend',redraw);layer.on('remove',()=>instance?.off('moveend zoomend',redraw));redraw();
  }
  function atlasMetricFindings(model){
    const speed=model.kind==='maxspeed',title=speed?'Maximum recorded GPS speed':'Time between completed stops',empty=speed?'No corroborated speed estimates in this range. A short sequence of timestamped GPS movement is needed.':'No eligible stop intervals in this range. Two adjacent mapped stops in the same phase are needed; breaks and flagged gaps are skipped.',list=model.bins.length?model.bins.slice(0,6).map((bin,index)=>`<button type="button" class="zone-row heat-focus-row atlas-metric-row" data-heat-lat="${bin.lat}" data-heat-lng="${bin.lng}"><span class="zone-letter" style="background:${atlasMetricColor(bin,model)}">${index+1}</span><span><b>${speed?'Recorded road cell':'Stop area'} ${index+1}</b><small>${bin.count} sample${bin.count===1?'':'s'} · ${bin.routeCount} route${bin.routeCount===1?'':'s'}</small></span><span class="zone-score"><strong>${escapeHtml(speed?atlasSpeedLabel(bin.maxMps):formatInterval(bin.averageMs))}</strong><span>${speed?'max GPS estimate':'mean interval'}</span></span></button>`).join(''):`<div class="empty-state"><p>${empty}</p></div>`,text=model.sourceCount?(speed?`${atlasSpeedLabel(model.maxMps)} is the highest corroborated GPS estimate in this selection. Qualified roads share the highest supported speed in each approximately 60 m direction cell; brief peaks can be missed.`:`${formatInterval(model.averageMs)} is the average of ${model.sourceCount.toLocaleString()} eligible stop intervals. Intervals include travel and stop work; they do not identify what caused a delay. Zoom in to separate nearby 100 m cells.`)+` All eligible samples contribute across ${model.bins.length.toLocaleString()} cells.`:empty;return{title,text,list};
  }
  function renderAtlasMetricFallback(model){forceHeatLiteSession();destroyHeatMap();const container=$('#zoneMap');if(!container)return false;container.innerHTML=`<div class="heat-static-fallback stop-time-static-fallback"><div><b>${model.kind==='maxspeed'?'GPS speed':'Stop interval'} results are preserved</b><small>The interactive map could not start. ${model.sourceCount.toLocaleString()} eligible samples remain summarized below.</small></div></div>`;zoneMapEmergency=true;heatLastFitPoints=model.bins.map(bin=>[bin.lat,bin.lng]);setHeatMapStatus('Map unavailable · saved results remain below.','lite');return true;}
  function buildStopTimeSurface(all,profile){
    const samples=[];let mappedStops=0;(all||[]).forEach((saved,routeIndex)=>(saved.stops||[]).forEach((stop,stopIndex)=>{const point=normalizedMapPoint(stop),accuracy=Number(stop.accuracy);if(!point||Number.isFinite(accuracy)&&accuracy>75)return;mappedStops++;const estimate=stopServiceEstimate(saved,stop);if(!estimate||!Number.isFinite(estimate.ms)||estimate.ms<30000||estimate.ms>1800000)return;samples.push({lat:point.lat,lng:point.lng,ms:estimate.ms,source:estimate.source,confidence:estimate.confidence,routeId:String(saved.id??saved.startedAt??routeIndex),stopId:String(stop.id??stopIndex),timestamp:Number(stop.timestamp)||Number(saved.startedAt)||0});}));
    if(!samples.length)return{points:[],bins:[],sourceCount:0,mappedStops,coverage:0,p10:0,p50:0,p90:0,variationMs:0,latestPoint:null,cellMeters:profile.mode==='lite'?74:56};
    const latitude=medianNumber(samples.map(sample=>sample.lat)),cosine=Math.max(.12,Math.abs(Math.cos(latitude*Math.PI/180))),project=sample=>({x:sample.lng*111320*cosine,y:sample.lat*110574}),projected=samples.map(sample=>({...sample,...project(sample)})),limit=profile.mode==='lite'?480:900;let cellMeters=profile.mode==='lite'?74:56,bins=[];
    for(let attempt=0;attempt<12;attempt++){const groups=new Map();projected.forEach(sample=>{const key=`${Math.floor(sample.x/cellMeters)}:${Math.floor(sample.y/cellMeters)}`,group=groups.get(key)||{latTotal:0,lngTotal:0,totalMs:0,values:[],count:0,highConfidence:0,firstAt:sample.timestamp,lastAt:sample.timestamp,routeIds:new Set()};group.latTotal+=sample.lat;group.lngTotal+=sample.lng;group.totalMs+=sample.ms;group.values.push(sample.ms);group.count++;if(sample.confidence==='high')group.highConfidence++;group.firstAt=Math.min(group.firstAt,sample.timestamp);group.lastAt=Math.max(group.lastAt,sample.timestamp);group.routeIds.add(sample.routeId);groups.set(key,group);});bins=[...groups.values()].map(group=>({...group,lat:group.latTotal/group.count,lng:group.lngTotal/group.count,averageMs:group.totalMs/group.count,medianMs:medianNumber(group.values)}));if(bins.length<=limit)break;cellMeters*=1.32;}
    if(bins.length>limit)bins=bins.sort((first,second)=>second.count-first.count).slice(0,limit);const values=samples.map(sample=>sample.ms),p10=percentileNumber(values,.1),p50=percentileNumber(values,.5),p90=percentileNumber(values,.9),variationMs=Math.max(0,p90-p10),span=Math.max(1000,variationMs),stable=variationMs<5000;bins=bins.map(bin=>({...bin,intensity:stable ? .5 : Math.max(0,Math.min(1,(bin.averageMs-p10)/span))}));const latest=samples.reduce((best,sample)=>!best||sample.timestamp>best.timestamp?sample:best,null),latestPoint=latest?{lat:latest.lat,lng:latest.lng,timestamp:latest.timestamp}:null;return{points:bins.map(bin=>[bin.lat,bin.lng,bin.intensity]),bins:bins.sort((first,second)=>second.averageMs-first.averageMs||second.count-first.count),sourceCount:samples.length,mappedStops,coverage:mappedStops?Math.round(samples.length/mappedStops*100):0,p10,p50,p90,variationMs,latestPoint,cellMeters};
  }
  function stopTimeSurfaceColor(value,surface){const palette=mapPalette();if(!surface?.sourceCount||surface.variationMs<5000)return palette.dwellMid;const ratio=Math.max(0,Math.min(1,(Number(value)-surface.p10)/Math.max(1000,surface.p90-surface.p10)));return ratio<=.5?blendMapColor(palette.dwellLow,palette.dwellMid,ratio*2):blendMapColor(palette.dwellMid,palette.dwellHigh,(ratio-.5)*2);}
  function buildConnectionSurface(all,profile){
    const severityOf=sample=>sample.status==='offline' ? 1 : sample.status==='unreachable' ? .96 : sample.status==='poor' ? .76 : sample.status==='fair' ? .42 : sample.status==='good' ? .1 : .58,samples=[];(all||[]).forEach((saved,routeIndex)=>(saved.connectionSamples||[]).forEach(sample=>{const point=normalizedMapPoint(sample);if(!point)return;samples.push({...sample,lat:point.lat,lng:point.lng,severity:severityOf(sample),routeId:String(saved.id??saved.startedAt??routeIndex)});}));
    if(!samples.length)return{points:[],bins:[],sourceCount:0,failures:0,poor:0,latestPoint:null,cellMeters:profile.mode==='lite'?220:150};const latitude=medianNumber(samples.map(sample=>sample.lat)),cosine=Math.max(.12,Math.abs(Math.cos(latitude*Math.PI/180))),cellMeters=profile.mode==='lite'?220:150,groups=new Map();samples.forEach(sample=>{const x=sample.lng*111320*cosine,y=sample.lat*110574,key=`${Math.floor(x/cellMeters)}:${Math.floor(y/cellMeters)}`,group=groups.get(key)||{latTotal:0,lngTotal:0,severityTotal:0,count:0,failures:0,poor:0,latencies:[],firstAt:sample.timestamp,lastAt:sample.timestamp,routeIds:new Set()};group.latTotal+=sample.lat;group.lngTotal+=sample.lng;group.severityTotal+=sample.severity;group.count++;if(!sample.reachable)group.failures++;if(['poor','unreachable','offline'].includes(sample.status))group.poor++;const latency=mapCoordinate(sample.latencyMs);if(latency!=null&&latency>=0)group.latencies.push(latency);group.firstAt=Math.min(group.firstAt,sample.timestamp);group.lastAt=Math.max(group.lastAt,sample.timestamp);group.routeIds.add(sample.routeId);groups.set(key,group);});const bins=[...groups.values()].map(group=>({...group,lat:group.latTotal/group.count,lng:group.lngTotal/group.count,intensity:Math.max(.08,Math.min(1,group.severityTotal/group.count)),medianLatencyMs:group.latencies.length?medianNumber(group.latencies):null,failureRate:group.failures/group.count})).sort((a,b)=>b.intensity-a.intensity||b.count-a.count),latest=samples.reduce((best,sample)=>!best||sample.timestamp>best.timestamp?sample:best,null);return{points:bins.map(bin=>[bin.lat,bin.lng,bin.intensity]),bins,sourceCount:samples.length,failures:samples.filter(sample=>!sample.reachable).length,poor:samples.filter(sample=>['poor','unreachable','offline'].includes(sample.status)).length,latestPoint:latest?{lat:latest.lat,lng:latest.lng,timestamp:latest.timestamp}:null,cellMeters};
  }
  const connectionSurfaceColor=value=>Number(value)>=.78?'#ff5d6c':Number(value)>=.48?'#ffb84d':Number(value)>=.23?'#ffe06a':'#32d583';
  function ensureAtlasSurfacePane(instance=zoneMap){if(!instance)return null;let pane=instance.getPane?.('routeheatDensityPane');if(!pane)pane=instance.createPane?.('routeheatDensityPane');if(pane){pane.classList.add('routeheat-density-pane');pane.style.zIndex='380';pane.style.pointerEvents='none';}return pane;}
  function createStopTimeAverageLayer(surface,profile){
    if(!window.L?.Layer?.extend)throw new Error('The normalized Stop Time renderer is unavailable');const AverageLayer=L.Layer.extend({initialize(model){this._surface=model;this._profile=profile;this._frame=null;},onAdd(instance){this._map=instance;const pane=ensureAtlasSurfacePane(instance);this._canvas=L.DomUtil.create('canvas','leaflet-heatmap-layer atlas-stop-time-surface',pane);this._canvas.style.position='absolute';this._canvas.style.pointerEvents='none';this._canvas.dataset.atlasSurface='stoptime';instance.on('moveend zoomend resize viewreset',this._schedule,this);this._redraw();},onRemove(instance){instance.off('moveend zoomend resize viewreset',this._schedule,this);if(this._frame&&L.Util?.cancelAnimFrame)L.Util.cancelAnimFrame(this._frame);this._frame=null;this._canvas?.remove();this._map=null;},setOptions(){this._schedule();return this;},_reset(){this._redraw();},_schedule(){if(this._frame)return;this._frame=L.Util.requestAnimFrame(()=>{this._frame=null;this._redraw();},this);},_redraw(){const instance=this._map,canvas=this._canvas;if(!instance||!canvas)return;const size=instance.getSize(),scale=this._profile?.mode==='lite' ? .42 : .55,width=Math.max(1,Math.round(size.x*scale)),height=Math.max(1,Math.round(size.y*scale));canvas.width=width;canvas.height=height;canvas.style.width=`${size.x}px`;canvas.style.height=`${size.y}px`;L.DomUtil.setPosition(canvas,instance.containerPointToLayerPoint([0,0]));const numerator=new Float32Array(width*height),denominator=new Float32Array(width*height),options=densityHeatOptions({...this._profile,surfaceType:'stoptime'}),radius=Math.max(7,Math.round(options.radius*scale));for(const bin of this._surface.bins||[]){const point=instance.latLngToContainerPoint([bin.lat,bin.lng]),cx=point.x*scale,cy=point.y*scale;if(cx<-radius||cy<-radius||cx>width+radius||cy>height+radius)continue;const reliability=Math.min(4,Math.max(1,Math.sqrt(Number(bin.count)||1))),x0=Math.max(0,Math.floor(cx-radius)),x1=Math.min(width-1,Math.ceil(cx+radius)),y0=Math.max(0,Math.floor(cy-radius)),y1=Math.min(height-1,Math.ceil(cy+radius)),radiusSquared=radius*radius;for(let y=y0;y<=y1;y++){const dy=y-cy;for(let x=x0;x<=x1;x++){const dx=x-cx,distanceSquared=dx*dx+dy*dy;if(distanceSquared>=radiusSquared)continue;const falloff=1-distanceSquared/radiusSquared,kernel=falloff*falloff*reliability,index=y*width+x;denominator[index]+=kernel;numerator[index]+=kernel*bin.intensity;}}}const palette=mapPalette(),parse=color=>[1,3,5].map(index=>parseInt(color.slice(index,index+2),16)),low=parse(palette.dwellLow),mid=parse(palette.dwellMid),high=parse(palette.dwellHigh),lookup=Array.from({length:256},(_,index)=>{const ratio=index/255,a=ratio<=.5?low:mid,b=ratio<=.5?mid:high,mix=ratio<=.5?ratio*2:(ratio-.5)*2;return a.map((value,channel)=>Math.round(value+(b[channel]-value)*mix));}),context=canvas.getContext('2d',{alpha:true}),image=context.createImageData(width,height),pixels=image.data;for(let index=0;index<denominator.length;index++){const weight=denominator[index];if(weight<=.012)continue;const ratio=Math.max(0,Math.min(1,numerator[index]/weight)),color=lookup[Math.round(ratio*255)],offset=index*4;pixels[offset]=color[0];pixels[offset+1]=color[1];pixels[offset+2]=color[2];pixels[offset+3]=Math.round(Math.min(.82,Math.pow(Math.min(1,weight),.58)*.82)*255);}context.putImageData(image,0,0);}});return new AverageLayer(surface);
  }
  function densityHeatOptions(profile=zoneDensityProfile){
    const palette=mapPalette(),zoom=zoneMap?.getZoom?.()??11,street=zoom>=15,neighborhood=zoom>=13,radius=street?54:neighborhood?44:34,blur=street?45:neighborhood?37:30,stopTime=profile?.surfaceType==='stoptime',connection=profile?.surfaceType==='connection';return{pane:'routeheatDensityPane',radius:profile?.mode==='lite'?Math.max(28,radius-4):radius,blur:profile?.mode==='lite'?Math.max(25,blur-3):blur,maxZoom:stopTime||connection?14:13,max:stopTime?1.25:connection?1:12,minOpacity:(stopTime||connection) ? .12 : .04,gradient:stopTime?{.08:palette.dwellLow,.5:palette.dwellMid,1:palette.dwellHigh}:connection?{.08:'#32d583',.32:'#8bd84a',.52:'#ffe06a',.72:'#ffb84d',1:'#ff5d6c'}:{.08:palette.densityLow,.34:palette.densityMid,.64:palette.densityHigh,1:palette.densityHot}};
  }
  function heatSurfacePane(){try{return zoneMap?.getPane?.('routeheatDensityPane')||document.querySelector('#zoneMap .routeheat-density-pane');}catch{return document.querySelector('#zoneMap .routeheat-density-pane');}}
  function setHeatSurfacePaneVisible(visible){const pane=heatSurfacePane();if(!pane)return;pane.style.display=visible?'':'none';pane.style.opacity=visible?'1':'0';pane.setAttribute('aria-hidden',String(!visible));}
  function removeDensityHeatLayer(){
    const pane=heatSurfacePane();setHeatSurfacePaneVisible(false);const layers=new Set();if(zoneDensityLayer)layers.add(zoneDensityLayer);try{zoneMap?.eachLayer(layer=>{if(layer?._canvas?.classList?.contains('leaflet-heatmap-layer'))layers.add(layer);});}catch{}
    layers.forEach(layer=>{try{if(layer._frame&&window.L?.Util?.cancelAnimFrame)L.Util.cancelAnimFrame(layer._frame);layer._frame=null;}catch{}try{layer._latlngs=[];layer._heat?._data?.splice?.(0);}catch{}try{zoneMap?.removeLayer(layer);}catch{}try{const canvas=layer._canvas;if(canvas){canvas.style.display='none';canvas.width=0;canvas.height=0;canvas.remove();}}catch{}});
    const container=document.querySelector('#zoneMap');[...new Set([...(pane?.querySelectorAll?.('canvas.leaflet-heatmap-layer')||[]),...(container?.querySelectorAll?.('canvas.leaflet-heatmap-layer')||[])])].forEach(canvas=>{try{canvas.style.display='none';canvas.width=0;canvas.height=0;canvas.remove();}catch{}});zoneDensityLayer=null;zoneDensityProfile=null;
  }
  function syncDensityHeatAppearance(){if(!zoneDensityLayer)return;try{zoneDensityLayer.setOptions(densityHeatOptions(zoneDensityProfile));}catch(error){console.warn('[RouteHeat] Heat surface style refresh skipped safely',error);}}
  function renderAtlasHeatSurface(surface,profile,{surfaceType='density',underlay=false}={}){if(!window.L||surfaceType!=='stoptime'&&!L.heatLayer)throw new Error('The seamless heat renderer is unavailable');removeDensityHeatLayer();if(!surface.points.length)return surface;ensureAtlasSurfacePane(zoneMap);zoneDensityProfile={...profile,surfaceType,underlay};const candidate=surfaceType==='stoptime'?createStopTimeAverageLayer(surface,zoneDensityProfile):L.heatLayer(surface.points,densityHeatOptions(zoneDensityProfile));zoneDensityLayer=candidate;try{candidate.addTo(zoneMap);const canvas=candidate._canvas;if(canvas){canvas.dataset.atlasSurface=surfaceType;canvas.classList.toggle('hotspot-underlay',underlay);}setHeatSurfacePaneVisible(true);return surface;}catch(error){removeDensityHeatLayer();throw error;}}
  function renderDensityHeatLayer(rawPoints,profile,options={}){return renderAtlasHeatSurface(prepareDensitySurface(rawPoints,profile),profile,{surfaceType:'density',...options});}
  function buildToteChangeClusters(all,radiusMeters=160){
    const events=[];(all||[]).forEach((saved,routeIndex)=>(saved.totes||[]).forEach(tote=>{const point=normalizedMapPoint(tote),accuracy=Number(tote.accuracy);if(!point||Number.isFinite(accuracy)&&accuracy>100)return;events.push({lat:point.lat,lng:point.lng,timestamp:Number(tote.timestamp)||Number(saved.startedAt)||0,number:Number(tote.number)||1,afterStop:Number(tote.afterStop)||0,routeId:String(saved.id??saved.startedAt??routeIndex)});}));if(!events.length)return[];
    const referenceLatitude=events.reduce((sum,event)=>sum+event.lat,0)/events.length,cosine=Math.max(.12,Math.abs(Math.cos(referenceLatitude*Math.PI/180))),project=event=>({x:event.lng*111320*cosine,y:event.lat*110574}),grid=new Map(),clusters=[];events.sort((a,b)=>a.timestamp-b.timestamp);
    events.forEach(event=>{const position=project(event),cellX=Math.floor(position.x/radiusMeters),cellY=Math.floor(position.y/radiusMeters);let best=null,bestDistance=Infinity;for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(const candidate of grid.get(`${cellX+x}:${cellY+y}`)||[]){const meters=distanceM(candidate,event);if(meters<=radiusMeters&&meters<bestDistance){best=candidate;bestDistance=meters;}}if(!best){best={id:`tote-hub-${clusters.length+1}`,lat:event.lat,lng:event.lng,events:0,routeIds:new Set(),firstAt:event.timestamp,lastAt:event.timestamp,totalAfterStop:0};clusters.push(best);const key=`${cellX}:${cellY}`;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(best);}best.lat=(best.lat*best.events+event.lat)/(best.events+1);best.lng=(best.lng*best.events+event.lng)/(best.events+1);best.events++;best.routeIds.add(event.routeId);best.firstAt=Math.min(best.firstAt,event.timestamp);best.lastAt=Math.max(best.lastAt,event.timestamp);best.totalAfterStop+=event.afterStop;});return clusters.sort((a,b)=>b.events-a.events||b.lastAt-a.lastAt);
  }
  function addToteChangeCluster(cluster,targetLayer,maxEvents=cluster.events){const palette=mapPalette(),ratio=cluster.events/Math.max(1,maxEvents),color=blendMapColor(palette.tote,palette.densityHot,Math.min(1,ratio*.75)),size=cluster.events>=10?42:cluster.events>1?36:31,title=`${cluster.events} tote change${cluster.events===1?'':'s'} near this location`,icon=L.divIcon({className:'heat-tote-cluster-icon',html:`<span class="heat-tote-cluster" style="--tote-cluster:${color}"><i>▣</i><b>${cluster.events}</b></span>`,iconSize:[size,size],iconAnchor:[size/2,size/2],popupAnchor:[0,-size/2]});return L.marker([cluster.lat,cluster.lng],{icon,zIndexOffset:620,title,alt:title,keyboard:true}).bindTooltip(title,{direction:'top'}).bindPopup(`<div class="visit-cluster-popup"><strong class="visit-cluster-title">${title}</strong><span class="visit-cluster-meta">${cluster.routeIds.size} route${cluster.routeIds.size===1?'':'s'} · usually near stop ${Math.max(1,Math.round(cluster.totalAfterStop/cluster.events)+1)}</span><span class="visit-cluster-dates">First ${dateLabel(cluster.firstAt)} · latest ${dateLabel(cluster.lastAt)}</span></div>`,{className:'visit-cluster-leaflet-popup',maxWidth:280}).addTo(targetLayer);}
  function recencyRouteStyle(saved,oldest,newest){const palette=mapPalette(),time=Number(saved.startedAt)||0,ratio=newest>oldest?Math.max(0,Math.min(1,(time-oldest)/(newest-oldest))):1,color=ratio<.55?blendMapColor(palette.tail,palette.trail,ratio/Math.max(.01,.55)):blendMapColor(palette.trail,palette.densityHot,(ratio-.55)/.45);return{ratio,color,weight:3.2+ratio*2.4,opacity:.18+ratio*.74};}
  function heatViewportPoints(rawPoints){
    const points=(rawPoints||[]).map(raw=>{const point=Array.isArray(raw)?normalizedMapPoint({lat:raw[0],lng:raw[1]}):normalizedMapPoint(raw);return point?{lat:point.lat,lng:point.lng}:null;}).filter(Boolean);
    if(points.length<=4)return points.map(point=>[point.lat,point.lng]);
    const cellDegrees=1.5,maxMeters=250000,minimumNeighbors=2,grid=new Map(),key=point=>`${Math.floor((point.lat+90)/cellDegrees)}:${Math.floor((point.lng+180)/cellDegrees)}`;
    points.forEach(point=>{const bucket=key(point);if(!grid.has(bucket))grid.set(bucket,[]);grid.get(bucket).push(point);});
    const clustered=points.filter(point=>{const latCell=Math.floor((point.lat+90)/cellDegrees),lngCell=Math.floor((point.lng+180)/cellDegrees);let neighbors=0;for(let latOffset=-2;latOffset<=2;latOffset++)for(let lngOffset=-2;lngOffset<=2;lngOffset++){for(const candidate of grid.get(`${latCell+latOffset}:${lngCell+lngOffset}`)||[]){if(candidate===point)continue;if(distanceM(point,candidate)<=maxMeters&&++neighbors>=minimumNeighbors)return true;}}return false;});
    const selected=clustered.length>=3?clustered:points;return selected.map(point=>[point.lat,point.lng]);
  }
  function setHeatMapStatus(message='',state=''){const element=$('#heatMapStatus');if(!element)return;element.hidden=!message;element.textContent=message;element.dataset.state=message?state||'notice':'';}
  function settleHeatMapSize(){const refresh=()=>{if(!$('#heatView').classList.contains('active')&&!$('#heatMapCard').classList.contains('map-fullscreen'))return;zoneMap?.invalidateSize({pan:false});try{zoneDensityLayer?._reset?.();}catch{}};clearTimeout(settleHeatMapSize.timer);requestAnimationFrame(()=>{refresh();requestAnimationFrame(refresh);});settleHeatMapSize.timer=setTimeout(refresh,220);}
  function isIPhoneMapDevice(){const agent=String(navigator.userAgent||''),touchMac=navigator.platform==='MacIntel'&&Number(navigator.maxTouchPoints)>1;return/iPad|iPhone|iPod/i.test(agent)||touchMac;}
  function sampleHeatItems(items,limit){if(!Array.isArray(items)||!items.length)return[];if(!Number.isFinite(limit))return items;const count=Math.max(0,Math.floor(limit));if(!count)return[];if(items.length<=count)return items;if(count===1)return[items[0]];const step=(items.length-1)/(count-1);return Array.from({length:count},(_,index)=>items[Math.min(items.length-1,Math.round(index*step))]);}
  function heatDetailProfile(dataset){const trackPoints=dataset.routes.reduce((sum,saved)=>sum+(Array.isArray(saved.track)?saved.track.length:0),0),automaticLite=isIPhoneMapDevice()||dataset.points.length>2200||trackPoints>18000,mode=heatSessionForcedLite?'lite':heatDetailPreference==='auto'?(automaticLite?'lite':'full'):heatDetailPreference;return{mode,automatic:heatDetailPreference==='auto',automaticLite,sessionForced:heatSessionForcedLite,trackPoints,stopLimit:mode==='lite'?700:Infinity,weakLimit:mode==='lite'?250:Infinity,repeatLimit:mode==='lite'?450:Infinity,densityLimit:mode==='lite'?240:420,paceRunLimit:mode==='lite'?1000:Infinity,trackPointBudget:mode==='lite'?6500:Infinity};}
  function forceHeatLiteSession(){heatSessionForcedLite=true;document.querySelectorAll('#heatDetailMode button[data-detail]').forEach(button=>{const active=button.dataset.detail==='lite';button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));button.disabled=button.dataset.detail==='full';});const status=$('#heatDetailStatus');if(status)status.textContent='Lite recovery is staying on for this session; totals remain exact.';}
  function simplifyHeatPath(coords,toleranceMeters=6){
    if(coords.length<=2)return coords.slice();
    const latitude=coords.reduce((sum,point)=>sum+point[0],0)/coords.length,cosine=Math.max(.01,Math.abs(Math.cos(latitude*Math.PI/180))),origin=coords[0],points=coords.map(point=>({x:(point[1]-origin[1])*111320*cosine,y:(point[0]-origin[0])*110574})),keep=new Uint8Array(coords.length),stack=[[0,coords.length-1]],limit=toleranceMeters*toleranceMeters;
    keep[0]=keep[coords.length-1]=1;
    while(stack.length){const [first,last]=stack.pop(),a=points[first],b=points[last],dx=b.x-a.x,dy=b.y-a.y,length=dx*dx+dy*dy;let farthest=-1,maximum=limit;for(let index=first+1;index<last;index++){const point=points[index],fraction=length?Math.max(0,Math.min(1,((point.x-a.x)*dx+(point.y-a.y)*dy)/length)):0,x=point.x-a.x-fraction*dx,y=point.y-a.y-fraction*dy,distance=x*x+y*y;if(distance>maximum){maximum=distance;farthest=index;}}if(farthest>=0){keep[farthest]=1;stack.push([first,farthest],[farthest,last]);}}
    return coords.filter((point,index)=>keep[index]);
  }
  function heatTrackEdgeIsContinuous(first,second){
    if(!first||!second)return false;
    const elapsed=Number(second.timestamp)-Number(first.timestamp),meters=distanceM(first,second);
    if(!Number.isFinite(meters)||implausibleTrackJump(first,second))return false;
    if(Number.isFinite(elapsed)&&((elapsed<=0&&meters>0)||elapsed>=300000||(elapsed>=120000&&meters>=250)))return false;
    return true;
  }
  function heatTrackBounds(savedRoutes){
    let south=Infinity,north=-Infinity,west=Infinity,east=-Infinity;
    savedRoutes.forEach(saved=>heatTrackSegments(saved).forEach(segment=>segment.forEach(([lat,lng])=>{south=Math.min(south,lat);north=Math.max(north,lat);west=Math.min(west,lng);east=Math.max(east,lng);})));
    return Number.isFinite(south)?[[south,west],[north,east]]:[];
  }
  function heatTrackSegments(saved,pointBudget=Infinity){
    const slots=trackPointSlots(saved),breaks=new Set(trackBreakIndices(saved)),segments=[];let part=[],previous=null;
    const flush=()=>{if(part.length>1)segments.push(part);part=[];previous=null;};
    slots.forEach((point,index)=>{if(!point){flush();return;}if(breaks.has(index)||(previous&&!heatTrackEdgeIsContinuous(previous,point)))flush();part.push([point.lat,point.lng]);previous=point;});flush();
    const total=segments.reduce((sum,segment)=>sum+segment.length,0);
    return Number.isFinite(pointBudget)&&total>pointBudget?segments.map(segment=>simplifyHeatPath(segment,6)):segments;
  }
  function drawHeatTrack(saved,targetLayer,style,pointBudget=Infinity){
    const segments=heatTrackSegments(saved,pointBudget);
    // Leaflet's multi-polyline keeps gaps separate within a single SVG path.
    return segments.length?[L.polyline(segments,style).addTo(targetLayer)]:[];
  }
  function resetHeatMapContainer(){const container=$('#zoneMap');if(!container)return;container.querySelectorAll('canvas').forEach(canvas=>{canvas.width=0;canvas.height=0;});container.replaceChildren();try{delete container._leaflet_id;}catch{container._leaflet_id=undefined;}}
  function destroyHeatMap(){const instance=zoneMap;removeDensityHeatLayer();zoneMap=null;zoneTileLayer=null;zoneDataLayer=null;deliveryAreaHeatLayer=null;zoneTileFailures=0;zoneTilesReady=false;zoneMapRenderIssues=0;zoneMapEmergency=false;heatMapHasView=false;if(instance){try{instance.getContainer()?.querySelectorAll('canvas').forEach(canvas=>{canvas.width=0;canvas.height=0;});}catch{}try{instance.remove();}catch(error){console.warn('[RouteHeat] All-time map cleanup recovered',error);}}resetHeatMapContainer();}
  function refreshHeatMapStatus(){if(zoneMapEmergency){setHeatMapStatus(zoneTileFailures?'iPhone-safe map active · the street background is partly unavailable, but saved coverage is shown.':'iPhone-safe map active · saved coverage is shown with reduced drawing load.','lite');return;}if(zoneMapRenderIssues){setHeatMapStatus('Some older map detail was skipped safely · the rest of your saved coverage is shown.','notice');return;}if(zoneTileFailures){setHeatMapStatus('Map background partly unavailable · stop and route overlays are still shown.','tiles');return;}if(!zoneTilesReady){setHeatMapStatus('Loading all-time map…','loading');return;}setHeatMapStatus();}
  function ensureHeatMap(){const container=$('#zoneMap');if(!container)throw new Error('All-time map container is missing');let reusable=false;try{reusable=!!zoneMap&&zoneMap.getContainer()===container;}catch{}if(!reusable){destroyHeatMap();zoneMap=L.map(container,{zoomControl:true,attributionControl:true,preferCanvas:false,fadeAnimation:false,markerZoomAnimation:false});const densityPane=zoneMap.createPane('routeheatDensityPane');densityPane.style.zIndex='380';densityPane.style.pointerEvents='none';zoneMap.on('zoomend',syncDensityHeatAppearance);zoneTileFailures=0;zoneTilesReady=false;try{zoneTileLayer=addOpenStreetMapTiles(zoneMap,{onLoad:()=>{zoneTilesReady=true;refreshHeatMapStatus();},onError:()=>{zoneTileFailures++;refreshHeatMapStatus();}});}catch(error){zoneTileFailures++;console.warn('[RouteHeat] All-time background tiles unavailable',error);}deliveryAreaHeatLayer=L.layerGroup().addTo(zoneMap);zoneDataLayer=L.layerGroup().addTo(zoneMap);}else{removeDensityHeatLayer();if(!deliveryAreaHeatLayer)deliveryAreaHeatLayer=L.layerGroup().addTo(zoneMap);else deliveryAreaHeatLayer.clearLayers();if(!zoneDataLayer)zoneDataLayer=L.layerGroup().addTo(zoneMap);else zoneDataLayer.clearLayers();}zoneMapEmergency=false;zoneMapRenderIssues=0;return zoneMap;}
  function fitHeatPoints(points){heatLastFitPoints=Array.isArray(points)?points:[];if(!zoneMap)return;if(heatLastFitPoints.length>1)zoneMap.fitBounds(heatLastFitPoints,{padding:[30,30],animate:false});else if(heatLastFitPoints.length===1)zoneMap.setView(heatLastFitPoints[0],15,{animate:false});else zoneMap.setView(defaultCenter,10,{animate:false});}
  function latestHeatMappedPoint(routesToShow){const stops=(routesToShow||[]).flatMap(saved=>(saved.stops||[]).map(stop=>({...stop,_routeStartedAt:saved.startedAt}))),safe=new Set(heatViewportPoints(stops).map(point=>`${Number(point[0]).toFixed(6)}:${Number(point[1]).toFixed(6)}`));let latest=null;stops.forEach(stop=>{const point=normalizedMapPoint(stop),accuracy=Number(stop.accuracy),timestamp=Number(stop.timestamp)||Number(stop._routeStartedAt)||0;if(point&&(!Number.isFinite(accuracy)||accuracy<=75)&&safe.has(`${point.lat.toFixed(6)}:${point.lng.toFixed(6)}`)&&(!latest||timestamp>latest.timestamp))latest={lat:point.lat,lng:point.lng,timestamp};});return latest;}
  function heatLifetimeClusters(index,dataset){if(Array.isArray(index.lifetimeClusters))return index.lifetimeClusters;const usingLifetimeDefaults=Object.keys(HEAT_FILTER_DEFAULTS).every(key=>String(heatFilters[key]??'')===String(HEAT_FILTER_DEFAULTS[key]??''));index.lifetimeClusters=usingLifetimeDefaults?dataset.allClusters:buildStopVisitClusters(index.entries.map(entry=>entry.route));return index.lifetimeClusters;}
  function renderHeatInsights(dataset,profile,index){
    const mappedStops=dataset.points.length,repeatAreas=dataset.allClusters.filter(cluster=>cluster.visits>1).length,recentCutoff=Date.now()-30*86400000,lifetime=heatLifetimeClusters(index,dataset),newAreas=lifetime.filter(cluster=>cluster.firstAt>=recentCutoff).length,toteChanges=dataset.routes.reduce((sum,saved)=>sum+(saved.totes||[]).filter(validMapPoint).length,0);let rescueStops=0;dataset.routes.forEach(saved=>{const rescueIds=new Set((saved.phases||[]).filter(phase=>phase.type==='rescue').map(phase=>String(phase.id)));rescueStops+=(saved.stops||[]).filter(stop=>validMapPoint(stop)&&rescueIds.has(String(stop.phaseId))).length;});
    const mappedPercent=dataset.stops?Math.round(mappedStops/dataset.stops*100):0,rangeLabel=heatFilters.dateFrom||heatFilters.dateTo?'Custom range':heatFilters.time==='all'?'All saved time':`Last ${heatFilters.time} days`,areas=deliveryAreaDefinitions().length;
    $('#heatInsightRange').textContent=rangeLabel;$('#heatInsightGrid').innerHTML=`<article><span>MAPPED COVERAGE</span><b>${mappedPercent}%</b><small>${mappedStops.toLocaleString()} stops have usable coordinates</small></article><article><span>REPEAT AREAS</span><b>${repeatAreas.toLocaleString()}</b><small>Approximate locations visited again</small></article><article><span>NEW IN 30 DAYS</span><b>${newAreas.toLocaleString()}</b><small>Lifetime clusters first seen recently</small></article><article><span>RESCUE STOPS</span><b>${rescueStops.toLocaleString()}</b><small>Mapped delivery activity during rescues</small></article><article><span>TOTE CHANGES</span><b>${toteChanges.toLocaleString()}</b><small>New-tote locations saved in this range</small></article><article><span>DELIVERY AREAS</span><b>${areas.toLocaleString()}</b><small>Your named boundaries on the atlas</small></article>`;
    const status=$('#heatDetailStatus');if(status)status.textContent=profile.sessionForced?'Reduced map drawing remains active for this session; totals are unchanged.':profile.mode==='lite'?'Map detail is optimized automatically for this device.':'Full map detail is active.';
  }
  function renderStaticHeatFallback(points){forceHeatLiteSession();destroyHeatMap();const container=$('#zoneMap'),safe=sampleHeatItems(heatViewportPoints(points),500);if(!container)return false;const latitudes=safe.map(point=>point[0]),longitudes=safe.map(point=>point[1]),minLat=latitudes.length?Math.min(...latitudes):0,maxLat=latitudes.length?Math.max(...latitudes):1,minLng=longitudes.length?Math.min(...longitudes):0,maxLng=longitudes.length?Math.max(...longitudes):1,latSpan=Math.max(.0001,maxLat-minLat),lngSpan=Math.max(.0001,maxLng-minLng),dots=safe.map(point=>{const x=6+(point[1]-minLng)/lngSpan*88,y=94-(point[0]-minLat)/latSpan*88;return`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="1.1"/>`;}).join('');container.innerHTML=`<div class="heat-static-fallback"><svg viewBox="0 0 100 100" role="img" aria-label="Simplified saved delivery coverage preview"><path d="M5 20H95M5 40H95M5 60H95M5 80H95M20 5V95M40 5V95M60 5V95M80 5V95"/>${dots}</svg><div><b>Saved coverage preview</b><small>The interactive street layer could not start, so RouteHeat kept your mapped stops visible.</small></div></div>`;zoneMapEmergency=true;heatLastFitPoints=safe;setHeatMapStatus('Device-safe coverage preview shown · your routes are unchanged.','lite');$('#heatMapOverlaySummary').textContent=`${points.length.toLocaleString()} mapped stops · device-safe preview`;return true;}
  function renderStaticStopTimeFallback(surface){forceHeatLiteSession();destroyHeatMap();const container=$('#zoneMap');if(!container)return false;container.innerHTML=`<div class="heat-static-fallback stop-time-static-fallback"><div class="stop-time-static-gradient" aria-hidden="true"></div><div><b>Estimated Stop Time is preserved</b><small>The interactive timing surface could not start. ${surface?.sourceCount?`${surface.sourceCount.toLocaleString()} reliable estimates are still listed below; no ordinary stop-density dots are substituted.`:'No reliable timing estimates are available in this range.'}</small></div></div>`;zoneMapEmergency=true;heatLastFitPoints=surface?.bins?.map(bin=>[bin.lat,bin.lng])||[];setHeatMapStatus('Timing surface unavailable · saved routes and service estimates are unchanged.','lite');return true;}
  function renderEmergencyHeatMap(points,fitPoints){forceHeatLiteSession();try{destroyHeatMap();const container=$('#zoneMap');zoneMap=L.map(container,{zoomControl:true,attributionControl:true,preferCanvas:false,fadeAnimation:false,markerZoomAnimation:false});zoneTileFailures=0;zoneTilesReady=false;try{zoneTileLayer=addOpenStreetMapTiles(zoneMap,{onLoad:()=>{zoneTilesReady=true;refreshHeatMapStatus();},onError:()=>{zoneTileFailures++;refreshHeatMapStatus();}});}catch{zoneTileFailures++;}deliveryAreaHeatLayer=L.layerGroup().addTo(zoneMap);zoneDataLayer=L.layerGroup().addTo(zoneMap);sampleHeatItems(points,320).forEach(point=>{const normalized=normalizedMapPoint(point);if(!normalized)return;const icon=L.divIcon({className:'heat-emergency-marker',html:'',iconSize:[8,8],iconAnchor:[4,4]});L.marker([normalized.lat,normalized.lng],{icon,keyboard:false,interactive:false}).addTo(zoneDataLayer);});zoneMapEmergency=true;fitHeatPoints(fitPoints);applyMapTheme();settleHeatMapSize();refreshHeatMapStatus();return true;}catch(error){console.error('[RouteHeat] Simplified All-time map recovery failed',error);return renderStaticHeatFallback(points);}}
  function buildZones(all){const events=[];(all||[]).forEach((saved,routeIndex)=>(saved.stops||[]).forEach(stop=>{const point=normalizedMapPoint(stop),accuracy=Number(stop.accuracy);if(!point||Number.isFinite(accuracy)&&accuracy>75)return;events.push({lat:point.lat,lng:point.lng,locations:stopLocations(stop),segmentMs:Number(stop.segmentMs)||0,timestamp:Number(stop.timestamp)||Number(saved.startedAt)||0,routeId:String(saved.id??saved.startedAt??routeIndex)});}));if(!events.length)return[];const latitude=medianNumber(events.map(event=>event.lat)),cosine=Math.max(.12,Math.abs(Math.cos(latitude*Math.PI/180))),cellMeters=520,groups=new Map();events.forEach(event=>{const x=event.lng*111320*cosine,y=event.lat*110574,key=`${Math.floor(x/cellMeters)}:${Math.floor(y/cellMeters)}`,group=groups.get(key)||{latTotal:0,lngTotal:0,count:0,locations:0,totalSegment:0,firstAt:event.timestamp,lastAt:event.timestamp,routeIds:new Set()};group.latTotal+=event.lat*event.locations;group.lngTotal+=event.lng*event.locations;group.count++;group.locations+=event.locations;group.totalSegment+=event.segmentMs;group.firstAt=Math.min(group.firstAt,event.timestamp);group.lastAt=Math.max(group.lastAt,event.timestamp);group.routeIds.add(event.routeId);groups.set(key,group);});return[...groups.values()].map(group=>({...group,lat:group.latTotal/group.locations,lng:group.lngTotal/group.locations,avgPace:group.count&&group.totalSegment?pace(group.totalSegment/group.count):0})).sort((a,b)=>b.locations-a.locations||b.routeIds.size-a.routeIds.size).map((group,index)=>({...group,name:`Hotspot ${index+1}`}));}
  function updateMostDeliveredHeatMap(dataset){
    const button=$('#mostDeliveredHeatMap'),choice=window.RouteHeatAtlasFocus?.bestStop(dataset?.visitClusters);
    if(button){button.disabled=!choice;button.title=choice?`${choice.cluster.visits} recorded route visit${choice.cluster.visits===1?'':'s'}${choice.ties>1?` · tied across ${choice.ties} GPS areas`:''} · current map filters`:'No mapped delivery stops match these filters';}
    return choice;
  }
  function focusMostDeliveredHeatMap(){
    const dataset=buildHeatDataset(buildHeatIndex(routes()),heatFilters),choice=updateMostDeliveredHeatMap(dataset);
    if(!choice){toast('No mapped delivery stops match these filters');return;}
    if(!zoneMap)renderHeatMap();
    if(!zoneMap||!window.L){toast('The interactive map is unavailable right now');return;}
    const cluster=choice.cluster;
    zoneMap.setView([cluster.lat,cluster.lng],18,{animate:false});
    L.popup({className:'visit-cluster-leaflet-popup',maxWidth:Math.min(280,Math.max(180,($('#zoneMap')?.clientWidth||360)-80)),maxHeight:260,autoPan:true,keepInView:true,autoPanPaddingTopLeft:[12,170],autoPanPaddingBottomRight:[12,18]}).setLatLng([cluster.lat,cluster.lng]).setContent(window.RouteHeatAtlasFocus.popupHtml(choice,{filterLabels:heatFilterLabels(heatFilters),dateLabel})).openOn(zoneMap);
    settleHeatMapSize();
  }
  // Package results are derived from entered stop counts, never the loaded plan.
  function packageRecordRows(all){
    const api=window.RouteHeatPackageInsights;if(!api)return[];const value=api.summarize(all),largest=value.largestStop,hour=value.bestHour;
    return[
      {icon:'▣',label:'Packages counted',value:api.totalLabel(value),detail:api.coverageLabel(value)},
      {icon:'▣',label:'Largest counted stop',value:largest?`${largest.packages} packages`:'—',detail:largest?`One stop · ${largest.locations} location${largest.locations===1?'':'s'}${largest.timestamp?` · ${dateLabel(largest.timestamp)}`:''}`:'Count packages at stops to begin'},
      {icon:'▣',label:'Most counted in a rolling hour',value:hour?`${hour.delivered}${hour.complete?'':'+'} packages`:'—',detail:hour?`${dateLabel(hour.endAt)} · ${api.hourEvidence(hour,timeLabel)}`:'A full recorded hour with package counts is needed'}
    ];
  }
  function packageSavedMoments(items){
    const api=window.RouteHeatPackageInsights;if(!api)return[];const value=api.summarize(items),largest=value.largestStop,hour=value.bestHour,result=[];
    if(largest?.timestamp)result.push({id:`package-largest-stop:${largest.routeId}`,routeId:largest.routeId,timestamp:largest.timestamp,type:'package-largest-stop',icon:'▣',title:'Your largest counted stop',detail:`${largest.packages} packages at one completed stop · ${largest.locations} location${largest.locations===1?'':'s'} · counted stops only`,weight:8});
    if(hour)result.push({id:`package-best-hour:${hour.routeId}`,routeId:hour.routeId,timestamp:hour.endAt,type:'package-best-hour',icon:'▣',title:'Most counted in a rolling hour',detail:`${hour.delivered}${hour.complete?'':'+'} packages · ${api.hourEvidence(hour,timeLabel)}`,weight:8});
    return result;
  }
  function packageDeliveryInsight(saved,latest,state){
    if(!window.RouteHeatPackageInsights||Date.now()-Number(state.lastShownAt||0)<7*60000)return null;
    if(state.shownKeys.includes('packages:largest-stop')&&state.shownKeys.includes('packages:rolling-hour'))return null;
    return window.RouteHeatPackageInsights.moment(saved,latest,intelligenceHistory(),state,{timeLabel,stableArchive:true});
  }
  function packageMapColor(bin,model){return blendMapColor(mapPalette().tote,mapPalette().densityHot,Math.sqrt(Math.max(0,Math.min(1,bin.packages/Math.max(1,model.maxPackages)))));}
  function packageMapTooltip(bin,model){return `<b>${bin.packages.toLocaleString()} packages counted</b><br>${bin.countedStops} / ${bin.totalStops} mapped stops counted${bin.unknownStops?` · ${bin.unknownStops} uncounted`:''}<br>${bin.routeCount} route${bin.routeCount===1?'':'s'} · approximately ${Math.round(model.cellMeters).toLocaleString()} m map cell<br>Counts belong to completed stops; multi-location packages are counted once.`;}
  function drawPackageMap(model,targetLayer){
    for(const bin of model.bins){const color=packageMapColor(bin,model);L.circleMarker([bin.lat,bin.lng],{className:'atlas-package-marker',radius:Math.min(15,6+Math.log2(bin.packages+1)),color,fillColor:color,weight:2,opacity:.95,fillOpacity:.6}).bindTooltip(packageMapTooltip(bin,model),{direction:'top'}).addTo(targetLayer);}
  }
  function packageMapFindings(model){
    const empty='Count packages at GPS-mapped stops to build this view. Older uncounted stops stay unknown.',list=model.bins.length?model.bins.slice(0,6).map((bin,index)=>`<button type="button" class="zone-row heat-focus-row atlas-package-row" data-heat-lat="${bin.lat}" data-heat-lng="${bin.lng}"><span class="zone-letter" style="background:${packageMapColor(bin,model)}">${index+1}</span><span><b>Package area ${index+1}</b><small>${bin.countedStops} / ${bin.totalStops} mapped stops counted · ${bin.routeCount} route${bin.routeCount===1?'':'s'}</small></span><span class="zone-score"><strong>${bin.packages.toLocaleString()}${bin.unknownStops?'+':''}</strong><span>packages counted</span></span></button>`).join(''):`<div class="empty-state"><p>${empty}</p></div>`;
    return{title:model.bins.length?'Where your counted packages went':'Your package map is ready',text:model.sourceCount?`${model.delivered.toLocaleString()} packages counted at ${model.sourceCount.toLocaleString()} of ${model.mappedStops.toLocaleString()} trusted mapped stops (${model.coverage}% count coverage). Colors compare recorded volume in approximately ${Math.round(model.cellMeters).toLocaleString()} m cells. Uncounted stops and unmapped packages are not inferred.`:empty,list};
  }
  function renderPackageMapFallback(model){forceHeatLiteSession();destroyHeatMap();const container=$('#zoneMap');if(!container)return false;container.innerHTML='<div class="heat-static-fallback"><div><b>Package counts are preserved</b><small>The interactive map could not start. Your recorded package areas remain listed below.</small></div></div>';zoneMapEmergency=true;heatLastFitPoints=model.bins.map(bin=>[bin.lat,bin.lng]);setHeatMapStatus('Map unavailable · package results remain below.','lite');return true;}

  function refreshPackageAchievements(beforeAwards){
    reconcileActiveAwardMilestones();const afterAwards=awardSnapshot([...routes(),route]),unlockedIds=new Set(afterAwards.unlocked.map(badge=>badge.id)),newLiveAwards=newAwardsBetween(beforeAwards,afterAwards,true);
    for(let index=achievementQueue.length-1;index>=0;index--){const id=achievementQueue[index]?.id;if(LIVE_AWARD_IDS.has(id)&&!unlockedIds.has(id))achievementQueue.splice(index,1);}
    const activeAwardId=$('#achievementCelebration')?.dataset.awardId;if(activeAwardId&&LIVE_AWARD_IDS.has(activeAwardId)&&!unlockedIds.has(activeAwardId))hideAchievementCelebration();
    if(newLiveAwards.length){const achieved=new Set(route.milestones||[]);newLiveAwards.forEach(badge=>achieved.add('award-'+badge.id));route.milestones=[...achieved];queueAchievements(newLiveAwards);}
  }
  function renderHeatMap(){
    zoneMap?.closePopup?.();
    const mode=HEAT_MODES.has(heatMode)?heatMode:'density',index=buildHeatIndex(intelligenceHistory());heatMode=mode;removeDensityHeatLayer();populateHeatDeliveryAreaFilter();syncHeatFamilyOptions(index);syncHeatFilterControls();renderDeliveryAreaMapLegend();
    const dataset=buildHeatDataset(index,heatFilters),filtered=dataset.routes,zones=dataset.zones,points=dataset.points,profile=heatDetailProfile(dataset),mapped=points.reduce((sum,stop)=>sum+stopLocations(stop),0),maxCount=zones.reduce((maximum,zone)=>Math.max(maximum,zone.locations),1),visitClusters=dataset.visitClusters,lifetimePace=dataset.pace,toteClusters=mode==='totes'?buildToteChangeClusters(filtered):[];
    updateMostDeliveredHeatMap(dataset);
    const packageTotals=window.RouteHeatPackageInsights.summarize(filtered,{includeHours:false}),packageSurface=mode==='packages'?window.RouteHeatPackageInsights.mapSurface(filtered,{maxBins:profile.mode==='lite'?320:800}):null;
    const stopTimeSurface=mode==='stoptime'?buildStopTimeSurface(filtered,profile):null,connectionSurface=mode==='connection'?buildConnectionSurface(filtered,profile):null,showHotspotUnderlay=mode==='density'||(heatOverlayVisible&&!['packages','stoptime','connection','maxspeed','intervals'].includes(mode));
    if(['maxspeed','intervals'].includes(mode)&&(!dataset.metricMap||dataset.metricMapDetail!==profile.mode)){dataset.metricMap=mode==='maxspeed'?buildMaxSpeedMap(filtered,profile):buildStopIntervalMap(filtered,profile);dataset.metricMapDetail=profile.mode;}
    const metricMap=dataset.metricMap||null;
    if(mode==='pace'&&(!dataset.paceTrails||dataset.paceTrailsDetail!==profile.mode)){dataset.paceTrails=buildHistoricalPaceTrails(filtered,lifetimePace,{pieceBudget:profile.mode==='lite'?profile.trackPointBudget:Infinity});dataset.paceTrailsDetail=profile.mode;}
    const paceTrails=dataset.paceTrails||{runs:[],sections:[],baseline:lifetimePace,reliableSections:0},renderToken=(renderHeatMap.token||0)+1,mappedPercent=dataset.stops?Math.round(points.length/dataset.stops*100):0,meta=HEAT_MODE_META[mode];renderHeatMap.token=renderToken;updateHeatFilterStatus(dataset);renderHeatInsights(dataset,profile,index);heatLatestPoint=packageSurface?packageSurface.latestPoint:metricMap?metricMap.latestPoint:mode==='stoptime'?stopTimeSurface?.latestPoint||null:mode==='connection'?connectionSurface?.latestPoint||null:latestHeatMappedPoint(filtered);
    $('#heatSummary').innerHTML=`<div class="summary-tile"><span>ROUTES / DAYS</span><strong>${filtered.length} / ${dataset.days}</strong></div><div class="summary-tile"><span>STOPS / LOC.</span><strong>${dataset.stops} / ${dataset.locations}</strong></div><div class="summary-tile"><span>RECORDED ROAD DIST.</span><strong>${formatDistance(dataset.distance)}</strong></div><div class="summary-tile"><span>GPS MAPPED</span><strong>${mappedPercent}%</strong></div><div class="summary-tile heat-package-summary"><span>PACKAGES COUNTED</span><strong>${window.RouteHeatPackageInsights.totalLabel(packageTotals)}</strong><small>${window.RouteHeatPackageInsights.coverageLabel(packageTotals)}</small></div>`;
    $('#heatMapOverlaySummary').textContent=`${points.length.toLocaleString()} mapped stop${points.length===1?'':'s'} · ${filtered.length.toLocaleString()} route${filtered.length===1?'':'s'}`;
    if(mode==='stoptime')$('#heatMapOverlaySummary').textContent=stopTimeSurface?.sourceCount?`${stopTimeSurface.sourceCount.toLocaleString()} estimated stops · ${stopTimeSurface.coverage}% of mapped stops`:'No reliable service-time estimates in this range';else if(mode==='connection')$('#heatMapOverlaySummary').textContent=connectionSurface?.sourceCount?`${connectionSurface.sourceCount.toLocaleString()} private connection checks · ${connectionSurface.poor} weak or unavailable`:'No connection checks saved yet · new routes will begin learning';else if(mode!=='density'&&showHotspotUnderlay)$('#heatMapOverlaySummary').textContent+=` · Hotspots on`;
    if(metricMap)$('#heatMapOverlaySummary').textContent=metricMap.sourceCount?`${metricMap.sourceCount.toLocaleString()} eligible ${mode==='maxspeed'?'GPS speed samples':'stop intervals'} · ${metricMap.bins.length} map cells`:`No eligible ${mode==='maxspeed'?'GPS speed estimates':'stop intervals'} in this range`;
    if(mode==='pace')$('#heatMapOverlaySummary').textContent=paceTrails.mappedIntervals?`${paceTrails.mappedIntervals.toLocaleString()} clean intervals · ${paceTrails.baseline.toFixed(1)} stops/hr${showHotspotUnderlay?' · Hotspots on':''}`:'No eligible delivery-pace corridors in this selection';
    if(packageSurface)$('#heatMapOverlaySummary').textContent=packageSurface.sourceCount?`${packageSurface.delivered.toLocaleString()} packages counted · ${packageSurface.sourceCount} / ${packageSurface.mappedStops} mapped stops counted`:'No mapped package counts in this selection';
    const legend=$('#heatLegend'),streetLegend=$('#heatStreetLegend'),legendMode=mode==='streets'?'density':mode;['packages','pace','visits','recency','totes','stoptime','connection','maxspeed','intervals'].forEach(name=>legend.classList.toggle(name,legendMode===name));legend.style.display=mode==='streets'&&!heatOverlayVisible?'none':'flex';streetLegend.hidden=mode!=='streets';const stopTimeLegend=!stopTimeSurface?.sourceCount?['Shorter estimated time','Longer estimated time']:stopTimeSurface.variationMs<5000?[`About ${formatInterval(stopTimeSurface.p50)}`,'Little variation']:[`Shorter · ${formatInterval(stopTimeSurface.p10)}`,`Longer · ${formatInterval(stopTimeSurface.p90)}`],legendLabels={packages:['Fewer counted packages','More counted packages'],density:['Less activity','Most active'],pace:paceTrails.mappedIntervals?[`Slower · ${(paceTrails.baseline*.65).toFixed(1)}/hr or less`,`Faster · ${(paceTrails.baseline*1.35).toFixed(1)}/hr or more`]:['Slower delivery pace','Faster delivery pace'],visits:['2 visits','Most repeated'],recency:['Older coverage','Newest coverage'],totes:['One tote change','Repeat tote hub'],stoptime:stopTimeLegend,connection:['Good RouteHeat connection','Poor or unavailable'],maxspeed:metricMap?.sourceCount?[atlasSpeedLabel(metricMap.minValue),atlasSpeedLabel(metricMap.maxValue)]:['Lower GPS estimates','Higher GPS estimates'],intervals:metricMap?.sourceCount?[formatInterval(metricMap.minValue),formatInterval(metricMap.maxValue)]:['Shorter intervals','Longer intervals']}[legendMode]||['Less','More'];legend.firstElementChild.textContent=legendLabels[0];legend.lastElementChild.textContent=legendLabels[1];
    const list=$('#zoneList'),sortedRoutes=filtered.slice().sort((a,b)=>Number(b.startedAt)-Number(a.startedAt)),repeated=visitClusters.filter(cluster=>cluster.visits>1),maxVisits=repeated.reduce((maximum,cluster)=>Math.max(maximum,cluster.visits),1),maxTotes=toteClusters.reduce((maximum,cluster)=>Math.max(maximum,cluster.events),1);let storyTitle='Your delivery footprint',storyText='RouteHeat is reading your saved map history.';
    if(packageSurface){const findings=packageMapFindings(packageSurface);list.innerHTML=findings.list;storyTitle=findings.title;storyText=findings.text;}else if(metricMap){const findings=atlasMetricFindings(metricMap);list.innerHTML=findings.list;storyTitle=findings.title;storyText=findings.text;}else if(mode==='streets'){
      list.innerHTML=filtered.length?sortedRoutes.slice(0,6).map(saved=>`<button type="button" class="zone-row heat-route-row" data-heat-route-id="${escapeHtml(String(saved.id))}"><span class="zone-letter heat-road-rank" style="background:${mapPalette().trail}">${saved.stops.length}</span><span><b>${escapeHtml(dateLabel(saved.startedAt))}</b><small>${trackCoords(saved).length?`${formatDistance(trackDistance(saved))} recorded road distance`:'Street recording unavailable for this older route'}</small></span><span class="zone-score"><strong>${saved.stops.length} stops</strong><span>${routeLocations(saved)} locations</span></span><i aria-hidden="true">›</i></button>`).join(''):'<div class="empty-state"><p>Complete a GPS-recorded route to build your road coverage.</p></div>';storyTitle='Your recorded road network';storyText=filtered.length?`${formatDistance(dataset.distance)} of saved GPS road paths across ${filtered.length} route${filtered.length===1?'':'s'}. Brighter overlaps reveal roads you have covered repeatedly.`:'Recorded streets will appear after a GPS-tracked route is saved.';
    }else if(mode==='visits'){
      list.innerHTML=repeated.length?repeated.slice(0,6).map((cluster,clusterIndex)=>{const average=cluster.paceSamples?pace(cluster.totalSegment/cluster.paceSamples):0,color=visitFrequencyColor(cluster.visits/maxVisits);return`<button type="button" class="zone-row heat-focus-row" data-heat-lat="${Number(cluster.lat)}" data-heat-lng="${Number(cluster.lng)}"><span class="zone-letter" style="background:${color}">${cluster.visits}</span><span><b>Repeat area ${clusterIndex+1}</b><small>${dateLabel(cluster.firstAt)} – ${dateLabel(cluster.lastAt)}</small></span><span class="zone-score"><strong>${cluster.routeIds.size} routes</strong><span>${average?`${average.toFixed(1)}/hr · `:''}${cluster.totalLocations} loc.</span></span></button>`;}).join(''):'<div class="empty-state"><p>No approximate delivery location has repeated across saved routes in this range yet.</p></div>';storyTitle=repeated.length?'Familiar delivery ground':'No repeats yet';storyText=repeated.length?`${repeated.length} approximate delivery area${repeated.length===1?' has':'s have'} repeat route history. Your most visited area contains ${repeated[0].visits} saved visits.`:'Repeat Visits will light up after nearby GPS stops appear on different saved routes.';
    }else if(mode==='pace'){
      const findings=atlasPaceFindings(paceTrails);list.innerHTML=findings.list;storyTitle=findings.title;storyText=findings.text;
    }else if(mode==='recency'){
      const oldest=sortedRoutes.at(-1),newest=sortedRoutes[0];list.innerHTML=sortedRoutes.length?sortedRoutes.slice(0,6).map((saved,index)=>{const start=Number(oldest?.startedAt)||0,end=Number(newest?.startedAt)||start,style=recencyRouteStyle(saved,start,end);return`<button type="button" class="zone-row heat-route-row" data-heat-route-id="${escapeHtml(String(saved.id))}"><span class="zone-letter heat-recency-rank" style="background:${style.color}">${index+1}</span><span><b>${escapeHtml(dateLabel(saved.startedAt))}</b><small>${index===0?'Newest mapped workday':`${Math.max(1,Math.round((Number(newest.startedAt)-Number(saved.startedAt))/86400000))} days before newest`}</small></span><span class="zone-score"><strong>${saved.stops.length} stops</strong><span>${formatDistance(trackDistance(saved))}</span></span><i aria-hidden="true">›</i></button>`;}).join(''):'<div class="empty-state"><p>No dated GPS route history is available in this range.</p></div>';storyTitle='Your atlas through time';storyText=newest&&oldest?`Coverage spans ${dateLabel(oldest.startedAt)} to ${dateLabel(newest.startedAt)}. Warm bright trails are newest; cool faded trails are older.`:'Dated route coverage will reveal how your delivery territory changes.';
    }else if(mode==='stoptime'){
      const bins=stopTimeSurface?.bins||[],sampleCount=stopTimeSurface?.sourceCount||0,coverage=stopTimeSurface?.coverage||0;list.innerHTML=bins.length?bins.slice(0,6).map((bin,index)=>`<button type="button" class="zone-row heat-focus-row stop-time-zone-row" data-heat-lat="${Number(bin.lat)}" data-heat-lng="${Number(bin.lng)}"><span class="zone-letter heat-stoptime-rank" style="background:${stopTimeSurfaceColor(bin.averageMs,stopTimeSurface)}">${index+1}</span><span><b>Service area ${index+1}</b><small>${bin.count} estimated stop${bin.count===1?'':'s'} · ${bin.routeIds.size} route${bin.routeIds.size===1?'':'s'}</small></span><span class="zone-score"><strong>${formatInterval(bin.averageMs)} avg</strong><span>${formatInterval(bin.medianMs)} median</span></span></button>`).join(''):'<div class="empty-state"><p>No reliable GPS or motion-based service-time estimates are saved in this range yet. Travel intervals are intentionally excluded.</p></div>';storyTitle=bins.length?'Where service takes longer':'Service-time surface is waiting';storyText=bins.length?`${sampleCount.toLocaleString()} of ${stopTimeSurface.mappedStops.toLocaleString()} mapped stops (${coverage}%) have a reliable service-time estimate. Typical estimated dwell is ${formatInterval(stopTimeSurface.p50)}; colors compare nearby averages without using travel time.`:'Automatic-stop motion timing and compatible GPS traces will gradually build this view. Older routes can remain unmapped here even when their stops appear in Hotspots.';
    }else if(mode==='connection'){
      const bins=connectionSurface?.bins||[],checks=connectionSurface?.sourceCount||0;list.innerHTML=bins.length?bins.slice(0,6).map((bin,index)=>`<button type="button" class="zone-row heat-focus-row connection-zone-row" data-heat-lat="${Number(bin.lat)}" data-heat-lng="${Number(bin.lng)}"><span class="zone-letter" style="background:${connectionSurfaceColor(bin.intensity)}">${index+1}</span><span><b>Connection area ${index+1}</b><small>${bin.count} check${bin.count===1?'':'s'} · ${bin.routeIds.size} route${bin.routeIds.size===1?'':'s'}</small></span><span class="zone-score"><strong>${Math.round(bin.failureRate*100)}% failed</strong><span>${bin.medianLatencyMs==null?'No latency':`${Math.round(bin.medianLatencyMs)} ms median`}</span></span></button>`).join(''):'<div class="empty-state"><p>No connection experience is saved yet. RouteHeat will sample its own data access during future active routes without sending your GPS coordinates to the probe.</p></div>';storyTitle=bins.length?'Where RouteHeat data struggled':'Connection map is ready to learn';storyText=bins.length?`${checks.toLocaleString()} private on-device connection checks reveal ${connectionSurface.poor.toLocaleString()} weak, unavailable, or offline experiences. This is app connectivity—not carrier signal strength—and offline stops still save locally.`:'Start a route and RouteHeat will periodically measure whether its own tiny connection check succeeds. GPS is stored with the result only on your device and in your normal private route backup.';
    }else if(mode==='totes'){
      list.innerHTML=toteClusters.length?toteClusters.slice(0,6).map((cluster,index)=>{const color=blendMapColor(mapPalette().tote,mapPalette().densityHot,Math.min(1,cluster.events/maxTotes*.75));return`<button type="button" class="zone-row heat-focus-row" data-heat-lat="${Number(cluster.lat)}" data-heat-lng="${Number(cluster.lng)}"><span class="zone-letter heat-tote-rank" style="background:${color}">${cluster.events}</span><span><b>Tote hub ${index+1}</b><small>Latest ${dateLabel(cluster.lastAt)} · near stop ${Math.max(1,Math.round(cluster.totalAfterStop/cluster.events)+1)}</small></span><span class="zone-score"><strong>${cluster.routeIds.size} routes</strong><span>${cluster.events} changes</span></span></button>`;}).join(''):'<div class="empty-state"><p>No mapped New Tote events are saved in this range yet.</p></div>';storyTitle=toteClusters.length?'Where totes turn over':'Tote map is ready';storyText=toteClusters.length?`${toteClusters.reduce((sum,cluster)=>sum+cluster.events,0)} mapped tote changes form ${toteClusters.length} location hub${toteClusters.length===1?'':'s'}. Repeat hubs can reveal common load-transition points.`:'Tap New Tote during a route to begin building this layer.';
    }else{
      list.innerHTML=zones.length?zones.slice(0,6).map(zone=>{const color=densityColor(zone.locations/maxCount),sub=mapped?`${Math.round(zone.locations/mapped*100)}% of mapped locations`:'No mapped locations';return`<button type="button" class="zone-row heat-focus-row" data-heat-lat="${Number(zone.lat)}" data-heat-lng="${Number(zone.lng)}"><span class="zone-letter heat-hotspot-rank" style="background:${color}">${zone.name.split(' ').at(-1)}</span><span><b>${zone.name}</b><small>${sub} · latest ${dateLabel(zone.lastAt)}</small></span><span class="zone-score"><strong>${zone.locations} locations</strong><span>${zone.routeIds.size} routes</span></span></button>`;}).join(''):'<div class="empty-state"><p>No trustworthy GPS-recorded stops are available in this range yet.</p></div>';storyTitle=zones.length?'Your strongest delivery cloud':'Your atlas is waiting';storyText=zones.length?`${zones[0].name} holds ${zones[0].locations} mapped delivery locations across ${zones[0].routeIds.size} saved route${zones[0].routeIds.size===1?'':'s'}. The heat surface blends nearby activity without drawing marker circles.`:'Finish a GPS-recorded route and Hotspots will build a continuous activity surface.';
    }
    $('#heatMapStoryTitle').textContent=storyTitle;$('#heatMapStoryText').textContent=storyText;
    const focusPoints=packageSurface?packageSurface.bins:metricMap?metricMap.bins:mode==='stoptime'&&stopTimeSurface?.sourceCount?stopTimeSurface.bins:mode==='connection'&&connectionSurface?.sourceCount?connectionSurface.bins:points,stopBounds=heatViewportPoints(focusPoints),trackFitPoints=['streets','pace','recency','visits','totes','maxspeed'].includes(mode)?heatTrackBounds(filtered):packageSurface||stopBounds.length?[]:filtered.flatMap(saved=>sampleHeatItems(trackCoords(saved),400)),fitBounds=trackFitPoints.length?[...stopBounds,...trackFitPoints]:stopBounds,hasCoverage=fitBounds.length>0||deliveryAreaDefinitions().length>0;$('#fitHeatMap').disabled=!hasCoverage;$('#latestHeatMap').disabled=!heatLatestPoint;const areaButton=$('#toggleHeatAreas');if(areaButton)areaButton.disabled=!deliveryAreaDefinitions().length;heatLastFitPoints=fitBounds;
    if(!window.L){packageSurface?renderPackageMapFallback(packageSurface):metricMap?renderAtlasMetricFallback(metricMap):mode==='stoptime'?renderStaticStopTimeFallback(stopTimeSurface):renderStaticHeatFallback(mode==='connection'?connectionSurface?.points||[]:points);return;}setHeatMapStatus('Loading delivery atlas…','loading');
    setTimeout(()=>{if(renderToken!==renderHeatMap.token||(!$('#heatView').classList.contains('active')&&!$('#heatMapCard').classList.contains('map-fullscreen')))return;try{
      ensureHeatMap();applyMapTheme();const drawingWarnings=new Set(),safeDraw=(label,draw)=>{try{return draw();}catch(error){zoneMapRenderIssues++;if(!drawingWarnings.has(label)){drawingWarnings.add(label);console.warn(`[RouteHeat] All-time ${label} skipped safely`,error);}return null;}},boundaryBounds=heatAreasVisible?safeDraw('Area boundaries',()=>drawDeliveryAreaBoundaries(zoneMap,deliveryAreaHeatLayer,{interactive:true,fillOpacity:.055}))||[]:[];
      const trackedRoutes=['streets','pace','recency','visits','totes','maxspeed'].includes(mode)?filtered.filter(saved=>trackCoords(saved).length>1):[],trackDrawRoutes=trackedRoutes,perRouteTrackBudget=Number.isFinite(profile.trackPointBudget)?Math.max(2,Math.floor(profile.trackPointBudget/Math.max(1,trackDrawRoutes.length))):Infinity;
      if(showHotspotUnderlay){let surface;try{surface=renderDensityHeatLayer(points,profile,{underlay:mode!=='density'});}catch(error){console.error('[RouteHeat] Seamless hotspot renderer unavailable',error);if(mode==='density'){heatMode='streets';localStorage.setItem('routeheat.heatMode',heatMode);setHeatMapStatus('Hotspots could not start, so Road coverage is shown instead. Your saved routes are unchanged.','engine');setTimeout(renderHeatMap,80);return;}heatOverlayVisible=false;localStorage.setItem(HEAT_OVERLAY_STORE,'false');syncHeatFilterControls();setHeatMapStatus('Hotspot underlay was turned off safely; the selected map view is still shown.','engine');}if(mode==='density'&&surface)$('#heatMapOverlaySummary').textContent=`${surface.sourceCount.toLocaleString()} trusted stops · one seamless heat surface`;}
      if(packageSurface){
        safeDraw('package counts',()=>drawPackageMap(packageSurface,zoneDataLayer));
      }else if(mode==='density'){
        // Hotspots are the primary surface in this view.
      }else if(metricMap){
        if(mode==='maxspeed')trackDrawRoutes.forEach(saved=>safeDraw('speed road context',()=>drawHeatTrack(saved,zoneDataLayer,{className:'atlas-maxspeed-context',color:mapPalette().tail,weight:3,opacity:.2,interactive:false,lineJoin:'round',lineCap:'round',smoothFactor:1},perRouteTrackBudget)));
        try{drawAtlasMetricMap(metricMap,zoneDataLayer,profile);}catch(error){console.error('[RouteHeat] Atlas metric map unavailable',error);renderAtlasMetricFallback(metricMap);return;}
      }else if(mode==='stoptime'){
        try{renderAtlasHeatSurface(stopTimeSurface,profile,{surfaceType:'stoptime'});}catch(error){console.error('[RouteHeat] Stop Time surface unavailable',error);setHeatMapStatus('Stop Time could not draw, but your saved routes and estimates are unchanged.','engine');}
      }else if(mode==='connection'){
        try{renderAtlasHeatSurface(connectionSurface,profile,{surfaceType:'connection'});}catch(error){console.error('[RouteHeat] Connection surface unavailable',error);setHeatMapStatus('Connection experience could not draw, but your saved routes and checks are unchanged.','engine');}
      }else if(mode==='streets'){
        trackDrawRoutes.forEach(saved=>safeDraw('road coverage',()=>drawHeatTrack(saved,zoneDataLayer,{className:'alltime-street-trail',color:mapPalette().trail,weight:4,opacity:.48,lineJoin:'round',lineCap:'round',smoothFactor:.75},perRouteTrackBudget).forEach(line=>line.bindTooltip(`${dateLabel(saved.startedAt)} · recorded GPS roads`))));
      }else if(mode==='visits'){
        trackDrawRoutes.forEach(saved=>safeDraw('visit context trail',()=>drawHeatTrack(saved,zoneDataLayer,{className:'alltime-visit-trail',color:mapPalette().tail,weight:2.6,opacity:.11,lineJoin:'round',interactive:false,smoothFactor:1.2},perRouteTrackBudget)));sampleHeatItems(repeated,profile.repeatLimit).forEach(cluster=>safeDraw('repeat visit marker',()=>addStopVisitCluster(cluster,zoneDataLayer,{maxVisits})));
      }else if(mode==='pace'){
        trackDrawRoutes.forEach(saved=>safeDraw('pace road context',()=>drawHeatTrack(saved,zoneDataLayer,{className:'historical-pace-context',color:mapPalette().tail,weight:3.5,opacity:.32,interactive:false,lineJoin:'round',lineCap:'round',smoothFactor:.75},perRouteTrackBudget)));
        safeDraw('pace trails',()=>drawHistoricalPaceTrails(paceTrails,zoneDataLayer));
      }else if(mode==='recency'){
        const dated=trackDrawRoutes.filter(saved=>Number(saved.startedAt)>0),oldest=Math.min(...dated.map(saved=>Number(saved.startedAt))),newest=Math.max(...dated.map(saved=>Number(saved.startedAt)));dated.sort((a,b)=>Number(a.startedAt)-Number(b.startedAt)).forEach(saved=>{const style=recencyRouteStyle(saved,oldest,newest);safeDraw('recency trail',()=>drawHeatTrack(saved,zoneDataLayer,{className:'alltime-recency-trail',color:style.color,weight:style.weight,opacity:style.opacity,lineCap:'round',lineJoin:'round',smoothFactor:1.15},perRouteTrackBudget).forEach(line=>line.bindTooltip(`${dateLabel(saved.startedAt)} · ${saved.stops.length} stops`)));});
      }else if(mode==='totes'){
        trackDrawRoutes.forEach(saved=>safeDraw('tote context trail',()=>drawHeatTrack(saved,zoneDataLayer,{className:'alltime-tote-trail',color:mapPalette().tail,weight:2.5,opacity:.13,lineCap:'round',lineJoin:'round',interactive:false,smoothFactor:1.2},perRouteTrackBudget)));sampleHeatItems(toteClusters,profile.mode==='lite'?320:800).forEach(cluster=>safeDraw('tote change marker',()=>addToteChangeCluster(cluster,zoneDataLayer,maxTotes)));
      }
      if(heatShouldFit||!heatMapHasView){fitHeatPoints(fitBounds.length?fitBounds:boundaryBounds);heatShouldFit=false;}heatMapHasView=true;settleHeatMapSize();refreshHeatMapStatus();
    }catch(error){forceHeatLiteSession();console.error('[RouteHeat] Delivery Atlas recovered in reduced mode',error);packageSurface?renderPackageMapFallback(packageSurface):metricMap?renderAtlasMetricFallback(metricMap):mode==='stoptime'?renderStaticStopTimeFallback(stopTimeSurface):renderEmergencyHeatMap(mode==='connection'?connectionSurface?.points||[]:points,fitBounds);}},60);
  }
  function scheduleHeatMapRender(delay=120){clearTimeout(scheduleHeatMapRender.timer);scheduleHeatMapRender.timer=setTimeout(()=>{if($('#heatView')?.classList.contains('active')||$('#heatMapCard')?.classList.contains('map-fullscreen'))renderHeatMap();},delay);}
  function toggleHeatFullscreen(force){const card=$('#heatMapCard'),button=$('#expandHeatMap'),open=typeof force==='boolean'?force:!card.classList.contains('map-fullscreen');card.classList.toggle('map-fullscreen',open);document.body.classList.toggle('map-fullscreen-open',open);button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Exit full-screen all-time map':'Open all-time map full screen');button.innerHTML=open?'× <span>Close</span>':'⛶ <span>Full screen</span>';settleHeatMapSize();}
  function routeEvents(saved){saved=normalizeRouteData(saved);const track=trackPointSlots(saved).filter(Boolean),phaseEvents=routeRescuePhases(saved).map((phase,index)=>{const anchor=rescueMarkerPoint(saved,phase),point=anchor.point;return point?{...point,type:'rescue',number:index+1,label:phase.label,timestamp:phase.startedAt,phaseId:phase.id,firstStopId:anchor.stop?.id||phase.firstStopId||null}:null;}).filter(Boolean),stopEvents=saved.stops.map(stop=>{const point=normalizedMapPoint(stop);return point?{...stop,lat:point.lat,lng:point.lng,type:'stop'}:null;}).filter(Boolean),toteEvents=(saved.totes||[]).map(tote=>{const point=normalizedMapPoint(tote);return point?{...tote,lat:point.lat,lng:point.lng,type:'tote'}:null;}).filter(Boolean),events=[...stopEvents,...toteEvents,...phaseEvents],last=track.at(-1);if(last&&track.length>1)events.push({...last,type:'finish',timestamp:saved.endedAt||last.timestamp});return events.sort((a,b)=>a.timestamp-b.timestamp);}
  function drawSavedEvent(saved,event,layer,options={}){const drawPath=options.drawPath!==false;if(event.type==='stop'){const p=pace(event.segmentMs),locations=stopLocations(event),multi=locations>1,number=displayStopNumber(event),prev=saved.stops.filter(s=>validMapPoint(s)&&s.number<event.number).at(-1),prevPoint=normalizedMapPoint(prev),slots=trackPointSlots(saved),start=prev?replayTrackAnchor(saved,prev.timestamp,prev.trackIndex):0,end=replayTrackAnchor(saved,event.timestamp,event.trackIndex);if(drawPath&&slots.length&&end>start)drawTrackSlice(saved,layer,start,end,{color:paceColor(p),weight:6,opacity:.92,lineJoin:'round'});else if(drawPath&&slots.filter(Boolean).length<2&&prevPoint&&validMapPoint(event))L.polyline([[prevPoint.lat,prevPoint.lng],[event.lat,event.lng]],{className:'replay-synthetic-path',color:paceColor(p),weight:4,opacity:.55,dashArray:'5 7'}).addTo(layer);if(!validMapPoint(event))return;const icon=L.divIcon({className:'',html:`<span class="numbered-marker${multi?' multi-location-marker':''}${event.corrected?' corrected-marker':''}${event.locationSource==='manual'?' location-edited-marker':''}" style="background:${paceColor(p)}">${number}${multi?`<i>${locations}</i>`:''}</span>`,iconSize:[28,28]});L.marker([event.lat,event.lng],{icon}).bindTooltip(`Amazon stop ${number} · ${p.toFixed(1)}/hr${event.corrected?' · corrected':''}${event.locationSource==='manual'?' · map adjusted':''}${multi?` · ${locations} locations`:''}`).addTo(layer);}else if(event.type==='tote'){if(!validMapPoint(event))return;const icon=L.divIcon({className:'',html:`<div class="tote-marker"><span>T${event.number}</span></div>`,iconSize:[30,30]});L.marker([event.lat,event.lng],{icon,zIndexOffset:500}).bindTooltip(`New Tote ${event.number} · after stop ${event.afterStop}`).addTo(layer);}else if(event.type==='rescue'){if(!validMapPoint(event))return;const icon=L.divIcon({className:'',html:`<div class="rescue-map-marker"><span>R${event.number}</span></div>`,iconSize:[38,38],iconAnchor:[19,19]});L.marker([event.lat,event.lng],{icon,zIndexOffset:700}).bindTooltip(`${escapeHtml(event.label)} started · ${timeLabel(event.timestamp)} · first rescue stop`).addTo(layer);}else if(drawPath){const slots=trackPointSlots(saved),lastStop=saved.stops.at(-1),start=lastStop?replayTrackAnchor(saved,lastStop.timestamp,lastStop.trackIndex):0;if(slots.length>start+1)drawTrackSlice(saved,layer,start,slots.length-1,{color:mapPalette().tail,weight:5,opacity:.72,dashArray:'8 7'});}}
  function fitSavedRoute(saved,targetMap){const points=[...trackCoords(saved),...routeEvents(saved).filter(validMapPoint).map(event=>[event.lat,event.lng])];if(points.length>1)targetMap.fitBounds(points,{padding:[35,35]});else if(points.length===1)targetMap.setView(points[0],16);else targetMap.setView(defaultCenter,11);}
  function renderReplaySpeed(){document.querySelectorAll('#replaySpeed button').forEach(button=>{const active=Number(button.dataset.speed)===replaySpeed;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});}
  function setReplayProgress(value,status){const percent=Math.max(0,Math.min(100,Number(value)||0)),rounded=Math.round(percent);$('#replayProgress').style.width=`${percent}%`;const progressbar=$('#replayProgressbar'),scrubber=$('#replayScrubber');if(progressbar)progressbar.setAttribute('aria-valuenow',String(rounded));if(scrubber&&!replaySeeking){scrubber.value=String(Math.round(percent*10));scrubber.setAttribute('aria-valuetext',`${rounded}% through route`);}if(status)$('#replayStatus').textContent=status;}
  function replayTrackAnchor(saved,timestamp,explicitIndex=null){const slots=trackPointSlots(saved),hasExplicit=explicitIndex!=null&&explicitIndex!=='',candidate=Number(explicitIndex),nearest=nearestTrackIndex(saved,timestamp,86400000);if(nearest.point)return nearest.index;if(hasExplicit&&Number.isInteger(candidate)&&candidate>=0&&candidate<slots.length&&slots[candidate])return candidate;return slots.reduce((last,point,index)=>point?index:last,0);}
  function replayTimelineEvents(saved){saved=normalizeRouteData(saved);const entries=[];saved.stops.forEach(stop=>{const point=normalizedMapPoint(stop);entries.push({type:'stop',event:{...stop,type:'stop',lat:point?.lat,lng:point?.lng},timestamp:Number(stop.timestamp)||0,trackIndex:replayTrackAnchor(saved,stop.timestamp,stop.trackIndex)});});(saved.totes||[]).forEach(tote=>{const point=normalizedMapPoint(tote);entries.push({type:'tote',event:{...tote,type:'tote',lat:point?.lat,lng:point?.lng},timestamp:Number(tote.timestamp)||0,trackIndex:replayTrackAnchor(saved,tote.timestamp)});});routeRescuePhases(saved).forEach((phase,index)=>{const anchor=rescueMarkerPoint(saved,phase),first=anchor.stop;entries.push({type:'rescue',event:{...phase,type:'rescue',number:index+1,label:phase.label,lat:anchor.point?.lat,lng:anchor.point?.lng,timestamp:phase.startedAt},timestamp:Number(first?.timestamp||phase.startedAt)||0,trackIndex:replayTrackAnchor(saved,first?.timestamp||phase.startedAt,first?.trackIndex)});});entries.push({type:'finish',event:{type:'finish',timestamp:saved.endedAt||Date.now()},timestamp:Number(saved.endedAt)||Number(saved.stops.at(-1)?.timestamp)||0,trackIndex:replayTrackAnchor(saved,saved.endedAt||saved.stops.at(-1)?.timestamp)});return entries.sort((a,b)=>a.trackIndex-b.trackIndex||a.timestamp-b.timestamp||({rescue:0,stop:1,tote:2,finish:3}[a.type]-({rescue:0,stop:1,tote:2,finish:3}[b.type])));}
  function replayGapFrames(saved,slots,recorded){
    const gaps=[],breaks=new Set(trackBreakIndices(saved));let previousIndex=-1,invalidGap=false;slots.forEach((point,index)=>{if(!point){if(previousIndex>=0)invalidGap=true;return;}if(previousIndex>=0&&(breaks.has(index)||invalidGap||!heatTrackEdgeIsContinuous(slots[previousIndex],point))){const previous=slots[previousIndex],gapMs=Math.max(0,(Number(point.timestamp)||0)-(Number(previous?.timestamp)||0));gaps.push({kind:'gap',trackIndex:index,timestamp:Number(point.timestamp)||0,gapMs,reason:breaks.has(index)?'Recorded route break':'GPS signal gap',fromPoint:previous,toPoint:point});}previousIndex=index;invalidGap=false;});(saved.pauses||[]).forEach(pause=>{const startedAt=Number(pause.startedAt),endedAt=Number(pause.endedAt);if(!Number.isFinite(startedAt)||!Number.isFinite(endedAt)||endedAt<=startedAt)return;gaps.push({kind:'gap',trackIndex:replayTrackAnchor(saved,endedAt),timestamp:endedAt,gapMs:endedAt-startedAt,reason:pause.type==='between-phases'?'Phase transfer':'Saved break',fromPoint:null,toPoint:recorded?nearestTrackIndex(saved,endedAt,86400000).point:null});});gaps.sort((first,second)=>recorded?first.trackIndex-second.trackIndex||first.timestamp-second.timestamp:first.timestamp-second.timestamp);return gaps.filter((gap,index)=>{const previous=gaps[index-1];if(!previous)return true;const duplicate=gap.trackIndex===previous.trackIndex&&Math.abs(gap.timestamp-previous.timestamp)<120000;if(duplicate&&gap.reason==='Saved break')gaps[index-1]=gap;return!duplicate;});
  }
  function insertReplayGaps(frames,gaps,recorded){const output=[];let gapIndex=0,anchor=frame=>recorded?(frame.kind==='track'?frame.startIndex:frame.trackIndex):(Number(frame.timestamp)||0);frames.forEach(frame=>{const frameAnchor=anchor(frame);while(gapIndex<gaps.length&&(recorded?gaps[gapIndex].trackIndex<=frameAnchor:gaps[gapIndex].timestamp<=frameAnchor))output.push(gaps[gapIndex++]);output.push(frame);});while(gapIndex<gaps.length)output.push(gaps[gapIndex++]);return output;}
  function annotateReplayPlan(saved,frames){let stops=0,distance=0,elapsed=0;const phases=routePhaseStats(saved),slots=trackPointSlots(saved),recorded=slots.filter(Boolean).length>=2,phaseAt=timestamp=>phases.slice().reverse().find(phase=>Number(timestamp)>=Number(phase.startedAt))||phases[0];return frames.map((frame,index)=>{if(frame.kind==='track')for(let point=1;point<(frame.coords?.length||0);point++)distance+=distanceM({lat:frame.coords[point-1][0],lng:frame.coords[point-1][1]},{lat:frame.coords[point][0],lng:frame.coords[point][1]});if(frame.kind==='event'&&frame.type==='stop')stops++;const timestamp=Number(frame.timestamp||frame.event?.timestamp)||Number(saved.startedAt)||0;elapsed=Math.max(elapsed,activeElapsedAt(saved,timestamp));const phase=frame.event?.phaseId?phases.find(item=>item.id===frame.event.phaseId)||phaseAt(timestamp):phaseAt(timestamp),anchor=recorded&&frame.kind==='event'?slots[Math.max(0,Math.min(slots.length-1,Number(frame.trackIndex)||0))]:null,position=frame.kind==='track'&&frame.coords?.length?frame.coords.at(-1):anchor?[anchor.lat,anchor.lng]:validMapPoint(frame.event)?[Number(frame.event.lat),Number(frame.event.lng)]:validMapPoint(frame.toPoint)?[Number(frame.toPoint.lat),Number(frame.toPoint.lng)]:null;return{...frame,planIndex:index,timestamp,position,metrics:{stops,elapsed,distance,pace:stops&&elapsed?pace(elapsed/stops):0,phaseLabel:phase?.label||'Original route',phaseType:phase?.type||'original'}};});}
  function buildReplayPlan(saved){
    const slots=trackPointSlots(saved),breaks=new Set(trackBreakIndices(saved)),events=replayTimelineEvents(saved),frames=[],validCount=slots.filter(Boolean).length,recorded=validCount>=2,stride=Math.max(1,Math.ceil(validCount/420));let eventIndex=0,part=[],partStart=0,validInPart=0,carry=null,carryIndex=null;
    const emitEvents=endIndex=>{while(eventIndex<events.length&&events[eventIndex].trackIndex<=endIndex)frames.push({kind:'event',...events[eventIndex++]});};
    const flush=endIndex=>{if(part.length){const coords=carry?[carry,...part]:part.slice(),startIndex=carryIndex??partStart;frames.push({kind:'track',coords,startIndex,endIndex,timestamp:Number(slots[endIndex]?.timestamp)||0,color:'#22e38d'});carry=part.at(-1);carryIndex=endIndex;part=[];validInPart=0;}emitEvents(endIndex);};
    for(let index=0;index<slots.length;index++){const point=slots[index],startsBreak=breaks.has(index)||(index>0&&slots[index-1]&&point&&!heatTrackEdgeIsContinuous(slots[index-1],point));if(startsBreak||!point){flush(index-1);carry=null;carryIndex=null;if(!point)continue;}if(!part.length)partStart=index;part.push([point.lat,point.lng]);validInPart++;const eventDue=eventIndex<events.length&&events[eventIndex].trackIndex<=index;if(eventDue||validInPart>=stride)flush(index);}flush(slots.length-1);while(eventIndex<events.length)frames.push({kind:'event',...events[eventIndex++]});
    if(!recorded){const timeline=events.slice().sort((first,second)=>first.timestamp-second.timestamp||({rescue:0,stop:1,tote:2,finish:3}[first.type]-({rescue:0,stop:1,tote:2,finish:3}[second.type])));frames.length=0;let previous=null,previousEntry=null;timeline.forEach(entry=>{const current=validMapPoint(entry.event)?[Number(entry.event.lat),Number(entry.event.lng)]:null,phaseChanged=previousEntry?.event?.phaseId&&entry.event?.phaseId&&previousEntry.event.phaseId!==entry.event.phaseId,pauseBetween=(saved.pauses||[]).some(pause=>Number(pause.startedAt)>Number(previousEntry?.timestamp||0)&&Number(pause.endedAt)<=Number(entry.timestamp));if(current&&previous&&entry.type!=='rescue'&&!phaseChanged&&!pauseBetween&&distanceM({lat:previous[0],lng:previous[1]},{lat:current[0],lng:current[1]})>.75)frames.push({kind:'track',coords:[previous,current],startIndex:entry.trackIndex,endIndex:entry.trackIndex,timestamp:entry.timestamp,synthetic:true,color:'#69a7ff'});if(current)previous=current;previousEntry=entry;frames.push({kind:'event',...entry});});}
    return annotateReplayPlan(saved,insertReplayGaps(frames,replayGapFrames(saved,slots,recorded),recorded));
  }
  function replayHeading(coords){if(!coords||coords.length<2)return 0;const first=coords.at(-2),last=coords.at(-1),lat=(first[0]+last[0])/2*Math.PI/180,x=(last[1]-first[1])*Math.cos(lat),y=last[0]-first[0];return Math.atan2(x,y)*180/Math.PI;}
  function drawReplayTrackFrame(frame,{pan=true}={}){if(!historyReplayLayer||!frame.coords?.length)return;const palette=mapPalette(),style={className:frame.synthetic?'replay-synthetic-path':'replay-path-live',color:frame.synthetic?palette.tail:palette.trail,weight:frame.synthetic?4:6,opacity:frame.synthetic?.72:.92,dashArray:frame.synthetic?'6 8':null,lineCap:'round',lineJoin:'round'};if(frame.coords.length>1)L.polyline(frame.coords,style).addTo(historyReplayLayer);const end=frame.coords.at(-1),heading=replayHeading(frame.coords),icon=L.divIcon({className:'replay-vehicle-icon',html:`<span class="replay-vehicle-marker" style="--replay-heading:${heading.toFixed(1)}deg"></span>`,iconSize:[34,34],iconAnchor:[17,17]});if(replayCursor)replayCursor.setLatLng(end).setIcon(icon);else replayCursor=L.marker(end,{icon,zIndexOffset:950,interactive:false}).addTo(historyReplayLayer);if(pan&&!matchMedia('(prefers-reduced-motion:reduce)').matches)historyMap?.panTo(end,{animate:true,duration:Math.max(.08,.22/replaySpeed)});}
  function replayEventStatus(frame){const event=frame.event;if(frame.type==='stop')return`Amazon stop ${displayStopNumber(event)} · completed #${event.number} of ${detailRoute.stops.length}`;if(frame.type==='tote')return`New Tote ${event.number}`;if(frame.type==='rescue')return`${event.label} · first rescue stop`;return'Arriving at route finish';}
  function replayGapStatus(frame){const duration=frame.gapMs>=60000?` · ${formatDuration(frame.gapMs).slice(0,5)} skipped`:'';return`${frame.reason}${duration}`;}
  function buildReplayChapters(saved,frames){const chapters=[{type:'start',label:'Start',frameIndex:-1,targetIndex:0}],essential=[],groups=[];frames.forEach((frame,index)=>{if(frame.kind==='gap')essential.push({type:'break',label:replayGapStatus(frame),frameIndex:index,targetIndex:index+1});else if(frame.kind==='event'&&frame.type==='tote')essential.push({type:'tote',label:`Tote ${frame.event.number}`,frameIndex:index,targetIndex:index+1});else if(frame.kind==='event'&&frame.type==='rescue')essential.push({type:'rescue',label:frame.event.label||`Rescue ${frame.event.number}`,frameIndex:index,targetIndex:index+1});});let group=null,lastPhase=null;const flush=()=>{if(group)groups.push(group);group=null;};frames.forEach((frame,index)=>{if(frame.kind==='gap'||(frame.kind==='event'&&frame.type==='rescue')){flush();lastPhase=null;return;}if(frame.kind!=='event'||frame.type!=='stop')return;const phase=frame.event.phaseId||frame.metrics?.phaseType||'original',rate=pace(Number(frame.event.segmentMs)),type=paceClass(rate);if(lastPhase!=null&&phase!==lastPhase)flush();lastPhase=phase;if(type==='steady'){flush();return;}if(group&&group.type===type&&group.phase===phase&&Number(frame.event.number)===Number(group.last.event.number)+1){group.last=frame;group.endIndex=index;group.count++;group.extreme=type==='fast'?Math.max(group.extreme,rate):Math.min(group.extreme,rate);}else{flush();group={type,phase,first:frame,last:frame,frameIndex:index,endIndex:index,count:1,extreme:rate};}});flush();const selected=groups.sort((first,second)=>second.count-first.count||Math.abs(second.extreme-18)-Math.abs(first.extreme-18)).slice(0,8).map(item=>{const first=displayStopNumber(item.first.event),last=displayStopNumber(item.last.event),name=item.type==='fast'?'Fast':'Slow';return{type:item.type,label:item.count>1?`${name} stretch · stops ${first}–${last}`:`${name} stop ${first}`,frameIndex:item.frameIndex,targetIndex:item.frameIndex+1};});chapters.push(...essential,...selected,{type:'finish',label:'Finish',frameIndex:Math.max(0,frames.length-1),targetIndex:frames.length});return chapters.sort((first,second)=>first.targetIndex-second.targetIndex||({start:0,break:1,rescue:2,tote:3,fast:4,slow:4,finish:9}[first.type]-({start:0,break:1,rescue:2,tote:3,fast:4,slow:4,finish:9}[second.type]))).filter((chapter,index,list)=>!index||chapter.type!==list[index-1].type||chapter.targetIndex!==list[index-1].targetIndex);}
  function renderReplayChapters(){const container=$('#replayChapters');if(!container)return;container.setAttribute('role','group');const nodes=replayChapters.map(chapter=>{const button=document.createElement('button');button.type='button';button.className=`replay-chapter ${chapter.type}`;button.dataset.replayIndex=String(chapter.targetIndex);const marker=document.createElement('span'),label=document.createElement('b');marker.setAttribute('aria-hidden','true');marker.textContent=chapter.type==='rescue'?'R':chapter.type==='tote'?'T':chapter.type==='break'?'Ⅱ':chapter.type==='fast'?'↑':chapter.type==='slow'?'↓':chapter.type==='finish'?'■':'▶';label.textContent=chapter.label;button.append(marker,label);return button;});container.replaceChildren(...nodes);updateReplayChapterState();}
  function updateReplayChapterState(){let active=null;replayChapters.forEach(chapter=>{if(chapter.targetIndex<=replayIndex)active=chapter;});document.querySelectorAll('#replayChapters .replay-chapter').forEach(button=>{const current=active&&Number(button.dataset.replayIndex)===active.targetIndex&&button.textContent.includes(active.label);button.classList.toggle('active',!!current);if(current)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');});const label=$('#replayTimelineLabel');if(label)label.textContent=active?.label||'Start of route';}
  function replayGhostDelta(metrics){const ghost=detailRoute?.ghostRun,curve=ghost?.curve||[],maximum=Math.floor(Number(ghost?.stopCount)||Number(curve.at(-1)?.stops)||0);if(!replayGhostEnabled||!curve.length||!metrics?.stops)return null;if(metrics.stops>maximum)return{state:'even',text:'Beyond Ghost route'};const delta=ghostElapsedAtStop(curve,metrics.stops)-metrics.elapsed,state=delta>10000?'ahead':delta<-10000?'behind':'even';return{state,text:`${formatGhostGap(delta)} ${state==='even'?'from even':state}`};}
  function renderReplayGhostControl(){const button=$('#replayGhostToggle'),status=$('#replayGhostStatus'),available=!!detailRoute?.ghostRun?.curve?.length;if(!button)return;button.disabled=!available;button.setAttribute('aria-pressed',String(available&&replayGhostEnabled));button.classList.toggle('active',available&&replayGhostEnabled);if(status)status.textContent=!available?'Unavailable':replayGhostEnabled?`${detailRoute.ghostRun.difficultyLabel||'Past route'} on`:'Off';}
  function updateReplayLive(frame=null){const metrics=frame?.metrics||{stops:0,elapsed:0,pace:0,phaseLabel:detailRoute?.phases?.[0]?.label||'Original route'},delta=replayGhostDelta(metrics),deltaElement=$('#replayLiveDelta');if($('#replayLiveStop'))$('#replayLiveStop').textContent=metrics.stops?`${metrics.stops} / ${detailRoute?.stops?.length||metrics.stops}`:'Start';if($('#replayLiveTime'))$('#replayLiveTime').textContent=formatDuration(metrics.elapsed).slice(0,5);if($('#replayLivePace'))$('#replayLivePace').textContent=metrics.pace?`${metrics.pace.toFixed(1)}/hr`:'—';if($('#replayLivePhase'))$('#replayLivePhase').textContent=metrics.phaseLabel;if(deltaElement){deltaElement.className=delta?.state||'';deltaElement.textContent=delta?.text||(replayGhostEnabled?'Waiting for first stop':'Off');}renderReplayGhostControl();updateReplayChapterState();}
  function executeReplayFrame(frame,{pan=true,silent=false}={}){if(frame.kind==='track')drawReplayTrackFrame(frame,{pan});else if(frame.kind==='event'){if(historyReplayLayer&&validMapPoint(frame.event))drawSavedEvent(detailRoute,frame.event,historyReplayLayer,{drawPath:false});if(pan&&frame.position&&!matchMedia('(prefers-reduced-motion:reduce)').matches)historyMap?.panTo(frame.position,{animate:true,duration:Math.max(.08,.28/replaySpeed)});if(!silent)$('#replayStatus').textContent=replayEventStatus(frame);}else if(frame.kind==='gap'&&!silent)$('#replayStatus').textContent=replayGapStatus(frame);}
  function stopReplay(status='Replay paused'){clearTimeout(replayTimer);replayTimer=null;replayPlaying=false;$('#detailReplayBtn').textContent=replayIndex>=replayEvents.length?'↻ Replay again':'▶ Resume';if(status)$('#replayStatus').textContent=status;}
  function seekReplay(targetIndex,{pan=true,status=null}={}){if(!detailRoute||!replayEvents.length)return;stopReplay('');const target=Math.max(0,Math.min(replayEvents.length,Math.round(Number(targetIndex)||0)));if(historyReplayLayer){historyReplayLayer.clearLayers();replayCursor=null;for(let index=0;index<target;index++)executeReplayFrame(replayEvents[index],{pan:false,silent:true});}replayIndex=target;const frame=target?replayEvents[target-1]:null,recorded=trackPointSlots(detailRoute).filter(Boolean).length>=2,complete=target>=replayEvents.length,message=status||(complete?(recorded?'Route replay complete · recorded streets followed':'Route replay complete · saved stop timeline followed'):target?frame?.kind==='event'?replayEventStatus(frame):frame?.kind==='gap'?replayGapStatus(frame):`Following recorded streets · ${frame?.metrics?.stops||0} stops complete`:recorded?'Ready to follow the recorded street trail':'Ready to replay the saved stop timeline');setReplayProgress(target/replayEvents.length*100,message);updateReplayLive(frame);$('#detailReplayBtn').textContent=complete?'↻ Replay again':target?'▶ Resume':'▶ Replay';if(pan&&frame?.position&&historyMap)historyMap.panTo(frame.position,{animate:false});}
  function seekReplayPerMille(value,options={}){seekReplay(Math.round(Math.max(0,Math.min(1000,Number(value)||0))/1000*replayEvents.length),options);}
  function advanceReplay(){if(!replayPlaying||!detailRoute||!historyReplayLayer||replayIndex>=replayEvents.length)return;const frame=replayEvents[replayIndex++];executeReplayFrame(frame);updateReplayLive(frame);setReplayProgress(replayIndex/replayEvents.length*100);if(replayIndex>=replayEvents.length){replayPlaying=false;replayTimer=null;$('#detailReplayBtn').textContent='↻ Replay again';const recorded=trackPointSlots(detailRoute).filter(Boolean).length>=2;setReplayProgress(100,recorded?'Route replay complete · recorded streets followed':'Route replay complete · saved stop timeline followed');return;}const delay=frame.kind==='track'?Math.max(28,Math.round(105/replaySpeed)):frame.kind==='gap'?Math.max(110,Math.round(430/replaySpeed)):Math.max(90,Math.round((frame.type==='stop'?720:frame.type==='rescue'?900:frame.type==='tote'?420:520)/replaySpeed));replayTimer=setTimeout(advanceReplay,delay);}
  function resetReplay(){clearTimeout(replayTimer);clearTimeout(replaySeekTimer);replayTimer=null;replaySeekTimer=null;replayPlaying=false;replaySeeking=false;replayIndex=0;replayCursor=null;historyReplayLayer?.clearLayers();const recorded=trackPointSlots(detailRoute).filter(Boolean).length>=2;setReplayProgress(0,recorded?'Ready to follow the recorded street trail':'Ready to replay the saved stop timeline');$('#detailReplayBtn').textContent='▶ Replay';renderReplayChapters();updateReplayLive();}
  function setReplaySpeed(value){const speed=Number(value);if(![0.5,1,2,4].includes(speed))return;replaySpeed=speed;localStorage.setItem('routeheat.replaySpeed',String(speed));renderReplaySpeed();toast(`Replay speed ${speed}×`);}
  function toggleReplayGhost(){if(!detailRoute?.ghostRun?.curve?.length){toast('No comparable Ghost route is saved');return;}replayGhostEnabled=!replayGhostEnabled;renderReplayGhostControl();updateReplayLive(replayIndex?replayEvents[replayIndex-1]:null);}
  function toggleReplay(){if(!detailRoute||!replayEvents.length){toast('No route timeline to replay');return;}if(!historyReplayLayer){toast('Map is still loading');return;}if(replayPlaying){stopReplay();return;}if(replayIndex>=replayEvents.length)resetReplay();if(replayIndex===0){historyReplayLayer.clearLayers();replayCursor=null;}replayPlaying=true;$('#detailReplayBtn').textContent='Ⅱ Pause';advanceReplay();}
  function renderShiftReceipt(saved,selector,quality){window.RouteHeatReceipt?.render($(selector),saved,intelligenceHistory(),quality);runMoment('receipt',$(selector),saved);}
  function showRouteDetail(id,returnFocus=null){
    const detailModal=$('#routeModal');if(!detailModal.classList.contains('open'))detailReturnFocus=returnFocus||document.activeElement;const saved=routes().find(r=>String(r.id)===String(id)); if(!saved)return; const ms=activeMs(saved,saved.endedAt||Date.now()), overall=saved.stops.length?pace(ms/saved.stops.length):0,locations=routeLocations(saved),packages=routePackageStats(saved),intervals=stopIntervalStats(saved),service=routeServiceStats(saved),load=workloadScore(saved),phases=routePhaseStats(saved),rescues=phases.filter(phase=>phase.type==='rescue'),phaseById=new Map(phases.map(phase=>[phase.id,phase])),areaBreakdown=deliveryAreaBreakdown(saved);
    const reviewQuality=routeQualityData(saved);renderShiftReceipt(saved,'#detailShiftReceipt',reviewQuality);
    detailRoute=saved;replayEvents=buildReplayPlan(saved);replayChapters=buildReplayChapters(saved,replayEvents);replayGhostEnabled=false;resetReplay();renderReplaySpeed();
    $('#detailTitle').textContent=dateLabel(saved.startedAt); $('#detailSubtitle').textContent=`${timeLabel(saved.startedAt)} – ${timeLabel(saved.endedAt||Date.now())}${areaBreakdown.primaryArea?` · ${areaBreakdown.primaryArea.name}`:saved.routeFamily?` · ${familyDisplayName(saved.routeFamily)}`:''}${rescues.length?` · ${rescues.length} rescue phase${rescues.length===1?'':'s'}`:''}`;
    $('#detailMetrics').innerHTML=`<div class="detail-metric"><span>STOPS / LOC.</span><b>${saved.stops.length} / ${locations}</b></div><div class="detail-metric"><span>PACKAGE PLAN</span><b>${packageTotalLabel(packages)}</b><small>${packages.total!=null?`${packageRateLabel(packages.perStop,packages)} planned/stop`:'Not entered'}</small></div><div class="detail-metric"><span>OVERALL PACE</span><b>${overall?overall.toFixed(1):'—'} /hr</b></div><div class="detail-metric"><span>AVG / MED INTERVAL</span><b>${intervals.count?`${formatInterval(intervals.averageMs)} / ${formatInterval(intervals.medianMs)}`:'—'}</b></div><div class="detail-metric"><span>GPS DWELL EST.</span><b>${service.count?formatInterval(service.averageMs):'—'}</b><small>${service.count?`${service.count} reliable estimate${service.count===1?'':'s'}`:'No reliable samples'}</small></div><div class="detail-metric"><span>${rescues.length?'PHASES':'ROUTE LOAD'}</span><b>${rescues.length?phases.length:`${load.score} · ${load.label}`}</b></div><div class="detail-metric"><span>RECORDED</span><b>${formatDistance(trackDistance(saved))}</b></div>`;
    const phaseSummary=rescues.length?`<section class="route-phase-summary"><h3>WORKDAY PHASES</h3><div class="report-phase-grid">${phases.map((phase,index)=>`<article class="report-phase-card${phase.type==='rescue'?' rescue-phase':''}"><span>${phase.type==='rescue'?`R${index}`:'MAIN'}</span><div><b>${escapeHtml(phase.label)}</b><small>${timeLabel(phase.startedAt)} – ${timeLabel(phase.phaseEnd)} · ${formatDuration(phase.duration).slice(0,5)}</small></div><strong>${phase.stops} stop${phase.stops===1?'':'s'}<br><em>${phase.rate?`${phase.rate.toFixed(1)}/hr`:'—'}</em></strong></article>`).join('')}</div></section>`:'';
    $('#detailStops').innerHTML=window.RouteHeatDrive1020.sweepHtml(saved)+phaseSummary+(saved.stops.length?`<div class="stop-list">${saved.stops.slice().reverse().map(s=>{const p=pace(s.segmentMs),locationCount=stopLocations(s),number=displayStopNumber(s),phase=phaseById.get(s.phaseId),dwell=stopServiceEstimate(saved,s),manual=s.locationSource==='manual';return `<div class="stop-row${locationCount>1?' multi-stop-row':''}${s.corrected?' missed-stop-row':''}${manual?' manual-location-row':''}"><span class="stop-number">${number}</span><div class="stop-info"><b>Stop ${number}${s.source==='auto'?' · Auto-detected':''}${s.corrected?' <em class="correction-badge">Corrected</em>':''}${manual?' <em class="manual-location-badge">Manual map</em>':''}${phase?.type==='rescue'?` <em class="rescue-badge">${escapeHtml(phase.label)}</em>`:''}${locationCount>1?` · ${locationCount} locations`:''}</b><span>${timeLabel(s.timestamp)}${s.packageCount==null?'':` · ${s.packageCount} packages`} · ${formatDuration(s.segmentMs).slice(3)} segment · completed #${s.number}${dwell?` · GPS dwell ~${formatInterval(dwell.ms)}`:''}</span></div><div class="stop-row-actions"><span class="pace-pill ${paceClass(p)}">${p.toFixed(1)}/hr</span><button class="edit-stop-location" type="button" data-route-id="${escapeHtml(saved.id)}" data-stop-id="${escapeHtml(s.id)}" aria-label="Edit map location for stop ${number}">Edit map</button></div>${window.RouteHeatDelays?longStopReasonEditor(saved,s):''}</div>`}).join('')}</div>`:'<div class="empty-state"><p>No stops were logged on this route.</p></div>')+((saved.totes||[]).length?`<h3 class="tote-event-title">TOTE CHANGES</h3><div class="stop-list">${saved.totes.slice().reverse().map(t=>`<div class="stop-row tote-row"><span class="stop-number">T${t.number}</span><div class="stop-info"><b>New Tote ${t.number}${phaseById.get(t.phaseId)?.type==='rescue'?` <em class="rescue-badge">${escapeHtml(phaseById.get(t.phaseId).label)}</em>`:''}</b><span>${timeLabel(t.timestamp)} · after completed stop ${t.afterStop}</span></div></div>`).join('')}</div>`:'');
    $('#detailComparison').hidden=true; // The receipt owns the matched-shift comparison.
    renderDeliveryAreaBreakdown(saved,['#detailDeliveryAreas','#routeAreaBreakdown']);renderNeighborhoodSnapshotCard(saved,'#detailNeighborhoodSnapshot');renderAtmosphereCard(saved,'#detailAtmosphere');renderOrchestraCard(saved,'#detailOrchestra');renderTimeBreakdownCard(saved,'#detailTimeBreakdown');renderRouteQualityCard(saved,'#detailRouteQuality',reviewQuality);if(window.RouteHeatDelays)renderLongStopReasonReport(saved,'#detailDelayReasons');
    detailModal.classList.add('open');detailModal.setAttribute('aria-hidden','false');document.body.classList.add('modal-scroll-locked');setTimeout(()=>$('#closeRouteDetail').focus(),0);const generation=++historyMapGeneration;clearTimeout(historyMapInitTimer);historyMapInitTimer=setTimeout(()=>{if(generation!==historyMapGeneration||!detailRoute||String(detailRoute.id)!==String(saved.id)||!detailModal.classList.contains('open'))return;if(!window.L){historyReplayLayer=null;deliveryAreaHistoryLayer=null;setReplayProgress(replayIndex/replayEvents.length*100,'Map unavailable offline · timeline and route details still work');return;}if(historyMap){historyMap.remove();historyMap=null;}historyMap=L.map('historyMap',{zoomControl:true,attributionControl:true});addOpenStreetMapTiles(historyMap);deliveryAreaHistoryLayer=L.layerGroup().addTo(historyMap);drawDeliveryAreaBoundaries(historyMap,deliveryAreaHistoryLayer,{interactive:true});historyReplayLayer=L.layerGroup().addTo(historyMap);applyMapTheme();if(replayIndex)seekReplay(replayIndex,{pan:false});else routeEvents(saved).forEach(event=>drawSavedEvent(saved,event,historyReplayLayer));fitSavedRoute(saved,historyMap);},60);
  }
  const checkpointDurationMs=value=>{const match=String(value||'').trim().match(/^(\d{1,3}):([0-5]\d):([0-5]\d)$/);return match?(Number(match[1])*3600+Number(match[2])*60+Number(match[3]))*1000:null;};
  const checkpointDateTimeValue=timestamp=>{const date=new Date(Number(timestamp)||Date.now()),local=new Date(date.getTime()-date.getTimezoneOffset()*60000);return local.toISOString().slice(0,19);};
  function checkpointRepairValues(saved){
    const targetStops=Math.max(0,Math.round(Number($('#checkpointStopCount').value)||0)),nextAmazon=Math.max(1,Math.round(Number($('#checkpointAmazonNext').value)||0)),targetActiveMs=checkpointDurationMs($('#checkpointActiveTime').value),checkpointAt=new Date($('#checkpointEndedAt').value).getTime(),packages=optionalInteger($('#checkpointPackages').value,9999),beforeStops=saved?.stops?.length||0,currentActiveMs=saved?activeMs(saved,saved.endedAt||Date.now()):0,oldEnd=Number(saved?.endedAt)||Number(saved?.stops?.at(-1)?.timestamp)||Number(saved?.startedAt)||0,missing=Math.max(0,targetStops-beforeStops),maxAmazon=Math.max(0,...(saved?.stops||[]).map(displayStopNumber)),firstAmazon=nextAmazon-missing,addedActiveMs=targetActiveMs==null?null:targetActiveMs-currentActiveMs,availableMs=Number.isFinite(checkpointAt)?checkpointAt-oldEnd:null;
    const valid=!!saved&&missing>0&&firstAmazon>maxAmazon&&targetActiveMs!=null&&addedActiveMs>=missing*1000&&Number.isFinite(checkpointAt)&&availableMs>=addedActiveMs;
    return{targetStops,nextAmazon,targetActiveMs,checkpointAt,packages,beforeStops,currentActiveMs,oldEnd,missing,maxAmazon,firstAmazon,addedActiveMs,availableMs,valid};
  }
  function renderCheckpointRepairPreview(){
    const saved=routes().find(item=>String(item.id)===String(pendingCheckpointRepairId)),preview=$('#checkpointRepairPreview'),confirm=$('#confirmCheckpointRepair');
    if(!saved){if(confirm)confirm.disabled=true;return;}
    const values=checkpointRepairValues(saved);
    if(values.missing<=0)preview.textContent='Target stops must be greater than the saved route.';
    else if(values.firstAmazon<=values.maxAmazon)preview.textContent=`Amazon next stop must leave room after existing stop ${values.maxAmazon}.`;
    else if(values.targetActiveMs==null)preview.textContent='Enter active time as HH:MM:SS.';
    else if(values.addedActiveMs<values.missing*1000)preview.textContent='Target active time is earlier than the added stops allow.';
    else if(!Number.isFinite(values.checkpointAt)||values.availableMs<values.addedActiveMs)preview.textContent='Checkpoint time must be late enough to contain the recovered active time.';
    else preview.textContent=`Add ${values.missing} recovered rescue stop${values.missing===1?'':'s'} · Amazon ${values.firstAmazon}–${values.nextAmazon-1} · ${formatDuration(values.addedActiveMs)} added active time.`;
    confirm.disabled=!values.valid;
  }
  function openCheckpointRepair(){
    if(!detailRoute?.endedAt){toast('Open a finished History route first');return;}
    const saved=routes().find(item=>String(item.id)===String(detailRoute.id));if(!saved)return;
    pendingCheckpointRepairId=String(saved.id);checkpointRepairReturnFocus=document.activeElement;
    const maxAmazon=Math.max(0,...saved.stops.map(displayStopNumber)),packages=routePackageStats(saved);
    $('#checkpointOriginalSummary').textContent=`${saved.stops.length} saved stops · ${formatDuration(activeMs(saved,saved.endedAt))} active · Amazon next ${Math.max(maxAmazon+1,Number(saved.amazon?.nextStopNumber)||1)}`;
    $('#checkpointStopCount').value=String(saved.stops.length+1);$('#checkpointAmazonNext').value=String(maxAmazon+2);$('#checkpointActiveTime').value=formatDuration(activeMs(saved,saved.endedAt));$('#checkpointEndedAt').value=checkpointDateTimeValue(saved.endedAt);$('#checkpointPackages').value=packages.total==null?'':String(packages.total);
    renderCheckpointRepairPreview();$('#checkpointRepairModal').classList.add('open');$('#checkpointRepairModal').setAttribute('aria-hidden','false');document.body.classList.add('modal-scroll-locked');setTimeout(()=>$('#checkpointStopCount').focus(),0);
  }
  function closeCheckpointRepair(restoreFocus=true){
    $('#checkpointRepairModal').classList.remove('open');$('#checkpointRepairModal').setAttribute('aria-hidden','true');pendingCheckpointRepairId=null;
    if(!document.querySelector('.modal.open'))document.body.classList.remove('modal-scroll-locked');
    const focus=checkpointRepairReturnFocus;checkpointRepairReturnFocus=null;if(restoreFocus&&focus?.isConnected)setTimeout(()=>focus.focus(),0);
  }
  async function confirmCheckpointRepair(){
    const all=routes(),index=all.findIndex(item=>String(item.id)===String(pendingCheckpointRepairId)),saved=all[index];if(index<0||!saved){closeCheckpointRepair(false);toast('Saved route is no longer available');return;}
    const values=checkpointRepairValues(saved);if(!values.valid){renderCheckpointRepairPreview();return;}
    const recovered=cloneRoute(saved),rescueStart=values.checkpointAt-values.addedActiveMs,phaseId=eventId('phase-rescue'),insertedStopIds=[];
    if(rescueStart>values.oldEnd)(recovered.pauses??=[]).push({startedAt:values.oldEnd,endedAt:rescueStart,type:'between-phases'});
    const openPhase=recovered.phases.find(phase=>!phase.endedAt);if(openPhase){openPhase.endedAt=values.oldEnd;openPhase.endStopIndex=values.beforeStops;}
    const phase={id:phaseId,type:'rescue',label:`Recovered rescue ${routeRescuePhases(recovered).length+1}`,startedAt:rescueStart,endedAt:values.checkpointAt,startStopIndex:values.beforeStops,endStopIndex:values.targetStops,plannedStopsAdded:values.missing,packagesAdded:values.packages==null?null:Math.max(0,values.packages-(routePackageStats(saved).total||0)),firstStopId:null};
    recovered.phases.push(phase);
    for(let offset=0;offset<values.missing;offset++){
      const timestamp=Math.round(rescueStart+values.addedActiveMs*(offset+1)/values.missing),id=eventId('stop');
      if(!phase.firstStopId)phase.firstStopId=id;insertedStopIds.push(id);
      recovered.stops.push({id,number:recovered.stops.length+1,amazonStopNumber:values.firstAmazon+offset,phaseId,timestamp,segmentMs:1000,activeElapsed:0,source:'recovered-checkpoint',corrected:true,estimatedLocation:false,locationSource:'unavailable',locationReason:'recovered-checkpoint',gpsAgeMs:null,locationCount:1,trackIndex:Math.max(0,(recovered.track?.length||1)-1),lat:null,lng:null,accuracy:null});
    }
    recovered.endedAt=values.checkpointAt;recovered.amazon.nextStopNumber=values.nextAmazon;recovered.plannedStops=Math.max(Number(recovered.plannedStops)||0,values.targetStops);
    if(values.packages!=null){recovered.totalPackages=values.packages;recovered.packageCountComplete=false;}
    (recovered.corrections??=[]).push({id:eventId('correction'),type:'checkpoint-recovery',timestamp:Date.now(),beforeStopCount:values.beforeStops,targetStopCount:values.targetStops,amazonNextStopNumber:values.nextAmazon,targetActiveMs:values.targetActiveMs,checkpointAt:values.checkpointAt,insertedStopIds});
    resequenceRoute(recovered);recovered.forecastOutcome=forecastReportData(recovered);recovered.routeQuality=routeQualityData(recovered);compactTrack(recovered);touchRoute(recovered,true);all[index]=recovered;
    if(!await saveRoutes(all)){toast('Repair could not be saved · original route kept');return;}
    window.dispatchEvent(new CustomEvent('routeheat:route-saved',{detail:{route:recovered}}));closeCheckpointRepair(false);closeRouteDetail();renderHistory();if($('#heatView').classList.contains('active'))renderHeatMap();showRouteDetail(recovered.id);toast(`Recovered ${values.missing} rescue stops · ${values.targetStops} total`);
  }
  function closeRouteDetail(){window.RouteHeatOrchestra?.stop('route-detail-closed');if($('#stopLocationModal')?.classList.contains('open'))closeStopLocation(false);clearTimeout(historyMapInitTimer);clearTimeout(replaySeekTimer);historyMapGeneration++;stopReplay('');detailRoute=null;replayEvents=[];replayChapters=[];replaySeekTimer=null;replayGhostEnabled=false;$('#routeModal').classList.remove('open');$('#routeModal').setAttribute('aria-hidden','true');if(historyMap){historyMap.remove();historyMap=null;}deliveryAreaHistoryLayer=null;historyReplayLayer=null;replayCursor=null;if(!document.querySelector('.modal.open'))document.body.classList.remove('modal-scroll-locked');const focus=detailReturnFocus;detailReturnFocus=null;if(focus?.isConnected&&focus.getClientRects().length)setTimeout(()=>focus.focus(),0);}
  function stopLocationSnapshot(stop){const point=normalizedMapPoint(stop),rawAccuracy=stop?.accuracy;return{lat:point?.lat??null,lng:point?.lng??null,accuracy:rawAccuracy!=null&&rawAccuracy!==''&&Number.isFinite(Number(rawAccuracy))?Number(rawAccuracy):null,estimatedLocation:!!stop?.estimatedLocation,locationSource:stop?.locationSource||'unavailable'};}
  function stopLocationOriginal(stop){const stored=normalizedMapPoint({lat:stop?.manualOriginalLat,lng:stop?.manualOriginalLng}),rawAccuracy=stop?.manualOriginalAccuracy;return stored?{lat:stored.lat,lng:stored.lng,accuracy:rawAccuracy!=null&&rawAccuracy!==''&&Number.isFinite(Number(rawAccuracy))?Number(rawAccuracy):null,estimatedLocation:!!stop.manualOriginalEstimatedLocation,locationSource:stop.manualOriginalSource||'gps'}:stopLocationSnapshot(stop);}
  function updateStopLocationSource(){if(!pendingStopLocation)return;const point=pendingStopLocation.selected,mode=pendingStopLocation.selectionMode,labels={track:'Track suggestion',original:'Original recorded point',manual:'Crosshair selection',current:'Current stop point'},confirm=$('#confirmStopLocation');confirm.disabled=!pendingStopLocation.mapReady||!point;$('#stopLocationSource').textContent=!pendingStopLocation.mapReady?(window.L?'Loading map…':'Map unavailable · reconnect to edit this stop'):point?`${labels[mode]||labels.manual} · ${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}`:'Move the map to choose a valid location';}
  function setStopLocationCenter(point,mode='manual'){const valid=normalizedMapPoint(point);if(!valid||!pendingStopLocation)return;pendingStopLocation.selected={lat:valid.lat,lng:valid.lng};pendingStopLocation.selectionMode=mode;pendingStopLocation.programmaticMode=mode;if(stopLocationMap)stopLocationMap.setView([valid.lat,valid.lng],Math.max(16,stopLocationMap.getZoom()||16),{animate:false});updateStopLocationSource();}
  function openStopLocation(routeId,stopId,returnFocus=null){const saved=routes().find(item=>String(item.id)===String(routeId)),stop=saved?.stops?.find(item=>String(item.id)===String(stopId));if(!saved||!stop){toast('Stop location is no longer available');return;}const current=normalizedMapPoint(stop),nearest=nearestTrackIndex(saved,stop.timestamp,1800000).point,lastTrack=trackPointSlots(saved).filter(Boolean).at(-1),suggested=nearest||lastTrack||null,original=stopLocationOriginal(stop),canRestore=stop.manualOriginalLat!=null&&stop.manualOriginalLng!=null&&!!normalizedMapPoint(original),initial=current||suggested||null;pendingStopLocation={routeId:String(saved.id),stopId:String(stop.id),suggested:suggested?{lat:suggested.lat,lng:suggested.lng}:null,original,canRestore,mapReady:false,selected:initial?{lat:initial.lat,lng:initial.lng}:null,selectionMode:current?'current':suggested?'track':'unselected',programmaticMode:null};stopLocationReturnFocus=returnFocus||document.activeElement;$('#stopLocationTitle').textContent=`Place Amazon stop ${displayStopNumber(stop)}`;$('#stopLocationSummary').textContent='Pan and zoom until the crosshair is over the delivery location, then save it.';$('#useTrackLocation').disabled=!pendingStopLocation.suggested;$('#restoreOriginalLocation').disabled=!canRestore;const modal=$('#stopLocationModal');modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.classList.add('modal-scroll-locked');updateStopLocationSource();const generation=++stopLocationMapGeneration;clearTimeout(stopLocationMapInitTimer);stopLocationMapInitTimer=setTimeout(()=>{if(generation!==stopLocationMapGeneration||!pendingStopLocation||!modal.classList.contains('open'))return;if(!window.L){updateStopLocationSource();return;}if(stopLocationMap){stopLocationMap.remove();stopLocationMap=null;}const initialView=pendingStopLocation.selected||{lat:defaultCenter[0],lng:defaultCenter[1]};stopLocationMap=L.map('stopLocationMap',{zoomControl:true,attributionControl:true}).setView([initialView.lat,initialView.lng],16);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(stopLocationMap);pendingStopLocation.mapReady=true;updateStopLocationSource();stopLocationMap.on('moveend',()=>{if(!pendingStopLocation)return;const centerPoint=normalizedMapPoint(stopLocationMap.getCenter());if(!centerPoint)return;pendingStopLocation.selected={lat:centerPoint.lat,lng:centerPoint.lng};pendingStopLocation.selectionMode=pendingStopLocation.programmaticMode||'manual';pendingStopLocation.programmaticMode=null;updateStopLocationSource();});setTimeout(()=>stopLocationMap?.invalidateSize(),60);},70);setTimeout(()=>$('#closeStopLocation').focus(),0);}
  function closeStopLocation(restoreFocus=true){clearTimeout(stopLocationMapInitTimer);stopLocationMapGeneration++;if(stopLocationMap){stopLocationMap.remove();stopLocationMap=null;}const modal=$('#stopLocationModal');modal.classList.remove('open');modal.setAttribute('aria-hidden','true');pendingStopLocation=null;if(!document.querySelector('.modal.open'))document.body.classList.remove('modal-scroll-locked');const focus=stopLocationReturnFocus;stopLocationReturnFocus=null;if(restoreFocus&&focus?.isConnected)setTimeout(()=>focus.focus(),0);}
  async function confirmStopLocation(){if(!pendingStopLocation?.mapReady||!pendingStopLocation.selected){toast('Move the map to choose a valid location first');return;}const candidate=normalizedMapPoint(stopLocationMap?.getCenter()||pendingStopLocation.selected);if(!candidate){toast('Choose a valid map location first');return;}const routeId=pendingStopLocation.routeId,stopId=pendingStopLocation.stopId,selectionMode=pendingStopLocation.selectionMode,all=routes(),index=all.findIndex(item=>String(item.id)===routeId);if(index<0){closeStopLocation(false);toast('Saved route is no longer available');return;}const saved=cloneRoute(all[index]),stop=saved.stops.find(item=>String(item.id)===stopId);if(!stop){closeStopLocation(false);toast('Stop is no longer available');return;}const before=stopLocationSnapshot(stop),immutable=stopLocationOriginal(stop),restoring=selectionMode==='original',unchanged=validMapPoint(before)&&distanceM(before,candidate)<.75&&((restoring?immutable.locationSource:'manual')===before.locationSource||!restoring);if(unchanged){closeStopLocation();toast('Stop location is unchanged');return;}if(stop.manualOriginalLat==null&&stop.manualOriginalLng==null&&validMapPoint(before)){stop.manualOriginalLat=before.lat;stop.manualOriginalLng=before.lng;stop.manualOriginalAccuracy=before.accuracy;stop.manualOriginalSource=before.locationSource;stop.manualOriginalEstimatedLocation=before.estimatedLocation;}stop.lat=candidate.lat;stop.lng=candidate.lng;stop.locationEditedAt=Date.now();if(restoring&&normalizedMapPoint(immutable)){stop.accuracy=immutable.accuracy;stop.estimatedLocation=immutable.estimatedLocation;stop.locationSource=immutable.locationSource||'gps';stop.manualLocation=false;}else{stop.accuracy=null;stop.estimatedLocation=false;stop.locationSource='manual';stop.manualLocation=true;}(saved.corrections??=[]).push({id:eventId('correction'),type:restoring?'stop-location-restore':'stop-location',timestamp:Date.now(),stopId:stop.id,method:restoring?'restore-original':'crosshair',before,after:stopLocationSnapshot(stop)});touchRoute(saved,true);all[index]=saved;if(!await saveRoutes(all)){toast("Location not saved · check storage and retry");return;}window.dispatchEvent(new CustomEvent('routeheat:route-saved',{detail:{route:saved}}));closeStopLocation(false);renderHistory();if($('#heatView').classList.contains('active'))renderHeatMap();showRouteDetail(saved.id);toast(restoring?'Original stop location restored':'Stop location updated on every map');}
  function fastestHour(stops){
    // Linear window for ordered live tracks; keep previously imported odd timings unchanged.
    let ordered=true;for(let i=0;i<stops.length;i++){const t=stops[i].timestamp;if(!Number.isFinite(t)||(i&&t<stops[i-1].timestamp)){ordered=false;break;}}
    let best=0,start=null;
    if(ordered){for(let left=0,right=0;right<stops.length;right++){while(stops[right].timestamp-stops[left].timestamp>3600000)left++;const n=right-left+1;if(n>best){best=n;start=stops[left].timestamp;}}}
    else{for(let i=0;i<stops.length;i++){let j=i;while(j+1<stops.length&&stops[j+1].timestamp-stops[i].timestamp<=3600000)j++;if(j-i+1>best){best=j-i+1;start=stops[i].timestamp;}}}
    return {count:best,start};
  }
  function clearFinishReviewTimers(){finishReviewTimers.forEach(clearTimeout);finishReviewTimers=[];}
  function finishReviewHeadline(saved){const locations=routeLocations(saved);return saved.stops.length>=200&&locations>=300?'Legendary workday complete':saved.stops.length>=200?'Double-century route complete':saved.stops.length>=175?'Monster route complete':'Route complete';}
  function renderReportStory(saved,options={}){const ghost=ghostResultFor(saved),records=Array.isArray(options.records)?options.records:[],awards=Array.isArray(options.awards)?options.awards:[],ghostSection=$('#reportGhostResult'),recordSection=$('#reportRecords'),awardSection=$('#reportAwards');if(ghost){ghostSection.hidden=false;ghostSection.dataset.result=ghost.result;ghostSection.className=`report-review-section report-ghost-result ${ghost.result}`;ghostSection.innerHTML=`<div class="report-review-grid"><div class="report-review-tile"><span>GHOST RESULT</span><b>${ghost.text}</b></div><div class="report-review-tile"><span>STOP POSITION NOW</span><b>${ghost.todayStop} today · ${ghost.ghostStopNow.toFixed(1)} ghost</b></div><div class="report-review-tile"><span>REAL ROUTE REFERENCE</span><b>${escapeHtml(ghost.ghost.difficultyLabel||GHOST_DIFFICULTY_LABELS[normalizeGhostDifficulty(ghost.ghost.difficulty)])}${ghost.ghost.familyName?` · ${escapeHtml(ghost.ghost.familyName)}`:''}</b></div></div><p>Break time is excluded. The result uses only the ${ghost.comparableStopCount} stops both routes can fairly compare.</p>`;}else{ghostSection.hidden=true;ghostSection.innerHTML='';}if(records.length){recordSection.hidden=false;recordSection.innerHTML=`<h3>New personal records</h3><p>This route raised your all-time bar.</p><div class="report-records-grid">${records.map(item=>`<article class="report-record-card"><span>${item.icon} ${item.label}</span><b>${item.value}</b><small>${item.detail}</small></article>`).join('')}</div>`;}else{recordSection.hidden=true;recordSection.innerHTML='';}if(awards.length){awardSection.hidden=false;awardSection.innerHTML=`<h3>${awards.length} achievement${awards.length===1?'':'s'} earned</h3><p>Added permanently to your trophy case.</p><div class="report-awards-grid">${awards.slice(0,6).map(item=>`<article class="report-award-card"><span>${item.icon||'◆'} ${item.tier||'award'}</span><b>${item.title}</b><small>${item.detail}</small></article>`).join('')}</div>`;}else{awardSection.hidden=true;awardSection.innerHTML='';}return ghost;}
  function finishInsightIntervals(saved,quality=routeQualityData(saved)){
    const ordered=(saved?.stops||[]).slice().filter(stop=>Number.isFinite(Number(stop.timestamp))).sort((a,b)=>Number(a.timestamp)-Number(b.timestamp)),pauses=saved?.pauses||[],breaks=(saved?.trackBreakTimes||[]).map(Number).filter(Number.isFinite),gapRanges=(quality.gapDetails||[]).map(gap=>[Number(gap.from?.timestamp),Number(gap.to?.timestamp)]),groups=[];let group=[];const flush=()=>{if(group.length)groups.push(group);group=[];};
    for(let index=1;index<ordered.length;index++){const previous=ordered[index-1],stop=ordered[index],from=Number(previous.timestamp),to=Number(stop.timestamp),phaseMatches=(previous.phaseId||'phase-main')===(stop.phaseId||'phase-main'),duration=activeElapsedAt(saved,to)-activeElapsedAt(saved,from),crossesPause=pauses.some(pause=>Number(pause.startedAt)<to&&Number(pause.endedAt||saved.endedAt||Date.now())>from),crossesGap=breaks.some(time=>time>from&&time<=to)||gapRanges.some(([start,end])=>start<to&&end>from),excluded=['correction','recovered'].includes(String(stop.source||''))||stop.corrected===true;if(!phaseMatches||crossesPause||crossesGap||excluded||!Number.isFinite(duration)||duration<20000||duration>1800000){flush();continue;}group.push({from:previous,to:stop,duration});}flush();return groups;
  }
  function finishStretchSummary(saved,quality=routeQualityData(saved)){
    const groups=finishInsightIntervals(saved,quality),windows=[];groups.forEach(group=>{if(group.length<5)return;const size=Math.min(10,group.length);for(let start=0;start<=group.length-size;start++){const items=group.slice(start,start+size),duration=items.reduce((sum,item)=>sum+item.duration,0);windows.push({count:size,duration,rate:pace(duration/size),start:items[0].from,end:items.at(-1).to});}});windows.sort((first,second)=>second.rate-first.rate);const best=windows[0]||null,toughest=windows.length>1?windows.at(-1):null,all=groups.flat(),middle=Math.floor(all.length/2),firstHalf=all.slice(0,middle),secondHalf=all.slice(middle),halfRate=items=>items.length?pace(items.reduce((sum,item)=>sum+item.duration,0)/items.length):0,firstRate=firstHalf.length>=3?halfRate(firstHalf):0,secondRate=secondHalf.length>=3?halfRate(secondHalf):0;return{best,toughest,firstRate,secondRate,usableIntervals:all.length};
  }
  function finishPreviousDayComparison(saved){
    const referenceRoutes=exactPreviousDayRoutes(saved);if(!referenceRoutes.length)return null;const stops=referenceRoutes.reduce((sum,item)=>sum+(item.stops?.length||0),0),locations=referenceRoutes.reduce((sum,item)=>sum+routeLocations(item),0),active=referenceRoutes.reduce((sum,item)=>sum+activeMs(item,item.endedAt),0),referencePace=stops&&active?pace(active/stops):0,currentActive=activeMs(saved,saved.endedAt||Date.now()),currentPace=saved.stops?.length&&currentActive?pace(currentActive/saved.stops.length):0;if(!referencePace||!currentPace)return null;const delta=currentPace-referencePace,band=Math.max(.8,referencePace*.05),state=Math.abs(delta)<=band?'steady':delta>0?'quicker':'tougher',label=state==='steady'?'About yesterday’s pace':state==='quicker'?`${delta.toFixed(1)}/hr quicker than yesterday`:`${Math.abs(delta).toFixed(1)}/hr below yesterday`,stopDelta=(saved.stops?.length||0)-stops,locationDelta=routeLocations(saved)-locations,context=`Yesterday: ${stops} stops · ${locations} locations · ${referencePace.toFixed(1)}/hr${stopDelta||locationDelta?` · today ${stopDelta>=0?'+':''}${stopDelta} stops and ${locationDelta>=0?'+':''}${locationDelta} locations`:''}`;return{state,label,context,referenceRoutes,referencePace,currentPace};
  }
  function renderFinishDigest(saved,options={},quality=routeQualityData(saved)){
    const container=$('#reportDigest');if(!container)return null;const stretches=finishStretchSummary(saved,quality),records=Array.isArray(options.records)?options.records:[],awards=Array.isArray(options.awards)?options.awards:[],cards=[];
    if(stretches.best)cards.push({label:'BEST STRETCH',value:`${stretches.best.rate.toFixed(1)} stops/hr`,detail:`${stretches.best.count}-stop run ending at stop ${displayStopNumber(stretches.best.end)}`});
    if(stretches.toughest)cards.push({label:'TOUGHEST STRETCH',value:`${stretches.toughest.rate.toFixed(1)} stops/hr`,detail:`${stretches.toughest.count}-stop run ending at stop ${displayStopNumber(stretches.toughest.end)} · breaks and GPS gaps excluded`});
    if(stretches.firstRate&&stretches.secondRate){const delta=stretches.secondRate-stretches.firstRate,steady=Math.abs(delta)<=Math.max(.8,stretches.firstRate*.05);cards.push({label:'DAY MOMENTUM',value:steady?'Even rhythm':delta>0?'Finished stronger':'Front-loaded pace',detail:`First half ${stretches.firstRate.toFixed(1)}/hr · second half ${stretches.secondRate.toFixed(1)}/hr`});}
    if(records.length||awards.length)cards.push({label:'TODAY’S WINS',value:`${records.length+awards.length} new ${records.length+awards.length===1?'highlight':'highlights'}`,detail:[records.length?`${records.length} personal record${records.length===1?'':'s'}`:'',awards.length?`${awards.length} achievement${awards.length===1?'':'s'}`:''].filter(Boolean).join(' · ')});
    if(cards.length<4)cards.push({label:'DATA CHECK',value:quality.gaps?`${quality.gaps} GPS gap${quality.gaps===1?'':'s'} flagged`:`${quality.score}/100 route quality`,detail:!quality.totalStops?'No stops were recorded for this route.':quality.trustedPoints.length<2?'No recorded GPS trail is available; timing uses saved stop events.':quality.gaps?'Timing insights skip flagged GPS gaps; every saved stop still counts.':quality.unavailable||quality.stale||quality.weak||quality.outliers?'Some GPS data is incomplete or uncertain; saved stops still count.':'Recorded GPS and saved stop timing support this review.'});
    container.innerHTML=`<div class="finish-digest-head"><div><span>END-OF-DAY READOUT</span><h3>Your workday at a glance</h3></div></div><div class="finish-digest-grid">${cards.slice(0,4).map(card=>`<article class="finish-digest-card"><span>${escapeHtml(card.label)}</span><b>${escapeHtml(card.value)}</b><small>${escapeHtml(card.detail)}</small></article>`).join('')}</div><p class="finish-digest-confidence"><i></i>${quality.score}/100 data confidence · ${quality.mapped} of ${quality.totalStops} stops mapped · ${stretches.usableIntervals} fair same-phase interval${stretches.usableIntervals===1?'':'s'} analyzed</p>`;return{stretches,quality};
  }
  function initReportMap(saved){
    const modal=$('#reportModal'),routeId=String(saved?.id||'');clearTimeout(reportMapInitTimer);reportMapInitTimer=setTimeout(()=>{if(!modal?.classList.contains('open')||modal.classList.contains('is-celebrating')||String(reportRouteId)!==routeId||!window.L)return;if(reportMap){reportMap.remove();reportMap=null;}reportMap=L.map('reportMap',{zoomControl:false,attributionControl:true,dragging:false,scrollWheelZoom:false,doubleClickZoom:false});addOpenStreetMapTiles(reportMap);deliveryAreaReportLayer=L.layerGroup().addTo(reportMap);drawDeliveryAreaBoundaries(reportMap,deliveryAreaReportLayer);const layer=L.layerGroup().addTo(reportMap);applyMapTheme();routeEvents(saved).forEach(event=>drawSavedEvent(saved,event,layer));fitSavedRoute(saved,reportMap);},80);
  }
  function completeFinishReview(){clearFinishReviewTimers();const modal=$('#reportModal');modal.classList.remove('is-celebrating');modal.dataset.stage='review';modal.setAttribute('aria-labelledby','reportDate');$('#finishReviewIntro').hidden=true;$('#finishReviewIntro').setAttribute('aria-hidden','true');$('#skipFinishReview').hidden=true;$('#finishReviewStatus').textContent='Workday review ready.';const saved=routes().find(item=>String(item.id)===String(reportRouteId));if(saved)initReportMap(saved);setTimeout(()=>$('#closeReport').focus(),80);}
  function startFinishReview(saved){reportWasCelebration=true;finishReviewRouteId=String(saved.id);const modal=$('#reportModal'),intro=$('#finishReviewIntro');modal.setAttribute('aria-labelledby','finishReviewTitle');$('#finishReviewTitle').textContent=finishReviewHeadline(saved);const packages=routePackageStats(saved);$('#finishReviewStatus').textContent=`${saved.stops.length} stops · ${routeLocations(saved)} locations${packages.total!=null?` · ${packageTotalLabel(packages)} planned packages`:''} · saved safely`;intro.hidden=false;intro.setAttribute('aria-hidden','false');$('#skipFinishReview').hidden=false;modal.classList.add('is-celebrating');modal.dataset.mode='finish';modal.dataset.stage='intro';playAchievementSound();vibrate([90,45,120,55,190]);if(matchMedia('(prefers-reduced-motion:reduce)').matches){completeFinishReview();return;}clearFinishReviewTimers();finishReviewTimers.push(setTimeout(completeFinishReview,1050));}
  function skipFinishReview(){if(reportWasCelebration)completeFinishReview();}
  function flushFinishAwards(){if(!pendingFinishAwards.length)return;const awards=pendingFinishAwards.slice();pendingFinishAwards=[];queueAchievements(awards,320);}
  function showReport(id,options={},returnFocus=null){const saved=practice&&options.practiceRoute?options.practiceRoute:routes().find(r=>String(r.id)===String(id));if(!saved)return;if(saved.driveExperience==='basic'&&window.RouteHeatBasicDrive){window.RouteHeatBasicDrive.recap(saved,activeMs(saved,saved.endedAt||Date.now()));return;}const modal=$('#reportModal');if(!modal.classList.contains('open'))reportReturnFocus=options.celebrate?(document.querySelector('.nav-item.active')||$('#routeToggle')):(returnFocus||document.activeElement);reportRouteId=saved.id;const ms=activeMs(saved,saved.endedAt||Date.now()),overall=saved.stops.length?pace(ms/saved.stops.length):0,locations=routeLocations(saved),packages=routePackageStats(saved),intervals=stopIntervalStats(saved),service=routeServiceStats(saved),multi=saved.stops.filter(s=>stopLocations(s)>1).length,fast=fastestHour(saved.stops),zones=buildZones([saved]),top=zones[0],totes=toteSegments([saved]),breakMs=pausedMs(saved,saved.endedAt||Date.now()),delta=saved.paceGoal?overall-saved.paceGoal:null,auto=saved.stops.filter(s=>s.source==='auto').length,corrected=saved.stops.filter(s=>s.corrected).length,load=workloadScore(saved),phases=routePhaseStats(saved),rescues=phases.filter(phase=>phase.type==='rescue');
    const reviewQuality=routeQualityData(saved);renderShiftReceipt(saved,'#reportShiftReceipt',reviewQuality);
    $('#reportDate').textContent=dateLabel(saved.startedAt);$('#reportPace').textContent=overall?overall.toFixed(1):'—';$('#reportGoal').textContent=rescues.length?`Full workday · ${rescues.length} rescue${rescues.length===1?'':'s'}`:delta==null?'Route complete':`${Math.abs(delta).toFixed(1)}/hr ${delta>=0?'above':'below'} goal`;$('#reportRescue').textContent=`Continue with Rescue ${rescues.length+1}`;
    $('#reportMetrics').innerHTML=`<div class="report-metric"><span>STOPS / LOC.</span><b>${saved.stops.length} / ${locations}</b></div><div class="report-metric"><span>PACKAGE PLAN</span><b>${packageTotalLabel(packages)}</b></div><div class="report-metric"><span>ACTIVE TIME</span><b>${formatDuration(ms).slice(0,5)}</b></div><div class="report-metric"><span>${rescues.length?'PHASES':'TOTES'}</span><b>${rescues.length?phases.length:totes.length}</b></div><div class="report-metric"><span>BREAK TIME</span><b>${formatDuration(breakMs).slice(0,5)}</b></div>`;
    const phaseCards=rescues.length?`<section class="route-phase-summary"><h3>WORKDAY BREAKDOWN</h3><div class="report-phase-grid">${phases.map((phase,index)=>`<article class="report-phase-card${phase.type==='rescue'?' rescue-phase':''}"><span>${phase.type==='rescue'?`R${index}`:'MAIN'}</span><div><b>${escapeHtml(phase.label)}</b><small>${phase.stops} stop${phase.stops===1?'':'s'} · ${phase.locations} location${phase.locations===1?'':'s'} · ${formatDuration(phase.duration).slice(0,5)}</small></div><strong>${phase.rate?`${phase.rate.toFixed(1)}/hr`:'—'}</strong></article>`).join('')}</div></section>`:'';
    $('#reportHighlights').innerHTML=packageReportHtml(saved)+phaseCards+`${saved.amazon?.summary?`<div class="report-highlight"><span>Scanned route plan</span><b>${saved.amazon.summary.stops??saved.plannedStops} stops${saved.amazon.summary.totalLocations!=null?` · ${saved.amazon.summary.totalLocations} locations`:''}${saved.amazon.summary.multiLocationStops!=null?` · ${saved.amazon.summary.multiLocationStops} multi-location`:''}${saved.amazon.summary.totalPackages!=null?` · ${saved.amazon.summary.totalPackages} packages`:''}</b></div>`:''}${saved.routeFamily?`<div class="report-highlight"><span>Similar route pattern</span><b>${escapeHtml(familyDisplayName(saved.routeFamily))} · ${confidenceLabel(saved.routeFamily.confidence)} confidence · ${saved.routeFamily.matchedRoutes} matched route${saved.routeFamily.matchedRoutes===1?'':'s'}</b></div>`:''}<div class="report-highlight"><span>Planned package density</span><b>${packages.total!=null?`${packageRateLabel(packages.perStop,packages)} / stop · ${packageRateLabel(packages.perLocation,packages)} / location`:'Not entered for this route'}</b></div><div class="report-highlight"><span>Average / median stop interval</span><b>${intervals.count?`${formatInterval(intervals.averageMs)} / ${formatInterval(intervals.medianMs)}`:'Not enough same-phase stops'}</b></div><div class="report-highlight"><span>GPS dwell estimate</span><b>${service.count?`${formatInterval(service.medianMs)} median · ${service.count} of ${service.totalStops} stops`:'Not enough reliable GPS samples'}</b></div><div class="report-highlight"><span>Route Load Index</span><b>${load.score} · ${load.label}</b></div><div class="report-highlight"><span>Fastest rolling hour</span><b>${fast.count?`${fast.count} stop${fast.count===1?'':'s'} · ${timeLabel(fast.start)}`:'—'}</b></div><div class="report-highlight"><span>Multi-location stops</span><b>${multi} stop${multi===1?'':'s'} · ${locations} total location${locations===1?'':'s'}</b></div><div class="report-highlight"><span>Recorded street distance</span><b>${formatDistance(trackDistance(saved))}</b></div><div class="report-highlight"><span>Most active area</span><b>${top?`${top.name} · ${top.count} stop${top.count===1?'':'s'} / ${top.locations} location${top.locations===1?'':'s'}`:'—'}</b></div><div class="report-highlight"><span>Automatic / corrected</span><b>${auto} automatic · ${corrected} corrected</b></div><div class="report-highlight"><span>Average stops / locations per tote</span><b>${totes.length?`${(totes.reduce((n,t)=>n+t.stops,0)/totes.length).toFixed(1)} / ${(totes.reduce((n,t)=>n+t.locations,0)/totes.length).toFixed(1)}`:'—'}</b></div>`;
    $('#reportHighlights').insertAdjacentHTML('beforeend',window.RouteHeatDrive1020.sweepHtml(saved));
    const areaBreakdown=renderDeliveryAreaBreakdown(saved,['#reportDeliveryAreas','#reportAreaBreakdown']);renderNeighborhoodSnapshotCard(saved,'#reportNeighborhoodSnapshot');renderAtmosphereCard(saved,'#reportAtmosphere');renderOrchestraCard(saved,'#reportOrchestra',{compact:true});renderForecastReportCard(saved);renderTimeBreakdownCard(saved,'#reportTimeBreakdown');renderRouteQualityCard(saved,'#reportRouteQuality',reviewQuality);if(window.RouteHeatDelays)renderLongStopReasonReport(saved,'#reportDelayReasons');renderRouteQualityReview(saved,reviewQuality);renderFinishDigest(saved,options,reviewQuality);clearFinishReviewTimers();const celebrating=!!options.celebrate&&!studio12,ghost=renderReportStory(saved,options);reportWasCelebration=celebrating;finishReviewRouteId=celebrating?String(saved.id):null;pendingFinishAwards=celebrating&&Array.isArray(options.awards)?options.awards.slice():[];modal.classList.remove('is-celebrating');modal.setAttribute('aria-labelledby','reportDate');modal.dataset.mode=celebrating?'finish':'history';modal.dataset.stage='review';$('#finishReviewIntro').hidden=true;$('#finishReviewIntro').setAttribute('aria-hidden','true');$('#skipFinishReview').hidden=true;reportBaseText=`RouteHeat · ${dateLabel(saved.startedAt)}${areaBreakdown.primaryArea?` · ${areaBreakdown.primaryArea.name}`:saved.routeFamily?` · ${familyDisplayName(saved.routeFamily)}`:''}\n${saved.stops.length} stops · ${locations} delivery locations${packages.total!=null?` · ${packageTotalLabel(packages)} planned packages (${packageRateLabel(packages.perStop,packages)} planned/stop)`:''} · ${overall?overall.toFixed(1):'—'} stops/hr${intervals.count?` · ${formatInterval(intervals.averageMs)} avg / ${formatInterval(intervals.medianMs)} median stop interval`:''} · load ${load.score} (${load.label}) · ${formatDuration(ms).slice(0,5)} active time · ${totes.length} totes${rescues.length?` · ${rescues.length} rescue${rescues.length===1?'':'s'}`:''}${delta==null?'':` · ${Math.abs(delta).toFixed(1)}/hr ${delta>=0?'above':'below'} goal`}${ghost?` · ${ghost.ghost.difficultyLabel||'Personal'} Ghost ${ghost.text}`:''}`;if(window.RouteHeatDrive1020.sweepSummary(saved).count)reportBaseText+=`\nHelp received: ${window.RouteHeatDrive1020.sweepSummary(saved).stops} stops handed off (not completed by me).`;if(window.RouteHeatDelays)reportBaseText+=longStopReasonShareText(saved);syncReportAtmosphereText(saved);
    modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.classList.add('modal-scroll-locked');clearTimeout(reportMapInitTimer);if(celebrating)startFinishReview(saved);else{initReportMap(saved);setTimeout(()=>$('#closeReport').focus(),0);}
  }
  function closeReport(){window.RouteHeatOrchestra?.stop('report-closed');clearTimeout(reportMapInitTimer);clearFinishReviewTimers();if(reportMap){reportMap.remove();reportMap=null;}deliveryAreaReportLayer=null;const modal=$('#reportModal');modal.classList.remove('open','is-celebrating');modal.setAttribute('aria-hidden','true');modal.setAttribute('aria-labelledby','reportDate');modal.dataset.stage='review';$('#finishReviewIntro').hidden=true;$('#skipFinishReview').hidden=true;const shouldFlush=reportWasCelebration,focus=reportReturnFocus;reportWasCelebration=false;finishReviewRouteId=null;reportReturnFocus=null;if(!document.querySelector('.modal.open'))document.body.classList.remove('modal-scroll-locked');if(shouldFlush)flushFinishAwards();if(focus?.isConnected&&focus.getClientRects().length)setTimeout(()=>focus.focus(),0);}
  async function shareReport(){try{if(navigator.share)await navigator.share({title:'RouteHeat route report',text:reportText});else{await navigator.clipboard.writeText(reportText);toast('Route summary copied');}}catch(error){if(error?.name!=='AbortError')toast('Could not share summary');}}
  function exportCsv(items){
    const header=['route_id','schema_version','revision','route_date','route_started','route_ended','phase_id','phase_type','phase_label','event_type','event_number','completed_sequence','amazon_stop_number','tote_number','stop_source','corrected','location_count','event_time','segment_seconds','segment_stops_per_hour','latitude','longitude','gps_accuracy_m','after_completed_stop','total_packages','package_count_complete','phase_packages_added','packages_per_stop','packages_per_location','average_stop_interval_seconds','median_stop_interval_seconds','service_estimate_seconds','service_estimate_source','service_estimate_confidence','location_source','manual_original_latitude','manual_original_longitude','route_family_id','route_family_name','route_family_confidence','ghost_enabled','ghost_difficulty','ghost_route_id','phase_planned_stops_added','delivery_area_id','delivery_area_name','delivery_area_color','delivery_area_match','delivery_area_approximate','phase_primary_area_id','route_primary_area_id','route_area_count','stop_reason_code','stop_reason_label','reason_observed_stationary_seconds','reason_recorded_at','reason_source','reason_has_gps_gap','stop_packages','swept_stops','swept_packages'],rows=[header],append=row=>{if(row.length===header.length-2)row.push('','');if(row.length!==header.length)throw new Error(`CSV column mismatch: expected ${header.length}, received ${row.length}`);rows.push(row);};
    items.forEach(raw=>{
      const r=normalizeRouteData(raw),started=new Date(r.startedAt).toISOString(),ended=new Date(r.endedAt||r.startedAt).toISOString(),date=new Date(r.startedAt).toLocaleDateString(),phaseMap=new Map(r.phases.map(phase=>[phase.id,phase])),phaseAt=timestamp=>r.phases.slice().reverse().find(phase=>Number(timestamp)>=Number(phase.startedAt))||r.phases[0],prefix=phase=>[r.id,r.schemaVersion,r.revision,date,started,ended,phase?.id||'',phase?.type||'',phase?.label||''],packages=routePackageStats(r),intervals=stopIntervalStats(r),familyName=r.routeFamily?familyDisplayName(r.routeFamily):'',areaBreakdown=deliveryAreaBreakdown(r),areaByStop=new Map(areaBreakdown.assignments.map(item=>[String(item.stopId),item])),areaByPhase=new Map(areaBreakdown.phases.map(item=>[String(item.phaseId),item])),suffix=(phase,stop=null)=>{const dwell=stop?stopServiceEstimate(r,stop):null,assignment=stop?areaByStop.get(String(stop.id)):null,phaseArea=areaByPhase.get(String(phase?.id))?.primaryArea;return[packages.total??'',packages.total!=null?(packages.complete?'yes':'no'):'',optionalInteger(phase?.packagesAdded)??'',packages.perStop==null?'':packages.perStop.toFixed(2),packages.perLocation==null?'':packages.perLocation.toFixed(2),intervals.count?Math.round(intervals.averageMs/1000):'',intervals.count?Math.round(intervals.medianMs/1000):'',dwell?Math.round(dwell.ms/1000):'',dwell?.source||'',dwell?.confidence||'',stop?.locationSource||'',stop?.manualOriginalLat??'',stop?.manualOriginalLng??'',r.routeFamily?.id||'',familyName,r.routeFamily?Number(r.routeFamily.confidence||0).toFixed(3):'',r.ghostSettings?.enabled!==false?'yes':'no',normalizeGhostDifficulty(r.ghostSettings?.difficulty),r.ghostRun?.routeId||'',optionalInteger(phase?.plannedStopsAdded)??'',assignment?.areaId||'',assignment?.areaName||'',assignment?.color||'',assignment?.match||'',assignment?.approximate?'yes':assignment?'no':'',phaseArea?.id||'',areaBreakdown.primaryArea?.id||'',areaBreakdown.areas.length,stop?.delayReason?.code||'',window.RouteHeatDelays?.reasons[stop?.delayReason?.code]||'',stop?.delayReason?.observedStationaryMs==null?'':Math.round(stop.delayReason.observedStationaryMs/1000),stop?.delayReason?.recordedAt?new Date(stop.delayReason.recordedAt).toISOString():'',stop?.delayReason?.source||'',stop?.delayReason?stop.delayReason.hasGpsGap?'yes':'no':'',window.RouteHeatPackages?.count(stop?.packageCount)??''];};
      r.stops.forEach(s=>{const phase=phaseMap.get(s.phaseId)||phaseAt(s.timestamp);append([...prefix(phase),'stop',displayStopNumber(s),s.number,displayStopNumber(s),'',s.source||'manual',s.corrected?'yes':'no',stopLocations(s),new Date(s.timestamp).toISOString(),Math.round(s.segmentMs/1000),pace(s.segmentMs).toFixed(2),s.lat??'',s.lng??'',s.accuracy?Math.round(s.accuracy):'','',...suffix(phase,s)]);});
      r.totes.forEach(t=>{const phase=phaseMap.get(t.phaseId)||phaseAt(t.timestamp);append([...prefix(phase),'new_tote',t.number,'','',t.number,t.source||'manual','no','',new Date(t.timestamp).toISOString(),'','',t.lat??'',t.lng??'',t.accuracy?Math.round(t.accuracy):'',t.afterStop,...suffix(phase)]);});
      r.phases.forEach((phase,index)=>append([...prefix(phase),phase.type==='rescue'?'rescue_start':'route_start',index+1,'','','','','no','',new Date(phase.startedAt).toISOString(),'','',phase.lat??'',phase.lng??'',phase.accuracy?Math.round(phase.accuracy):'','',...suffix(phase)]));
      (r.sweeps||[]).forEach((handoff,index)=>{const row=Array(header.length).fill('');Object.entries({route_id:r.id,event_type:'sweep_received',event_number:index+1,event_time:new Date(handoff.timestamp).toISOString(),after_completed_stop:handoff.afterCompletedStop,swept_stops:handoff.stops,swept_packages:handoff.packages??''}).forEach(([key,value])=>row[header.indexOf(key)]=value);append(row);});
      r.track.forEach((rawPoint,index)=>{const raw=trackPoint(rawPoint),point=normalizedMapPoint(raw),timestamp=deletedAtMs(raw?.timestamp);if(!point||!timestamp)return;const phase=phaseAt(timestamp);append([...prefix(phase),'track_point',index+1,'','','','','','',new Date(timestamp).toISOString(),'','',point.lat,point.lng,'','',...suffix(phase)]);});
    });
    const csvCell=value=>{let text=String(value);if(typeof value==='string'&&/^[\t\r\n ]*[=+@-]/.test(text))text=`'${text}`;return`"${text.replaceAll('"','""')}"`;},csv=rows.map(row=>row.map(csvCell).join(',')).join('\r\n'),filename=`routeheat-${new Date().toISOString().slice(0,10)}.csv`;if(window.RouteHeatAndroid?.saveCsv){window.RouteHeatAndroid.saveCsv(csv,filename);toast('Choose where to save the CSV');return;}const blob=new Blob([csv],{type:'text/csv'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;a.click();URL.revokeObjectURL(a.href);toast('CSV export ready');
  }

  function backupChecksum(data){const text=JSON.stringify(data);let hash=2166136261;for(let index=0;index<text.length;index++){hash^=text.charCodeAt(index);hash=Math.imul(hash,16777619);}return`fnv1a-${(hash>>>0).toString(16).padStart(8,'0')}`;}
  // Optional v12 extension. Only portable Moment choices belong here, not
  // current presentations, queued sounds, device permissions or auth state.
  const backupMomentKey='routeheat.moments.v12';
  function portableMomentChoices(raw){
    if(!isPlainBackupRecord(raw))return null;
    const prefs={},variants={
      mode:['full','compact','history','off'],frequency:['mix','often','big'],
      motion:['full','reduced','off'],sound:['on','off']
    };
    for(const group of ['progress','packages','records','places','hourly','finish']){
      if(!isPlainBackupRecord(raw[group]))continue;
      const item={};
      for(const [name,allowed] of Object.entries(variants)){
        if(allowed.includes(raw[group][name]))item[name]=raw[group][name];
      }
      if(Object.keys(item).length)prefs[group]=item;
    }
    for(const key of ['stopMarks','packageMarks']){
      if(!Array.isArray(raw[key]))continue;
      prefs[key]=[...new Set(raw[key].filter(n=>Number.isSafeInteger(n)&&n>0&&n<=99999))].sort((a,b)=>a-b).slice(0,32);
    }
    return Object.keys(prefs).length?prefs:null;
  }
  async function currentBackupData(){
    try{await durableStorageInit;}catch{}
    return{routes:cloneRouteData(routes()),activeRoute:route?cloneRouteData(route):parseStoredJson(latestActiveRaw??durableActiveRaw??localStorage.getItem(ACTIVE_ROUTE_STORE),null),deletedRoutes:deletionLedger(),deletionQueue:storedArray(CLOUD_DELETIONS_STORE),restoreReceipts:storedArray(CLOUD_RESTORES_STORE),neighborhoodDeletionQueue:storedArray(NEIGHBORHOOD_DELETIONS_STORE),neighborhoodPendingQueue:storedArray(NEIGHBORHOOD_PENDING_STORE),familyNames:parseStoredJson(localStorage.getItem(FAMILY_NAMES_STORE),{}),deliveryAreas:deliveryAreaDefinitions(),pitStops:window.RouteHeatPitStops.normalizeState(parseStoredJson(localStorage.getItem(PIT_STOPS_STORE),null)),settings:{goals:parseStoredJson(localStorage.getItem('routeheat.goals'),null),ghostSetup:parseStoredJson(localStorage.getItem(GHOST_SETUP_STORE),null),autoMode:normalizeAutoMode(localStorage.getItem(AUTO_MODE_STORE)||autoMode),autoTraining:autoTrainingData(),driveMode,driveAppearance:readDriveAppearance(),layoutLibrary:window.RouteHeatLayoutLibrary.exportState(),moments12:portableMomentChoices(parseStoredJson(localStorage.getItem(backupMomentKey),null)),soundEnabled,vibrationEnabled,deliveryFeedbackEnabled,neighborhoodSnapshotEnabled,atmosphereEnabled}};
  }
  async function createBackupPayload(){const data=await currentBackupData(),exportedAt=Date.now();return{format:BACKUP_FORMAT,formatVersion:BACKUP_FORMAT_VERSION,appSchemaVersion:4,exportedAt,checksum:{algorithm:'fnv1a32',value:backupChecksum(data)},data};}
  async function exportRouteheatBackup(){
    try{const payload=await createBackupPayload(),json=JSON.stringify(payload,null,2),filename=`routeheat-backup-${new Date(payload.exportedAt).toISOString().slice(0,10)}.routeheat`;if(window.RouteHeatAndroid?.saveBackup){window.RouteHeatAndroid.saveBackup(json,filename);toast('Choose where to save the RouteHeat backup');return;}const blob=new Blob([json],{type:'application/json'}),link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),0);toast(`Protected backup ready · ${payload.data.routes.length} finished route${payload.data.routes.length===1?'':'s'}`);}catch{toast('Could not create a complete RouteHeat backup');}
  }
  const validImportActive=saved=>!!(saved&&typeof saved==='object'&&saved.id!=null&&Number.isFinite(Number(saved.startedAt))&&!saved.endedAt&&Array.isArray(saved.stops));
  const BACKUP_SECURITY_LIMITS=Object.freeze({depth:18,nodes:2000000,stringChars:16000000,string:4096,routes:20000,stops:5000,totes:2000,phases:128,track:250000,events:10000,families:1000,areas:DELIVERY_AREA_LIMIT,areaVertices:DELIVERY_AREA_VERTEX_LIMIT});
  const FORBIDDEN_BACKUP_KEYS=new Set(['__proto__','prototype','constructor']);
  const isPlainBackupRecord=value=>!!value&&typeof value==='object'&&!Array.isArray(value)&&(Object.getPrototypeOf(value)===Object.prototype||Object.getPrototypeOf(value)===null);
  function assertBackupTree(value,path='backup',state={nodes:0,stringChars:0},depth=0){
    if(depth>BACKUP_SECURITY_LIMITS.depth)throw new Error(`Backup ${path} is nested too deeply`);if(++state.nodes>BACKUP_SECURITY_LIMITS.nodes)throw new Error('Backup contains too many data fields');
    if(value==null||typeof value==='boolean')return state;if(typeof value==='number'){if(!Number.isFinite(value))throw new Error(`Backup ${path} number is invalid`);return state;}if(typeof value==='string'){if(value.length>BACKUP_SECURITY_LIMITS.string)throw new Error(`Backup ${path} text is too long`);state.stringChars+=value.length;if(state.stringChars>BACKUP_SECURITY_LIMITS.stringChars)throw new Error('Backup contains too much text');return state;}
    if(Array.isArray(value)){if(value.length>BACKUP_SECURITY_LIMITS.track)throw new Error(`Backup ${path} list is too large`);value.forEach((item,index)=>assertBackupTree(item,`${path}[${index}]`,state,depth+1));return state;}
    if(!isPlainBackupRecord(value))throw new Error(`Backup ${path} must be a plain data object`);Object.keys(value).forEach(key=>{if(FORBIDDEN_BACKUP_KEYS.has(key)||key.length>128||/[\u0000-\u001f\u007f]/.test(key))throw new Error(`Backup ${path} contains an unsafe field name`);assertBackupTree(value[key],`${path}.${key}`,state,depth+1);});return state;
  }
  function assertBackupIdentifier(value,path,{required=false}={}){if(value==null||value===''){if(required)throw new Error(`Backup ${path} is missing`);return;}if(typeof value!=='string'&&!(typeof value==='number'&&Number.isFinite(value)))throw new Error(`Backup ${path} identifier is invalid`);const text=String(value);if(!text.trim()||text.length>192||/[\u0000-\u001f\u007f]/.test(text))throw new Error(`Backup ${path} identifier is invalid`);}
  function assertBackupText(value,path,max=160){if(value==null)return;if(typeof value!=='string'||value.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value))throw new Error(`Backup ${path} text is invalid`);}
  function assertBackupObjectList(saved,key,path,max){if(saved[key]==null)return[];if(!Array.isArray(saved[key])||saved[key].length>max)throw new Error(`Backup ${path}.${key} list is invalid`);saved[key].forEach((item,index)=>{if(!isPlainBackupRecord(item))throw new Error(`Backup ${path}.${key}[${index}] entry is invalid`);});return saved[key];}
  function assertBackupRoute(saved,path,{finished=false}={}){
    if(!isPlainBackupRecord(saved))throw new Error(`Backup ${path} route is invalid`);assertBackupIdentifier(saved.id,`${path}.id`,{required:true});if(!Number.isFinite(Number(saved.startedAt)))throw new Error(`Backup ${path}.startedAt is invalid`);if(finished&&(!Number.isFinite(Number(saved.endedAt))||Number(saved.endedAt)<Number(saved.startedAt)))throw new Error(`Backup ${path}.endedAt is invalid`);
    if(!Array.isArray(saved.stops)||saved.stops.length>BACKUP_SECURITY_LIMITS.stops)throw new Error(`Backup ${path}.stops list is invalid`);const stopIds=new Set();saved.stops.forEach((stop,index)=>{if(!isPlainBackupRecord(stop))throw new Error(`Backup ${path}.stops[${index}] entry is invalid`);assertBackupIdentifier(stop.id,`${path}.stops[${index}].id`);assertBackupIdentifier(stop.phaseId,`${path}.stops[${index}].phaseId`);['source','locationSource','locationReason','manualOriginalSource'].forEach(key=>assertBackupText(stop[key],`${path}.stops[${index}].${key}`,48));if(stop.id!=null&&stop.id!==''){const id=String(stop.id);if(stopIds.has(id))throw new Error(`Backup ${path} has duplicate stop identifiers`);stopIds.add(id);}});
    const totes=assertBackupObjectList(saved,'totes',path,BACKUP_SECURITY_LIMITS.totes),toteIds=new Set();totes.forEach((tote,index)=>{assertBackupIdentifier(tote.id,`${path}.totes[${index}].id`);assertBackupIdentifier(tote.phaseId,`${path}.totes[${index}].phaseId`);assertBackupText(tote.source,`${path}.totes[${index}].source`,48);assertBackupText(tote.locationReason,`${path}.totes[${index}].locationReason`,48);if(tote.id!=null&&tote.id!==''){const id=String(tote.id);if(toteIds.has(id))throw new Error(`Backup ${path} has duplicate tote identifiers`);toteIds.add(id);}});
    const phases=assertBackupObjectList(saved,'phases',path,BACKUP_SECURITY_LIMITS.phases),phaseIds=new Set();phases.forEach((phase,index)=>{assertBackupIdentifier(phase.id,`${path}.phases[${index}].id`);assertBackupIdentifier(phase.firstStopId,`${path}.phases[${index}].firstStopId`);assertBackupText(phase.label,`${path}.phases[${index}].label`,96);assertBackupText(phase.type,`${path}.phases[${index}].type`,24);if(phase.id!=null&&phase.id!==''){const id=String(phase.id);if(phaseIds.has(id))throw new Error(`Backup ${path} has duplicate phase identifiers`);phaseIds.add(id);}});
    if(saved.track!=null&&(!Array.isArray(saved.track)||saved.track.length>BACKUP_SECURITY_LIMITS.track))throw new Error(`Backup ${path}.track list is invalid`);['pauses','corrections','forecastSnapshots'].forEach(key=>assertBackupObjectList(saved,key,path,BACKUP_SECURITY_LIMITS.events));
    (saved.corrections||[]).forEach((item,index)=>{assertBackupIdentifier(item.id,`${path}.corrections[${index}].id`);assertBackupIdentifier(item.stopId,`${path}.corrections[${index}].stopId`);assertBackupIdentifier(item.mergedRouteId,`${path}.corrections[${index}].mergedRouteId`);assertBackupText(item.type,`${path}.corrections[${index}].type`,64);});
    if(saved.contextTags!=null){if(!Array.isArray(saved.contextTags)||saved.contextTags.length>32)throw new Error(`Backup ${path}.contextTags list is invalid`);saved.contextTags.forEach((item,index)=>assertBackupText(item,`${path}.contextTags[${index}]`,32));}
    if(saved.milestones!=null){if(!Array.isArray(saved.milestones)||saved.milestones.length>2000)throw new Error(`Backup ${path}.milestones list is invalid`);saved.milestones.forEach((item,index)=>assertBackupText(item,`${path}.milestones[${index}]`,192));}
    if(saved.routeFamily!=null){if(!isPlainBackupRecord(saved.routeFamily))throw new Error(`Backup ${path}.routeFamily is invalid`);assertBackupIdentifier(saved.routeFamily.id,`${path}.routeFamily.id`);assertBackupText(saved.routeFamily.name,`${path}.routeFamily.name`,96);assertBackupText(saved.routeFamily.method,`${path}.routeFamily.method`,48);}if(saved.familyHint!=null){if(!isPlainBackupRecord(saved.familyHint))throw new Error(`Backup ${path}.familyHint is invalid`);assertBackupIdentifier(saved.familyHint.id,`${path}.familyHint.id`);assertBackupText(saved.familyHint.name,`${path}.familyHint.name`,96);}
    if(saved.ghostRun!=null){if(!isPlainBackupRecord(saved.ghostRun))throw new Error(`Backup ${path}.ghostRun is invalid`);assertBackupIdentifier(saved.ghostRun.routeId,`${path}.ghostRun.routeId`);assertBackupIdentifier(saved.ghostRun.familyId,`${path}.ghostRun.familyId`);assertBackupText(saved.ghostRun.familyName,`${path}.ghostRun.familyName`,96);assertBackupText(saved.ghostRun.difficultyLabel,`${path}.ghostRun.difficultyLabel`,48);assertBackupText(saved.ghostRun.selectionReason,`${path}.ghostRun.selectionReason`,240);}
    if(saved.autoSuggestions!=null){const suggestions=assertBackupObjectList(saved,'autoSuggestions',path,100);suggestions.forEach((item,index)=>{assertBackupIdentifier(item.id,`${path}.autoSuggestions[${index}].id`);assertBackupText(item.status,`${path}.autoSuggestions[${index}].status`,32);});}
  }
  function assertBackupRecoveryList(list,path){list.forEach((entry,index)=>{if(!isPlainBackupRecord(entry))throw new Error(`Backup ${path}[${index}] entry is invalid`);assertBackupIdentifier(entry.routeId??entry.route_id,`${path}[${index}].routeId`);if(entry.signature!=null){if(!isPlainBackupRecord(entry.signature))throw new Error(`Backup ${path}[${index}].signature is invalid`);assertBackupIdentifier(entry.signature.id,`${path}[${index}].signature.id`);}const saved=recoveryEntryRoute(entry);if(saved)assertBackupRoute(saved,`${path}[${index}].routeData`,{finished:true});});}
  function assertNeighborhoodRouteQueue(list,path){if(!Array.isArray(list)||list.length>500)throw new Error(`Backup ${path} is invalid`);list.forEach((entry,index)=>{if(!isPlainBackupRecord(entry))throw new Error(`Backup ${path}[${index}] entry is invalid`);assertBackupIdentifier(entry.routeId,`${path}[${index}].routeId`,{required:true});if(!Number.isFinite(Date.parse(entry.queuedAt)))throw new Error(`Backup ${path}[${index}].queuedAt is invalid`);});}
  function assertBackupDeliveryAreas(list){
    if(!Array.isArray(list)||list.length>BACKUP_SECURITY_LIMITS.areas)throw new Error('Backup Delivery Areas section is invalid');const ids=new Set();list.forEach((raw,index)=>{const path=`deliveryAreas[${index}]`;if(!isPlainBackupRecord(raw))throw new Error(`Backup ${path} entry is invalid`);assertBackupIdentifier(raw.id,`${path}.id`,{required:true});assertBackupText(raw.name,`${path}.name`,40);assertBackupText(raw.color,`${path}.color`,7);if(!/^#[0-9a-fA-F]{6}$/.test(String(raw.color||'')))throw new Error(`Backup ${path}.color is invalid`);if(Number(raw.version)!==1||!Number.isFinite(Number(raw.priority))||!Number.isFinite(Number(raw.createdAt))||!Number.isFinite(Number(raw.updatedAt))||!Number.isFinite(Number(raw.revision)))throw new Error(`Backup ${path} metadata is invalid`);if(!Array.isArray(raw.polygon)||raw.polygon.length<3||raw.polygon.length>BACKUP_SECURITY_LIMITS.areaVertices)throw new Error(`Backup ${path}.polygon is invalid`);raw.polygon.forEach((point,pointIndex)=>{if(!isPlainBackupRecord(point)||!normalizedMapPoint(point))throw new Error(`Backup ${path}.polygon[${pointIndex}] is invalid`);});if(!normalizeDeliveryAreaDefinition(raw))throw new Error(`Backup ${path} outline is invalid or crosses itself`);const id=String(raw.id);if(ids.has(id))throw new Error('Backup Delivery Areas contain duplicate identifiers');ids.add(id);});
  }
  function normalizeBackupRecoveryEntry(raw){const entry=cloneRouteData(raw),routeData=recoveryEntryRoute(entry);if(entry.routeId!=null)entry.routeId=normalizeIdentifier(entry.routeId);if(entry.route_id!=null)entry.route_id=normalizeIdentifier(entry.route_id);if(entry.signature&&typeof entry.signature==='object')entry.signature={...entry.signature,id:normalizeIdentifier(entry.signature.id)};if(!routeData)return entry;const normalized=normalizeRouteData(routeData);if(entry.routeData)entry.routeData=normalized;else if(entry.route_data)entry.route_data=normalized;else if(entry.route)entry.route=normalized;else if(entry.data)entry.data=normalized;else return normalized;return entry;}
  function normalizeValidatedBackupData(data){const names={},seenNames=new Set();Object.entries(data.familyNames||{}).forEach(([rawId,rawName])=>{const id=normalizeIdentifier(rawId),name=normalizeBoundedText(rawName,'',64);if(!id||!name)return;if(seenNames.has(id))throw new Error('Backup route-pattern aliases contain duplicate identifiers');seenNames.add(id);names[id]=name;});const settings=cloneRouteData(data.settings||{});if(settings.ghostSetup&&typeof settings.ghostSetup==='object'){settings.ghostSetup.enabled=settings.ghostSetup.enabled!==false;settings.ghostSetup.difficulty=normalizeGhostDifficulty(settings.ghostSetup.difficulty);}if(Object.prototype.hasOwnProperty.call(settings,'driveAppearance'))settings.driveAppearance=readDriveAppearance(settings.driveAppearance);settings.autoMode=normalizeAutoMode(settings.autoMode);settings.driveMode=['standard','pro'].includes(settings.driveMode)?settings.driveMode:'pro';settings.deliveryFeedbackEnabled=settings.deliveryFeedbackEnabled!==false;settings.neighborhoodSnapshotEnabled=settings.neighborhoodSnapshotEnabled===true;settings.atmosphereEnabled=settings.atmosphereEnabled!==false;const normalizeQueue=list=>(list||[]).map(entry=>({routeId:normalizeIdentifier(entry.routeId),queuedAt:new Date(entry.queuedAt).toISOString()}));return{...cloneRouteData(data),routes:data.routes.map(saved=>normalizeRouteData(cloneRouteData(saved))),activeRoute:data.activeRoute?normalizeRouteData(cloneRouteData(data.activeRoute)):null,deletedRoutes:data.deletedRoutes.map(normalizeBackupRecoveryEntry),deletionQueue:data.deletionQueue.map(normalizeBackupRecoveryEntry),restoreReceipts:data.restoreReceipts.map(normalizeBackupRecoveryEntry),neighborhoodDeletionQueue:normalizeQueue(data.neighborhoodDeletionQueue),neighborhoodPendingQueue:normalizeQueue(data.neighborhoodPendingQueue),familyNames:names,deliveryAreas:(data.deliveryAreas||[]).map(raw=>normalizeDeliveryAreaDefinition(raw,{strict:true})),pitStops:window.RouteHeatPitStops.normalizeState(data.pitStops),settings};}
  function assertBackupPitStops(value){
    if(value==null)return;const api=window.RouteHeatPitStops;
    if(!api||!isPlainBackupRecord(value)||Number(value.version)!==1||!Array.isArray(value.places)||value.places.length>api.MAX_PLACES||!Array.isArray(value.deleted)||value.deleted.length>api.MAX_DELETIONS)throw new Error('Backup Pit Stops section is invalid');
    const ids=new Set();for(const place of value.places){if(!api.normalizePlace(place)||ids.has(place.id))throw new Error('Backup contains an invalid or duplicate bathroom');ids.add(place.id);}
    for(const entry of value.deleted)if(!isPlainBackupRecord(entry)||typeof entry.id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(entry.id)||typeof entry.deletedAt!=='number'||!Number.isFinite(entry.deletedAt)||entry.deletedAt<=0)throw new Error('Backup bathroom deletion record is invalid');
  }
  function validateBackupPayload(payload){
    if(!isPlainBackupRecord(payload)||payload.format!==BACKUP_FORMAT||Number(payload.formatVersion)!==BACKUP_FORMAT_VERSION)throw new Error('This is not a supported RouteHeat backup');const data=payload.data;if(!isPlainBackupRecord(data))throw new Error('Backup data is missing');if(payload.checksum?.algorithm!=='fnv1a32'||payload.checksum?.value!==backupChecksum(data))throw new Error('Backup integrity check failed');assertBackupTree(data);
    const arrays=['routes','deletedRoutes','deletionQueue','restoreReceipts'];arrays.forEach(key=>{if(!Array.isArray(data[key]))throw new Error(`Backup ${key} section is invalid`);});if(data.routes.length>BACKUP_SECURITY_LIMITS.routes)throw new Error('Backup contains too many routes');data.routes.forEach((saved,index)=>assertBackupRoute(saved,`routes[${index}]`,{finished:true}));if(data.activeRoute!=null){assertBackupRoute(data.activeRoute,'activeRoute');if(!validImportActive(data.activeRoute))throw new Error('Backup contains an invalid active route');}assertBackupRecoveryList(data.deletedRoutes,'deletedRoutes');assertBackupRecoveryList(data.deletionQueue,'deletionQueue');assertBackupRecoveryList(data.restoreReceipts,'restoreReceipts');assertNeighborhoodRouteQueue(data.neighborhoodDeletionQueue||[],'neighborhoodDeletionQueue');assertNeighborhoodRouteQueue(data.neighborhoodPendingQueue||[],'neighborhoodPendingQueue');assertBackupDeliveryAreas(data.deliveryAreas||[]);assertBackupPitStops(data.pitStops);
    if(data.familyNames!=null&&!isPlainBackupRecord(data.familyNames))throw new Error('Backup route-pattern aliases are invalid');const names=Object.entries(data.familyNames||{});if(names.length>BACKUP_SECURITY_LIMITS.families)throw new Error('Backup contains too many route-pattern aliases');names.forEach(([id,name])=>{assertBackupIdentifier(id,'Route-pattern alias id',{required:true});assertBackupText(name,`Route-pattern alias ${id}`,64);});if(data.settings!=null&&!isPlainBackupRecord(data.settings))throw new Error('Backup settings are invalid');return normalizeValidatedBackupData(data);
  }
  function mergeImportedRoutes(existing,incoming){
    const merged=existing.map(saved=>normalizeRouteData(cloneRouteData(saved))).filter(isFinishedRecoveryRoute);let added=0,updated=0,unchanged=0;
    incoming.forEach(raw=>{const saved=normalizeRouteData(cloneRouteData(raw)),signature=localDeletionSignature(saved),index=merged.findIndex(item=>recoveryLogicalMatch(localDeletionSignature(item),signature));if(index<0){merged.push(saved);added++;}else if(preferRecoveryRoute(saved,merged[index])){merged[index]=saved;updated++;}else unchanged++;});assignRouteFamilies(merged);merged.sort((first,second)=>Number(second.startedAt)-Number(first.startedAt)||String(first.id).localeCompare(String(second.id)));return{routes:merged,added,updated,unchanged};
  }
  function mergeRecoveryEntries(existing,incoming,timeOf){
    const merged=existing.map(cloneRouteData);incoming.forEach(raw=>{const item=cloneRouteData(raw),signature=recoveryEntrySignature(item),index=merged.findIndex(entry=>recoveryLogicalMatch(recoveryEntrySignature(entry),signature));if(index<0){merged.push(item);return;}const current=merged[index],nextTime=timeOf(item),currentTime=timeOf(current),nextRoute=recoveryEntryRoute(item),currentRoute=recoveryEntryRoute(current);if(nextTime>currentTime||(nextTime===currentTime&&nextRoute&&preferRecoveryRoute(nextRoute,currentRoute)))merged[index]=item;});return merged.slice(-1000);
  }
  function mergeNeighborhoodDeletionEntries(existing,incoming){const merged=new Map();[...(existing||[]),...(incoming||[])].forEach(raw=>{const routeId=normalizeIdentifier(raw?.routeId),queuedAt=Date.parse(raw?.queuedAt);if(!routeId||!Number.isFinite(queuedAt))return;const current=merged.get(routeId);if(!current||queuedAt>Date.parse(current.queuedAt))merged.set(routeId,{routeId,queuedAt:new Date(queuedAt).toISOString()});});return[...merged.values()].sort((first,second)=>Date.parse(first.queuedAt)-Date.parse(second.queuedAt)).slice(-500);}
  function mergeImportedDeliveryAreas(existing,incoming){const merged=new Map();(existing||[]).map(raw=>normalizeDeliveryAreaDefinition(raw)).filter(Boolean).forEach(area=>merged.set(area.id,area));let added=0,updated=0,unchanged=0;(incoming||[]).map(raw=>normalizeDeliveryAreaDefinition(raw)).filter(Boolean).forEach(area=>{const current=merged.get(area.id);if(!current){merged.set(area.id,area);added++;return;}if(area.updatedAt>current.updatedAt||(area.updatedAt===current.updatedAt&&area.revision>current.revision)){merged.set(area.id,area);updated++;}else unchanged++;});if(merged.size>DELIVERY_AREA_LIMIT)throw new Error(`Import would exceed the ${DELIVERY_AREA_LIMIT} Delivery Area safety limit`);return{areas:[...merged.values()].sort(deliveryAreaSort),added,updated,unchanged};}
  let historyMutationInProgress = false;
  function historyMutationSnapshot() {
    return Object.fromEntries(DURABLE_STORAGE_KEYS.map(key => [key, localStorage.getItem(key)]));
  }
  function historyMutationFingerprint() {
    const values = historyMutationSnapshot();
    // Recording can continue while finished history is imported or merged.
    // Its separate active checkpoint is never replaced by these operations.
    if (route) delete values[ACTIVE_ROUTE_STORE];
    return JSON.stringify({values, history: durableHistoryRaw, appearance:durableDriveAppearanceRaw});
  }
  async function applyHistoryMutation(buildPlan, reason) {
    if (historyMutationInProgress) throw new Error('A history update is already being saved. Please wait.');
    historyMutationInProgress = true;
    try {
      try { await flushDurableCommit(`${reason}-before`); } catch {}
      for (let attempt = 0; attempt < 3; attempt++) {
        const plan = buildPlan();
        if (!plan) return null;
        // Reading routes can normalize families or hydrate restores and queue a
        // checkpoint. Consume that work after the plan, with this plan winning.
        clearTimeout(durableCommitTimer);durableCommitTimer=null;
        const pending = takeDurablePending(reason, plan.overrides);
        const mirrorBefore = historyMutationSnapshot(), historyBefore = durableHistoryRaw;
        const activeBefore = latestActiveRaw, durableActiveBefore = durableActiveRaw, appearanceBefore = durableDriveAppearanceRaw;
        const beforeFingerprint = historyMutationFingerprint();
        const overrides = {...mirrorBefore, ...pending.nextOverrides, ...plan.overrides};
        if (route) overrides[ACTIVE_ROUTE_STORE] = latestActiveRaw ?? mirrorBefore[ACTIVE_ROUTE_STORE];
        const rollbackFull = {...mirrorBefore, ...protectedDurableOverrides()};
        const logicalClock = Math.max(Date.now(), durableLogicalClock(overrides));
        let durableSaved = false, durabilityError = null;
        if (durableStorage?.backend === 'indexedDB') {
          try {
            const result = await durableStorage.commit(overrides, {reason, logicalClock, activeCheckpoint:pending.checkpoint});
            durableSaved = result?.committed === true;
          } catch (error) { durabilityError = error; }
        }
        if (beforeFingerprint !== historyMutationFingerprint()) {
          // A different window or completed background report changed history
          // during the journal transaction. Preserve it and rebuild the merge.
          if (durableSaved) await flushDurableCommit(`${reason}-superseded`, {...historyMutationSnapshot(), ...protectedDurableOverrides()});
          continue;
        }
        const changed = [];
        let historyMirror = null;
        try {
          // Sound and haptics are device-local keys, not journal fields.
          // Check again after awaiting the journal so a local choice wins.
          if(reason==='backup-import')for(const key of plan.importedOptOuts){
            if(localStorage.getItem(key)!==null)continue;
            localStorage.setItem(key,'false');
            changed.push(key); // Newly inserted; roll back on any mirror failure.
          }
          for (const key of DURABLE_STORAGE_KEYS) {
            if (key === ACTIVE_ROUTE_STORE && route) continue;
            if (overrides[key] === mirrorBefore[key]) continue;
            changed.push(key);
            if (key === STORE && overrides[key] != null) {
              if (durableSaved) {
                historyMirror = writeLocalRouteHistory(JSON.parse(overrides[key]),overrides[key],true);
                if (!historyMirror.saved) {
                  // The full history is already committed. Drop the obsolete
                  // mirror so reload cannot merge removed routes back into it.
                  // The verified journal and durableHistoryRaw remain complete.
                  localStorage.removeItem(STORE);
                }
              } else {
                // Without a verified full journal, never trim a GPS trail merely
                // to make an import or merge appear successful.
                localStorage.setItem(key, overrides[key]);
                historyMirror = {saved:true, raw:overrides[key]};
              }
            } else if (key === DRIVE_APPEARANCE_STORE && durableSaved) {
              // A tiny preference may stay in the verified journal if the mirror is full.
              try { if (overrides[key] == null) localStorage.removeItem(key); else localStorage.setItem(key, overrides[key]); durableDriveAppearanceRaw=null; }
              catch { durableDriveAppearanceRaw=overrides[key]; }
            } else if (overrides[key] == null) localStorage.removeItem(key);
            else localStorage.setItem(key, overrides[key]);
          }
          if (Object.prototype.hasOwnProperty.call(plan.overrides, STORE)) {
            const raw = overrides[STORE];
            durableHistoryRaw = raw !== localStorage.getItem(STORE) ? raw : null;
          }
          if (!route && Object.prototype.hasOwnProperty.call(plan.overrides, ACTIVE_ROUTE_STORE)) {
            latestActiveRaw = overrides[ACTIVE_ROUTE_STORE] ?? null;
            durableActiveRaw = latestActiveRaw;
          }
          // A timer deferred while journaling may still carry an unchanged
          // pre-mutation read. Advance only those stale values; keep genuinely
          // different pending writes available for their normal save path.
          Object.keys(durablePendingOverrides).forEach(key => {
            if (key === ACTIVE_ROUTE_STORE && route) return;
            if (durablePendingOverrides[key] === mirrorBefore[key] || durablePendingOverrides[key] === rollbackFull[key]) durablePendingOverrides[key] = overrides[key];
          });
          if (!durableSaved) queueDurableCommit(`${reason}-local-applied`, overrides, true);
          setDurableStorageStatus({state:durabilityError?'degraded':'saved', backend:durableStorage?.backend||'localStorage', message:durableSaved?'History update protected in the device journal':'History update saved on this device'});
          return plan;
        } catch (error) {
          // Release new values before restoring the old values under quota.
          changed.forEach(key => { try { localStorage.removeItem(key); } catch {} });
          changed.forEach(key => { try { if (mirrorBefore[key] != null) localStorage.setItem(key, mirrorBefore[key]); } catch {} });
          durableHistoryRaw = historyBefore;durableDriveAppearanceRaw=appearanceBefore;
          if (!route) { latestActiveRaw = activeBefore; durableActiveRaw = durableActiveBefore; }
          if (durableSaved) {
            if (route) rollbackFull[ACTIVE_ROUTE_STORE] = latestActiveRaw ?? localStorage.getItem(ACTIVE_ROUTE_STORE);
            try { await durableStorage.commit(rollbackFull, {reason:`${reason}-rollback`, logicalClock:logicalClock+1}); }
            catch { setDurableStorageStatus({state:'error',message:'History update needs storage attention. Keep RouteHeat open and export a backup.'}); }
          }
          throw error;
        }
      }
      throw new Error('History changed while saving. Please retry with the newest routes.');
    } finally {
      historyMutationInProgress = false;
      window.dispatchEvent(new CustomEvent('routeheat:history-mutation-ended'));
    }
  }
  async function replaceCloudRouteHistory(items, {expectedFingerprint} = {}) {
    await durableStorageInit;
    const expected = expectedFingerprint ?? JSON.stringify(routes());
    const changedError = () => Object.assign(new Error('Route history changed while syncing. Restarting with the newest copy.'), {code:'ROUTEHEAT_HISTORY_CHANGED'});
    if (historyMutationInProgress) throw changedError();
    const normalized = cloneRouteData(Array.isArray(items) ? items : []).map(normalizeRouteData).filter(Boolean);
    assignRouteFamilies(normalized);
    const raw = JSON.stringify(normalized);
    await applyHistoryMutation(() => {
      // Recheck after the pending checkpoint and on every retry. A fixed cloud
      // merge must never replace a correction made during the journal await.
      if (JSON.stringify(routes()) !== expected) throw changedError();
      return {overrides:{[STORE]:raw}};
    }, 'cloud-history');
    return true;
  }
  function mergedRouteDeletionOverrides(saved) {
    const signature = localDeletionSignature(saved);
    const matches = item => recoveryLogicalMatch(recoveryEntrySignature(item), signature);
    const receipts = storedArray(CLOUD_RESTORES_STORE);
    const deletedMs = Math.max(Date.now(), Number(saved.restoredAt)||0, ...receipts.filter(matches).map(item => recoveryRestoreTime(item)+1));
    const deletedAt = new Date(deletedMs).toISOString(), deletedRoute = {...saved, deletionIntentAt:deletedMs};
    const record = {routeId:String(saved.id), deletedAt, deletionIntentAt:deletedMs, signature, routeData:deletedRoute};
    return {
      [DELETED_ROUTES_STORE]:JSON.stringify([...deletionLedger().filter(item=>!matches(item)), record].slice(-500)),
      [CLOUD_DELETIONS_STORE]:JSON.stringify([...storedArray(CLOUD_DELETIONS_STORE).filter(item=>!matches(item)), record]),
      [CLOUD_RESTORES_STORE]:JSON.stringify(receipts.filter(item=>!matches(item)||recoveryRestoreTime(item)>deletedMs))
    };
  }

  function buildBackupImportPlan(data){
    const pitMerge=window.RouteHeatPitStops.mergeWithReport(parseStoredJson(localStorage.getItem(PIT_STOPS_STORE),null),data.pitStops);if(pitMerge.skipped)throw new Error(`Import would exceed the ${window.RouteHeatPitStops.MAX_PLACES} saved bathroom limit. Existing places are unchanged.`);
    const routeMerge=mergeImportedRoutes(routes(),data.routes),areaMerge=mergeImportedDeliveryAreas(deliveryAreaDefinitions(),data.deliveryAreas||[]),ledger=mergeRecoveryEntries(deletionLedger(),data.deletedRoutes,recoveryDeletionTime),deletions=mergeRecoveryEntries(storedArray(CLOUD_DELETIONS_STORE),data.deletionQueue,item=>Math.max(recoveryDeletionTime(item),recoveryDeletionIntentTime(item))),restores=mergeRecoveryEntries(storedArray(CLOUD_RESTORES_STORE),data.restoreReceipts,recoveryRestoreTime),snapshotDeletions=mergeNeighborhoodDeletionEntries(storedArray(NEIGHBORHOOD_DELETIONS_STORE),data.neighborhoodDeletionQueue||[]),snapshotPending=mergeNeighborhoodDeletionEntries(storedArray(NEIGHBORHOOD_PENDING_STORE),data.neighborhoodPendingQueue||[]),existingActive=route?cloneRouteData(route):parseStoredJson(latestActiveRaw??durableActiveRaw??localStorage.getItem(ACTIVE_ROUTE_STORE),null),importedActive=data.activeRoute?normalizeRouteData(cloneRouteData(data.activeRoute)):null;let active=existingActive,activeImported=false,activeConflict=false;
    if(importedActive&&!route){if(!validImportActive(existingActive)){active=importedActive;activeImported=true;}else if(recoveryLogicalMatch(localDeletionSignature(existingActive),localDeletionSignature(importedActive))){const importedTime=Math.max(Number(importedActive.draftSavedAt)||0,Number(importedActive.updatedAt)||0),existingTime=Math.max(Number(existingActive.draftSavedAt)||0,Number(existingActive.updatedAt)||0);if(importedTime>existingTime){active=importedActive;activeImported=true;}}else activeConflict=true;}
    const importedSettings=data.settings&&typeof data.settings==='object'?data.settings:{},existingNames=parseStoredJson(localStorage.getItem(FAMILY_NAMES_STORE),{}),familyNames={...(data.familyNames||{}),...(existingNames||{})},settingRaw=(key,value)=>localStorage.getItem(key)??(value==null?null:typeof value==='string'?value:JSON.stringify(value));
    const layoutMerge=window.RouteHeatLayoutLibrary.planImport(importedSettings.layoutLibrary);
    const overrides={...historyMutationSnapshot(),[STORE]:JSON.stringify(routeMerge.routes),[ACTIVE_ROUTE_STORE]:active?JSON.stringify(active):null,[DELETED_ROUTES_STORE]:JSON.stringify(ledger),[CLOUD_DELETIONS_STORE]:JSON.stringify(deletions),[CLOUD_RESTORES_STORE]:JSON.stringify(restores),[NEIGHBORHOOD_DELETIONS_STORE]:JSON.stringify(snapshotDeletions),[NEIGHBORHOOD_PENDING_STORE]:JSON.stringify(snapshotPending),[FAMILY_NAMES_STORE]:JSON.stringify(familyNames),[DELIVERY_AREAS_STORE]:JSON.stringify(areaMerge.areas),[PIT_STOPS_STORE]:JSON.stringify(pitMerge.state),['routeheat.goals']:settingRaw('routeheat.goals',importedSettings.goals),[GHOST_SETUP_STORE]:settingRaw(GHOST_SETUP_STORE,importedSettings.ghostSetup),[AUTO_MODE_STORE]:settingRaw(AUTO_MODE_STORE,normalizeAutoMode(importedSettings.autoMode)),[AUTO_TRAINING_STORE]:settingRaw(AUTO_TRAINING_STORE,importedSettings.autoTraining),[DRIVE_MODE_STORE]:settingRaw(DRIVE_MODE_STORE,['standard','pro'].includes(importedSettings.driveMode)?importedSettings.driveMode:'pro'),[DRIVE_APPEARANCE_STORE]:driveAppearanceImportRaw(importedSettings),[window.RouteHeatLayoutLibrary.key]:layoutMerge.raw,[DELIVERY_FEEDBACK_STORE]:settingRaw(DELIVERY_FEEDBACK_STORE,String(importedSettings.deliveryFeedbackEnabled!==false)),[NEIGHBORHOOD_SNAPSHOT_STORE]:settingRaw(NEIGHBORHOOD_SNAPSHOT_STORE,String(importedSettings.neighborhoodSnapshotEnabled===true)),[ATMOSPHERE_ENABLED_STORE]:settingRaw(ATMOSPHERE_ENABLED_STORE,String(importedSettings.atmosphereEnabled!==false))};
    if(route){overrides[AUTO_MODE_STORE]=localStorage.getItem(AUTO_MODE_STORE);overrides[AUTO_TRAINING_STORE]=localStorage.getItem(AUTO_TRAINING_STORE);}
    overrides[backupMomentKey]=settingRaw(backupMomentKey,portableMomentChoices(importedSettings.moments12));
    const importedOptOuts=[];
    if(importedSettings.soundEnabled===false)importedOptOuts.push('routeheat.sound');
    if(importedSettings.vibrationEnabled===false)importedOptOuts.push('routeheat.vibration');
    return{overrides,importedOptOuts,layoutMerge,routeMerge,areaMerge,pitMerge,activeImported,activeConflict,recoveryCopies:ledger.length+deletions.length+restores.length};
  }
  function closeBackupImport(restoreFocus=true){const modal=$('#backupImportModal'),focus=backupImportReturnFocus;modal?.classList.remove('open');modal?.setAttribute('aria-hidden','true');pendingBackupImport=null;backupImportReturnFocus=null;if(!document.querySelector('.modal.open'))document.body.classList.remove('modal-scroll-locked');if(restoreFocus&&focus?.isConnected&&focus.getClientRects().length)setTimeout(()=>focus.focus(),0);}
  async function previewBackupImport(file){
    if(!file)return;if(file.size>50*1024*1024){toast('Backup is larger than the 50 MB safety limit');return;}try{const payload=JSON.parse(await file.text()),data=validateBackupPayload(payload),plan=buildBackupImportPlan(data);pendingBackupImport={payload,plan};backupImportReturnFocus=document.activeElement;const stats=$('#backupImportStats'),conflicts=$('#backupImportConflicts');if(stats)stats.innerHTML=`<div><span>NEW ROUTES</span><b>${plan.routeMerge.added}</b></div><div><span>NEWER COPIES</span><b>${plan.routeMerge.updated}</b></div><div><span>DELIVERY AREAS</span><b>${plan.areaMerge.added+plan.areaMerge.updated}</b></div><div><span>RECOVERY RECORDS</span><b>${plan.recoveryCopies}</b></div><div><span>PIT STOP UPDATES</span><b>${plan.pitMerge.added+plan.pitMerge.updated+plan.pitMerge.removed}</b></div>`;if(stats&&plan.layoutMerge.skipped){const note=document.createElement('p'),n=plan.layoutMerge.skipped;note.textContent=n+' saved layout'+(n===1?'':'s')+' will be skipped (10-layout limit). Existing layouts stay on this device. Route recovery is unaffected; all layouts remain in your backup file.';stats.append(note);}if(conflicts){conflicts.hidden=!plan.activeConflict;conflicts.innerHTML=plan.activeConflict?'<b>Active route kept safe</b><p>This device already has a different unfinished route. The imported unfinished route will be skipped; finished history can still be imported.</p>':plan.activeImported?'<b>Unfinished route available</b><p>The imported active draft will appear in Route Recovery after import.</p>':'<b>No active-route conflict</b><p>Your current unfinished route, if any, will not be replaced.</p>';}const modal=$('#backupImportModal');modal?.classList.add('open');modal?.setAttribute('aria-hidden','false');document.body.classList.add('modal-scroll-locked');setTimeout(()=>$('#cancelBackupImport')?.focus(),0);}catch(error){toast(error?.message||'Could not read this RouteHeat backup');}
  }
  async function confirmBackupImport(){
    const pending=pendingBackupImport;if(!pending||historyMutationInProgress)return;
    const button=$('#confirmBackupImport');if(button)button.disabled=true;
    try { const plan=await applyHistoryMutation(()=>buildBackupImportPlan(validateBackupPayload(pending.payload)),'backup-import');if(!plan)return;pending.plan=plan; }
    catch(error){toast(error?.message||'Import could not finish. Existing routes were kept.');return;}
    finally{if(button)button.disabled=false;}
    driveAppearance=readDriveAppearance();
    soundEnabled=localStorage.getItem('routeheat.sound')!=='false';
    vibrationEnabled=localStorage.getItem('routeheat.vibration')!=='false';
    if(!soundEnabled)cancelStopSpeech();
    fieldAudio?.refresh();
    deliveryFeedbackEnabled=localStorage.getItem(DELIVERY_FEEDBACK_STORE)!=='false';
    runMoment('hydrate');
    if(!route){autoMode=normalizeAutoMode(localStorage.getItem(AUTO_MODE_STORE));autoEnabled=autoMode!=='off';}driveMode=['standard','pro'].includes(localStorage.getItem(DRIVE_MODE_STORE))?localStorage.getItem(DRIVE_MODE_STORE):'pro';neighborhoodSnapshotEnabled=localStorage.getItem(NEIGHBORHOOD_SNAPSHOT_STORE)==='true';atmosphereEnabled=localStorage.getItem(ATMOSPHERE_ENABLED_STORE)!=='false';familyNamesCache={raw:null,value:{}};invalidateDeliveryAreaCaches();intelligenceHistoryCache={store:null,deleted:null,deletions:null,restores:null,reopened:null,value:null};const result=pending.plan.routeMerge,areaResult=pending.plan.areaMerge;closeBackupImport(false);syncSettingsUi();renderAutoTrainingStatus();renderDeliveryAreasManager();renderHistory();updateRecentlyDeletedSummary();if($('#heatView').classList.contains('active'))renderHeatMap();if(!route&&pending.plan.activeImported)setTimeout(offerRouteRecovery,250);window.dispatchEvent(new CustomEvent('routeheat:route-saved',{detail:{source:'backup-import'}}));window.dispatchEvent(new CustomEvent('routeheat:delivery-areas-changed',{detail:{areas:deliveryAreaDefinitions(),reason:'backup-import'}}));window.dispatchEvent(new CustomEvent('routeheat:backup-imported',{detail:{added:result.added,updated:result.updated,areasAdded:areaResult.added,areasUpdated:areaResult.updated}}));if(atmosphereEnabled)setTimeout(()=>resumeAutomaticAtmosphereQueue(),650);toast(`Backup imported · ${result.added} new route${result.added===1?'':'s'} · ${areaResult.added+areaResult.updated} Area update${areaResult.added+areaResult.updated===1?'':'s'}`);
  }

  function showUpdateReady(worker){pendingUpdateWorker=worker||serviceWorkerRegistration?.waiting||null;const banner=$('#updateReadyBanner');if(banner)banner.hidden=false;const parked=$('#applySettingsUpdate');if(parked)parked.hidden=false;}
  function dismissRouteHeatUpdate(){const banner=$('#updateReadyBanner');if(banner)banner.hidden=true;}
  function updateSafeBetweenRoutes(){
    try {
      return durableStorageReady&&!route&&!routeFinishing&&!pendingRecoveryRoute&&!latestActiveRaw&&!durableActiveRaw
        &&!localStorage.getItem(ACTIVE_ROUTE_STORE)&&!foreignWriterActive(readRouteWriter());
    } catch {return false;}
  }
  window.RouteHeatReleaseActions=Object.freeze({safe:updateSafeBetweenRoutes,ready:showUpdateReady});
  $('#applySettingsUpdate')?.addEventListener('click',()=>{if(!updateReloadPending)void applyRouteHeatUpdate();});
  async function applyRouteHeatUpdate(){
    const worker=pendingUpdateWorker||serviceWorkerRegistration?.waiting;
    if(!worker){toast('No downloaded update is waiting in this window');dismissRouteHeatUpdate();return;}
    await durableStorageInit;
    if(!updateSafeBetweenRoutes()){toast('Finish or resolve your saved route before updating. Your current version will keep working.');return;}
    const button=$('#applyRouteHeatUpdate');if(button){button.disabled=true;button.textContent='Updating…';}
    updateReloadPending=true;worker.postMessage({type:'SKIP_WAITING',betweenRoutes:true});
    setTimeout(()=>{if(!updateReloadPending)return;updateReloadPending=false;if(button){button.disabled=false;button.textContent='Update';}toast('After your route, close all RouteHeat windows and reopen to finish updating.');},5000);
  }
  async function registerRouteHeatServiceWorker(){
    // The Android shell serves the exact bundled files offline. Creating a
    // second install/cache there only duplicates assets. Never strand an old
    // registration: if one exists, keep the ordinary guarded update path.
    if(location.origin==='https://appassets.androidplatform.net'&&typeof window.RouteHeatAndroid?.saveCsv==='function'&&!navigator.serviceWorker.controller){
      try{if(!await navigator.serviceWorker.getRegistration())return;}catch{/* normal registration path */}
    }
    try{const registration=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});serviceWorkerRegistration=registration;const watch=worker=>{if(!worker)return;const inspect=()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)showUpdateReady(worker);};worker.addEventListener('statechange',inspect);inspect();};if(registration.waiting)showUpdateReady(registration.waiting);watch(registration.installing);registration.addEventListener('updatefound',()=>watch(registration.installing));navigator.serviceWorker.addEventListener('controllerchange',()=>{if(updateReloadPending&&updateSafeBetweenRoutes()){window.RouteHeatLaunch?.markUpdate();window.location.reload();}});}catch{}
  }

  const historySortControl=$('#historySort');if(historySortControl)historySortControl.addEventListener('change',event=>{const value=event.target.value;if(!HISTORY_SORT_OPTIONS.has(value))return;historySortMode=value;localStorage.setItem(HISTORY_SORT_STORE,value);renderHistory();});
  $('#historyDeliveryAreaFilter')?.addEventListener('change',renderHistory);
  ['paceGoalInput','plannedStopsInput','ghostEnabledInput','ghostDifficultyInput'].forEach(id=>{const control=$(`#${id}`);if(control)control.addEventListener(id==='paceGoalInput'||id==='plannedStopsInput'?'input':'change',onGoalPreviewChange);});
  $('#runReadinessCheck')?.addEventListener('click',runReadinessCheck);$('#routeContextTags')?.addEventListener('click',event=>{const button=event.target.closest('.route-context-tag[data-context-tag]');if(button)toggleRouteContextTag(button.dataset.contextTag);});
  $('#autoStopModeChoices')?.addEventListener('click',event=>{const button=event.target.closest('[data-auto-stop-mode]');if(button)setAutoStopMode(button.dataset.autoStopMode);});$('#resetAutoStopTraining')?.addEventListener('click',resetAutoTraining);$('#acceptAutoStopSuggestion')?.addEventListener('click',acceptAutoSuggestion);$('#dismissAutoStopSuggestion')?.addEventListener('click',dismissAutoSuggestion);
  $('#toteAssistantAction')?.addEventListener('click',openNewTote);$('#driveToteAssistantAction')?.addEventListener('click',openNewTote);$('#retryRouteSave')?.addEventListener('click',retryDurableSave);$('#undoLastAction')?.addEventListener('click',restoreUniversalUndo);$('#driveLastActionUndo')?.addEventListener('click',restoreUniversalUndo);$('#dismissUndo')?.addEventListener('click',clearUniversalUndo);
  $('#recentStops')?.addEventListener('click',event=>{const button=event.target.closest('.activity-remove[data-activity-kind][data-activity-id]');if(button)openActivityDelete(button.dataset.activityKind,button.dataset.activityId,button);});
  $('#cancelActivityDelete')?.addEventListener('click',()=>closeActivityDelete());$('#confirmActivityDelete')?.addEventListener('click',confirmActivityDelete);$('#activityDeleteModal')?.addEventListener('click',event=>{if(event.target.id==='activityDeleteModal')closeActivityDelete();});
  $('#cancelWriterTakeover')?.addEventListener('click',()=>{writerQuiet=true;closeWriterConflict();});$('#takeOverRouteWriter')?.addEventListener('click',takeOverRouteWriter);$('#writerConflictModal')?.addEventListener('click',event=>{if(event.target.id==='writerConflictModal')closeWriterConflict();});
  $('#settingsOptimizeStorage')?.addEventListener('click',optimizeRouteHeatStorage);$('#exportRouteheatBackup')?.addEventListener('click',exportRouteheatBackup);$('#routeheatBackupInput')?.addEventListener('change',event=>{const file=event.target.files?.[0];event.target.value='';if(file)previewBackupImport(file);});$('#cancelBackupImport')?.addEventListener('click',()=>closeBackupImport());$('#confirmBackupImport')?.addEventListener('click',confirmBackupImport);$('#backupImportModal')?.addEventListener('click',event=>{if(event.target.id==='backupImportModal')closeBackupImport();});
  $('#applyRouteHeatUpdate')?.addEventListener('click',applyRouteHeatUpdate);$('#dismissRouteHeatUpdate')?.addEventListener('click',dismissRouteHeatUpdate);
  $('#manageRouteFamilies')?.addEventListener('click',openFamilyManager);$('#closeFamilyModal')?.addEventListener('click',()=>closeFamilyManager());$('#doneFamilyNames')?.addEventListener('click',()=>closeFamilyManager());$('#familyList')?.addEventListener('click',event=>{const option=event.target.closest('.family-list-option');if(option)selectFamilyForEditing(option.dataset.familyId);});$('#saveFamilyName')?.addEventListener('click',saveFamilyName);$('#resetFamilyName')?.addEventListener('click',resetFamilyName);$('#familyNameInput')?.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();saveFamilyName();}});$('#familyModal')?.addEventListener('click',event=>{if(event.target.id==='familyModal')closeFamilyManager();});
  document.addEventListener('click',event=>{const opener=event.target.closest('[data-open-delivery-areas]');if(opener){event.preventDefault();openDeliveryAreas(opener);}});$('#closeDeliveryAreas')?.addEventListener('click',()=>closeDeliveryAreas());$('#doneDeliveryAreas')?.addEventListener('click',()=>closeDeliveryAreas());$('#deliveryAreasModal')?.addEventListener('click',event=>{if(event.target.id==='deliveryAreasModal')closeDeliveryAreas();});$('#deliveryAreaList')?.addEventListener('click',event=>{const option=event.target.closest('.delivery-area-option[data-area-id]');if(option)selectDeliveryAreaForEditing(option.dataset.areaId);});$('#addDeliveryArea')?.addEventListener('click',()=>beginDeliveryAreaDraft());$('#deliveryAreaName')?.addEventListener('input',event=>{if(!deliveryAreaDraft)beginDeliveryAreaDraft();deliveryAreaDraft.name=normalizeBoundedText(event.target.value,'',40);refreshDeliveryAreaEditor();window.dispatchEvent(new CustomEvent('routeheat:delivery-area-editor-change',{detail:{draft:deliveryAreaEditorDraft(),field:'name'}}));});$('#deliveryAreaColorChoices')?.addEventListener('click',event=>{const button=event.target.closest('.delivery-area-color[data-area-color]');if(!button)return;if(!deliveryAreaDraft)beginDeliveryAreaDraft();const color=String(button.dataset.areaColor||'').toLowerCase();if(/^#[0-9a-f]{6}$/.test(color))deliveryAreaDraft.color=color;refreshDeliveryAreaEditor();window.dispatchEvent(new CustomEvent('routeheat:delivery-area-editor-change',{detail:{draft:deliveryAreaEditorDraft(),field:'color'}}));});$('#deliveryAreaPriorityUp')?.addEventListener('click',()=>{const id=selectedDeliveryAreaId;if(id&&moveDeliveryAreaPriority(id,'up'))selectDeliveryAreaForEditing(id);});$('#deliveryAreaPriorityDown')?.addEventListener('click',()=>{const id=selectedDeliveryAreaId;if(id&&moveDeliveryAreaPriority(id,'down'))selectDeliveryAreaForEditing(id);});$('#deleteDeliveryArea')?.addEventListener('click',armOrDeleteDeliveryArea);$('#cancelDeliveryAreaEdit')?.addEventListener('click',()=>selectedDeliveryAreaId?selectDeliveryAreaForEditing(selectedDeliveryAreaId):beginDeliveryAreaDraft());$('#deliveryAreaSuggestions')?.addEventListener('click',event=>{const button=event.target.closest('.review-delivery-area-suggestion[data-suggestion-id]');if(button)reviewDeliveryAreaSuggestion(button.dataset.suggestionId);});
  $('#saveDeliveryArea')?.addEventListener('click',saveDeliveryAreaDraft);$('#undoDeliveryAreaVertex')?.addEventListener('click',undoDeliveryAreaVertex);$('#clearDeliveryAreaPolygon')?.addEventListener('click',clearDeliveryAreaPolygon);$('#finishDeliveryAreaPolygon')?.addEventListener('click',finishDeliveryAreaPolygon);window.addEventListener('routeheat:delivery-area-selected',()=>renderDeliveryAreaDraftMap({fit:true}));window.addEventListener('routeheat:delivery-area-editor-change',()=>renderDeliveryAreaDraftMap());window.addEventListener('routeheat:delivery-areas-changed',()=>{heatDatasetCache=null;populateHistoryDeliveryAreaFilter();populateHeatDeliveryAreaFilter();redrawDeliveryAreaMapOverlays();renderLiveDeliveryArea();scheduleHeatMapRender();});
  $('#routeToggle').addEventListener('click',event=>route?askFinish():openGoalSetup(event)); $('#pauseBtn').addEventListener('click',togglePause); $('#stopBtn').addEventListener('click',completeManualStop); $('#multiStopBtn').addEventListener('click',openMultiStop); $('#toteBtn').addEventListener('click',openNewTote); $('#locateBtn').addEventListener('click',()=>{followMap=true;getPosition(true);});
  $('#driveStartBtn').addEventListener('click',openGoalSetup);$('#driveStopBtn').addEventListener('click',completeManualStop);$('#driveMultiStopBtn').addEventListener('click',openMultiStop);$('#driveToteBtn').addEventListener('click',openNewTote);$('#drivePauseBtn').addEventListener('click',togglePause);$('#driveFinishBtn').addEventListener('click',askFinish);$('#autoMultiArm')?.addEventListener('click',event=>{const button=event.target.closest('[data-auto-locations]');if(button)armAutoMultiLocations(button.dataset.autoLocations);});
  $('#driveToolsBtn').addEventListener('click',openRouteTools);$('#closeRouteTools').addEventListener('click',closeRouteTools);$('#saveRouteSequence').addEventListener('click',saveRouteSequence);$('#addMissedStop').addEventListener('click',addMissedStop);$('#toolsStartRescue').addEventListener('click',()=>openRescueModal(null,$('#driveToolsBtn')));$('#routeToolsModal').addEventListener('click',event=>{if(event.target.id==='routeToolsModal')closeRouteTools();});
  $('#toolsLocationChoices')?.addEventListener('click',event=>{const button=event.target.closest('[data-correct-locations]');if(button)correctLastStopLocations(button.dataset.correctLocations);});
  $('#ghostToggle').addEventListener('click',openGhostRun);$('#closeGhostRun').addEventListener('click',()=>closeGhostRun());$('#ghostRunModal').addEventListener('click',event=>{if(event.target.id==='ghostRunModal')closeGhostRun();});
  $('#autoToggle').checked=autoEnabled;updateAutoStatus();$('#autoToggle').addEventListener('change',event=>setAutoStopMode(event.target.checked?(autoMode==='suggest'?'suggest':'auto'):'off'));$('#undoAuto')?.addEventListener('click',undoAutoStop);
  if(!practice)$('#practiceLaunch').onclick=async()=>{
    await durableStorageInit;
    if(experienceBusy()||pendingRecoveryRoute||latestActiveRaw||localStorage.getItem(ACTIVE_ROUTE_STORE)||foreignWriterActive(readRouteWriter())){
      toast('Finish or recover your real route before starting practice.');return;
    }
    const u=new URL(location.href);u.hash='';u.search='?practice=1';location.replace(u.href);
  };
  $('#cancelGoal').addEventListener('click',()=>closeGoalSetup());$('#confirmGoal').addEventListener('click',()=>startRoute(false));$('#goalModal').addEventListener('click',event=>{if(event.target.id==='goalModal')closeGoalSetup();});
  $('#openRouteScan')?.addEventListener('click',openRouteScan);$('#closeRouteScan')?.addEventListener('click',()=>closeRouteScan());$('#cancelRouteScan')?.addEventListener('click',()=>closeRouteScan());$('#routeScanModal')?.addEventListener('click',event=>{if(event.target.id==='routeScanModal')closeRouteScan();});$('#parseRouteScanText')?.addEventListener('click',parseRouteScanText);$('#routeScanImage')?.addEventListener('change',event=>{const file=event.target.files?.[0];if(file)scanRouteSummaryImage(file);});$('#applyRouteScan')?.addEventListener('click',applyRouteScan);
  $('#cancelFinish').addEventListener('click',()=>closeFinishConfirmation());$('#finishToRescue').addEventListener('click',()=>openRescueModal(null,confirmReturnFocus||document.querySelector('.nav-item.active'))); $('#confirmFinish').addEventListener('click',finishRoute);$('#confirmModal').addEventListener('click',event=>{if(event.target.id==='confirmModal')closeFinishConfirmation();});
  $('#cancelRescue').addEventListener('click',closeRescueModal);$('#confirmRescue').addEventListener('click',()=>beginRescue(false));$('#rescueModal').addEventListener('click',event=>{if(event.target.id==='rescueModal')closeRescueModal();});
  $('#cancelMerge').addEventListener('click',closeMergeModal);$('#confirmMerge').addEventListener('click',mergeSavedRoutes);$('#mergeModal').addEventListener('click',event=>{if(event.target.id==='mergeModal')closeMergeModal();});
  $('#multiMinus').addEventListener('click',()=>{pendingMultiLocations--;updateMultiStopPicker();});$('#multiPlus').addEventListener('click',()=>{pendingMultiLocations++;updateMultiStopPicker();});$('#cancelMultiStop').addEventListener('click',()=>closeMultiStop());$('#confirmMultiStop').addEventListener('click',saveMultiStop);$('#multiStopModal').addEventListener('click',e=>{if(e.target.id==='multiStopModal')closeMultiStop();});
  let navGeneration=0,navFrame=0,navBusyView=null,atlasReleaseTimer=0,mapTrimTimer=0;
  function trimInactiveMaps(){
    clearTimeout(mapTrimTimer);
    // Screens are not unmounted on tab changes. Drop derived overlays after
    // switching away, not the map position, filters, or recorded GPS points.
    mapTrimTimer=setTimeout(()=>{
      if(!$('#liveView').classList.contains('active')&&routeLayer){
        liveTraceLine=null;liveMapDirty=true;
        routeLayer.clearLayers();
      }
      if(!$('#heatView').classList.contains('active')&&!$('#heatMapCard').classList.contains('map-fullscreen')){
        zoneMap?.closePopup?.();
        zoneDataLayer?.clearLayers();
        heatDatasetCache=null;heatIndexCache=null;
      }
    },6000);
  }
  function releaseHiddenAtlasSurface(){
    clearTimeout(atlasReleaseTimer);
    if(!zoneDensityLayer)return;
    // Keep the map position, route records, and data model. A detached
    // foreground-size canvas is unnecessary on Drive; rapid switches retain it.
    atlasReleaseTimer=setTimeout(()=>{
      if(!$('#heatView').classList.contains('active')&&!$('#heatMapCard').classList.contains('map-fullscreen'))removeDensityHeatLayer();
    },1200);
  }
  function afterTabPaint(callback){
    cancelAnimationFrame(navFrame);
    // The gap between the two frames lets the selected tab style and view
    // shell paint before synchronous history summaries or map preparation.
    navFrame=requestAnimationFrame(()=>{navFrame=requestAnimationFrame(()=>{navFrame=0;callback();});});
  }
  function refreshSelectedLiveMap(){
    if(!liveMapVisible())return;
    if(!map&&$('#settingsModal')?.classList.contains('open'))return;
    if(!map){initMap();if(route)liveMapDirty=true;}
    if(!map)return;
    map.invalidateSize({pan:false});
    if(liveMapDirty)drawRoute();
    if(lastKnownPosition){
      const ll=[lastKnownPosition.lat,lastKnownPosition.lng],palette=mapPalette();
      if(!userMarker)userMarker=L.circleMarker(ll,{radius:8,color:palette.stopEdge,weight:3,fillColor:palette.stop,fillOpacity:1}).addTo(map);
      else userMarker.setLatLng(ll);
      if(followMap)map.panTo(ll,{animate:false});
    }
  }
  function scheduleInitialLiveMap(){
    // Don't capture or replay GPS here. The map consumes the latest trusted fix.
    if(!navBusyView&&!navFrame&&liveMapVisible())afterTabPaint(refreshSelectedLiveMap);
  }
  $('.bottom-nav').addEventListener('click',e=>{
    const b=e.target.closest('.nav-item');if(!b)return;
    const id=b.dataset.view,view=document.getElementById(id);
    if(!view)return;
    if(view.classList.contains('active')){window.scrollTo({top:0,left:0,behavior:'instant'});return;}
    const generation=++navGeneration;
    if(navBusyView){navBusyView.removeAttribute('aria-busy');navBusyView.classList.remove('nav-entering');}
    if(id!=='historyView')cancelHistoryPanels();
    clearTimeout(atlasReleaseTimer);
    if(id!=='heatView'){renderHeatMap.token=(renderHeatMap.token||0)+1;clearTimeout(scheduleHeatMapRender.timer);clearTimeout(settleHeatMapSize.timer);releaseHiddenAtlasSurface();}
    document.querySelectorAll('.nav-item').forEach(item=>{
      item.classList.toggle('active',item===b);
      if(item===b)item.setAttribute('aria-current','page');else item.removeAttribute('aria-current');
    });
    document.querySelector('.view.active')?.classList.remove('active');view.classList.add('active');
    trimInactiveMaps();
    document.body.dataset.activeView=id;document.body.classList.toggle('drive-view-active',id==='driveView');
    navBusyView=view;view.setAttribute('aria-busy','true');view.classList.add('nav-entering');
    const handoff=$('#tabHandoff');handoff.textContent=b.textContent.trim();handoff.hidden=false;
    window.RouteHeatDriveViewport?.sync(window.RouteHeatBasicDrive?.effective(route)==='basic'?{screenMode:'scroll',routeBars:'expanded'}:driveAppearance,{routeId:route?.id,paused:!!route?.pausedAt});
    window.scrollTo({top:0,left:0,behavior:'instant'});
    afterTabPaint(()=>{
      if(generation!==navGeneration||!view.classList.contains('active'))return;
      // Reveal the real surface before any renderer or map measures its box.
      // Until this frame only the tiny handoff and the chosen tab need layout.
      view.classList.remove('nav-entering');handoff.hidden=true;
      try{
        if(id==='liveView')refreshSelectedLiveMap();
        if(id==='liveView'||id==='driveView')renderLive();
        else if(id==='historyView')renderHistory(true);
        else if(id==='heatView')renderHeatMap();
      }finally{if(generation===navGeneration){view.removeAttribute('aria-busy');navBusyView=null;}}
    });
  });
  $('#heatRange').addEventListener('click',e=>{const b=e.target.closest('button[data-range]');if(!b)return;heatRange=b.dataset.range;heatFilters={...heatFilters,time:heatRange,dateFrom:'',dateTo:''};heatDatasetCache=null;heatShouldFit=true;syncHeatFilterControls();renderHeatMap();});
  $('#heatMode').addEventListener('click',e=>{const b=e.target.closest('button[data-mode]');if(!b||!HEAT_MODES.has(b.dataset.mode))return;renderHeatMap.token=(renderHeatMap.token||0)+1;removeDensityHeatLayer();heatMode=b.dataset.mode;localStorage.setItem('routeheat.heatMode',heatMode);syncHeatFilterControls();renderHeatMap();});
  $('#heatFilterApply')?.addEventListener('click',applyHeatFilters);$('#heatFilterReset')?.addEventListener('click',resetHeatFilters);
  $('#expandHeatMap').addEventListener('click',()=>toggleHeatFullscreen());
  $('#heatFullscreenMode')?.addEventListener('change',event=>{if(!HEAT_MODES.has(event.target.value))return;renderHeatMap.token=(renderHeatMap.token||0)+1;removeDensityHeatLayer();heatMode=event.target.value;localStorage.setItem('routeheat.heatMode',heatMode);syncHeatFilterControls();renderHeatMap();});
  $('#toggleHeatAreas')?.addEventListener('click',()=>{heatAreasVisible=!heatAreasVisible;syncHeatFilterControls();renderHeatMap();toast(heatAreasVisible?'Saved Area boundaries shown':'Saved Area boundaries hidden');});
  $('#toggleHeatOverlay')?.addEventListener('click',()=>{if(heatMode==='density'){toast('Hotspots are already the current view');return;}if(heatMode==='stoptime'){toast('Stop Time uses its own heat surface');return;}if(heatMode==='connection'){toast('Connection experience uses its own clean heat surface');return;}renderHeatMap.token=(renderHeatMap.token||0)+1;removeDensityHeatLayer();heatOverlayVisible=!heatOverlayVisible;localStorage.setItem(HEAT_OVERLAY_STORE,String(heatOverlayVisible));syncHeatFilterControls();renderHeatMap();toast(`Hotspot underlay ${heatOverlayVisible?'on':'off'}`);});
  $('#heatDetailMode')?.addEventListener('click',event=>{const button=event.target.closest('button[data-detail]'),detail=button?.dataset.detail;if(!HEAT_DETAIL_MODES.has(detail))return;heatDetailPreference=detail;localStorage.setItem(HEAT_DETAIL_STORE,detail);renderHeatMap();});
  $('#mostDeliveredHeatMap')?.addEventListener('click',focusMostDeliveredHeatMap);
  $('#fitHeatMap')?.addEventListener('click',()=>{if(!zoneMap){renderHeatMap();return;}fitHeatPoints(heatLastFitPoints);settleHeatMapSize();});
  $('#latestHeatMap')?.addEventListener('click',()=>{if(!zoneMap||!heatLatestPoint){toast('No mapped stop is available in this range');return;}zoneMap.setView([heatLatestPoint.lat,heatLatestPoint.lng],16,{animate:false});settleHeatMapSize();});
  $('#zoneList')?.addEventListener('click',event=>{const routeButton=event.target.closest('[data-heat-route-id]');if(routeButton){showRouteDetail(routeButton.dataset.heatRouteId,routeButton);return;}const focusButton=event.target.closest('[data-heat-lat][data-heat-lng]'),lat=Number(focusButton?.dataset.heatLat),lng=Number(focusButton?.dataset.heatLng);if(focusButton&&zoneMap&&Number.isFinite(lat)&&Number.isFinite(lng)){zoneMap.setView([lat,lng],15,{animate:false});settleHeatMapSize();}});
  $('#exportAll').addEventListener('click',()=>routes().length?exportCsv(routes()):toast('No routes to export yet'));
  $('#shareWeeklyRecap')?.addEventListener('click',shareWeeklyRecap);
  $('#openMoments')?.addEventListener('click',openMoments);$('#closeMoments')?.addEventListener('click',()=>closeMoments());$('#momentsModal')?.addEventListener('click',event=>{if(event.target.id==='momentsModal')closeMoments();});$('#momentsList')?.addEventListener('click',event=>{const row=event.target.closest('.routeheat-moment[data-route-id]');if(!row)return;const id=row.dataset.routeId;closeMoments(false);setTimeout(()=>showRouteDetail(id,row),0);});
  $('#openGhostRivalry')?.addEventListener('click',openGhostRivalry);$('#closeGhostRivalry')?.addEventListener('click',()=>closeGhostRivalry());$('#ghostRivalryModal')?.addEventListener('click',event=>{if(event.target.id==='ghostRivalryModal')closeGhostRivalry();});$('#ghostRivalryList')?.addEventListener('click',event=>{const row=event.target.closest('.ghost-rivalry-row[data-route-id]');if(!row)return;const id=row.dataset.routeId;closeGhostRivalry(false);setTimeout(()=>showRouteDetail(id,row),0);});
  $('#openSeasons')?.addEventListener('click',openSeasons);$('#closeSeasons')?.addEventListener('click',()=>closeSeasons());$('#seasonsModal')?.addEventListener('click',event=>{if(event.target.id==='seasonsModal')closeSeasons();});$('#seasonYearSelect')?.addEventListener('change',event=>{activeSeasonYear=Number(event.target.value);renderSeasons();});
  $('#openDeliveryYear')?.addEventListener('click',openDeliveryYear);$('#closeDeliveryYear')?.addEventListener('click',()=>closeDeliveryYear());$('#deliveryYearModal')?.addEventListener('click',event=>{if(event.target.id==='deliveryYearModal')closeDeliveryYear();});$('#deliveryYearPlay')?.addEventListener('click',playDeliveryYear);$('#deliveryYearScrubber')?.addEventListener('input',event=>setDeliveryYear(event.target.value));$('#deliveryYearSelect')?.addEventListener('change',event=>changeDeliveryYear(event.target.value));$('#deliveryYearChapters')?.addEventListener('click',event=>{const button=event.target.closest('.delivery-year-chapter[data-permille]');if(button)setDeliveryYear(button.dataset.permille);});
  $('#openFamilyProfile')?.addEventListener('click',()=>openFamilyProfile());$('#shareFamilyProfile')?.addEventListener('click',shareFamilyProfile);$('#closeFamilyProfile')?.addEventListener('click',()=>closeFamilyProfile());$('#familyProfileModal')?.addEventListener('click',event=>{if(event.target.id==='familyProfileModal')closeFamilyProfile();});$('#familyProfileRoutes')?.addEventListener('click',event=>{const button=event.target.closest('.family-profile-route[data-route-id]');if(!button)return;const id=button.dataset.routeId;closeFamilyProfile(false);setTimeout(()=>showRouteDetail(id,button),0);});$('#familyProfileReport')?.addEventListener('click',event=>{const button=event.target.closest('.open-family-profile[data-family-id]');if(button)openFamilyProfile(button.dataset.familyId);});
  $('#closeRouteQuality')?.addEventListener('click',()=>closeRouteQuality());$('#routeQualityModal')?.addEventListener('click',event=>{if(event.target.id==='routeQualityModal')closeRouteQuality();});document.addEventListener('click',event=>{const quality=event.target.closest('.open-route-quality[data-route-id]');if(quality){event.preventDefault();openRouteQuality(quality.dataset.routeId);return;}const family=event.target.closest('.open-family-profile[data-family-id]');if(family&&!family.closest('#familyProfileReport')){event.preventDefault();openFamilyProfile(family.dataset.familyId);}});
  $('#rescueStatsTrophies')?.addEventListener('click',()=>openAwards('rescue'));
  $('#awardsPreview').addEventListener('click',openAwards);$('#awardsPreview').addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openAwards();}});$('#closeAwards').addEventListener('click',closeAwards);$('#shareAwards').addEventListener('click',shareAwards);$('#awardsModal').addEventListener('click',event=>{if(event.target.id==='awardsModal')closeAwards();});$('#awardsRankTrigger').addEventListener('click',openRankRoadmap);$('#awardsRankTrigger').addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openRankRoadmap();}});$('#closeRankRoadmap').addEventListener('click',()=>closeRankRoadmap());$('#rankRoadmapModal').addEventListener('click',event=>{if(event.target.id==='rankRoadmapModal')closeRankRoadmap();});$('#awardFilters').addEventListener('click',event=>{const button=event.target.closest('button[data-award-filter]');if(!button)return;awardFilter=button.dataset.awardFilter;renderAwards();});$('#awardsBadges').addEventListener('click',event=>{const badge=event.target.closest('[data-award-id]');if(badge)openAwardDetail(badge.dataset.awardId);});$('#awardsBadges').addEventListener('keydown',event=>{const badge=event.target.closest('[data-award-id]');if(badge&&(event.key==='Enter'||event.key===' ')){event.preventDefault();openAwardDetail(badge.dataset.awardId);}});$('#closeAwardDetail').addEventListener('click',()=>closeAwardDetail());$('#awardDetailDone').addEventListener('click',()=>closeAwardDetail());$('#awardDetailModal').addEventListener('click',event=>{if(event.target.id==='awardDetailModal')closeAwardDetail();});
  ['awardsNext','awardsRecent'].forEach(id=>{const container=$(`#${id}`);container.addEventListener('click',event=>{const badge=event.target.closest('[data-award-id]');if(badge)openAwardDetail(badge.dataset.awardId);});container.addEventListener('keydown',event=>{const badge=event.target.closest('[data-award-id]');if(badge&&(event.key==='Enter'||event.key===' ')){event.preventDefault();openAwardDetail(badge.dataset.awardId);}});});
  $('#toteAnalytics').addEventListener('click',openToteAnalytics);$('#toteAnalytics').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openToteAnalytics();}});$('#closeToteAnalytics').addEventListener('click',closeToteAnalytics);$('#toteAnalyticsModal').addEventListener('click',e=>{if(e.target.id==='toteAnalyticsModal')closeToteAnalytics();});
  $('#historyView').addEventListener('click',e=>{const day=e.target.closest('[data-history-day]');if(day){const key=day.dataset.historyDay,all=intelligenceHistory();if(!all.some(saved=>routeLocalDayKey(saved.startedAt)===key))return;historyCalendarSelectedKey=key;renderHistoryTimeline(all.map(historyDisplayMetric));$('#historyCalendarGrid')?.querySelector(`[data-history-day="${CSS.escape(key)}"]`)?.focus({preventScroll:true});$('#historyCalendarSelection')?.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return;}const report=e.target.closest('.report-route'),view=e.target.closest('.view-route'),ex=e.target.closest('.export-one'),del=e.target.closest('.delete-one');if(report)showReport(report.dataset.id,{},report);if(view)showRouteDetail(view.dataset.id,view);if(ex){const r=routes().find(x=>String(x.id)===String(ex.dataset.id));if(r)exportCsv([r]);}if(del)openDeleteConfirmation(del.dataset.id);});$('#historyCalendarPrev')?.addEventListener('click',()=>moveHistoryCalendar(-1));$('#historyCalendarNext')?.addEventListener('click',()=>moveHistoryCalendar(1));
  $('#cancelDelete').addEventListener('click',closeDeleteConfirmation);$('#confirmDelete').addEventListener('click',confirmDeleteRoute);$('#deleteModal').addEventListener('click',e=>{if(e.target.id==='deleteModal')closeDeleteConfirmation();});
  $('#detailRescueBtn')?.addEventListener('click', () => {
  if (!detailRoute) return;
  if (route) {
    toast('Finish the active route before reopening another');
    return;
  }
  const savedId = String(detailRoute.id);
  const returnFocus = detailReturnFocus || document.querySelector('.nav-item.active');
  closeRouteDetail();
  setTimeout(() => openRescueModal(savedId, returnFocus), 0);
});
  $('#detailReplayBtn').addEventListener('click',toggleReplay);$('#detailMergeBtn').addEventListener('click',()=>detailRoute&&openMergeModal(detailRoute.id));$('#detailCheckpointBtn')?.addEventListener('click',openCheckpointRepair);['checkpointStopCount','checkpointAmazonNext','checkpointActiveTime','checkpointEndedAt','checkpointPackages'].forEach(id=>$(`#${id}`)?.addEventListener('input',renderCheckpointRepairPreview));$('#cancelCheckpointRepair')?.addEventListener('click',()=>closeCheckpointRepair());$('#confirmCheckpointRepair')?.addEventListener('click',confirmCheckpointRepair);$('#checkpointRepairModal')?.addEventListener('click',event=>{if(event.target.id==='checkpointRepairModal')closeCheckpointRepair();});$('#replaySpeed').addEventListener('click',e=>{const button=e.target.closest('button[data-speed]');if(button)setReplaySpeed(button.dataset.speed);});$('#replayGhostToggle')?.addEventListener('click',toggleReplayGhost);$('#replayScrubber')?.addEventListener('input',event=>{const value=Number(event.target.value)||0;stopReplay('');replaySeeking=true;clearTimeout(replaySeekTimer);replaySeekTimer=setTimeout(()=>{replaySeeking=false;seekReplayPerMille(value,{pan:false});},40);});$('#replayScrubber')?.addEventListener('change',event=>{clearTimeout(replaySeekTimer);replaySeekTimer=null;replaySeeking=false;seekReplayPerMille(event.target.value,{pan:true});});$('#replayChapters')?.addEventListener('click',event=>{const button=event.target.closest('.replay-chapter[data-replay-index]');if(button)seekReplay(button.dataset.replayIndex,{pan:true,status:button.querySelector('b')?.textContent||'Replay chapter'});});$('#longStopPrompt')?.addEventListener('click',handleLongStopReasonClick);$('#detailStops').addEventListener('click',event=>{const reasonButton=event.target.closest('.save-stop-delay');if(reasonButton){void saveLongStopReasonEdit(reasonButton);return;}const button=event.target.closest('.edit-stop-location');if(button)openStopLocation(button.dataset.routeId,button.dataset.stopId,button);});$('#closeRouteDetail').addEventListener('click',closeRouteDetail); $('#routeModal').addEventListener('click',e=>{if(e.target.id==='routeModal')closeRouteDetail();});
  $('#closeStopLocation').addEventListener('click',()=>closeStopLocation());$('#cancelStopLocation').addEventListener('click',()=>closeStopLocation());$('#confirmStopLocation').addEventListener('click',confirmStopLocation);$('#useTrackLocation').addEventListener('click',()=>pendingStopLocation?.suggested&&setStopLocationCenter(pendingStopLocation.suggested,'track'));$('#restoreOriginalLocation').addEventListener('click',()=>pendingStopLocation?.original&&setStopLocationCenter(pendingStopLocation.original,'original'));
  $('#closeReport').addEventListener('click',closeReport);$('#doneReport').addEventListener('click',closeReport);$('#skipFinishReview').addEventListener('click',skipFinishReview);$('#shareReport').addEventListener('click',shareReport);$('#reportRescue').addEventListener('click',()=>{if(!reportRouteId)return;const savedId=reportRouteId,returnFocus=reportReturnFocus||document.querySelector('.nav-item.active');pendingFinishAwards=[];closeReport();setTimeout(()=>openRescueModal(savedId,returnFocus),0);});$('#reportModal').addEventListener('click',e=>{if(e.target.id==='reportModal'&&!e.currentTarget.classList.contains('is-celebrating'))closeReport();});
  document.addEventListener('submit',event=>{const form=event.target.closest('[data-atmosphere-observation]');if(!form)return;event.preventDefault();const fields=new FormData(form);saveAtmosphereObservation(form.dataset.routeId,{condition:fields.get('condition'),period:fields.get('period'),note:fields.get('note'),recordedAt:Date.now()});});
  document.addEventListener('click',event=>{const button=event.target.closest('[data-atmosphere-action="remove-observation"]');if(button)saveAtmosphereObservation(button.dataset.routeId,null);});
  document.addEventListener('click',async event=>{const button=event.target.closest('[data-orchestra-toggle]');if(button){const card=button.closest('[data-routeheat-orchestra]'),saved=$('#routeModal')?.classList.contains('open')?detailRoute:routes().find(item=>String(item.id)===String(reportRouteId));if(!saved)return;if(button.getAttribute('aria-pressed')==='true'){window.RouteHeatOrchestra?.stop('user');return;}try{await window.RouteHeatOrchestra?.play(saved,{container:card});}catch(error){toast(error?.message||'Route song could not play on this device');}return;}const atmosphereButton=event.target.closest('[data-atmosphere-action="build"][data-route-id]');if(atmosphereButton)requestRouteAtmosphere(atmosphereButton.dataset.routeId);});
  $('#settingsBtn').addEventListener('click',openSettings);$('#closeSettings').addEventListener('click',closeSettings);$('#settingsModal').addEventListener('click',event=>{if(event.target.id==='settingsModal')closeSettings();});
  $('#settingsWhatsNew')?.addEventListener('click',()=>{closeSettings();setTimeout(()=>openWhatsNew(true),70);});$('#closeWhatsNew')?.addEventListener('click',()=>closeWhatsNew());$('#doneWhatsNew')?.addEventListener('click',()=>closeWhatsNew());$('#whatsNewModal')?.addEventListener('click',event=>{if(event.target.id==='whatsNewModal')closeWhatsNew();});
  $('#settingsRecentlyDeleted').addEventListener('click',openRecentlyDeleted);$('#closeRecentlyDeleted').addEventListener('click',closeRecentlyDeleted);$('#recentlyDeletedModal').addEventListener('click',event=>{if(event.target.id==='recentlyDeletedModal')closeRecentlyDeleted();});
  $('#recentlyDeletedList').addEventListener('click',event=>{const button=event.target.closest('.recently-deleted-restore');if(button)openRestoreRoute(button.dataset.restoreIndex);});$('#cancelRestoreRoute').addEventListener('click',()=>closeRestoreRoute());$('#confirmRestoreRoute').addEventListener('click',confirmRestoreRoute);$('#restoreRouteModal').addEventListener('click',event=>{if(event.target.id==='restoreRouteModal')closeRestoreRoute();});
  $('#themeChoices').addEventListener('click',event=>{const button=event.target.closest('button[data-theme]');if(!button)return;themePreference=button.dataset.theme;localStorage.setItem('routeheat.theme',themePreference);applyTheme();setTimeout(()=>{map?.invalidateSize();zoneMap?.invalidateSize();historyMap?.invalidateSize();stopLocationMap?.invalidateSize();reportMap?.invalidateSize();deliveryAreaMap?.invalidateSize();},60);});
  $('#appThemeChoices')?.addEventListener('click',event=>{const button=event.target.closest('button[data-app-theme]');if(!button||!APP_THEMES.has(button.dataset.appTheme))return;appThemePreference=button.dataset.appTheme;localStorage.setItem(APP_THEME_STORE,appThemePreference);applyAppTheme();refreshAppThemeLayers();});
  $('#soundChoices').addEventListener('click',event=>{const button=event.target.closest('button[data-sound]');if(!button)return;cancelStopSpeech();soundProfile=button.dataset.sound;soundStatus(fieldAudio?.status()||'unavailable');localStorage.setItem('routeheat.soundProfile',soundProfile);syncSettingsUi();if(soundEnabled)playStopSound(null,true);});
  $('#unitChoices').addEventListener('click',event=>{const button=event.target.closest('button[data-units]');if(!button)return;distanceUnits=button.dataset.units;localStorage.setItem('routeheat.units',distanceUnits);syncSettingsUi();renderHistory();if($('#heatView').classList.contains('active'))renderHeatMap();});
  $('#settingsSound').addEventListener('change',event=>{soundEnabled=event.target.checked;fieldAudio?.refresh();if(!soundEnabled)cancelStopSpeech();localStorage.setItem('routeheat.sound',String(soundEnabled));renderDrive();if(soundEnabled)playStopSound(null,true);});$('#settingsVibration').addEventListener('change',event=>{vibrationEnabled=event.target.checked;localStorage.setItem('routeheat.vibration',String(vibrationEnabled));if(vibrationEnabled)vibrate([70,35,70]);});
  $('#settingsDeliveryFeedback')?.addEventListener('change',event=>{deliveryFeedbackEnabled=event.target.checked;localStorage.setItem(DELIVERY_FEEDBACK_STORE,String(deliveryFeedbackEnabled));queueDurableCommit('delivery-feedback-setting',{[DELIVERY_FEEDBACK_STORE]:String(deliveryFeedbackEnabled)},true);if(!deliveryFeedbackEnabled){hideDeliveryFeedback();window.RouteHeatMoments.hide();runMoment('hide');}else startHourlyFeedback();runMoment('refresh');renderDriveFacts();toast(deliveryFeedbackEnabled?'Route Moments & hourly check-ins on':'Route Moments & hourly check-ins off');});
  for(const id of ['settingsCountPackages','driveCountPackages'])$('#'+id)?.addEventListener('change',event=>setPackageCounting(event.target.checked));
  for(const id of ['driveStopEntryMode','settingsStopEntryMode'])$('#'+id)?.addEventListener('change',event=>setStopEntryMode(event.target.value));
  $('#drivePackagePosition')?.addEventListener('change',event=>{changeDriveStudioField('packagePosition',event.target.value);renderPackageControls();});
  $('#drivePackageComposer')?.addEventListener('click',event=>{const button=event.target.closest('[data-complete-packages]');if(button)completePackageStop(button.dataset.completePackages);});
  $('#moreStopPackages')?.addEventListener('click',event=>openPackagePicker(false,event.currentTarget));
  $('#preparedStopFinish')?.addEventListener('click',()=>completeManualStop());
  $('#editLastStopPackages')?.addEventListener('click',event=>openPackagePicker(true,event.currentTarget));
  $('#cancelPackagePicker')?.addEventListener('click',closePackagePicker);
  $('#savePackageCount')?.addEventListener('click',()=>savePackagePicker());
  $('#clearStopPackages')?.addEventListener('click',()=>savePackagePicker(null,true));
  $('#packagePickerModal')?.addEventListener('click',event=>{if(event.target.id==='packagePickerModal'){closePackagePicker();return;}const button=event.target.closest('[data-picker-packages]');if(button)savePackagePicker(button.dataset.pickerPackages);});
  $('#packagePickerInput')?.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();savePackagePicker();}});
  $('#driveCustomizeBtn')?.addEventListener('click',event=>openDriveStudio(event.currentTarget));
  $('#driveCompactLayout')?.addEventListener('click',event=>openDriveStudio(event.currentTarget));
  $('#settingsDriveStudio')?.addEventListener('click',event=>openDriveStudio(event.currentTarget));
  $('#closeDriveStudio')?.addEventListener('click',()=>closeDriveStudio());
  $('#previewDriveStudio')?.addEventListener('click',()=>closeDriveStudio(true));
  $('#driveCustomizeModal')?.addEventListener('click',event=>{if(event.target.id==='driveCustomizeModal')closeDriveStudio();});
  $('#driveCustomizeModal')?.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeDriveStudio();}});
  $('#driveLayoutChoices')?.addEventListener('click',event=>{const button=event.target.closest('[data-drive-preset]');if(button)setDriveAppearance(window.RouteHeatCustomize.preset(button.dataset.drivePreset,driveAppearance),false);});
  for(const [id,field] of [['driveInfoPosition','position'],['driveDialSize','size'],['driveDialStyle','dial'],['driveProgressStyle','progress'],['driveMultiLayout','multiLayout'],['driveTotePosition','totePosition'],['driveToteStyle','toteStyle'],['driveRouteControlsPosition','routeControlsPosition'],['driveRouteControlsStyle','routeControlsStyle'],['driveToteSound','toteSound'],['driveScreenMode','screenMode'],['driveRouteBars','routeBars'],['driveCardColumns','cardColumns'],['driveCornerSize','cornerSize']])$('#'+id)?.addEventListener('change',event=>changeDriveStudioField(field,event.target.value));
  $('#driveControlPresets')?.addEventListener('click',event=>{const preset=driveControlPresets[event.target.closest('[data-control-preset]')?.dataset.controlPreset];if(preset){setDriveAppearance({...driveAppearance,...preset,layout:'custom'},false);renderAutoMultiArm();}});
  $('#previewToteSound')?.addEventListener('click',()=>void playToteSound(true));
  $('#driveShowProgress')?.addEventListener('change',event=>changeDriveStudioField('showProgress',event.target.checked));
  $('#driveRibbonLook')?.addEventListener('change',event=>changeDriveStudioField('ribbonLook',event.target.value));
  $('#driveRibbonPalette')?.addEventListener('change',event=>changeDriveStudioField('ribbonPalette',event.target.value));
  $('#driveRibbonGlow')?.addEventListener('change',event=>changeDriveStudioField('ribbonGlow',event.target.checked));
  $('#driveRibbonReadouts')?.addEventListener('change',event=>{
    if(!event.target.matches('[data-ribbon-field]'))return;
    changeDriveStudioField('ribbonFields',[...event.currentTarget.querySelectorAll('[data-ribbon-field]:checked')].map(input=>input.dataset.ribbonField));
  });
  $('#driveCardChoices')?.addEventListener('change',event=>{const input=event.target.closest('[data-drive-card-choice]');if(!input)return;const id=input.dataset.driveCardChoice,cards=driveAppearance.cards.filter(card=>card!==id);if(input.checked)cards.push(id);if(id==='packageCounter'){setDriveAppearance({...driveAppearance,layout:'custom',cards,countPackages:input.checked,packagePosition:'card'},false);renderAutoMultiArm();syncDriveAppearanceControls();}else changeDriveStudioField('cards',cards);});
  $('#driveCardChoices')?.addEventListener('click',event=>{const button=event.target.closest('[data-move-card]');if(button)moveDriveCard(button.dataset.moveCard,Number(button.dataset.direction));});
  $('#driveStudioThemes')?.addEventListener('click',event=>{const button=event.target.closest('[data-studio-theme]');if(button)setDriveStudioTheme(button.dataset.studioTheme);});
  $('#driveStudioBrightness')?.addEventListener('click',event=>{const button=event.target.closest('[data-studio-brightness]');if(button)setDriveStudioBrightness(button.dataset.studioBrightness);});
  $('#resetDriveStudio')?.addEventListener('click',()=>{setDriveAppearance(window.RouteHeatCustomize.defaults,false);toast('Balanced layout restored');});

  $('#settingsDrivePro')?.addEventListener('change',event=>setDriveMode(event.target.checked));
  $('#settingsAutoDetect').addEventListener('change',event=>setAutoStopMode(event.target.checked?(autoMode==='suggest'?'suggest':'auto'):'off'));$('#settingsMapFollow').addEventListener('change',event=>{mapFollowEnabled=event.target.checked;followMap=mapFollowEnabled;localStorage.setItem('routeheat.mapFollow',String(mapFollowEnabled));toast(mapFollowEnabled?'Map follow enabled':'Map follow disabled');});
  $('#settingsNeighborhoodSnapshot')?.addEventListener('change',event=>{neighborhoodSnapshotEnabled=event.target.checked;if(!neighborhoodSnapshotEnabled){[...neighborhoodRequests.keys()].forEach(routeId=>window.dispatchEvent(new CustomEvent('routeheat:neighborhood-delete',{detail:{routeId,queued:false}})));neighborhoodRequests.clear();saveNeighborhoodPendingQueue([],'neighborhood-builds-canceled');}localStorage.setItem(NEIGHBORHOOD_SNAPSHOT_STORE,String(neighborhoodSnapshotEnabled));queueDurableCommit('neighborhood-setting',{[NEIGHBORHOOD_SNAPSHOT_STORE]:String(neighborhoodSnapshotEnabled)},true);renderNeighborhoodSettingsStatus();renderOpenNeighborhoodCards();toast(neighborhoodSnapshotEnabled?'Neighborhood Snapshot enabled · finished routes only':'Neighborhood Snapshot lookup turned off · saved cards kept');});
  $('#settingsRouteAtmosphere')?.addEventListener('change',event=>{atmosphereEnabled=event.target.checked;localStorage.setItem(ATMOSPHERE_ENABLED_STORE,String(atmosphereEnabled));queueDurableCommit('atmosphere-setting',{[ATMOSPHERE_ENABLED_STORE]:String(atmosphereEnabled)},true);renderAtmosphereSettingsStatus();renderOpenAtmosphereCards();if(atmosphereEnabled)setTimeout(()=>resumeAutomaticAtmosphereQueue(),200);toast(atmosphereEnabled?'Route Atmosphere on · finished routes only':'Automatic atmosphere turned off · saved cards kept');});$('#backfillRouteAtmosphere')?.addEventListener('click',()=>{atmosphereBackfillRemaining=50;resumeAutomaticAtmosphereQueue({manual:true});renderAtmosphereSettingsStatus();toast('Filling missing route days in the background');});
  $('#soundVolume').addEventListener('input',event=>{soundVolume=Number(event.target.value);fieldAudio?.refresh();$('#soundVolumeValue').textContent=`${soundVolume}%`;localStorage.setItem('routeheat.soundVolume',String(soundVolume));});$('#testSound').addEventListener('click',event=>{if(!soundEnabled)return;fieldAudio?.repair(event);void playStopSound(null,true);});
  $('#settingsCloud').addEventListener('click',()=>{closeSettings();setTimeout(()=>$('#cloudBtn').click(),80);});$('#settingsExport').addEventListener('click',()=>routes().length?exportCsv(routes()):toast('No finished routes to export yet'));
  document.addEventListener('click',event=>{const button=event.target.closest('[data-neighborhood-action]');if(!button)return;const action=button.dataset.neighborhoodAction,routeId=button.dataset.routeId;if(action==='settings'){openSettings({revealAll:true});setTimeout(()=>{$('#settingsNeighborhoodSnapshot')?.focus();document.querySelector('.neighborhood-settings-section')?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});},80);}else if(action==='cloud')$('#cloudBtn')?.click();else if(action==='generate')requestNeighborhoodSnapshot(routeId);else if(action==='refresh')requestNeighborhoodSnapshot(routeId,{forceRefresh:true});else if(action==='remove')removeNeighborhoodSnapshot(routeId);});
  $('#resumeRecovery').addEventListener('click',()=>resumeRecoveredRoute(false));$('#discardRecovery').addEventListener('click',discardRecoveredRoute);
  $('#achievementCelebration').addEventListener('click',hideAchievementCelebration);
  $('#dismissDeliveryFeedback')?.addEventListener('click',hideDeliveryFeedback);
  $('#dismissConnectionGuidance')?.addEventListener('click',()=>{$('#connectionGuidanceBanner').hidden=true;});
  const modalFocusable='button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[contenteditable="true"],[tabindex]:not([tabindex="-1"])';
  const openModalStack=()=>[...document.querySelectorAll('.modal.open')].sort((a,b)=>(Number.parseInt(getComputedStyle(a).zIndex,10)||0)-(Number.parseInt(getComputedStyle(b).zIndex,10)||0));
  function syncModalIsolation(){const stack=openModalStack(),top=stack.at(-1),shell=$('.app-shell');document.body.classList.toggle('modal-scroll-locked',!!top);if(shell){if(shell.inert!==!!top)shell.inert=!!top;if(top){if(shell.getAttribute('aria-hidden')!=='true')shell.setAttribute('aria-hidden','true');}else if(shell.hasAttribute('aria-hidden'))shell.removeAttribute('aria-hidden');}document.querySelectorAll('.modal').forEach(modal=>{const inactive=!!top&&modal!==top,hidden=String(modal!==top);if(modal.inert!==inactive)modal.inert=inactive;if(modal.getAttribute('aria-hidden')!==hidden)modal.setAttribute('aria-hidden',hidden);});}
  pitStopsController=window.RouteHeatPitStops?.init({storage:localStorage,notify:toast,getPosition:()=>lastKnownPosition,requestPosition:()=>getPosition(false),getMaps:()=>[map,zoneMap,historyMap],addTiles:target=>addOpenStreetMapTiles(target),formatDistance:meters=>distanceUnits==='kilometers'?(meters<1000?Math.round(meters)+' m':(meters/1000).toFixed(1)+' km'):(meters<160?Math.round(meters*3.28084)+' ft':(meters/1609.344).toFixed(1)+' mi'),onChange:({raw})=>queueDurableCommit('pit-stops-change',{[PIT_STOPS_STORE]:raw},true)});
  const modalObserver=new MutationObserver(syncModalIsolation);document.querySelectorAll('.modal').forEach(modal=>modalObserver.observe(modal,{attributes:true,attributeFilter:['class']}));syncModalIsolation();
  document.addEventListener('keydown',event=>{if(event.key!=='Tab')return;const top=openModalStack().at(-1);if(!top)return;const focusable=[...top.querySelectorAll(modalFocusable)].filter(element=>element.getClientRects().length&&element.getAttribute('aria-hidden')!=='true');if(!focusable.length){event.preventDefault();return;}const first=focusable[0],last=focusable.at(-1),active=document.activeElement;if(event.shiftKey&&(active===first||!top.contains(active))){event.preventDefault();last.focus();}else if(!event.shiftKey&&(active===last||!top.contains(active))){event.preventDefault();first.focus();}});
  document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;const top=openModalStack().at(-1);if(top){switch(top.id){case'packagePickerModal':closePackagePicker();break;case'whatsNewModal':closeWhatsNew();break;case'routeScanModal':closeRouteScan();break;case'deliveryAreasModal':closeDeliveryAreas();break;case'deliveryYearModal':closeDeliveryYear();break;case'momentsModal':closeMoments();break;case'ghostRivalryModal':closeGhostRivalry();break;case'seasonsModal':closeSeasons();break;case'familyProfileModal':closeFamilyProfile();break;case'routeQualityModal':closeRouteQuality();break;case'backupImportModal':closeBackupImport();break;case'writerConflictModal':closeWriterConflict();break;case'familyModal':closeFamilyManager();break;case'stopLocationModal':closeStopLocation();break;case'ghostRunModal':closeGhostRun();break;case'reportModal':top.classList.contains('is-celebrating')?skipFinishReview():closeReport();break;case'routeModal':closeRouteDetail();break;case'restoreRouteModal':closeRestoreRoute();break;case'recentlyDeletedModal':closeRecentlyDeleted();break;case'mergeModal':closeMergeModal();break;case'rescueModal':closeRescueModal();break;case'routeToolsModal':closeRouteTools();break;case'rankRoadmapModal':closeRankRoadmap();break;case'awardDetailModal':closeAwardDetail();break;case'awardsModal':closeAwards();break;case'settingsModal':closeSettings();break;case'toteAnalyticsModal':closeToteAnalytics();break;case'multiStopModal':closeMultiStop();break;case'confirmModal':closeFinishConfirmation();break;case'goalModal':closeGoalSetup();break;case'deleteModal':closeDeleteConfirmation();break;case'cloudModal':$('#closeCloud').click();break;}return;}if($('#heatMapCard').classList.contains('map-fullscreen'))toggleHeatFullscreen(false);});
  function lifecycleRouteFlush(reason='lifecycle'){
    if(!route||routeFinishing||!ownsRouteForWrite())return false;if(route.driveExperience==='basic'){basicWatchGeneration++;window.RouteHeatBasicDetection?.reset(route);}cancelRouteConnectionProbe();window.RouteHeatDelays?.suspend(route);if(window.RouteHeatDelays)renderLongStopReasonPrompt();const now=Date.now(),detectionInProgress=!!detector.anchor&&['candidate','servicing'].includes(detector.phase);detector.foregroundGap=detectionInProgress;if(detectionInProgress){syncDetectorSession(now,'suspended');route.autoDetectionSession.requiresReview=true;}if(route.autoServiceSession){const serviceInProgress=!!route.autoServiceSession.anchor&&['candidate','servicing','suspended','needs-review'].includes(route.autoServiceSession.state);if(serviceInProgress){route.autoServiceSession.requiresReview=true;route.autoServiceSession.state='suspended';route.autoServiceSession.suspendedAt=now;}route.autoServiceSession.updatedAt=now;}saveActiveRoute(true,true,reason);return true;
  }
  window.RouteHeatNativeLifecycleFlush=reason=>lifecycleRouteFlush(normalizeBoundedText(reason,'native-lifecycle',64));
  window.addEventListener('beforeunload',()=>{lifecycleRouteFlush('before-unload');});
  window.addEventListener('pagehide',event=>{
    if(event.persisted||routeFinishing)return;
    // Flush first. Release only when the local draft was actually verified;
    // preserve a pending journal-only save if the mirror was out of space.
    if(!readOnlyUntilReload)lifecycleRouteFlush('page-hidden');
    try{if(readOnlyUntilReload||!route||latestActiveRaw&&localStorage.getItem(ACTIVE_ROUTE_STORE)===latestActiveRaw)releaseRouteWriter();}catch{}
  });
  const handleHeatViewportChange=()=>{if(zoneMap&&($('#heatView')?.classList.contains('active')||$('#heatMapCard')?.classList.contains('map-fullscreen')))settleHeatMapSize();};window.addEventListener('resize',handleHeatViewportChange,{passive:true});window.visualViewport?.addEventListener('resize',handleHeatViewportChange,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){hideDeliveryFeedback();lifecycleRouteFlush('visibility-hidden');return;}renderLive();if(route){if(route.autoDetectionSession||route.autoServiceSession)restoreDetectorFromRouteSession(true);ensureGpsWatch('visibility');heartbeatRouteWriter();renderAutoMultiArm();}else setTimeout(()=>resumeAutomaticAtmosphereQueue(),500);renderHealth();});window.addEventListener('pagehide',event=>{hideDeliveryFeedback();if(event.persisted)lifecycleRouteFlush('page-hidden');});window.addEventListener('pageshow',()=>{renderLive();if(route){if(route.autoDetectionSession||route.autoServiceSession)restoreDetectorFromRouteSession(true);ensureGpsWatch('pageshow');heartbeatRouteWriter();renderAutoMultiArm();}else setTimeout(()=>resumeAutomaticAtmosphereQueue(),500);});window.addEventListener('focus',()=>{if(route)heartbeatRouteWriter();});
  window.addEventListener('routeheat:native-resume',()=>{renderLive();if(route){if(route.autoDetectionSession||route.autoServiceSession)restoreDetectorFromRouteSession(true);ensureGpsWatch('native-resume');heartbeatRouteWriter();renderAutoMultiArm();renderHealth();}});
  const resumeHourlyRouteMoment=()=>{if(route&&document.visibilityState==='visible')setTimeout(maybeScheduleHourlyFeedback,250);};document.addEventListener('visibilitychange',resumeHourlyRouteMoment);window.addEventListener('pageshow',resumeHourlyRouteMoment);window.addEventListener('routeheat:native-resume',resumeHourlyRouteMoment);
  window.addEventListener('online',()=>{showConnectionGuidance(false);if(route)void probeRouteConnection(route.lastPosition,{force:true});else setTimeout(()=>resumeAutomaticAtmosphereQueue(),400);});window.addEventListener('offline',()=>{if(route){showConnectionGuidance(true);void probeRouteConnection(route.lastPosition,{force:true});}});
  window.addEventListener('routeheat:route-saved',event=>{if(['neighborhood','atmosphere'].includes(event.detail?.source))return;const changedId=event.detail?.route?.id;if(changedId)atmosphereAttemptedThisSession.delete(String(changedId));if(!route&&atmosphereEnabled)setTimeout(()=>resumeAutomaticAtmosphereQueue(),700);});
  window.addEventListener('storage',handleDriveAppearanceStorage);
  window.addEventListener('storage',event=>{if(practice)return;if(event.key===WRITER_STORE&&route){const writer=readRouteWriter();if(foreignWriterActive(writer)){writerBlocked=true;if(!writerQuiet&&!$('#writerConflictModal')?.classList.contains('open'))openWriterConflict(null,route.id);}else if(writer?.tabId===TAB_ID)writerBlocked=false;}if(DURABLE_STORAGE_KEYS.includes(event.key)){renderPendingSyncHealth();if(event.key===STORE&&!route)renderHistory();if(event.key===DELIVERY_FEEDBACK_STORE){deliveryFeedbackEnabled=event.newValue==='true';if(!deliveryFeedbackEnabled)hideDeliveryFeedback();syncSettingsUi();}if(event.key===NEIGHBORHOOD_SNAPSHOT_STORE){neighborhoodSnapshotEnabled=event.newValue==='true';if(!neighborhoodSnapshotEnabled){[...neighborhoodRequests.keys()].forEach(routeId=>window.dispatchEvent(new CustomEvent('routeheat:neighborhood-delete',{detail:{routeId,queued:false}})));neighborhoodRequests.clear();saveNeighborhoodPendingQueue([],'neighborhood-builds-canceled-elsewhere');}renderNeighborhoodSettingsStatus();renderOpenNeighborhoodCards();}if(event.key===ATMOSPHERE_ENABLED_STORE){atmosphereEnabled=event.newValue!=='false';renderAtmosphereSettingsStatus();renderOpenAtmosphereCards();if(atmosphereEnabled)setTimeout(()=>resumeAutomaticAtmosphereQueue(),300);}if(event.key===DELIVERY_AREAS_STORE){invalidateDeliveryAreaCaches();renderDeliveryAreasManager();renderHistory();renderLive();window.dispatchEvent(new CustomEvent('routeheat:delivery-areas-changed',{detail:{areas:deliveryAreaDefinitions(),reason:'storage'}}));}}});
  window.addEventListener('routeheat:cloud-merged',()=>{queueDurableCommit('cloud-merged',null,true);renderPendingSyncHealth();renderHistory();scheduleHeatMapRender();});
  window.addEventListener('routeheat:family-names-changed',()=>{queueDurableCommit('family-names');scheduleHeatMapRender();});
  window.addEventListener('routeheat:area-deletion-queue-changed',event=>{const raw=typeof event.detail?.raw==='string'?event.detail.raw:JSON.stringify(storedArray(DELIVERY_AREA_DELETIONS_STORE));queueDurableCommit('delivery-area-delete-queue',{[DELIVERY_AREA_DELETIONS_STORE]:raw},true);renderPendingSyncHealth();});
  window.addEventListener('routeheat:neighborhood-cloud-state',event=>{const detail=event.detail&&typeof event.detail==='object'?event.detail:{},allowed=new Set(['checking','ready','signed-out','offline','setup-error','error']),status=allowed.has(detail.status)?detail.status:'error';neighborhoodCloudState={status,message:normalizeBoundedText(detail.message,'',240)};renderNeighborhoodSettingsStatus();renderOpenNeighborhoodCards(null,{unbuiltOnly:true});});
  window.addEventListener('routeheat:neighborhood-delete-queue-changed',event=>{const raw=typeof event.detail?.raw==='string'?event.detail.raw:JSON.stringify(storedArray(NEIGHBORHOOD_DELETIONS_STORE));queueDurableCommit('neighborhood-delete-queue',{[NEIGHBORHOOD_DELETIONS_STORE]:raw},true);renderPendingSyncHealth();});
  window.addEventListener('routeheat:neighborhood-result',async event=>{
    const detail=event.detail&&typeof event.detail==='object'?event.detail:{},routeId=String(detail.routeId||''),pending=neighborhoodRequests.get(routeId);if(!routeId||pending?.status!=='loading'||!pending.requestId||String(detail.requestId||'')!==String(pending.requestId||''))return;
    if(!neighborhoodSnapshotEnabled){neighborhoodRequests.delete(routeId);return;}
    if(pending.resultReceived)return;pending.resultReceived=true;
    if(snapshotBusy()){
      snapshotProblem(routeId,'Snapshot paused. Retry in History between routes.');return;
    }
    if(detail.status!=='ready'){const message=normalizeBoundedText(detail.message,'Neighborhood Snapshot could not be built. Try again later.',240);neighborhoodRequests.set(routeId,{...pending,status:'error',message});if(['signed-out','offline','setup-error'].includes(detail.status))neighborhoodCloudState={status:detail.status,message};renderNeighborhoodSettingsStatus();renderOpenNeighborhoodCards(routeId);if(!pending.automatic)toast(message);return;}
    const snapshot=normalizeNeighborhoodSnapshot({...detail.snapshot,localFingerprint:pending.fingerprint});if(!snapshot){snapshotProblem(routeId,'The Neighborhood service returned an invalid result. The route was not changed.');if(!pending.automatic)toast('Invalid snapshot ignored · route unchanged');return;}if(snapshot.routeRevision==null||snapshot.routeRevision!==pending.revision||snapshot.routeUpdatedAt==null||snapshot.routeUpdatedAt!==pending.updatedAt){snapshotProblem(routeId,'Cloud still had a different route copy. Sync completed safely; retry the snapshot.');if(!pending.automatic)toast('Route changed in Cloud · retry snapshot');return;}
    const all=routes(),index=all.findIndex(saved=>String(saved.id)===routeId);if(index<0){neighborhoodRequests.delete(routeId);dequeueAutomaticNeighborhood(routeId);renderNeighborhoodSettingsStatus();return;}const saved=JSON.parse(JSON.stringify(all[index])),currentFingerprint=neighborhoodFingerprint(saved);if(currentFingerprint!==pending.fingerprint){snapshotProblem(routeId,'Route changed while the snapshot was building. Refresh to use the latest stops.');if(!pending.automatic)toast('Route changed · snapshot not applied');return;}saved.neighborhoodSnapshot=snapshot;saved.schemaVersion=4;all[index]=saved;
    const ok=await saveReportEnrichment(all,'neighborhood-snapshot',()=>neighborhoodSnapshotEnabled&&neighborhoodRequests.get(routeId)===pending).catch(()=>false);
    if(!ok){
      if(neighborhoodSnapshotEnabled){
        snapshotProblem(routeId,'Optional snapshot not saved. Check device space and retry in History between routes. This is not a stop-save warning.');
        if(!pending.automatic)toast('Snapshot not saved · check free space and retry later.');
      }
      return;
    }
    snapshotNotice='Snapshot saved. Your delivery counts and trail are unchanged.';
    neighborhoodRequests.delete(routeId);dequeueAutomaticNeighborhood(routeId);
    renderNeighborhoodSettingsStatus();renderOpenNeighborhoodCards(routeId);
    window.dispatchEvent(new CustomEvent('routeheat:route-saved',{detail:{route:saved,source:'neighborhood'}}));
    if(!pending.automatic)toast('Neighborhood Snapshot ready');
  });
  window.addEventListener('routeheat:cloud-deleted-routes',event=>{
    const detail=event.detail&&typeof event.detail==='object'?event.detail:{},payload=detail.payload??detail;
    const list=Array.isArray(payload)?payload:Array.isArray(payload?.routes)?payload.routes:Array.isArray(payload?.items)?payload.items:Array.isArray(payload?.candidates)?payload.candidates:null;
    if(list)cloudDeletedRoutes=list;
    const rawStatus=String(detail.status??payload?.status??'ready').replace(/([a-z])([A-Z])/g,'$1-$2').replace(/_/g,'-').toLowerCase();
    const allowed=new Set(['checking','ready','signed-out','offline','error']),status=allowed.has(rawStatus)?rawStatus:'ready',message=detail.message??payload?.message??'';
    recentlyDeletedCloudState={status,message:typeof message==='string'?message:''};
    if(status!=='checking')clearTimeout(recentlyDeletedRequestTimer);
    if($('#recentlyDeletedModal').classList.contains('open'))renderRecentlyDeleted();else updateRecentlyDeletedSummary();
  });
  const colorScheme=matchMedia('(prefers-color-scheme:light)');if(colorScheme.addEventListener)colorScheme.addEventListener('change',()=>{if(themePreference==='auto')applyTheme();});
  try{setupMoments();}catch{console.warn('Route Moments unavailable. Tracking remains active.');}
  durableStorageInit=initDurableStorage();window.RouteHeatStorageReady=durableStorageInit;window.RouteHeatHistory=Object.freeze({backgroundDelay,isMutating:()=>historyMutationInProgress,ready:()=>durableStorageInit,read:()=>cloneRouteData(routes()),fingerprint:()=>JSON.stringify(routes()),replace:replaceCloudRouteHistory});
  const experienceBusy=()=>!!(route||routeFinishing||pendingRecoveryRoute||historyMutationInProgress||!durableStorageReady);
  function primeIdlePro(){if(!experienceBusy()&&window.RouteHeatBasicDrive?.effective(null)!=='basic'){getPosition(false);scheduleInitialLiveMap();}}
  window.RouteHeatBasicDrive?.init({busy:experienceBusy,paint:renderLive,closeSettings,start:startBasicRoute,pause:togglePause,finish:askFinish,primeIdlePro});
  function dismissLaunch(){const splash=$('#launchScreen');if(!splash)return;backgroundAfter=performance.now()+10000;splash.classList.add('hide');setTimeout(()=>splash.remove(),220);}
  function renderAreaSettingsCount(){const n=deliveryAreaDefinitions().length;$('#deliveryAreaSettingsSummary').textContent=n?`${n} saved Area${n===1?'':'s'} · protected on this device`:'No Delivery Areas yet';}
  async function bootstrap(){await durableStorageInit;runMoment('hydrate');pitStopsController?.refresh();driveAppearance=readDriveAppearance();autoMode=AUTO_MODES.has(localStorage.getItem(AUTO_MODE_STORE))?localStorage.getItem(AUTO_MODE_STORE):autoMode;autoEnabled=autoMode!=='off';driveMode=['standard','pro'].includes(localStorage.getItem(DRIVE_MODE_STORE))?localStorage.getItem(DRIVE_MODE_STORE):driveMode;deliveryFeedbackEnabled=localStorage.getItem(DELIVERY_FEEDBACK_STORE)!=='false';atmosphereEnabled=localStorage.getItem(ATMOSPHERE_ENABLED_STORE)!=='false';document.body.dataset.activeView=document.querySelector('.view.active')?.id||'liveView';document.body.classList.toggle('drive-view-active',document.body.dataset.activeView==='driveView');applyTheme();applyDriveMode();applyDriveAppearance();renderAutoTrainingStatus();renderRouteContextTags();renderAreaSettingsCount();renderLive();renderHealth();initBatteryHealth();await offerRouteRecovery();setInterval(renderHealth,5000);setInterval(()=>resumeAutomaticAtmosphereQueue(),300000);dismissLaunch();window.RouteHeatBasicDrive?.boot();if(practice){window.RouteHeatBasicDrive?.goDrive();openGoalSetup();return;}if(!$('#experienceChoice').open)primeIdlePro();setTimeout(()=>resumeAutomaticAtmosphereQueue(),1800);}
  bootstrap().catch(()=>{setDurableStorageStatus({state:'degraded',backend:'localStorage',message:'Started with local device storage'});document.body.dataset.activeView=document.querySelector('.view.active')?.id||'liveView';applyTheme();applyDriveMode();applyDriveAppearance();renderAreaSettingsCount();renderLive();void offerRouteRecovery().finally(()=>{dismissLaunch();window.RouteHeatBasicDrive?.boot();if(!$('#experienceChoice').open)primeIdlePro();});});
  // The local app is initialized above. Offline preparation should not wait
  // for optional cloud scripts, map tiles or the window's load event.
  if(!practice&&'serviceWorker' in navigator)void registerRouteHeatServiceWorker();
})();
