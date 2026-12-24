/* 3D 小島：黃昏的島，每點亮一個地點，島上就亮一區；四處全亮就天亮。
   和遊戲主程式只透過 window.World 溝通；載不動 3D 時，遊戲仍可從下方按鈕操作 */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv=document.getElementById('c');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xe58f8a,95,210);
const cam=new THREE.PerspectiveCamera(38,1,.5,300);
const ctl=new OrbitControls(cam,cv);
Object.assign(ctl,{enableDamping:true,enablePan:false,minDistance:14,maxDistance:110,maxPolarAngle:1.3,minPolarAngle:.45,autoRotate:!reduce,autoRotateSpeed:.35});
ctl.target.set(0,1,0);ctl.addEventListener('start',()=>{ctl.autoRotate=false;fly=null});
const hemi=new THREE.HemisphereLight(0xffd9c9,0x3a4f7a,1.35);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffb38a,2.1);sun.position.set(-26,20,14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;
Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:80});scene.add(sun);
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const mats={},M=(c,o={})=>mats[c+JSON.stringify(o)]||(mats[c+JSON.stringify(o)]=new THREE.MeshStandardMaterial({color:c,roughness:.9,flatShading:true,...o}));
const mesh=(g,m,x,y,z,p)=>{const o=new THREE.Mesh(g,typeof m==='string'?M(m):m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,s=10)=>new THREE.CylinderGeometry(a,b,h,s),cone=(r,h,s=7)=>new THREE.ConeGeometry(r,h,s);
const roof=(w,h,d)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g};
/* ---- 地形 ---- */
const SP={s1:[-9.6,.8],s2:[11,6.2],s3:[-1.5,9.6],boss:[11.2,-8.6]};
const RIV=[[-5,-6.4],[-3.4,-3],[-.4,-.8],[4,.2],[8.4,-.4],[13,-.2],[19,.6]];
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const gs=(x,z,cx,cz,s)=>Math.exp(-((x-cx)**2+(z-cz)**2)/s);
function segD(x,z,P){let d=1e9;for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,e]=P[i+1],u=c-a,v=e-b,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)));d=Math.min(d,Math.hypot(x-a-u*t,z-b-v*t))}return d}
function raw(x,z){const a=Math.atan2(z,x),e=16.4+1.2*Math.sin(a*3+.6)+.7*Math.sin(a*5+2),r=Math.hypot(x,z);
 let h=-2.2+3.2*ss(e+1.8,e-1.9,r);
 h+=(8*gs(x,z,-6.5,-8,20)+5*gs(x,z,-1,-10.5,11)+4*gs(x,z,-11,-5,10)+1.7*gs(x,z,-12,6,9)+1.3*gs(x,z,-7,5.5,6))*ss(18,13,r);
 h+=1.4*ss(3.4,2.7,Math.hypot((x-4.5)/1.5,z+6.3));return h}
const PH={};for(const k in SP)PH[k]=Math.max(1,raw(...SP[k]));
function H(x,z){let h=raw(x,z);for(const k in SP){const d=Math.hypot(x-SP[k][0],z-SP[k][1]);h+=(PH[k]-h)*ss(3.4,1.9,d)}
 const d=segD(x,z,RIV);return h>-.6?h+(Math.min(h,-.35)-h)*ss(1.05,.35,d)*ss(4.6,2.4,h):h}
{const g0=new THREE.PlaneGeometry(44,44,110,110);g0.rotateX(-Math.PI/2);const p=g0.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i)+(rnd()-.5)*.16,z=p.getZ(i)+(rnd()-.5)*.16;p.setXYZ(i,x,H(x,z),z)}
 const g=g0.toNonIndexed(),q=g.attributes.position,col=new Float32Array(q.count*3),c=new THREE.Color(),n=(a,b)=>c.set(a).lerp(new THREE.Color(b),rnd()*.6);
 for(let i=0;i<q.count;i+=3){const y=(q.getY(i)+q.getY(i+1)+q.getY(i+2))/3,x=q.getX(i),z=q.getZ(i),lo=Math.min(q.getY(i),q.getY(i+1),q.getY(i+2)),hi=Math.max(q.getY(i),q.getY(i+1),q.getY(i+2));
  if(y<.55)n('#efd3a1','#e6c28c');else if(y>6.6)n('#f4ecf0','#d9cfe0');else if(y>4.4)n('#8d8597','#77708a');else if(hi-lo>.42)n('#8c9a6c','#7c8465');
  else if(x<-9&&z>3.4&&y>1.2)n(Math.floor(y*5)%2?'#5f9e58':'#86bd66','#74ab5c');else if(y>2.2)n('#4f8f62','#5f9b63');else n('#7dbb6c','#93c873');
  for(let j=0;j<3;j++)c.toArray(col,(i+j)*3)}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true}));m.receiveShadow=m.castShadow=true;scene.add(m)}
