/* RouteHeat • one light trail. Geometry is generated from fixed motifs, not location data. */
((w)=>{
  'use strict';
  const ARC={quarter:1,half:2,threeQuarter:3,complete:4};
  const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const path=(d,c='')=>'<path class="'+c+'" d="'+d+'"/>';
  const box=(x,y,s=1)=>'<g class="ma-box" transform="translate('+x+' '+y+') scale('+s+')">'+path('M-24 -9 0 -21 24 -9V17L0 29 -24 17Z M0 29V3L-24 -9 M0 3 24 -9 M-12 -15 12 -3V8')+'</g>';
  function tone(f){
    if(f.kind!=='hourly'&&f.kind!=='insight')return 'celebrate';
    if(f.tone==='positive'||f.tone==='rare')return 'positive';
    return f.tone==='notice'||f.tone==='negative'?'negative':'neutral';
  }
  function art(f){
    const k=f.kind,q=ARC[k],cat=f.category;
    let symbol='',ticks='',satellite='';
    const field=seq(60,i=>'<path transform="rotate('+i*6+')" d="M0 -144V-'+(i%5?140:134)+'" opacity="'+(i%5?.23:.72)+'"/>');
    if(q){
      ticks=seq(4,i=>'<path class="ma-stroke '+(i<q?'lit':'')+'" style="--i:'+i+'" transform="rotate('+i*90+')" pathLength="1" d="M6 -123A123 123 0 0 1 123 -6"/>');
      satellite='<path class="ma-spark" transform="rotate('+90*q+')" d="M0 -137 3 -126 14 -123 3 -120 0 -109 -3 -120 -14 -123 -3 -126Z"/>';
    }else{
      ticks='<circle r="122" class="ma-rail"/><path class="ma-stroke lit" pathLength="1" d="M-99 72A122 122 0 1 1 99 72"/>';
      if(k==='insight'){
        const trend=tone(f),up=trend==='positive',level=trend==='neutral';
        const d=level?'M-38 -78H38 M26 -90L38 -78 26 -66':up?
          'M-43 -61L-14 -86 3 -72 37 -101 M13 -101H37V-77':
          'M-43 -100L-14 -75 3 -89 37 -60 M13 -60H37V-84';
        symbol='<path d="'+d+'" pathLength="1" class="ma-check"/>';
      }else if(cat==='packages')symbol=box(0,-80,.87)+(k==='drop'?path('M-40 -100 -31 -92 M40 -100 31 -92 M0 -115V-108'):box(-35,-65,.53)+box(35,-65,.53));
      else if(k==='sameMinute'||k==='nearTime')symbol=seq(2,i=>'<g transform="translate('+(i?24:-24)+' -78)"><circle r="21"/>'+path('M-1 -13V0L11 6','ma-hand')+'</g>');
      else if(cat==='places')symbol='<ellipse rx="36" ry="7" cy="-57" class="ma-pulse"/>'+path('M0 -57 Q-21 -78 -19 -89 A19 19 0 1 1 19 -89 Q21 -78 0 -57Z','ma-pin')+'<circle r="6" cy="-88"/>';
      else if(cat==='finish')symbol='<circle r="32" cy="-77" class="ma-rail"/><path pathLength="1" class="ma-check" d="M-17 -76 -5 -64 19 -90"/>';
      else if(cat==='hourly'||k==='hour'){
        const series=Array.isArray(f.series)&&f.series.length?f.series.slice(0,6).map(v=>Math.max(0,Number(v)||0)):[];
        if(series.length)symbol='<path d="'+series.map((v,i)=>(i?'L':'M')+(i*26-65)+' '+(-54-44*v/Math.max(1,...series))).join(' ')+'" pathLength="1" class="ma-check"/>';
        else symbol='<circle r="24" cy="-78"/>'+path('M0 -94V-78L14 -70','ma-hand');
      }else if(k==='streak')symbol=path('M-61 -70H61')+seq(5,i=>'<circle class="ma-dot" style="--i:'+i+'" cx="'+(i*30-60)+'" cy="-70" r="7"/>');
      else symbol=path('M0 -111 9 -92 30 -89 15 -74 19 -53 0 -63 -19 -53 -15 -74 -30 -89 -9 -92Z','ma-pin');
    }
    if(k==='insight'||cat==='hourly'){
      // All path/color commands are fixed. Only the hourly samples set numeric coordinates.
      ticks='<defs><linearGradient id="msSpectrum" x1="0%" y1="100%" x2="100%" y2="0%"><stop stop-color="var(--trail)"/><stop offset="1" stop-color="var(--ray)"/></linearGradient></defs>'+
        '<circle r="122" class="ma-rail"/><circle r="110" class="ma-inner"/>'+
        '<path class="ma-stroke lit" pathLength="1" d="M-84 88.5A122 122 0 1 1 84 88.5"/>'+
        '<circle class="ma-dot" cx="84" cy="88.5" r="5"/><circle class="ma-dot" cx="-84" cy="88.5" r="5"/>';
    }
    return '<svg viewBox="-160 -160 320 320" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><g class="ma-field">'+field+'</g>'+ticks+satellite+symbol+'</svg>';
  }
  // Short non-looping cues routed through the existing interruption-aware audio bus.
  const motifs={quarter:[0,4,7],half:[0,7,12],threeQuarter:[4,7,11,16],complete:[0,7,12,16,19],stops:[-5,0,7],drop:[-19,-12,0],packages:[-5,2,7,14],sameMinute:[12,12],nearTime:[7,9],visits:[11,16],places:[7,14],hourly:[0,5,9],finish:[-12,0,4,7,12,19],streak:[0,2,4,7,12],warning:[2,-3],click:[9,-3],lift:[-3,4]};
  function ring(ctx,f,volume){
    const notes=motifs[f.kind]||motifs[f.category]||[0,4,9,12],click=f.kind==='click',bass=f.kind==='drop',duet=f.kind==='half',base=ctx.currentTime+.012;
    const bus=ctx.createGain();bus.gain.value=Math.max(0,Math.min(1,volume/100))*.34;bus.connect(ctx.destination);
    const voice=(freq,start,duration,level,type)=>{
      const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;
      o.frequency.setValueAtTime(freq,start);
      if(click||bass)o.frequency.exponentialRampToValueAtTime(freq*(click?.54:.83),start+duration*.75);
      g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(level,start+.009);
      g.gain.exponentialRampToValueAtTime(.0001,start+duration);
      o.connect(g);g.connect(bus);o.start(start);o.stop(start+duration+.02);
      o.onended=()=>{o.disconnect();g.disconnect();};
    };
    notes.forEach((n,i)=>{
      const hz=523.251*Math.pow(2,n/12),t=base+i*(click?.017:f.kind==='sameMinute'?.235:f.kind==='streak'?.078:.112),end=click?.09:(i===notes.length-1?.56:.32);
      voice(hz,t,end,.6,'sine');voice(hz*(duet?1.5:2.005),t,end*.67,.12,'triangle');
      if(f.category==='finish'||f.kind==='complete')voice(hz/2,t,.56,.26,'sine');
    });
    return true;
  }
  w.RouteHeatArt=Object.freeze({art,ring,tone});
})(window);
