/* Basic is an alternative instrument, never a second route store or GPS watch. */
(() => {
  'use strict';
  const key='routeheat.driveExperience.v1',id=s=>document.getElementById(s);
  let choice=null,mode='pro',api,booted=false,returnFocus=null,lastArc=null,basicActionRoute=null;
  try{const s=(globalThis.RouteHeatPractice?.local??localStorage).getItem(key);if(s==='basic'||s==='pro')choice=mode=s;}catch{}
  const effective=r=>r?(r.driveExperience==='basic'?'basic':'pro'):mode;
  const set=(el,value)=>{if(el&&el.textContent!==value)el.textContent=value;};
  function basicActions(open,refocus=false){
    const group=id('basicActions'),toggle=id('basicActionsToggle'),value=String(open);
    if(group.dataset.expanded!==value)group.dataset.expanded=value;
    if(toggle.getAttribute('aria-expanded')!==value)toggle.setAttribute('aria-expanded',value);
    if(refocus&&!group.hidden)toggle.focus({preventScroll:true});
  }
  const clock=ms=>{const n=Math.floor(Math.max(0,ms||0)/1000);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');};
  function goDrive(){document.querySelector('.nav-item[data-view="driveView"]')?.click();}
  function render(r,elapsed=0,dwell=null){
    const basic=effective(r)==='basic',shell=id('basicDriveView'),v=id('driveView');
    if(!shell||!v)return;
    if(v.classList.contains('rh-basic')!==basic)v.classList.toggle('rh-basic',basic);
    if(document.body.classList.contains('rh-basic-mode')!==basic)document.body.classList.toggle('rh-basic-mode',basic);
    if(shell.hidden===basic)shell.hidden=!basic;
    const swap=id('chooseExperience');if(swap){swap.disabled=!!r;set(id('experiencePreference'),r?'Finish your current route to change experience.':basic?'Basic · hands-free GPS instrument':'Pro · full dashboard and saved layouts');}
    if(!basic||!v.classList.contains('active'))return;
    const active=!!r,count=r?.stops?.length||0,rate=count&&elapsed>0?count*3600000/elapsed:0;
    const tone=!active?'ready':r.pausedAt?'paused':dwell?.state||'waiting';
    if(shell.dataset.state!==tone)shell.dataset.state=tone;
    set(id('basicStops'),String(count));set(id('basicPace'),rate>0?rate.toFixed(1):'—');
    const scale=Math.max(40,Math.ceil(rate/20)*20),arc=Math.min(100,rate/scale*100).toFixed(1);
    if(arc!==lastArc){const path=id('basicPaceArc');path.setAttribute('stroke-dasharray',arc+' 100');path.style.opacity=rate>0?'1':'0';lastArc=arc;}
    set(id('basicRange'),'0–'+scale+' stops/h');
    const gps=id('gpsStatus')?.textContent;
    const clue=gps==='Location blocked'?'Location is blocked. Allow location while parked to count GPS stops.':gps==='GPS unavailable'?'GPS unavailable · waiting for a reliable fix':null;
    set(id('basicClock'),clock(dwell?.ms));set(id('basicClockStatus'),!active?'Ready to start':r.pausedAt?'Route paused':clue||dwell?.detail||'Waiting for GPS');
    set(id('basicStatus'),!active?'READY':r.pausedAt?'PAUSED':'GPS AUTO');
    if(id('startBasicRoute').hidden!==active)id('startBasicRoute').hidden=active;
    if(id('basicActions').hidden===active)id('basicActions').hidden=!active;
    if(basicActionRoute!==(r?.id||null)){basicActionRoute=r?.id||null;basicActions(false);}
    set(id('pauseBasicRoute'),r?.pausedAt?'Resume':'Pause');
    if(id('basicFirstNote').hidden!==active)id('basicFirstNote').hidden=active;
  }
  function select(next){
    if(!api||api.busy())return;
    const remember=id('rememberExperience').checked;
    mode=next;choice=remember?next:null;
    try{if(remember)(globalThis.RouteHeatPractice?.local??localStorage).setItem(key,next);else (globalThis.RouteHeatPractice?.local??localStorage).removeItem(key);}catch{}
    id('experienceChoice').close();if(next==='basic')goDrive();else api.primeIdlePro();api.paint();
    requestAnimationFrame(()=>{const focus=()=>{const el=next==='basic'?id('startBasicRoute'):returnFocus?.isConnected&&returnFocus.getClientRects().length?returnFocus:document.querySelector('.nav-item.active');if(el?.getClientRects().length&&!document.querySelector('.modal.open,dialog[open]')&&(next!=='basic'||id('driveView').classList.contains('active')))el.focus({preventScroll:true});};if(next==='basic'&&id('driveView').classList.contains('nav-entering'))requestAnimationFrame(focus);else focus();});
  }
  function open(){
    if(!api||api.busy())return;
    const d=id('experienceChoice');if(!d||d.open)return;
    returnFocus=document.activeElement;id('rememberExperience').checked=!!choice||!booted;
    d.showModal();
  }
  function boot(){
    if(booted)return;const direct=location.search.length>1||location.hash.length>1;
    if(!api.busy()&&!direct&&!document.querySelector('.modal.open')){
      if(!choice)open();else if(mode==='basic'){goDrive();api.paint();}
    }
    booted=true;
  }
  function init(callbacks){
    api=callbacks;
    id('experienceBasic').addEventListener('click',()=>select('basic'));id('experiencePro').addEventListener('click',()=>select('pro'));
    id('experienceChoice').addEventListener('cancel',e=>{e.preventDefault();select('pro');});
    id('chooseExperience').addEventListener('click',()=>{if(api.busy())return;api.closeSettings();open();});
    id('startBasicRoute').addEventListener('click',()=>{if(effective(null)==='basic'&&!api.busy())api.start();});
    id('basicActionsToggle').addEventListener('click',()=>basicActions(id('basicActions').dataset.expanded!=='true'));
    id('basicActions').addEventListener('keydown',e=>{if(e.key==='Escape'&&id('basicActions').dataset.expanded==='true'){basicActions(false,true);e.stopPropagation();}});
    id('pauseBasicRoute').addEventListener('click',()=>{api.pause();basicActions(false,true);});
    id('finishBasicRoute').addEventListener('click',()=>{api.finish();basicActions(false);});
    id('closeBasicRecap').addEventListener('click',()=>id('basicRecap').close());
    id('basicRecapHistory').addEventListener('click',()=>{id('basicRecap').close();document.querySelector('.nav-item[data-view="historyView"]')?.click();});
  }
  function recap(r,elapsed){set(id('basicRecapStops'),String(r.stops.length));set(id('basicRecapPace'),elapsed&&r.stops.length?(r.stops.length*3600000/elapsed).toFixed(1):'—');set(id('basicRecapTime'),clock(elapsed));const d=id('basicRecap');if(!d.open)d.showModal();}
  window.RouteHeatBasicDrive=Object.freeze({init,boot,render,effective,goDrive,recap});
})();
