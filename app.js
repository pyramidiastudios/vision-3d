import * as THREE from './three.module.min.js';
const $=(s,r=document)=>[...r.querySelectorAll(s)];
const mobile=matchMedia('(max-width:860px)').matches;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const bar=document.getElementById('bar');
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,k)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*k)).join(',')+')';

// ---------- real 3D text: the Arabic line is duplicated into stacked layers along Z ----------
// Every layer is the full, shaped Arabic run, so letters stay joined. Layers fade from the face colour to a dark back.
const texts=$('.t3d');
texts.forEach(el=>{
  const N=+el.dataset.depth||10,step=+el.dataset.step||2,c1=hex(el.dataset.c1),c2=hex(el.dataset.c2);
  const html=el.innerHTML;
  el.innerHTML='<span class="f">'+html+'</span>';
  const front=el.firstChild;front.style.transform='translateZ('+(N*step/2).toFixed(1)+'px)';
  for(let i=1;i<=N;i++){
    const l=document.createElement('span');l.className='l';l.setAttribute('aria-hidden','true');l.innerHTML=html;
    l.style.color=mix(c1,c2,i/N);
    l.style.transform='translateZ('+((N*step/2)-i*step).toFixed(1)+'px)';
    if(i===N)l.style.textShadow='0 '+(step*4)+'px '+(step*8)+'px #000a';
    el.appendChild(l);
  }
  el.style.setProperty('--rx','0deg');
});
// reveal on scroll
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$('.rv').forEach((c,i)=>{c.style.transitionDelay=(i%4)*.12+'s';io.observe(c)});
const cards=$('.card');
cards.forEach(c=>{c._ty=c._tx=c._cy=c._cx=0;
  c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c._ty=((e.clientX-r.left)/r.width-.5)*-22;c._tx=((e.clientY-r.top)/r.height-.5)*16;c._gx=((e.clientX-r.left)/r.width*100);c._gy=((e.clientY-r.top)/r.height*100);c._hover=1});
  c.addEventListener('pointerleave',()=>{c._ty=c._tx=0;c._hover=0});
});
let mx=0,my=0,sp=0;
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
function onScroll(){const m=document.documentElement.scrollHeight-innerHeight;sp=m>0?scrollY/m:0;bar.style.width=(sp*100)+'%'}
addEventListener('scroll',onScroll,{passive:true});onScroll();

// ---------- WebGL: one canvas, one small 3D scene per icon, drawn in place ----------
const canvas=document.getElementById('gl');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})}catch(e){document.body.classList.add('nogl')}
const stagesEls=$('.stage');
const stages=[];
if(renderer){
renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:1.75));
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
renderer.autoClear=false;
const C={pink:0xD82E5A,orange:0xE68934,purple:0x7B5F93,teal:0x6EAFBD,gold:0xE8B93B,paper:0xf2eefc,dark:0x241a38};
const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.4,metalness:.15,flatShading:false},o));
function glowTex(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
const GT=glowTex();
function addGlow(g,color,size){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:GT,color,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(size*.5);s.position.z=-2.5;g.add(s)}
// ---------- stage 0: hero — extruded V brand mark ----------
function buildV(){const g=new THREE.Group();
 const s=new THREE.Shape();
 s.moveTo(-1.15,1.15);s.lineTo(-.35,1.15);s.lineTo(0,.15);s.lineTo(.35,1.15);s.lineTo(1.15,1.15);s.lineTo(0,-1.25);s.closePath();
 const geo=new THREE.ExtrudeGeometry(s,{depth:.55,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:2});
 geo.center();
 const v=new THREE.Mesh(geo,mat(C.pink,{roughness:.3,metalness:.45}));g.add(v);
 const orb=new THREE.Mesh(new THREE.SphereGeometry(.22,20,20),mat(C.gold,{emissive:C.gold,emissiveIntensity:.6}));g.add(orb);
 addGlow(g,C.pink,9);
 g.userData.tick=t=>{v.rotation.y=Math.sin(t*.4)*.35;const a=t*.9;orb.position.set(Math.cos(a)*2.3,Math.sin(a*1.4)*.9,Math.sin(a)*1.4)};
 return g}

// ---------- stage 1: creative — artist palette + brush ----------
function buildPalette(){const g=new THREE.Group();
 const tilt=new THREE.Group();tilt.rotation.x=.5;g.add(tilt);
 const pal=new THREE.Mesh(new THREE.CylinderGeometry(1.55,1.55,.14,40),mat(C.paper,{roughness:.6,metalness:.05,flatShading:false}));
 tilt.add(pal);
 const cols=[C.pink,C.orange,C.teal,C.purple];
 cols.forEach((c,i)=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.3,18,18),mat(c,{roughness:.25,flatShading:false}));
  b.scale.y=.55;const a=i*Math.PI/2+.6;b.position.set(Math.cos(a)*.95,.16,Math.sin(a)*.95);
  b.userData.a=a;tilt.add(b)});
 const brush=new THREE.Group();
 const handle=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.9,12),mat(C.teal,{flatShading:false}));
 const tip=new THREE.Mesh(new THREE.ConeGeometry(.1,.42,12),mat(C.pink,{flatShading:false}));tip.position.y=1.16;
 brush.add(handle,tip);brush.rotation.z=1.15;brush.position.set(.1,.2,-.3);tilt.add(brush);
 addGlow(g,C.purple,9);
 g.userData.tick=t=>{tilt.children.forEach(o=>{if(o.userData.a!==undefined)o.position.y=.16+Math.sin(t*1.6+o.userData.a)*.06});brush.rotation.y=Math.sin(t*.7)*.15};
 return g}

