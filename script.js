(()=>{'use strict';
const $=id=>document.getElementById(id), R=Math.random;
const PHOTOS=['1.png','2.jpg','3.png','4.png','5.png','6.png','7.jpg'].map(n=>'assets/photos/'+n);
const SETS={memory:PHOTOS.slice(0,6),special:PHOTOS.slice(6)};
const low=(navigator.hardwareConcurrency||4)<=4;
let scene3,cam,ren,groups={},now='station',idx=0,set=SETS.memory,busy=false,openT=-1,frames=[],train,lid,clockHands=[],scenery=[],bursts=[],confetti,flames=[],stars,look;

/* ---------- 3D helpers ---------- */
const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:.2},o));
const glow=c=>new THREE.MeshBasicMaterial({color:c});
function add(g,geo,m,x=0,y=0,z=0){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
const box=(g,w,h,d,m,x,y,z)=>add(g,new THREE.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(g,a,b,h,m,x,y,z)=>add(g,new THREE.CylinderGeometry(a,b,h,32),m,x,y,z);
function lamp(g,c,i,x,y,z){const l=new THREE.PointLight(c,i,18);l.position.set(x,y,z);g.add(l)}
function dust(g,n,c,size,w,h,d){const p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(R()-.5)*w;p[i*3+1]=R()*h;p[i*3+2]=(R()-.5)*d}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(p,3));
 const o=new THREE.Points(geo,new THREE.PointsMaterial({color:c,size,transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending}));g.add(o);return o}
function clock(g,r,x,y,z){const c=new THREE.Group();c.position.set(x,y,z);g.add(c);
 add(c,new THREE.CircleGeometry(r,40),glow(0xf3e2bd));add(c,new THREE.TorusGeometry(r,r*.09,12,48),mat(0xb8862f,{metalness:.8}));
 for(let i=0;i<12;i++){const a=i*Math.PI/6;box(c,r*.04,r*.14,.02,glow(0x241633),Math.sin(a)*r*.8,Math.cos(a)*r*.8,.02).rotation.z=-a}
 [.5,.75].forEach((l,i)=>{const h=new THREE.Group();h.position.z=.05+i*.01;c.add(h);box(h,r*.06,r*l,.02,glow(0x241633),0,r*l/2,0);h.userData.s=i?1.2:.1;clockHands.push(h)})}
const group=n=>{const g=new THREE.Group();g.visible=false;scene3.add(g);return groups[n]=g};

function station(){const g=group('station');
 box(g,40,.4,30,mat(0x11152c,{roughness:.85,metalness:.1}),0,-.2,0);
 [-1.2,0].forEach(x=>box(g,.12,.12,40,mat(0x8a8fa8,{metalness:.9}),x-2.4,.08,-8));
 for(let z=-16;z<8;z+=1)box(g,2.2,.06,.3,mat(0x3a2418),-3,.03,z);
 for(let z=-9;z<=3;z+=4){cyl(g,.08,.14,3.6,mat(0x1c1c2a,{metalness:.8}),2.6,1.8,z);add(g,new THREE.SphereGeometry(.22,16,16),glow(0xffd58a),2.6,3.7,z);lamp(g,0xffb65c,.8,2.4,3.5,z)}
 box(g,4,.3,14,mat(0x2a1c3d),5,4.2,-4);box(g,.4,4.2,14,mat(0x3b2333),7,2.1,-4);
 for(let z=-9;z<=1;z+=2.5)box(g,.05,1.6,1,glow(0xb9813c),6.75,2,z);
 clock(g,.9,2.2,4.6,-2);
 train=new THREE.Group();g.add(train);
 for(let k=0;k<4;k++){const z=-k*5.2;box(train,2,2.1,4.8,mat(k?0x1d2450:0x14182f,{metalness:.6}),-3,1.6,z);box(train,2.1,.2,4.9,mat(0xc49a45,{metalness:.8}),-3,2.75,z);
  for(let w=-1.6;w<=1.6;w+=.8)box(train,.04,.6,.5,glow(0xffcf7d),-1.97,2,z+w);
  [-1.6,1.6].forEach(w=>cyl(train,.4,.4,2.1,mat(0x08080e),-3,.45,z+w).rotation.z=Math.PI/2)}
 cyl(train,.25,.35,.9,mat(0x111118),-3,3.2,1.4);
 add(train,new THREE.SphereGeometry(.3,20,20),glow(0xfff1c4),-3,1.8,2.45);lamp(train,0xfff0c0,2,-3,1.8,3.4)}

