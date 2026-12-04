// Small, local and intentionally not a crash detector. No history, route data
// or analytics are recorded. A one-shot tab-scoped flag identifies our own reload.
(() => {
  const field=document.getElementById('sessionLaunchDetail');
  const marker='routeheat.approved-update-reload', version='RouteHeat 11.1.3';
  const show=text=>{if(field)field.textContent=version+' · '+text;};
  const now=Date.now();
  let update=false;
  try {
    const when=Number(sessionStorage.getItem(marker));
    update=when>0 && now>=when && now-when<60000;
    sessionStorage.removeItem(marker);
  } catch {}
  const navigation=window.performance?.getEntriesByType?.('navigation')?.[0]?.type;
  if(update && navigation==='reload')show('Reopened after an approved app update');
  else if(document.wasDiscarded===true)show('Browser reports it discarded and reopened this page');
  else if(navigation==='reload')show('Browser reports a page reload; reason not supplied');
  else if(navigation==='back_forward')show('Opened through browser history');
  else show('Page opened; browser supplied no restart reason');
  window.addEventListener('pageshow',e=>{if(e.persisted)show('Resumed the existing page from browser memory');});
  window.RouteHeatLaunch=Object.freeze({markUpdate:()=>{try{sessionStorage.setItem(marker,String(Date.now()));}catch{}}});
})();
