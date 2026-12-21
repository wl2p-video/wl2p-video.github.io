'use strict';
const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>Array.from(el.querySelectorAll(s));
const data=window.SUPPLEMENT_DATA, order=window.QUALI_CURATION;
const base='assets/project/', sample=id=>[...data.samples,...data.teasers].find(x=>x.id===id||x.id==='example-'+String(id).padStart(2,'0'));
const icons={
  play:'<path fill="currentColor" stroke="none" d="M6 4Q6 1.8 8.1 3L21 11Q22.5 12 21 13L8.1 21Q6 22 6 20Z"/>',
  pause:'<path stroke-width="4.5" d="M8 5v14M16 5v14"/>',
  quote:'<path fill="currentColor" stroke="none" d="M10 5c-5 0-8 4-8 9v5h8v-8H6c0-2 1-3 4-3zm12 0c-5 0-8 4-8 9v5h8v-8h-4c0-2 1-3 4-3z"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',close:'<path d="M6 6l12 12M18 6L6 18"/>',left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>',up:'<path d="M6 18L18 6M6 6h12v12"/>',top:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
  file:'<path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM13 2v6h6M8 12h7m-7 4h5"/>',
  arxiv:'<path d="M4 2l16 20M18 4l-6 6 3 6M3 21l7-8-5-4"/>',
  expand:'<path d="M4 9V4h5M4 15v5h5M15 4h5v5M15 20h5v-5"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>',
  check:'<path d="M4 12l5 5L20 6"/>',drag:'<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>',replay:'<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>'
};
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">'+icons[n]+'</svg>';
$$('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
$$('.leaf').forEach(i=>i.innerHTML='<svg viewBox="0 0 18 30" fill="currentColor"><path d="M16 29C5 25 2 15 8 5" fill="none" stroke="currentColor"/><path d="M6 9Q5 2 12 1Q12 6 6 9M5 14Q0 12 1 6Q5 8 5 14M5 19Q-1 17 0 13Q3 13 5 19M9 25Q4 25 2 20Q7 20 9 25M6 14Q6 9 12 8Q11 13 6 14M7 20Q6 14 12 13Q11 18 7 20M11 25Q8 20 13 18Q14 22 11 25M15 29Q10 31 7 27Q12 26 15 29"/></svg>');
const flakes=[[10,31,13,-35,0],[17,17,22,7,1,1],[21,43,10,32,2],[6,67,21,-9,3,1],[14,79,14,37,1],[25,23,13,-28,3],[29,10,8,0,0,1],[75,19,21,12,2,1],[84,36,15,38,0],[92,23,12,-28,1],[96,68,14,29,3],[86,76,21,-4,1,1],[79,47,9,-25,1],[72,9,11,23,3],[3,40,7,-33,2]];
$('#sprinkles').innerHTML=flakes.map(([x,y,w,r,c,s])=>'<i class="'+(s?'star':'confetti')+'" style="left:'+x+'%;top:'+y+'%;--w:'+w+'px;--r:'+r+'deg;--c:'+['#ae88eb','#ef90bc','#ffba58','#8f7ae4'][c]+'"></i>').join('');
const btn=(val,name,cls='',prop='value')=>'<button class="'+cls+'" data-'+prop+'="'+val+'">'+name+'</button>';
const select=(list,prop,value)=>list.forEach(b=>{let on=b.dataset[prop]===String(value);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const names={reference:'Reference image',driving:'Driving video',ours:'WeLike2Party! (Ours)',scail:'SCAIL',scail2:'SCAIL-2',multianimate:'MultiAnimate','wan-animate-2':'Wan-Animate 2',steadydancer:'SteadyDancer',wan22animate:'Wan2.2 Animate',gt:'Target video',woibs:'Without IBS'};
const uiBtn=(cls,action,label,type)=>'<button class="ic '+cls+'" data-act="'+action+'" aria-label="'+label+'" title="'+label+'">'+icon(type)+'</button>';
const modal=$('#modal'), mb=$('#modalbody');
const players=new Map;
function play(v){if(v.paused&&v.src)v.play().catch(()=>{})}
function dispose(el){
 players.forEach((p,node)=>{if(el===node||el.contains(node)){p.destroy();players.delete(node)}});
 $$('video',el).forEach(v=>{v.pause();v.removeAttribute('src');v.load()})
}
function dialog(title,html,cls=''){
 dispose(mb);modal.className=cls;$('#modaltitle').textContent=title;mb.innerHTML=html;
 if(!modal.open)modal.showModal();modal.scrollTop=0;document.body.classList.add('locked');refresh()
}
$('#close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
modal.onclose=()=>{dispose(mb);mb.replaceChildren();document.body.classList.remove('locked');refresh()};
const expanded='<span class="zoom">'+icon('expand')+'</span>';
function mediaTag(m,txt,pre='metadata'){
 if(!m.src.endsWith('.mp4'))return '<img src="'+m.src+'" alt="'+txt+'">';
 return '<video muted playsinline preload="'+pre+'" '+(m.poster?'poster="'+m.poster+'" ':'')+'src="'+m.src+'" aria-label="'+txt+'"></video>'
}
const speeds=[0.25,0.5,1,1.5,2];
const tracks=new WeakMap();
function playbackBar(){
 const buttons=speeds.map(speed=>'<button type="button" data-speed="'+speed+'" aria-label="'+speed+' times speed">'+speed+'×</button>').join('');
 return '<div class="control" role="group" aria-label="Playback controls">'+
  uiBtn('mainplay','play','Play','play')+uiBtn('rewind','restart','Restart','replay')+
  '<div class="scrub"><span class="track"><b></b><i></i></span><input type="range" min="0" max="10000" step="1" value="0" aria-label="Video position"><span class="seekhint"></span></div>'+
  '<div class="times"><span class="elapsed"></span><span class="divide">/</span><span class="length"></span></div>'+
  '<div class="ratebox" role="group" aria-label="Playback speed">'+buttons+'</div>'+
  uiBtn('widen','expand','Expand comparison','expand')+'</div>'
}
function clockLabel(t,d){
 if(d<10)return t.toFixed(1)+'s';
 const n=t>=d-.01?Math.round(d):Math.floor(t+.001);
 return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}
function connectPlayer(root,opts={}){
 const vv=$$('video',root),v=vv[0],bar=$('.scrub input',root),toggle=$('[data-act=play]',root),track=$('.scrub',root);
 const rateButtons=$$('[data-speed]',root),expand=$('[data-act=expand]',root);
 const end=$('.length',root),elapsed=$('.elapsed',root),label=$('.seekhint',root);
 let d=opts.duration||5.0625,speed=opts.speed||tracks.get(root)||1,wanted=opts.auto??!reduced;
 let visible=false,drag=false,raf=0,active=false,disposed=false,last=0,initial=opts.time||0,alignAfter=0;
 const seek=t=>{
  initial=clamp(t,0,Math.max(0,d-.015));
  vv.forEach(x=>{if(x.readyState)x.currentTime=initial});
  paint(initial)
 };
 function paint(t){
  t=clamp(t||0,0,d);
  bar.value=Math.round(t/d*10000);
  track.style.setProperty('--position',bar.value/100+'%');
  const a=clockLabel(t,d),b=clockLabel(d,d);
  if(elapsed.textContent!==a||end.textContent!==b){
   elapsed.textContent=a;end.textContent=b;
   bar.setAttribute('aria-valuetext',a+' of '+b)
  }
  opts.onTime?.(t)
 }
 function setRate(n){
  speed=n;tracks.set(root,n);
  vv.forEach(x=>{x.defaultPlaybackRate=n;x.playbackRate=n});
  select(rateButtons,'speed',n)
 }
 rateButtons.forEach(b=>b.onclick=()=>setRate(+b.dataset.speed));
 function updateIcon(){
  const running=wanted&&(active||drag);
  toggle.innerHTML=icon(running?'pause':'play');
  toggle.title=running?'Pause':'Play';
  toggle.setAttribute('aria-label',toggle.title)
 }
 function playTogether(){
  if(!active||!vv.every(el=>el.readyState>=3&&!el.seeking))return;
  if(vv.some(el=>el.paused)){
   alignAfter=performance.now()+420;
   vv.forEach(play)
  }
 }
 function sync(now){
  if(!active||disposed)return;
  if(now-last>=25){
   if(vv.some(el=>el.ended)||v.currentTime>=d-.008){
    if(opts.film){wanted=false;check();paint(d);return}
    seek(0);playTogether()
   }else if(vv.every(el=>el.readyState>=3&&!el.seeking)){
    playTogether();
    if(now>alignAfter){
     const drift=vv.slice(1).filter(el=>Math.abs(el.currentTime-v.currentTime)>.12);
     if(drift.length){
      const target=v.currentTime;
      drift.forEach(el=>el.currentTime=target);
      alignAfter=now+700
     }
    }
   }
   paint(v.currentTime);last=now
  }
  raf=requestAnimationFrame(sync)
 }
 function check(){
  const on=visible&&wanted&&!document.hidden&&!drag&&!disposed&&(!modal.open||mb.contains(root));
  if(active===on){updateIcon();return;}
  active=on;cancelAnimationFrame(raf);updateIcon();
  if(active){vv.forEach(el=>el.preload='auto');playTogether();raf=requestAnimationFrame(sync)}
  else vv.forEach(el=>el.pause())
 }
 function resume(){
  if(v.ended||v.currentTime>=d-.015)seek(0);
  wanted=true;check();playTogether()
 }
 function switchPlay(){
  if(!wanted)resume();
  else{wanted=false;check();if(!v.ended)seek(v.currentTime)}
 }
 function hint(e){
  const rect=bar.getBoundingClientRect(),fraction=clamp((e.clientX-rect.left)/rect.width,0,1);
  label.textContent=clockLabel(fraction*d,d);
  label.style.left=clamp(fraction*rect.width,21,rect.width-21)+'px'
 }
 bar.onpointermove=bar.onpointerenter=hint;
 bar.onpointerdown=e=>{drag=true;bar.setPointerCapture(e.pointerId);hint(e);check()};
 bar.oninput=()=>seek(+bar.value*d/10000);
 bar.onpointerup=bar.onpointercancel=bar.onlostpointercapture=bar.onblur=()=>{if(drag){drag=false;check()}};
 bar.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();seek(v.currentTime+(e.key==='ArrowLeft'?-1:1)*(d>10?2:(e.shiftKey ? 0.5 :1/(opts.fps||16))))
  }else if(e.code==='Space'){e.preventDefault();switchPlay()}
 };
 toggle.onclick=switchPlay;
 $('[data-act=restart]',root).onclick=()=>{seek(0);resume()};
 vv.forEach(el=>{
  el.muted=true;
  el.onloadedmetadata=()=>{
   if(disposed)return;
   if(Number.isFinite(el.duration)&&el.duration>0)d=opts.film?el.duration:Math.min(d,el.duration);
   el.playbackRate=speed;
   if(initial>0)el.currentTime=Math.min(initial,d-.015);
   paint(v.readyState?v.currentTime:initial)
  }
 });
 const obs=new IntersectionObserver(([e])=>{visible=e.isIntersecting;check()},{threshold:.01});
 const api={
  check,seek,setRate,switchPlay,expand,playAt(t){seek(t);resume()},
  snapshot:()=>({time:v.currentTime,auto:wanted,speed}),
  destroy(){disposed=true;obs.disconnect();cancelAnimationFrame(raf);vv.forEach(el=>el.onloadedmetadata=null);opts.cleanup?.()}
 };
 setRate(speed);paint(initial);updateIcon();obs.observe(root);players.set(root,api);
 return api
}
function viewer(root,media,keys,opts={}){
 dispose(root);
 const layout=opts.shape||'landscape',length=keys.length;
 const cells=keys.map((k,i)=>{
  const m=media[k],t=opts.labels?.[k]||names[k],crop=window.PADDING_CROPS[m.src];
  const cut=crop?'style="--w:'+m.width/crop.width+';--h:'+m.height/crop.height+';--x:'+(-100*crop.x/crop.width)+'%;--y:'+(-100*crop.y/crop.height)+'%"':'';
  return '<figure><button class="cell" aria-label="Expand '+t+'" data-n="'+i+'" '+cut+'>'+mediaTag(m,t)+expanded+'</button><figcaption class="'+(k==='ours'?'ours':'')+'">'+t+'</figcaption></figure>'
 }).join('');
 root.innerHTML='<div class="view '+layout+' '+(length===2?'two':length===3?'three':length>4?'many':'four')+'" style="--n:'+length+'">'+cells+'</div>'+playbackBar();
 const view=$('.view',root),duration=Math.min(...keys.map(k=>media[k].duration||Infinity));
 const player=connectPlayer(root,{...opts,duration:isFinite(duration)?duration:5.0625,fps:media.driving?.fps});
 const updateExpand=()=>{
  const b=player.expand,solo=view.classList.contains('solo');
  b.title=solo?'Show all panes':'Close comparison';b.setAttribute('aria-label',b.title);b.innerHTML=icon(solo?'expand':'close')
 };
 const enlarge=idx=>{
  if(mb.contains(root)){
   const old=$('.focused',root);if(old)old.classList.remove('focused');
   const target=$$('figure',root)[idx];view.classList.toggle('solo',!!target&&target!==old);
   if(target&&target!==old)target.classList.add('focused');
   updateExpand();return
  }
  const state=player.snapshot();
  dialog(opts.title||'Video comparison','<div id="big"></div>','big');
  const big=$('#big');viewer(big,media,keys,{...opts,...state});
  if(idx!=null)$$('.cell',big)[idx].click()
 };
 $$('.cell',root).forEach(b=>b.onclick=()=>enlarge(+b.dataset.n));
 player.expand.onclick=()=>{if(mb.contains(root)&&!view.classList.contains('solo'))modal.close();else enlarge()};
 if(mb.contains(root))updateExpand()
}

let railPage=0,railPlaying=!reduced,shown=false;
const groups=[[33,'teaser-1',65,11,38],[22,25,106,20,'teaser-3'],[13,38,'teaser-2',21,33],[29,'teaser-3',52,15,11],[25,30,63,22,'teaser-1']];
function refresh(){
 players.forEach(p=>p.check());
 $$('#reel video').forEach(v=>{if(shown&&railPlaying&&!modal.open&&!document.hidden)play(v);else v.pause()});
}
function examples(n){
 railPage=(n+groups.length)%groups.length;let root=$('#reel');dispose(root);
 root.innerHTML='<div class="rail">'+groups[railPage].map((id,i)=>{
 const s=sample(id);return '<button class="shot '+s.layout+'" title="Watch the motion transfer" aria-label="See inputs and result for '+s.people+' '+(s.people===1?'person':'people')+', scene '+(i+1)+'" data-id="'+s.id+'">'+mediaTag(s.media.ours,'Generated video','auto')+expanded+'</button>'}).join('')+'</div>';
 $$('#reel video').forEach(v=>{v.muted=true;v.loop=true});select($$('#dots button'),'page',railPage);centerReel();refresh()
}
$('#dots').innerHTML=groups.map((_,n)=>'<button data-page="'+n+'" aria-label="Scene set '+(n+1)+'"></button>').join('');
const pauseRail=()=>{$('#pause').innerHTML=icon(railPlaying?'pause':'play');$('#pause').setAttribute('aria-label',railPlaying?'Pause examples':'Play examples');refresh()};
$('#pause').onclick=()=>{railPlaying=!railPlaying;pauseRail()};pauseRail();
$('#reel').onclick=e=>{const el=e.target.closest('.shot');if(!el)return;
 const s=sample(el.dataset.id);dialog('Motion transfer · '+(s.people===1?'Solo':s.people+' people'),'<div id="big"></div>','big');viewer($('#big'),s.media,['reference','driving','ours'],{shape:s.layout,auto:true})};
$$('[data-step]').forEach(b=>b.onclick=()=>examples(railPage+ +b.dataset.step));$$('[data-page]').forEach(b=>b.onclick=()=>examples(+b.dataset.page));
function centerReel(){
 const r=$('#reel'),rail=$('.rail',r);
 if(!rail)return;
 r.scrollLeft=(rail.offsetWidth-r.clientWidth)/2
}
new ResizeObserver(centerReel).observe($('#reel'));
new IntersectionObserver(([e])=>{shown=e.isIntersecting;refresh()}).observe($('#reel'));document.addEventListener('visibilitychange',refresh);examples(0);

const titles={'rarc-ref-face':'Reference image · Face','rarc-ref-hands':'Reference image · Hands',Framework:'Figure 3 · WeLike2Party! framework',Teaser:'Figure 1 · Human image animation',Pipeline:'In-context motion transfer',RARC:'Reference Asymmetric RoPE Conditioning',IBS:'Identity Binding Supervision',MotionTwin:'Figure 2 · MotionTwin curation',Stats:'Figure 5 · MotionTwin statistics',Results:'Figure 4 · Qualitative comparisons',Ablations:'Figure 7 · RARC ablation'};
function showFigure(name){
 const extension=name.startsWith('rarc-ref-')?'.jpeg':'.png';
 dialog(titles[name],'<button class="zoomfigure" aria-label="Toggle full resolution"><img alt="'+titles[name]+'" src="'+base+name+extension+'"></button>','figmodal');
 $('.zoomfigure').onclick=e=>e.currentTarget.classList.toggle('actual');
 if(name==='Framework'){
  mb.innerHTML='<div class="chips figjump"><button data-jump="pipeline">Explore pipeline</button><button data-jump="rarc">Compare RARC</button><button data-jump="ibs">Trace IBS</button><button id="fullsize">Full size</button></div><div class="mapfigure"><img src="'+base+'Framework.png" alt="Overall pipeline, reference conditioning and identity supervision"><button aria-label="Explore pipeline diagram" data-jump="pipeline"></button><button aria-label="Explore RARC diagram" data-jump="rarc"></button><button aria-label="Explore IBS diagram" data-jump="ibs"></button></div>';
  $('#fullsize').onclick=e=>{e.target.textContent=$('.mapfigure').classList.toggle('actual')?'Fit to window':'Full size'};
  $$('[data-jump]',mb).forEach(b=>{
   const highlight=on=>$('.mapfigure [data-jump="'+b.dataset.jump+'"]')?.classList.toggle('trace',on);
   b.onmouseenter=b.onfocus=()=>highlight(true);b.onmouseleave=b.onblur=()=>highlight(false)
  });
  $$('[data-jump]',mb).forEach(b=>b.onclick=()=>{modal.close();method(b.dataset.jump);$('#method').scrollIntoView()})
 }
}
function demo(mode){
 const short=mode==='short',file=short?'short':'demo';
 dialog('WeLike2Party!','<div class="chips"><button data-demo="full">Full video · 2:00</button><button data-demo="short">Group highlights · 0:13</button></div><div class="cinema"><video playsinline muted preload="auto" poster="'+base+file+'.jpg" src="'+base+file+'.mp4" aria-label="WeLike2Party!"></video>'+playbackBar()+'</div><div class="chapters"></div>','film');
 select($$('[data-demo]',mb),'demo',mode);
 const root=$('.cinema'),v=$('video',root);
 const chapters=short?[[0,'Four & five dancers'],[5,'Changing formation'],[10,'Crossing paths']]:[[0,'Intro'],[10,'Transfer'],[45,'Baselines'],[60,'Method'],[75,'IBS'],[90,'Metrics'],[105,'More results']];
 $('.chapters').innerHTML=chapters.map(([t,n])=>btn(t,'<small>'+clockLabel(t,120)+'</small> '+n,'','time')).join('');
 const links=$$('[data-time]',mb);
 let current=-1;
 const player=connectPlayer(root,{auto:true,duration:short?12.7:120,film:true,onTime:t=>{
  const chapter=chapters.filter(x=>x[0]<=t).at(-1)[0];
  if(chapter!==current){current=chapter;select(links,'time',chapter)}
 }});
 links.forEach(b=>b.onclick=()=>player.playAt(+b.dataset.time));
 v.onclick=player.switchPlay;
 function fullLabel(){
  const text=document.fullscreenElement===root?'Exit fullscreen':'Fullscreen';
  player.expand.title=text;player.expand.setAttribute('aria-label',text)
 }
 player.expand.onclick=async()=>{
  if(document.fullscreenElement===root)await document.exitFullscreen();
  else if(root.requestFullscreen&&document.fullscreenEnabled){try{await root.requestFullscreen()}catch{modal.classList.toggle('theater')}}
  else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();
  else modal.classList.toggle('theater')
 };
 root.onfullscreenchange=fullLabel;fullLabel()
}
const detail=(name,txt)=>'<button class="link" data-fig="'+name+'">'+txt+icon('expand')+'</button>';
const pic=(k,alt)=>'<button data-fig="'+k+'" class="figure"><img loading="lazy" src="'+base+k+'.png" alt="'+alt+'">'+expanded+'</button>';
const methodRoot=$('#methodbody');
function method(which){
 dispose(methodRoot);select($$('#methods button'),'tab',which);
 if(which==='pipeline'){
  const steps=[
  ['Inputs','The photo supplies appearance. The driving video supplies movement. During training we add noise to the target video. At inference we start with noise in its place.',0,21],
  ['Token sequence','A frozen video encoder compresses the three inputs into tokens. We concatenate them so a target token can draw on both the photo and the motion sequence.',22,48],
  ['Denoising','Only the self-attention layers of Wan2.1-I2V-14B are trained. RARC changes how the model positions reference tokens. IBS guides which person those tokens belong to.',71,8],
  ['Output video','A frozen decoder turns the denoised tokens back into frames. The people keep the appearance of the photo while following the driving video.',79,21]];
  methodRoot.innerHTML='<div class="split"><div class="diagram"><div class="pipeline"><img src="'+base+'Pipeline.png" alt="Reference photo, target and driving video flow through a shared transformer"><div class="focusbox"></div>'+steps.map(([title,_,y,h],i)=>'<button type="button" aria-label="'+title+'" data-stage="'+i+'" style="top:'+y+'%;height:'+h+'%"></button>').join('')+'</div></div><div class="story"><h3>From one photo to a moving group</h3><div class="steps">'+steps.map(([title,txt],i)=>'<button data-stage="'+i+'"><b>0'+(i+1)+'</b><span>'+title+'<small>'+txt+'</small></span></button>').join('')+'</div>'+detail('Pipeline','Enlarge pipeline')+'</div></div>';
  function step(n){select($$('[data-stage]',methodRoot),'stage',n);const box=$('.focusbox');box.style.top=steps[n][2]+'%';box.style.height=steps[n][3]+'%'}
  $$('[data-stage]',methodRoot).forEach(b=>b.onclick=()=>step(+b.dataset.stage));step(0)
 }else if(which==='rarc'){
  methodRoot.innerHTML=`
   <div class="split rarc-layout">
    <div class="wipebox">
     <div class="rarc-grid">
      <div class="ref-label">Reference image</div>
      <div class="wipe-labels"><span>Standard RoPE</span><span>RARC</span></div>
      <button class="ref-photo" type="button" aria-label="Enlarge reference image">
       <img id="rarc-photo" alt="">${expanded}
      </button>
      <div id="wipe">
       <img id="before" alt="Generated frame with standard RoPE">
       <img id="after" alt="Generated frame with RARC">
       <div class="divline"><b>${icon('drag')}</b></div>
       <input type="range" min="0" max="100" value="50" aria-label="Reveal standard RoPE on the left or RARC on the right">
      </div>
     </div>
     <div class="toolrow"><div class="chips"><button data-kind="face">Face</button><button data-kind="hands">Hands</button></div><div id="frames"></div></div>
    </div>
    <div class="story">
     <h3>Reference Asymmetric RoPE Conditioning</h3>
     <p>More pixels help resolve small faces and fingers. A denser reference grid also stretches the position coordinates beyond the video grid. RARC rescales the spacing so extra detail fits within the same spatial range.</p>
     ${pic('RARC','Reference crops showing how RARC preserves faces and hands')}
     <p class="hint">Both methods use the photo on the left. Drag the divider to compare the same frame, or click the photo to enlarge it.</p>
     ${detail('Ablations','All frames from Figure 7')}
    </div>
   </div>`;
  let type='face',frame=1;
  const change=()=>{const num=type==='face'?3:4;frame=(num+frame)%num;
   const ref=$('.ref-photo'),photo=$('#rarc-photo'),name='rarc-ref-'+type;
   if(ref.dataset.fig!==name){
    ref.dataset.fig=name;photo.src=base+name+'.jpeg';
    photo.alt=type==='face'?'Reference portrait of a woman in a white top':'Full-length reference photo of a dancer with pink hair in a black outfit';
   }
   $('#before').src=base+type+'-hr-'+frame+'.jpeg';$('#after').src=base+type+'-rarc-'+frame+'.jpeg';
   $('#wipe').dataset.kind=type;select($$('[data-kind]',methodRoot).filter(e=>e.tagName==='BUTTON'),'kind',type);
   pager($('#frames'),'Frame',frame,num,delta=>{frame+=delta;change()})};
  $$('button[data-kind]').forEach(b=>b.onclick=()=>{type=b.dataset.kind;frame=1;change()});
  $('#wipe input').oninput=e=>$('#wipe').style.setProperty('--split',e.target.value+'%');change()
 }else{
  methodRoot.innerHTML='<div class="split bind"><div class="story"><h3>Identity Binding Supervision</h3><p>When dancers overlap, a hand may move in front of a different face. During training, IBS rewards target tokens for attending to their own person in the reference image. It ignores background and ambiguous tokens.</p><p class="hint">Select a person to trace their mask, labeled tokens and matching attention block.</p><div class="chips"><button data-who="a">Person A</button><button data-who="b">Person B</button></div><p id="explain" aria-live="polite"></p></div><div><div class="binding"><img src="'+base+'IBS.png" alt="Person A in red and person B in green, with corresponding reference and target token maps"><div id="highlights"></div></div>'+detail('IBS','Enlarge IBS diagram')+'</div></div><h3 class="subhead">Who moves to the front?</h3><p class="lead">Follow the dancer in purple, second from the left in the photo.</p><div id="ibscompare"></div>';
  const regions={a:[[5,18,7,38],[9,59,10,36],[34,18,10,38],[37,60,9,35],[69,38,15,29]],b:[[18,18,10,38],[15,59,10,36],[47,18,11,38],[43,59,8,37],[84,67,15,29]]};
  for(const [k,rs] of Object.entries(regions)){
   $('.binding').insertAdjacentHTML('beforeend',rs.map(([x,y,w,h])=>'<button class="region" aria-label="Trace person '+k.toUpperCase()+'" data-who="'+k+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"></button>').join(''))
  }
  function who(n){select($$('[data-who]'),'who',n);
   const rects=regions[n];
   $('#highlights').className=n;$('#highlights').innerHTML=rects.map(([x,y,w,h])=>'<i style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"></i>').join('');
   $('#explain').textContent=n==='a'?'A’s red target tokens should attend to A’s red reference tokens, even when the arm crosses in front of B.':'B’s green tokens are matched to B in the reference photo. The gray occluded area does not provide a training label.'}
  $$('[data-who]').forEach(b=>{b.onclick=()=>who(b.dataset.who)});who('a');
  const media={reference:{src:base+'ibs-reference.png'},ours:data.ibsResult};for(const k of ['driving','woibs'])media[k]={src:base+'ibs-'+k+'.mp4',poster:base+'ibs-'+k+'.jpg',duration:2.7};
  viewer($('#ibscompare'),media,['reference','driving','woibs','ours'],{title:'Identity Binding Supervision',speed:0.5,labels:{ours:'With IBS'}})
 }
}
function pager(node,title,index,n,onStep){
 node.classList.add('pager');node.innerHTML=uiBtn('','prev','Previous '+title,'left')+'<span>'+title+' '+(index+1)+' / '+n+'</span>'+uiBtn('','next','Next '+title,'right');
 $$('button',node).forEach(b=>b.onclick=()=>onStep(b.dataset.act==='prev'?-1:1))
}
const stages=[
 ['Collect motion','Start with body motion recorded as SMPL-X sequences, from a single performer to groups of seven.'],
 ['Filter motion','Remove static and repetitive sequences, sudden pose jumps, and bodies that pass through one another.'],
 ['Sample appearances','Choose two different sets of people, varying body shape, clothing, hair and background.'],
 ['Render both casts','Apply the same movement and camera path to both casts. The renderer also records which pixels belong to each person.']];
$('#stages').innerHTML=stages.map(([t,_],i)=>btn(i,'<span>'+(i+1)+'</span>','stage','process')).join('');
function stage(n){select($$('[data-process]'),'process',n);$('#stagecopy').innerHTML='<h4>'+stages[n][0]+'</h4><p>'+stages[n][1]+'</p>'}
$$('[data-process]').forEach((b,i)=>{b.style.width=[23.2,22.9,23,30.9][i]+'%';b.setAttribute('aria-label',stages[i][0]);b.onclick=()=>stage(i)});stage(0);
let count=5,pair=1;
$('#counts').innerHTML=Array.from({length:7},(_,i)=>btn(i+1,(i+1)+(i?' people':' person'),'','people')).join('');
function twins(){
 const rows=data.datasetSamples.filter(x=>x.people===count);pair=(rows.length+pair)%rows.length;
 select($$('[data-people]'),'people',count);pager($('#pairs'),'Pair',pair,rows.length,s=>{pair+=s;twins()});
 viewer($('#twins'),rows[pair].media,['driving','gt'],{title:'MotionTwin · '+count+' people',labels:{driving:'Driving video',gt:'Paired target'}})
}
$$('[data-people]').forEach(b=>b.onclick=()=>{count=+b.dataset.people;pair=0;twins()});
let sceneId='example-74',other='scail2',filter='Main';
const sets={'Main':order.mainSampleIds,'Additional':order.additionalSampleIds,'Single-person baselines':order.additionalBaselineIds};
function results(){
 const ids=sets[filter],index=ids.indexOf(sceneId),s=sample(sceneId);
 const competitors=[...order.mainModelOrder,'steadydancer','wan22animate'].filter(k=>k!=='ours'&&s.media[k]);
 if(!competitors.includes(other)&&other!=='all')other=competitors[0];
 $('#chooser').innerHTML='<div class="toolrow"><div id="subsets" class="chips">'+Object.keys(sets).map(k=>btn(k,k,'','filter')).join('')+'</div><div id="exnav"></div></div><div class="previews">'+ids.map((x,i)=>'<button aria-label="Choose scene '+(i+1)+' of '+ids.length+'" data-scene="'+x+'"><img loading="lazy" src="'+sample(x).media.ours.poster+'" alt=""></button>').join('')+'</div><div class="toolrow"><strong>'+s.people+(s.people===1?' person':' people')+'</strong><label class="against">Compare with <select class="choose" id="other">'+[...competitors,'all'].map(k=>'<option value="'+k+'">'+(names[k]||'All methods')+'</option>').join('')+'</select></label></div>';
 select($$('[data-filter]'),'filter',filter);select($$('[data-scene]'),'scene',sceneId);
 const curr=$('[data-scene].on');curr.parentElement.scrollLeft=curr.offsetLeft-curr.parentElement.clientWidth/2+curr.offsetWidth/2;
 const nav=$('#exnav');nav.className='pager';
 nav.innerHTML=uiBtn('','prev','Previous scene','left')+uiBtn('','next','Next scene','right');
 $$('button',nav).forEach(b=>b.onclick=()=>{const offset=b.dataset.act==='next'?1:-1;sceneId=ids[(index+ids.length+offset)%ids.length];results()});
 $$('[data-filter]').forEach(el=>el.onclick=()=>{filter=el.dataset.filter;sceneId=sets[filter][0];results()});
 $$('[data-scene]').forEach(el=>el.onclick=()=>{sceneId=el.dataset.scene;results()});
 const refreshResults=(state={})=>viewer($('#comparison'),s.media,['reference','driving',...other==='all'?competitors:[other],'ours'],{...state,shape:s.layout,title:'Motion transfer · '+s.people+(s.people===1?' person':' people')});
 $('#other').value=other;$('#other').onchange=e=>{other=e.target.value;refreshResults(players.get($('#comparison')).snapshot())};refreshResults()
}
function chart(n){
 select($$('[data-metric]'),'metric',n);const rows=[['MultiAnimate',83.6,81.92],['Wan-Animate 2',60.35,59.55],['SCAIL',85.14,84.22],['SCAIL-2',84.06,83.35],['WeLike2Party!',95.69,94.96]];
 $('#bars').innerHTML=rows.map((row,i)=>'<div class="bar '+(i===4?'best':'')+'"><span>'+row[0]+'</span><div><b style="width:'+row[n+1]+'%"></b></div><strong>'+row[n+1].toFixed(2)+'%</strong></div>').join('')
}
$$('[data-metric]').forEach(el=>el.onclick=()=>chart(+el.dataset.metric));
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-demo],[data-tab],[data-fig]');if(!b)return;
 if(b.dataset.demo)demo(b.dataset.demo);if(b.dataset.fig)showFigure(b.dataset.fig);if(b.dataset.tab)method(b.dataset.tab)
});
const menu=$('#menu');function menuOpen(on){menu.setAttribute('aria-expanded',on);$('#nav').classList.toggle('open',on);menu.innerHTML=icon(on?'close':'menu')}
menu.onclick=()=>menuOpen(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.composedPath().includes(menu)&&$('#nav').classList.contains('open'))menuOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menuOpen(false)});
const links=$$('nav a');function nav(){
 const match=links.filter(a=>$(a.hash).getBoundingClientRect().top<=150).at(-1);
 links.forEach(a=>a.classList.toggle('active',a===match&&$('#citation').getBoundingClientRect().top>180))
}
addEventListener('scroll',nav,{passive:true});nav();
$('#copy').onclick=async function(){
 const t=$('#bib').textContent;let ok=false;
 try{await navigator.clipboard.writeText(t);ok=true}catch{const r=document.createRange();r.selectNodeContents($('#bib'));getSelection().removeAllRanges();getSelection().addRange(r);ok=document.execCommand('copy')}
 this.innerHTML=ok?icon('check')+'Copied':'Select and copy';setTimeout(()=>this.innerHTML=icon('copy')+'Copy BibTeX',2300)
};
method(location.hash==='#rarc'?'rarc':'pipeline');twins();results();chart(0);
addEventListener('hashchange',()=>{if(location.hash==='#rarc')method('rarc')});

