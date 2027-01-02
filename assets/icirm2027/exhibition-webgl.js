import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export function createExhibition3D(host,booths,onAsset){
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.domElement.className='real3d-canvas';host.appendChild(renderer.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color('#e8e6df');scene.fog=new THREE.Fog('#e8e6df',69,145);
  const camera=new THREE.PerspectiveCamera(43,1,.08,160);
  scene.add(new THREE.HemisphereLight('#fff7e8','#87929b',2.15));
  const key=new THREE.DirectionalLight('#fff1da',3.15);key.position.set(4,27,1);key.target.position.set(15,0,11);
  key.castShadow=true;key.shadow.mapSize.set(innerWidth<700?1536:3072,innerWidth<700?1536:3072);
  key.shadow.camera.left=-24;key.shadow.camera.right=24;key.shadow.camera.top=23;key.shadow.camera.bottom=-23;key.shadow.camera.near=.5;key.shadow.camera.far=62;key.shadow.normalBias=.022;key.shadow.bias=-.00018;
  scene.add(key,key.target);const fill=new THREE.DirectionalLight('#e2ecff',.75);fill.position.set(27,13,32);scene.add(fill);
  const matCache=new Map(),groups=new Map(),cubeGeo=new THREE.BoxGeometry(1,1,1),roundGeo=new THREE.SphereGeometry(1,14,10),pickers=[],wallGroups=[],boards=new Map();
  let state={angle:-.50,elev:.83,zoom:1,selected:null,focus:null,eye:false},labelEls=[],sizeW=1,sizeH=1,destroyed=false,paintQueued=false;
  const matrix=new THREE.Matrix4(),position=new THREE.Vector3(),scale=new THREE.Vector3(),quaternion=new THREE.Quaternion();
  function shade(hex,f){let n=parseInt(hex.replace('#',''),16);return '#'+[n>>16&255,n>>8&255,n&255].map(v=>Math.round(Math.max(0,Math.min(v*f,255))).toString(16).padStart(2,'0')).join('')}
  const standard=(color,rough=.68,metal=.03)=>{let k=color+'|'+rough+'|'+metal;if(!matCache.has(k))matCache.set(k,new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal}));return matCache.get(k)};
  function batch(geo,mat,x,y,z,w,h,d,cast=true){const key=geo.uuid+mat.uuid+'|'+cast;let group=groups.get(key);if(!group){group={geo,mat,matrices:[],cast};groups.set(key,group)}position.set(x,y,z);scale.set(w,h,d);matrix.compose(position,quaternion.identity(),scale);group.matrices.push(matrix.clone())}
  function box(x,y,z,w,h,d,c){if(w<=0||h<=0||d<=0)return;let metal=(c==='#c3c9c7'||c==='#85918e'||c==='#819ea6')?.35:.04;batch(cubeGeo,standard(c,metal>.1?.40:.64,metal),x+w/2,y+h/2,z+d/2,w,h,d)}
  function floor(x,z,w,d,c,st,y){if(w<=0||d<=0)return;let material=standard(c,.94,0);batch(cubeGeo,material,x+w/2,(y||0)-.012,z+d/2,w,.024,d,false)}
  const cylCache=new Map();
  function cyl(x,y,z,r,h,color,r2,n){n=n||14;r2=r2===undefined?r:r2;let ratio=Math.max(.01,r2/r),k=ratio.toFixed(3)+'|'+n;if(!cylCache.has(k))cylCache.set(k,new THREE.CylinderGeometry(ratio,1,1,n));batch(cylCache.get(k),standard(color,.58,.03),x,y+h/2,z,r,h,r)}
  function sphere(x,y,z,rx,ry,rz,color){batch(roundGeo,standard(color,.75,.01),x,y,z,rx,ry,rz)}
  function shadow(){}
  function plant(x,z){cyl(x,.04,z,.25,.33,'#b5a28a',.21,12);cyl(x,.36,z,.035,.56,'#685949');for(let i=0;i<9;i++){let a=i*Math.PI*2/9;sphere(x+Math.cos(a)*.17,.76+(i%3)*.1,z+Math.sin(a)*.17,.13,.23,.12,['#4b7049','#578354','#315d42'][i%3])}}
  function person(x,z,c,skin,idx){let jacket=c,slacks='#35404a',shoes='#292e32';cyl(x-.10,.09,z,.072,.70,slacks,.085,10);cyl(x+.10,.09,z+.058,.072,.70,slacks,.085,10);box(x-.18,.03,z-.06,.15,.08,.24,shoes);box(x+.025,.03,z+.005,.15,.08,.24,shoes);sphere(x,.99,z,.217,.35,.135,jacket);sphere(x,1.13,z,.22,.19,.13,jacket);sphere(x-.218,1.03,z,.065,.25,.071,jacket);sphere(x+.218,1.02,z,.065,.25,.071,jacket);sphere(x-.225,.79,z,.055,.085,.054,skin);sphere(x+.225,.78,z,.055,.085,.054,skin);cyl(x,1.29,z,.06,.12,skin);sphere(x,1.48,z,.105,.145,.105,skin);sphere(x,1.55,z-.016,.109,.098,.112,idx%2?'#47382c':'#302d2a');box(x-.045,1.13,z+.12,.09,.12,.012,'#eee9da')}
  function texture(size,fn){let canvas=document.createElement('canvas');canvas.width=canvas.height=size;let c=canvas.getContext('2d');fn(c,size);let t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
  let seed=8471;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  const carpet=texture(256,(g,n)=>{g.fillStyle='#65747a';g.fillRect(0,0,n,n);for(let i=0;i<17000;i++){let v=84+Math.floor(rand()*46);g.fillStyle='rgba('+v+','+(v+9)+','+(v+13)+',.42)';g.fillRect(rand()*n,rand()*n,1+rand()*2,1+rand()*2)}for(let i=0;i<256;i+=32){g.strokeStyle='#a5a9a137';g.beginPath();g.moveTo(i,0);g.lineTo(i,n);g.stroke()}});
  const stone=texture(256,(g,n)=>{g.fillStyle='#d3c6b1';g.fillRect(0,0,n,n);for(let i=0;i<9000;i++){let v=175+Math.floor(rand()*58);g.fillStyle='rgba('+v+','+(v-8)+','+(v-22)+',.22)';g.fillRect(rand()*n,rand()*n,1+rand()*3,1+rand()*2)}g.strokeStyle='#a99b854f';g.lineWidth=2;g.strokeRect(1,1,n-2,n-2)});
  const oak=texture(256,(g,n)=>{g.fillStyle='#b39a76';g.fillRect(0,0,n,n);for(let i=0;i<4000;i++){let v=120+Math.floor(rand()*58);g.strokeStyle='rgba('+v+','+(v-28)+','+(v-45)+',.14)';g.beginPath();let x=rand()*n,y=rand()*n;g.moveTo(x,y);g.lineTo(x+(rand()-.5)*2,y+5+rand()*25);g.stroke()}});
  function plane(x,z,w,d,tex,repeatX,repeatY,y=.015){let t=tex.clone();t.repeat.set(repeatX,repeatY);t.needsUpdate=true;let mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({map:t,roughness:.94,metalness:0}));mesh.rotation.x=-Math.PI/2;mesh.position.set(x+w/2,y,z+d/2);mesh.receiveShadow=true;scene.add(mesh);return mesh}
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:'#e6e3da',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.set(15,-.29,11);ground.receiveShadow=true;scene.add(ground);
  box(-.12,-.20,-.12,30.24,.20,22.24,'#59636a');plane(0,0,30,22,stone,18,13,.01);
  plane(.18,5.60,29.64,3.35,carpet,29.64,3.35,.037);plane(.18,15.4,29.64,3.35,carpet,29.64,3.35,.037);plane(12.5,18.75,5,3.25,carpet,5,3.25,.039);
  for(let z of [5.72,8.77,15.52,18.57])floor(.18,z,29.64,.055,'#c0aa76',null,.047);
  function wallBox(group,x,y,z,w,h,d,color,tex){let mat=tex?new THREE.MeshStandardMaterial({map:tex,roughness:.83}):standard(color,.76);let mesh=new THREE.Mesh(cubeGeo,mat);mesh.position.set(x+w/2,y+h/2,z+d/2);mesh.scale.set(w,h,d);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh)}
  function perimeter(axis,front){let group=new THREE.Group();scene.add(group);let horizontal=axis==='z',fixed=front?(horizontal?21.88:29.88):0,extent=horizontal?30:22,opening=horizontal?(front?5.0:7.6):0,start=(extent-opening)/2,end=start+opening;
    const seg=(a,len)=>{if(len<=0)return;let args=horizontal?[a,0,fixed,len,3.8,.12]:[fixed,0,a,.12,3.8,len];wallBox(group,...args,'#e9e3d7');let base=horizontal?[a,.03,fixed,len,.16,.19]:[fixed,.03,a,.19,.16,len];wallBox(group,...base,'#635b50');for(let p=a+.25;p<a+len-.12;p+=1.25){const panel=horizontal?[p,.22,fixed,.27,3.38,.19]:[fixed,.22,p,.19,3.38,.27];wallBox(group,...panel,'#b39a76',oak)}};
    if(opening){seg(0,start);seg(end,extent-end);let a=horizontal?[start,3.32,fixed,opening,.48,.18]:[fixed,3.32,start,.18,.48,opening];wallBox(group,...a,'#967e5c',oak)}else seg(0,extent);wallGroups.push({group,axis,front})}
  perimeter('z',false);perimeter('z',true);perimeter('x',false);perimeter('x',true);
  // The ceiling is shown only for the interior viewpoint, preserving the cutaway aerial view.
  const ceiling=new THREE.Group();scene.add(ceiling);wallBox(ceiling,0,4.07,0,30,.12,22,'#e9e4d8');
  for(let x=0;x<30;x+=5){wallBox(ceiling,x,3.91,0,.18,.18,22,'#bda789');for(let z=0;z<22;z+=5.5){wallBox(ceiling,x+.4,3.97,z+.4,4.1,.05,4.7,'#e1dbcf');let light=new THREE.Mesh(new THREE.BoxGeometry(2.3,.035,.54),new THREE.MeshStandardMaterial({color:'#fff5db',emissive:'#fff0c6',emissiveIntensity:1.2,roughness:.5}));light.position.set(x+2.5,3.93,z+2.75);ceiling.add(light)}}
  for(let z=0;z<22;z+=5.5)wallBox(ceiling,0,3.91,z,30,.18,.17,'#bda789');ceiling.traverse(o=>{if(o.isMesh)o.castShadow=false});ceiling.visible=false;

  function drawBoard(c,w,h,b,kind,im){c.clearRect(0,0,w,h);c.fillStyle=kind==='screen'?'#123143':'#fff';c.fillRect(0,0,w,h);
    if(kind==='screen'){let gr=c.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#122b40');gr.addColorStop(1,b.accent);c.fillStyle=gr;c.fillRect(0,0,w,h);if(b.display==='publishing'){c.fillStyle='#f7fafb';c.fillRect(w*.59,h*.10,w*.38,h*.80);c.fillStyle=b.accent;c.fillRect(w*.61,h*.18,w*.34,h*.09);for(let q=0;q<4;q++){c.fillStyle='#b8c6cf';c.fillRect(w*.61,h*(.35+q*.12),w*(.17-q*.02),h*.04);c.fillStyle=b.accent;c.fillRect(w*(.81+q*.035),h*(.77-(q+2)*.09),w*.024,h*(q+2)*.09)}}else for(let i=0;i<23;i++){let a=i*.58,xx=w*.68+Math.cos(a)*(w*.20),yy=h*.5+Math.sin(a)*h*.30,rr=h*(.045+(i%4)*.017);c.fillStyle=i%2?'#a5d4eac0':'#c1f1c7ca';c.beginPath();c.arc(xx,yy,rr,0,Math.PI*2);c.fill()}c.fillStyle='#fff';c.font='bold '+Math.round(h*.15)+'px Arial';c.fillText(b.sector,15,h*.42,w*.57);c.font=Math.round(h*.09)+'px Arial';c.fillText('ILLUSTRATIVE TECHNOLOGY',15,h*.66,w*.56);return}
    c.fillStyle=b.accent;c.fillRect(0,0,w*.012,h);c.fillRect(w*.988,0,w*.012,h);if(im){let crop=({A01:[.04,.20,.92,.60],A05:[.08,.23,.84,.54],P03:[.04,.12,.92,.76]})[b.id]||[0,0,1,1],r=[im.naturalWidth*crop[0],im.naturalHeight*crop[1],im.naturalWidth*crop[2],im.naturalHeight*crop[3]],k=Math.min(w*.89/r[2],h*.83/r[3]),dw=r[2]*k,dh=r[3]*k;c.drawImage(im,...r,(w-dw)/2,(h-dh)/2,dw,dh)}else{c.fillStyle=b.accent;c.textAlign='center';c.textBaseline='middle';c.font='bold '+Math.round(h*.57)+'px Arial';c.fillText(b.short,w/2,h/2,w*.93);c.textAlign='left';c.textBaseline='alphabetic'}}
  function board(x,y,z,w,h,b,kind,front){if(w<=0||h<=0)return;const k=b.id+'|'+kind+'|'+Math.round(w/h*10);let data=boards.get(k);
    if(!data){let canv=document.createElement('canvas');canv.height=192;canv.width=Math.max(128,Math.min(1536,Math.round(192*w/h)));let c=canv.getContext('2d');drawBoard(c,canv.width,canv.height,b,kind);let t=new THREE.CanvasTexture(canv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;data={canv,c,t};boards.set(k,data);
      if(kind!=='screen'){let im=new Image();im.crossOrigin='anonymous';im.onload=()=>{if(destroyed)return;try{drawBoard(c,canv.width,canv.height,b,kind,im);t.needsUpdate=true;requestPaint()}catch(e){}};let src=b.logoURL||b.logoUrls?.[0];if(src)im.src=src;}}
    const mat=new THREE.MeshStandardMaterial({map:data.t,roughness:.66,metalness:.02,emissive:kind==='screen'?'#b5daee':'#ffffff',emissiveMap:data.t,emissiveIntensity:kind==='screen'?.45:.09,side:THREE.FrontSide});
    let m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x+w/2,y+h/2,z);if(front===-1)m.rotation.y=Math.PI;m.receiveShadow=true;scene.add(m)}
  function addBoothPicker(b){let m=new THREE.Mesh(new THREE.BoxGeometry(b.w,3.5,b.d),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));m.position.set(b.x+b.w/2,1.75,b.z+b.d/2);m.userData.booth=b.id;scene.add(m);pickers.push(m)}
