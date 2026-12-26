'use strict';
const suits=[
  {
    id:'nocturne',name:'Nocturne',tone:'Midnight',fabric:'Chalk stripe wool',cut:'Double-breasted',lapel:'Peak lapel',
    hex:'#283552',glow:'#74b2fa',tint:0,thread:[397,251],
    note:'Six horn buttons anchor a long double-breasted front. Narrow chalk stripes follow the line of the jacket from shoulder to hem.',
    detail:'A rising <em>peak.</em>',copy:'The broad points reach toward the shoulders. Notice how the chalk stripes turn with the fold of each lapel.',
    occasion:'A navy evening suit with a white pocket square, crisp spread collar and silk tie.'
  },{
    id:'luce',name:'Luce',tone:'Ivory',fabric:'Wool and silk',cut:'Dinner jacket',lapel:'Shawl collar',
    hex:'#e0d4bd',glow:'#dfcda6',tint:186,thread:[410,258],
    note:'A single button draws the ivory jacket close. The narrow waist sits between clean, softly rounded shoulders and slanted pockets.',
    detail:'One fluid <em>curve.</em>',copy:'Ivory satin sweeps from the neck to the fastening in one continuous curve. A black bow tie sets off the pale silk.',
    occasion:'A warm ivory dinner jacket paired with black evening trousers, a pleated shirt and a silk bow tie.'
  },{
    id:'selva',name:'Selva',tone:'Forest',fabric:'Herringbone wool',cut:'Three-piece',lapel:'Notch lapel',
    hex:'#315443',glow:'#82beab',tint:-64,thread:[396,257],
    note:'A close-fitting waistcoat sits beneath a softer jacket. The fronts separate to reveal how the two layers meet at the waist.',
    detail:'A quiet <em>notch.</em>',copy:'The collar meets the lapel in a precise notch. Up close, subtle chevrons break the green into alternating bands of light.',
    occasion:'A forest-green three-piece with a tonal silk tie, a matching waistcoat and a sage pocket square.'
  },{
    id:'rosso',name:'Rosso',tone:'Bordeaux',fabric:'Barathea wool',cut:'Single-breasted',lapel:'Satin peak lapel',
    hex:'#792935',glow:'#d88688',tint:132,thread:[396,267],
    note:'A narrow waist and a clean line through the sleeves balance the deep front opening. Two buttons bring the burgundy panels together.',
    detail:'Satin in <em>relief.</em>',copy:'Light travels along the wine-red satin before disappearing into the matte wool. A fine raised edge traces the peak.',
    occasion:'A burgundy evening suit finished with tonal satin lapels, a black tie and a folded ivory pocket square.'
  }
];
const threads=[['Champagne','#e6bc75'],['Pearl','#f6f0df'],['Ink','#13213a'],['Garnet','#9e3447']];
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const num=i=>String(i+1).padStart(2,'0');
const clamp=x=>Math.max(0,Math.min(1,x));
function soft(t){t=clamp(t);return t*t*(3-2*t);}
const mix=(a,b,t)=>a+(b-a)*t;
const wrap=i=>((i%suits.length)+suits.length)%suits.length;
const icon=k=>'<svg aria-hidden="true"><use href="#'+k+'"/></svg>';
const stage=$('.stage'),canvas=$('#scene'),ctx=canvas.getContext('2d'),section=$('#collection');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const compact=matchMedia('(max-width:860px),(max-aspect-ratio:1/1)');
const pages=$$('.story'),nav=$$('nav a'),modal=$('dialog'),inside=$('.inside');
const initialField=$('#initials');
let active=-1,thread=0,initials=initialField.value,position=0,target=0,drag=null,cycling=false;
let width,height,ratio,travel,progress=0,chapter=0,dirty=true,playing=true;
let mx=0,my=0,px=0,py=0,startedAt=0,last=0,frameId=0;
const anchors=['#collection','#craft','#lapel','#signature','#lookbook'];
const captions=['Scroll to explore','The lapel','Monogram','Lookbook'];