/* ---- 海 ---- */
const sg=new THREE.PlaneGeometry(260,260,80,80);sg.rotateX(-Math.PI/2);const sb=sg.attributes.position.array.slice();
const seaM=new THREE.MeshStandardMaterial({color:0x3d8fa8,roughness:.55,flatShading:true});const sea=new THREE.Mesh(sg,seaM);sea.receiveShadow=true;scene.add(sea);
/* ---- 樹、田、房子 ---- */
{const T=[];while(T.length<230){const x=(rnd()-.5)*34,z=(rnd()-.5)*34,h=H(x,z);if(h<.85||h>5)continue;if(h<1.5&&rnd()<.62)continue;
  if(Object.values(SP).some(s=>Math.hypot(x-s[0],z-s[1])<3)||segD(x,z,RIV)<1.3||(x>-1&&x<8&&z>1.2&&z<8)||(x<-9&&z>3.4)||Math.hypot(x+7.6,z-4)<2.7||Math.hypot(x-.6,z-12.6)<2)continue;T.push([x,h,z,.6+rnd()*.7])}
 const a=new THREE.InstancedMesh(cone(.55,1.7),M('#2f7257'),T.length),b=new THREE.InstancedMesh(cyl(.09,.12,.6,5),M('#6b4a3a'),T.length),d=new THREE.Object3D(),c=new THREE.Color();
 T.forEach(([x,y,z,s],i)=>{d.position.set(x,y+1.15*s,z);d.scale.setScalar(s);d.rotation.y=rnd()*6;d.updateMatrix();a.setMatrixAt(i,d.matrix);a.setColorAt(i,c.setHSL(.38+rnd()*.06,.35,.72+rnd()*.28));d.position.y=y+.25*s;d.updateMatrix();b.setMatrixAt(i,d.matrix)});
 a.castShadow=true;scene.add(a,b);
 [[2,3.2],[4.6,3.2],[2,5.4],[4.6,5.4],[7.2,3.4]].forEach(([x,z],i)=>{mesh(box(2.3,.14,1.9),i%2?'#d9c25a':'#9ccc5c',x,H(x,z)+.05,z,scene);for(let k=-2;k<3;k++)mesh(box(2.1,.16,.09),i%2?'#b99f3e':'#6fa844',x,H(x,z)+.12,z+k*.38,scene)});
 [[-5,6.6,.4],[-6.2,8.2,1.2],[2.6,8.4,-.5],[4.4,9.6,.3],[7.4,8.6,-.8],[1.8,-5.6,.4],[5.6,-6.4,-.3]].forEach(([x,z,r],i)=>{const g=new THREE.Group();g.position.set(x,H(x,z)-.05,z);g.rotation.y=r;scene.add(g);mesh(box(1.3,.9,1.05),'#f3e3d8',0,.45,0,g);mesh(roof(1.65,.7,1.3),['#c8553d','#4a6fa5','#8a4f7d'][i%3],0,.9,0,g);mesh(box(.3,.5,.05),'#4a3550',0,.25,.54,g)});
 mesh(cyl(1.1,1.1,.12,18),M('#5cc0d6',{roughness:.25}),7.2,H(7.2,-6)+.02,-6,scene).castShadow=false}
