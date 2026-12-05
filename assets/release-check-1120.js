/* Parked, on-demand check of the published Pages HTML. No storage, analytics,
   service-worker override, third-party request, polling or automatic reload. */
(() => {
  'use strict';
  const check=document.getElementById('checkPublishedVersion'),status=document.getElementById('publishedVersionStatus');
  if(!check||!status)return;
  let checking=false;
  const running=document.querySelector('.launch-version')?.textContent.trim().replace(/^Version\s+/i,'')||check.dataset.version;
  const api=()=>window.RouteHeatReleaseActions;
  check.addEventListener('click',async()=>{
    if(checking)return;checking=true;check.disabled=true;
    const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),10000);
    status.textContent='Checking the published site…';
    try{
      const url=new URL('./index.html',document.baseURI);url.searchParams.set('release-check',String(Date.now()));
      const r=await fetch(url,{cache:'no-store',credentials:'omit',signal:abort.signal});
      if(!r.ok)throw Error('No published page');
      const match=(await r.text()).match(/class=["']launch-version["'][^>]*>\s*Version\s+(\d+\.\d+\.\d+)\s*</i);
      if(!match)throw Error('No build marker');
      const published=match[1],summary='This window: '+running+' · Published: '+published+'. ';
      if(published===running){status.textContent=summary+'You’re using the published version.';return;}
      if(!api()?.safe()){status.textContent=summary+'Finish or resolve your saved route before updating.';return;}
      const reg=await navigator.serviceWorker?.getRegistration();
      if(!reg){status.textContent=summary+'Between routes, close all RouteHeat windows and reopen online.';return;}
      if(!reg.waiting)await reg.update().catch(()=>{});
      if(reg.waiting)api()?.ready(reg.waiting);
      status.textContent=summary+(reg.waiting?'An update is ready to apply while parked.':'Close all RouteHeat windows between routes and reopen online to load the published build.');
    }catch{status.textContent='This window: '+running+' · Published version not confirmed. Check again online; do not clear your data.';}
    finally{clearTimeout(timer);check.disabled=false;checking=false;}
  });
})();
