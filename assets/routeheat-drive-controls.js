/* Move the existing controls without replacing their elements or event handlers. */
(() => {
  'use strict';
  let initialized=false,lastStyle=null,expanded=false;
  const pref='routeheat.drive.routeActionsTucked.v1',by=id=>document.getElementById(id);
  let tucked=false;try{tucked=(globalThis.RouteHeatPractice?.local??localStorage).getItem(pref)==='true';}catch{}
  const state=(el,key,value)=>{if(el.dataset[key]!==value)el.dataset[key]=value;};
  function setExpanded(open,returnFocus=false){
    const group=by('driveRouteControls'),toggle=by('driveActionsToggle');if(!group||!toggle)return;
    expanded=open;const value=String(open);state(group,'expanded',value);
    if(toggle.getAttribute('aria-expanded')!==value)toggle.setAttribute('aria-expanded',value);
    if(returnFocus&&!group.hidden)toggle.focus({preventScroll:true});
  }
  function remember(open){tucked=!open;try{(globalThis.RouteHeatPractice?.local??localStorage).setItem(pref,String(tucked));}catch{}}
  function init(){
    if(initialized||!document.addEventListener)return;
    initialized=true;
    document.addEventListener('click',event=>{
      if(event.target.closest?.('#driveActionsToggle')){if(lastStyle!=='minimized')remember(!expanded);setExpanded(!expanded);return;}
      if(lastStyle==='minimized'&&expanded&&(event.target.closest?.('#drivePauseBtn,#driveFinishBtn')||!event.target.closest?.('#driveRouteControls')))setExpanded(false,event.target.id==='drivePauseBtn');
    });
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&expanded&&event.target.closest?.('#driveRouteControls')){if(lastStyle!=='minimized')remember(false);setExpanded(false,true);event.stopPropagation();}});
  }
  function apply(appearance) {
    const byId=id=>document.getElementById(id),view=byId('driveView');
    if(!view)return;
    const a=window.RouteHeatCustomize.normalize(appearance);
    for(const key of ['multiLayout','totePosition','toteStyle','routeControlsPosition','routeControlsStyle','screenMode'])view.dataset[key]=a[key];
    init();
    const toggle=byId('driveActionsToggle'),group=byId('driveRouteControls');
    if(group&&toggle){
      const inactive=!!(byId('drivePauseBtn')?.disabled&&byId('driveFinishBtn')?.disabled),paused=byId('drivePauseBtn')?.textContent.includes('Resume');
      if(lastStyle!==a.routeControlsStyle||(!inactive&&group.hidden)){lastStyle=a.routeControlsStyle;setExpanded(lastStyle!=='minimized'&&!tucked);}
      if(group.hidden!==inactive)group.hidden=inactive;
      if(toggle.hidden)toggle.hidden=false;
      state(group,'paused',String(!!paused));
    }
    const move=(id,parentId)=>{const node=byId(id),parent=byId(parentId);if(node&&parent&&node.parentElement!==parent)parent.appendChild(node);};
    const multi=byId('autoMultiArm'),status=byId('autoMultiArmStatus');
    const multiParents={dock:'driveMultiDock',corners:'packageDialShell',above:'driveMultiAbove',below:'driveMultiBelow'};
    move('autoMultiArm',multiParents[a.multiLayout]);
    move('autoMultiArmStatus',a.multiLayout==='dock'?'driveMultiDock':'driveMultiDialStatus');
    view.dataset.cornerLocations=String(a.multiLayout==='corners'&&!multi?.hidden);
    move(byId('driveToteTools')?'driveToteTools':'driveToteBtn',({dock:'driveDockActions',above:'driveToteAbove',below:'driveToteBelow'})[a.totePosition]);
    move('driveRouteControls',({dock:'driveActionDock',above:'driveRouteControlsAbove',below:'driveRouteControlsBelow'})[a.routeControlsPosition]);
    for(const id of ['driveMultiDock','driveMultiAbove','driveMultiBelow','driveMultiDialStatus','driveToteAbove','driveToteBelow','driveRouteControlsAbove','driveRouteControlsBelow','driveDockActions']) {
      const slot=byId(id);if(slot)slot.hidden=![...slot.children].some(child=>!child.hidden);
    }
    const dock=byId('driveActionDock');
    if(dock){dock.hidden=![...dock.children].some(child=>!child.hidden);if(dock.hidden)view.style.setProperty('--drive-dock-height','0px');}
    if(multi)multi.setAttribute('aria-describedby',status?.id||'');
  }
  window.RouteHeatDriveControls=Object.freeze({apply});
})();