function cabin(){const g=group('hub'),wood=mat(0x4a2618,{roughness:.4}),brass=mat(0xc49a45,{metalness:.85,roughness:.3});
 box(g,12,.3,14,mat(0x241225),0,-.15,0);box(g,12,.3,14,mat(0x24120d,{roughness:1,metalness:0}),0,5.4,0);
 [-5,5].forEach(x=>{box(g,.3,1.5,14,wood,x,.75,0);box(g,.3,1.2,14,wood,x,4.8,0);for(let z=-6;z<=6;z+=4)box(g,.35,2.7,.6,brass,x,2.8,z);
  for(let i=0;i<14;i++){const s=box(g,.2,.4+R()*1.6,.5+R(),glow(i%3?0x1c2a66:0xffc46b),x*1.5,1.6+R(),i*1.3-9);if(!(i%3))s.scale.set(1,.15,.15);scenery.push(s)}
  [-3,2].forEach(z=>{box(g,1.4,.5,1.8,mat(0x5a1f3f),x*.7,.6,z);box(g,.4,1.6,1.8,mat(0x5a1f3f),x*.82,1.3,z)})});
 box(g,10,5.4,.3,mat(0x1a1030),0,2.7,-6);
 clock(g,1.1,0,3.9,-5.8);clock(g,.5,-3,3.5,-5.8);clock(g,.5,3,3.5,-5.8);
 box(g,6,1.2,1,wood,0,.9,-4.6);box(g,6.2,.12,1.2,brass,0,1.55,-4.6);
 [-2,0,2].forEach((x,i)=>{add(g,new THREE.SphereGeometry(.28,20,20),glow([0x8d5cff,0xffc46b,0xff7aa8][i]),x,1.85,-4.5)});
 lamp(g,0xffc078,1,0,3.6,2);lamp(g,0x8d5cff,1,0,2.5,-3.5)}

function gallery(name,list){const g=group(name),n=list.length,rad=n>1?4:0;
 dust(g,low?150:500,0xb795ff,.07,24,12,18).position.y=-4;
 const ring=new THREE.Group();g.add(ring);g.userData.ring=ring;
 list.forEach((src,i)=>{const f=new THREE.Group(),a=i/n*Math.PI*2;f.position.set(Math.sin(a)*rad,2.6,Math.cos(a)*rad);f.rotation.y=a;ring.add(f);
  const back=box(f,1,1,.12,mat(0xd5a84f,{metalness:.8,roughness:.3,emissive:0x4a3008}),0,0,-.08);
  const pic=add(f,new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}),0,0,0);pic.userData.i=i;pic.userData.set=name;frames.push(pic);
  new THREE.TextureLoader().load(src,t=>{t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;pic.material.map=t;pic.material.needsUpdate=true;
   const r=t.image.width/t.image.height,w=r>1?3.8:3.2*r,h=w/r;pic.scale.set(w,h,1);back.scale.set(w+.25,h+.25,1)},undefined,flat)});
 add(g,new THREE.TorusGeometry(2.9,.05,10,80),glow(0x8d5cff),0,2.6,n>1?0:-.6);
 lamp(g,0xffd58a,1,0,5,5)}

