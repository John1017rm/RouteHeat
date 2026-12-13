const CACHE = 'routeheat-v1122-r1';
const APP = [
  "./index.html",
  "./privacy.html",
  "./recovery.html",
  "./manifest.webmanifest",
  "./assets/icon-192-v4.png",
  "./assets/icon-512-v4.png",
  "./assets/vendor/leaflet/leaflet.css?v=1.9.4-rh700",
  "./assets/route-delays.css?v=10.2.0-r2",
  "./assets/styles.css?v=10.2.0-r2",
  "./assets/routeheat-7.css?v=10.2.0-r2",
  "./assets/routeheat-8.css?v=10.2.0-r2",
  "./assets/routeheat-themes-9.css?v=10.2.0-r2",
  "./assets/drive-studio.css?v=11.1.3-r1",
  "./assets/package-controls.css?v=10.2.0-r2",
  "./assets/package-insights.css?v=10.2.0-r2",
  "./assets/pitstops.css?v=10.2.0-r2",
  "./assets/route-atmosphere-910.css?v=10.2.0-r2",
  "./assets/calendar-summary.css?v=10.2.0-r2",
  "./assets/polish-910.css?v=10.2.0-r2",
  "./assets/timeline-910.css?v=10.2.0-r2",
  "./assets/drive-controls-920.css?v=10.2.0-r2",
  "./assets/atlas-1000.css?v=10.2.0-r2",
  "./assets/drive-1000.css?v=10.2.0-r2",
  "./assets/drive-1010.css?v=10.2.0-r2",
  "./assets/vendor/leaflet/leaflet.js?v=1.9.4-rh700",
  "./assets/vendor/leaflet/leaflet-heat.js?v=0.2.0-rh700",
  "./assets/supabase-config.js?v=10.2.0-r2",
  "./assets/route-atmosphere.js?v=10.2.0-r2",
  "./assets/routeheat-pitstops.js?v=10.2.0-r2",
  "./assets/route-intake.js?v=10.2.0-r2",
  "./assets/pace-orchestra.js?v=10.2.0-r2",
  "./assets/route-delays.js?v=11.1.2-r1",
  "./assets/routeheat-packages.js?v=10.2.0-r2",
  "./assets/routeheat-package-insights.js?v=11.2.2-r1",
  "./assets/routeheat-customize.js?v=11.2.1-r1",
  "./assets/routeheat-day-summary.js?v=10.2.0-r2",
  "./assets/routeheat-atlas-focus.js?v=10.2.0-r2",
  "./assets/routeheat-timeline.js?v=10.2.0-r2",
  "./assets/routeheat-projections.js?v=10.2.0-r2",
  "./assets/routeheat-drive-grid.js?v=10.2.0-r2",
  "./assets/routeheat-drive-viewport.js?v=10.2.0-r2",
  "./assets/routeheat-drive-controls.js?v=11.2.1-r1",
  "./assets/routeheat-tote-sound.js?v=10.2.0-r2",
  "./assets/drive-1020.css?v=10.2.1-r1",
  "./assets/routeheat-drive-1020.js?v=11.1.2-r1",
  "./assets/precision-1100.css?v=11.0.0-r1",
  "./assets/shift-receipt-1100.css?v=11.0.0-r1",
  "./assets/routeheat-action-1100.js?v=11.0.0-r1",
  "./assets/shift-receipt-1100.js?v=11.0.0-r1",
  "./assets/drive-craft-1110.css?v=11.2.2-r1",
  "./assets/drive-info-1110.css?v=11.1.0-r1",
  "./assets/routeheat-layout-library-1110.css?v=11.1.0-r1",
  "./assets/routeheat-layout-library-1110.js?v=11.1.0-r1",
  "./assets/routeheat-nav-1111.css?v=11.2.2-r1",
  "./assets/pace-instrument-1111.css?v=11.1.1-r1",
  "./assets/routeheat-stop-times-1111.css?v=11.1.1-r1",
  "./assets/launch-1111.css?v=11.1.1-r1",
  "./assets/launch-1111.js?v=11.2.2-r1",
  "./assets/routeheat-stop-times-1111.js?v=11.1.2-r1",
  "./assets/vendor/supabase-2.112.3/supabase.js",
  "./assets/audio-settings-1112.css?v=11.1.2-r1",
  "./assets/routeheat-audio-1112.js?v=11.2.1-r1",
  "./assets/routeheat-hourly-1112.js?v=11.1.2-r1",
  "./assets/pace-ribbon-1113.js?v=11.2.0-r1",
  "./assets/basic-detection-1120.js?v=11.2.0-r1",
  "./assets/basic-drive-1120.js?v=11.2.1-r1",
  "./assets/route-moments-1120.js?v=11.2.0-r1",
  "./assets/release-check-1120.js?v=11.2.1-r1",
  "./assets/routeheat-hourly-1112.css?v=11.1.2-r1",
  "./assets/pace-ribbon-1113.css?v=11.2.0-r1",
  "./assets/basic-drive-1120.css?v=11.2.0-r1",
  "./assets/route-moments-1120.css?v=11.2.0-r1",
  "./assets/app.js?v=11.2.2-r1",
  "./assets/cloud.js?v=11.2.2-r1",
  "./assets/routeheat-storage.js?v=11.2.2-r1",
  "./assets/vendor/leaflet/images/layers.png",
  "./assets/vendor/leaflet/images/layers-2x.png",
  "./assets/vendor/leaflet/images/marker-icon.png",
  "./assets/vendor/leaflet/images/marker-icon-2x.png",
  "./assets/vendor/leaflet/images/marker-shadow.png"
];
const STATIC_DESTINATIONS = new Set(['style', 'script', 'image', 'font', 'manifest']);