function wake(){
  dirty=true;
  if(!frameId)frameId=requestAnimationFrame(frame);
}
function pulse(el,step=0){
  if(reduced.matches)return;
  el.getAnimations().forEach(a=>a.cancel());
  el.animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:540,delay:step*60,easing:'cubic-bezier(.19,.76,.25,1)',fill:'backwards'});
}
suits.forEach((s,i)=>{
  s.parts=tailor(i);
  s.image=new Image();
  s.image.onload=()=>{
    if(i===0)startedAt=performance.now();
    wake();
  };
  s.image.src=s.id+'.webp';
  $('.swatches').insertAdjacentHTML('beforeend',`<button class="swatch" aria-label="Select ${s.name}, ${s.tone}" style="--cloth:${s.hex}"><span>${s.tone}</span><i></i></button>`);
  $('.gallery').insertAdjacentHTML('beforeend',`<button class="card" style="--n:${i}" aria-label="View ${s.name} on model"><figure><img loading="lazy" src="${s.id}-look.webp" alt="${s.tone} ${s.cut.toLowerCase()} worn on a terrace"></figure><small>Nº ${num(i)} &nbsp; / &nbsp; ${s.tone}</small><strong>${s.name} ${icon('diag')}</strong></button>`);
});
for(let i=0;i<30;i++){
  const x=12+(i*67.2)%75,y=8+((i*i)*13.4)%80,size=i%3===1?2:1;
  $('.air').insertAdjacentHTML('beforeend','<span style="width:'+size+'px;height:'+size+'px;left:'+x+'%;top:'+y+'%;animation-delay:-'+i*.7+'s"></span>');
}
const swatches=$$('.swatch');
threads.forEach(([name,color],i)=>{
  const btn=document.createElement('button');
  btn.style.setProperty('--cloth',color);
  btn.setAttribute('aria-label',name+' thread');
  btn.title=name;
  btn.innerHTML='<i></i>';
  btn.onclick=()=>setThread(i);
  $('.spools').append(btn);
});
function setThread(i){
  thread=i;
  $$('.spools button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  wake();
}
initialField.oninput=()=>{
  initials=initialField.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,3);
  initialField.value=initials;
  wake();
};
function display(i){
  if(i===active)return;
  const s=suits[i];
  active=i;
  section.style.setProperty('--glow',s.glow);
  section.style.setProperty('--tint',s.tint+'deg');
  section.style.setProperty('--pos',(i+1)/4*100+'%');
  $('#name').textContent=s.name;
  $('.subtitle').textContent=s.tone+'  ·  '+s.cut;
  $('.cut p').textContent=s.note;
  $('.collar h2').innerHTML=s.detail;
  $('.collar p').textContent=s.copy;
  $('.worn img').src=s.id+'-look.webp';
  $('#num').textContent=num(i);
  $('#update').textContent=s.name+', '+s.tone+', '+s.cut;
  canvas.setAttribute('aria-label',s.occasion);
  swatches.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
  [$('#name'),$('.subtitle'),$('.cut p'),$('.collar h2'),$('.collar p'),$('.worn img')].forEach((el,j)=>pulse(el,j%2));
}
function change(n){
  target=n;
  cycling=true;
  if(reduced.matches)position=n;
  display(wrap(n));
  wake();
}
function choose(i){
  const base=Math.round(position);
  let dist=wrap(i-base);
  if(dist>2)dist-=4;
  change(base+dist);
}
swatches.forEach((b,i)=>b.onclick=()=>choose(i));
$('.back').onclick=()=>change(target-1);
$('.next').onclick=()=>change(target+1);
$('.advance').onclick=()=>$(anchors[chapter+1]).scrollIntoView();
function toggle(open){
  $('header').classList.toggle('open',open);
  $('#navtoggle').setAttribute('aria-expanded',String(open));
  $('#navtoggle').setAttribute('aria-label',open?'Close menu':'Open menu');
  $('header').classList.toggle('solid',open||scrollY>height*.25);
}
$('#navtoggle').onclick=()=>toggle(!$('header').classList.contains('open'));
document.addEventListener('click',e=>{if(!$('#navtoggle').contains(e.target))toggle(false);});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')toggle(false);
  if(e.target.matches('input,select')||e.ctrlKey||e.metaKey||e.altKey)return;
  const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
  if(!d)return;
  if(modal.open){
    if($('.details'))details(wrap(active+d));
  }else if(scrollY<=travel+height*.2){
    e.preventDefault();
    change(target+d);
  }
});
canvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,pos:position,last:e.clientX,time:e.timeStamp,speed:0,locked:false};
});
window.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){
    mx=e.clientX/width-.5;
    my=e.clientY/height-.5;
  }
  if(!drag||drag.id!==e.pointerId)return;
  const dist=drag.x-e.clientX;
  if(!drag.locked && (Math.abs(dist)<5 || Math.abs(dist)<Math.abs(drag.y-e.clientY)))return;
  drag.locked=true;
  const span=width*(compact.matches ? .58:.38);
  drag.speed=(drag.last-e.clientX)/Math.max(8,e.timeStamp-drag.time)/span;
  drag.last=e.clientX;
  drag.time=e.timeStamp;
  position=drag.pos+dist/span;
  display(wrap(Math.round(position)));
  wake();
});
function endDrag(e){
  if(!drag||drag.id!==e.pointerId)return;
  if(drag.locked){
    const glide=e.timeStamp-drag.time>100?0:Math.min(.58,Math.max(-.58,drag.speed*105));
    change(Math.round(position+glide));
  }
  drag=null;
  wake();
}
canvas.addEventListener('lostpointercapture',endDrag);
canvas.addEventListener('pointerup',endDrag);
canvas.addEventListener('pointercancel',endDrag);

