// Only non-sensitive appearance and feedback choices cross into a practice session.
// No reference to the real route store, Cloud or the journal is exposed to the trainer.
(() => {
  if(new URLSearchParams(location.search).get('practice')!=='1')return;
  const memory=()=>{
    const data=new Map();
    return Object.freeze({
      getItem:key=>data.get(String(key))??null,
      setItem:(key,v)=>{data.set(String(key),String(v));},
      removeItem:key=>{data.delete(String(key));},
      key:i=>Array.from(data.keys())[i]??null,
      get length(){return data.size;}
    });
  };
  const local=memory(),session=memory();
  for(const suffix of ['theme','appTheme.v1','units','sound','soundVolume','soundProfile','vibration',
    'driveMode.v1','driveAppearance.v1','layoutLibrary.v1','deliveryFeedback.enabled.v1','moments.v12']){
    const key='routeheat.'+suffix;
    try{const v=window.localStorage.getItem(key);if(v!==null)local.setItem(key,v);}
    catch{if(['sound','vibration','deliveryFeedback.enabled.v1'].includes(suffix))local.setItem(key,'false');}
  }
  local.setItem('routeheat.driveExperience.v1','pro');
  local.setItem('routeheat.atmosphere.enabled.v1','false');
  local.setItem('routeheat.goals',JSON.stringify({pace:25,stops:8}));
  const commit=async()=>({backend:'memory',committed:false});
  const journal=keys=>({
    backend:'memory',capture:(next={})=>Object.fromEntries(keys.map(k=>[k,Object.hasOwn(next,k)?next[k]:local.getItem(k)])),
    commit,commitActive:commit,stats:async()=>({backend:'memory',logicalBytes:0}),recoverySnapshots:async()=>[]
  });
  document.documentElement.dataset.practice='active';
  window.RouteHeatPractice=Object.freeze({local,session,journal});
  const $=id=>document.getElementById(id);
  $('practiceLaunch').textContent='Exit practice';
  $('goalModalTitle').textContent='Set a practice target';
  $('goalModalTitle').nextElementSibling.textContent='Try 8 stops or choose a goal. Pace uses real time. GPS works if enabled. Exit or reload to reset. No history, cloud or lifetime changes.';
  $('confirmGoal').innerHTML='<span>Start practice</span>';
  $('confirmModalTitle').textContent='Finish practice?';
  $('confirmModalTitle').nextElementSibling.textContent='Review your practice receipt, or add a rescue. This route will not be saved.';
  $('confirmFinish').textContent='Finish practice';
  $('reportModal').querySelector('.report-hero p').textContent='PRACTICE · NOT SAVED';
  $('basicRecapTitle').textContent='Practice complete';
  $('cloudBtn').setAttribute('aria-label','Practice · exit');
  $('cloudText').textContent='Exit practice';
  $('driveCompactStatus').setAttribute('aria-label','Practice · exit');
  const exit=()=>{
    const u=new URL(location.href);u.search='';u.hash='';
    location.replace(u.href);
  };
  for(const id of ['cloudBtn','driveCompactStatus','practiceLaunch']){
    $(id).addEventListener('click',e=>{
      e.preventDefault();e.stopImmediatePropagation();
      $('practiceExit').showModal();
    },true);
  }
  $('practiceLeave').onclick=exit;
  $('practiceStay').onclick=()=>$('practiceExit').close();
  // A back/forward cache restore must not resume an abandoned test.
  addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
})();
