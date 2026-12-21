const CACHE = 'routeheat-v1200-r1';
const APP = [
  "./index.html",
  "./privacy.html",
  "./recovery.html",
  "./manifest.webmanifest",
  "./assets/practice.js?v=12.0.0-r1",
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
  "./assets/calendar-summary.css?v=12.0.0-r1",
  "./assets/polish-910.css?v=10.2.0-r2",
  "./assets/timeline-910.css?v=10.2.0-r2",
  "./assets/drive-controls-920.css?v=10.2.0-r2",
  "./assets/atlas-1000.css?v=12.0.0-r1",
  "./assets/drive-1000.css?v=12.0.0-r1",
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
  "./assets/routeheat-package-insights.js?v=12.0.0-r1",
  "./assets/routeheat-customize.js?v=11.2.1-r1",
  "./assets/routeheat-day-summary.js?v=10.2.0-r2",
  "./assets/routeheat-atlas-focus.js?v=10.2.0-r2",
  "./assets/routeheat-timeline.js?v=10.2.0-r2",
  "./assets/routeheat-projections.js?v=10.2.0-r2",
  "./assets/routeheat-drive-grid.js?v=10.2.0-r2",
  "./assets/routeheat-drive-viewport.js?v=10.2.0-r2",
  "./assets/routeheat-drive-controls.js?v=12.0.0-r1",
  "./assets/routeheat-tote-sound.js?v=12.0.0-r1",
  "./assets/drive-1020.css?v=10.2.1-r1",
  "./assets/routeheat-drive-1020.js?v=12.0.0-r1",
  "./assets/precision-1100.css?v=12.0.0-r1",
  "./assets/shift-receipt-1100.css?v=12.0.0-r1",
  "./assets/routeheat-action-1100.js?v=12.0.0-r1",
  "./assets/shift-receipt-1100.js?v=12.0.0-r1",
  "./assets/drive-craft-1110.css?v=12.0.0-r1",
  "./assets/drive-info-1110.css?v=12.0.0-r1",
  "./assets/routeheat-layout-library-1110.css?v=11.1.0-r1",
  "./assets/routeheat-layout-library-1110.js?v=12.0.0-r1",
  "./assets/routeheat-nav-1111.css?v=12.0.0-r1",
  "./assets/pace-instrument-1111.css?v=12.0.0-r1",
  "./assets/routeheat-stop-times-1111.css?v=11.1.1-r1",
  "./assets/launch-1111.css?v=12.0.0-r1",
  "./assets/launch-1111.js?v=12.0.0-r1",
  "./assets/routeheat-stop-times-1111.js?v=11.1.2-r1",
  "./assets/vendor/supabase-2.112.3/supabase.js",
  "./assets/audio-settings-1112.css?v=11.1.2-r1",
  "./assets/routeheat-audio-1112.js?v=11.2.1-r1",
  "./assets/routeheat-hourly-1112.js?v=11.1.2-r1",
  "./assets/pace-ribbon-1113.js?v=12.0.0-r1",
  "./assets/basic-detection-1120.js?v=11.2.0-r1",
  "./assets/basic-drive-1120.js?v=12.0.0-r1",
  "./assets/route-moments-1120.js?v=11.2.0-r1",
  "./assets/moment-art.js?v=12.0.0-r1",
  "./assets/moment-facts.js?v=12.0.0-r1",
  "./assets/moments-studio.js?v=12.0.0-r1",
  "./assets/release-check-1120.js?v=11.2.1-r1",
  "./assets/routeheat-hourly-1112.css?v=11.1.2-r1",
  "./assets/pace-ribbon-1113.css?v=12.0.0-r1",
  "./assets/basic-drive-1120.css?v=12.0.0-r1",
  "./assets/route-moments-1120.css?v=12.0.0-r1",
  "./assets/app.js?v=12.0.0-r1",
  "./assets/cloud.js?v=12.0.0-r1",
  "./assets/routeheat-storage.js?v=12.0.0-r1",
  "./assets/vendor/leaflet/images/layers.png",
  "./assets/vendor/leaflet/images/layers-2x.png",
  "./assets/vendor/leaflet/images/marker-icon.png",
  "./assets/vendor/leaflet/images/marker-icon-2x.png",
  "./assets/vendor/leaflet/images/marker-shadow.png"
];
const STATIC_DESTINATIONS = new Set(['style', 'script', 'image', 'font', 'manifest']);
// Update these values alongside the cache name for the next release.
// Normalize text line endings so a Windows checkout and Pages agree.
const RELEASE_DIGESTS = {
  "./index.html": "ea51198c4847263f307bbb3c6ad9b420c7d1ca0d973d6d335f08efe4c9e7c863",
  "./privacy.html": "2f9f6b5fe1c477a5882285ced4ba5d5bd176104fee94836a80f07657524184de",
  "./recovery.html": "cf6648815d585fae0258d96c8f9862c6371fce5752e1e99bbc276c7c0d1ccafc",
  "./manifest.webmanifest": "082c4b3c728fa14bffe3c411bfa10f921b0ce28081e20b829eb5441e41910f6c",
  "./assets/practice.js?v=12.0.0-r1": "a3e247fd485860e35d37f8ccf1adfc34bafcbdedd46838400693cf5afab9b5f3",
  "./assets/icon-192-v4.png": "d068912e2870a888e11c7cd1f6fe3f497200f3535fc56759905a51b427d8cf08",
  "./assets/icon-512-v4.png": "fe9685f5432ef2b2d68a629d6c06d51a56b3e9f784c9a1b9b172eefa5d28bb34",
  "./assets/vendor/leaflet/leaflet.css?v=1.9.4-rh700": "337bfca5cabd03b39815b2700febe2b3b7edf55921c59cd49f88ecb328212303",
  "./assets/route-delays.css?v=10.2.0-r2": "d730af938b82c7728de699c1d43d6c25ce8759b54bb1877ce84621884aff4649",
  "./assets/styles.css?v=10.2.0-r2": "27661bcfc3993607b70bd6d5c9e2c8129006f43df0dd0ebf3242a082547b30b6",
  "./assets/routeheat-7.css?v=10.2.0-r2": "e8ee2a07c5d78ec1682961e36bf3f527907c02f748c3dc22a3313f715a36540a",
  "./assets/routeheat-8.css?v=10.2.0-r2": "8ac652dade22a176402f7f2384409fbcdd0b3bdcce76c9d00c9094ecdb0c4da3",
  "./assets/routeheat-themes-9.css?v=10.2.0-r2": "0c04ddc4c7830285c20bdc070a3c05847458dcacafb177e6cf3f5f5950143199",
  "./assets/drive-studio.css?v=11.1.3-r1": "437a37e58ca45461d78cea8fbfc46a1916ed7818d391b47fb5f2405ac6783a22",
  "./assets/package-controls.css?v=10.2.0-r2": "1616d56e2af3a360f93d847e2575777b62daa078b93891987050f4d482324ebc",
  "./assets/package-insights.css?v=10.2.0-r2": "d3979d2776e9862cd2abc98ce06dd5478648f0781fb15eb6e75f465bf1c8991c",
  "./assets/pitstops.css?v=10.2.0-r2": "161dbc05307bd4f30a6ba70e43afd7143e891773853c866e2db4f8f4026eed82",
  "./assets/route-atmosphere-910.css?v=10.2.0-r2": "4bb717f7ebd509c40e491d64c5ac1e5d9799f825d055041282a848020459f621",
  "./assets/calendar-summary.css?v=12.0.0-r1": "767dd1d00521ea1897ef116e0c1216f5fce47cee9a26e3d27225ea2fe0c0b981",
  "./assets/polish-910.css?v=10.2.0-r2": "d07fcc72548dd68e1ba059c804c45be943e8a757a0292f934517c04a323108c0",
  "./assets/timeline-910.css?v=10.2.0-r2": "11bca1e6a759587987516132c0833a72863899061249b557e49af478670a4de2",
  "./assets/drive-controls-920.css?v=10.2.0-r2": "707d7b944853a000e19e16b1656d2aa30195ea443f2cb0c6e8726c8348da035c",
  "./assets/atlas-1000.css?v=12.0.0-r1": "870b00d9a2e382baa83a0cd0d832db3ead1ff1f9c36ff1e339fce48fa2f6e34b",
  "./assets/drive-1000.css?v=12.0.0-r1": "420c351b6cea73f74c5a802212a8ba267189d7c8719294f3db16a3b036833744",
  "./assets/drive-1010.css?v=10.2.0-r2": "69813be2f4ac37387d7c36fe353ab25b290ba3ef8d0fb289b0f428afe859c1ae",
  "./assets/vendor/leaflet/leaflet.js?v=1.9.4-rh700": "db49d009c841f5ca34a888c96511ae936fd9f5533e90d8b2c4d57596f4e5641a",
  "./assets/vendor/leaflet/leaflet-heat.js?v=0.2.0-rh700": "238979465096ca6b020f1172084ccf7a56cc66832a12af864a64318cbbbda178",
  "./assets/supabase-config.js?v=10.2.0-r2": "7938ef063f0afa952ec5e83542231bbe9d698257b3e9834477223c9bf4d2df4f",
  "./assets/route-atmosphere.js?v=10.2.0-r2": "3a3fdd236c270ad186c6ac33243eb644f7a131da23f6821cd98a1a50543d254c",
  "./assets/routeheat-pitstops.js?v=10.2.0-r2": "f97e3d3f9d2e6fb01aa0d86f2676165d0fbf19531e57c532b38caec8e56bd86b",
  "./assets/route-intake.js?v=10.2.0-r2": "d51fbc2577b693e94e248b2a647410a964faeda71ec51d99c4149d37ae5789f1",
  "./assets/pace-orchestra.js?v=10.2.0-r2": "2df19bc25b9cc058480c356a7b169d5183d742f10b8d4083383c2da5f56c0593",
  "./assets/route-delays.js?v=11.1.2-r1": "db9e301a06768d8ae79e8f58f9458fd4cee986d3dc68df970924b5a968a0fcd8",
  "./assets/routeheat-packages.js?v=10.2.0-r2": "0069e58db0d891330d71fa818e809b4edfc8ef1d77ab81aaddd7d1b8ef61e78c",
  "./assets/routeheat-package-insights.js?v=12.0.0-r1": "4340cd2c20200329088f48a05a1ffa11341fccfbfb6e1d04e48fd3d7a664678c",
  "./assets/routeheat-customize.js?v=11.2.1-r1": "ebab2a20ace7ec523423f054639fd566924abb64cb132d16522a6d47fb0a2e69",
  "./assets/routeheat-day-summary.js?v=10.2.0-r2": "e7dc900e4522a82e7b74073765cd0646d75ee645282e76a55108be295b75228c",
  "./assets/routeheat-atlas-focus.js?v=10.2.0-r2": "f3ebbc3d3bde4a2a790f9711f6b5f19c87a4ed51ba86ccd40c81b4bee5f80ed1",
  "./assets/routeheat-timeline.js?v=10.2.0-r2": "d38349dfc1fb0f1b6c093acee8af668ee0851470f03e5fd195d852ac3f67bc46",
  "./assets/routeheat-projections.js?v=10.2.0-r2": "40ed3221b93c77c3e9702ccf79c09eba3ac575ea80f7d59acc72826ee1fb281c",
  "./assets/routeheat-drive-grid.js?v=10.2.0-r2": "2d0a2e6ddb005dce3101b56e618cb853fbce191f3bf06aa156c676aee88f1f52",
  "./assets/routeheat-drive-viewport.js?v=10.2.0-r2": "d3c0b2c570ee7c73f8394b21a936e962ef7fbcde27f6ce3facb1fa077cdb67d7",
  "./assets/routeheat-drive-controls.js?v=12.0.0-r1": "ecff39e36f2c0f468ff9372bce6430431db0340e79dd52ca7b5e7a3915944918",
  "./assets/routeheat-tote-sound.js?v=12.0.0-r1": "c4600d48557893cba60f51186ce7db93bc4cbd1dbe0d5b220bd63a721a940afb",
  "./assets/drive-1020.css?v=10.2.1-r1": "2741d51aa6d0856c528ddbb6fb7b33cc280f50629da8992f0b2d23120fee1591",
  "./assets/routeheat-drive-1020.js?v=12.0.0-r1": "c0cd238eea38599b6e3abb608c1db035744bc1a3c89ef33ca6e408bf7a01715c",
  "./assets/precision-1100.css?v=12.0.0-r1": "5250214279e32332996ef0e679dc8b0320020f91114d0507b787c950edb763de",
  "./assets/shift-receipt-1100.css?v=12.0.0-r1": "e79214ac1d38e3f410f97dab903a196c361ac65d398c432c079858c33810548d",
  "./assets/routeheat-action-1100.js?v=12.0.0-r1": "08279b340b8a03dd6ca38c622f240dfd9daa5a943cf7c4523863fa6b3465ab8a",
  "./assets/shift-receipt-1100.js?v=12.0.0-r1": "a3bc40cea97b95ea72708fe8424d567990e3244535a0d43468c195c190e92199",
  "./assets/drive-craft-1110.css?v=12.0.0-r1": "e9b55073fcaabf25ed56590f0abfc2060665cfe434024b3ef1ad07c4c7b75e5f",
  "./assets/drive-info-1110.css?v=12.0.0-r1": "3dd96caf9b94c65e7ec6a83ed0b16029c0d58f2a65925934cf66ff23f4fd122d",
  "./assets/routeheat-layout-library-1110.css?v=11.1.0-r1": "1de014174cf6e0fffaea2ea174e3145b14d0af37b940727f77c09acfd2a63da9",
  "./assets/routeheat-layout-library-1110.js?v=12.0.0-r1": "e499198c7323982f30fd45750f5318921a03ebfe3f2603078a9a7e65aba41c5b",
  "./assets/routeheat-nav-1111.css?v=12.0.0-r1": "b854fd7b3f7b642ee7681afb61734d64436229b5d9bbb1010f605a4bf2785f5a",
  "./assets/pace-instrument-1111.css?v=12.0.0-r1": "e7115f71d34511b2146e79992d950f7e5878716ccf26859096db2126d686ffba",
  "./assets/routeheat-stop-times-1111.css?v=11.1.1-r1": "6203852af1c0666e2881ffe51ed5f9f5928c1826800b9a5013668adecc06e6f3",
  "./assets/launch-1111.css?v=12.0.0-r1": "98d38dce6feea9d75c0f2ccb014b02f11ae487088de4c554d7db286b5d0963a4",
  "./assets/launch-1111.js?v=12.0.0-r1": "64aaf76d49814ee1887dca76a440f7cbec055ba5d87ef31a62981be2013ed863",
  "./assets/routeheat-stop-times-1111.js?v=11.1.2-r1": "7600f1d405bcee7a5ec344b4faa084a4bee1680791c43a6b40cac627575e9324",
  "./assets/vendor/supabase-2.112.3/supabase.js": "ec004176d101aec77aeef266aa1c94411287fe2039c65ea5f6c72f5e14b3847d",
  "./assets/audio-settings-1112.css?v=11.1.2-r1": "c8cb18e00d1483720706c2ce1dd9b3a8c67fa5f9aa05782a9b93b24daf601cf7",
  "./assets/routeheat-audio-1112.js?v=11.2.1-r1": "b55db8d7dd089e7bb31d8ade8386d66736832a402a93df3af00aa00e507bad97",
  "./assets/routeheat-hourly-1112.js?v=11.1.2-r1": "890a6a930e6953e6c5a1a83be4ea74db43f81dba5c97df7db4baf0508691c2f2",
  "./assets/pace-ribbon-1113.js?v=12.0.0-r1": "11e07aef4d711c019061200de2aae4d4eaeaad028efd2322a15b46bf39fb762f",
  "./assets/basic-detection-1120.js?v=11.2.0-r1": "3985388161a74591fdc8e3b6ee2212f64849c3efc45bc9d0ea9132c2028fddda",
  "./assets/basic-drive-1120.js?v=12.0.0-r1": "b0e36e069e1b0be46f0a9b02a8619c13ca143afa396804d7a52f6078db348777",
  "./assets/route-moments-1120.js?v=11.2.0-r1": "11545b14592026e5ee2ccf296418f705b38c211f746fbaa23798ce694ca0d33e",
  "./assets/moment-art.js?v=12.0.0-r1": "3a0e05083d6fc9eaeea69eb5521e85cd792e2d64bee3bcd4c3e7e258be0af810",
  "./assets/moment-facts.js?v=12.0.0-r1": "2687e14caf4cb5becad4498bc36037b8bbf6319e36ed6f94757c085ab2a986c8",
  "./assets/moments-studio.js?v=12.0.0-r1": "ccc79f9d54b12b955bb5b4af5957d999bbd45985872cb7d2e0eb69778548189b",
  "./assets/release-check-1120.js?v=11.2.1-r1": "279cb56a077a926c8297b3f5b59f18b7b4e721e11c07bf9b7a9e12906c01eacb",
  "./assets/routeheat-hourly-1112.css?v=11.1.2-r1": "429ad710f39d6d1dab07dff64d74048efc32710792b41438813915e00d3d0318",
  "./assets/pace-ribbon-1113.css?v=12.0.0-r1": "eaaa102584ce75ede1c5be538aecffe52578c406871f78b7ca1356a18c56f609",
  "./assets/basic-drive-1120.css?v=12.0.0-r1": "a34603c651b2f0d0faf40db6b5c076f1363786b92ba623ce9e1c3ade383e46a6",
  "./assets/route-moments-1120.css?v=12.0.0-r1": "2f6166711cc810444e62e3f5e480bc18581c493c09b0330f18ab9497dbc1b56c",
  "./assets/app.js?v=12.0.0-r1": "2c332da5a952dd9fac9dba4bf5a7749f57fd0f666659872bd9d159a41f5ff0ad",
  "./assets/cloud.js?v=12.0.0-r1": "163992122069b29f464ac3d17d6113415d4cdbeea816a0bcb6d7ae438952bc9d",
  "./assets/routeheat-storage.js?v=12.0.0-r1": "2b4b9ac70f7d05cd0c193654e9692ec5e566a75a796bcbdc0f0c0f12a9d1124f",
  "./assets/vendor/leaflet/images/layers.png": "1dbbe9d028e292f36fcba8f8b3a28d5e8932754fc2215b9ac69e4cdecf5107c6",
  "./assets/vendor/leaflet/images/layers-2x.png": "066daca850d8ffbef007af00b06eac0015728dee279c51f3cb6c716df7c42edf",
  "./assets/vendor/leaflet/images/marker-icon.png": "574c3a5cca85f4114085b6841596d62f00d7c892c7b03f28cbfa301deb1dc437",
  "./assets/vendor/leaflet/images/marker-icon-2x.png": "00179c4c1ee830d3a108412ae0d294f55776cfeb085c60129a39aa6fc4ae2528",
  "./assets/vendor/leaflet/images/marker-shadow.png": "264f5c640339f042dd729062cfc04c17f8ea0f29882b538e3848ed8f10edb4da"
};
const SHELL_URLS = new Set(APP.map(entry=>new URL(entry,self.location.href).href));
async function verifyRelease(cache){
  const encoder=new TextEncoder();
  for(const entry of APP){
    const response=await cache.match(entry);
    if(!response?.ok)throw Error('Missing offline asset: '+entry);
    const bytes=/\.png$/i.test(entry)?await response.arrayBuffer():
      encoder.encode((await response.text()).replace(/\r\n/g,'\n'));
    const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    const actual=Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('');
    if(actual!==RELEASE_DIGESTS[entry])throw Error('Mixed offline asset: '+entry);
  }
}