function chair(x,z,c){box(x,0,z,.11,.45,.11,'#8e9896');box(x+.36,0,z,.11,.45,.11,'#8e9896');box(x,0,z+.36,.11,.45,.11,'#8e9896');box(x+.36,0,z+.36,.11,.45,.11,'#8e9896');box(x,.43,z,.47,.11,.47,c);box(x,.53,z+.37,.47,.37,.10,c)}
function table(x,z){box(x+.19,0,z+.19,.13,.70,.13,'#85918e');box(x,.70,z,.55,.07,.55,'#ffffff')}
function product(b,x,z){var t=b.display;if(t==='bioreactor'){box(x-.31,.08,z-.26,.62,.82,.52,'#e8edf0');cyl(x,.93,z,.22,.58,'#a6c7cf',.22,12);cyl(x,.90,z,.25,.07,'#71848d');cyl(x,1.49,z,.25,.08,'#e5e8e7');cyl(x,.90,z,.047,.74,'#8ca1a6');box(x+.28,1.0,z-.16,.20,.28,.12,'#283d48')}
else if(t==='printer'){box(x-.35,.82,z-.31,.70,.70,.64,'#cbd9d9');box(x-.28,.91,z+.32,.56,.47,.04,'#23434c');box(x-.20,.89,z+.36,.4,.05,.03,b.accent);box(x-.32,.78,z-.3,.64,.07,.62,'#65777b')}
else if(t==='microscope'){box(x-.25,.87,z-.24,.5,.10,.48,'#dce7e8');box(x-.08,.97,z-.18,.17,.48,.17,'#eff4f1');box(x-.19,1.10,z-.03,.38,.08,.24,'#405560');box(x-.15,1.42,z-.18,.30,.13,.33,'#d7e0df');cyl(x,1.49,z+.07,.075,.17,'#354b56',.065,8)}
else if(t==='samples'){for(var k=0;k<3;k++){cyl(x-.18+k*.18,.90,z,.055,.19,['#d9e7da','#c2d8e2','#e0d2aa'][k],.055,8);cyl(x-.18+k*.18,1.09,z,.062,.045,b.accent,.062,8)}box(x-.20,.89,z+.15,.40,.04,.23,'#f6f4ec')}
else{box(x-.33,.87,z-.29,.66,.55,.58,'#e2e7e7');box(x-.24,1.0,z+.30,.48,.31,.035,'#385766');box(x+.11,1.04,z+.34,.10,.07,.02,'#a3d0c5');box(x-.28,.87,z+.32,.56,.05,.03,b.accent)}}
booths.forEach(function(b){var x=b.x,z=b.z,w=b.w,d=b.d,ac=b.accent,white='#f6f6f1',wood='#bda07d',grey='#c3c9c7',dark='#283641',k=b.id;
function qz(q,dd){return b.front===1?z+q:z+d-q-dd}
function B(u,y,q,ww,hh,dd,color){box(x+u,y,qz(q,dd),ww,hh,dd,color)}
function C(u,y,q,r,h,color,r2){cyl(x+u,y,qz(q,0),r,h,color,r2,12)}
function logo(u,y,q,ww,hh,depth,kind){var zz=qz(q,depth);board(x+u,y,zz+depth+.012,ww,hh,b,kind||'brand',1);board(x+u,y,zz-.012,ww,hh,b,kind||'brand',-1)}
function wall(u,q,ww,h,dd,color){B(u,.07,q,ww,h,dd,color)}
function tower(u,q,ww,h,dd,color){wall(u,q,ww,h,dd,color);logo(u+.05,h-.51,q,ww-.10,.37,dd);B(u+.10,h-.08,q+.02,ww-.20,.05,dd-.04,'#fff4d8')}
function back(ww,h,color){wall(.08,.06,ww,h,.14,color);logo(.18,h-.50,.06,ww-.20,.34,.14)}
function screen(u,y,q,ww,hh){B(u,y,q,ww,hh,.07,dark);logo(u+.035,y+.045,q,ww-.07,hh-.09,.07,'screen')}
function portal(u,q,ww,h,color){B(u,.07,q,.17,h,.22,color);B(u+ww-.17,.07,q,.17,h,.22,color);B(u,h-.35,q,ww,.38,.24,color);logo(u+.24,h-.31,q,ww-.48,.29,.24)}
function desk(u,q,ww,dd,color){B(u,.07,q,ww,.94,dd,color);B(u-.025,1.01,q-.025,ww+.05,.075,dd+.05,white);logo(u+.10,.30,q,ww-.20,.40,dd);B(u+.12,1.09,q+.08,.25,.025,.18,'#d5dedb')}
function plinth(u,q,ww,dd,kind){B(u,.08,q,ww,.79,dd,white);B(u-.02,.87,q-.02,ww+.04,.06,dd+.04,'#e7eaf0');var pb=Object.assign({},b,{display:kind||b.display});product(pb,x+u+ww/2,qz(q+dd/2,0))}
function vitrine(u,q,ww,dd,color){B(u,.08,q,ww,.65,dd,color);B(u,.73,q,ww,.06,dd,'#c6d9de');B(u,.80,q,ww,.05,dd,'#d9e3e3');for(var v=0;v<3;v++){C(u+.16+v*(ww-.30)/2,.84,q+dd*.52,.078,.22,['#c7dddf','#e5cb9d','#e3e9e3'][v],.078);C(u+.16+v*(ww-.30)/2,1.06,q+dd*.52,.085,.035,ac,.085)}B(u-.02,1.14,q,ww+.04,.045,dd,'#b1cacd');B(u,.81,q,.035,.34,.035,'#819ea6');B(u+ww-.035,.81,q,.035,.34,.035,'#819ea6');B(u,.81,q+dd-.035,.035,.34,.035,'#819ea6');B(u+ww-.035,.81,q+dd-.035,.035,.34,.035,'#819ea6')}
function lounge(u,q,color){var tx=x+u,tz=qz(q,0);C(u,.07,q,.10,.73,'#919b99');C(u,.80,q,.37,.065,white);chair(tx-.78,tz-.23,color);chair(tx+.32,tz-.23,color)}
function shelving(u,q,ww,h,color){B(u,.08,q,ww,h,.15,color);for(var a=0;a<3;a++){var p=.48+a*.54;B(u,p,q+.14,ww,.055,.38,white);for(var v=0;v<4;v++){var u2=u+.13+v*(ww-.24)/3;C(u2,p+.055,q+.36,.05,.18,'#d4e5e1',.05);C(u2,p+.235,q+.36,.054,.037,ac,.054)}}}
function mat(bg,trim){floor(x,z,w,d,bg,trim,.07);for(var t=.25;t<w;t+=.42)floor(x+t,z,.014,d,shade(bg,.87),null,.073)}
floor(x-.04,z-.04,w+.08,d+.08,'#b6aca1','#a79c8c',.044);
switch(k){
case 'P01':mat('#eff0ea',ac);back(w-.16,2.85,'#f1f2ef');portal(.06,d-.25,w-.12,3.15,ac);wall(.06,.08,.24,2.5,1.75,ac);screen(.52,1.22,.22,2.7,1.03);desk(.30,d-1.04,1.50,.63,ac);plinth(2.52,.70,1.10,.83,'instrument');plinth(2.74,1.86,1.20,.75,'samples');plant(x+w-.32,qz(d-.24,0));break;
case 'P02':mat('#cbd0d5',ac);back(w-.18,2.72,'#c9d0da');tower(.08,.08,1.00,3.30,.73,ac);wall(.03,.81,.14,2.1,1.65,ac);screen(1.25,1.26,.22,2.45,.90);C(1.08,.07,d-.86,.57,.94,ac,.57);C(1.08,1.01,d-.86,.61,.07,white,.61);plinth(3.15,.58,.95,.88,'bioreactor');plinth(3.16,1.64,.96,.75,'bioreactor');lounge(2.38,d-.70,'#8394a7');break;
case 'P03':mat('#f8f8f1',ac);wall(.08,.08,w-.16,2.82,.13,'#223b4c');logo(.24,2.13,.08,w-.48,.53,.13);B(.02,.07,.10,.13,2.65,1.25,ac);B(w-.15,.07,.10,.13,2.65,1.25,ac);screen(.27,1.08,.23,1.75,.90);plinth(2.20,.64,1.28,.90,'printer');plinth(.45,1.72,1.22,.85,'printer');desk(2.00,d-1.00,1.65,.63,'#dfe9e9');B(.40,2.92,.40,3.65,.09,.23,ac);B(1.02,2.85,.42,.42,.035,.18,'#fff3c7');B(2.92,2.85,.42,.42,.035,.18,'#fff3c7');break;
case 'P04':mat('#d7d8d1',ac);back(w-.16,2.70,'#2f373a');portal(.07,d-.23,w-.14,3.30,ac);portal(.07,.12,w-.14,3.30,ac);B(.08,3.24,.31,.18,.12,d-.63,ac);B(w-.26,3.24,.31,.18,.12,d-.63,ac);screen(.30,1.17,.24,2.05,.92);plinth(2.72,.55,1.16,.94,'bioreactor');plinth(2.73,1.66,1.15,.84,'bioreactor');desk(.40,d-1.08,1.50,.68,'#374046');break;
case 'P05':mat('#e4d6be',ac);wall(.07,.07,w-.14,2.70,.14,'#e6d7be');for(var m=0;m<10;m++)B(.13+m*(w-.26)/10,.08,.21,.035,2.60,.045,'#ab896a');logo(.45,2.03,.27,w-.90,.52,.05);wall(.07,.12,.14,1.65,2.20,wood);shelving(w-1.35,.31,1.13,1.78,wood);vitrine(.35,1.45,1.24,.65,wood);desk(.30,d-1.02,1.30,.58,'#d7c2a4');lounge(2.85,d-.91,'#b5a38b');plant(x+w-.36,qz(d-.32,0));break;
case 'A01':mat('#f3e9d9',ac);back(w-.16,2.62,white);wall(.08,.16,.16,2.42,1.53,ac);shelving(.29,.24,1.37,1.91,'#d8d8ce');desk(.18,d-.91,w-1.03,.62,ac);vitrine(w-1.03,.51,.79,1.05,white);break;
case 'A02':mat('#dce6eb',ac);wall(.08,.08,w-.16,2.48,.14,'#d9e9ec');logo(.22,1.91,.08,w-.44,.45,.14);B(.05,2.49,.12,w-.10,.16,.48,ac);vitrine(.24,1.37,1.22,.68,'#d2e0e7');vitrine(1.83,.50,1.34,.73,'#d2e0e7');desk(1.94,d-.73,1.29,.49,white);break;
case 'A03':mat('#e7e1ef',ac);tower(.12,.10,1.06,3.12,.59,ac);wall(1.22,.09,w-1.35,2.10,.14,'#e4d8e8');screen(1.36,.92,.26,1.72,.80);plinth(2.21,.72,.96,.84,'instrument');desk(.34,d-.83,1.38,.56,'#62427e');chair(x+1.63,qz(d-1.08,.36),'#b6a2c0');break;
case 'A04':mat('#d9e9e0',ac);back(w-.16,2.48,'#f4f7f1');wall(.07,.06,.14,1.57,1.46,ac);C(.78,.08,d-.76,.56,.91,ac,.56);C(.78,.99,d-.76,.60,.075,white,.60);screen(.25,1.02,.24,1.60,.75);plinth(2.32,.57,.94,.87,'bioreactor');plant(x+w-.31,qz(d-.36,0));break;
case 'A05':mat('#f2f3ea',ac);back(w-.16,2.59,white);B(.10,2.27,.06,w-.20,.15,.19,'#c13437');wall(w-.19,.10,.12,2.45,1.30,ac);plinth(.28,.45,.99,.84,'instrument');plinth(1.57,.45,.99,.84,'instrument');desk(1.58,d-.80,1.64,.53,'#e5ebe5');B(.12,2.63,.07,w-.24,.10,.20,ac);break;
case 'B01':mat('#e6e1f3',ac);back(w-.16,2.78,white);tower(.10,.12,.82,3.02,.61,ac);screen(1.05,1.18,.24,2.03,.87);desk(.32,d-.79,1.43,.57,ac);B(.50,1.05,d-.64,.60,.37,.07,'#202a38');desk(2.03,.72,1.14,.65,'#f2f0fa');B(2.30,1.08,.88,.55,.38,.07,'#202a38');chair(x+2.35,qz(1.68,0),'#9285bc');break;
case 'B02':mat('#f3e4d5',ac);back(w-.16,2.56,'#fff8ef');portal(.08,d-.21,w-.16,2.91,ac);screen(1.42,1.13,.24,1.68,.78);B(.18,.08,.27,1.04,1.65,.15,'#f4dcc4');for(var j=0;j<3;j++){B(.19,.50+j*.42,.40,1.02,.06,.36,white);for(var v=0;v<5;v++)B(.25+v*.18,.56+j*.42,.42,.12,.28,.17,['#f4ae63','#e16126','#e1dacd','#6b7685','#bf8451'][v]);}desk(2.02,d-.81,1.20,.52,ac);lounge(1.04,1.86,'#c7a58b');break;
case 'B03':mat('#cfd9e4',ac);wall(.08,.07,w-.16,2.81,.15,'#122e4b');logo(.36,1.92,.07,w-.72,.68,.15);wall(w-.18,.08,.13,2.32,1.65,'#1b4671');portal(.07,d-.20,w-.14,2.97,ac);plinth(.46,.55,1.17,.88,'microscope');plinth(2.02,.55,1.13,.88,'microscope');desk(.33,d-.77,1.26,.52,'#dbe5ec');break;
case 'B04':mat('#e5ebf1',ac);wall(.08,.08,w-.16,2.68,.15,'#f1f5f9');logo(.25,2.05,.08,w-.50,.47,.15);wall(w-.19,.12,.14,2.50,1.64,ac);screen(1.56,1.13,.25,1.49,.76);B(.17,.08,.35,1.20,1.65,.14,'#c7d6e5');for(var j=0;j<3;j++){B(.19,.41+j*.45,.47,1.17,.065,.30,white);for(var v=0;v<5;v++)B(.25+v*.21,.48+j*.45,.50,.15,.30,.14,['#4c729e','#a4bacf','#35587e','#c4d6ec','#64748a'][v]);}desk(.28,d-.79,1.62,.53,ac);lounge(2.56,1.80,'#9cadc0');break;
case 'B05':mat('#eee8e3',ac);wall(.08,.08,w-.16,2.65,.15,'#f7f4ef');logo(.32,2.06,.08,w-.64,.42,.15);wall(.08,.12,.15,2.34,1.52,'#2c3035');B(.08,2.60,.10,w-.16,.12,.26,ac);screen(.35,1.15,.24,2.30,.78);desk(.24,d-.83,1.52,.56,ac);B(.56,1.05,d-.64,.72,.41,.065,'#32373e');lounge(2.60,1.68,'#b5a29e');plant(x+w-.29,qz(d-.25,0));break;
}
addBoothPicker(b);});

  // Registration desks and hospitality lounge.
  floor(1.1,18.9,7.6,2.25,'#d2d4d0',null,.06);box(1.35,.065,19.2,5.9,1.04,.64,'#647e89');box(1.32,1.105,19.15,5.96,.09,.74,'#fbf8ed');
  const reception={id:'reception',short:'ICIRM2027 · REGISTRATION',accent:'#087f7b',sector:'Registration'};board(1.46,.27,19.85,5.65,.40,reception,'brand',1);
  for(let i=0;i<3;i++){box(2+i*1.7,1.20,19.35,.47,.36,.10,'#273a49');chair(2+i*1.7,20.1,'#8c9eaa')}
  floor(21.1,18.95,7.5,2.35,'#d6d8ce',null,.06);for(let i=0;i<2;i++){let x=21.6+i*3.55;box(x,.065,19.2,2.9,.47,.68,'#b3b7aa');box(x,.54,19.2,2.9,.41,.13,'#b3b7aa');box(x,.45,19.2,.13,.38,.69,'#b3b7aa');box(x+2.77,.45,19.2,.13,.38,.69,'#b3b7aa');table(x+1.1,20.1);chair(x+.22,20.28,'#98aba3');chair(x+2.0,20.28,'#98aba3')}
  [[1,18.9],[8.65,19.6],[20.8,19.4],[28.8,19.5],[1.05,5.25],[29.05,5.25]].forEach(v=>plant(...v));
  [[4.2,6.9,'#455f79','#c99270'],[9.9,7.5,'#263d4f','#976a51'],[16.7,6.6,'#ae8f81','#e2b493'],[23.3,7.7,'#435b67','#b77c61'],[27,6.4,'#35424b','#efc9a0'],[6.1,17.5,'#6e8390','#be8d69'],[12.2,16.5,'#546876','#8a5d48'],[18.6,17.1,'#9e8172','#e2b59b'],[25.9,16.4,'#526a75','#ba8668'],[13.9,20.2,'#405366','#d5a382'],[16.1,19.6,'#657378','#d6b597']].forEach((v,i)=>person(...v,i));
  // Batch static geometry for smooth orbiting without thousands of draw calls.
  for(const g of groups.values()){let mesh=new THREE.InstancedMesh(g.geo,g.mat,g.matrices.length);g.matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.castShadow=g.cast;mesh.receiveShadow=true;scene.add(mesh)}
  const labelLayer=document.createElement('div');labelLayer.className='real3d-labels';host.appendChild(labelLayer);
  for(let b of booths){const label=document.createElement('div');label.className='real3d-logo-label';label.dataset.booth=b.id;let img=document.createElement('img');img.alt='';img.referrerPolicy='no-referrer';img.src=b.logoURL||b.logoUrls[0];img.onerror=()=>{if(b.logoUrls[1]&&img.src!==b.logoUrls[1])img.src=b.logoUrls[1];else img.hidden=true};let name=document.createElement('span');name.textContent=b.short;label.append(img,name);labelLayer.appendChild(label);labelEls.push({label,b})}
  let selectedOutline=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.5,.085,-.5),new THREE.Vector3(.5,.085,-.5),new THREE.Vector3(.5,.085,.5),new THREE.Vector3(-.5,.085,.5)]),new THREE.LineBasicMaterial({color:'#02b4a7',depthTest:false}));selectedOutline.visible=false;selectedOutline.renderOrder=5;scene.add(selectedOutline);
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),target=new THREE.Vector3(),projection=new THREE.Vector3();
  function updateCamera(){let b=booths.find(x=>x.id===state.focus),eyeB=booths.find(x=>x.id===state.selected);let aspect=sizeW/sizeH;let aspectFactor=aspect<1.15?1.15/aspect:1;
    camera.fov=state.eye?66:43;camera.updateProjectionMatrix();
    if(state.eye){let v=eyeB||b;if(v){let f=v.front;camera.position.set(v.x+v.w*.50+Math.sin(state.angle+.5)*1.20,1.73,v.z+(f===1?v.d:0)+f*2.4/Math.max(.75,state.zoom));target.set(v.x+v.w*.5,1.48,v.z+v.d*.45)}else{camera.position.set(15+Math.sin(state.angle+.5)*2,1.73,21.0);target.set(15,1.62,6.5)}}
    else{target.set(b?b.x+b.w/2:15,b?1.25:.60,b?b.z+b.d/2:11);let ds=(b?16.2:46.5*aspectFactor)/Math.max(.65,state.zoom);let el=Math.max(.30,Math.min(1.36,state.elev));camera.position.set(target.x+Math.sin(state.angle)*Math.cos(el)*ds,target.y+Math.sin(el)*ds,target.z+Math.cos(state.angle)*Math.cos(el)*ds);}
    camera.lookAt(target);camera.updateMatrixWorld();ceiling.visible=state.eye;let changed=false;for(let w of wallGroups){let coord=w.axis==='x'?camera.position.x:camera.position.z,limit=w.axis==='x'?30:22,next=w.front?coord<limit-1:coord>1;if(w.group.visible!==next){w.group.visible=next;changed=true}}if(changed)renderer.shadowMap.needsUpdate=true;
    let sel=booths.find(b=>b.id===state.selected);selectedOutline.visible=!!sel;if(sel){selectedOutline.position.set(sel.x+sel.w/2,0,sel.z+sel.d/2);selectedOutline.scale.set(sel.w,1,sel.d)}
  }
  function paint(){if(destroyed)return;paintQueued=false;updateCamera();renderer.render(scene,camera);
    for(let {label,b} of labelEls){if(state.eye){label.hidden=true;continue}projection.set(b.x+b.w/2,3.65,b.z+(b.front===1?b.d*.68:b.d*.32)).project(camera);
      let visible=projection.z>-1&&projection.z<1&&Math.abs(projection.x)<1.08&&Math.abs(projection.y)<1.07;label.hidden=!visible;
      if(visible){label.style.left=((projection.x+1)*sizeW/2)+'px';label.style.top=((1-projection.y)*sizeH/2)+'px';label.classList.toggle('real3d-selected',state.selected===b.id)}}}
  function requestPaint(){if(paintQueued||destroyed)return;paintQueued=true;requestAnimationFrame(paint)}
  function resize(w,h){if(w<=1||h<=1)return;sizeW=w;sizeH=h;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();requestPaint()}
  function setView(next){state={...state,...next};requestPaint()}
  function pick(x,y){for(let {label,b} of labelEls){if(label.hidden)continue;let dx=parseFloat(label.style.left)||0,dy=parseFloat(label.style.top)||0;if(Math.abs(x-dx)<label.offsetWidth/2&&Math.abs(y-dy)<label.offsetHeight/2)return b.id}
    pointer.set(x/sizeW*2-1,-y/sizeH*2+1);raycaster.setFromCamera(pointer,camera);let nearest=raycaster.intersectObjects(pickers,false);return nearest[0]?.object.userData.booth||null}
  renderer.shadowMap.needsUpdate=true;resize(host.clientWidth,host.clientHeight);onAsset?.();
  return {resize,setView,pick,dispose(){destroyed=true;renderer.dispose();host.replaceChildren()},get element(){return renderer.domElement}};
}