/* ---- 四個地點 ---- */
const P={},glow=()=>new THREE.MeshStandardMaterial({color:0x4a4668,emissive:0xffa23a,emissiveIntensity:0,roughness:.6});
function place(id){const g=new THREE.Group();g.position.set(SP[id][0],PH[id],SP[id][1]);g.userData.id=id;scene.add(g);const w=glow(),L=new THREE.PointLight(0xffa04a,0,13,1.6);L.position.set(0,2.6,1.6);g.add(L);
 mesh(cyl(2.25,2.4,.18,22),'#d9cbb8',0,.05,0,g);return P[id]={g,w,L,lit:0,k:0,lh:4.6}}
{const{g,w}=place('s1');g.rotation.y=.5;mesh(box(2.5,1.3,1.8),'#8a5a3c',0,.8,0,g);for(let i=0;i<4;i++)mesh(box(2.56,.05,1.86),'#6b4229',0,.42+i*.3,0,g);mesh(roof(3.2,1.5,2.3),'#3f6b57',0,1.45,0,g);
 mesh(box(.5,.5,.06),w,-.7,.9,.92,g);mesh(box(.5,.5,.06),w,.7,.9,.92,g);mesh(box(.5,.9,.07),'#4a2d1f',0,.6,.92,g);mesh(box(.35,1,.35),'#857a88',.8,2.5,-.4,g);[0,1,2].forEach(i=>{const l=mesh(cyl(.17,.17,1.3,8),'#a9764f',-1.75,.3+(i==2?.3:0),-.2+(i==2?.18:i*.36),g);l.rotation.x=0;l.rotation.z=Math.PI/2;l.rotation.y=Math.PI/2})}
{const{g,w}=place('s2');P.s2.lh=4.4;g.rotation.y=.9;mesh(box(2,1.2,1.5),'#e8e2ea',-.6,.75,-.4,g);mesh(roof(2.4,.8,1.8),'#3f7fae',-.6,1.35,-.4,g);mesh(box(.45,.45,.06),w,-1.1,.85,.37,g);mesh(box(.45,.45,.06),w,-.1,.85,.37,g);
 const pier=new THREE.Group();g.add(pier);mesh(box(1.1,.14,6.2),'#a5774f',.6,-.32,4.4,pier);for(let i=0;i<5;i++)[.1,1.1].forEach(x=>mesh(cyl(.08,.08,1.6,6),'#6b4a3a',x,-.7,2.2+i*1.2,pier));
 const b=P.s2.boat=new THREE.Group();b.position.set(2.5,-.92,5);g.add(b);const hull=mesh(cyl(.62,.34,.55,4),'#d9503f',0,.25,0,b);hull.rotation.y=Math.PI/4;hull.scale.set(1,1,1);b.scale.set(1,1,1.7);mesh(box(.55,.5,.4),'#fff',0,.72,-.12,b);mesh(cyl(.03,.03,1.3,5),'#6b4a3a',0,1.2,.2,b);
 [0,1,2].forEach(i=>mesh(box(.45,.35,.45),['#3f7fae','#e0a14b','#5a9c74'][i],1.5,.3,-.7+i*.55,g))}
{const{g,w}=place('s3');P.s3.lh=5;mesh(cyl(1.75,1.75,.3,8),'#bfae9e',0,.22,0,g);for(let i=0;i<8;i++){const a=i*Math.PI/4+.39;mesh(cyl(.11,.13,1.6,7),'#c8553d',Math.cos(a)*1.45,1.1,Math.sin(a)*1.45,g)}
 mesh(cyl(.9,.9,1.4,8),w,0,1,0,g);mesh(cone(2.25,1.1,8),'#4a3f78',0,2.42,0,g);mesh(cone(1.1,.9,8),'#5d5093',0,3.1,0,g);mesh(new THREE.SphereGeometry(.17,8,6),'#ffc96b',0,3.65,0,g)}
{const{g,w}=place('boss');P.boss.lh=7.6;mesh(cyl(.72,1.15,4.6,12),'#f7f0f4',0,2.4,0,g);mesh(cyl(.9,1,.75,12),'#d9503f',0,1.6,0,g);mesh(cyl(.78,.86,.75,12),'#d9503f',0,3.2,0,g);mesh(cyl(1.05,1.05,.15,12),'#4a3f78',0,4.75,0,g);mesh(cyl(.55,.55,.85,10),w,0,5.25,0,g);mesh(cone(.85,.75,12),'#4a3f78',0,6.05,0,g);
 const bm=new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false});const h=P.boss.beam=new THREE.Group();h.position.y=5.25;g.add(h);[1,-1].forEach(s=>{const c=new THREE.Mesh(cyl(.25,2.6,22,14).rotateZ(Math.PI/2).translate(11,0,0),bm);c.geometry.rotateY(s>0?0:Math.PI);h.add(c)});P.boss.bm=bm;P.boss.L.position.y=5.4}