async function precacheAndVerify(cache,paths) {
  // Dashboards can see mixed files during a multi-commit upload or CDN rollover.
  // Never promote a new worker with an old home screen or app bundle.
  if(paths.length)await cache.addAll(paths.map(p=>new Request(new URL(p,self.location.href),{cache:'reload'})));
  for(const [path,expected] of [['./index.html','<meta name="routeheat-release" content="12.0.0">'],['./assets/app.js?v=12.0.0-r1','/* RouteHeat web build 12.0.0 */']]){
    const response=await cache.match(path),reader=response?.body?.getReader();
    if(!reader)throw Error('No verified RouteHeat shell: '+path);
    const decoder=new TextDecoder();let prefix='';
    try{while(prefix.length<512&&!prefix.includes(expected)){const {value,done}=await reader.read();if(done)break;prefix+=decoder.decode(value.subarray(0,512-prefix.length),{stream:true});}}
    finally{void reader.cancel().catch(()=>{});}
    if(!prefix.includes(expected))throw Error('Incomplete RouteHeat web deployment: '+path);
  }
  await verifyRelease(cache);
}
async function prepareShell() {
  const next=await caches.open(CACHE),priorName='routeheat-v1122-r1';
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

  if (!STATIC_DESTINATIONS.has(request.destination)||!SHELL_URLS.has(request.url)) return;

  event.respondWith(
    caches.open(CACHE).then(async cache => {
      const cached = await cache.match(request);
      if (cached) return cached;
      return fetch(request);
    })
  );
});
