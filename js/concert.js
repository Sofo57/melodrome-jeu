// Scène de concert en 3D pour la Tournée (maquette). three.js 0.170
import * as T from './three.module.min.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),C=h=>new T.Color(h);
let sd=11;const R=()=>{sd=sd*16807%2147483647;return sd/2147483647},rr=(a,b)=>a+(b-a)*R();
const mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

/* fusion de géométries simples */
function merge(gs){let n=0,m=0;gs=gs.map(g=>g.index?g:g);for(const g of gs){n+=g.attributes.position.count;m+=g.index?g.index.count:g.attributes.position.count}
 const P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n),I=new Uint32Array(m);let o=0,q=0;
 for(const g of gs){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);K.fill(g.userData.k||0,o,o+g.attributes.position.count);if(g.index)for(let i=0;i<g.index.count;i++)I[q++]=g.index.array[i]+o;else for(let i=0;i<g.attributes.position.count;i++)I[q++]=i+o;o+=g.attributes.position.count}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('kind',new T.BufferAttribute(K,1));g.setIndex(new T.BufferAttribute(I,1));return g}
const at=(g,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{g.applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(sx,sy,sz)));return g};
const K=(g,k)=>{g.userData.k=k;return g};

/* ===== salles ===== s : p petite, m arène ou plein air, g stade ; a, b, c : couleurs des lumières */
const S_={p:{cam:[3.15,14.2],screen:[7,7.4,6.2],sw:15,ty:11.4,nb:7,tw:11.5,cw:11,gain:1.15},c:{cam:[2.9,12.6],screen:[6.2,6,5.2],sw:13,ty:9.2,nb:7,tw:10.5,cw:11,gain:1.25},t:{cam:[3.6,17],screen:[7.6,7.6,6.3],sw:15,ty:11.4,nb:7,tw:11.5,cw:11,gain:1.2},m:{cam:[4.4,20.5],screen:[9,8.8,7],sw:19,ty:13,nb:8,tw:15,cw:16,gain:1.35},o:{cam:[3.7,17.5],screen:[7.4,7,5.9],sw:16,ty:11,nb:7,tw:12.5,cw:14,gain:1.25},g:{cam:[6.2,29],screen:[12,11.6,9],sw:26,ty:16,nb:9,tw:22,cw:24,gain:1.7}};
const RM=(s,d,a,b,c,x)=>({...S_[s],s,d,a,b,c,...x});
export const ROOMS={
 cigale:RM('p','theatre','#ff2f4f','#ffb347','#ff6a3d'),
 elysee:RM('p','halle','#ff4f9a','#ffc27a','#fff0d8'),
 paradiso:RM('p','eglise','#ff8a2f','#5a6bff','#ffd27a',{screen:[6.2,6.2,5.5]}),
 brixton:RM('t','theatre','#6a5cff','#ff9a4d','#ffe0b0',{th:{arc:'semi',wall:'#6b4a38',red:'#2a1650',gold:'#c08a4a',back:'#070a24',val:0,stars:1,roofs:1}}),
 olympia:RM('p','theatre','#ff1f2f','#3d5bff','#ffffff',{th:{arc:'sq',wall:'#0c0a18',red:'#a00d18',gold:'#3a2030',back:'#0c1030',val:0,neon:'OLYMPIA'}}),
 zenith:RM('m','arene','#ff2a3a','#ffb08a','#ffffff',{ar:{roof:'tubes',tube:'#c01824'}}),
 apollo:RM('p','theatre','#ffa51f','#ff3550','#ffe6b0',{screen:[6.6,7,6],th:{arc:'sq',hw:4.15,top:10.9,wall:'#7a3018',gold:'#e0a848',back:'#2a0a14',drape:0,val:0,neon:'APOLLO',cols:1}}),
 barclays:RM('m','arene','#3da0ff','#ff8a3d','#ffffff',{ar:{roof:'bronze'}}),
 staples:RM('m','arene','#7a3dff','#ffc52e','#ffffff',{ar:{roof:'grille',rib:2}}),
 o2:RM('m','arene','#3d6bff','#ffd23d','#ffffff',{ar:{roof:'dome',mats:1}}),
 msg:RM('m','arene','#ff7a2e','#3dbbff','#ffffff',{ar:{roof:'rayons'}}),
 bercy:RM('m','arene','#1fd0ff','#5dff8a','#ffffff',{ar:{roof:'tubes',tube:'#2a5aa8'}}),
 radiocity:RM('t','arches','#ff8a1f','#b455ff','#ffd27a'),
 palladium:RM('t','vagues','#ff5f9e','#2fd8cc','#ffe0c0'),
 carnegie:RM('t','theatre','#ffb45a','#9b7bff','#fff2d8',{th:{arc:'round',wall:'#a8967a',red:'#8a6a50',gold:'#e0b050',drape:0,val:0,lustre:1,back:'#2a2018'}}),
 albert:RM('t','albert','#ff3d5e','#6f7bff','#ffe0c0'),
 bowl:RM('o','coque','#c77dff','#ffb36a','#ffffff'),
 fillmore:RM('p','fillmore','#b14dff','#ff7a2e','#ffd27a'),
 hammersmith:RM('t','theatre','#ff3d6a','#ffb061','#ffffff',{th:{arc:'step',wall:'#3a1420',red:'#7a0d2c',gold:'#d8a060',val:0,deco:1}}),
 redrocks:RM('o','rochers','#ff6a3d','#5aa0ff','#ffe0c0'),
 budokan:RM('m','arene','#ff2f3a','#ffe2b0','#ffffff',{ar:{roof:'budokan'}}),
 glasto:RM('o','pyramide','#ff5f7a','#ffc04d','#8affc0'),
 wembley:RM('g','stade','#3d7bff','#ff3d4d','#ffffff',{sd:'arche'}),
 fabric:RM('c','briques','#1fe08a','#7a4dff','#ffffff'),
 ministry:RM('c','boite','#9a4dff','#ff3dbb','#ffffff'),
 pacha:RM('c','pacha','#ff2f5f','#ffa0d0','#ffffff'),
 amnesia:RM('c','serre','#2ee6ff','#a04dff','#ffffff'),
 ushuaia:RM('o','plage','#ff5a3d','#ff3dbb','#ffd27a'),
 tomorrowland:RM('o','fete','#ffb02e','#b04dff','#3de0ff',{screen:[6.4,6.4,5.6]}),
 operahouse:RM('t','opera','#ffb05c','#4db8ff','#fff2d8'),
 verona:RM('o','verone','#ff9a4d','#ff4d8a','#ffe6b0'),
 tokyodome:RM('g','stade','#ff6ac8','#5ad0ff','#ffffff',{sd:'toile'}),
 sphere:RM('m','sphere','#ff4dd0','#3d9bff','#ffffff',{screen:[7.4,7.4,6.6]}),
 maracana:RM('g','stade','#18d66b','#ffd92e','#ffffff',{sd:'rio'}),
 sdf:RM('g','stade','#2f7bff','#ff2f5f','#ffffff')};