/* 六年級主題的建築：城市工坊、生活圈車站（和小屋、漁港共用位置，依單元切換） */
function alt(id,old,name){const g=P[id].g,b=new THREE.Group();if(P[id].m){g.add(b);b.visible=false;P[id].m[name]=b;return b}const a=new THREE.Group();g.children.slice().forEach(o=>{if(o!==P[id].L&&o!==P[id].boat&&!o.userData.keep)a.add(o)});g.add(a,b);b.visible=false;P[id].m={[old]:a,[name]:b};return b}
{const w=P.s1.w,g=alt('s1','lodge','city');mesh(cyl(2.25,2.4,.18,22),'#c9c3d6',0,.05,0,g);[[-.95,-.5,3.6,'#8c86b8'],[.1,-.9,4.6,'#6f8fb5'],[1.1,-.5,2.9,'#b58aa5']].forEach(([x,z,h,c])=>{mesh(box(.85,h,.85),c,x,h/2+.1,z,g);for(let y=.6;y<h-.2;y+=.55)mesh(box(.62,.22,.04),w,x,y,z+.44,g)});
 mesh(box(1.5,.9,.9),'#c8553d',-.5,.55,.9,g);[-.95,-.45,.05].forEach(x=>{const r=mesh(roof(.5,.35,.9),'#8f3b2c',x,1,.9,g)});mesh(cyl(.13,.17,1.7,8),'#e8e2ea',.75,.95,1,g);mesh(cyl(.14,.14,.2,8),'#d9503f',.75,1.7,1,g)}
{const w=P.s2.w,g=alt('s2','harbor','station');mesh(cyl(2.25,2.4,.18,22),'#d3cbd9',0,.05,0,g);mesh(box(2.7,1.15,1.1),'#f3ecf5',0,.7,-.75,g);mesh(roof(3.1,.75,1.5),'#4a3f78',0,1.28,-.75,g);mesh(box(.75,1.9,.75),'#d9503f',0,1.05,-.72,g);mesh(cone(.62,.6,4),'#4a3f78',0,2.3,-.72,g).rotation.y=Math.PI/4;const ck=mesh(cyl(.24,.24,.05,14),'#fff',0,1.62,-.32,g);ck.rotation.x=Math.PI/2;[-.95,.95].forEach(x=>mesh(box(.5,.5,.05),w,x,.75,-.18,g));
 mesh(box(4.2,.1,.75),'#7b6f86',0,.17,.75,g);[-.2,.2].forEach(z=>mesh(box(4.2,.05,.06),'#d9d4e2',0,.25,.75+z,g));[-1.25,0,1.25].forEach((x,i)=>{mesh(box(1.18,.62,.6),i?'#fff':'#ff7a3d',x,.62,.75,g);mesh(box(.85,.24,.62),w,x,.72,.75,g)});
 const c=P.s2.m.harbor;/* 碼頭兩邊共用 */c.children.filter(o=>o.isGroup).forEach(o=>P.s2.g.add(o))}