function giftRoom(){const g=group('gift'),gold=mat(0xe0ac45,{metalness:.75,roughness:.28,emissive:0x3a2400}),red=mat(0x5b2a86,{metalness:.5});
 box(g,30,.3,30,mat(0x0d0a1e,{roughness:.2,metalness:.6}),0,-.15,0);
 cyl(g,2,2.4,.9,mat(0x1d1535,{metalness:.7}),0,.45,0);add(g,new THREE.TorusGeometry(2.05,.06,10,64),glow(0xffd58a),0,.92,0).rotation.x=Math.PI/2;
 box(g,2,1.5,2,gold,0,1.7,0);box(g,.35,1.52,2.04,red,0,1.7,0);box(g,2.04,1.52,.35,red,0,1.7,0);
 lid=new THREE.Group();lid.position.set(0,2.45,-1.1);g.add(lid);box(lid,2.2,.4,2.2,gold,0,.2,1.1);box(lid,.37,.43,2.23,red,0,.2,1.1);
 [-1,1].forEach(s=>add(lid,new THREE.TorusGeometry(.32,.09,10,30),red,s*.3,.6,1.1).rotation.y=s*.6);
 const s=new THREE.SpotLight(0xffe2a8,2,25,.45,.6);s.position.set(0,9,3);s.castShadow=!low;s.target.position.set(0,1,0);g.add(s,s.target);
 lamp(g,0x8d5cff,1,-5,3,2);lamp(g,0xffb65c,1,4,2,3);dust(g,low?150:450,0xffd58a,.06,12,7,10)}

function party(){const g=group('party');
 box(g,30,.3,30,mat(0x130c28,{metalness:.5,roughness:.3}),0,-.15,0);
 cyl(g,2.5,2.5,.15,mat(0xd5a84f,{metalness:.9}),0,.3,0);
 [[2,.9,.85],[1.45,.8,1.7],[.95,.7,2.45]].forEach(([r,h,y])=>{cyl(g,r,r,h,mat(0xf7dfe6,{roughness:.8}),0,y,0);
  add(g,new THREE.TorusGeometry(r,.09,10,64),mat(0x7b3fa0),0,y+h/2,0).rotation.x=Math.PI/2;
  for(let i=0;i<14;i++){const a=i/14*6.283;add(g,new THREE.SphereGeometry(.07,10,10),mat(0xe9bd67,{metalness:.8}),Math.sin(a)*r,y-h/4,Math.cos(a)*r)}});
 for(let i=0;i<7;i++){const a=i/7*6.283,x=Math.sin(a)*.6,z=Math.cos(a)*.6;cyl(g,.045,.045,.5,mat(0x8d5cff),x,3.05,z);
  const f=add(g,new THREE.SphereGeometry(.07,10,10),glow(0xffc34d),x,3.4,z);f.scale.y=1.8;flames.push(f)}
 lamp(g,0xffb347,1.4,0,4,.5);lamp(g,0xffffff,.6,3,4,6);lamp(g,0x8d5cff,1,-5,3,2);
 stars=dust(g,low?200:600,0xffffff,.08,30,14,20);
 confetti=dust(g,low?150:450,0xffffff,.1,14,10,8);const c=[];for(let i=0;i<confetti.geometry.attributes.position.count;i++){const k=new THREE.Color().setHSL([.11,.76,.93,.55][i%4],.85,.65);c.push(k.r,k.g,k.b)}
 confetti.geometry.setAttribute('color',new THREE.Float32BufferAttribute(c,3));confetti.material.vertexColors=true;confetti.material.blending=THREE.NormalBlending;
 for(let k=0;k<(low?3:6);k++){const n=90,geo=new THREE.BufferGeometry(),v=[];geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));
  for(let i=0;i<n;i++){const a=R()*6.283,b=Math.acos(2*R()-1);v.push([Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)])}
  const p=new THREE.Points(geo,new THREE.PointsMaterial({color:k%2?0xffd166:0xc99bff,size:.12,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  p.userData={v,t:k*.4};p.position.set((k%3-1)*4,5+R()*2,-4);g.add(p);bursts.push(p)}}

/* camera: [position, target, half-width to keep in view] */
const VIEW={station:[[1,3,11],[-1,2,0],3.5],hub:[[0,3,6],[0,2.4,-4],3.6],memory:[[0,2.8,10],[0,2.2,0],2.4],special:[[0,2.7,7],[0,2.2,0],2.3],gift:[[0,4,9],[0,1.7,0],2.4],party:[[0,4,12],[0,.9,0],2.8]};

function init(){ren=new THREE.WebGLRenderer({canvas:$('gl'),antialias:!low});ren.setPixelRatio(Math.min(devicePixelRatio,low?1:1.6));ren.shadowMap.enabled=!low;
 scene3=new THREE.Scene();scene3.background=new THREE.Color(0x070b1f);scene3.fog=new THREE.FogExp2(0x0d1130,.028);
 cam=new THREE.PerspectiveCamera(50,1,.1,100);look=new THREE.Vector3();scene3.add(new THREE.HemisphereLight(0x8c9cff,0x1a0d20,.55));
 station();dust(groups.station,low?200:600,0xffd9a0,.05,20,8,24);cabin();gallery('memory',SETS.memory);gallery('special',SETS.special);giftRoom();party();
 resize();addEventListener('resize',resize);
 $('gl').addEventListener('webglcontextlost',e=>{e.preventDefault();flat()});
 const ray=new THREE.Raycaster();$('gl').addEventListener('click',e=>{ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);
  if(now==='memory'||now==='special'){const h=ray.intersectObjects(frames.filter(f=>f.userData.set===now))[0];if(h)open(h.object.userData.i)}
  if(now==='gift'&&openT<0&&ray.intersectObject(groups.gift,true).some(h=>h.object.parent===lid))unlock()});
 requestAnimationFrame(tick)}