export function create(canvas,key,o={}){
 const room=ROOMS[key],A=C(room.a),B=C(room.b),W3=C(room.c),low=o.low;
 const r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:!!o.keep});r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;r.autoClear=true;
 const sc=new T.Scene;sc.background=C('#000');const cam=new T.PerspectiveCamera(62,1,.1,400);
 const U={t:{value:0},beat:{value:0},a:{value:A.clone()},b:{value:B.clone()},amb:{value:C('#000')},wash:{value:0},hands:{value:0},jump:{value:0},phones:{value:0},fill:{value:.4},led:{value:C('#fff')},house:{value:0}};
 const st={amb:.5,beam:.6,spread:.35,sweep:.4,wash:.3,hands:.05,jump:.1,phones:0,fill:.45,led:1,house:0,warm:0,flash:0,dark:0,clear:0},tg={...st};const api={};

 /* matière de la salle : éclairage de concert simplifié (scène + lavis + lustres) */
 const mat=(col,ro={})=>new T.ShaderMaterial({uniforms:{...U,col:{value:C(col)},em:{value:C(ro.em||'#000')},gl:{value:ro.gloss||0},map:{value:ro.map||null},rep:{value:new T.Vector2(...(ro.uvs||[1,1]))},hm:{value:ro.map?1:0},fold:{value:ro.fold||0},rib:{value:ro.rib||0}},side:ro.side||T.FrontSide,
  vertexShader:`varying vec3 p,n;varying vec2 u;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 col,em,a,b,led;uniform float wash,house,t,gl,hm,fold,beat,rib;uniform vec2 rep;uniform sampler2D map;varying vec3 p,n;varying vec2 u;${NOISE}
  void main(){vec3 N=normalize(n),E=normalize(cameraPosition-p);if(!gl_FrontFacing)N=-N;vec3 c=col;float fo=1.;if(hm>.5)c*=pow(texture2D(map,u*rep).rgb,vec3(1.6))*1.5;if(fold>.5){float q=p.x*fold+sin(p.y*.35)*.25;fo=.38+.62*pow(.5+.5*sin(q*6.283),1.3);N=normalize(N+vec3(cos(q*6.283)*.7,0,0));}
   if(rib>.5){vec2 q=p.xy-vec2(0.,6.1);float an=q.y>0.?atan(q.y,q.x)*7.:p.y*1.1;float g=abs(fract(an*3.)-.5);fo*=mix(.45,1.,smoothstep(.06,.2,g));float rd=q.y>0.?length(q):abs(q.x);fo*=mix(.55,1.,smoothstep(.03,.1,abs(fract(rd*1.4)-.5)));}
   vec3 L1=vec3(-5.,10.,2.)-p,L2=vec3(5.,10.,2.)-p,L3=vec3(0.,5.5,-5.)-p;
   float d1=max(dot(N,normalize(L1)),0.)*60./(18.+dot(L1,L1)),d2=max(dot(N,normalize(L2)),0.)*60./(18.+dot(L2,L2)),d3=max(dot(N,normalize(L3)),0.)*46./(14.+dot(L3,L3));
   vec3 s=(a*d1+b*d2)*wash*1.5+led*d3*.55;vec3 H=normalize(normalize(L3)+E);s+=led*gl*pow(max(dot(N,H),0.),38.)*1.6;H=normalize(normalize(L1)+E);s+=a*wash*gl*pow(max(dot(N,H),0.),30.)*1.3;H=normalize(normalize(L2)+E);s+=b*wash*gl*pow(max(dot(N,H),0.),30.)*1.3;
   s+=vec3(1.,.72,.42)*house*(.35+.5*max(N.y*.3+.5,0.));
   vec3 o=c*fo*(s+.012)+em*(.35+.65*house+.35*wash);gl_FragColor=vec4(o,1.);}`});
 const add=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const e=new T.Mesh(g,m);e.position.set(x,y,z);e.rotation.set(rx,ry,rz);sc.add(e);return e};
 const box=(w,h,d)=>new T.BoxGeometry(w,h,d);

 /* écran géant */
 const LW=720,LH=Math.round(720*room.screen[1]/room.screen[0]),lc=document.createElement('canvas');lc.width=LW;lc.height=LH;const lx=lc.getContext('2d'),lt=new T.CanvasTexture(lc);lt.colorSpace=T.SRGBColorSpace;lt.generateMipmaps=true;lt.minFilter=T.LinearMipmapLinearFilter;lt.anisotropy=4;
 const [sw,sh,sy]=room.screen,szz=-6.6;
 const ledM=new T.ShaderMaterial({uniforms:{map:{value:lt},t:U.t,k:{value:1},gli:{value:0},res:{value:new T.Vector2(168,168*sh/sw)},fx:{value:1}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D map;uniform float t,k,gli,fx;uniform vec2 res;varying vec2 u;float h(float x){return fract(sin(x*91.7)*4375.5);}
  void main(){vec2 v=u;float r=floor(v.y*26.);if(gli>0.)v.x+=(h(r+floor(t*14.))-.5)*gli*.3*step(.55,h(r*3.+floor(t*9.)));vec3 c=texture2D(map,v).rgb;if(gli>0.){c.r=texture2D(map,v+vec2(.02*gli,0.)).r;c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),gli*.8);}
   vec2 g=fract(u*res)-.5;float dot_=smoothstep(.62,.2,length(g));float w=fwidth(u.x*res.x);dot_=mix(dot_,.62,smoothstep(.35,.8,w));vec2 pn=fract(u*vec2(4.,4.));float seam=smoothstep(0.,.006,min(min(pn.x,1.-pn.x),min(pn.y,1.-pn.y)));
   c=pow(c,vec3(2.1))*(.42+1.05*dot_)*mix(.74,1.,seam);gl_FragColor=vec4(c*k*fx*.56,1.);}`});
 add(new T.PlaneGeometry(sw,sh),ledM,0,sy,szz);
 add(box(sw+.3,sh+.3,.3),mat('#0b0b0d'),0,sy,szz-.2);

 /* plateau */
 const SWd=room.sw;
 add(box(SWd,1.3,8),mat('#15151a'),0,.65,-4);
 const floorM=new T.ShaderMaterial({uniforms:{...U,map:{value:lt},k:ledM.uniforms.k},transparent:false,vertexShader:`varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform sampler2D map;uniform vec3 a,b,led;uniform float k,wash;varying vec3 p;${NOISE}void main(){vec3 E=normalize(cameraPosition-p);float d=p.z-(${szz.toFixed(2)});float ry=p.y+d*E.y/max(E.z,.05)*-1.;/* reflet */vec3 Rv=reflect(-E,vec3(0.,1.,0.));float tt=(${szz.toFixed(2)}-p.z)/Rv.z;vec3 q=p+Rv*tt;vec2 uv=vec2(q.x/${sw.toFixed(2)}+.5,(q.y-${(sy-sh/2).toFixed(2)})/${sh.toFixed(2)});float n=n3(p*vec3(2.,1.,2.))*.5+n3(p*9.)*.2;vec3 c=vec3(0.);for(int i=-2;i<=2;i++)c+=texture2D(map,uv+vec2(float(i)*.012*(1.+n*3.),n*.05),4.).rgb;c/=5.;float in_=smoothstep(-.02,.06,uv.x)*smoothstep(1.02,.94,uv.x)*smoothstep(-.02,.05,uv.y)*smoothstep(1.,.5,uv.y);c=c*c*in_*k*.55*(.6+.6*n);c+=(a*.10+b*.06)*wash*(.5+n)+led*.02;gl_FragColor=vec4(c,1.);}`});
 add(new T.PlaneGeometry(SWd,8),floorM,0,1.305,-4,-Math.PI/2);
 const blk=mat('#16161b',{gloss:.5}),met=mat('#2b2b33',{gloss:1});
 // retours, batterie, amplis, pied de micro
 for(const x of[-2.9,-1,1,2.9])add(box(.8,.42,.5),blk,x,1.52,-.55,-.5);
 const kit=new T.Group;kit.position.set(0,1.62,-4.6);sc.add(kit);add(box(3.2,.35,2.4),blk,0,1.45,-4.7);
 const ka=(g,m,x,y,z,rx=0,rz=0)=>{const e=new T.Mesh(g,m);e.position.set(x,y,z);e.rotation.set(rx,0,rz);kit.add(e)};
 const cy=(a,b,h,s=28)=>new T.CylinderGeometry(a,b,h,s),dr=mat('#5a1420',{gloss:1}),sk=mat('#d8d4cc',{gloss:.3}),br=mat('#c8963c',{gloss:2});
 ka(cy(.42,.42,.5),dr,0,.45,0,Math.PI/2);ka(cy(.4,.4,.02),sk,0,.45,.27,Math.PI/2);for(const[x,y,z,q]of[[-.34,.98,.1,.2],[.34,.98,.1,.2],[-.85,.62,-.1,.25],[.85,.6,-.1,.3]])ka(cy(q*.9,q*.9,.28),dr,x,y,z,.35);
 for(const[x,y,z]of[[-1.05,1.42,0],[1.05,1.45,0],[-1.35,1.05,-.2],[.15,1.6,-.3]]){ka(cy(.33,.33,.015,36),br,x,y,z,.22,x*.1);ka(cy(.014,.014,1.5,6),met,x,y-.75,z)}
 for(const s of[-1,1])for(let i=0;i<2;i++){add(box(1,.95,.55),blk,s*(3.1+i*1.15),1.8,-4.9);add(box(1,.34,.5),met,s*(3.1+i*1.15),2.46,-4.9)}
 const ms=new T.Group;ms.position.set(0,1.3,-1.5);sc.add(ms);const mm=(g,m,x,y,z,rz=0,rx=0)=>{const e=new T.Mesh(g,m);e.position.set(x,y,z);e.rotation.set(rx,0,rz);ms.add(e)};
 mm(cy(.2,.22,.03),met,0,.02,0);mm(cy(.014,.014,1.5,8),met,0,.77,0);mm(new T.CapsuleGeometry(.032,.13,4,10),met,0,1.58,.03,0,1.1);

 /* pont de lumières + faisceaux */
 const trY=room.ty,nB=room.nb,beams=[];
 const truss=(y,z,w)=>{for(const[a,b]of[[0,0],[.4,0],[0,.4],[.4,.4]])add(box(w,.05,.05),met,0,y+a,z+b);for(let x=-w/2;x<w/2;x+=.5){add(box(.03,.56,.03),met,x+.25,y+.2,z,0,0,x%1?.8:-.8);}};
 const tw=room.tw;truss(trY,-.6,tw);truss(trY+.5,-5.2,tw);
 const BL=26,coneG=new T.CylinderGeometry(.11,1.25,BL,28,1,true);coneG.translate(0,-BL/2,0);
 const beamM=c=>new T.ShaderMaterial({uniforms:{c:{value:c},k:{value:0},t:U.t,l:{value:BL}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:`varying float y;varying vec3 n,e,p;uniform float l;void main(){y=-position.y/l;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=normalize(mat3(modelMatrix)*normal);e=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 c;uniform float k,t;varying float y;varying vec3 n,e,p;${NOISE}void main(){float f=pow(abs(dot(normalize(n),normalize(e))),2.2);float d=exp(-y*2.9)*(1.-smoothstep(.4,.92,y));float s=.5+.75*n3(p*vec3(.7,.55,.7)+vec3(t*.25,-t*.1,0.));gl_FragColor=vec4(c*k*f*d*s*.5+vec3(1.)*k*f*pow(1.-y,26.)*.5,1.);}`});
 const headG=merge([at(new T.CylinderGeometry(.17,.13,.42,14),0,-.1,0),at(box(.42,.14,.3),0,.25,0)]),gt=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.12,'#ffffffcc');g.addColorStop(.35,'#ffffff33');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
 const mkBeam=(x,y,z,row,i,n)=>{const g=new T.Group;g.position.set(x,y,z);const m=beamM((i%2?B:A).clone()),me=new T.Mesh(coneG,m);me.renderOrder=row===0?4:2;g.add(me,new T.Mesh(headG,blk));const s=new T.Sprite(new T.SpriteMaterial({map:gt,blending:T.AdditiveBlending,transparent:true,depthWrite:false,color:'#fff'}));s.position.y=-.34;s.renderOrder=4;g.add(s);sc.add(g);beams.push({g,m,s,row,i,u:n>1?i/(n-1)*2-1:0,x})};
 for(let i=0;i<nB;i++)mkBeam((i/(nB-1)-.5)*(tw-1.4),trY-.35,-.5,0,i,nB);
 for(let i=0;i<nB-1;i++)mkBeam((i/(nB-2)-.5)*(tw-2.6),trY+.15,-5.1,1,i,nB-1);
 for(let i=0;i<6;i++){const x=(i<3?-1:1)*(sw/2+.45+(i%3)*.85);mkBeam(x,1.45,-5.8,2,i,6)}
 // barre de LED au bord de scène
 const edge=new T.Mesh(box(SWd,.09,.06),new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform vec3 a,b;uniform float t,wash;varying vec3 p;void main(){float s=.5+.5*sin(p.x*1.4-t*3.);gl_FragColor=vec4(mix(a,b,s)*(.5+2.2*wash),1.);}`}));edge.position.set(0,1.28,.03);sc.add(edge);

 /* brume : plans additifs */
 const hazeM=new T.ShaderMaterial({uniforms:{...U},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`varying vec3 p;varying vec2 u;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 a,b,led;uniform float t,wash;varying vec3 p;varying vec2 u;${NOISE}void main(){vec3 q=p*vec3(.16,.22,.16)+vec3(t*.06,-t*.02,t*.03);float n=n3(q)*.6+n3(q*2.3)*.3+n3(q*5.)*.1;n=smoothstep(.25,.85,n);float v=smoothstep(0.,.25,u.y)*smoothstep(1.,.35,u.y)*smoothstep(0.,.2,u.x)*smoothstep(1.,.8,u.x);vec3 c=mix(a,b,smoothstep(-6.,6.,p.x+sin(t*.2)*3.))*wash*.16+led*.05;gl_FragColor=vec4(c*n*v,1.);}`});
 for(const[z,w,h]of[[-5.6,26,16],[-1,26,14],[2.5,24,10],[6,22,8]])add(new T.PlaneGeometry(w,h),hazeM,0,h/2-.3,z).renderOrder=z>1?7:3;

 /* ===== architecture ===== */
 const bulbs=[];const bulb=(x,y,z,s=.5)=>bulbs.push(x,y,z,s);
 /* surface à motif libre : le corps écrit la couleur dans o */
 const pat=(body,q={})=>new T.ShaderMaterial({uniforms:{...U,...(q.u||{})},side:q.side??T.DoubleSide,transparent:!!q.tr,depthWrite:!q.tr,blending:q.tr===1?T.AdditiveBlending:T.NormalBlending,
  vertexShader:`varying vec3 p,n;varying vec2 u;uniform float t;void main(){u=uv;vec3 v=position;${q.v||''}vec4 w=modelMatrix*vec4(v,1.);p=w.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 a,b,led;uniform float t,wash,house,beat,hands,phones,fill;${q.d||''}varying vec3 p,n;varying vec2 u;${NOISE}float hs(vec2 x){return fract(sin(dot(x,vec2(127.1,311.7)))*43758.5453);}void main(){vec3 o=vec3(0.);float al=1.;${body}gl_FragColor=vec4(o,al);}`});
 const neo=(c,k=1,w=1,bt=0)=>pat(`o=c*(${k.toFixed(2)}+${w.toFixed(2)}*wash+${bt.toFixed(2)}*beat*wash);`,{d:'uniform vec3 c;',u:{c:typeof c==='string'?{value:C(c)}:c}});
 const tex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;q.anisotropy=4;if(rep)q.wrapS=q.wrapT=T.RepeatWrapping;return q};
 const tube=(pts,q,m,z=0,n=0,lin=0)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(p.x??p[0],p.y??p[1],p.z??p[2]??0)),false,'catmullrom',lin?.001:.5),n||pts.length*(lin?6:4),q,7),m,0,0,z);
 const bar=(p,q,w)=>{const A_=V(...p),B_=V(...q),d=B_.clone().sub(A_),g=new T.CylinderGeometry(w,w,d.length(),6,1,true);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));const m=A_.add(B_).multiplyScalar(.5);g.translate(m.x,m.y,m.z);return g};
 const arcP=(r1,r2,cy,n=40,a0=0,a1=Math.PI)=>Array.from({length:n+1},(_,i)=>{const q=a0+(a1-a0)*i/n;return[Math.cos(q)*r1,cy+Math.sin(q)*r2]});
 /* poutre en treillis le long d'une courbe */
 const latt=(pA,pB,z,w,d=.3)=>{const g=[];for(let i=0;i<pA.length-1;i++){const A1=[...pA[i],z],A2=[...pA[i+1],z],B1=[...pB[i],z],B2=[...pB[i+1],z];g.push(bar(A1,A2,w),bar(B1,B2,w),bar(A1,i%2?B1:B2,w*.55),bar(i%2?A1:B2,i%2?B2:A2,w*.55));if(d)g.push(bar([pA[i][0],pA[i][1],z-d],[pA[i+1][0],pA[i+1][1],z-d],w*.8))}return merge(g)};
 const sky=(hz,zn,o2={})=>add(new T.PlaneGeometry(330,190),pat(`float y=(p.y-4.)/80.;float q=pow(clamp(y,0.,1.),${(o2.p||.55).toFixed(2)});o=mix(hz,zn,q);${o2.cl?'float cn=n3(vec3(p.x*.045,p.y*.16,t*.03))*.6+n3(vec3(p.x*.12,p.y*.4,1.))*.4;o=mix(o,hz*1.5,smoothstep(.5,.8,cn)*(1.-q)*.8);':''}vec2 g=p.xy*.9,i=floor(g);float s=hs(i);vec2 f=fract(g)-.5-(vec2(hs(i+3.),hs(i+7.))-.5)*.6;o+=${(o2.st??1).toFixed(2)}*vec3(.8,.88,1.)*step(.9,s)*smoothstep(.16,.0,length(f))*(.5+.5*sin(t*1.4+s*90.))*smoothstep(.02,.3,y)*1.3;`,{d:'uniform vec3 hz,zn;',u:{hz:{value:C(hz)},zn:{value:C(zn)}}}),0,60,-95);
 const hill=(f,z,col,w=90)=>{const s=new T.Shape;s.moveTo(-w,-5);for(let x=-w;x<=w;x+=w/60)s.lineTo(x,f(x));s.lineTo(w,-5);return add(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:C(col)}),0,0,z)};
 const wobble=(x,s)=>Math.sin(x*.11*s+1.3)*.5+Math.sin(x*.27*s+.4)*.3+Math.sin(x*.71*s+2.)*.12;
 /* enseigne au néon */
 const neon=(txt,w,y,z,col)=>{const m=tex(1024,256,(x,W,H)=>{x.fillStyle='#000';x.fillRect(0,0,W,H);let q=230;x.font=`800 ${q}px 'Mel Cond','Bricolage Grotesque',sans-serif`;x.textAlign='center';x.textBaseline='middle';const mw=x.measureText(txt).width;if(mw>W-70){q*=(W-70)/mw;x.font=`800 ${q}px 'Mel Cond','Bricolage Grotesque',sans-serif`}x.lineJoin='round';x.strokeStyle='#fff';x.lineWidth=9;x.strokeText(txt,W/2,H/2+8);x.globalAlpha=.32;x.fillStyle='#fff';x.fillText(txt,W/2,H/2+8)});
  add(new T.PlaneGeometry(w,w/4),pat('float k=texture2D(map,u).r;o=c*k*(.9+.8*wash+.5*house)+vec3(k*k*k)*.35;',{d:'uniform vec3 c;uniform sampler2D map;',u:{c:{value:C(col)},map:{value:m}},tr:1}),0,y,z).renderOrder=3};
 const lustre=(x,y,z,s)=>{const g=[];for(let k=0;k<3;k++){const q=s*(1-k*.3),yy=y-k*s*.42,n=Math.round(20*q/s);for(let i=0;i<n;i++){const a=i/n*6.283;bulb(x+Math.cos(a)*q,yy,z+Math.sin(a)*q,.2);g.push(at(new T.OctahedronGeometry(.05*s),x+Math.cos(a)*q,yy-.16*s,z+Math.sin(a)*q,0,a,0,1,2.2,1))}const R_=new T.TorusGeometry(q,.025*s,6,40);g.push(at(R_,x,yy,z,Math.PI/2))}g.push(bar([x,y,z],[x,y+6,z],.02));add(merge(g.map(h=>h)),mat('#d8b070',{gloss:2,em:'#1a0f06'}))};
 /* tuyaux d'orgue */
 const organ=(y0,z,w,n,hf,col)=>{const g=[];for(let i=0;i<n;i++){const q=i/(n-1)*2-1,h=hf(q),rd=w/n*.44;g.push(at(new T.CylinderGeometry(rd,rd,h,12),q*w/2,y0+h/2,z),at(new T.ConeGeometry(rd,rd*2.2,12),q*w/2,y0-rd*1.1,z,Math.PI))}add(merge(g),mat(col,{gloss:2.2,em:'#0a0705'}))};
 /* rideaux */
 const drapes=(m,x=4.45,w=2.1,h=11.5,y=6.6,z=-.1)=>{for(const s of[-1,1]){const g=new T.PlaneGeometry(w,h,48,20),pp=g.attributes.position;for(let i=0;i<pp.count;i++){const q=pp.getX(i),yy=pp.getY(i);pp.setZ(i,Math.sin(q*9)*.14);pp.setX(i,q-s*(yy<0?Math.pow(-yy/5.75,2)*-.35:0))}g.computeVertexNormals();add(g,m,s*x,y,z)}};
 const balcony=(vel,gd,sil,n=2,x0=6.1,y0=4.7)=>{for(const s of[-1,1])for(let k=0;k<n;k++){const y=y0+k*3.5,pt=[];for(let i=0;i<=40;i++){const q=i/40;pt.push([s*(x0+Math.sin(q*1.5)*1.5+k*.25),1.6+q*17])}
   const strip=(y0,y1,off,m)=>{const g=new T.PlaneGeometry(1,1,40,1),pp=g.attributes.position;for(let j=0;j<=1;j++)for(let i=0;i<=40;i++){pp.setXYZ(j*41+i,pt[i][0]-s*off,j?y0:y1,pt[i][1])}g.computeVertexNormals();m.side=T.DoubleSide;add(g,m)};
   strip(y-.5,y+.42,0,vel);strip(y+.42,y+.5,.05,gd);strip(y-.56,y-.48,.05,gd);strip(y-.14,y-.1,.03,gd);
   {const g=new T.PlaneGeometry(1,1,40,1),pp=g.attributes.position;for(let j=0;j<=1;j++)for(let i=0;i<=40;i++)pp.setXYZ(j*41+i,pt[i][0]+s*(j?5:0),y-.52+(j?.3:0),pt[i][1]);g.computeVertexNormals();add(g,mat('#12050a',{side:T.DoubleSide}))}
   const ppl=[];for(let i=1;i<40;i+=2){bulb(pt[i][0]-s*.12,y-.72,pt[i][1],.26);for(let r2=0;r2<2;r2++){if(R()<.15)continue;const X=pt[i][0]+s*(.3+r2*.75),Z=pt[i][1]+rr(-.2,.2),yy=y+.72+r2*.28+rr(-.06,.06);ppl.push(at(new T.SphereGeometry(.13,10,8),X,yy,Z,0,0,0,1,1.2,1),at(new T.CapsuleGeometry(.2,.35,4,10),X,yy-.45,Z))}}add(merge(ppl),sil)}};
 /* gerbes : flammes ou CO2, pilotées par la ferveur du public */
 const jets=(xs,y,z,h,c1,c2)=>{for(const x of xs)add(new T.PlaneGeometry(h*.42,h),pat(`float k=smoothstep(.45,.9,hands);vec2 q=vec2((u.x-.5)*2.,u.y);float nn=n3(vec3(q.x*2.2+${x.toFixed(1)},q.y*3.2-t*5.,t*.8))*.65+n3(vec3(q.x*6.,q.y*8.-t*9.,2.))*.35;float w=mix(.1,.62,pow(q.y,.7));float f=smoothstep(w,0.,abs(q.x+(nn-.5)*.5*q.y))*smoothstep(1.,.15,q.y+(1.-nn)*.55)*smoothstep(0.,.04,q.y);o=mix(c2,c1,smoothstep(.15,.9,f))*f*k*(1.1+.5*beat);`,{d:'uniform vec3 c1,c2;',u:{c1:{value:C(c1)},c2:{value:C(c2)}},tr:1}),x,y+h/2,z).renderOrder=4};
 /* éventail de lasers */
 const lasers=(ox,oy,oz,n,spr,down,c)=>{const g=new T.BufferGeometry,P=new Float32Array(n*6*3),K_=new Float32Array(n*6*2);for(let i=0;i<n;i++)for(let j=0;j<6;j++){const e=[0,1,2,2,1,3][j];K_.set([i/(n-1)*2-1,e],(i*6+j)*2);P.set([0,0,0],(i*6+j)*3)}g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('q',new T.BufferAttribute(K_,2));
  const m=new T.ShaderMaterial({uniforms:{...U,c},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:`attribute vec2 q;uniform float t,wash;varying float l,s;void main(){float e=q.y;float fr=step(1.5,e);float sd=mod(e,2.)*2.-1.;float an=q.x*${spr.toFixed(2)}*(.55+.45*sin(t*.8+${ox.toFixed(1)}))+sin(t*.55+${ox.toFixed(1)})*.25;vec3 O=vec3(${ox.toFixed(2)},${oy.toFixed(2)},${oz.toFixed(2)});vec3 D=normalize(vec3(sin(an),${down.toFixed(2)}+.16*sin(t*1.1),cos(an)*.9));vec3 w=O+D*fr*34.;vec3 S=normalize(cross(D,normalize(cameraPosition-w)));w+=S*sd*(.018+.03*fr);l=fr;s=sd;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:`uniform vec3 c;uniform float wash,t;varying float l,s;void main(){gl_FragColor=vec4(c*pow(1.-abs(s),.8)*(1.-l)*2.2*smoothstep(.25,.7,wash),1.);}`});const e=new T.Mesh(g,m);e.frustumCulled=false;e.renderOrder=6;sc.add(e)};
 /* gradins remplis de points lumineux */
 let dots=null;
 const seats=(a,b,y0,y1,m,cz=0,t0=.5,t1=1)=>{const g=new T.CylinderGeometry(b,a,y1-y0,96,1,true,Math.PI*t0,Math.PI*t1);add(g,m,0,(y0+y1)/2,cz)};
 const ribbon=(rad,y,h,cz=0,t0=.5,t1=1)=>add(new T.CylinderGeometry(rad,rad,h,128,1,true,Math.PI*t0,Math.PI*t1),pat(`float q=u.x*64.;float s=.5+.5*sin(q*.8-t*2.4);float e=smoothstep(0.,.12,u.y)*smoothstep(1.,.88,u.y);float bl=step(.18,fract(q*2.));o=mix(a,b,s)*e*(.25+1.1*wash)*(.55+.45*bl)*(.7+.5*beat);`),0,y,cz);
 const arches=(n,r0,dr,z0,dz,cy,m1,m2,bl,half=.4)=>{for(let k=0;k<n;k++){const r=r0+k*dr,z=z0+k*dz,sh=new T.Shape;sh.absarc(0,0,r+half,0,Math.PI,false);sh.lineTo(-r-half,-cy);sh.lineTo(-r,-cy);sh.absarc(0,0,r,Math.PI,0,true);sh.lineTo(r,-cy);sh.lineTo(r+half,-cy);
   const g=new T.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2,curveSegments:64});add(g,k%2?m2:m1,0,cy,z);const d=Math.max(.2,dz-.45);
   add(new T.CylinderGeometry(r+half*.75,r+.02,d,72,1,true,Math.PI/2,Math.PI),m1,0,cy,z+.5+d/2,Math.PI/2);
   for(const q of[-1,1]){const g=new T.PlaneGeometry(1,1),w=g.attributes.position;for(let i=0;i<4;i++){const f=w.getX(i)*q>0;w.setXYZ(i,q*(r+(f?half*.75:.02)),w.getY(i)>0?cy:-cy,z+.5+d/2+(f?d/2:-d/2))}g.computeVertexNormals();add(g,m1)}
   if(bl)for(let i=0;i<=46;i++){const a=i/46*Math.PI;bulb(Math.cos(a)*(r+.1),cy+Math.sin(a)*(r+.1),z+.62,bl)}}};
 const DECO={
 theatre(){ // à l'italienne : cadre de scène, rideaux, balcons, guirlandes
  const h={arc:'round',wall:'#4a0f18',red:'#7a0d1c',gold:'#b5803a',back:'#120609',drape:1,val:1,...(room.th||{})};
  const red=mat(h.red,{fold:1.15,side:T.DoubleSide}),gold=mat(h.gold,{gloss:1.5}),wall=mat(h.wall);
  add(new T.PlaneGeometry(30,20),h.stars?pat('vec2 g=p.xy*2.2,i=floor(g);float s=hs(i);o=vec3(.006,.009,.045)*(1.+wash);o+=vec3(.9,.93,1.)*step(.8,s)*smoothstep(.11,0.,length(fract(g)-.5))*(.4+.6*sin(t*1.3+s*80.));'):mat(h.back),0,8,-7.6);
  const W=10.4,H=11.6,fr=new T.Shape;fr.moveTo(-15,0);fr.lineTo(15,0);fr.lineTo(15,20);fr.lineTo(-15,20);const ho=new T.Path;let bb=1;
  if(h.arc==='semi'){ho.moveTo(-5.7,0);ho.lineTo(-5.7,6.8);ho.absarc(0,6.8,5.7,Math.PI,0,true);ho.lineTo(5.7,0)}
  else if(h.arc==='sq'){const q=h.hw||5.2,y=h.top||11.7;ho.moveTo(-q,0);ho.lineTo(-q,y-.5);ho.lineTo(-q+.5,y);ho.lineTo(q-.5,y);ho.lineTo(q,y-.5);ho.lineTo(q,0)}
  else if(h.arc==='step'){const q=[[5.6,0],[5.6,8.6],[5,8.6],[5,9.9],[4.2,9.9],[4.2,11],[3.1,11],[3.1,11.9]];ho.moveTo(-5.6,0);for(const[x,y]of q.slice(1))ho.lineTo(-x,y);for(const[x,y]of q.slice().reverse())ho.lineTo(x,y)}
  else{ho.moveTo(-W/2,0);ho.lineTo(-W/2,H-2.2);ho.bezierCurveTo(-W/2,H+.2,-2.6,H+.9,0,H+.9);ho.bezierCurveTo(2.6,H+.9,W/2,H+.2,W/2,H-2.2);ho.lineTo(W/2,0)}
  fr.holes.push(ho);add(new T.ExtrudeGeometry(fr,{depth:.6,bevelEnabled:false,curveSegments:24}),wall,0,0,.4);
  const lin=h.arc==='sq'||h.arc==='step',cv=new T.CatmullRomCurve3(ho.getPoints(24).filter((p,i,l)=>!i||p.distanceTo(l[i-1])>.01).map(p=>V(p.x,p.y,0)),false,'catmullrom',lin?.001:.5);for(const[q,o2]of[[.16,1.02],[.07,.55]])add(new T.TubeGeometry(cv,lin?260:120,q,8),gold,0,0,o2);
  if(h.arc!=='step')cv.getSpacedPoints(64).forEach(p=>{if(p.y>1.5)bulb(p.x*1.03,p.y+.05,1.2,.34)});
  if(h.deco){const nm=neo(U.b,.12,1.1,.5);for(const s of[-1,1])for(let k=0;k<7;k++){const x=5.95+k*.42,y1=14.5-k*.9;add(box(.06,y1,.06),nm,s*x,y1/2,1.06);add(box(.3,y1+.25,.16),mat('#6a2a38',{gloss:.6}),s*(x+.21),y1/2,1)}for(let k=0;k<5;k++){const w=2.9-k*.5;add(box(w*2,.07,.06),nm,0,12.3+k*.55,1.06)}}
  if(h.cols)for(const s of[-1,1]){const g=[],CX=(h.hw||5.2)+.62;for(let i=0;i<10;i++)g.push(at(new T.CylinderGeometry(.06,.06,9.4,6),s*CX+Math.cos(i*.628)*.36,5.2,1.3+Math.sin(i*.628)*.36));g.push(at(new T.CylinderGeometry(.34,.34,9.4,18),s*CX,5.2,1.3),at(box(1.1,.4,1),s*CX,10.1,1.3),at(box(1,.5,.9),s*CX,.6,1.3));add(merge(g),gold)}
  if(h.roofs){const g=[];for(const s of[-1,1]){for(const[x,w,H2]of[[6.5,1.5,10.6],[8.3,1.7,12.4],[10.2,1.9,11.2]]){g.push(at(box(w,H2,1),s*x,H2/2,1.3),at(new T.ConeGeometry(w*.72,1.3,4),s*x,H2+.62,1.3,0,Math.PI/4))}for(const x of[5.95,7.4,9.3])g.push(at(new T.SphereGeometry(.42,10,14),s*x,x+5.3,2,0,0,0,1,4.2,1))}add(merge(g),mat('#7a5240',{gloss:.2}));
   const gg=[];for(let i=-9;i<=9;i++)gg.push(at(new T.CylinderGeometry(.09,.13,.6,8),i*.52,13.35-Math.abs(i)*.02,1.15));gg.push(at(box(10.2,.14,.4),0,13.7,1.15),at(box(10.2,.14,.4),0,13,1.15));add(merge(gg),gold);for(const s of[-1,1])for(const[x,y]of[[6.5,8.6],[8.3,10],[8.3,7.2],[10.2,9]])bulb(s*x,y,1.9,1)}
  if(h.drape)drapes(red);
  if(h.val){const g=new T.PlaneGeometry(10.4,1.9,120,8),pp=g.attributes.position;for(let i=0;i<pp.count;i++){const x=pp.getX(i),y=pp.getY(i);if(y<0)pp.setY(i,y+Math.abs(Math.sin(x*1.2))*-.45+.3);pp.setZ(i,Math.sin(x*8)*.12)}g.computeVertexNormals();add(g,red,0,h.arc==='sq'?11:11.6,.15)}
  if(h.neon)neon(h.neon,h.hw?5.4:6.2,h.hw?10.35:11.15,-4.4,h.hw?'#ff3550':room.a);
  if(h.lustre){lustre(0,13.4,3.6,1.5);lustre(-3.4,12.6,1.8,.7);lustre(3.4,12.6,1.8,.7)}
  balcony(mat(h.arc==='round'&&!h.drape?'#c0aa88':'#3a0a12',{gloss:.2}),mat('#8a5c22',{gloss:.8}),mat('#050203'),h.lustre?3:2);
 },
 halle(){ // Élysée-Montmartre : charpente métallique, verrière, stucs
  add(new T.PlaneGeometry(40,26),pat('vec2 q=p.xy-vec2(0.,6.);float an=atan(q.y,q.x);float k=smoothstep(9.,2.,length(q));o=mix(vec3(.02,.007,.012),a*.03+vec3(.02,.012,.012),k)*(.4+wash);'),0,8,-7.7);
  const ir=mat('#8f8478',{gloss:1.2,em:'#0c0806',side:T.DoubleSide}),st=mat('#c8b49a',{gloss:.3});
  for(let k=0;k<5;k++){const z=-5.2+k*3.3,ra=6.1+k*.25;add(latt(arcP(ra,5.6+k*.12,7,26),arcP(ra+.75,6.35+k*.12,7,26),z,.055,.35),ir);for(const s of[-1,1]){add(new T.CylinderGeometry(.16,.2,7.2,14),st,s*(ra+.35),3.6,z);add(new T.CylinderGeometry(.42,.2,.6,14),st,s*(ra+.35),7.1,z)}for(let i=1;i<26;i++){const q=i/26*Math.PI;bulb(Math.cos(q)*ra,7+Math.sin(q)*(5.6+k*.12)-.12,z+.1,.24)}}
  const gl=pat('float c=step(.06,fract(u.x*9.))*step(.05,fract(u.y*14.));o=(vec3(.05,.07,.13)+b*wash*.05)*c*(.5+.7*hs(floor(vec2(u.x*9.,u.y*14.))));');add(new T.CylinderGeometry(6.9,6.9,26,40,1,true,Math.PI*.72,Math.PI*.56),gl,0,7,6,Math.PI/2);
  drapes(mat('#5a1030',{fold:1.15,side:T.DoubleSide}),4.9,2,11,6.2,-5.4);balcony(mat('#5a3a30',{gloss:.2}),mat('#c0a070',{gloss:.8}),mat('#050203'),1,6,4.9);
 },
 eglise(){ // Paradiso : ancienne église, trois grands vitraux derrière la scène, tribunes de bois
  const m=tex(1024,1024,(x,W,H)=>{x.fillStyle='#20140e';x.fillRect(0,0,W,H);for(let i=0;i<26;i++)for(let j=0;j<22;j++){x.fillStyle=`hsl(${18+R()*10},${24+R()*14}%,${7+R()*6}%)`;x.fillRect(j*48+(i%2)*24-24+1.5,i*40+1.5,45,37)}
   const pal=['#ff3b2f','#ffb02e','#2f6bff','#1fb39a','#8a3dff','#ffe08a','#e0457a'];
   for(const[cx,w,y0,y1]of[[200,190,190,900],[512,230,40,900],[824,190,190,900]]){const pth=()=>{x.beginPath();x.moveTo(cx-w/2,y1);x.lineTo(cx-w/2,y0+w*.8);x.quadraticCurveTo(cx-w/2,y0+w*.25,cx,y0);x.quadraticCurveTo(cx+w/2,y0+w*.25,cx+w/2,y0+w*.8);x.lineTo(cx+w/2,y1);x.closePath()};x.save();pth();x.lineWidth=34;x.strokeStyle='#4a3526';x.stroke();pth();x.clip();x.fillStyle='#06060c';x.fillRect(cx-w,0,w*2,H);
    const c=w/5,hh=c*1.25;for(let i=-1;i<34;i++)for(let j=0;j<5;j++){const jj=j>2?4-j:j,X=cx-w/2+j*c,Y=y0+i*hh*.5+(j%2)*hh*.5*0;const f=jj===0?(i%4<2?'#8a1020':'#123a9a'):pal[(Math.abs(i)*5+jj*3+(i%3))%7];x.fillStyle=f;x.globalAlpha=.6+R()*.4;x.beginPath();x.moveTo(X+c/2,Y);x.lineTo(X+c,Y+hh/2);x.lineTo(X+c/2,Y+hh);x.lineTo(X,Y+hh/2);x.closePath();x.fill();x.globalAlpha=1;x.strokeStyle='#05050a';x.lineWidth=3.5;x.stroke();x.fillStyle='#fff5';x.beginPath();x.arc(X+c/2,Y+hh/2,c*.13,0,7);x.fill()}
    for(let m2=0;m2<4;m2++){const my=y0+w*.66+m2*w*1.02;if(my>y1-w*.3)break;const rr2=w*.34;x.fillStyle='#05050a';x.beginPath();x.arc(cx,my,rr2+7,0,7);x.fill();for(let k=0;k<12;k++){x.fillStyle=pal[(k*2+m2)%7];x.beginPath();x.moveTo(cx,my);x.arc(cx,my,rr2,k*.5236+.035,(k+1)*.5236-.035);x.fill()}x.fillStyle='#05050a';x.beginPath();x.arc(cx,my,rr2*.62,0,7);x.fill();for(let k=0;k<6;k++){x.fillStyle=pal[(k+m2+3)%7];x.beginPath();x.ellipse(cx+Math.cos(k*1.047)*rr2*.33,my+Math.sin(k*1.047)*rr2*.33,rr2*.27,rr2*.15,k*1.047,0,7);x.fill()}x.fillStyle='#ffe9a8';x.beginPath();x.arc(cx,my,rr2*.14,0,7);x.fill()}
    x.restore()}});
  add(new T.PlaneGeometry(17,17),pat('vec3 c=pow(texture2D(map,u).rgb,vec3(2.));float l=max(c.r,max(c.g,c.b));o=c*(.5+.75*wash+.2*beat*wash)*smoothstep(.012,.10,l)+c*(a*.5+b*.5)*wash*.35;',{d:'uniform sampler2D map;',u:{map:{value:m}}}),0,7.6,-7.6);
  const wd=mat('#4a2a18',{gloss:.5}),wd2=mat('#6a4024',{gloss:.6});for(let k=0;k<4;k++){const z=-3.5+k*4,g=[];for(const s of[-1,1]){g.push(bar([s*7,8.5,z],[0,14.6,z],.17),bar([s*5.4,10,z],[s*1.5,10.6,z],.1),bar([s*7,5.5,z],[s*4.6,10.7,z],.12),at(box(.34,13,.34),s*6.9,6.5,z))}g.push(bar([-5.2,10.3,z],[5.2,10.3,z],.14));add(merge(g),wd2);bulb(-4.6,10.05,z,.5);bulb(4.6,10.05,z,.5)}
  balcony(wd,mat('#a06a34',{gloss:.7}),mat('#050203'),2,5.9,4.5);
 },
 arene(){const q=room.ar||{},st=pat('float r=fract(p.y*1.6);o=vec3(.018,.022,.034)*(.6+.6*r)+(a*.02+b*.012)*wash;');
  seats(19,27,3,11,st,-2,.38,1.24);seats(29,38,14,24,st,-2,.38,1.24);add(new T.CylinderGeometry(40,40,60,64,1,true,Math.PI*.36,Math.PI*1.28),new T.MeshBasicMaterial({color:'#020306',side:T.DoubleSide}),0,14,-2);
  ribbon(28.6,12.4,1,-2,.38,1.24);if(q.rib)ribbon(18.9,2.6,.8,-2,.38,1.24);ribbon(38.6,25,.7,-2,.38,1.24);
  dots={n:low?2600:5200,R:[[19,27,3,11],[29,38,14,24]],cz:-2,sp:1.24,sz:1.5};
  for(const s of[-1,1]){add(box(3.3,5.6,.25),mat('#0b0b0d'),s*7.6,7.2,-4.2,0,-s*.25);const g=new T.PlaneGeometry(3.1,5.4),u=g.attributes.uv;for(let i=0;i<4;i++)u.setX(i,.22+u.getX(i)*.56);add(g,ledM,s*7.56,7.2,-4.05,0,-s*.25);const sp=[];for(let k=0;k<7;k++)sp.push(at(box(1.1,.5,.8),s*5.55,11.6-k*.53,-.6+k*k*.012,.02*k));add(merge(sp),mat('#101014',{gloss:.7}))}
  const Y=21;
  if(q.roof==='rayons'){ // plafond rayonnant du Garden
   add(new T.ConeGeometry(39,6,144,1,true),pat('float an=atan(p.x,p.z+2.);float rd=length(vec2(p.x,p.z+2.));float s=abs(fract(an*22.918)-.5)*2.;float l=smoothstep(.62,.9,s);float w=.5+.5*sin(rd*.5-t*1.6);o=vec3(.05,.035,.022)*(1.-l*.5)*(1.+wash)+mix(a,b,smoothstep(8.,34.,rd))*l*(.10+.55*wash*w);'),0,Y+2,-2,Math.PI);
   for(const q2 of[10,20,30])add(new T.TorusGeometry(q2,.16,6,120),neo(U.c_||U.a,.15,.9,.5),0,Y+5.1-(39-q2)*.154+.0,-2,Math.PI/2)}
  else if(q.roof==='budokan'){ // plafond octogonal, drapeau au centre
   add(new T.ConeGeometry(36,9,8,1,true),pat('float an=atan(p.x,p.z+2.)+.3927;float s8=fract(an/.7854);float e=smoothstep(.03,.0,min(s8,1.-s8));float h=fract(p.y*1.15);float fo=.55+.45*sin(s8*60.);o=vec3(.20,.13,.055)*fo*(.35+.5*wash)*(.6+.4*h)+vec3(1.,.72,.3)*e*(.25+.6*wash);'),0,Y+3.4,-2,0,Math.PI/8);
   add(new T.PlaneGeometry(5.6,3.7,20,1),pat('vec2 q=(u-.5)*vec2(1.5,1.);float d=smoothstep(.305,.298,length(q));o=mix(vec3(.62),vec3(.62,.01,.05),d)*(.5+.55*wash)*(.85+.15*sin(u.x*9.+t*1.3));',{v:'v.z+=sin(position.x*1.2+t*1.3)*.12;'}),0,17.5,-5.6);add(merge([bar([-2.7,19.3,-5.6],[-2.7,26,-5.6],.03),bar([2.7,19.3,-5.6],[2.7,26,-5.6],.03)]),met);
   for(let i=0;i<8;i++){const a=i*.7854+.3927;for(let j=0;j<12;j++)bulb(Math.cos(a)*(6+j*2.5),Y+5.6-(j*.6),-2+Math.sin(a)*(6+j*2.5),1)}}
  else if(q.roof==='dome'){ // The O2 : toile tendue, câbles, mâts jaunes
   add(new T.SphereGeometry(52,72,20,0,6.283,0,.85),pat('float an=atan(p.x,p.z+2.);float s=abs(fract(an*5.73)-.5);float l=smoothstep(.03,.0,s);float rr_=fract(length(p.xz)*.2);float l2=smoothstep(.05,0.,abs(rr_-.5));float w=.5+.5*sin(length(p.xz)*.25-t);o=(vec3(.035,.045,.09)+mix(a,b,w)*wash*.11)*(1.-.4*l)+vec3(.8,.85,1.)*(l*.16+l2*.03)*(.4+wash);'),0,-24,-2);
   const ym=pat('float s=.5+.5*max(dot(n,normalize(vec3(.3,.2,1.))),0.);o=vec3(.95,.55,.03)*s*(.35+.5*wash);');const g=[];for(const s of[-1,1])for(const[x,z]of[[5.7,-15],[11,-9],[16,0]]){const P=(f,d)=>[s*(x+f*2.6+d*(1-f*.75)),8+f*19,z+f*1.5];for(const d of[-.6,.6])g.push(bar(P(0,d),P(1,d),.15));for(let k=0;k<9;k++)g.push(bar(P(k/9,k%2?.6:-.6),P((k+1)/9,k%2?-.6:.6),.07),bar(P(k/9,-.6),P(k/9,.6),.06))}add(merge(g),ym)}
  else if(q.roof==='bronze'){ // Barclays : chevrons d'acier patiné et anneau ouvert
   add(new T.ConeGeometry(39,4,8,1,true),pat('vec2 q=vec2(atan(p.x,p.z+2.)*16.,length(vec2(p.x,p.z+2.))*.55);float z=abs(fract(q.x)-.5);float s=abs(fract(q.y+z)-.5);float l=smoothstep(.07,.02,s);o=vec3(.11,.045,.02)*(.5+.6*hs(floor(vec2(q.x*2.,q.y+z))))*(.5+wash)+b*l*(.05+.5*wash);'),0,Y+2.6,-2);
   for(const[r_,k]of[[9,.34],[13,.2],[17,.14]])add(new T.TorusGeometry(r_,k,8,120),neo('#fff2e0',.35,1.4,.9),0,Y-1.2-(r_-9)*-.12,-6,Math.PI/2)}
  else if(q.roof==='grille'){ // Staples : grand gril et néons violet et or
   const g=[];for(let i=-7;i<=7;i++)g.push(at(box(.18,.5,46),i*3.4,Y+1,-8),at(box(50,.5,.18),0,Y+1,-8+i*3.2));add(merge(g),mat('#23232c',{em:'#07070c'}));const g2=[];for(let k=0;k<5;k++){const w=8+k*6,d=5+k*4.4;for(const s of[-1,1])g2.push(at(box(w,.12,.12),0,Y+.5-k*.1,-9+s*d/2),at(box(.12,.12,d),s*w/2,Y+.5-k*.1,-9))}add(merge(g2),pat('float k=fract(length(p.xz-vec2(0.,-9.))*.09-t*.35);o=mix(a,b,step(.5,fract(length(p.xz-vec2(0.,-9.))*.045-t*.17)))*(.25+1.6*wash*smoothstep(.0,.9,k));'))}
  else{ // Zénith et Bercy : charpente tubulaire
   const g=[];for(let i=0;i<9;i++){const z=-34+i*4.6;for(let j=-8;j<8;j++){const x=j*3.6,x2=x+3.6,y=Y+Math.cos(x/24)*2.4,y2=Y+Math.cos(x2/24)*2.4;g.push(bar([x,y+2,z],[x2,y2+2,z],.14),bar([x,y,z],[x2,y2,z],.16),bar([x,y+2,z],[(x+x2)/2,(y+y2)/2,z],.08),bar([(x+x2)/2,(y+y2)/2,z],[x2,y2+2,z],.08));if(i<8&&j%2===0)g.push(bar([x,y,z],[x,y,z+4.6],.1),bar([x,y+2,z],[x+3.6,y2,z+4.6],.07))}}
   add(merge(g),pat('float s=.35+.65*max(dot(n,normalize(vec3(-.4,-.7,.6))),0.);o=c*s*(.28+1.1*wash*(.7+.4*beat));',{d:'uniform vec3 c;',u:{c:{value:C(q.tube)}}}));for(let i=0;i<9;i++)for(let j=-7;j<8;j++)if((i+j)%2)bulb(j*3.6,Y-.1+Math.cos(j*.15)*2.4,-34+i*4.6,1.3)}
 },
 arches(){ // Radio City : arcs dorés concentriques
  add(new T.PlaneGeometry(40,24),mat('#0c0610'),0,10,-7.6);arches(7,5.75,.72,.5,1.75,6.1,mat('#d9932f',{gloss:1.3,rib:1,side:T.DoubleSide}),mat('#9a5a1c',{gloss:.8,rib:1,side:T.DoubleSide}),.32);
  drapes(mat('#8a1a12',{fold:.9,side:T.DoubleSide}),5,1.9,12,6.5,-.2)},
 vagues(){ // Hollywood Palladium : plafond Art déco en vagues lumineuses
  add(new T.PlaneGeometry(40,26),mat('#140810'),0,8,-7.7);const pl=mat('#6e3444',{gloss:.5,side:T.DoubleSide}),pl2=mat('#2f5450',{gloss:.5,side:T.DoubleSide});
  for(let k=0;k<7;k++){const z=-5.5+k*2.5,y=12.1+k*.12,pt=[],n=60;for(let i=0;i<=n;i++){const x=(i/n-.5)*26;pt.push([x,y+Math.cos(x*.42)*1.25+(Math.abs(x)>6.5?-(Math.abs(x)-6.5)*.55:0)])}
   const g=new T.PlaneGeometry(1,1,n,1),pp=g.attributes.position;for(let j=0;j<2;j++)for(let i=0;i<=n;i++)pp.setXYZ(j*(n+1)+i,pt[i][0],pt[i][1]+(j?0:.85),z+(j?0:1.9));g.computeVertexNormals();add(g,k%2?pl2:pl);tube(pt,.075,k%2?neo(U.b,.25,1.5,.5):neo(U.a,.25,1.5,.5),z,140)}
  for(const s of[-1,1]){const g=[];for(let k=0;k<5;k++)g.push(at(new T.CylinderGeometry(.55,.55,.16,40),s*5.5,3+k*1.9,-3),at(new T.CylinderGeometry(.42,.42,1.7,40),s*5.5,3.95+k*1.9,-3));add(merge(g),pl);for(let k=0;k<5;k++)add(new T.TorusGeometry(.58,.04,6,48),neo(U.b,.3,1.4,.5),s*5.5,3+k*1.9,-3,Math.PI/2)}
  drapes(mat('#7a2040',{fold:1.15,side:T.DoubleSide}),4.6,1.5,11,6.2,-5.6);balcony(mat('#8a4a50',{gloss:.3}),mat('#e0b080',{gloss:.8}),mat('#050203'),1,6.6,4.9)},
 albert(){ // Royal Albert Hall : orgue, loges en anneaux, disques suspendus sous la coupole
  add(new T.CylinderGeometry(15,15,20,64,1,true,Math.PI*.5,Math.PI),pat('float fl=p.y*.34;float an=atan(p.x,-p.z)*17.;vec2 c=vec2(fract(an),fract(fl));float ar=step(.14,c.x)*step(c.x,.86)*step(.16,c.y)*step(c.y,.78-pow(abs(c.x-.5)*1.5,3.));float k=hs(floor(vec2(an,fl)));o=mix(vec3(.16,.045,.035)*(.3+wash),vec3(.9,.45,.16)*(.07+.16*k+.35*house)+a*wash*.05,ar);o+=vec3(1.,.62,.25)*smoothstep(.05,.0,abs(c.y-.06))*(.14+.3*wash);'),0,9,2);
  organ(8.3,-8.6,12,31,q=>2.4+2.6*Math.cos(q*1.35)+.9*Math.cos(q*9.5),'#d8b878');
  {const g=[];for(let i=0;i<46;i++){const a=i*2.4,rd=.9+Math.sqrt(i)*1.22;const x=Math.cos(a)*rd,z=1.5+Math.sin(a)*rd*.95,y=14.1+rr(-.5,.5)+rd*.03;g.push(at(new T.SphereGeometry(rr(.5,.95),26,10,0,6.283,0,1.5),x,y,z,0,0,0,1,.34,1),at(new T.CylinderGeometry(.02,.02,6,4),x,y+3,z))}add(merge(g),pat('float d=max(-n.y*sign(dot(n,cameraPosition-p)),0.);float s=.25+.75*pow(1.-abs(dot(normalize(n),normalize(cameraPosition-p))),1.6);vec3 c=mix(a,b,smoothstep(-5.,5.,p.x+sin(t*.5)*3.));o=vec3(.03,.035,.07)+c*wash*.75*s+c*.05;'))}
  drapes(mat('#7a0d1c',{fold:1.15,side:T.DoubleSide}),5.1,1.6,10,5.6,-6.2);balcony(mat('#6a1018',{gloss:.2}),mat('#c08a40',{gloss:.9}),mat('#050203'),3,6.4,4.2)},
 coque(){ // Hollywood Bowl : arcs blancs concentriques à flanc de colline
  sky('#2a1a3a','#03050f',{p:.5});hill(x=>9+wobble(x,.8)*9+Math.abs(x)*.16,-60,'#06060d');hill(x=>5.5+wobble(x+30,1.3)*4+Math.abs(x)*.22,-34,'#0a0910');
  const w1=pat('vec2 q=p.xy-vec2(0.,4.6);float rd=q.y>0.?length(q):abs(q.x);vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;float s=.3+.7*max(dot(N,normalize(vec3(0.,-.25,.9))),0.);vec3 c=mix(a,b,.5+.5*sin(rd*1.6-t*.9));o=vec3(.95,.92,.88)*s*(.07+.10*wash+.2*house)+c*wash*s*.42;');
  arches(6,5.1,.62,-6.9,1.35,4.6,w1,w1,0,.42);for(let k=0;k<6;k++)tube(arcP(5.1+k*.62,5.1+k*.62,4.6,60),.045,neo(k%2?U.a:U.b,.3,1.3,.6),-6.9+k*1.35+.6,160);
  {const g=[];for(let i=0;i<5;i++){const a=.5+i*.535;g.push(at(new T.SphereGeometry(.62,20,14),Math.cos(a)*3.6,6.6+Math.sin(a)*2.6,-1.6))}}
  for(const s of[-1,1]){add(box(1.5,11,1.4),mat('#d8d0c4'),s*9.6,5.5,.9);for(let i=0;i<14;i++)bulb(s*(11+i*1.7),2.5+i*.25,-4-i*1.2,.8)}for(let i=0;i<60;i++)bulb(rr(-40,40),rr(4,11),-33,rr(.6,1.2))},
 fillmore(){ // The Fillmore : lustres, draperies, projection liquide psychédélique
  add(new T.PlaneGeometry(22,18),pat('vec2 q=p.xy*.22;float w1=n3(vec3(q*1.6,t*.14)),w2=n3(vec3(q*1.6+5.,t*.11));vec2 k=q+2.2*vec2(w1,w2);float f=n3(vec3(k*1.9,t*.09)),g=n3(vec3(k*3.1+9.,t*.13));float e=smoothstep(.02,.16,abs(f-.5));vec3 c=mix(a,b,smoothstep(.35,.65,f));c=mix(c,vec3(.05,.85,.75),smoothstep(.55,.8,g)*.7);c=mix(c,vec3(1.,.15,.45),smoothstep(.6,.3,g)*.45);o=c*c*(.35+.65*e)*(.16+.5*wash+.12*beat*wash);'),0,8,-7.5);
  drapes(mat('#3a1456',{fold:1.15,side:T.DoubleSide}),5.1,1.9,12,6.5,-.2);const pv=mat('#4a1a6a',{fold:1.15,side:T.DoubleSide});{const g=new T.PlaneGeometry(13,2.4,140,8),pp=g.attributes.position;for(let i=0;i<pp.count;i++){const x=pp.getX(i),y=pp.getY(i);if(y<0)pp.setY(i,y-Math.abs(Math.sin(x*.8))*.9+.3);pp.setZ(i,Math.sin(x*7)*.14)}g.computeVertexNormals();add(g,pv,0,13.3,.2)}
  lustre(-2.5,12.9,-3.2,.95);lustre(2.5,12.9,-3.2,.95);lustre(0,12.2,5.4,1.25);lustre(-6.5,11.8,6,1);lustre(6.5,11.8,6,1);balcony(mat('#2a1038',{gloss:.2}),mat('#a07a40',{gloss:.8}),mat('#050203'),1,6.3,4.9)},
 rochers(){ // Red Rocks : deux falaises de grès, ciel étoilé, lumières de Denver
  sky('#1b2547','#02040c',{p:.45,st:1.5});for(let i=0;i<150;i++)bulb(rr(-60,60),rr(3.2,4.6),-88,rr(.8,2));
  const rk=pat('vec3 N=normalize(n);float st=p.y*1.35+p.x*.22*sign(p.x);float l=n3(vec3(p.xz*.35,st*1.4))*.5+n3(vec3(p.xz*1.4,st*4.))*.3+n3(p*5.)*.2;float cr=smoothstep(.16,.0,abs(fract(st*.55+n3(p*vec3(.7,.2,.7))*.35)-.5))*.55;vec3 al2=mix(vec3(.30,.06,.025),vec3(.72,.22,.09),l)*(1.-.55*cr);vec3 L1=normalize(vec3(-sign(p.x)*.9,.1,.75)),L2=normalize(vec3(-sign(p.x)*.5,.9,-.3));float w1=max(dot(N,L1),0.),w2=max(dot(N,L2),0.);float h=smoothstep(16.,2.,p.y);o=al2*(vec3(1.,.55,.28)*w1*(.08+.42*h)*(.35+.55*wash)+(p.x<0.?a:b)*w1*wash*.4*h+vec3(.25,.35,.7)*w2*.16);');
  const rock=(x,y,z,sx,sy2,sz,ro)=>{const g=new T.IcosahedronGeometry(1,24),pp=g.attributes.position;const nn=(a,b,c)=>Math.sin(a*1.7+b*.6)*Math.cos(b*1.3+c*1.9)*.5+Math.sin(a*3.9+c*2.3)*Math.cos(b*4.3)*.28+Math.sin(a*8.1+b*7.)*Math.cos(c*9.)*.1;for(let i=0;i<pp.count;i++){let X=pp.getX(i),Y=pp.getY(i),Z=pp.getZ(i);const q=Math.pow(Math.abs(X)**5+Math.abs(Y)**5+Math.abs(Z)**5,-.2);X*=q;Y*=q;Z*=q;const d=1+nn(X*2+x,Y*2,Z*2)*.2+Math.sin(Y*13+X*3)*.022;pp.setXYZ(i,X*d*sx,Y*d*sy2,Z*d*sz)}g.computeVertexNormals();add(g,rk,x,y,z,0,0,ro)};
  rock(-10.6,5.2,-8.5,5,9.4,7,.14);rock(10.9,4.2,-8.5,5,8.2,7,-.18);rock(-15,3,4,5,7.5,9,.1);rock(15,3,4,5,6.5,9,-.1);rock(0,-.5,-19,16,4.6,5,0)},
 pyramide(){ // Glastonbury : la Pyramid Stage au couchant, drapeaux dans la foule
  sky('#ff9a5a','#1b1440',{p:.42,cl:1,st:.35});hill(x=>4.3+wobble(x,.6)*1.6,-70,'#1a1026');
  const P0=[0,16.2],dx=9.2,g=[];for(const s of[-1,1])for(let k=0;k<22;k++){const f=k/22,f2=(k+1)/22,x=s*dx*(1-f),x2=s*dx*(1-f2),y=P0[1]*f,y2=P0[1]*f2;g.push(bar([x,y,.2],[x2,y2,.2],.09),bar([x-s*.55,y,-.5],[x2-s*.55,y2,-.5],.07),bar([x,y,.2],[x2-s*.55,y2,-.5],.045))}add(merge(g),met);
  for(const s of[-1,1]){const h=new T.BufferGeometry;h.setAttribute('position',new T.BufferAttribute(new Float32Array([s*9.5,0,.1,0,16.6,.1,s*3.4,10.4,-7.4,s*9.5,0,.1,s*3.4,10.4,-7.4,s*9.5,0,-7.4,0,16.6,.1,0,10.4,-7.4,s*3.4,10.4,-7.4]),3));h.setAttribute('uv',new T.BufferAttribute(new Float32Array(18),2));h.computeVertexNormals();add(h,pat('float l=smoothstep(.06,.0,abs(fract(p.y*.55)-.5)-.44);o=vec3(.10,.10,.13)*(.5+.5*hs(floor(p.yz*vec2(.55,.4))))+mix(a,b,smoothstep(0.,15.,p.y))*wash*.16+l*.03;'));
   tube([[s*9.2,0],[0,16.2]],.09,neo(s<0?U.a:U.b,.5,2,.9),.34,4)}bulb(0,16.4,.4,3.4);
  add(new T.PlaneGeometry(40,9),pat('o=vec3(.012,.008,.02);'),0,0,-7.9);
  const fl=[['#ff3d5e',-3.05,7.4,7.5],['#ffd23d',2.1,8.2,7.3],['#3dd6ff',-5.6,3.6,8.6],['#8aff6a',4.5,3.9,8.9],['#ff8a3d',-4.3,6,6.6],['#c77dff',3.6,6.4,6.4],['#ff6ad0',-7.6,7,8.8],['#3dffb0',7.9,8,8.4]];
  for(const[c,x,z,h]of fl){add(new T.CylinderGeometry(.025,.035,h,6),met,x,h/2,z);add(new T.PlaneGeometry(1.25,.8,18,6),pat('float s=.7+.45*cos(u.x*9.-t*4.5);float d=step(.5,fract(u.y*3.));o=c*s*(.2+.35*wash)*mix(1.,.55,d*k);',{d:'uniform vec3 c;uniform float k;',u:{c:{value:C(c)},k:{value:R()>.5?1:0}},v:'v.z+=sin(uv.x*6.-t*4.5)*.13*uv.x;v.y+=sin(uv.x*5.-t*3.6)*.07*uv.x;'}),x+.63,h-.42,z)}},
 stade(){const v=room.sd||'sdf',rf=v==='arche'?37:v==='rio'?35:47;
  add(new T.PlaneGeometry(400,200),pat(v==='rio'?'float y=smoothstep(.3,.72,u.y);o=mix(vec3(.07,.05,.10),vec3(.004,.012,.03),y);':'float y=smoothstep(.25,.75,u.y);o=mix(vec3(.05,.035,.10),vec3(.004,.007,.022),y);vec2 g=p.xy*.45,i=floor(g);o+=vec3(.7,.8,1.)*step(.95,hs(i))*smoothstep(.16,0.,length(fract(g)-.5))*y;'),0,60,-130);
  const st2=mat('#10141f',{side:T.DoubleSide,em:'#04050a'});const top=Math.min(44,rf-2);seats(44,54,4,16,st2);seats(56,70,20,top,st2);
  add(new T.CylinderGeometry(72,72,v==='sdf'||v==='toile'?60:rf+14,64,1,true,Math.PI*.5,Math.PI),new T.MeshBasicMaterial({color:'#020306',side:T.DoubleSide}),0,v==='sdf'||v==='toile'?14:(rf+14)/2-14,0);
  dots={n:low?4500:9000,R:[[44,54,4,16],[56,70,20,top]],cz:0,sp:1,sz:2};
  if(v==='toile'){ // Tokyo Dome : toit gonflé en toile blanche
   add(new T.SphereGeometry(96,96,24,0,6.283,0,.95),pat('vec2 g=p.xz*.155;vec2 f=abs(fract(g)-.5);float q=smoothstep(.5,.2,max(f.x,f.y));float c=smoothstep(.47,.5,max(f.x,f.y));float w=.5+.5*sin(length(p.xz)*.12-t*1.1);o=(vec3(.10,.11,.15)*(.35+.65*q)*(.7+.5*house)+mix(a,b,w)*wash*.20*(.45+.55*q))*(1.-c)+vec3(.9,.95,1.)*c*.05*(.5+wash);'),0,-40,0);ribbon(55,18,1.6)}
  else{const ring=add(new T.RingGeometry(42,76,96,1),v==='rio'?pat('float an=atan(p.x,p.z);float s=smoothstep(.06,.0,abs(fract(an*19.1)-.5));float rd=length(p.xz);o=vec3(.16,.17,.16)*(.35+.4*wash)*(1.-.5*s)+mix(a,b,.5+.5*sin(rd*.2-t*1.3))*wash*.28;'):mat('#2a3550',{side:T.DoubleSide}),0,rf,0,Math.PI/2);
   for(let i=0;i<130;i++){const a=Math.PI+i/129*Math.PI;bulb(Math.cos(a)*42.5,rf-.4,Math.sin(a)*42.5,2.3)}ribbon(55,18,1.4)}
  if(v==='arche'){const g1=arcP(47,31,rf-9,60),g2=arcP(50,34,rf-9,60);add(latt(g1,g2,-62,.42,1.5),neo('#dfe8ff',.35,.5,.25));for(let i=2;i<59;i+=2)bulb(g1[i][0]*1.03,g1[i][1]+1.4,-61,4)}
  if(v==='rio'){hill(x=>{const k=x+13;return 56+wobble(x,.5)*5+21*Math.exp(-k*k/210)+11*Math.exp(-(x-30)*(x-30)/90)},-118,'#050a12',150);for(let i=0;i<260;i++){const x=rr(-70,70),k=x+13;bulb(x,rr(46,56+12*Math.exp(-k*k/210)),-116,rr(1,2.6))}for(let i=0;i<9;i++)bulb(-13+i*5.2,76.4-i*.95-Math.sin(i/8*3.14)*1.6,-115,1.6)}
  for(const s of[-1,1]){for(const y of[2,6,10,14,18])add(box(1.1,4,1.1),met,s*12.2,y,-.5);add(box(4.7,8,.3),mat('#0b0b0d'),s*9.9,8,-3.2);const g=new T.PlaneGeometry(4.4,7.6),u=g.attributes.uv;for(let i=0;i<4;i++)u.setX(i,.2+u.getX(i)*.6);add(g,ledM,s*9.9,8,-3)}},
 briques(){ // Fabric : voûtes de brique, lasers
  const m=tex(512,512,(x,W,H)=>{x.fillStyle='#0c0605';x.fillRect(0,0,W,H);for(let i=0;i<16;i++)for(let j=-1;j<9;j++){x.fillStyle=`hsl(${8+R()*12},${38+R()*18}%,${20+R()*16}%)`;x.fillRect(j*64+(i%2)*32+2,i*32+2,60,28);x.fillStyle='#0003';for(let k=0;k<5;k++)x.fillRect(j*64+(i%2)*32+R()*58,i*32+R()*28,3,3)}},1);
  const bk=(rx,ry)=>{const q=m.clone();q.repeat.set(rx,ry);q.needsUpdate=true;return mat('#ffffff',{map:q,side:T.DoubleSide,uvs:[rx,ry]})};
  add(new T.PlaneGeometry(24,16),bk(7,6),0,6,-7.3);
  for(let k=0;k<5;k++){const z=-4.4+k*4.2;const sh=new T.Shape;sh.absarc(0,0,6.9,0,Math.PI,false);sh.lineTo(-6.9,-4.4);sh.lineTo(-5.9,-4.4);sh.lineTo(-5.9,0);sh.absarc(0,0,5.9,Math.PI,0,true);sh.lineTo(5.9,-4.4);sh.lineTo(6.9,-4.4);const g=new T.ExtrudeGeometry(sh,{depth:.7,bevelEnabled:false,curveSegments:40});add(g,mat('#8a4a34',{rib:1,side:T.DoubleSide}),0,4.4,z);tube(arcP(5.86,5.86,4.4,50),.05,neo(k%2?U.a:U.b,.2,1.6,1.2),z+.35,120)}
  add(new T.CylinderGeometry(6.8,6.8,24,48,1,true,Math.PI/2,Math.PI),bk(14,10),0,4.4,4,Math.PI/2);for(const s of[-1,1])add(new T.PlaneGeometry(24,4.5),bk(10,2.4),s*6.8,2.2,4,0,-s*Math.PI/2);
  {const g=[];for(const s of[-1,1])g.push(at(new T.CylinderGeometry(.24,.24,24,14),s*4.3,8.2,4,Math.PI/2),at(new T.CylinderGeometry(.15,.15,24,12),s*3.7,8.75,4,Math.PI/2));add(merge(g),met)}
  lasers(-3.4,8.1,-5,9,.9,-.12,U.a);lasers(3.4,8.1,-5,9,.9,-.12,U.a);lasers(-4.4,8.6,-6,7,.5,-.05,U.b);lasers(4.4,8.6,-6,7,.5,-.05,U.b)},
 boite(){ // Ministry of Sound : la boîte noire, murs d'enceintes, cadres de lumière
  add(new T.PlaneGeometry(26,18),mat('#0a0a10',{gloss:.4}),0,6,-7.4);for(const s of[-1,1])add(new T.PlaneGeometry(28,14),mat('#0d0d14',{gloss:.6}),s*7.4,6,5,0,-s*Math.PI/2);add(new T.PlaneGeometry(16,28),mat('#08080c'),0,11.4,5,Math.PI/2);
  for(let k=0;k<8;k++){const z=-5.8+k*2.5,w=11.4,h=10.4,nm=pat(`float f=fract(t*.5-${(k*.125).toFixed(3)});o=mix(a,b,.5+.5*sin(${k}.*.8+t*.6))*(.14+1.7*wash*pow(f,2.)+.35*wash);`);add(merge([at(box(w,.09,.09),0,h,z),at(box(.09,h,.09),-w/2,h/2,z),at(box(.09,h,.09),w/2,h/2,z)]),nm)}
  const cab=[],con=[],rg=[];for(const s of[-1,1])for(let i=0;i<2;i++)for(let j=0;j<4;j++){const x=s*(3.95+i*1.35),y=2.15+j*1.72,z=-5.7+i*.5;cab.push(at(box(1.3,1.66,1),x,y,z));con.push(at(new T.ConeGeometry(.5,.24,30,1,true),x,y-.22,z+.44,-Math.PI/2),at(new T.SphereGeometry(.17,14,10),x,y-.22,z+.42),at(new T.CylinderGeometry(.17,.17,.05,20),x,y+.55,z+.5,Math.PI/2));rg.push(at(new T.TorusGeometry(.53,.035,8,40),x,y-.22,z+.52))}
  add(merge(cab),mat('#17171d',{gloss:.6}));add(merge(con),mat('#3a3a44',{gloss:1.6,side:T.DoubleSide}));add(merge(rg),neo(U.a,.1,.9,1));lasers(0,8.8,-5.4,13,1,-.14,U.b);lasers(-4.6,9.4,-5,7,.7,-.2,U.a);lasers(4.6,9.4,-5,7,.7,-.2,U.a)},
 pacha(){ // Pacha : boules à facettes, cerises, voiles blancs
  add(new T.PlaneGeometry(26,18),mat('#3a0a14',{fold:.8}),0,6,-7.4);const vl=pat('float f=.5+.5*sin(u.x*70.+sin(u.y*3.)*2.);vec3 c=mix(a,b,smoothstep(-5.,5.,p.x));o=vec3(.9,.8,.78)*(.02+.1*house)+c*(.03+wash*.34)*(.35+.65*f);');
  for(let k=0;k<6;k++)for(const s of[-1,1]){const z=-5+k*3.1,g=new T.PlaneGeometry(6.6,2.7,40,10),pp=g.attributes.position;for(let i=0;i<pp.count;i++){const q=(pp.getX(i)+3.3)/6.6,w=pp.getY(i);pp.setXYZ(i,s*(.3+q*6.6),10.5-Math.sin(q*Math.PI)*1.15+q*-.9,w)}g.computeVertexNormals();add(g,vl,0,0,z)}
  const ball=(x,y,z,rd)=>{const m=pat('vec2 g=vec2(u.x*34.+t*.9,u.y*17.);vec2 i=floor(g),f=fract(g);float e=step(.07,f.x)*step(.07,f.y);float s=hs(i);float tw=pow(.5+.5*sin(t*2.1+s*60.),10.);vec3 c=s<.4?a:s<.8?b:vec3(1.);o=(vec3(.10,.10,.12)+c*(.10+.5*wash)*s*(.4+.6*max(dot(n,vec3(0.,.3,.95)),0.))+c*tw*(.4+2.6*wash))*e;');add(new T.SphereGeometry(rd,48,28),m,x,y,z);add(new T.CylinderGeometry(.02,.02,5,4),met,x,y+2.5+rd*.9,z)};
  ball(0,9.95,-1.2,1.15);ball(-2.9,9.7,1.6,.55);ball(2.9,9.7,1.6,.55);ball(-4.5,8.8,-3.2,.7);ball(4.5,8.8,-3.2,.7);
  const ch=pat('vec3 N=normalize(n),E=normalize(cameraPosition-p);float h=pow(max(dot(N,normalize(vec3(-.4,.7,.7)+E*.3)),0.),40.);float f=pow(1.-max(dot(N,E),0.),2.5);o=vec3(.85,.015,.035)*(.25+.55*max(N.y*.5+.5,0.))*(.55+.7*wash)+vec3(1.)*h*(.6+wash)+a*f*(.3+wash);');
  for(const s of[-1,1]){const X=s*4.6,Z=-5.6;add(new T.SphereGeometry(.62,32,24),ch,X-.58,5.1,Z);add(new T.SphereGeometry(.62,32,24),ch,X+.62,4.85,Z+.2);add(merge([new T.TubeGeometry(new T.CatmullRomCurve3([V(X-.58,5.66,Z),V(X-.35,6.5,Z),V(X+.1,7.1,Z)]),16,.05,8),new T.TubeGeometry(new T.CatmullRomCurve3([V(X+.62,5.4,Z+.2),V(X+.45,6.3,Z+.1),V(X+.1,7.1,Z)]),16,.05,8),at(new T.SphereGeometry(.5,20,12),X+.62,7.15,Z,0,0,.25,1.25,.32,.7)]),pat('o=vec3(.03,.5,.10)*(.4+.6*max(n.y*.5+.5,0.))*(.6+.8*wash);'))}
  lasers(0,8.7,-2.4,11,1.1,-.1,U.b)},
 serre(){ // Amnesia : verrière de la Terrace, CO2, lever du jour
  sky('#3a6a9a','#0a1440',{p:.5,st:.3,cl:1});add(new T.PlaneGeometry(26,8),mat('#0a0c14'),0,2.4,-7.4);const ir=mat('#1a2030',{gloss:.8});
  for(let k=0;k<8;k++){const z=-7+k*2.6;add(latt(arcP(6.6,5,5.2,22),arcP(7.1,5.5,5.2,22),z,.05,.2),ir);if(k%2)tube(arcP(6.5,4.9,5.2,50),.045,neo(k%4===1?U.a:U.b,.25,1.6,1.1),z+.12,110);for(const s of[-1,1])add(box(.2,5.3,.2),ir,s*6.85,2.65,z)}
  {const g=[];for(let i=0;i<=10;i++){const a=i/10*Math.PI;g.push(at(new T.CylinderGeometry(.05,.05,20,6),Math.cos(a)*6.85,5.2+Math.sin(a)*5.25,2.4,Math.PI/2))}add(merge(g),ir)}
  add(new T.CylinderGeometry(6.95,6.95,20,48,1,true,Math.PI/2,Math.PI),pat('vec2 g=vec2(u.x*10.,u.y*7.7);float e=step(.04,fract(g.x))*step(.04,fract(g.y));float s=hs(floor(g));o=(vec3(.05,.10,.17)*(.4+.6*s)+mix(a,b,s)*wash*.16*(.3+.7*s)+vec3(1.,.6,.5)*.05*smoothstep(.3,.0,abs(u.x-.5)))*e;',{tr:1}),0,5.2,2.4,Math.PI/2).scale.z=.76;
  jets([-5,-3.9,3.9,5],1.3,-2.6,7.5,'#ffffff','#7fd8ff');lasers(-4.4,8.2,-4.6,9,.8,-.14,U.a);lasers(4.4,8.2,-4.6,9,.8,-.14,U.b)},
 plage(){ // Ushuaïa : couchant, palmiers, hôtel illuminé, griffes d'acier, flammes
  sky('#c8401e','#1c0c3c',{p:.5,cl:1,st:.3});hill(x=>3.4+wobble(x,.5)*1.2,-70,'#140818');
  const wn=tex(512,512,(x,W,H)=>{x.fillStyle='#120a18';x.fillRect(0,0,W,H);for(let i=0;i<9;i++)for(let j=0;j<12;j++){x.fillStyle=R()<.55?`hsl(${28+R()*20},90%,${45+R()*25}%)`:'#1d1226';x.fillRect(j*42+6,i*56+8,30,32);x.fillStyle='#3a2438';x.fillRect(j*42+2,i*56+44,38,5)}});
  for(const s of[-1,1])add(box(16,13,5),pat('vec3 c=pow(texture2D(map,u).rgb,vec3(2.2));o=abs(n.y)>.5?vec3(.01):c*(.55+.3*wash)*(abs(n.z)>.5||abs(n.x)>.5?1.:0.);',{d:'uniform sampler2D map;',u:{map:{value:wn}}}),s*15.5,6.5,-17,0,-s*.35);
  const g=[];for(const s of[-1,1])for(let k=0;k<4;k++){const x=s*(1.6+k*1.9),c=new T.CatmullRomCurve3([V(x*1.1,0,-7.4),V(x*1.12,8,-7.6),V(x*1.05,12.4,-5.4),V(x*.98,13.6,-1.2),V(x*.94,13.2,1.6)]);g.push(new T.TubeGeometry(c,40,.13,8))}for(const[y,z]of[[12.4,-5.4],[13.6,-1.2]])g.push(bar([-8.2,y,z],[8.2,y,z],.07));add(new T.PlaneGeometry(16,11),pat('float l=step(.9,fract(p.x*1.6));o=(vec3(.014,.006,.018)+a*.02*wash)*(1.+l);'),0,4.5,-7.9);add(merge(g),mat('#4a3a40',{gloss:1,em:'#0a0508'}));for(const s of[-1,1])for(let k=0;k<4;k++)bulb(s*(1.6+k*1.9)*.94,13.1,1.7,1.5);
  const pm=mat('#1a2a18',{em:'#050304',side:T.DoubleSide}),pt=mat('#3a2418',{em:'#080403'});const palm=(x,z,h,ln)=>{const c=new T.CatmullRomCurve3([V(x,0,z),V(x+ln*.3,h*.5,z),V(x+ln,h,z)]);add(new T.TubeGeometry(c,24,.16,8),pt);const fr=[];for(let i=0;i<15;i++){const a=i/15*6.283+R()*.3,L=rr(2.1,2.9),dr2=rr(.5,1.5),up=rr(.3,.95);for(const sd2 of[-1,1]){const n=14,P=[],I=[];for(let k=0;k<=n;k++){const f=k/n,rx=f*L,ry=up*Math.sin(f*2.2)-dr2*f*f,w=.5*Math.sin(f*2.9+.18)*(k%2?1:.42);P.push(rx,ry,0,rx+.12,ry-w*.55,sd2*w)}for(let k=0;k<n;k++){const o=k*2;I.push(o,o+1,o+2,o+1,o+3,o+2)}const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();fr.push(at(q,x+ln,h,z,0,a,0))}}add(merge(fr),pm)};
  palm(-4.9,-.6,9.2,.35);palm(5,.9,10,-.5);palm(-7.6,3,8.2,.3);palm(7.9,4.4,8.8,-.4);palm(-10,-4,11,.4);palm(10.2,-4,10.4,-.3);
  jets([-5.1,-4,4,5.1],1.3,-1.4,6.6,'#ffe08a','#ff4a10')},
 fete(){ // Tomorrowland : scène féerique, pétales géants, tours, flammes
  sky('#3a2a6a','#050418',{p:.5,cl:1});const pl=(k)=>pat(`float e=min(u.x,1.-u.x);float l=smoothstep(.10,.03,e);float v=abs(u.x-.5);float w=fract(u.y*2.2-t*.45+${k.toFixed(2)});vec3 c=mix(a,b,.5+.5*sin(${(k*5).toFixed(2)}+t*.5));float sc_=abs(fract(u.y*9.-v*3.)-.5);o=c*(.05+.10*smoothstep(.3,.45,sc_))*(.6+wash)+c*pow(w,4.)*wash*1.1*smoothstep(.5,.1,v)+vec3(1.,.68,.28)*l*(.22+.75*wash);`);
  const pet=(an,r0,r1,w,z,k)=>{const n=24,P=[],UV=[],I=[];for(let i=0;i<=n;i++){const f=i/n,wd=w*Math.pow(Math.max(0,Math.sin((.18+f*.82)*Math.PI)),.85);const r_=r0+(r1-r0)*f;for(const s of[-1,0,1]){P.push(s*wd,r_,s?0:.35*Math.sin(f*3));UV.push(s*.5+.5,f)}}for(let i=0;i<n;i++)for(let j=0;j<2;j++){const o=i*3+j;I.push(o,o+1,o+3,o+1,o+4,o+3)}const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(UV,2));q.setIndex(I);q.computeVertexNormals();add(q,pl(k),0,4.6,z,0,0,an)};
  for(let i=-5;i<=5;i++)pet(-i*.27,3.6,11.2-Math.abs(i)*.16,1.35,-8.4,i*.1+.5);for(let i=-5;i<=4;i++)pet(-(i+.5)*.29,3.4,8.3-Math.abs(i+.5)*.1,1.05,-7.5,i*.13);
  tube(arcP(4.35,4.35,5.4,60,-.5,Math.PI+.5),.14,mat('#d8a040',{gloss:2,em:'#1a0f04'}),-6.5,140);tube(arcP(4.6,4.6,5.4,60,-.5,Math.PI+.5),.05,neo('#ffe0a0',.5,1.8,.8),-6.4,140);
  for(const s of[-1,1]){for(const[x,h,z]of[[6.9,9,-4],[9.6,12,-6.4],[12.8,8,-5]]){add(new T.CylinderGeometry(.62,.95,h,10),mat('#3a2f6a',{gloss:.6,em:'#080614'}),s*x,h/2,z);add(new T.ConeGeometry(1.15,2.8,10),mat('#c08a30',{gloss:1.8,em:'#140b03'}),s*x,h+1.4,z);for(let k=0;k<5;k++)add(new T.TorusGeometry(.78,.05,6,30),neo(k%2?U.a:U.b,.3,1.4,.6),s*x,h*.2+k*h*.18,z,Math.PI/2);bulb(s*x,h+2.9,z,2)}}
  bulb(0,10.2,-6.3,4);jets([-4.9,-3.8,3.8,4.9],1.3,-1.6,7.2,'#ffe08a','#ff4a10')},
 opera(){ // Opéra de Sydney : voûte de bouleau rayonnante, orgue, pétales acoustiques
  const wd=pat('vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;float g=n3(vec3(p.x*1.2,p.y*1.2,p.z*.35))*.5+n3(vec3(p.x*9.,p.y*9.,p.z*.8))*.5;vec3 c=mix(vec3(.34,.17,.065),vec3(.62,.36,.16),g);float s=.3+.7*max(dot(N,normalize(vec3(0.,-.5,-.8)+vec3(0.,0.,.9))),0.);o=c*s*(.10+.35*house+.28*wash)+c*(a*.75+b*.25)*wash*s*.5;');
  add(new T.PlaneGeometry(40,26),pat('float g=n3(vec3(p.x*6.,p.y*.5,0.));float l=step(.04,fract(p.x*.8));o=mix(vec3(.15,.07,.028),vec3(.26,.13,.05),g)*l*(.25+.6*wash);'),0,8,-9.2);
  {const g=[];const n=22;for(let i=0;i<n;i++){const a=.18+(Math.PI-.36)*(i+.5)/n,c=Math.cos(a),s=Math.sin(a);g.push(at(box(.72,.34,24),c*8.1,5.4+s*8.1,3,0,0,a+Math.PI/2));g.push(at(box(.3,.9,24),Math.cos(a+.065)*8,5.4+Math.sin(a+.065)*8,3,0,0,a+Math.PI/2))}add(merge(g),wd)}
  organ(8.2,-8.4,13,37,q=>1.9+3.4*Math.pow(Math.abs(Math.cos(q*3.1)),1.3)+.6*Math.cos(q*16),'#cfc8b8');
  {const g=[];for(let i=0;i<9;i++){const a=i/9*6.283;g.push(at(new T.TorusGeometry(.95,.07,8,40),Math.cos(a)*2.9,12.2+(i%2)*.25,2.2+Math.sin(a)*2.9,Math.PI/2+.1,0,0),at(new T.CylinderGeometry(.9,.9,.03,36),Math.cos(a)*2.9,12.2+(i%2)*.25,2.2+Math.sin(a)*2.9,.1))}add(merge(g),pat('vec3 E=normalize(cameraPosition-p);float f=pow(1.-abs(dot(normalize(n),E)),1.5);vec3 c=mix(a,b,smoothstep(-3.,3.,p.x+sin(t*.4)*2.));o=vec3(.05,.06,.08)+c*(.05+wash*.5)*(.4+.8*f);'))}
  balcony(mat('#8a5228',{gloss:.4}),mat('#d8a868',{gloss:.6}),mat('#050203'),2,6.9,4.8)},
 verone(){ // Arènes de Vérone : arcades romaines, gradins de pierre, bougies
  sky('#2a2452','#03040e',{p:.5,st:1.4});{const m=new T.Mesh(new T.CircleGeometry(2.6,40),pat('float n_=n3(vec3(u*7.,1.))*.5+n3(vec3(u*15.,2.))*.5;o=vec3(1.,.95,.82)*(.65+.45*n_);'));m.position.set(15,49,-90);sc.add(m)}
  const stn='float q=n3(p*vec3(1.1,1.6,1.1))*.6+n3(p*4.)*.4;vec3 al2=mix(vec3(.30,.19,.12),vec3(.62,.44,.30),q);';
  add(new T.CylinderGeometry(25,25,13,120,1,true,Math.PI*.42,Math.PI*1.16),pat(stn+'float an=atan(p.x,-p.z)*10.5;float fl=(p.y-4.)/5.6;vec2 c=vec2(fract(an),fract(fl));float w=abs(c.x-.5);float top=.52+sqrt(max(.0,.09-w*w))*1.15;float ar=step(w,.3)*step(c.y,top)*step(0.,fl)*step(fl,2.);float ed=step(w,.36)*step(c.y,.56+sqrt(max(.0,.13-w*w))*1.12)-ar;float h=smoothstep(1.,.0,c.y);vec3 up=mix(a,vec3(1.,.55,.22),.55);o=al2*(up*(.12+.55*h)*(.55+.9*wash)+vec3(.05,.06,.12))*(1.+.35*ed)*(1.-ar);o+=ar*(vec3(1.,.42,.12)*(.05+.30*smoothstep(.55,.0,c.y))*(.6+.7*wash));o*=1.-.5*smoothstep(.04,.0,abs(c.y-.97));'),0,10.5,-1);
  const gd=pat(stn+'float r=fract(p.y*1.25);o=al2*(.05+.10*step(.5,r)+.05*wash)*(vec3(1.,.72,.45)+a*wash*.5);');seats(14,24.6,1.6,6.4,gd,-1,.42,1.16);dots={n:low?1500:3000,R:[[14,24.5,1.9,6.4]],cz:-1,sp:1.16,sz:1.6,wm:1};
  for(const s of[-1,1]){const g=[];for(let k=0;k<2;k++){const x=s*(5.5+k*1.7),z=-4.8+k*1.1,h=7.4-k*1.2;g.push(at(new T.CylinderGeometry(.36,.44,h,20),x,1.3+h/2,z),at(box(1.15,.35,1.15),x,1.3+h,z),at(box(1.1,.4,1.1),x,1.5,z));bulb(x,1.75+h,z,2.2)}add(merge(g),mat('#a08060',{gloss:.2,em:'#0a0503'}))}},
 sphere(){ // Sphere : la coupole entière est un écran
  add(new T.SphereGeometry(46,96,64),pat('vec3 d=normalize(p-vec3(0.,-4.,4.));float an=atan(d.x,-d.z),el=asin(clamp(d.y,-1.,1.));float rd=acos(clamp(-d.z*.93+d.y*.37,-1.,1.));float ph=atan(d.x,d.y*.93+d.z*.37);float k=.35+.9*wash;float w=rd*5.-t*1.1;float sp=sin(ph*6.+w*.9+sin(rd*3.-t*.4)*1.4);float l=pow(.5+.5*sp,5.);vec3 c=mix(a,b,.5+.5*sin(rd*2.2-t*.7+ph*2.));float in_=smoothstep(.12,.5,rd);o=c*l*k*.95*in_;float gr=pow(.5+.5*sin(w*3.2),22.);o+=mix(c,vec3(1.),.35)*gr*.5*k*in_*(.35+.65*l);float ry=pow(.5+.5*cos(ph*24.),60.);o+=mix(b,vec3(1.),.4)*ry*.28*k*in_;vec2 g=vec2(ph*26./6.283*3.,rd*17.-t*.9*3.);vec2 i=floor(g);float s=hs(mod(i,vec2(78.,997.)));vec2 f=fract(g)-.5;o+=vec3(1.,.95,1.)*step(.84,s)*smoothstep(.2,.0,length(f*vec2(1.,.45)))*(.35+.9*wash)*smoothstep(.1,.9,rd);o+=c*.02;vec2 px=abs(fract(vec2(an,el)*210.)-.5);o*=.8+.4*smoothstep(.5,.2,max(px.x,px.y));',{side:T.BackSide}),0,-4,4);
  const st=pat('o=vec3(.012,.012,.02)*(.6+.6*fract(p.y*1.6))+(a+b)*.006*wash;');seats(21,27,2,8,st,-2,.5,1);dots={n:low?900:1800,R:[[21,27,2,8]],cz:-2,sp:1,sz:1.5}}
 };
 (DECO[room.d]||DECO.theatre)();
 // ampoules
 if(bulbs.length){const g=new T.BufferGeometry,n=bulbs.length/4,P=new Float32Array(n*3),S=new Float32Array(n);for(let i=0;i<n;i++){P.set(bulbs.slice(i*4,i*4+3),i*3);S[i]=bulbs[i*4+3]}g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('s',new T.BufferAttribute(S,1));
  const m=new T.ShaderMaterial({uniforms:{...U,map:{value:gt},px:{value:800},col:{value:C(room.s==='g'||room.s==='m'?'#cfe0ff':'#ffb45e')}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute float s;uniform float px,t,house,wash;varying float b;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=max(px*s/-m.z,1.5);float i=position.x*3.+position.y*5.+position.z;b=.28+.25*sin(t*2.2-i*.9)*wash+house*.9;gl_Position=projectionMatrix*m;}`,fragmentShader:`uniform sampler2D map;uniform vec3 col;varying float b;void main(){gl_FragColor=vec4(col*texture2D(map,gl_PointCoord).a*b*1.5,1.);}`});sc.add(new T.Points(g,m));U.px=m.uniforms.px}

 /* ===== public : 10 silhouettes humaines × 4 poses (repos, élan, bras levés, téléphone), normales dans R et V ===== */
 const zc=room.cam[1],PH=[[0.679, 0.746], [0.657, 0.718], [0.676, 0.767], [0.668, 0.712], [0.699, 0.76], [0.669, 0.712], [0.691, 0.738], [0.662, 0.703], [0.686, 0.766], [0.676, 0.708]];
 const at_=new T.TextureLoader().load(o.atlas||'img/public.webp',()=>{api.ready=1});at_.generateMipmaps=true;at_.minFilter=T.LinearMipmapLinearFilter;at_.anisotropy=4;at_.premultiplyAlpha=false;
 const CV=`attribute vec4 rnd,pos;uniform float t,hands,jump,phones,fill;
  void pick(out float f0,out float f1,out float m,out float up,out float ph){up=smoothstep(rnd.x-.04,rnd.x+.04,hands);ph=step(rnd.y,phones)*(1.-step(.5,up));float clap=step(4.5,pos.w)*(1.-step(5.5,pos.w))+step(8.5,pos.w);float b=sin(t*mix(6.44,12.88,clap)+rnd.w*1.5);f0=0.;f1=0.;m=0.;
   if(ph>.5){f0=f1=3.;}else if(up>.02){if(up<.98){f0=step(.5,up);f1=f0+1.;m=fract(min(up,.999)*2.);m=smoothstep(.2,.8,m);}else{f0=1.;f1=2.;m=smoothstep(-.35,.25,b);}}}
  vec4 place(vec2 q){float s=pos.z;vec3 c=vec3(pos.x,0.,pos.y);float on=smoothstep(rnd.z-.03,rnd.z+.03,fill);float up=smoothstep(rnd.x-.04,rnd.x+.04,hands);
   float j=abs(sin(t*6.44*.5+rnd.w*1.1))*.17*jump*(.25+.75*up);c.y+=j-(1.-on)*2.4;c.x+=sin(t*1.3+rnd.w*6.28)*.025+(1.-on)*sign(pos.x)*1.2;vec3 f=cameraPosition-c;f.y=0.;f=normalize(f);vec3 r=vec3(f.z,0.,-f.x);float lean=sin(t*3.22+rnd.w*6.28)*.03*(.4+jump);return vec4(c+(r*(q.x+lean*(q.y-.8))+vec3(0.,q.y,0.))*s,1.);}`;
 const crowdM=new T.ShaderMaterial({uniforms:{...U,map:{value:at_}},defines:{GAIN:(room.gain||1).toFixed(2),ZK:(14/zc).toFixed(3)},transparent:true,depthWrite:false,vertexShader:CV+`varying vec2 u0,u1;varying vec3 p,rx;varying float mm,al,vy;void main(){vy=uv.y;float h=fract(rnd.w*13.7);rx=h<.3?vec3(.12,.12,.15):h<.5?vec3(1.9,1.85,1.75):h<.62?vec3(1.2,.25,.2):h<.74?vec3(.25,.45,1.1):h<.84?vec3(1.3,.95,.35):h<.92?vec3(.5,.5,.52):vec3(.35,.8,.55);float f0,f1,up,ph;pick(f0,f1,mm,up,ph);vec2 q=uv;float fl=step(.5,fract(rnd.w*7.))*(1.-ph);q.x=mix(q.x,1.-q.x,fl);al=1.-2.*fl;float i0=pos.w*4.+f0,i1=pos.w*4.+f1;u0=(vec2(mod(i0,8.),4.-floor(i0/8.))+q)/vec2(8.,5.);u1=(vec2(mod(i1,8.),4.-floor(i1/8.))+q)/vec2(8.,5.);vec4 w=place(vec2((uv.x-.5)*1.283,.8+uv.y*1.54));p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform sampler2D map;uniform vec3 a,b,led;uniform float wash,house;varying vec2 u0,u1;varying vec3 p,rx;varying float mm,al,vy;
  void main(){vec3 cl_=rx;vec4 x=texture2D(map,u0),y=texture2D(map,u1);vec4 s=mix(x,y,mm);s.a*=1.-smoothstep(.962,.985,vy);if(s.a<.02)discard;vec2 n=mix(x.rg*x.a,y.rg*y.a,mm)/max(s.a,.01)*2.-1.;n.x*=al;float alb=s.b;float cf=1.-smoothstep(.04,.13,abs(s.b-.5));vec3 tint=mix(vec3(1.,.9,.82),cl_,cf);n*=min(1.,1./max(length(n),.001)*.999);vec3 E=normalize(cameraPosition-p),r=normalize(vec3(E.z,0.,-E.x)),up=cross(E,r);vec3 N=normalize(r*n.x+up*n.y+E*sqrt(max(0.,1.-dot(n,n))));
   vec3 S=normalize(vec3(-p.x*.8,7.5-p.y,-5.-p.z));float nl=dot(N,S);float w=smoothstep(-.45,.75,nl);float rim=pow(1.-max(dot(N,E),0.),2.2);vec3 c=mix(a,b,smoothstep(-4.5,4.5,p.x+N.x*3.));
   float ds=GAIN/(1.+.03*pow(max(p.z*ZK+1.,0.),1.3));float top=smoothstep(.1,.95,N.y);float al2=.45+.75*alb;
   vec3 o=(c*wash*1.5+led*1.15)*(w*rim*2.7+w*w*w*.07+top*rim*.5+top*.07+cf*(w*w*.16+top*.1))*al2*ds*tint;o+=vec3(1.,.7,.42)*house*alb*tint*(.07+.2*max(N.y*.6+.4,0.));
   float fog=smoothstep(10.,0.,p.z);o=mix(o,c*wash*.13+led*.06,fog*.5);gl_FragColor=vec4(o+.0012,s.a*smoothstep(.5,1.4,length(cameraPosition-p)));}`});
 const list=[];{const zmax=zc-1.55;let z=1.2,row=0;while(z<zmax){const half=Math.min(room.cw,1.2+(zc-z)*(innerWidth>innerHeight?.8:.43))+.5,step=mix(.5,.62,cl(z/zmax));for(let x=-half+(row%2)*step/2;x<half;x+=step){const near=z>zc-3.6;if(near&&Math.abs(x)<.42)continue;list.push([x+rr(-.11,.11),z+rr(-.14,.14),rr(.93,1.08),R()*10|0])}z+=mix(.58,.8,cl(z/zmax));row++}list.sort((a,b)=>a[1]-b[1])}
 {const n=list.length,P=new Float32Array(n*4),Q=new Float32Array(n*4),h=new Float32Array(n*2);list.forEach((p,i)=>{P.set(p,i*4);Q.set([rr(.05,.95),R(),Math.max(0,R()*.94-(p[1]<4?.35:0)),R()],i*4);h.set(PH[p[3]],i*2)});
  const mk=(g,m,ro)=>{const q=new T.InstancedBufferGeometry;q.index=g.index;q.attributes.position=g.attributes.position;q.attributes.uv=g.attributes.uv;q.setAttribute('pos',new T.InstancedBufferAttribute(P,4));q.setAttribute('rnd',new T.InstancedBufferAttribute(Q,4));q.setAttribute('hp',new T.InstancedBufferAttribute(h,2));q.instanceCount=n;const e=new T.Mesh(q,m);e.frustumCulled=false;e.renderOrder=ro;sc.add(e)};
  mk(new T.PlaneGeometry(1,1),crowdM,5);
  mk(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:{...U,map:{value:lt},k:ledM.uniforms.k},transparent:true,depthWrite:false,vertexShader:CV+`attribute vec2 hp;varying vec2 u;void main(){u=uv;float f0,f1,m,up,ph;pick(f0,f1,m,up,ph);vec2 q=vec2((hp.x-.5)*1.283,.8+hp.y*1.54)+vec2(-.01,.045);vec2 d=(uv-.5)*vec2(.088,.17);float a=.06;d=mat2(cos(a),sin(a),-sin(a),cos(a))*d;vec4 w=place(q+d);gl_Position=ph>.5?projectionMatrix*viewMatrix*w:vec4(2.,2.,2.,1.);}`,
   fragmentShader:`uniform sampler2D map;uniform float k;varying vec2 u;void main(){vec2 q=abs(u-.5);float e=step(q.x,.43)*step(q.y,.46);vec2 v=(u-.5)*vec2(.62,1.25)+vec2(.5,.48);vec3 c=texture2D(map,clamp(v,0.,1.)).rgb*step(abs(v.y-.5),.5);c=c*c*k*1.5+vec3(.16,.19,.24);gl_FragColor=vec4(mix(vec3(.01),c,e),1.);}`}),6)}
 add(new T.PlaneGeometry(80,80),mat('#08080a'),0,0,20,-Math.PI/2);
 // nuée de lumières dans les gradins
 if(dots){const n=dots.n,P=new Float32Array(n*3),S=new Float32Array(n),Q=dots.R;for(let i=0;i<n;i++){const q=Q.length>1&&R()<.68?Q[1]:Q[0],f=R(),a=Math.PI*1.5+(R()-.5)*Math.PI*dots.sp,ra=mix(q[0],q[1],f),y=mix(q[2],q[3],f);P.set([Math.cos(a)*ra,y+.4,Math.sin(a)*ra+dots.cz],i*3);S[i]=R()}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('s',new T.BufferAttribute(S,1));const m=new T.ShaderMaterial({uniforms:U,defines:{SZ:dots.sz.toFixed(1)},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute float s;uniform float t,phones,fill,wash;varying float b;varying vec3 c;uniform vec3 a;void main(){vec4 m=modelViewMatrix*vec4(position,1.);float tw=step(.985,sin(t*1.7+s*900.)*.5+.5)*(.2+wash);float ph=step(s,phones*.9)*(.5+.5*sin(t*.8+s*40.));b=(.05+tw+ph)*step(fract(s*7.3),fill*1.1);c=mix(a*.7+.3,vec3(1.),step(.1,tw+ph));gl_PointSize=SZ*(1.+1.3*step(.1,tw+ph));gl_Position=projectionMatrix*m;}`,fragmentShader:`varying float b;varying vec3 c;void main(){gl_FragColor=vec4(c*b*1.5*smoothstep(.5,.1,length(gl_PointCoord-.5)),1.);}`});sc.add(new T.Points(g,m))}

 /* confettis */
 const CN=low?260:520,cg=new T.PlaneGeometry(.11,.07),cm=new T.ShaderMaterial({uniforms:{...U,t0:{value:-99}},side:T.DoubleSide,vertexShader:`attribute vec4 r1,r2;uniform float t,t0;varying vec3 c;varying float l;mat3 rx(float a){float s=sin(a),c=cos(a);return mat3(1,0,0,0,c,s,0,-s,c);}mat3 rz(float a){float s=sin(a),c=cos(a);return mat3(c,s,0,-s,c,0,0,0,1);}
  void main(){float e=t-t0-r2.w*.5;c=r2.xyz;float g=1.-exp(-e*2.2);vec3 v=vec3((r1.x-.5)*9.,7.+r1.y*6.,2.+r1.z*9.);vec3 o=vec3(r1.x>.5?4.6:-4.6,1.6,.3)+vec3((r1.x>.5?-1.:1.)*abs(v.x)*g,v.y*g*1.25,v.z*g);o.y-=max(e-.5,0.)*(.95+r1.w*.7);o.x+=sin(e*1.6+r1.w*20.)*.5*min(e,1.);mat3 m=rx(e*(4.+r1.w*6.))*rz(e*(2.+r1.y*5.));vec3 n=m*vec3(0,0,1);l=.35+.65*abs(n.z);vec3 q=o+m*position;if(e<0.||o.y<0.)q=vec3(0,-50,0);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
  fragmentShader:`uniform float wash,house;varying vec3 c;varying float l;void main(){gl_FragColor=vec4(c*l*(.5+wash*.8),1.);}`});
 {const g=new T.InstancedBufferGeometry;g.index=cg.index;g.attributes.position=cg.attributes.position;const a=new Float32Array(CN*4),b=new Float32Array(CN*4),pal=[A,B,C('#ffd36b'),C('#ffffff'),W3];for(let i=0;i<CN;i++){a.set([R(),R(),R(),R()],i*4);const c=pal[i%5];b.set([c.r,c.g,c.b,R()],i*4)}g.setAttribute('r1',new T.InstancedBufferAttribute(a,4));g.setAttribute('r2',new T.InstancedBufferAttribute(b,4));g.instanceCount=CN;const m=new T.Mesh(g,cm);m.frustumCulled=false;sc.add(m)}

 /* ===== post-traitement : halo, grain, vignette, ACES ===== */
 const qs=new T.Scene,qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2));qs.add(qm);qm.frustumCulled=false;
 const VS=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,HF={type:T.HalfFloatType,depthBuffer:false};
 const dn=new T.ShaderMaterial({uniforms:{m:{value:null},px:{value:new T.Vector2},th:{value:0}},vertexShader:VS,fragmentShader:`uniform sampler2D m;uniform vec2 px;uniform float th;varying vec2 u;void main(){vec3 c=texture2D(m,u+px*vec2(-1,-1)).rgb+texture2D(m,u+px*vec2(1,-1)).rgb+texture2D(m,u+px*vec2(-1,1)).rgb+texture2D(m,u+px*vec2(1,1)).rgb+texture2D(m,u).rgb*4.;c/=8.;c=min(c,vec3(6.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th*.35,th*1.6,l);}gl_FragColor=vec4(c,1.);}`}),
 up=new T.ShaderMaterial({uniforms:{m:{value:null},px:{value:new T.Vector2},k:{value:1}},vertexShader:VS,blending:T.AdditiveBlending,transparent:true,depthTest:false,fragmentShader:`uniform sampler2D m;uniform vec2 px;uniform float k;varying vec2 u;void main(){vec3 c=texture2D(m,u+px*vec2(-1,0)).rgb+texture2D(m,u+px*vec2(1,0)).rgb+texture2D(m,u+px*vec2(0,1)).rgb+texture2D(m,u+px*vec2(0,-1)).rgb;c*=2.;c+=texture2D(m,u+px*vec2(-1,-1)).rgb+texture2D(m,u+px*vec2(1,-1)).rgb+texture2D(m,u+px*vec2(-1,1)).rgb+texture2D(m,u+px*vec2(1,1)).rgb;gl_FragColor=vec4(c/12.*k,1.);}`}),
 fin=new T.ShaderMaterial({uniforms:{m:{value:null},b:{value:null},t:U.t,fl:{value:0},dk:{value:0},ex:{value:1.05}},vertexShader:VS,fragmentShader:`uniform sampler2D m,b;uniform float t,fl,dk,ex;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}vec3 ac(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec2 d=u-.5;vec3 c;c.r=texture2D(m,u+d*.0022).r;c.g=texture2D(m,u).g;c.b=texture2D(m,u-d*.0022).b;vec3 bl=texture2D(b,u).rgb;c+=bl*.46;c*=ex;c+=fl*(.25+bl);c*=1.-dot(d*vec2(1.,.8),d*vec2(1.,.8))*1.15;c=ac(c);c=pow(c,vec3(1./2.2));c+=(h(u*900.+fract(t)*7.)-.5)*.035;c*=1.-dk;gl_FragColor=vec4(c,1.);}`});
 let rt,mp=[],W=1,H=1;const pass=(m,t)=>{qm.material=m;r.setRenderTarget(t);r.render(qs,qc)};
 function size(w,h,d){r.setPixelRatio(1);W=Math.round(w*d);H=Math.round(h*d);r.setSize(W,H,false);rt&&rt.dispose();mp.forEach(x=>x.dispose());rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:low?0:(o.samples??4)});mp=[];let a=W,b=H;for(let i=0;i<5;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);mp.push(new T.WebGLRenderTarget(a,b,HF))}
  cam.aspect=w/h;const por=w/h<1;cam.fov=por?60:46;cam.updateProjectionMatrix();if(U.px)U.px.value=H*1.1}
 const ax=V(0,0,0),vw=V(0,0,0),look=V(0,0,0),cp=V(0,0,0);let sx=0,syy=0,px=0,py=0,push=0,pushT=0;
 Object.assign(api,{st,tg,U,cam,cm,ledM,lc,lx,lt,room,r,
  tilt(x,y){px=x;py=y},push(v,now){pushT=v;if(now)push=v},confetti(){cm.uniforms.t0.value=U.t.value},flash(v=1){st.flash=v},glitch(v){ledM.uniforms.gli.value=v},
  set(x,now){Object.assign(tg,x);if(now)Object.assign(st,x)},size,
  frame(t,dt){U.t.value=t;const e=1-Math.exp(-dt*4.2),e2=1-Math.exp(-dt*1.4);for(const k in tg)if(k!=='flash')st[k]=mix(st[k],tg[k],k==='fill'||k==='house'?e2:e);st.flash*=Math.exp(-dt*3.4);
   const bt=api.kick==null?Math.pow(1-(t*2.05%1),3):api.kick;U.beat.value=bt;const pul=mix(1,.72+.5*bt,st.sweep);
   U.wash.value=st.wash*pul+st.flash*.8;U.hands.value=st.hands;U.jump.value=st.jump;U.phones.value=st.phones;U.fill.value=st.fill;U.house.value=st.house;const wm=st.warm;U.a.value.copy(A).lerp(C('#ffb347'),wm);U.b.value.copy(B).lerp(C('#ff8a3d'),wm);
   ledM.uniforms.k.value=st.led;U.led.value.copy(api.avg||C('#888')).multiplyScalar(st.led);ledM.uniforms.gli.value*=Math.exp(-dt*1.5);
   for(const b of beams){const g=b.g,ph=b.i*.55+b.row*1.3,sw=Math.sin(t*.9*(.5+st.sweep)+ph)*st.sweep;let on=1;if(b.row===2){g.rotation.set(Math.PI-.10-.12*sw,0,(b.x>0?1:-1)*(.12+.42*st.spread)+sw*.16);on=.7}else{g.rotation.set(-.42+.34*sw+(b.row?.16:0)-st.spread*.14,0,b.u*(.16+st.spread*.62)+Math.cos(t*.7*(.5+st.sweep)+ph)*.16*st.sweep)}
    const k=(b.row<2?mix(1,cl((Math.abs(b.u)-.15)/.5)*.9+.1,st.clear):1)*st.beam*on*(.55+.45*Math.sin(t*2.4*st.sweep+ph*2)*st.sweep)*pul+st.flash*.9;ax.set(0,-1,0).applyEuler(g.rotation);vw.copy(cam.position).sub(g.position).normalize();b.m.uniforms.k.value=k*cl((1-Math.abs(ax.dot(vw)))/.3-.15);b.m.uniforms.c.value.copy(b.i%2?U.b.value:U.a.value);const s=.35+k*(b.row===2?1:1.5);b.s.scale.set(s,s,1);b.s.material.color.copy(b.m.uniforms.c.value).lerp(C('#fff'),.45).multiplyScalar(cl(k)*.9)}
   push=mix(push,pushT,1-Math.exp(-dt*1.8));sx=mix(sx,px,e2);syy=mix(syy,py,e2);const [cy,cz]=room.cam,por=cam.aspect<1;cp.set(sx*.9+Math.sin(t*.21)*.16,cy+syy*.35+Math.sin(t*.33)*.05,cz-push*3+(por?0:-1));cam.position.copy(cp);look.set(sx*.2,(por?sy-2.1:sy-1.2)+push*.5,-4);cam.lookAt(look);cam.rotation.z+=Math.sin(t*.27)*.004;
   r.setRenderTarget(rt);r.render(sc,cam);let src=rt;for(let i=0;i<5;i++){dn.uniforms.m.value=src.texture;dn.uniforms.px.value.set(1/src.width,1/src.height);dn.uniforms.th.value=i?0:.8;pass(dn,mp[i]);src=mp[i]}
   r.autoClear=false;for(let i=4;i>0;i--){up.uniforms.m.value=mp[i].texture;up.uniforms.px.value.set(1/mp[i].width,1/mp[i].height);up.uniforms.k.value=.95;pass(up,mp[i-1])}r.autoClear=true;
   fin.uniforms.m.value=rt.texture;fin.uniforms.b.value=mp[0].texture;fin.uniforms.fl.value=st.flash*.22;fin.uniforms.dk.value=st.dark;pass(fin,null)},
  dispose(){try{r.forceContextLoss()}catch(e){}r.dispose();rt&&rt.dispose();mp.forEach(x=>x.dispose());sc.traverse(x=>{x.geometry&&x.geometry.dispose();x.material&&x.material.dispose&&x.material.dispose()})}});
 return api}
export {T,C,cl,mix};
