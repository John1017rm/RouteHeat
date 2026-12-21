/* Arm a native button on contact; only its click is allowed to commit.
 * There is no timer-driven synthetic click and no global stop cooldown. */
(() => {
  'use strict';
  const selector = '#driveStopBtn,#stopBtn,#driveToteBtn,#toteBtn,#driveToteAssistantAction,#toteAssistantAction,#autoMultiArm button,#drivePackageComposer button,#confirmMultiStop,#savePackageCount,[data-picker-packages],#clearStopPackages,#driveLastActionUndo,#undoLastAction';
  // Native :active can be delayed until the finger lifts on touch browsers.
  // These controls get the contact treatment, not the delivery duplicate guard.
  const navigation = '#routeHeatNavigation .nav-item,#settingsBtn,#awardsPreview,#routeToggle,#resumeRecovery,#confirmGoal';
  // Tabs and settings aren't delivery controls. Let the browser decide whether
  // a scroll becomes a click, without hit-testing the entire layout on release.
  const browse = '#routeHeatNavigation .nav-item,#settingsBtn,#awardsPreview';
  function bind(root) {
    if (!root?.addEventListener) return;
    let press = null, release = null, last = null;
    const button = node => node?.closest?.(selector+','+navigation) || null;
    const clearPaint = p => { if (p?.el) delete p.el.dataset.rhPress; };
    const within = (node,x,y) => button(root.elementFromPoint(x,y)) === node;
    const reject = e => { e.preventDefault(); e.stopImmediatePropagation(); };
    root.addEventListener('pointerdown', e => {
      const el=button(e.target);
      if (!e.isPrimary || e.button!==0) { if(press){press.cancelled=true;clearPaint(press);} return; }
      clearPaint(press); press=null; release=null;
      if (!el || el.disabled) {last=null;return;}
      press={el,browse:el.matches(browse),id:e.pointerId,cancelled:false}; el.dataset.rhPress='down';
    },true);
    root.addEventListener('pointermove',e=>{
      if(press && press.id===e.pointerId && !press.cancelled && !press.browse && !within(press.el,e.clientX,e.clientY)){
        press.cancelled=true;clearPaint(press);
      }
    },true);
    function end(e,cancelled) {
      if(!press || press.id!==e.pointerId)return;
      clearPaint(press);
      release={el:press.el,cancelled:cancelled||press.cancelled||(!press.browse&&!within(press.el,e.clientX,e.clientY))};
      press=null;
    }
    root.addEventListener('pointerup',e=>end(e,false),true);
    root.addEventListener('pointercancel',e=>end(e,true),true);
    root.addEventListener('visibilitychange',()=>{if(root.hidden){if(press)end({pointerId:press.id},true);last=null;}},true);
    root.addEventListener('keydown',e=>{if(button(e.target)&&(e.key==='Enter'||e.key===' ')){if(e.repeat)reject(e);else {release=null;last=null;}}},true);
    root.addEventListener('click',e=>{
      const el=button(e.target);
      if(!el){release=null;last=null;return;}
      // Keyboard, assistive tech, and an intentional programmatic activation
      // have no physical pointer. Retain the platform's native click behavior.
      if(!e.detail && !(typeof e.pointerId==='number' && e.pointerId>=0 && e.pointerType)){release=null;last=null;return;}
      const completed=release;release=null;
      if(el.matches(browse)&&(!completed||completed.el===el)&&!el.disabled){last=null;return;}
      if(el.disabled || completed && (completed.cancelled || completed.el!==el)){reject(e);return;}
      if(el.matches(navigation)){last=null;return;}
      const now=e.timeStamp, x=e.clientX,y=e.clientY;
      // Touch browsers don't all increment click.detail. Match only the SAME
      // control and spatial gesture, not the whole route or other controls.
      if(last && last.el===el && now>=last.t && now-last.t<=340 && Math.hypot(x-last.x,y-last.y)<=16){reject(e);return;}
      last={el,t:now,x,y};
    },true);
  }
  window.RouteHeatAction11=Object.freeze({bind});
  bind(document);
})();