/* 第三單元的建築 */
const pad=(g,c='#d3cbd9')=>mesh(cyl(2.25,2.4,.18,22),c,0,.05,0,g);
{const w=P.s1.w,g=alt('s1','lodge','village');pad(g,'#d9c7a2');[[-.95,-.55,.25],[.95,-.75,-.3]].forEach(([x,z,r])=>{const h=new THREE.Group();h.position.set(x,.1,z);h.rotation.y=r;g.add(h);mesh(box(1.5,.95,1.05),'#c98f5e',0,.5,0,h);mesh(roof(1.95,.75,1.5),'#a8472f',0,.97,0,h);mesh(box(.34,.6,.05),'#5a3322',0,.32,.54,h);[-.5,.5].forEach(k=>mesh(box(.28,.28,.05),w,k,.58,.54,h))});
 const r=new THREE.Group();r.position.set(-.1,.75,1.15);g.add(r);const wh=mesh(cyl(.72,.72,.24,14),'#8a5a3c',0,0,0,r);wh.rotation.x=Math.PI/2;for(let i=0;i<8;i++){const a=i*Math.PI/4;mesh(box(.3,.1,.4),'#6b4229',Math.cos(a)*.76,Math.sin(a)*.76,0,r).rotation.z=a}P.s1.wheel=r;mesh(box(3.4,.05,.55),M('#5cc0d6',{roughness:.25}),0,.16,1.15,g);[-1.6,1.6].forEach(x=>mesh(cyl(.2,.24,.36,8),'#d9b45a',x,.32,.35,g))}
{const w=P.s1.w,g=alt('s1','lodge','factory');pad(g,'#c9c3d6');mesh(box(3,1.15,1.5),'#c9714f',0,.68,-.3,g);[-1,0,1].forEach(x=>{mesh(roof(1,.55,1.5),'#7f3f33',x,1.25,-.3,g);mesh(box(.6,.42,.05),w,x,.75,.47,g)});[[-1.1,2.9],[-.55,2.4]].forEach(([x,h])=>{mesh(cyl(.13,.18,h,9),'#eadfd8',x,h/2,-1.25,g);mesh(cyl(.145,.145,.25,9),'#d9503f',x,h-.12,-1.25,g)});[[.9,.95],[1.35,1.05],[1.1,1.35]].forEach(([x,z],i)=>mesh(box(.42,.38,.42),['#e0a14b','#3f7fae','#5a9c74'][i],x,.32,z,g));mesh(box(1.1,.32,.5),'#4a6fa5',-.8,.36,1.2,g);mesh(box(.4,.5,.5),'#f3ecf5',-1.5,.45,1.2,g)}
{const w=P.s2.w,g=alt('s2','harbor','fort');pad(g);mesh(box(3,.85,1.5),'#c97b5a',0,.52,-.75,g);for(let i=0;i<6;i++)mesh(box(.32,.3,1.5),'#b5684a',-1.32+i*.53,1.08,-.75,g);const ar=mesh(cyl(.3,.3,.06,14),w,0,.55,.02,g);ar.rotation.x=Math.PI/2;mesh(box(.6,.42,.06),w,0,.33,.02,g);[-.95,.95].forEach(x=>{const c=mesh(cyl(.09,.14,.95,9),'#3a3550',x,1.2,-.15,g);c.rotation.x=1.35});
 mesh(box(4.2,.08,.7),'#8a7566',0,.17,1.05,g);[-.2,.2].forEach(z=>mesh(box(4.2,.05,.06),'#d9d4e2',0,.24,1.05+z,g));const b=mesh(cyl(.24,.24,.95,12),'#2f5d45',.55,.62,1.05,g);b.rotation.z=Math.PI/2;mesh(box(.5,.72,.52),'#2f5d45',-.15,.64,1.05,g);mesh(cyl(.09,.13,.38,8),'#3a3550',.85,1,1.05,g);mesh(box(.85,.42,.5),'#a5774f',-1.05,.52,1.05,g);[-1.3,-.8,-.15,.35,.8].forEach(x=>{const k=mesh(cyl(.13,.13,.58,10),'#3a3550',x,.33,1.05,g);k.rotation.x=Math.PI/2})}
{const w=P.s2.w,g=alt('s2','harbor','crane');pad(g,'#d9c7a2');[-.7,.7].forEach(x=>[-.9,.1].forEach(z=>mesh(box(.12,2.1,.12),'#8c86b8',x-.5,1.15,z,g)));[.7,1.4,2.1].forEach(y=>mesh(box(1.65,.1,1.2),y>2?'#a9a1cf':'#8c86b8',-.5,y,-.4,g));[.45,1.12].forEach(y=>mesh(box(1.2,.32,.05),w,-.5,y,.2,g));mesh(box(.22,3.9,.22),'#e0a100',1.15,2,-.7,g);mesh(box(3.4,.18,.2),'#e0a100',.3,3.9,-.7,g);mesh(box(.45,.45,.45),'#d9503f',1.8,3.7,-.7,g);mesh(cyl(.02,.02,1.1,4),'#4a3f60',-.9,3.3,-.7,g);mesh(box(.6,.12,.3),'#c97b5a',-.9,2.72,-.7,g);
 mesh(box(4.3,.12,.8),'#6b6480',0,.2,1.2,g);for(let i=0;i<5;i++)mesh(box(.42,.02,.07),'#fff',-1.7+i*.85,.27,1.2,g);[[-1,'#d9503f'],[.7,'#3f7fae']].forEach(([x,c])=>{mesh(box(.75,.26,.4),c,x,.42,1.2,g);mesh(box(.4,.22,.36),'#f3ecf5',x,.64,1.2,g)})}
{const w=P.s3.w,g=alt('s3','hall','church');P.s3.lh=5;pad(g);mesh(box(2,1.35,2.2),'#f3ece6',.15,.8,-.35,g);mesh(roof(2.4,1.1,2.5),'#4a5f8a',.15,1.47,-.35,g);mesh(box(.95,2.7,.95),'#f7f0ea',-.95,1.45,.75,g);mesh(cone(.82,1.35,4),'#4a5f8a',-.95,3.45,.75,g).rotation.y=Math.PI/4;mesh(box(.42,.7,.06),w,-.95,2.05,1.24,g);[-.05,.6].forEach(x=>mesh(box(.32,.75,.06),w,x+.15,.95,.77,g));mesh(box(.4,.75,.06),'#6b4229',-.95,.52,1.24,g);[-.9,0].forEach(z=>mesh(box(.06,.7,.36),w,1.17,.95,z-.1,g));mesh(box(.9,.6,.5),'#a5774f',1.2,.42,1.15,g);mesh(box(.98,.08,.58),'#7a5238',1.2,.75,1.15,g)}
{const w=P.s3.w,g=alt('s3','hall','tech');pad(g,'#cdd3e6');mesh(box(2.7,1.5,1.6),'#e9edf7',-.2,.85,-.4,g);[.5,1.05].forEach(y=>mesh(box(2.4,.26,.05),w,-.2,y,.42,g));mesh(box(2.8,.1,1.7),'#7f8fc2',-.2,1.65,-.4,g);mesh(cyl(.62,.62,2.5,16),'#7f8fc2',1.35,1.35,-.35,g);[.8,1.5,2.2].forEach(y=>mesh(cyl(.64,.64,.2,16),w,1.35,y,-.35,g));const ds=mesh(new THREE.SphereGeometry(.52,12,6,0,6.3,0,1.2),'#f7f0f4',-.9,2.3,-.5,g);ds.rotation.x=2.4;mesh(cyl(.05,.07,.6,6),'#4a3f60',-.9,1.95,-.5,g);const cp=new THREE.Group();cp.position.set(-.3,.22,1.35);g.add(cp);mesh(box(.95,.14,.95),'#3a3550',0,0,0,cp);mesh(box(.5,.18,.5),w,0,.05,0,cp);[-.3,0,.3].forEach(k=>{mesh(box(1.25,.05,.08),'#d9d4e2',0,-.02,k,cp);mesh(box(.08,.05,1.25),'#d9d4e2',k,-.02,0,cp)})}
/* ---- 小路與路燈 ---- */
const lamps=[];
{const hub=[-1.2,3.4],W={s1:[hub,[-5.4,2.6],[-8,1.9]],s2:[hub,[.4,7],[5.8,7.2],[9,6.6]],s3:[hub,[-1.4,7.6]],boss:[[3.6,-1.6],[5,-3.2],[8.6,-3.4],[10.4,-6.4]]};
 const pg=box(.5,.06,.42),lg=cyl(.035,.05,.8,5);
 for(const k in W)for(let i=0;i<W[k].length-1;i++){const[a,b]=W[k][i],[c,e]=W[k][i+1],L=Math.hypot(c-a,e-b),n=Math.round(L/.62);for(let j=0;j<n;j++){const x=a+(c-a)*j/n,z=b+(e-b)*j/n;if(segD(x,z,RIV)<.75)continue;const s=mesh(pg,'#e3d2bd',x,H(x,z)+.05,z,scene);s.rotation.y=-Math.atan2(e-b,c-a)+(rnd()-.5)*.3;s.castShadow=false;
   if(j%4===1){const u=-(e-b)/L*.5,v=(c-a)/L*.5,y=H(x+u,z+v),m=glow();mesh(lg,'#4a3f60',x+u,y+.4,z+v,scene);mesh(new THREE.SphereGeometry(.15,8,6),m,x+u,y+.88,z+v,scene);lamps.push({m,k})}}}
 const br=mesh(box(1,.14,2.6),'#a5774f',1.1,.75,-.45,scene);br.rotation.y=.5}