async function precacheAndVerify(cache,paths) {
  // Dashboards can see mixed files during a multi-commit upload or CDN rollover.
  // Never promote a new worker with an old home screen or app bundle.
  if(paths.length)await cache.addAll(paths.map(p=>new Request(new URL(p,self.location.href),{cache:'reload'})));
  for(const [path,expected] of [['./index.html','<meta name="routeheat-release" content="11.2.2">'],['./assets/app.js?v=11.2.2-r1','/* RouteHeat web build 11.2.2 */']]){
    const response=await cache.match(path),reader=response?.body?.getReader();
    if(!reader)throw Error('No verified RouteHeat shell: '+path);
    const decoder=new TextDecoder();let prefix='';
    try{while(prefix.length<512&&!prefix.includes(expected)){const {value,done}=await reader.read();if(done)break;prefix+=decoder.decode(value.subarray(0,512-prefix.length),{stream:true});}}
    finally{void reader.cancel().catch(()=>{});}
    if(!prefix.includes(expected))throw Error('Incomplete RouteHeat web deployment: '+path);
  }
}
async function prepareShell() {
  const next=await caches.open(CACHE),priorName='routeheat-v1121-r1';
  // Only trust an exact *versioned URL* in this app's previous complete
  // shell. Never reuse HTML, manifest, unversioned icons, or newer code by name.
  if(!(await caches.has(priorName))){await precacheAndVerify(next,APP);return;}
  const prior=await caches.open(priorName),fetchList=[];
  for(const entry of APP){
    const url=new URL(entry,self.location.href);
    if(entry.startsWith('./assets/') && url.searchParams.has('v')){
      const hit=await prior.match(url.href);
      if(hit?.ok){await next.put(url.href,hit);continue;}
    }
    fetchList.push(entry);
  }
  // An unavailable required file still fails installation. The previous
  // active worker and its cache keep serving the complete older release.
  await precacheAndVerify(next,fetchList);
}
self.addEventListener('install', event => {event.waitUntil(prepareShell());});

self.addEventListener('message', event => {
  // A browser-assigned client ID identifies a document, unlike sessionStorage
  // (duplicating a tab can clone that). No route data or network traffic.
  if(event.data?.type==='RH_WRITER_CLIENT'&&event.source?.type==='window'&&event.ports[0]){
    const source=event.source,scope=self.registration.scope;
    if(!source.url.startsWith(scope))return;
    event.waitUntil((async()=>{
      const prior=event.data.prior;
      const client=typeof prior==='string'&&prior?await self.clients.get(prior):null;
      event.ports[0].postMessage({self:source.id,priorPresent:!!client});
    })());
    return;
  }
  // Old shells flush on a short timeout, even during a shift. Do not honor
  // their unguarded messages. Closing every window still promotes normally.
  if (event.data?.type !== 'SKIP_WAITING' || event.data?.betweenRoutes !== true) return;
  event.waitUntil((async () => {
    const scope = self.registration.scope;
    const windows = (await self.clients.matchAll({type:'window',includeUncontrolled:true}))
      .filter(client => client.url.startsWith(scope));
    if(windows.length === 1 && windows[0].id === event.source?.id) await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => /^routeheat-v\d+-r\d+$/.test(key) && key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    // Install precaches each complete release. The current worker must serve
    // its matching shell immediately, even on a slow connection. Policy and
    // emergency recovery remain distinct pages; unknown paths stay network-only.
    const root = new URL('./', self.location.href).pathname;
    const page = url.pathname === root || url.pathname === root+'index.html' ? './index.html'
      : url.pathname === root+'privacy.html' ? './privacy.html'
      : url.pathname === root+'recovery.html' ? './recovery.html' : null;
    if (page) event.respondWith(caches.open(CACHE).then(cache=>cache.match(page)).then(hit=>hit||fetch(request)));
    return;
  }

  if (!STATIC_DESTINATIONS.has(request.destination)) return;

  event.respondWith(
    caches.open(CACHE).then(async cache => {
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) event.waitUntil(cache.put(request,response.clone()).catch(()=>{}));
      return response;
    })
  );
});