function resize(){if(!ren)return;ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}

let last=0;
function tick(ms){if(!ren)return;requestAnimationFrame(tick);const t=ms/1000,dt=Math.min(t-last,.05);last=t;
 const [p,l,half]=VIEW[now],dist=p[2]-l[2],need=half/(Math.tan(.436)*cam.aspect)+(now==='memory'?4:0),z=l[2]+Math.max(dist,need);
 const k=1-Math.pow(.05,dt);cam.position.x+=(p[0]+Math.sin(t*.3)*.3-cam.position.x)*k;cam.position.y+=(p[1]-cam.position.y)*k;cam.position.z+=(z-cam.position.z)*k;
 look.lerp({x:l[0],y:l[1],z:l[2]},k);cam.lookAt(look);
 scene3.fog.density=Math.min(.028,.3/cam.position.z);
 clockHands.forEach(h=>h.rotation.z-=h.userData.s*dt);
 if(now==='station')train.position.z+=(-1-train.position.z)*dt*.45;
 if(now==='hub')scenery.forEach(s=>{s.position.z+=dt*7;if(s.position.z>8)s.position.z-=18});
 if(groups[now].userData.ring&&set.length>1){const r=groups[now].userData.ring,goal=-idx/set.length*6.283;let d=goal-r.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));r.rotation.y+=d*k*2}
 if(now==='special')groups.special.userData.ring.rotation.y=Math.sin(t*.6)*.18;
 if(openT>=0){openT+=dt;lid.rotation.x=-Math.min(openT,1)*1.9}
 if(now==='party'){flames.forEach((f,i)=>f.scale.y=1.7+Math.sin(t*11+i)*.3);stars.rotation.y=t*.01;
  const a=confetti.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*(.6+i%5*.15);if(y<0)y=10;a.setY(i,y)}a.needsUpdate=true;
  bursts.forEach(b=>{let u=b.userData;u.t=(u.t+dt)%2.4;const q=b.geometry.attributes.position,s=(1-Math.exp(-u.t*2))*2.6;u.v.forEach((v,i)=>q.setXYZ(i,v[0]*s,v[1]*s-u.t*u.t*.2,v[2]*s));q.needsUpdate=true;b.material.opacity=Math.max(0,1-u.t/2.2)})}
 ren.render(scene3,cam)}

