// Small, local and intentionally not a crash detector. No history, route data
// or analytics are recorded. A one-shot tab-scoped flag identifies our own reload.
(() => {
  const field=document.getElementById('sessionLaunchDetail');
  const marker='routeheat.approved-update-reload',handoff='routeheat.draft-handoff-reload', version='RouteHeat 12.0.0';
  const show=text=>{if(field)field.textContent=version+' · '+text;};
  const now=Date.now();
  let update=false,refreshedDraft=false;
  try {
    const when=Number((globalThis.RouteHeatPractice?.session??sessionStorage).getItem(marker));
    update=when>0 && now>=when && now-when<60000;
    (globalThis.RouteHeatPractice?.session??sessionStorage).removeItem(marker);
    const draftAt=Number((globalThis.RouteHeatPractice?.session??sessionStorage).getItem(handoff));
    refreshedDraft=draftAt>0&&now>=draftAt&&now-draftAt<60000;
    (globalThis.RouteHeatPractice?.session??sessionStorage).removeItem(handoff);
  } catch {}
  const navigation=window.performance?.getEntriesByType?.('navigation')?.[0]?.type;
  if(update && navigation==='reload')show('Reopened after an approved app update');
  else if(refreshedDraft && navigation==='reload')show('RouteHeat reopened to read the latest saved draft');
  else if(document.wasDiscarded===true)show('Browser reports it discarded and reopened this page');
  else if(navigation==='reload')show('Browser reports a page reload; reason not supplied');
  else if(navigation==='back_forward')show('Opened through browser history');
  else show('Page opened; browser supplied no restart reason');
  window.addEventListener('pageshow',e=>{if(e.persisted)show('Resumed the existing page from browser memory');});
  const mark=key=>{try{(globalThis.RouteHeatPractice?.session??sessionStorage).setItem(key,String(Date.now()));}catch{}};
  window.RouteHeatLaunch=Object.freeze({markUpdate:()=>mark(marker),markDraftRefresh:()=>mark(handoff)});
})();
