/* Solar Supplier v7 - Grid On / Grid Off hero banner */
const root=document.documentElement.style,$=id=>document.getElementById(id);
const PRE=650;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const DISSOLVE=1600;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let night=0,target=0,from=0,start=-1e9,queued=null,swapped=true,k=0,surge=0;

const cv=$('fog'),gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});
let U={};
if(gl){
  const vs=`#version 300 es
  void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
  const fs=`#version 300 es
  precision highp float;
  uniform vec2 R;uniform float T,S,K;out vec4 O;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;mat2 m=mat2(1.6,1.2,-1.2,1.6);p=mat2(.8,.6,-.6,.8)*p+5.3;for(int i=0;i<5;i++){s+=a*n(p);p=m*p;a*=.5;}return s;}
  void main(){
    vec2 uv=gl_FragCoord.xy/R;uv.y=1.-uv.y;
    float asp=R.x/R.y;vec2 p=vec2(uv.x*asp,uv.y);
    float t=T*.05;
    vec2 w=vec2(fbm(p*1.3+vec2(t,-t*.6)),fbm(p*1.3+vec2(-t*.8,t)+7.));
    float d=fbm(p*1.9+w*1.7+vec2(t*1.6,-t*1.1+S*.5));
    float e=fbm(p*.9-w+vec2(-t,t*.5)+3.);
    float low=smooth2(.70,1.04,uv.y+(d-.5)*.34);
    float side=smooth2(.2,.0,uv.x+(e-.5)*.28)+smooth2(.8,1.,uv.x+(e-.5)*.28);
    side*=smooth2(.25,.6,uv.y)*.2;
    float wisps=smooth2(.5,.78,d)*smooth2(.22,.5,uv.y)*smooth2(.86,.6,uv.y)*.18;
    float rest=clamp(low+side+wisps,0.,1.);
    float front=1.02-S*.68;
    float rise=smooth2(front-.02,front+.26,uv.y+(d-.5)*.5);
    float haze=S*(.3+.46*d);
    float a=clamp(max(rest,max(rise*.97,haze)),0.,1.);
    vec3 dayA=vec3(.97,.93,.84),dayB=vec3(.79,.78,.71);
    vec3 nitA=vec3(.40,.45,.57),nitB=vec3(.15,.19,.29);
    vec3 c=mix(mix(dayB,dayA,d*1.15),mix(nitB,nitA,d*1.1),K);
    float porch=exp(-dot((uv-vec2(.72,.74))*vec2(1.7,2.6),(uv-vec2(.72,.74))*vec2(1.7,2.6))*3.2);
    c=mix(c,vec3(.86,.55,.27),K*porch*.42*(1.-S));
    O=vec4(c*a,a);
  }`.replace(/smooth2/g,'smoothstep');
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
    if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));
  gl.linkProgram(pr);gl.useProgram(pr);
  for(const u of['R','T','S','K'])U[u]=gl.getUniformLocation(pr,u);
}
function size(){
  if(!gl)return;
  const w=Math.round(Math.min(innerWidth,960)),h=Math.round(w*innerHeight/innerWidth);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}
}
addEventListener('resize',size);size();

/* sound (Web Audio, no files): Grid Off = short-circuit zap + pop + power-down hum, Grid On = relay click + power-up hum + chime */
let soundOn=true;try{soundOn=localStorage.getItem('ss-v2-sound')!=='off'}catch(e){}
let ac=null,master=null,bus=null,noiseBuf=null;
function audio(){
  if(!ac){
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
    ac=new AC();master=ac.createGain();master.gain.value=.34;const cmp=ac.createDynamicsCompressor();master.connect(cmp);cmp.connect(ac.destination);
    noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }
  if(ac.state==='suspended')ac.resume();
  return ac;
}
function burst(t,len,freq,vol,type,q){
  const src=ac.createBufferSource();src.buffer=noiseBuf;
  const f=ac.createBiquadFilter();f.type=type||'bandpass';f.frequency.value=freq;f.Q.value=q||1.2;
  const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.003);g.gain.exponentialRampToValueAtTime(.0005,t+len);
  src.connect(f);f.connect(g);g.connect(bus);src.start(t,Math.random()*.5,len+.02);
}
function tone(t,type,f0,f1,dur,vol,lp){
  const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.04,dur/4));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  let n=o;if(lp){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;o.connect(f);n=f}
  n.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+.05);
}
function sfx(off){
  if(!soundOn||!audio())return;
  const t=ac.currentTime+.01;
  if(bus){const old=bus;old.gain.cancelScheduledValues(t);old.gain.setTargetAtTime(0,t,.02);setTimeout(()=>old.disconnect(),200)}
  bus=ac.createGain();bus.connect(master);
  if(off){
    /* arc crackle builds up for PRE ms, then the blast, then the hum dies away */
    for(let x=0;x<PRE/1000-.04;x+=(.085-.055*x/(PRE/1000))*(.6+Math.random()*.8))burst(t+x,.015+Math.random()*.045,2000+Math.random()*4500,.35+Math.random()*.45);
    tone(t,'sawtooth',95,210,PRE/1000,.07,2600);
    const B=t+PRE/1000;
    tone(B,'sine',100,26,.6,1);
    burst(B,.5,320,.9,'lowpass',.7);
    burst(B,.07,1800,1,'highpass',.7);
    burst(B,.16,3600,.7,'bandpass',.9);
    tone(B+.05,'sawtooth',115,36,1.25,.2,420);
  }else{
    burst(t,.025,1400,.6,'highpass',.7);burst(t+.07,.02,1400,.4,'highpass',.7);
    tone(t+.05,'sawtooth',38,110,.9,.2,520);
    tone(t+.95,'sine',784,784,.7,.12);tone(t+1.02,'sine',1175,1175,.7,.09);
  }
}
const snd=$('snd');
function paintSnd(){snd.setAttribute('aria-pressed',soundOn);snd.setAttribute('aria-label',soundOn?'Mute sound':'Unmute sound');snd.classList.toggle('is-off',!soundOn);snd.querySelector('.lbl').textContent=soundOn?'Sound on':'Sound off'}
snd.onclick=()=>{hideHint();soundOn=!soundOn;try{localStorage.setItem('ss-v2-sound',soundOn?'on':'off')}catch(e){}paintSnd();if(!soundOn&&bus)bus.gain.setTargetAtTime(0,ac.currentTime,.02)};
/* first-visit hint: "Sound on - tap to mute", shown once per session for a few seconds */
const hint=$('sndHint');let hintT=0;
function hideHint(){clearTimeout(hintT);hint.classList.remove('on')}
try{if(soundOn&&!sessionStorage.getItem('ss-snd-hint')){sessionStorage.setItem('ss-snd-hint','1');setTimeout(()=>{hint.classList.add('on');hintT=setTimeout(hideHint,4500)},1400)}}catch(e){}
$('bm').addEventListener('click',hideHint);$('bn').addEventListener('click',hideHint);
paintSnd();

function show(n){
  $('setM').classList.toggle('is-on',!n);$('setN').classList.toggle('is-on',!!n);
}
function pick(n){
  if(n===target&&queued===null)return;
  $('bm').setAttribute('aria-pressed',!n);$('bn').setAttribute('aria-pressed',!!n);$('bm').parentElement.classList.toggle('is-off',!!n);
  if(calm){target=night=n;k=n;show(n);return}
  sfx(n);
  if(animating)queued=n;else begin(n,clock);
}
let animating=false,clock=0;
/* spark blast: sparks on the pylons/lines (PRE ms), then a flash + burst + shake, then the blackout wave */
const sc=$('spark'),sx=sc.getContext('2d'),stageEl=$('setM').querySelector('.stage'),flashEl=$('flash');
const MQ=matchMedia('(max-width:820px)');
const PYL_D=[[.861,.27],[.861,.33],[.836,.3]]; /* desktop: only the first (right-most) pylon of the grid blows */
const PYL_M=[[.664,.34],[.664,.38],[.65,.36]]; /* phones: the scene is scaled down, so use the pylon that is on screen */
let PYL=MQ.matches?PYL_M:PYL_D;
let parts=[],glows=[],blasted=true,flashV=0,shake=0,spawnAcc=0,lastT=0;
function sparkSize(){const r=Math.min(devicePixelRatio||1,2);sc.width=innerWidth*r;sc.height=innerHeight*r;sx.setTransform(r,0,0,r,0,0)}
function pylon(i){const r=stageEl.getBoundingClientRect(),p=PYL[i];return[r.left+p[0]*r.width,r.top+p[1]*r.height]}
/* the blackout wave starts from the blown pylon */
function waveOrigin(){const[x,y]=pylon(1);root.setProperty('--wx',(x/innerWidth*100).toFixed(1)+'%');root.setProperty('--wy',(y/innerHeight*100).toFixed(1)+'%')}
addEventListener('resize',()=>{sparkSize();waveOrigin()});sparkSize();waveOrigin();
function emit(x,y,n,pw,boom){
  for(let i=0;i<n;i++){const a=boom?Math.random()*6.283:-1.57+(Math.random()-.5)*2.6,v=pw*(.25+Math.random());
    parts.push({x,y,px:x,py:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0,m:(boom?.45:.4)+Math.random()*(boom?.4:.35),s:.8+Math.random()*(boom?2.2:1.3)})}
  glows.push({x,y,l:0,m:boom?.55:.16,r:boom?150:55});
}
function drawSparks(dt){
  sx.clearRect(0,0,innerWidth,innerHeight);if(!parts.length&&!glows.length)return;
  sx.globalCompositeOperation='lighter';
  for(let i=glows.length-1;i>=0;i--){const g=glows[i];g.l+=dt;if(g.l>=g.m){glows.splice(i,1);continue}
    const a=1-g.l/g.m,r=sx.createRadialGradient(g.x,g.y,0,g.x,g.y,g.r);r.addColorStop(0,`rgba(255,240,190,${.85*a})`);r.addColorStop(.4,`rgba(120,170,255,${.25*a})`);r.addColorStop(1,'rgba(120,170,255,0)');
    sx.fillStyle=r;sx.fillRect(g.x-g.r,g.y-g.r,g.r*2,g.r*2)}
  sx.lineCap='round';
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.l+=dt;if(p.l>=p.m){parts.splice(i,1);continue}
    p.px=p.x;p.py=p.y;const dr=Math.exp(-3.2*dt);p.vy=(p.vy+700*dt)*dr;p.vx*=dr;p.x+=p.vx*dt;p.y+=p.vy*dt;
    const u=p.l/p.m;sx.strokeStyle=u<.25?`rgba(255,250,225,${1-u})`:`rgba(255,${Math.round(190-110*u)},${Math.round(70-50*u)},${1-u})`;
    sx.lineWidth=p.s*(1-u*.5);sx.beginPath();sx.moveTo(p.px,p.py);sx.lineTo(p.x,p.y);sx.stroke()}
}
function sparkStep(now,d,dt){
  if(animating&&target===1&&d<PRE){
    spawnAcc+=dt*(5+70*Math.pow(d/PRE,2));
    while(spawnAcc>=1){spawnAcc--;const i=Math.floor(Math.random()*PYL.length),[x,y]=pylon(i);emit(x+(Math.random()-.5)*50,y+(Math.random()-.5)*30,3+Math.random()*6,340,false)}
  }
  if(!blasted&&d>=PRE){
    blasted=true;flashV=1;shake=1;waveOrigin();
    for(let i=0;i<PYL.length;i++){const[x,y]=pylon(i);emit(x,y,i===2?28:52,i===2?250:340,true)}
    const[fx,fy]=pylon(1);flashEl.style.setProperty('--fx',fx/innerWidth*100+'%');flashEl.style.setProperty('--fy',fy/innerHeight*100+'%');
  }
  flashV*=Math.exp(-dt*7);shake*=Math.exp(-dt*6);
  const pre=animating&&target===1&&d<PRE&&Math.sin(d*.11+Math.sin(d*.07)*3)>.8?.2:0;
  root.setProperty('--flash',Math.max(flashV,pre).toFixed(3));
  drawSparks(dt);
}
/* "no power" tags: pop on each neighbour house as the blackout wave reaches it, then fade out; the lit house gets a green tag last */
const NOTE='icons'; /* 'tags' = text pins on the houses, 'icons' = crossed-out bolt icons on the houses, 'banner' = grid-failure alert, 'counter' = homes-without-power counter */
const alertEl=$('alert'),countEl=$('gridCount'),countN=$('countN');
$('tags').hidden=NOTE!=='tags'&&NOTE!=='icons';const tagsIcons=()=>$('tags').classList.toggle('icons',NOTE==='icons'||MQ.matches);tagsIcons();
const useAlert=()=>NOTE==='banner'||(MQ.matches&&(NOTE==='tags'||NOTE==='icons')); /* phones: the neighbour houses are off screen, so the alert banner carries the message */
const syncAlert=()=>{alertEl.hidden=!useAlert()};syncAlert();countEl.hidden=NOTE!=='counter';
let countT0=0;const HOMES=12480;
const tagEls=[...document.querySelectorAll('#tags .tag')];
let tagK=[],tagShown=0,tagTimer=0,tagCount=0;
const TAG_HOLD=3400;
function placeTags(){
  const r=stageEl.getBoundingClientRect(),[ox,oy]=pylon(1);
  const far=Math.max(Math.hypot(ox,oy),Math.hypot(innerWidth-ox,oy),Math.hypot(ox,innerHeight-oy),Math.hypot(innerWidth-ox,innerHeight-oy));
  tagEls.forEach((el,i)=>{
    const x=r.left+el.dataset.x*r.width,y=r.top+el.dataset.y*r.height;
    el.style.left=x+'px';el.style.top=y+'px';
    const off=x<18||x>innerWidth-18;el.dataset.skip=off?'1':'';el.style.visibility=off?'hidden':'';
    tagK[i]=el.classList.contains('mine')?.97:Math.min(.95,(Math.hypot(x-ox,y-oy)/far+.12)/1.3);
  });
  tagCount=tagEls.filter(el=>!el.dataset.skip).length;
  const h=document.querySelector('h1').getBoundingClientRect();root.setProperty('--noteTop',Math.round(h.bottom+14)+'px');
}
function clearTags(){clearTimeout(tagTimer);tagShown=0;tagEls.forEach(el=>el.classList.remove('on'));alertEl.classList.remove('on');alertEl.dataset.done='';countEl.classList.remove('on');countEl.dataset.done='';countN.textContent='0'}
function tagStep(){
  if(NOTE==='counter'){
    if(animating&&target===1&&!countEl.dataset.done&&k>=.06){countEl.dataset.done=1;countT0=clock;countEl.classList.add('on');tagTimer=setTimeout(()=>countEl.classList.remove('on'),TAG_HOLD+800)}
    if(countEl.classList.contains('on')){const x=clamp((clock-countT0)/1500);countN.textContent=Math.round(HOMES*(1-Math.pow(1-x,3))).toLocaleString('en-US')}
    return;
  }
  if(useAlert()&&animating&&target===1&&!alertEl.dataset.done&&k>=.06){alertEl.dataset.done=1;alertEl.classList.add('on');setTimeout(()=>alertEl.classList.remove('on'),TAG_HOLD)}
  if(NOTE==='banner')return;
  if(!(animating&&target===1)||tagShown>=tagCount)return;
  tagEls.forEach((el,i)=>{if(!el.dataset.skip&&!el.classList.contains('on')&&!el.dataset.done&&k>=tagK[i]){el.classList.add('on');el.dataset.done=1;tagShown++}});
  if(tagShown>=tagCount)tagTimer=setTimeout(()=>tagEls.forEach(el=>el.classList.remove('on')),TAG_HOLD);
}
addEventListener('resize',placeTags);placeTags();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(placeTags);
MQ.addEventListener('change',()=>{PYL=MQ.matches?PYL_M:PYL_D;tagsIcons();syncAlert();placeTags();waveOrigin();closeMenu()});
function begin(n,now){target=n;from=k;start=now;swapped=false;animating=true;blasted=n!==1;clearTags();tagEls.forEach(el=>delete el.dataset.done);placeTags()}
$('bm').onclick=()=>pick(0);$('bn').onclick=()=>pick(1);

function frame(now){
  const dt=Math.min(.05,Math.max(0,(now-lastT)/1000));lastT=now;clock=now;
  const d=now-start;let y=0,s=0,dip=0,k2=k;
  const lag=target===1?PRE:0;
  if(animating){
    /* blackout wave: the night scene spreads out from the blown pylon (mask radius follows --k); on Grid Off it waits for the blast */
    k=from+(target-from)*smooth(0,DISSOLVE,d-lag);k2=k;
    if(d>=DISSOLVE+lag){night=target;animating=false;k=k2=target;if(queued!==null&&queued!==target){const q=queued;queued=null;begin(q,now)}else queued=null}
  }
  sparkStep(now,d,dt);tagStep();
  root.setProperty('--sink',(shake*Math.sin(now*.09)*9).toFixed(2)+'px');
  root.setProperty('--k',k.toFixed(3));root.setProperty('--k2',k2.toFixed(3));root.setProperty('--dip',dip.toFixed(3));
  if(gl){gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.T,now/1000);gl.uniform1f(U.S,s);gl.uniform1f(U.K,k);gl.drawArrays(gl.TRIANGLES,0,3)}
}
function loop(t){frame(t);requestAnimationFrame(loop)}
requestAnimationFrame(loop);

/* sticky header + mobile menu */
const bar=document.querySelector('.bar'),burger=$('burger');
function closeMenu(){bar.classList.remove('open');burger.setAttribute('aria-expanded','false')}
function onScroll(){bar.classList.toggle('scrolled',scrollY>24)}
addEventListener('scroll',onScroll,{passive:true});onScroll();
burger.onclick=()=>burger.setAttribute('aria-expanded',bar.classList.toggle('open'));
bar.querySelectorAll('.links a').forEach(a=>a.addEventListener('click',closeMenu));
addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