/* ---- 螢火蟲、雲 ---- */
const N=130,fg=new THREE.BufferGeometry(),fp=new Float32Array(N*3),f0=[];for(let i=0;i<N;i++){const a=rnd()*6.28,r=rnd()*15,x=Math.cos(a)*r,z=Math.sin(a)*r;f0.push([x,Math.max(1,H(x,z))+.6+rnd()*2.6,z,rnd()*6.28])}
fg.setAttribute('position',new THREE.BufferAttribute(fp,3));const dot=document.createElement('canvas');dot.width=dot.height=32;{const c=dot.getContext('2d'),g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.3,'rgba(255,225,140,.9)');g.addColorStop(1,'rgba(255,190,80,0)');c.fillStyle=g;c.fillRect(0,0,32,32)}
const flies=new THREE.Points(fg,new THREE.PointsMaterial({map:new THREE.CanvasTexture(dot),size:.5,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));flies.frustumCulled=false;scene.add(flies);
const clouds=[];for(let i=0;i<7;i++){const g=new THREE.Group();for(let j=0;j<4;j++)mesh(new THREE.IcosahedronGeometry(1+rnd()*.9,1),M('#ffd3c4',{roughness:1}),j*1.4-2,rnd()*.5,rnd()*1.2,g).castShadow=false;g.position.set(-39+i*13,9+rnd()*6,-18-rnd()*16);scene.add(g);clouds.push(g)}
/* ---- 天色：0 黃昏 → 1 天亮 ---- */
let day=0,dayT=0;const A=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t);
function sky(){const t=day;document.body.style.background=`linear-gradient(#${A('#3d2c63','#4fb4e6',t).getHexString()} 0%,#${A('#a14f7f','#93d4f2',t).getHexString()} 38%,#${A('#f0917a','#d3effa',t).getHexString()} 62%,#${A('#ffc894','#eaf8fd',t).getHexString()} 100%)`;
 scene.fog.color=A('#e58f8a','#d3effa',t);sun.color=A('#ffb38a','#fff3dc',t);sun.intensity=2.1+t*.8;hemi.color=A('#ffd9c9','#ffffff',t);hemi.groundColor=A('#3a4f7a','#7cc3dd',t);hemi.intensity=1.35+t*.35;seaM.color=A('#3d8fa8','#2fb0d6',t)}
