import * as THREE from './three.module.min.js';
const canvas=document.getElementById('gl');
const bar=document.getElementById('bar');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})}catch(e){document.body.classList.add('nogl')}
if(renderer){
const mobile=matchMedia('(max-width:700px)').matches;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:2));
const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0x120a1f,0.035);
const cam=new THREE.PerspectiveCamera(55,1,.1,200);
cam.position.set(0,0,12);
scene.add(new THREE.AmbientLight(0xffffff,1.3));
const l1=new THREE.PointLight(0xffffff,260,60);l1.position.set(6,6,8);scene.add(l1);
const l2=new THREE.PointLight(0xD82E5A,150,50);l2.position.set(-8,-4,4);scene.add(l2);
const cols=[0xD82E5A,0xE68934,0x7B5F93,0x6EAFBD];
const mk=(g,c)=>new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,roughness:.35,metalness:.25,flatShading:true}));
const hero=new THREE.Group();scene.add(hero);
const core=mk(new THREE.IcosahedronGeometry(2.1,1),cols[0]);hero.add(core);
const ring=new THREE.Mesh(new THREE.TorusGeometry(3.4,.09,12,100),new THREE.MeshStandardMaterial({color:cols[3],emissive:cols[3],emissiveIntensity:.5}));
ring.rotation.x=1.2;hero.add(ring);
const ring2=ring.clone();ring2.material=new THREE.MeshStandardMaterial({color:cols[1],emissive:cols[1],emissiveIntensity:.5});ring2.scale.setScalar(1.3);ring2.rotation.set(.3,.8,0);hero.add(ring2);
const sat=[];
[new THREE.OctahedronGeometry(.7),new THREE.TorusKnotGeometry(.5,.18,64,10),new THREE.BoxGeometry(.9,.9,.9),new THREE.TetrahedronGeometry(.8)].forEach((g,i)=>{const m=mk(g,cols[i]);m.userData.a=i*Math.PI/2;m.userData.r=4.6+i*.3;hero.add(m);sat.push(m)});
const N=mobile?600:1400;const pos=new Float32Array(N*3),cc=new Float32Array(N*3);const col=new THREE.Color();
for(let i=0;i<N;i++){pos[i*3]=(Math.random()-.5)*60;pos[i*3+1]=(Math.random()-.5)*60;pos[i*3+2]=(Math.random()-.5)*60-10;col.setHex(cols[i%4]);cc.set([col.r,col.g,col.b],i*3)}
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));pg.setAttribute('color',new THREE.BufferAttribute(cc,3));
const pts=new THREE.Points(pg,new THREE.PointsMaterial({size:.14,vertexColors:true,transparent:true,opacity:.85,sizeAttenuation:true}));scene.add(pts);
// stops per section: position of hero group, rotation, tint
const stops=[
 {x:.28,y:0,s:1,c:cols[0]},{x:-.28,y:0,s:.8,c:cols[1]},{x:.28,y:0,s:.9,c:cols[3]},{x:-.28,y:0,s:1,c:cols[2]},{x:.28,y:0,s:.8,c:cols[0]},{x:0,y:.12,s:1.2,c:cols[1]}];
let tx=0,ty=0,mx=0,my=0,prog=0,sp=0;
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
function onScroll(){const m=document.documentElement.scrollHeight-innerHeight;sp=m>0?scrollY/m:0;bar.style.width=(sp*100)+'%'}
addEventListener('scroll',onScroll,{passive:true});onScroll();
const tc=new THREE.Color(cols[0]);const clock=new THREE.Clock();
function frame(){
 const t=clock.getElapsedTime()*(reduce?.2:1);
 prog+=(sp-prog)*.06;
 const f=prog*(stops.length-1),i=Math.min(Math.floor(f),stops.length-2),k=f-i,e=k*k*(3-2*k);
 const a=stops[i],b=stops[i+1];
 const ar=cam.aspect;const wx=ar<1?0:1;
 const x=(a.x+(b.x-a.x)*e)*(ar<1?0:1)*17*Math.min(1,ar/1.6);
 const y=(a.y+(b.y-a.y)*e)*10+(ar<1?3.2:0);
 const s=(a.s+(b.s-a.s)*e)*(ar<1?.6:1);
 hero.position.set(x+mx*1.2,y-my*.8,0);hero.scale.setScalar(s);
 hero.rotation.y=prog*Math.PI*4+t*.15+mx*.6;hero.rotation.x=my*.4+prog*1.2;
 core.rotation.z=t*.3;ring.rotation.z=t*.4;ring2.rotation.x=.3+t*.25;
 sat.forEach(m=>{const an=m.userData.a+t*.5;m.position.set(Math.cos(an)*m.userData.r,Math.sin(an*1.3)*1.6,Math.sin(an)*m.userData.r);m.rotation.x=t;m.rotation.y=t*.7});
 tc.setHex(a.c).lerp(new THREE.Color(b.c),e);core.material.color.lerp(tc,.1);
 pts.rotation.y=t*.02+prog*.8;pts.rotation.x=prog*.3;
 cam.position.z=12-prog*1.5;
 renderer.render(scene,cam);requestAnimationFrame(frame);
}
frame();
}