function measure(){
  width=stage.clientWidth;
  height=stage.clientHeight;
  ratio=Math.min(devicePixelRatio||1,2,2450/Math.max(width,height));
  canvas.width=Math.round(width*ratio);
  canvas.height=Math.round(height*ratio);
  travel=section.offsetHeight-height;
  update();
}
function update(){
  progress=clamp(scrollY/travel);
  playing=scrollY<travel+height && !modal.open;
  $('header').classList.toggle('solid',scrollY>height*.25||$('header').classList.contains('open'));
  wake();
}
window.addEventListener('scroll',update,{passive:true});
window.addEventListener('resize',measure);
reduced.addEventListener('change',wake);
document.addEventListener('visibilitychange',update);
function range(a,b){return soft((progress-a)/(b-a));}
function story(){
  chapter=progress<.135?0:progress<.428?1:progress<.75?2:3;
  const values=[1-range(.018,.14),range(.13,.215)*(1-range(.34,.424)),range(.44,.54)*(1-range(.665,.75)),range(.76,.85)];
  pages.forEach((node,i)=>{
    const amount=reduced.matches?Number(chapter===i):values[i];
    node.style.opacity=amount;
    node.style.visibility=amount>.001?'visible':'hidden';
    node.inert=chapter!==i;
    node.style.transform='translateY(calc(-50% + '+((i<chapter?-1:1)*(1-amount)*34)+'px))';
  });
  stage.classList.toggle('first',chapter===0);
  stage.classList.toggle('construct',chapter===1);
  $('.meter').style.transform='scaleX('+progress+')';
  $('.advance span').textContent=captions[chapter];
  $('.advance').setAttribute('aria-label',chapter===0?'Explore construction':'Go to '+captions[chapter]);
  $('.shade').style.opacity=range(.36,.54);
  $('.ground').style.opacity=1-range(.04,.25);
  const selected=scrollY>travel+.4*height?3:[0,1,1,2][chapter];
  nav.forEach((el,i)=>i===selected?el.setAttribute('aria-current','location'):el.removeAttribute('aria-current'));
}