/* ---------- screens ---------- */
const P=s=>`<p class="line">${s}</p>`,B=(a,s,m)=>`<button data-go="${a}"${m?' class="main"':''}>${s}</button>`;
const gridHTML=list=>ren?'':`<div class="grid">${list.map((s,i)=>`<img src="${s}" data-i="${i}" alt="Memory ${i+1}">`).join('')}</div>`;
const SCREEN={
 station:()=>P('“Some journeys are not about distance...”')+P('“Some journeys are about beautiful memories.”')+B('hub','BEGIN THE JOURNEY',1),
 hub:()=>`<h1>Where to, Dhana?</h1><div class="row">${B('memory','Beautiful Memories')}${B('special','Special Moments')}${B('gift','The Final Surprise',1)}</div>`,
 memory:()=>gridHTML(SETS.memory)+`<h1>Beautiful memories</h1><div class="row">${ren?'<button data-turn="-1">Previous</button><button data-view class="main">Open photo</button><button data-turn="1">Next</button>':''}</div><div class="row">${B('hub','Back')}${B('special','Special moments')}</div>`,
 special:()=>gridHTML(SETS.special)+`<h1>Special moments</h1><div class="row">${ren?'<button data-view class="main">Open photo</button>':''}${B('memory','Back to memories')}${B('gift','Go to the surprise')}</div>`,
 gift:()=>P('“Every journey has a destination...”')+P('“But the most beautiful surprise is waiting ahead.”')+`<div class="row">${B('hub','Back')}<button data-unlock class="main">UNLOCK YOUR SURPRISE</button></div>`,
 party:()=>`<h1>HAPPY BIRTHDAY DHANA</h1>`+P('Today is your special day. May your life always be filled with happiness, beautiful memories and countless reasons to smile.')+B('station','REPLAY THE JOURNEY',1)};
function show(n){now=n;set=SETS[n]||set;if(SETS[n])idx=0;
 $('ui').innerHTML=SCREEN[n]();$('home').hidden=n==='station'||n==='hub';
 if(ren){for(const k in groups)groups[k].visible=k===n;if(n==='station'){train.position.z=-24;openT=-1;lid.rotation.x=0}}}
function go(n){if(busy)return;busy=true;$('fade').classList.add('on');setTimeout(()=>{show(n);$('fade').classList.remove('on');busy=false},650)}
function unlock(){if(!ren)return go('party');if(openT>=0)return;openT=0;setTimeout(()=>{if(now==='gift')go('party')},1800)}
function open(i){idx=(i+set.length)%set.length;$('big').src=set[idx];$('box').hidden=false;$('prev').hidden=$('next').hidden=set.length<2;
 const f=$('big').parentNode;f.style.animation='none';void f.offsetWidth;f.style.animation='';$('close').focus()}
function flat(){if(!ren)return;ren=null;$('gl').hidden=true;document.body.classList.add('flat');show(now)}

document.addEventListener('click',e=>{const t=e.target,d=t.dataset;
 if(d.go)go(d.go);else if(d.turn)idx=(idx+ +d.turn+set.length)%set.length;else if('view' in d)open(idx);else if('unlock' in d)unlock();else if(d.i)open(+d.i)});
$('home').onclick=()=>go('hub');$('close').onclick=()=>$('box').hidden=true;
$('prev').onclick=()=>open(idx-1);$('next').onclick=()=>open(idx+1);
addEventListener('keydown',e=>{if($('box').hidden)return;if(e.key==='Escape')$('close').click();if(e.key==='ArrowLeft')$('prev').click();if(e.key==='ArrowRight')$('next').click()});

/* music: only your own assets/music.mp3 */
const song=$('song'),ready=()=>{$('music').disabled=$('mute').disabled=false;$('music').textContent='Play music'};
song.addEventListener('loadedmetadata',ready);if(song.readyState>0)ready();
$('music').onclick=()=>song.paused?song.play().catch(()=>{}):song.pause();
song.onplay=()=>$('music').textContent='Pause music';song.onpause=()=>$('music').textContent='Play music';
$('mute').onclick=()=>{song.muted=!song.muted;$('mute').textContent=song.muted?'Unmute':'Mute'};

/* boot */
let done=0,started=false;
function start(){if(started)return;started=true;
 try{if(!window.THREE)throw 0;init()}catch(e){ren=null;$('gl').hidden=true;document.body.classList.add('flat')}
 show('station');$('loader').hidden=true}
PHOTOS.forEach(s=>{const i=new Image();i.onload=i.onerror=()=>{const v=Math.round(++done/PHOTOS.length*100);$('bar').value=v;$('pct').textContent=v+'%';if(done===PHOTOS.length)setTimeout(start,300)};i.src=s});
setTimeout(start,8000);
})();