// ---------- stage 2: performance — rising bar chart + gold arrow ----------
function buildChart(){const g=new THREE.Group();
 const base=new THREE.Mesh(new THREE.BoxGeometry(4.1,.12,1.7),mat(C.dark,{roughness:.5}));base.position.y=-.06;g.add(base);
 const hs=[.9,1.5,2.2,3.0],cols=[C.purple,C.teal,C.orange,C.pink];
 hs.forEach((h,i)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.62,h,.62),mat(cols[i],{roughness:.35}));
  b.position.set(-1.43+i*.95,h/2,0);g.add(b)});
 const dir=new THREE.Vector3(3.1,2.7,0).normalize();
 const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,3.4,12),mat(C.gold,{emissive:C.gold,emissiveIntensity:.35,flatShading:false}));
 shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);
 shaft.position.set(-1.55+dir.x*1.7,.8+dir.y*1.7,0);
 const head=new THREE.Mesh(new THREE.ConeGeometry(.26,.6,12),mat(C.gold,{emissive:C.gold,emissiveIntensity:.35,flatShading:false}));
 head.quaternion.copy(shaft.quaternion);head.position.set(-1.55+dir.x*3.4,.8+dir.y*3.4,0);
 const arrow=new THREE.Group();arrow.add(shaft,head);g.add(arrow);
 addGlow(g,C.orange,9);
 g.userData.tick=t=>{arrow.position.y=Math.sin(t*1.8)*.14};
 return g}

// ---------- stage 3: tech — browser window + floating phone ----------
function buildTech(){const g=new THREE.Group();
 const win=new THREE.Group();win.rotation.y=.38;win.rotation.x=.12;
 const frame=new THREE.Mesh(new THREE.BoxGeometry(2.7,1.9,.14),mat(C.paper,{roughness:.5,metalness:.1,flatShading:false}));win.add(frame);
 const topbar=new THREE.Mesh(new THREE.BoxGeometry(2.7,.4,.18),mat(C.dark,{roughness:.5}));topbar.position.set(0,.75,.01);win.add(topbar);
 [C.pink,C.orange,C.teal].forEach((c,i)=>{const d=new THREE.Mesh(new THREE.SphereGeometry(.09,12,12),mat(c,{emissive:c,emissiveIntensity:.5,flatShading:false}));d.position.set(-1.05+i*.3,.75,.1);win.add(d)});
 const blocks=[[1.15,.3,C.teal,-.55,.25],[1.15,.3,C.orange,.62,.25],[2.3,.45,C.purple,0,-.28],[1.6,.22,C.pink,-.35,-.68]];
 blocks.forEach(([w,h,c,x,y])=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,.07),mat(c,{emissive:c,emissiveIntensity:.3}));b.position.set(x,y,.1);win.add(b)});
 g.add(win);
 const phone=new THREE.Group();
 const pb=new THREE.Mesh(new THREE.BoxGeometry(.62,1.24,.08),mat(C.paper,{roughness:.5,metalness:.1,flatShading:false}));phone.add(pb);
 const ps=new THREE.Mesh(new THREE.PlaneGeometry(.48,1.05),new THREE.MeshStandardMaterial({color:0x2a0d18,emissive:C.pink,emissiveIntensity:.55,transparent:false}));
 ps.position.z=.05;phone.add(ps);
 const pd=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.06),mat(C.teal,{emissive:C.teal,emissiveIntensity:.35}));pd.position.set(0,.28,.07);phone.add(pd);
 phone.position.set(2.05,.35,.9);phone.rotation.y=-.2;g.add(phone);
 addGlow(g,C.teal,9);
 g.userData.tick=t=>{phone.position.y=.35+Math.sin(t*1.4)*.18;phone.rotation.y=-.2+Math.sin(t*.8)*.1;win.rotation.y=.38+Math.sin(t*.5)*.08};
 return g}