// Pan and zoom in garment space. Each chapter has a short plateau for reading.
function lens(s){
  const mobile=compact.matches;
  const heroH=mobile?Math.min(height*.516,width*.96):Math.min(height*.735,width*.513);
  const widthLimit=mobile?width*.795:width*.568;
  const exploded=Math.min(widthLimit/905,height*(mobile ? .46:.704)/870);
  const cameras=[
    [280,350,mobile ? .48:.56,mobile ? .371:.486,heroH/700],
    [280,340,mobile ? .431:.33,mobile ? .364:.502,exploded],
    [280,350,mobile ? .48:.5,mobile ? .37:.505,heroH/700],
    [347,170,mobile ? .495:.62,mobile ? .362:.5,mobile?width/320:Math.max(height/425,width/480)],
    [...s.thread,mobile ? .48:.622,mobile ? .371:.488,mobile?width/141:Math.max(height/210,width/208)]
  ];
  const focus=[range(.035,.226),range(.341,.464),range(.452,.574),range(.65,.863)];
  let view=cameras[0];
  for(let i=1;i<cameras.length;i++){
    const f=reduced.matches?Number([0,1,3,4][chapter]>=i):focus[i-1];
    view=view.map((v,j)=>mix(v,cameras[i][j],f));
  }
  return view;
}
function embroidery(s,amount){
  if(!initials||amount<=0)return;
  ctx.save();
  ctx.translate(...s.thread);
  ctx.rotate(-.095);
  ctx.beginPath();
  ctx.rect(-21,-10,amount*42,20);
  ctx.clip();
  ctx.font='italic 10px Georgia, serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  const color=threads[thread][1];
  ctx.fillStyle=color;
  for(let j=0;j<initials.length;j++){
    const dx=(j-(initials.length-1)/2)*9.6;
    ctx.shadowColor='#000a';ctx.shadowOffsetY=2;ctx.shadowBlur=2;
    ctx.fillText(initials[j],dx,0);
    ctx.shadowColor='transparent';ctx.shadowOffsetY=0;
    ctx.strokeStyle='#ffffff63';ctx.lineWidth=.12;ctx.setLineDash([.22,.16]);
    ctx.strokeText(initials[j],dx,0);
  }
  ctx.restore();
}
function garment(i,phase,t,intro){
  const s=suits[i];
  if(!s.image.naturalWidth)return;
  const [fx,fy,cx,cy,scale]=lens(s);
  const distance=Math.abs(phase);
  const still=reduced.matches;
  const motion=still?0:1-range(.035,.19);
  const drift=motion*(Math.sin(t*.00112)*4+py*9);
  const pass=soft(distance);
  const side=phase*(compact.matches ? .84:.57)*(1-range(.35,.6));
  const x=width*(cx+side)+px*14*motion;
  const y=height*(cy+.08*pass+.14*(1-intro))+drift;
  ctx.save();
  ctx.globalAlpha=clamp((1-pass)*Math.min(1,intro*2.1));
  ctx.translate(x,y);
  ctx.rotate(phase*.14*(1-range(.35,.58))+motion*px*.022);
  const zoom=scale*(1-.36*pass)*(1-.17*(1-intro));
  ctx.scale(zoom,zoom);
  ctx.translate(-fx,-fy);
  const open=still?Number(chapter===1):range(.056,.226)*(1-range(.331,.456));
  const sweep=still?0:Math.sin(Math.PI*distance)*.36*(1-range(.32,.44));
  const entrance=still?0:(1-intro)*.96;
  renderCut(ctx,s,Math.max(open,sweep,entrance));
  embroidery(s,still?Number(chapter===3):range(.77,.892));
  ctx.restore();
}
function frame(t){
  frameId=0;
  const dt=Math.min(t-last,70);
  const needsUpdate=dirty;
  dirty=false;
  if(needsUpdate)story();
  if(!playing||document.hidden)return;
  if(!drag?.locked){
    position+=(target-position)*(reduced.matches?1:1-Math.exp(-dt/162));
    if(Math.abs(position-target)<.0006){position=target;cycling=false;}
  }
  const intro=reduced.matches||!startedAt?1:1-Math.pow(1-clamp((t-startedAt)/1500),3);
  const idle=progress<.19&&!reduced.matches;
  if(!needsUpdate&&!cycling&&!drag&&intro===1&&dt<32){
    if(idle)frameId=requestAnimationFrame(frame);
    return;
  }
  last=t;
  px+=(mx-px)*.11;
  py+=(my-py)*.11;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,width,height);
  const near=Math.round(position),phase=near-position;
  if(Math.abs(phase)>.0001){
    const far=phase>0?near-1:near+1;
    garment(wrap(far),far-position,t,intro);
  }
  garment(wrap(near),phase,t,intro);
  if(idle||cycling||intro<1)frameId=requestAnimationFrame(frame);
}