sky();
/* ---- 鏡頭 ---- */
let fly=null,side=0,on=true;
function size(){const w=innerWidth,h=innerHeight,f=w-side;R.setSize(w,h,false);cam.aspect=f/h;cam.fov=38;if(side)cam.setViewOffset(f,h,0,0,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()}
const home=()=>{const a=(innerWidth-side)/innerHeight,d=a<.6?104:a<.9?64:a<1.1?56:43,log=!document.body.classList.contains('in');return{p:new THREE.Vector3(.3,.62,.95).normalize().multiplyScalar(d),t:log?(a<1.2?new THREE.Vector3(0,a<.6?-19:-12,0):new THREE.Vector3(7,.6,-4.5)):new THREE.Vector3(0,.6,0)}};
{const h=home();cam.position.copy(h.p);ctl.target.copy(h.t)}size();addEventListener('resize',()=>{size();if(!fly)goHome()});
function goTo(p,t){if(reduce){cam.position.copy(p);ctl.target.copy(t);return}fly={p0:cam.position.clone(),t0:ctl.target.clone(),p,t,s:0}}
const goHome=()=>{const h=home();goTo(h.p,h.t)};
const ray=new THREE.Raycaster(),mv=new THREE.Vector2();let dn=null;
cv.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);
cv.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>8)return;mv.set(e.clientX/(innerWidth-side)*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(mv,cam);const h=ray.intersectObjects(Object.values(P).map(p=>p.g),true)[0];if(h){let o=h.object;while(o&&!o.userData.id)o=o.parent;o&&window.openPlace&&window.openPlace(o.userData.id)}});
const v=new THREE.Vector3();let last=0,t0=0;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;t0+=reduce?0:dt;const t=t0;
 const a=sg.attributes.position;for(let i=0;i<a.count;i++){const x=sb[i*3],z=sb[i*3+2];a.array[i*3+1]=.1+Math.sin(x*.5+t*.9)*.09+Math.cos(z*.42+t*.7)*.09}a.needsUpdate=true;
 for(const k in P){const p=P[k];p.k+=((p.lit?1:0)-p.k)*Math.min(1,dt*2.5);p.w.emissiveIntensity=p.k*1.5;p.L.intensity=p.k*(38-day*22);}
 lamps.forEach(l=>l.m.emissiveIntensity=P[l.k].k*1.6);P.boss.beam.rotation.y=t*.45;P.s1.wheel.rotation.z=-t*.6;P.boss.bm.opacity=P.boss.k*(.2-day*.14);P.s2.boat.position.y=-.92+Math.sin(t*1.3)*.07;P.s2.boat.rotation.z=Math.sin(t)*.04;
 const c=Object.values(P).reduce((s,p)=>s+p.k,0)/4;flies.material.opacity=1;fg.setDrawRange(0,Math.round(12+c*(N-12)));f0.forEach((f,i)=>{fp[i*3]=f[0]+Math.sin(t*.5+f[3])*.7;fp[i*3+1]=f[1]+Math.sin(t*.9+f[3]*2)*.35;fp[i*3+2]=f[2]+Math.cos(t*.4+f[3])*.7});fg.attributes.position.needsUpdate=true;
 clouds.forEach((g,i)=>{g.position.x+=dt*(reduce?0:.25+i*.04);if(g.position.x>46)g.position.x=-46});
 if(Math.abs(dayT-day)>.002){day+=(dayT-day)*Math.min(1,dt*1.2);sky()}
 if(fly){fly.s=Math.min(1,fly.s+dt/1.1);const e=ss(0,1,fly.s);cam.position.lerpVectors(fly.p0,fly.p,e);ctl.target.lerpVectors(fly.t0,fly.t,e);if(fly.s>=1)fly=null}
 ctl.update();R.render(scene,cam);
 for(const k in P){const el=document.getElementById('tag-'+k);if(!el)continue;v.copy(P[k].g.position);v.y+=P[k].lh;v.project(cam);const f=innerWidth-side,w=el.offsetWidth/2+6;el.style.transform=`translate(${Math.min(f-w,Math.max(w,(v.x+1)/2*f))}px,${Math.min(innerHeight-90,Math.max(130,(1-v.y)/2*innerHeight))}px) translate(-50%,-100%)`}}
function loop(n){if(on)frame(n);requestAnimationFrame(loop)}
window.World={models(S){S.forEach(s=>{const m=P[s.id]&&P[s.id].m;if(m)for(const k in m)m[k].visible=k===s.model})},lit(m){let n=0;for(const k in P){P[k].lit=m[k]?1:0;n+=P[k].lit}dayT=n===4?1:n*.1},
 focus(k){if(!k)return goHome();const g=P[k].g.position,d=innerWidth/innerHeight<.75?24:17;goTo(new THREE.Vector3(g.x+d*.35,g.y+d*.5,g.z+d*.85),new THREE.Vector3(g.x,g.y+1.6,g.z))},
 side(px){if(side!==px){side=px;size()}},run(b){on=b},frame};
if(!window.NOLOOP)requestAnimationFrame(loop);
document.body.classList.add('has3d');window.onWorld&&window.onWorld();