// ---------- stage 4: process — turning gear ----------
function buildGear(){const g=new THREE.Group();
 const teeth=9,rIn=1.05,rOut=1.4,step=Math.PI*2/teeth,s=new THREE.Shape();
 for(let i=0;i<teeth;i++){const a=i*step;
  const p=(f,r)=>[Math.cos(a+step*f)*r,Math.sin(a+step*f)*r];
  const pts=[p(0,rIn),p(.16,rIn),p(.28,rOut),p(.55,rOut),p(.67,rIn),p(.99,rIn)];
  pts.forEach(([x,y],j)=>{if(i===0&&j===0)s.moveTo(x,y);else s.lineTo(x,y)})}
 s.closePath();
 const hole=new THREE.Path();hole.absarc(0,0,.5,0,Math.PI*2,true);s.holes.push(hole);
 const geo=new THREE.ExtrudeGeometry(s,{depth:.42,bevelEnabled:true,bevelThickness:.05,bevelSize:.04,bevelSegments:2});geo.center();
 const gear=new THREE.Mesh(geo,mat(C.teal,{roughness:.35,metalness:.5}));g.add(gear);
 const dot=new THREE.Mesh(new THREE.SphereGeometry(.16,14,14),mat(C.orange,{emissive:C.orange,emissiveIntensity:.5}));dot.position.set(0,0,.35);g.add(dot);
 addGlow(g,C.teal,8);
 g.userData.tick=t=>{gear.rotation.z=t*.5};
 return g}

// ---------- stage 5: contact — envelope ----------
function buildEnvelope(){const g=new THREE.Group();
 const body=new THREE.Mesh(new THREE.BoxGeometry(2.7,1.8,.16),mat(C.paper,{roughness:.55,metalness:.05,flatShading:false}));g.add(body);
 const fs=new THREE.Shape();fs.moveTo(-1.35,.9);fs.lineTo(1.35,.9);fs.lineTo(0,-.12);fs.closePath();
 const flap=new THREE.Mesh(new THREE.ExtrudeGeometry(fs,{depth:.05,bevelEnabled:false}),mat(C.pink,{roughness:.4}));
 flap.position.z=.09;g.add(flap);
 const seal=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.08,24),mat(C.orange,{emissive:C.orange,emissiveIntensity:.25,flatShading:false}));
 seal.rotation.x=Math.PI/2;seal.position.set(0,-.1,.17);g.add(seal);
 addGlow(g,C.pink,8);
 g.userData.tick=t=>{g.rotation.z=Math.sin(t*.8)*.06;g.rotation.y=Math.sin(t*.5)*.2};
 return g}