function showPanel(content){
  inside.innerHTML=content;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  $('.close').focus({preventScroll:true});
  update();
}
function details(i){
  position=i;
  change(i);
  const s=suits[i];
  showPanel(`
  <img src="${s.id}-look.webp" alt="${s.occasion}">
  <div class="details">
    <div class="eyebrow">Look ${num(i)} &nbsp; / &nbsp; 04</div>
    <h2 id="panel-title">${s.name}</h2>
    <p>${s.occasion}</p>
    <dl>
      <div><dt>Cloth</dt><dd>${s.fabric}</dd></div>
      <div><dt>Cut</dt><dd>${s.cut}</dd></div>
      <div><dt>Finish</dt><dd>${s.lapel}</dd></div>
    </dl>
    <div class="panel-controls">
      <button class="circle back" aria-label="Previous look">${icon('ar')}</button>
      <button class="circle next" aria-label="Next look">${icon('ar')}</button>
      <button class="line" data-book>Book a fitting ${icon('diag')}</button>
    </div>
    <a href="#collection" class="textlink">Explore this suit ${icon('diag')}</a>
  </div>`);
  $('.panel-controls .back').onclick=()=>details(wrap(i-1));
  $('.panel-controls .next').onclick=()=>details(wrap(i+1));
  $('.details a').onclick=()=>modal.close();
  $('.details [data-book]').onclick=fitting;
  pulse($('.inside>img'));
}
$('.worn').onclick=$('.detail').onclick=()=>details(active);
$$('.card').forEach((el,i)=>el.onclick=()=>details(i));
$('.close').onclick=()=>modal.close();
modal.addEventListener('close',update);
modal.addEventListener('click',e=>{
  const b=modal.getBoundingClientRect();
  if(e.target===modal && (e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))modal.close();
});

function fitting(){
  const now=new Date();
  const today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
  showPanel(`<div class="plan">
    <div class="eyebrow">Vellaro &nbsp; / &nbsp; Private atelier</div>
    <h2 id="panel-title">Your <em>fitting.</em></h2>
    <p>Plan a private fitting and save your preferences. This concept preview makes no real appointment.</p>
    <form>
      <label>Suit<select name="suit">${suits.map((s,i)=>'<option value="'+i+'" '+(active===i?'selected':'')+'>'+s.name+' · '+s.tone+'</option>').join('')}</select></label>
      <label>Preferred date<input type="date" name="date" min="${today}" required></label>
      <label>Time<select name="time">${['10:00','11:30','13:00','14:30','16:00','17:30'].map(h=>'<option>'+h+'</option>').join('')}</select></label>
      <p role="alert"></p>
      <button class="line">Preview fitting ${icon('ar')}</button>
    </form></div>`);
  const form=$('.plan form');
  form.onsubmit=e=>{
    e.preventDefault();
    const data=new FormData(form),i=Number(data.get('suit'));
    const dt=new Date(data.get('date')+'T'+data.get('time'));
    if(!(dt>new Date())){
      $('.plan [role=alert]').textContent='Please select a future date and time.';
      return;
    }
    const when=dt.toLocaleString('en-GB',{dateStyle:'long',timeStyle:'short'});
    position=i;
    change(i);
    const s=suits[i];
    const preference=initials?initials+' · '+threads[thread][0]+' thread':'None';
    showPanel(`<div class="plan">
      <div class="eyebrow">Fitting preview</div>
      <h2 id="panel-title">${s.name}</h2>
      <p>${s.tone} · ${s.cut} · ${s.fabric}</p>
      <dl><div><dt>Monogram</dt><dd>${preference}</dd></div>
        <div><dt>Preferred visit</dt><dd>${when}</dd></div></dl>
      <p>For your records only. No appointment has been made.</p>
      <a download="Vellaro-${s.name}.txt" class="line">Save fitting notes ${icon('diag')}</a>
      </div>`);
    const notes=['VELLARO   /   FITTING NOTES',s.name,s.tone+' · '+s.cut,s.fabric,s.lapel,'Monogram — '+preference,'Preferred visit — '+when,'Concept preview only. No appointment has been made.'];
    $('.plan a').href='data:text/plain;charset=utf-8,'+encodeURIComponent(notes.join('\n'));
  };
}
$$('[data-book]').forEach(b=>b.onclick=fitting);
if(!reduced.matches){
  $('.gallery').classList.add('wait');
  const observer=new IntersectionObserver(entries=>{
    if(entries[0].isIntersecting){
      $('.gallery').classList.remove('wait');
      observer.disconnect();
    }
  });
  observer.observe($('.gallery'));
}
display(0);
setThread(0);
measure();
