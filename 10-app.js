import * as THREE from './three.module.min.js';
const canvas=document.getElementById('gl');
const bar=document.getElementById('bar');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})}catch(e){document.body.classList.add('nogl')}
if(renderer){
const mobile=matchMedia('(max-width:700px)').matches;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:1.75));
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0x0e0918,0.028);
const cam=new THREE.PerspectiveCamera(52,1,.1,200);
cam.position.set(0,0,11);

// ---------- lights: key + fill + rim for real depth ----------
scene.add(new THREE.HemisphereLight(0xcabfff,0x140b22,.85));
const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(5,8,6);scene.add(key);
const rim=new THREE.DirectionalLight(0x8fd8e8,.9);rim.position.set(-6,-3,-5);scene.add(rim);
const accent=new THREE.PointLight(0xD82E5A,60,40);accent.position.set(0,1,5);scene.add(accent);

const C={pink:0xD82E5A,orange:0xE68934,purple:0x7B5F93,teal:0x6EAFBD,gold:0xE8B93B,paper:0xf2eefc,dark:0x241a38};
const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.45,metalness:.3,flatShading:true,transparent:true},o));

// soft glow sprite behind each object
function glowTex(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
const GT=glowTex();
function addGlow(g,color,size){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:GT,color,transparent:true,opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(size*.65);s.position.z=-2.5;g.add(s)}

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
 const pal=new THREE.Mesh(new THREE.CylinderGeometry(1.55,1.55,.14,40),mat(C.paper,{roughness:.6,metalness:.05,flatShading:false}));
 pal.rotation.x=-.3;g.add(pal);
 const cols=[C.pink,C.orange,C.teal,C.purple];
 cols.forEach((c,i)=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.3,18,18),mat(c,{roughness:.25,flatShading:false}));
  b.scale.y=.55;const a=i*Math.PI/2+.6;b.position.set(Math.cos(a)*.95,.16,Math.sin(a)*.95);b.position.applyAxisAngle(new THREE.Vector3(1,0,0),-.3);
  b.userData.a=a;g.add(b)});
 const brush=new THREE.Group();
 const handle=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.9,12),mat(C.teal,{flatShading:false}));
 const tip=new THREE.Mesh(new THREE.ConeGeometry(.1,.42,12),mat(C.pink,{flatShading:false}));tip.position.y=1.16;
 brush.add(handle,tip);brush.rotation.z=1.15;brush.position.set(.1,.55,-.3);brush.rotation.x=-.4;g.add(brush);
 addGlow(g,C.purple,9);
 g.userData.tick=t=>{g.children.forEach(o=>{if(o.userData.a!==undefined)o.position.y=.16+Math.sin(t*1.6+o.userData.a)*.06});brush.rotation.y=Math.sin(t*.7)*.15};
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
 const ps=new THREE.Mesh(new THREE.PlaneGeometry(.48,1.05),new THREE.MeshStandardMaterial({color:0x2a0d18,emissive:C.pink,emissiveIntensity:.55,transparent:true}));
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

const stages=[
 {build:buildV,side:1,color:C.pink},
 {build:buildPalette,side:-1,color:C.purple},
 {build:buildChart,side:1,color:C.orange},
 {build:buildTech,side:-1,color:C.teal,scale:1.25},
 {build:buildGear,side:1,color:C.teal},
 {build:buildEnvelope,side:0,color:C.pink},
];
stages.forEach(st=>{st.group=st.build();st.mats=[];st.group.traverse(o=>{if(o.material)st.mats.push(o.material)});scene.add(st.group)});

// subtle dust only — no clutter
const N=mobile?140:260;const pos=new Float32Array(N*3);
for(let i=0;i<N;i++){pos[i*3]=(Math.random()-.5)*46;pos[i*3+1]=(Math.random()-.5)*40;pos[i*3+2]=(Math.random()-.5)*40-8}
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
const pts=new THREE.Points(pg,new THREE.PointsMaterial({size:.09,color:0x9d8fc2,transparent:true,opacity:.3,sizeAttenuation:true}));scene.add(pts);

let mx=0,my=0,prog=0,sp=0;
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
function onScroll(){const m=document.documentElement.scrollHeight-innerHeight;sp=m>0?scrollY/m:0;bar.style.width=(sp*100)+'%'}
addEventListener('scroll',onScroll,{passive:true});onScroll();

const clock=new THREE.Clock();const tmpC=new THREE.Color();const n=stages.length;
const smooth=k=>k*k*(3-2*k);
function frame(){
 const t=clock.getElapsedTime()*(reduce?.25:1);
 prog+=(sp-prog)*.07;
 const f=prog*(n-1);
 const ar=cam.aspect;
 const xs=mobile?0:5.4*Math.min(1,ar/1.5);
 stages.forEach((st,i)=>{
  const d=Math.abs(f-i);
  const w=smooth(Math.max(0,1-Math.min(d,1)));
  const g=st.group;
  g.visible=w>.002;
  if(!g.visible)return;
  const dir=i-f; // upcoming objects sit lower, past ones drift up
  const baseX=st.side*xs;
  const baseY=mobile?3.1:(st.side===0?2.6:0);
  g.position.set(baseX+mx*1.1*w,baseY+dir*4.5*(1-w)-my*.7*w,0);
  g.scale.setScalar((.55+.45*w)*(mobile?.62:1)*(st.scale||1));
  g.rotation.y=mx*.5*w+Math.sin(t*.3+i)*.28;
  g.rotation.x=my*.3*w+Math.sin(t*.23+i)*.04;
  st.mats.forEach(m=>{m.opacity=w});
  st.group.userData.tick(t);
 });
 // accent light follows the active stage's color
 const i0=Math.min(Math.floor(f),n-2),k=f-i0;
 tmpC.setHex(stages[i0].color).lerp(new THREE.Color(stages[i0+1].color),k);
 accent.color.lerp(tmpC,.08);
 pts.rotation.y=t*.015;
 cam.position.x+=(mx*.6-cam.position.x)*.05;
 cam.position.y+=(-my*.5-cam.position.y)*.05;
 cam.lookAt(0,mobile?1.4:0,0);
 renderer.render(scene,cam);
 requestAnimationFrame(frame);
}
frame();
}
