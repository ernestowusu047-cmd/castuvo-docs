'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const desk=$('#desk'), modal=$('#panel'), body=$('#body'), out=$('#air canvas'), pv=$('#next canvas');
const palette=['#cc3737','#db7a23','#d9ba26','#33a754','#27b6c9','#3775ce','#9746c3'];
const paths={
 Studio:'M2 5h13v14H2z M15 10l7-4v12l-7-4',
 Guests:'M7 12a4 4 0 1 1 .1 0M1 21q1-12 13 0M15 4q7 4 0 8M17 15q4 1 5 6',
 Titles:'M5 8V5h14v3M12 5v11M9 16h6M2 20h20',
 Audio:'M2 10v4M7 6v12M12 3v18M17 8v8M22 5v14',
 Replay:'M3 5v5h5M3 10a9 9 0 1 1 0 5M10 9l5 3-5 3Z',
 Outputs:'M2 5h9v14H2zM14 12h8m-4-4 4 4-4 4',
 Tools:'M2 7h20v13H2ZM8 7V4h8v3M2 12h20M7 10v4M17 10v4',
 Help:'M12 2a10 10 0 1 0 .01 0M9 9a3 3 0 1 1 4 3l-1 2m0 3v.3',
 Settings:'M2 6h9m4 0h7M2 17h4m4 0h12M13 4a2 2 0 1 0 .01 0M8 15a2 2 0 1 0 .01 0',
 folder:'M2 5h8l2 3h10v12H2Z',pause:'M8 5v14m8-14v14',lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3',
 grid:'M8 3v18m8-18v18M3 8h18M3 16h18',list:'M2 5h18M2 12h10M2 19h10M15 9l7 5-7 5Z',
 layers:'M2 8l10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',
 screen:'M2 4h20v13H2zM12 17v4M7 21h10',record:'M12 2a10 10 0 1 1-.01 0M12 8a4 4 0 1 0 .01 0',
 live:'M5 4q-8 8 0 16m14-16q8 8 0 16M8 7q-5 5 0 10m8-10q5 5 0 10M12 10a2 2 0 1 1-.01 0',
 down:'M5 9l7 7 7-7',take:'M2 12h15M11 5l7 7-7 7M22 4v16',
 move:'M12 2v20M2 12h20M9 5l3-3 3 3M5 9l-3 3 3 3M19 9l3 3-3 3M9 19l3 3 3-3',
 image:'M2 4h20v16H2ZM2 17l7-7 5 5 3-3 5 5M16 7v1',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 loop:'M3 12V7h17l-4-4m4 4-4 4M21 13v5H4l4 4m-4-4 4-4',
 hide:'M3 3l18 18M2 12q9-14 20 0-10 14-20 0',
 headphones:'M3 17v-5a9 9 0 0 1 18 0v5M3 13h4v8H3ZM17 13h4v8h-4Z',sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q6 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6'
};
function icon(key){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>'}
function el(tag,host,cls='',text=''){const n=document.createElement(tag);n.className=cls;n.textContent=text;host.append(n);return n}
function btn(host,text,act,cls='',symbol='',label=text){
 const b=el('button',host,cls,text);
 if(symbol)b.insertAdjacentHTML('afterbegin',icon(symbol));
 b.title=label;b.setAttribute('aria-label',label);b.onclick=act;return b
}
function range(host,name,min,max,value,fn){
 const r=el('input',host);Object.assign(r,{type:'range',min,max,value});r.setAttribute('aria-label',name);r.oninput=()=>fn(+r.value);return r
}
function panel(name,wide=false){
 $('#heading').textContent=name;body.replaceChildren();modal.style.width=wide?'860px':'480px';
 if(!modal.open)modal.showModal();
}
function closePanel(){modal.close()}
$('#dismiss').onclick=closePanel;
modal.onclick=e=>{if(e.target===modal && (e.clientX<modal.offsetLeft||e.clientX>modal.offsetLeft+modal.offsetWidth))closePanel()};
const note=t=>el('p',body,'',t), status=t=>$('#status').textContent=t;
function field(name,value){
 const input=el('input',el('label',body,'',name));input.value=value;input.maxLength=60;return input
}
const choices=['Fade','Zoom','Wipe','Slide','Fly','CrossZoom','FlyRotate','Cube','Zooming cube','VerticalWipe','VerticalSlide','Merge','WipeReverse','SlideReverse','VerticalWipeReverse','VerticalSlideReverse','Stinger 1','Stinger 2','Stinger 3','Stinger 4'];
let slots=[['Fade',500],['Merge',1000],['Wipe',1000],['Zooming cube',1000]], effect='Fade',ms=500;
let sources=[],air,next,overlays=[],tab='Audio',filter=-1,paused=false,locked=false,black=false,showName='Studio Session',live=false,recording=false;
let progress=0,auto=false,shade=0,fadeStart=0,fadeFrom=0,start=0,trial=null,frame=0,tick=0,visible=true,dragSource;
const master={name:'Main mix',volume:60,mute:false};
const stock=new Image();stock.onload=()=>refresh();stock.src='assets/studio.png';
const make=(name,kind,color=4)=>({name,kind,color,volume:60,mute:false,loop:false,zoom:100,x:0,y:0,seconds:300,headline:'Castuvo',caption:'Standby — broadcast starting soon'});
const podcast=()=>['Host','Guest','Wide shot','Mixer'].map((n,i)=>make(n,i,[2,5,3,1][i]));
const starter=()=>[make('Color Bars','bars',2),make('Studio Gradient','gradient',5),make('Welcome Card','welcome',3),make('Show Countdown','count',1)];
const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
function picture(ctx,s){
 if(!s)return;
 ctx.save();ctx.translate(640+s.x,360+s.y);ctx.scale(s.zoom/100,s.zoom/100);ctx.translate(-640,-360);
 if(typeof s.kind==='number'){
  if(stock.naturalWidth){const w=stock.width/2,h=stock.height/2;ctx.drawImage(stock,s.kind%2*w+2,Math.floor(s.kind/2)*h+2,w-4,h-4,0,0,1280,720)}
 }else if(s.media){
  const m=s.media,w=m.videoWidth||m.naturalWidth,h=m.videoHeight||m.naturalHeight;
  if(w&&h){const k=Math.min(1280/w,720/h);ctx.drawImage(m,(1280-w*k)/2,(720-h*k)/2,w*k,h*k)}
 }else if(s.kind==='bars'){
  ['#bbb','#cc0','#0cc','#0c0','#c0c','#c00','#00c'].forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(i*1280/7,0,184,480)});
  ['#114','#fff','#305','#111','#060606','#222'].forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(i*1280/6,480,214,240)})
 }else{
  const g=ctx.createLinearGradient(0,0,0,720),gradient=s.kind==='gradient';
  g.addColorStop(0,gradient?'#14305c':'#212736');g.addColorStop(1,gradient?'#0c1222':'#090d16');
  if(s.kind!=='title'){ctx.fillStyle=g;ctx.fillRect(0,0,1280,720)}
  if(s.kind==='count'){
   ctx.fillStyle='white';ctx.font='bold 58px Segoe UI';ctx.fillText('STARTING IN',130,204);
   ctx.font='148px Segoe UI';ctx.fillText(clock(s.seconds),130,442);
   ctx.fillStyle='#f59f00';ctx.fillRect(0,530,1280*s.seconds/300,26);
  }else if(!gradient){
   const y=s.kind==='title'?495:225;
   if(y===495){ctx.fillStyle='#143865';ctx.fillRect(70,y,1100,190)}
   ctx.fillStyle='#2e86de';ctx.fillRect(70,y,15,y===495?190:262);
   ctx.font='bold 68px Segoe UI';ctx.fillStyle='white';ctx.fillText(s.headline,122,y+82,990);
   ctx.font='bold 48px Segoe UI';ctx.fillStyle=y===495?'white':'#2e86de';ctx.fillText(s.caption,122,y+150,990)
  }
 }
 ctx.restore()
}
function surface(c){const ctx=c.getContext('2d');ctx.setTransform(c.width/1280,0,0,c.height/720,0,0);ctx.fillStyle='black';ctx.fillRect(0,0,1280,720);return ctx}
function blend(ctx,a,b,t,k){
 if(t<=0){picture(ctx,a);return}
 const rev=k.includes('Reverse')?-1:1,v=k.startsWith('Vertical');
 const layer=(s,alpha=1,x=0,y=0,z=1,angle=0)=>{
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(640+x,360+y);ctx.rotate(angle);ctx.scale(z,z);ctx.translate(-640,-360);picture(ctx,s);ctx.restore()
 };
 if(k.includes('Wipe')){
  picture(ctx,a);ctx.save();ctx.beginPath();ctx.rect(v?0:rev<0?1280*(1-t):0,v&&rev<0?720*(1-t):0,v?1280:1280*t,v?720*t:720);ctx.clip();picture(ctx,b);ctx.restore()
 }else if(k.includes('Slide')){
  const x=v?0:1280*rev,y=v?720*rev:0;layer(a,1,x*t,y*t);layer(b,1,x*(t-1),y*(t-1))
 }else if(k.toLowerCase().includes('cube')){
  const z=k==='Cube'?1:1-t*(1-t);
  const from=()=>layer(a,1,-640*t,0,(1-.4*t)*z);
  const to=()=>layer(b,1,640*(1-t),0,(.6+.4*t)*z);
  if(t>.5){from();to()}else{to();from()}
 }else if(k.startsWith('Stinger')){
  picture(ctx,t<.5?a:b);ctx.fillStyle=['#d63a22','#8dd3ea','#221b20','#f6f0f2'][+k.at(-1)-1];ctx.fillRect(2560*t-1280,0,1280,720)
 }else if(k.startsWith('Fly')){
  picture(ctx,a);layer(b,1,192*(t-1),108*(t-1),t,k==='FlyRotate'?(t-1)*Math.PI:0)
 }else if(k==='Zoom'){picture(ctx,a);layer(b,1,0,0,t)}
 else {
  layer(a);layer(b,t,0,0,k==='CrossZoom'?2-t:1);
  if(k==='Merge'){
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=t*(1-t)*.5;
   ctx.drawImage(ctx.canvas,0,0,1280,720);ctx.restore()
  }
 }
}
function paint(){
 const a=surface(out),b=surface(pv);
 blend(a,air,next,progress,effect);
 for(const o of overlays)if(o.on)picture(a,o.s);
 if(shade){a.fillStyle='rgba(0,0,0,'+shade+')';a.fillRect(0,0,1280,720)}
 if(trial)blend(b,air,next,trial.t,trial.kind);else picture(b,next);
 const mirror=$('#mirror');if(mirror)surface(mirror).drawImage(out,0,0,1280,720)
}
function schedule(){if(!frame)frame=requestAnimationFrame(move)}
function move(now){
 frame=0;
 if(auto){progress=Math.max(0,(now-start)/ms);if(progress>=1)cut();else $('#bar').value=progress*1000}
 if(fadeStart){const f=Math.min(1,Math.max(0,(now-fadeStart)/500));shade=fadeFrom+(Number(black)-fadeFrom)*f;if(f===1)fadeStart=0}
 if(trial){trial.t=Math.max(0,(now-trial.start)/trial.ms);if(trial.t>=1)trial=null}
 paint();if(auto||fadeStart||trial)schedule()
}
function cut(){
 if(!next)return;
 [air,next]=[next,air];
 if(!paused&&air.media?.play){
  if(air.replay||air.media.ended)air.media.currentTime=0;
  air.media.play().catch(()=>status('Resume video playback in the studio.'))
 }
 if(next!==air){next.media?.pause?.();next.timedOut=true}
 air.timedOut=false;timer();
 auto=false;progress=0;$('#bar').value=0;
 status('On Air · '+air.name+'    /    Next · '+next.name);sync()
}
function take(kind=effect,time=ms){
 if(progress||auto||!next||next===air)return;
 effect=kind;ms=time;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return cut();
 start=performance.now();auto=true;sync();schedule()
}
function choose(s){
 if(auto||progress){status('Finish the current transition first.');return false}
 next=s;sync();return true
}
function toggleBlack(){
 fadeFrom=shade;fadeStart=performance.now();black=!black;
 $('#black').classList.toggle('hot',black);$('#black').setAttribute('aria-pressed',black);
 audio();status(black?'Fading to black':'Restoring programme');schedule()
}
$('#cut').onclick=cut;$('#take').onclick=()=>take();$('#black').onclick=toggleBlack;
$('#bar').oninput=e=>{
 auto=false;progress=air===next?0:e.target.value/1000;
 if(progress===1)cut();else{e.target.value=progress*1000;paint()}
};
function slotMenu(i){
 panel('Transition '+(i+1));const grid=el('div',body,'options');
 for(const k of choices)btn(grid,k,()=>{slots[i][0]=k;renderSlots();closePanel()},slots[i][0]===k?'blue':'');
 const row=el('div',body,'row','Time');const time=el('input',row);Object.assign(time,{type:'number',min:100,max:5000,step:50,value:slots[i][1]});
 time.setAttribute('aria-label','Duration in milliseconds');time.style.width='100px';time.onchange=()=>{time.value=slots[i][1]=Math.max(100,Math.min(5000,+time.value));renderSlots()};
 el('span',row,'','ms');btn(row,'Try it',()=>{trial={kind:slots[i][0],start:performance.now(),ms:slots[i][1],t:0};closePanel();schedule()},'blue push');
 note('Try it previews the effect in Next. Stingers use sample colour sweeps.')
}
function renderSlots(){
 all('.slot').forEach((host,i)=>{
  host.replaceChildren();const [k,t]=slots[i];
  const b=btn(host,k,()=>take(k,t),'','',k);b.title=k+' · '+t+' ms';if(k.length>12)b.style.fontSize='9px';
  btn(host,'',()=>slotMenu(i),'','down','Change transition '+(i+1))
 })
}
function overlay(i,s){
 const o=overlays[i];if(o.s===s)o.on=!o.on;else{o.s=s;o.on=true}
 sync();if(tab==='Layers')side()
}
function audio(){
 for(const s of sources)if(s.media?.tagName==='VIDEO'){
  const enabled=!(master.mute||s.mute||black||s!==air);
  const level=enabled?Math.pow(10,(s.volume+master.volume-130)/100):0;
  if(s.gain){
   s.gain.gain.setTargetAtTime(s.volume&&master.volume?level:0,audioContext.currentTime,.015);
   s.media.muted=false
  }else{
   s.media.muted=!enabled;
   s.media.volume=(s.volume*master.volume)/10000
  }
  s.media.loop=s.loop
 }
}
function sync(){
 $('#air strong').textContent=air.name;$('#next strong').textContent=next.name;
 for(const s of sources){
  const c=s.card;if(!c)continue;
  c.classList.toggle('live',s===air);c.classList.toggle('preview',s===next);
  s.tags.replaceChildren();
  if(s===air)el('b',s.tags,'on','On Air');
  if(s===next)el('b',s.tags,'queued','Next');
  overlays.forEach((o,i)=>{
   s.buttons[i]?.classList.toggle('hot',o.s===s&&o.on);
   if(o.s===s&&o.on)el('b',s.tags,'on','Overlay '+(i+1))
  });
  s.muteBtn.innerHTML=icon(s.mute?'mute':'sound');s.muteBtn.classList.toggle('active',!s.mute)
 }
 all('.slot').forEach((d,i)=>d.firstChild.classList.toggle('active',auto&&effect===slots[i][0]));
 audio();paint();if(tab==='Live')side()
}
function track(host,s){
 const row=el('div',host,'track');
 const toggle=btn(row,'',()=>{s.mute=!s.mute;sync();refreshMute()},'',s.mute?'mute':'sound','Mute '+s.name);
 const label=el('span',row,'',s.name);if(s!==master)label.style.borderColor=palette[s.color];
 const db=el('div',row);
 function refreshMute(){
  toggle.innerHTML=icon(s.mute?'mute':'sound');toggle.classList.toggle('hot',s.mute);
  db.textContent=s.mute?'Muted':s.volume?Math.round((s.volume-65)/5)+' dB':'−∞ dB'
 }
 range(row,'Level for '+s.name,0,100,s.volume,v=>{s.volume=v;refreshMute();audio()});refreshMute()
}
function mixer(){
 panel('Audio mixer',true);note('Adjust source levels and the main mix. Sample pictures are silent. Add a local video for audio playback.');
 [master,...sources].forEach(s=>track(body,s));btn(body,'Apply',()=>{closePanel();side()},'blue')
}
function side(){
 const host=$('#side');host.replaceChildren();$('#tabs').replaceChildren();
 for(const k of ['Audio','Guests','Layers','Live'])btn($('#tabs'),k,()=>dock(k),tab===k?'active':'');
 btn($('#tabs'),'×',()=>desk.classList.add('closed'),'bare','','Close panel');
 all('#rail button').forEach(b=>b.classList.toggle('active',b.title===tab));
 if(tab==='Audio'){
  track(host,master);el('div',host,'note','Playing on this browser').insertAdjacentHTML('afterbegin',icon('headphones'));
  sources.forEach(s=>track(host,s));btn(host,'Open full mixer',mixer,'full','Audio')
 }else if(tab==='Layers'){
  overlays.forEach((o,i)=>{
   el('strong',host,'','Overlay '+(i+1));const select=el('select',host);
   select.setAttribute('aria-label','Overlay '+(i+1));select.add(new Option('None',''));
   sources.forEach((s,j)=>select.add(new Option(s.name,j,false,s===o.s)));
   select.onchange=()=>{o.s=sources[select.value];o.on=!!o.s;sync();side()};
   btn(host,o.on?'Hide':'Show',()=>overlay(i,o.s),o.on?'hot':'').disabled=!o.s
  })
 }else if(tab==='Guests'){
  el('p',host,'note','Try a sample guest in Next. Live invitations and phone cameras are available in the Windows app.');
  btn(host,'Add sample guest',()=>addSource(podcast()[1]),'blue');
  const link=el('a',host,'note','Phone camera guide ↗');link.href='/guides.html#phone';link.target='_top'
 }else{
  el('strong',host,'',live?'Live rehearsal':'Offline');el('p',host,'note','Browser rehearsal only. No account is connected and no video is sent.');
  btn(host,live?'End rehearsal':'Go Live',rehearse,live?'hot':'blue');
  el('div',host,'note','On Air • '+air.name);btn(host,'Show programme',mirror)
 }
}
function dock(k){desk.classList.remove('closed');tab=k;side();if(document.body.classList.contains('expanded')&&innerWidth<=760)$('#dock').scrollIntoView({block:'nearest'})}
function search(){
 const term=$('#search').value.trim().toLowerCase();
 for(const s of sources)s.card.hidden=!!s.hidden||(filter>=0&&s.color!==filter)||!s.name.toLowerCase().includes(term);
 all('#filters button').forEach((b,i)=>{b.classList.toggle('active',filter===i);b.setAttribute('aria-pressed',filter===i)});
 $('#count').textContent=sources.length
}
$('#search').oninput=search;
palette.forEach((color,i)=>btn($('#filters'),'',()=>{filter=filter===i?-1:i;search()},'','', 'Filter '+['red','orange','yellow','green','cyan','blue','purple'][i]).style.backgroundColor=color);
function cards(){
 const host=$('#cards'),scroll=host.scrollLeft;host.replaceChildren();
 sources.forEach((s,i)=>{
  const c=s.card=el('article',host,'card');
  const thumb=btn(c,'',()=>choose(s),'thumb','','Select '+s.name);
  s.image=el('canvas',thumb);s.image.width=464;s.image.height=261;s.tags=el('span',thumb,'badges');
  const name=el('div',c,'name',(i+1)+'  '+s.name);name.style.borderColor=palette[s.color];name.draggable=true;
  name.ondragstart=()=>dragSource=s;c.ondragover=e=>e.preventDefault();c.ondrop=e=>{
   e.preventDefault();if(!dragSource)return;
   sources.splice(sources.indexOf(dragSource),1);sources.splice(i,0,dragSource);dragSource=null;refresh()
  };name.ondragend=()=>dragSource=null;
  const row=el('div',c,'row');
  btn(row,'Close',()=>remove(s));btn(row,'Quick Play',()=>{if(choose(s))take('Fade',ms)});
  btn(row,'Cut',()=>{if(choose(s))cut()});
  btn(row,'',()=>{s.loop=!s.loop;audio();cardsAndSync()},s.loop?'active':'','loop','Loop '+s.name);
  const tools=el('div',c,'row');
  s.buttons=[0,1,2].map(j=>btn(tools,String(j+1),()=>overlay(j,s),'','','Overlay '+(j+1)+' from '+s.name));
  btn(tools,'',()=>{s.hidden=true;cardsAndSync()},'','hide','Hide '+s.name);
  s.muteBtn=btn(tools,'',()=>{s.mute=!s.mute;sync();side()},'','sound','Toggle audio for '+s.name);
  btn(tools,'',()=>edit(s),'','Settings','Settings for '+s.name);
  btn(tools,'•••',()=>more(s),'','','More choices for '+s.name)
 });
 $('#hidden')?.remove();
 const n=sources.filter(s=>s.hidden).length;
 if(n){const b=btn($('#shelf'),n+' hidden',()=>{sources.forEach(s=>s.hidden=false);cardsAndSync()});b.id='hidden';$('#filters').before(b)}
 if(!sources.length)btn(host,'Add source',picker,'blue');
 search();host.scrollLeft=scroll
}
function cardsAndSync(){cards();refresh();sync()}
function refresh(){
 for(const s of sources)if(s.image)picture(surface(s.image),s);
 if(air)paint()
}
function rebuild(){cardsAndSync();side()}
function addSource(s){
 closePanel();sources.push(s);if(s.kind==="count")timer();filter=-1;$('#search').value='';if(!auto&&!progress)next=s;
 rebuild();$('#cards').scrollLeft=$('#cards').scrollWidth;status(s.name+' added')
}
function dispose(s){if(s.media){s.node?.disconnect();s.gain?.disconnect();s.media.pause?.();URL.revokeObjectURL(s.media.src);s.media.removeAttribute('src')}}
function remove(s){
 if(sources.length===1){status('Keep one source in the demo. Add another first.');return}
 auto=false;progress=0;$('#bar').value=0;dispose(s);sources=sources.filter(x=>x!==s);
 if(air===s)air=next===s?sources[0]:next;
 if(next===s||air===next)next=sources.find(v=>v!==air)||air;
 overlays.forEach(o=>{if(o.s===s){o.s=null;o.on=false}});rebuild()
}
function more(s){
 panel(s.name);btn(body,'Overlay 4',()=>{overlay(3,s);closePanel()});
 btn(body,'Move to first position',()=>{sources=[s,...sources.filter(x=>x!==s)];rebuild();closePanel()});
 btn(body,'Start countdown again',()=>{s.seconds=300;s.timedOut=false;timer();closePanel();refresh()}).hidden=s.kind!=='count';
 btn(body,'Arrange',()=>arrange(s));btn(body,'Settings',()=>edit(s))
}
function edit(s,isNew=false){
 panel(isNew?'Title designer':'Source settings');
 const name=field('Name',s.name),isTitle=['welcome','title'].includes(s.kind);
 const headline=isTitle&&field('Headline',s.headline),caption=isTitle&&field('Description',s.caption);
 const color=el('select',el('label',body,'','Category'));
 ['Red','Orange','Yellow','Green','Cyan','Blue','Purple'].forEach((c,i)=>color.add(new Option(c,i,false,i===s.color)));
 btn(body,isNew?'Add title':'Apply',()=>{
  s.name=name.value.trim()||s.name;s.color=+color.value;
  if(isTitle){s.headline=headline.value;s.caption=caption.value}
  if(isNew)addSource(s);else{closePanel();rebuild()}
 },'blue')
}
function arrange(s){
 panel('Arrange · '+s.name,true);
 const c=el('canvas',body);c.width=800;c.height=450;c.style.touchAction='none';
 const copy={...s},controls={};
 function update(){picture(surface(c),copy);for(const k in controls)controls[k].value=copy[k]}
 for(const [label,k,min,max] of [['Zoom','zoom',20,250],['Pan X','x',-640,640],['Pan Y','y',-360,360]]){
  controls[k]=range(el('label',body,'',label),label,min,max,copy[k],v=>{copy[k]=v;update()})
 }
 c.onpointerdown=e=>c.setPointerCapture(e.pointerId);
 c.onpointermove=e=>{if(!c.hasPointerCapture(e.pointerId))return;
  for(const [k,d,n] of [['x',e.movementX,640],['y',e.movementY,360]])copy[k]=Math.max(-n,Math.min(n,copy[k]+d*1280/c.getBoundingClientRect().width));
  update()
 };
 const row=el('div',body,'row');btn(row,'Reset',()=>{Object.assign(copy,{x:0,y:0,zoom:100});update()});
 btn(row,'Apply',()=>{Object.assign(s,{x:copy.x,y:copy.y,zoom:copy.zoom});closePanel();refresh()},'blue push');update()
}
function localFile(file,replay=false){
 if(!file)return;
 const video=file.type.startsWith('video/'),m=document.createElement(video?'video':'img'),s=make(file.name,'local');
 s.media=m;m.src=URL.createObjectURL(file);
 m.onerror=()=>{dispose(s);status('This file cannot be played in your browser.')};
 if(!video){m.onload=()=>addSource(s);return}
 m.playsInline=true;m.muted=true;s.replay=replay;
 try{enableMix();connectMedia(s)}catch{status('Audio mixing unavailable in this browser.')}
 function step(){
  if(!sources.includes(s))return;
  if(visible||recording||replayRecorder){picture(surface(s.image),s);if(air===s||next===s||overlays.some(o=>o.on&&o.s===s))paint()}
  if(m.requestVideoFrameCallback)m.requestVideoFrameCallback(step)
 }
 m.onloadeddata=()=>{m.onloadeddata=null;addSource(s);step();if(!paused&&!replay)m.play().catch(()=>status('Press Pause twice to start playback.'))};
 if(!m.requestVideoFrameCallback)m.ontimeupdate=step
}
function title(){edit({...make('Lower third','title',6),headline:'Guest name',caption:'In the studio'},true)}
function picker(){
 panel('Add source');note('Choose a sample, or load an image or video from this device. Files stay in this tab.');
 const grid=el('div',body,'options');
 for(const s of [...podcast(),...starter()])btn(grid,s.name,()=>addSource(s));
 btn(body,'Title designer',title);
 const file=el('input',el('label',body,'','Image or video'));file.type='file';file.accept='image/*,video/*';file.onchange=()=>localFile(file.files[0])
}
$('#add').onclick=picker;
function mirror(){
 panel('On Air',true);const c=el('canvas',body);c.width=1280;c.height=720;c.id='mirror';paint()
}
function save(url,name){const a=document.createElement('a');a.href=url;a.download=name;a.click()}
function snapshot(){save(out.toDataURL(),'Castuvo.png')}
// Capture only the composed canvas and audio from user-selected media.
let audioContext, mix, recorder, replayRecorder, generation=0;
function connectMedia(s){
 if(!audioContext)return;
 s.node=audioContext.createMediaElementSource(s.media);
 s.gain=audioContext.createGain();
 s.node.connect(s.gain);
 s.gain.connect(audioContext.destination);
 s.gain.connect(mix);
}
function enableMix(){
 if(!window.AudioContext)return;
 if(!audioContext){
  audioContext=new AudioContext();
  mix=audioContext.createMediaStreamDestination();
 }
 audioContext.resume().catch(()=>status('Audio playback needs a click in the studio.'))
}
function capture(limit,done){
 if(!out.captureStream||!window.MediaRecorder){status('Recording needs a browser with MediaRecorder.');return}
 const stream=out.captureStream(30),parts=[];
 let rec,heartbeat,timeout;
 function release(){
  clearInterval(heartbeat);clearTimeout(timeout);
  stream.getTracks().forEach(t=>t.stop())
 }
 try{
  enableMix();
  if(mix)stream.addTrack(mix.stream.getAudioTracks()[0].clone());
  rec=new MediaRecorder(stream);
  rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
  rec.onstop=()=>{
   release();
   const ext=rec.mimeType.includes('mp4')?'mp4':'webm';
   done(parts.length?new File(parts,['Castuvo-',Date.now(),'.',ext].join(''),{type:rec.mimeType.split(';')[0]}):null)
  };
  rec.start();paint();
  // A static picture still needs a final timestamp in the saved clip.
  heartbeat=setInterval(()=>{if(!auto&&!progress)paint()},500);
  timeout=setTimeout(()=>stopCapture(rec),limit);
  return rec
 }catch{release();status('Recording unavailable. Try another browser.')}
}
function stopCapture(rec){
 if(rec?.state==='recording'){paint();rec.stop()}
}
function replay(){
 if(replayRecorder){stopCapture(replayRecorder);return}
 panel('Instant replay');
 note('Capture the programme for up to 15 seconds. Click Replay again to mark the moment sooner. The clip is added to Next and plays when you take it on air.');
 btn(body,'Add instant replay',()=>{
  closePanel();
  const session=generation;
  replayRecorder=capture(15000,file=>{
   if(session!==generation)return;
   replayRecorder=null;$('#rail [title="Replay"]').classList.remove('hot');
   if(file)localFile(file,true);else status('Clip too short. Try a longer replay.')
  });
  if(replayRecorder){
   $('#rail [title="Replay"]').classList.add('hot');status('Replay capture · Click Replay to mark this moment.')
  }
 },'blue');
 btn(body,'Mark a still instead',()=>out.toBlob(b=>localFile(new File([b],'Replay '+(sources.length+1)+'.png',{type:'image/png'}))))
}
function rehearse(){
 live=!live;topBar();dock('Live');status(live?'Rehearsal · No stream is being sent':'Rehearsal stopped')
}
function record(){
 if(recording){stopCapture(recorder);return}
 panel('Record programme');
 note('Save the On Air picture and sound from local videos to this device. Sample shots are silent. Stop with the red button or let the recording finish after one minute.');
 btn(body,'Start recording',()=>{
  closePanel();
  recorder=capture(60000,file=>{
   recording=false;topBar();timer();
   if(!file){status('Recording too short. Try again.');return}
   const url=URL.createObjectURL(file);save(url,file.name);setTimeout(()=>URL.revokeObjectURL(url),30000);
   status('Recording stopped')
  });
  if(recorder){recording=true;topBar();timer();status('Recording programme · Stops after 60 seconds')}
 },'blue')
}
function settings(){
 panel('Show settings');const name=field('Show name',showName);
 note('Browser demo · 1280 × 720. Choose a show to replace your current demo sources.');
 btn(body,'Apply name',()=>{showName=name.value.trim()||showName;topBar();closePanel()},'blue');
 btn(body,'New show · Castuvo starter sources',()=>reset(false));
 btn(body,'New show · Studio Session',()=>reset(true));
 btn(body,'Keyboard shortcuts',help)
}
function help(){
 panel('Help and shortcuts');
 note('Click a source to put it in Next. Cut swaps immediately. Click an effect to run it, or use its arrow to change the effect and duration. Take repeats the last transition. Drag the slider to mix by hand.');
 note('1–9 select sources · Enter cuts · Space takes · B fades to black · F1–F4 toggle assigned overlays. Click a numbered button below a source to assign it. Drag a source name to reorder.');
 note('This browser demo uses sample pictures or local files. Recording includes unmuted On Air video audio. Streaming is a rehearsal. Device capture, live accounts, full replay and separate recordings are desktop features.');
 const a=el('a',body,'','Read the guides ↗');a.href='/guides.html';a.target='_top'
}
function playlist(){
 panel('Playlist');note('Choose a source to fade it on air. Drag source names in the studio to change their order.');
 sources.forEach((s,i)=>btn(body,(i+1)+'   '+s.name,()=>{closePanel();if(choose(s))take('Fade',ms)},s===air?'hot':''))
}
function tools(){
 panel('Tools');btn(body,'Title designer',title);btn(body,'Snapshot',snapshot);btn(body,'Open full mixer',mixer);
 btn(body,'Add source',picker);btn(body,'Show settings',settings)
}
function separate(){
 panel('Separate files');note('The desktop app can record separate sources. Here you can save a still image of any source.');
 sources.forEach((s,i)=>btn(body,s.name,()=>save(s.image.toDataURL(),'Source-'+(i+1)+'.png')))
}
function outputs(){
 panel('Outputs');btn(body,'Displays',mirror);btn(body,'Separate files',separate);
 btn(body,recording?'Stop recording':'Record',()=>{closePanel();record()});
 btn(body,live?'End rehearsal':'Go Live · rehearsal',()=>{closePanel();rehearse()});
 const link=el('a',body,'','Streaming and NDI setup ↗');link.href='/integrations.html';link.target='_top'
}
function togglePause(){
 paused=!paused;
 for(const s of sources)if(s.media?.play&&!s.timedOut&&(!s.replay||air===s)){if(paused)s.media.pause();else s.media.play().catch(()=>status('Cannot play this video'))}
 topBar();status(paused?'Sources paused':'Sources playing');timer()
}
function topBar(){
 const top=$('#top');top.replaceChildren();
 btn(top,showName,settings,'bare','folder','Show menu');
 btn(top,'720p30',settings);
 btn(top,'',togglePause,paused?'blue':'','pause','Pause sources');
 btn(top,'',()=>{locked=!locked;topBar();status(locked?'Keyboard shortcuts locked':'Keyboard shortcuts unlocked')},locked?'blue':'','lock','Lock keys');
 btn(top,'',()=>desk.classList.toggle('closed'),'','grid','Toggle side panel');
 btn(top,'Playlist',playlist,'','list');
 function group(label,symbol,main,other,cls=''){
  const host=el('div',top,'group');btn(host,label,main,cls,symbol);btn(host,'',other,'','down',label+' options')
 }
 group('Separate files','layers',separate,outputs);
 group('Displays','screen',mirror,outputs);
 group(recording?'Stop':'Record','record',record,outputs,recording?'hot':'');
 group(live?'End rehearsal':'Go Live','live',rehearse,outputs,live?'hot':'blue')
}
function reset(sample=true){
 generation++;stopCapture(replayRecorder);replayRecorder=null;$('#rail [title="Replay"]').classList.remove('hot');if(recording)record();
 sources.forEach(dispose);sources=sample?podcast():starter();showName=sample?'Studio Session':'Untitled show';
 air=sources[1];next=sources[sample?0:2];overlays=Array.from({length:4},()=>({on:false,s:null}));
 slots=[['Fade',500],['Merge',1000],['Wipe',1000],['Zooming cube',1000]];
 effect='Fade';ms=500;auto=black=paused=live=locked=false;filter=-1;progress=shade=fadeStart=0;trial=null;
 master.mute=false;master.volume=60;$('#black').classList.remove('hot');$('#black').setAttribute('aria-pressed','false');
 $('#bar').value=0;$('#search').value='';$('#cards').scrollLeft=0;
 desk.classList.remove('closed');tab='Audio';closePanel();topBar();renderSlots();rebuild();
 status('Browser demo  ·  Select a source for Next, then Cut or Take.');timer()
}
$('#reset').onclick=()=>reset();
const actions={Studio:()=>{desk.classList.remove('closed');dock('Audio')},Guests:()=>dock('Guests'),Titles:title,Audio:()=>dock('Audio'),Replay:replay,Outputs:outputs,Tools:tools,Help:help,Settings:settings};
for(const [name,act] of Object.entries(actions))btn($('#rail'),name,act,'',name);
for(const id of ['air','next']){
 const h=$('#'+id+' header'),s=()=>id==='air'?air:next;
 btn(h,id==='air'?'Arrange':'',()=>arrange(s()),'bare','move','Arrange '+id);
 if(id==='air'){
  btn(h,'',()=>['welcome','title'].includes(air.kind)?edit(air):title(),'bare','Titles','Design On Air');
  btn(h,'',snapshot,'bare','image','Snapshot');
  btn(h,'',mirror,'bare','expand','Show programme')
 }
 btn(h,'',()=>edit(s()),'bare','Settings',id+' settings')
}
$('#take').insertAdjacentHTML('afterbegin',icon('take'));
let keyboardNavigation=false;
document.addEventListener('pointerdown',()=>keyboardNavigation=false);
document.addEventListener('keydown',e=>{
 if(e.key==='Tab')keyboardNavigation=true;
 if(e.key==='Escape'&&!modal.open){parent.postMessage('close-studio',location.origin);return}
 if(modal.open||locked||e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.matches('input,select,textarea'))return;
 if(e.target.matches('button:focus-visible')&&keyboardNavigation&&['Enter',' '].includes(e.key))return;
 const k=e.key.toLowerCase();
 if(k==='enter')cut();else if(k===' ')take();else if(k==='b')toggleBlack();
 else if(/^[1-9]$/.test(k)&&sources[k-1])choose(sources[k-1]);
 else if(/^f[1-4]$/.test(k)){const i=+k[1]-1;if(overlays[i].s)overlay(i,overlays[i].s)}
 else return;e.preventDefault()
});
function timer(){
 clearTimeout(tick);
 if(paused||(!visible&&!recording&&!replayRecorder)||!sources.some(s=>s.kind==='count'&&!s.timedOut&&(s.seconds||s.loop)))return;
 tick=setTimeout(()=>{for(const s of sources)if(s.kind==='count'&&!s.timedOut)s.seconds=s.seconds? s.seconds-1:s.loop?300:0;refresh();timer()},1000)
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;timer()}).observe(desk);
function size(){
 const big=window===parent||window.frameElement?.classList.contains('expanded');
 document.body.classList.toggle('expanded',big);
 const mobile=big&&innerWidth<=760;
 const scale=mobile?1:Math.min(innerWidth/1280,innerHeight/780);
 desk.style.zoom=scale;desk.style.margin=mobile?'0':'auto';
 document.body.style.overflow=mobile?'auto':'hidden';
 document.body.style.paddingTop=mobile?'0':Math.max(0,(innerHeight-780*scale)/2)+'px';
 modal.style.zoom=big?1:Math.min(1,innerWidth/580)
}
window.addEventListener('resize',size);
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.data==='resize')size()});
size();reset();