const defs={V:{b:buildV,s:1.1,z:9,col:C.pink},palette:{b:buildPalette,s:1,col:C.purple},chart:{b:buildChart,s:.8,col:C.orange,y:-1.3,z:8.4},tech:{b:buildTech,s:1,col:C.teal},envelope:{b:buildEnvelope,s:1.2,z:9,col:C.pink}};
stagesEls.forEach(el=>{
  const d=defs[el.dataset.obj];if(!d)return;
  const scene=new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xdcd2ff,0x1a1030,1.0));
  const key=new THREE.DirectionalLight(0xffffff,2.6);key.position.set(4,6,7);scene.add(key);
  const rim=new THREE.DirectionalLight(0x8fd8e8,1.4);rim.position.set(-6,-2,-4);scene.add(rim);
  const acc=new THREE.PointLight(d.col,45,30);acc.position.set(-3,2,5);scene.add(acc);
  const cam=new THREE.PerspectiveCamera(34,1,.1,100);cam.position.set(0,.2,d.z||8);cam.lookAt(0,0,0);
  const g=d.b();g.scale.setScalar(d.s);if(d.y)g.position.y=d.y*d.s;
  const pivot=new THREE.Group();pivot.add(g);scene.add(pivot);
  stages.push({el,scene,cam,pivot,g,card:el.closest('.card'),ry:0,rx:0});
});
function resize(){renderer.setSize(innerWidth,innerHeight,false)}
addEventListener('resize',resize);resize();
const clock=new THREE.Clock();
function frame(){
 const t=clock.getElapsedTime()*(reduce?.25:1);
 // headings + cards sway in 3D; follow the pointer, otherwise breathe with time/scroll
 texts.forEach((el,i)=>{
  const r=el.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)return;
  const mid=(r.top+r.height/2)/innerHeight-.5;
  const ry=-13+(mobile?Math.sin(t*.7+i)*9:mx*-22+Math.sin(t*.6+i)*4);
  const rx=(mobile?0:my*10)+mid*-14;
  el.style.setProperty('--ry',ry.toFixed(2)+'deg');el.style.setProperty('--rx',rx.toFixed(2)+'deg');
 });
 cards.forEach((c,i)=>{
  const r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  if(!c._hover&&mobile){c._ty=Math.sin(t*.8+i*1.3)*7;c._tx=Math.sin(t*.6+i)*3}
  else if(!c._hover&&!mobile){c._ty=mx*-6;c._tx=my*4}
  c._cy+=(c._ty-c._cy)*.12;c._cx+=(c._tx-c._cx)*.12;
  c.style.setProperty('--cry',c._cy.toFixed(2)+'deg');c.style.setProperty('--crx',c._cx.toFixed(2)+'deg');
  if(c._gx!==undefined){c.style.setProperty('--gx',c._gx+'%');c.style.setProperty('--gy',c._gy+'%')}
 });
 renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);
 stages.forEach((st,i)=>{
  const r=st.el.getBoundingClientRect();
  if(r.bottom<0||r.top>innerHeight||r.width<10)return;
  const op=st.card?+getComputedStyle(st.card).opacity:1;if(op<.05)return;
  const cx=st.card?st.card._cy:mx*-10, cy=st.card?st.card._cx:my*8;
  st.ry+=((-cx*.045+ (st.card?0:mx*.9)) - st.ry)*.1;st.rx+=((cy*.045+my*.3)-st.rx)*.1;
  st.pivot.rotation.set(st.rx+Math.sin(t*.4+i)*.05,st.ry+Math.sin(t*.5+i)*.25,0);
  st.pivot.position.y=Math.sin(t*1.1+i)*.12;
  st.g.userData.tick&&st.g.userData.tick(t);
  st.cam.aspect=r.width/r.height;
  // fit: keep object ~4.6 world units tall
  st.cam.fov=34;st.cam.updateProjectionMatrix();
  const y=innerHeight-r.bottom;
  renderer.setViewport(r.left,y,r.width,r.height);renderer.setScissor(r.left,y,r.width,r.height);
  const k=Math.min(1,st.cam.aspect/1.2);st.pivot.scale.setScalar(Math.max(.6,k));
  renderer.render(st.scene,st.cam);
 });
 requestAnimationFrame(frame);
}
frame();
}else{
 (function f(){const t=performance.now()/1000;
  texts.forEach((el,i)=>{el.style.setProperty('--ry',(mx*-16+Math.sin(t*.6+i)*4).toFixed(2)+'deg');el.style.setProperty('--rx',(my*10).toFixed(2)+'deg')});
  cards.forEach(c=>{c.style.setProperty('--cry',c._ty+'deg');c.style.setProperty('--crx',c._tx+'deg')});
  requestAnimationFrame(f)})();
}
