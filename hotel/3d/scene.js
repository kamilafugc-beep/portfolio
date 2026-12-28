// L'hôtel en 3D (three.js r124, encore en ES5 et compatible WebGL 1).
// Géométrie, lumière et reflets sont calculés à l'avance dans Blender (dossier 3d des sources) :
// l'appareil n'a plus qu'à afficher des surfaces déjà éclairées.
window.Hotel=function(toile,D,pret){
 var T=window.THREE,PI=Math.PI,V=function(a){return new T.Vector3(a[0],a[1],a[2])};
 var S=T.ShaderChunk;
 if(!S.hotel){S.hotel=1;
  // La lumière cuite remplace la lumière ambiante ; elle assombrit aussi les reflets dans les recoins
  S.lights_fragment_maps=S.lights_fragment_maps.replace(/iblIrradiance \+= getLightProbeIndirectIrradiance\([^;]*;/,'')+'\n#if defined(USE_LIGHTMAP)&&defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)\n float ombreR=clamp(dot(lightMapTexelToLinear(texture2D(lightMap,vUv2)).rgb,vec3(.33))*lightMapIntensity*2.4,.12,1.);radiance*=ombreR;\n #ifdef DORE\n radiance=pow(radiance*1.02,vec3(1.5));\n #endif\n#endif\n';
  // Rendu des couleurs « AgX », le même que dans Blender
  S.tonemapping_pars_fragment=S.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
   'vec3 CustomToneMapping(vec3 c){c*=toneMappingExposure;c=mat3(.842479062,.0423282422,.0423756549,.0784336,.878468636,.0784336,.0792237451,.0791661275,.879142974)*c;c=clamp((log2(max(c,vec3(1e-10)))+12.47393)/16.5,0.,1.);vec3 a=c*c,b=a*a;c=15.5*b*a-40.14*b*c+31.96*b-6.868*a*c+.4298*a+.1191*c-.00232;c=pow(max(c,vec3(0.)),vec3(1.27));float l=dot(c,vec3(.2126,.7152,.0722));c=l+(c-l)*1.14;c=mat3(1.196879005,-.0528968518,-.0529716355,-.0980208811,1.15190313,-.0980434501,-.0990297441,-.0989611768,1.151073673)*c;return pow(clamp(c,0.,1.),vec3(2.2));}');
 }
 var rendu=new T.WebGLRenderer({canvas:toile,antialias:true,powerPreference:'high-performance'});
 rendu.outputEncoding=T.sRGBEncoding;rendu.toneMapping=T.CustomToneMapping;rendu.toneMappingExposure=1.55;
 var scene=new T.Scene(),monde=new T.Group(),cam=new T.PerspectiveCamera(42,1,.05,160),pmrem=new T.PMREMGenerator(rendu),charge=new T.TextureLoader();scene.add(monde);scene.background=new T.Color(0xe9e4dc);
 var aniso=Math.min(8,rendu.capabilities.getMaxAnisotropy());
 function lin(h){return new T.Color(h).convertSRGBToLinear()}
 var textures={};
 function texture(n,rep,brute){if(textures[n])return textures[n];var t=charge.load(D+n+'.jpg',demande);if(!brute)t.encoding=T.sRGBEncoding;t.anisotropy=aniso;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return textures[n]=t}
 // Matières : couleur (linéaire), rugosité, métal, image, taille de l'image en mètres, relief
 var MAT={pierre:[.80,.78,.74,.9,0,'pierre',1.7],enduit:[.83,.80,.75,.9],laque:[.86,.84,.80,.42],marbre:[1,1,1,.16,0,'marbre',2.2],sol:[1,1,1,.3,0,'sol',2.6],dalle:[1,1,1,.3,0,'dalle',2.7],travertin:[.94,.955,1.0,.55,0,'travertin',2.4],
  or:[.95,.655,.345,.22,1],noyer:[.95,.95,.95,.38,0,'noyer',1.1],chene:[1,1,1,.42,0,'chene',2.4],boucle:[.82,.78,.71,1,0,0,.55,'r-boucle',.012],caramel:[.36,.185,.085,.72,0,0,.5,'r-cuir',.004],noir:[.022,.02,.019,.36],ivoire:[.86,.82,.74,.24],lin:[.82,.78,.71,.95,0,0,.22,'r-lin',.003],
  feuille:[.10,.155,.055,.6],olive:[.22,.265,.15,.65],terre:[.06,.045,.035,1],pave:[1,1,1,.75,0,'pave',1.5],zinc:[.36,.39,.42,.6],camel:[.52,.33,.17,.95],gris:[.35,.33,.31,.95],papier:[.88,.86,.81,.8],pampa:[.68,.56,.41,1],tapis:[.74,.68,.59,1,0,0,.6,'r-boucle',.012],argent:[.92,.91,.89,.09,1],livre1:[.55,.44,.32,.8],livre2:[.78,.74,.67,.8],livre3:[.16,.13,.11,.8]};
 var LUEUR={lampe:[1,.86,.66,3.2],bande:[1,.90,.76,3.4],abat:[1,.84,.62,1.25],braise:[1,.36,.06,1.5]};
 var V3='1',zones={},parts={},videos={},cibles=[];
 var PIVOT={porteG:[-1.1,0,-.2],porteD:[1.1,0,-.2],aiguille:[0,3.19,-8.9],combine:[-3.37,1.36,-6.91]};
 function matiere(z,n){
  var k=z.m[n];if(k)return k;
  if(z.n==='salon'&&n==='argent')n='img:tableau';
  if(n.indexOf('img:')===0){
   var i=n.slice(4),t=texture('i-'+i);k=new T.MeshBasicMaterial({map:t,toneMapped:false,color:z.n==='rue'?0xf2efea:0xffffff});
  }else if(LUEUR[n]){var l=LUEUR[n];k=new T.MeshBasicMaterial({color:new T.Color(l[0]*l[3],l[1]*l[3],l[2]*l[3])})}
  else if(n==='verre'||n==='cristal')k=new T.MeshStandardMaterial({color:0x000000,roughness:.03,metalness:0,envMap:z.env,envMapIntensity:n==='verre'?5:9,transparent:true,opacity:n==='verre'?.16:.2,depthWrite:false,side:T.DoubleSide});
  else{
   var a=MAT[z.n==='rooftop'&&n==='sol'?'pierre':(z.n==='spa'&&n==='sol')?'dalle':n],o={roughness:a[3],metalness:a[4]||0,lightMap:z.lum,lightMapIntensity:z.M*(z.n==='rue'?1.22:1.08),envMap:z.env,envMapIntensity:z.n==='rue'&&a[4]?11:6};
   o.color=new T.Color(a[0],a[1],a[2]);if(a[5])o.map=texture(a[5],true);if(a[7]){o.bumpMap=texture(a[7],true,true);o.bumpScale=a[8]}
   if(/feuille|olive|pampa|lin|rideau|camel/.test(n))o.side=T.DoubleSide;
   k=new T.MeshStandardMaterial(o);if(a[4])k.defines.DORE='';k.taille=a[6]||1;
   if(n==='sol'||n==='chene'){
    var f=n==='sol'?(z.n==='rooftop'?.10:.34):.17;k.sol=true;
    k.onBeforeCompile=function(s){s.uniforms.reflet=reflet.u;s.uniforms.ecran=reflet.e;s.uniforms.forceR=reflet.f;
     s.fragmentShader='uniform sampler2D reflet;uniform vec2 ecran;uniform float forceR;\n'+s.fragmentShader.replace('#include <dithering_fragment>','vec2 q=gl_FragCoord.xy/ecran;vec2 p=vec2(1.6,2.6)/ecran;vec3 rf=texture2D(reflet,q).rgb*.28+(texture2D(reflet,q+p).rgb+texture2D(reflet,q-p).rgb+texture2D(reflet,q+vec2(p.x,-p.y)).rgb+texture2D(reflet,q+vec2(-p.x,p.y)).rgb)*.18;float fr=pow(1.-clamp(dot(normalize(vViewPosition),normalize(vNormal)),0.,1.),3.);gl_FragColor.rgb=mix(gl_FragColor.rgb,rf,forceR*('+f.toFixed(2)+'+fr*.42));')};
    k.customProgramCacheKey=function(){return'sol'+f};
   }
  }
  return z.m[n]=k;
 }
 // Reflet du sol : la pièce est dessinée une seconde fois, tête en bas, à demi-taille
 var reflet={u:{value:null},e:{value:new T.Vector2(1,1)},f:{value:1},c:null,actif:true};
 function fichier(u,type,f,echec){var x=new XMLHttpRequest();x.open('GET',u);x.responseType=type==='json'?'text':type;x.onload=function(){if(x.status>=200&&x.status<300)f(type==='json'?JSON.parse(x.responseText):x.response);else echec()};x.onerror=echec;x.send()}
 function zone(n,suite){
  var z=zones[n];if(z){if(z.ok)suite&&suite();else if(suite)z.att.push(suite);return}
  z=zones[n]={n:n,m:{},g:new T.Group(),att:suite?[suite]:[],ok:false};z.g.visible=false;monde.add(z.g);
  var info,bin,reste=4;
  function fin(){if(--reste)return;monte(z,info,bin);z.ok=true;z.g.visible=true;
   // Prépare les programmes graphiques tout de suite pour éviter un à-coup à l'ouverture des portes
   try{rendu.compile(scene,cam)}catch(e){}
   z.g.traverse(function(o){if(o.material&&o.material.map&&o.material.map.image)rendu.initTexture(o.material.map)});rendu.initTexture(z.lum);visibles();demande();var a=z.att;z.att=[];a.forEach(function(f){f()})}
  function rate(){if(z.rate)return;z.rate=true;monde.remove(z.g);if(zones[n]===z)delete zones[n];if((n===VUES[ici].z||n==='ascenseur'||n==='hall'||n==='rue')&&api.surEchec)api.surEchec(n)}
  fichier(D+n+'.json?v='+V3,'json',function(j){info=j;z.M=j.M;fin()},rate);fichier(D+n+'.txt?v='+V3,'arraybuffer',function(b){bin=b;fin()},rate);
  z.lum=charge.load(D+n+'-lum.jpg?v='+V3,fin,null,rate);z.lum.encoding=T.sRGBEncoding;z.lum.flipY=true;z.lum.anisotropy=2;
  var e=charge.load(D+n+'-env.jpg?v='+V3,function(){e.encoding=T.sRGBEncoding;e.mapping=T.EquirectangularReflectionMapping;z.env=pmrem.fromEquirectangular(e).texture;e.dispose();fin()},null,rate);
 }

 function monte(z,info,bin){
  info.f.forEach(function(f){
   var v=f.v,s=new Uint16Array(bin,f.o,v*10),b=new Int8Array(bin,f.o,v*20),k=matiere(z,f.m),P=new Float32Array(v*3),N=new Int8Array(v*4),U=new Float32Array(v*2),W=f.c?new Uint16Array(v*2):null,i,j,g=new T.BufferGeometry(),e=1/(k.taille||1),pi=PIVOT[f.p]||[0,0,0];
   for(i=0;i<v;i++){for(j=0;j<3;j++){P[i*3+j]=s[i*10+j]/65535*f.ex[j]+f.mn[j]-pi[j];N[i*4+j]=b[i*20+8+j]}
    U[i*2]=(s[i*10+6]/65535*f.t[2]+f.t[0])*e;U[i*2+1]=(s[i*10+7]/65535*f.t[3]+f.t[1])*e;if(W){W[i*2]=s[i*10+8];W[i*2+1]=s[i*10+9]}}
   g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true));g.setAttribute('uv',new T.BufferAttribute(U,2));if(W)g.setAttribute('uv2',new T.BufferAttribute(W,2,true));
   g.setIndex(new T.BufferAttribute(new Uint16Array(bin,f.o+v*20,f.i),1));
   var m=new T.Mesh(g,k),d=z.g;if(f.p){d=parts[f.p];if(!d){d=parts[f.p]=new T.Group();d.position.set(pi[0],pi[1],pi[2]);d.base=d.position.clone();z.g.add(d)}}
   if(k.sol){m.sol=true;z.sols=(z.sols||[]).concat(m)}if(k.transparent)m.renderOrder=2;d.add(m);
  });
  (CADRES[z.n]||[]).forEach(function(c){var m=new T.Mesh(new T.PlaneBufferGeometry(.27,.27),new T.MeshBasicMaterial({map:rond(),transparent:true,toneMapped:false,depthWrite:false}));m.position.set(c[1],c[2]+.3,c[3]+.05);m.renderOrder=3;z.g.add(m)});
  if(z.n==='rooftop')ciel(z);
 }
 function dessin(l,h,f){var c=document.createElement('canvas');c.width=l;c.height=h;f(c.getContext('2d'),l,h);var t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
 var leRond;function rond(){return leRond||(leRond=dessin(128,128,function(c){c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=9;c.fillStyle='#fff';c.beginPath();c.arc(64,64,50,0,7);c.fill();c.shadowBlur=0;c.fillStyle='#221d1a';c.beginPath();c.moveTo(52,42);c.lineTo(52,86);c.lineTo(88,64);c.fill()}))}
 function ciel(z){var t=dessin(64,512,function(c){var g=c.createLinearGradient(0,0,0,512);[[0,'#8fa9c9'],[.42,'#c5cbd6'],[.62,'#f0d3bd'],[.75,'#f7c08f'],[.86,'#f3a873'],[1,'#dba284']].forEach(function(s){g.addColorStop(s[0],s[1])});c.fillStyle=g;c.fillRect(0,0,64,512)});
  var m=new T.Mesh(new T.CylinderBufferGeometry(120,120,110,48,1,true),new T.MeshBasicMaterial({map:t,side:T.BackSide,toneMapped:false}));m.position.set(0,26,-12);z.g.add(m)}

 // Cadres des vidéos : nom, x, bas, z, largeur, hauteur
 function rang(noms,pas,y,z,l,h){return noms.map(function(n,i){return[n,(i-(noms.length-1)/2)*pas,y,z,l,h]})}
 var CADRES={spa:rang(['asiam','butter','hask'],1.55,1.32,-17.96,.98,1.74),dressing:rang(['kossa','kway','dji','nike'],1.2,.88,-17.6,.94,1.67),restaurant:rang(['nolimit','nous','pitaya'],1.7,1.42,-17.96,.98,1.74),rooftop:rang(['athena','matcha','karaoke','bam'],1.3,.72,-17.13,.96,1.7)};
 // Vues : point visé, azimut, élévation, largeur et hauteur à faire tenir ; p = réglages en hauteur (téléphone)
 var VUES={
  facade:{z:'rue',c:[0,2.3,0],az:.0,el:-.03,l:7.6,h:5.1,p:{c:[.72,2.25,0],l:5.1,h:5.2}},
  hall:{z:'hall',c:[0,1.72,-8.6],az:0,el:0,l:8,h:4.9,p:{l:3.1,h:3.9},pan:2.45},
  propos:{z:'hall',c:[2.75,1.95,-8.9],az:-.12,el:.02,l:2.3,h:2.7},contact:{z:'hall',c:[-3.05,1.24,-6.85],az:.3,el:.2,l:1.7,h:1.15},offres:{z:'hall',c:[-2.03,1.3,-6.8],az:.02,el:.1,l:1.15,h:.85},videos:{z:'hall',c:[0,1.85,-8.9],az:0,el:0,l:3.4,h:3.3},
  spa:{z:'spa',c:[0,1.82,-17.9],az:0,el:.02,l:6.8,h:3.9,p:{l:2.55,h:3.0},pan:1.7},boucles:{z:'spa',c:[0,1.13,-17.6],az:.1,el:.16,l:1.3,h:.75},
  dressing:{z:'dressing',c:[0,1.68,-17.6],az:0,el:.02,l:7.2,h:4.1,p:{l:2.6,h:3.1},pan:1.95},
  restaurant:{z:'restaurant',c:[0,1.75,-17.9],az:0,el:.02,l:7.2,h:4.1,p:{l:2.7,h:3.3},pan:1.8},
  salon:{z:'salon',c:[0,1.55,-17.2],az:0,el:.02,l:7.2,h:4.1,p:{l:3.0,h:3.2},pan:1.6},marques:{z:'salon',c:[0,.86,-15.7],az:0,el:.62,l:1.15,h:.8},
  rooftop:{z:'rooftop',c:[0,1.75,-17.1],az:0,el:.0,l:7.4,h:4.3,p:{l:2.7,h:3.2},pan:2.1}};
 var ANCRES={propos:[2.75,1.28,-8.9],contact:[-3.36,1.62,-6.85],offres:[-2.03,1.56,-6.75],monter:[0,1.45,-9],boucles:[0,.86,-17.35],marques:[0,.62,-15.2]},ZANCRE={propos:'hall',contact:'hall',offres:'hall',monter:'hall',boucles:'spa',marques:'salon'},k;
 function cible(n,z,x,y,zz,l,h,e){var m=new T.Mesh(new T.BoxBufferGeometry(l,h,e),new T.MeshBasicMaterial());m.position.set(x,y,zz);m.name=n;m.zone=z;m.updateMatrixWorld();cibles.push(m)}
 cible('propos','hall',2.75,2.25,-8.9,1.4,1.95,.15);cible('contact','hall',-3.2,1.3,-6.8,1.0,.55,.6);cible('offres','hall',-2.03,1.3,-6.8,.42,.5,.3);cible('offres','hall',-2.75,2.2,-8.9,1.8,1.4,.2);cible('monter','hall',0,1.6,-9,2.3,3.2,.2);cible('facade','rue',0,0,0,.01,.01,.01);cible('hall','rue',0,1.8,0,2.8,3.6,.4);cible('hall','rue',2.62,1.75,.1,1.3,1.7,.2);cible('boucles','spa',0,1.1,-17.6,.7,.32,.4);cible('marques','salon',0,.8,-15.7,1.3,.7,1.1);
 for(k in CADRES)CADRES[k].forEach(function(c){cible('v:'+c[0],k,c[1],c[2]+c[5]/2,c[3],c[4]+.12,c[5]+.12,.12);ANCRES['v:'+c[0]]=[c[1],c[2]-.03,c[3]+.06];ZANCRE['v:'+c[0]]=k});

 var L=1,H=1,haut=false,libre={x:0,y:0,l:1,h:1},ici='facade',ou='rue',densite=Math.min(window.devicePixelRatio||1,2);
 var P={x:0,y:1.6,z:9,l:0,t:0,dx:0,dy:0},B={},dAz=0,dEl=0,dX=0,file=null,pas=null,anime=false,avant=0,enPause=false,lent=0,mesures=0,etage=null;
 var ouvert={porte:0,A:0,B:0,tel:0,cloche:0,aig:0},but={porte:0,A:0,B:0,tel:0,cloche:0,aig:0},sonne=0;
 var api={surImage:null,rendu:rendu,surEchec:null,zone:zone,noms:VUES};
 function reglage(v,k){var x=haut&&v.p&&v.p[k]!==undefined?v.p[k]:v[k];return k==='l'&&haut&&v.pan&&L/H>.6?x*1.65:x} // tablette : plus large que le téléphone
 // Position de la caméra pour que la vue tienne dans la partie libre de l'écran
 function pose(n){
  var v=VUES[n],c=reglage(v,'c'),t=2*Math.tan(cam.fov*PI/360),ppu=Math.min(libre.l/reglage(v,'l'),libre.h/reglage(v,'h')),d=H/(ppu*t),az=v.az+dAz,el=v.el+dEl,lim=v.z==='rue'?40:v.z==='hall'?-.8:-11.9;
  d=Math.min(d,(lim-c[2])/(Math.cos(az)*Math.cos(el)));
  return{x:c[0]+dX+Math.sin(az)*Math.cos(el)*d,y:Math.max(.3,c[1]+Math.sin(el)*d),z:c[2]+Math.cos(az)*Math.cos(el)*d,l:az,t:-el,dx:L/2-(libre.x+libre.l/2),dy:H/2-(libre.y+libre.h/2)};
 }
 api.taille=function(l,h,z){L=l;H=h;libre=z;haut=l/h<.8;cam.fov=haut?58:l/h<1.15?50:42;cam.aspect=l/h;rendu.setPixelRatio(densite);rendu.setSize(l,h,false);miroir();if(!file){P=pose(ici)}demande()};
 function miroir(){var l=Math.max(2,Math.round(L*densite*.5)),h=Math.max(2,Math.round(H*densite*.5));if(reflet.c)reflet.c.dispose();reflet.c=new T.WebGLRenderTarget(l,h,{encoding:T.sRGBEncoding,format:T.RGBFormat});reflet.c.texture.encoding=T.sRGBEncoding;reflet.u.value=reflet.c.texture;reflet.e.value.set(Math.floor(L*densite),Math.floor(H*densite))}
 function doux(t){return Math.max(0,Math.min(1,t*t*t*(t*(t*6-15)+10)))}
 function va(via,fin,duree){return{via:via,fin:fin,d:duree}}
 function attends(f){return{att:f}}
 function fais(f){return{f:f}}
 function pause(d){return{d:d}}
 function pret2(n){return attends(function(){return zones[n]&&zones[n].ok})}
 var CAB=[0,1.55,-9.72],DEVANT=[0,1.6,-6.6],RDC=[0,1.6,.6];
 var NUM={hall:0,spa:1,dressing:2,restaurant:3,salon:4,rooftop:5};
 function bornes(p){return{x:p[0],y:p[1],z:p[2],l:0,t:0,dx:0,dy:0}}
 function compte(a,b){var n=a,s=[];s.push(fais(function(){if(api.surEtage)api.surEtage(a,true)}));while(n!==b){n+=n<b?1:-1;(function(k){s.push(pause(.3),fais(function(){if(api.surEtage)api.surEtage(k,true);but.aig=k}))})(n)}s.push(pause(.35));return s}
 api.va=function(n,z,net){
  depart=null;temps=0;libre=z;n=VUES[n]?n:'facade';var de=ou,vers=VUES[n].z,s=[],memeVue=ici===n;ici=n;dAz=dEl=dX=0;
  but.tel=n==='contact'?1:0;
  if(net){file=null;pas=null;ou=vers;for(var k in but)ouvert[k]=but[k];but.porte=ouvert.porte=0;but.A=ouvert.A=but.B=ouvert.B=0;but.aig=ouvert.aig=NUM[vers]||0;if(api.surEtage)api.surEtage(NUM[vers]||0,false);charge2(vers,function(){if(ici===n){P=pose(n);visibles();demande()}});P=pose(n);visibles();demande();return}
  // La fin du trajet précédent est abandonnée : on repart d'où l'on est
  if(de===vers){s.push(va(null,n,memeVue?.6:1.25))}
  else{
   charge2(vers);
   if(de==='rue')s.push(pret2('hall'),fais(function(){but.porte=1}),pause(.35),va([[0,1.65,3],RDC,[0,1.62,-1.6]],vers==='hall'?n:DEVANT,vers==='hall'?3.1:3.4),fais(function(){ou='hall';if(vers!=='rue')but.porte=0}));
   if(vers!=='rue'&&vers!=='hall'){
    if(de==='hall')s.push(va(null,DEVANT,1.0));
    if(de==='cabine')s.push(fais(function(){but.A=but.B=0}),va(null,CAB,.7));else
    if(de==='hall'||de==='rue')s.push(pret2('ascenseur'),fais(function(){but.A=1}),pause(.55),va(null,CAB,1.5),fais(function(){but.A=0;ou='cabine'}),pause(.35));
    else s.push(fais(function(){but.B=1}),va([[0,1.6,-12.2]],CAB,1.7),fais(function(){but.B=0;ou='cabine'}),pause(.75));
    s=s.concat(compte(Math.round(ouvert.aig),NUM[vers]));
    s.push(pret2(vers),fais(function(){ou=vers;visibles();but.B=1;but.aig=NUM[vers];if(api.surEtage)api.surEtage(NUM[vers],false)}),pause(.5),va([[0,1.6,-11.9]],n,2.1),fais(function(){but.B=0}));
   }else if(de!=='rue'){
    if(de!=='hall')s=s.concat(de==='cabine'?[fais(function(){but.A=but.B=0}),va(null,CAB,.7)]:[fais(function(){but.B=1}),va([[0,1.6,-12.2]],CAB,1.7),fais(function(){but.B=0;ou='cabine'}),pause(.75)],compte(Math.round(ouvert.aig),0),[fais(function(){ou='hall';but.A=1;but.aig=0;visibles();if(api.surEtage)api.surEtage(0,false)}),pause(.45)],vers==='hall'?[va([DEVANT],n,2.2),fais(function(){but.A=0})]:[va(null,DEVANT,1.4),fais(function(){but.A=0})]);
    if(vers==='rue')s.push(fais(function(){but.porte=1}),va([[0,1.62,-1.6],RDC],n,3.0),fais(function(){but.porte=0;ou='rue'}));
   }
  }
  file=s;pas=null;visibles();demande();
 };
 // La cabine reste à charger tant qu'on n'a pas quitté le rez-de-chaussée
 var recents=[];
 function range(z){if(NUM[z]>0){recents=[z].concat(recents.filter(function(n){return n!==z}));recents.slice(3).forEach(function(n){var o=zones[n];if(!o||!o.ok)return;o.g.traverse(function(m){if(m.geometry)m.geometry.dispose()});for(var k in o.m)o.m[k].dispose();o.lum.dispose();o.env.dispose();monde.remove(o.g);for(k in parts)if(parts[k].parent===o.g)delete parts[k];delete zones[n]});recents=recents.slice(0,3)}}
 var SUITE={hall:'spa',spa:'dressing',dressing:'restaurant',restaurant:'salon',salon:'rooftop'};
 function charge2(z,f){range(z);zone(z,f);if(z==='rue')zone('hall');if(z!=='rue')zone('ascenseur')}
 api.tourne=function(dx,dy){if(file)return;var v=VUES[ici];if(haut&&v.pan){dX=Math.max(-v.pan,Math.min(v.pan,dX-dx*.0085))}else{var m=v.z==='rue'?.42:v.pan?.30:.38;dAz=Math.max(-m,Math.min(m,dAz-dx*.0028));dEl=Math.max(-.05,Math.min(.2,dEl+dy*.002))}demande()};
 api.occupe=function(){return !!file};
 api.touche=function(x,y){if(file)return;var r=new T.Raycaster();r.setFromCamera(new T.Vector2(x/L*2-1,1-y/H*2),cam);var i=r.intersectObjects(cibles.filter(function(c){return c.zone===ou}))[0];return i&&i.object.name};
 api.projette=function(n){if(file||ZANCRE[n]!==ou)return null;var p=V(ANCRES[n]).project(cam);return{x:(p.x+1)/2*L,y:(1-p.y)/2*H}};
 api.pause=function(b){enPause=b;if(!b)demande()};api.sonne=function(){if(ou==='hall'&&!file){sonne=1.3;demande()}};
 api.ou=function(){return ou};
 function visibles(){
  var z=P.z;for(var n in zones){var o=zones[n];if(!o.ok)continue;
   o.g.visible=n==='rue'?z>-1.2||ouvert.porte>.01&&false||z>-1.2:n==='hall'?(z>-9.2||ouvert.A>.01):n==='ascenseur'?(ou!=='hall'&&ou!=='rue'&&z>-11.8||ouvert.A>.01||ouvert.B>.01):(n===ou&&(z<-11.2||ouvert.B>.01))}
 }
 function bouge(){
  var o=ouvert,p=parts,v=sonne>0?Math.sin(avant*.06)*.05*Math.min(1,sonne*3):0,i;
  if(p.porteG){p.porteG.rotation.y=o.porte*1.5;p.porteD.rotation.y=-o.porte*1.5}
  [['A',o.A],['B',o.B]].forEach(function(a){var g=p['lift'+a[0]+'G'],d=p['lift'+a[0]+'D'];if(g){g.position.x=-.74*a[1];d.position.x=.74*a[1]}});
  if(p.aiguille)p.aiguille.rotation.z=PI/2-(o.aig+.5)/6*PI;
  if(p.combine){var c=p.combine;c.position.y=c.base.y+.12*o.tel+Math.abs(v)*.25;c.rotation.z=.3*o.tel+v}
  for(i=1;i<4;i++)if(p['cloche'+i]){p['cloche'+i].position.y=.26*o.cloche;}
 }
 function demande(){if(!anime&&!enPause){anime=true;requestAnimationFrame(image)}}
 var depart=null,temps=0;
 function mele(a,b,k){return a+(b-a)*k}
 function avance(dt){
  if(!file)return;
  while(file&&file.length){
   var s=file[0];
   if(s.f){s.f();file.shift();continue}
   if(s.att){if(!s.att())return;file.shift();continue}
   if(s.fin===undefined){temps+=dt;if(temps<s.d)return;temps=0;file.shift();continue}
   if(!depart){depart={};for(var c in P)depart[c]=P[c];temps=0;
    if(s.via)s.co=new T.CatmullRomCurve3([new T.Vector3(P.x,P.y,P.z)].concat(s.via.map(V)).concat([new T.Vector3()]),false,'centripetal')}
   temps+=dt;var f=typeof s.fin==='string'?pose(s.fin):bornes(s.fin),k=Math.min(1,temps/s.d),e=doux(k),q;
   if(s.co){s.co.points[s.co.points.length-1].set(f.x,f.y,f.z);s.co.needsUpdate=true;s.co.arcLengthDivisions=60;q=s.co.getPointAt(e);P.x=q.x;P.y=q.y;P.z=q.z;
    var u=doux(Math.min(1,e/.45)),w=doux(Math.max(0,(e-.55)/.45));['l','t'].forEach(function(c){P[c]=depart[c]*(1-u)+f[c]*w});P.dx=mele(depart.dx,f.dx,e);P.dy=mele(depart.dy,f.dy,e)}
   else for(c in P)P[c]=mele(depart[c],f[c],e);
   if(k<1)return;depart=null;temps=0;file.shift();
  }
  if(file&&!file.length){file=null;if(SUITE[ou]&&!zones[SUITE[ou]])zone(SUITE[ou]);if(api.surArrivee)api.surArrivee()}
 }
 function image(t){
  anime=false;var dt=avant?Math.min(.05,(t-avant)/1000):.016,reel=avant?t-avant:0,vif=false,k;avant=t;
  // Appareil lent : on retire d'abord le reflet du sol, puis la finesse, jamais la fluidité
  if(reel&&reel<400){mesures++;if(reel>42)lent++;if(mesures===30){if(lent>17){if(reflet.actif){reflet.actif=false;reflet.f.value=0}else if(densite>1){densite=Math.max(1,densite*.7);rendu.setPixelRatio(densite);rendu.setSize(L,H,false);reflet.e.value.set(Math.floor(L*densite),Math.floor(H*densite))}}mesures=lent=0}}
  if(file){vif=true;avance(dt)}
  if(!file){var f=pose(ici),e=1-Math.exp(-dt*6);for(k in P){var x=f[k]-P[k];if(Math.abs(x)>(k==='dx'||k==='dy'?.3:.0006)){P[k]+=x*e;vif=true}else P[k]=f[k]}}
  for(k in ouvert){var y=but[k]-ouvert[k];if(Math.abs(y)>.002){var g=k==='tel'||k==='cloche'?3.4:k==='aig'?6:2.9;ouvert[k]+=y*(1-Math.exp(-dt*g))+(k==='porte'||k==='A'||k==='B'?Math.sign2(y)*dt*.12:0);if((but[k]-ouvert[k])*y<0)ouvert[k]=but[k];vif=true}else ouvert[k]=but[k]}
  if(sonne>0){sonne-=dt;vif=true}
  dessine();
  if(vif&&!enPause){anime=true;requestAnimationFrame(image)}else avant=0;
 }
 Math.sign2=function(x){return x>0?1:-1};
 function dessine(){
  bouge();visibles();
  cam.position.set(P.x,P.y,P.z);cam.rotation.set(P.t,P.l,0,'YXZ');cam.setViewOffset(L,H,P.dx,P.dy,L,H);cam.updateMatrixWorld();
  var s=[],n;var rf=reflet.actif?Math.max(0,Math.min(1,(4-P.z)/3)):0;reflet.f.value=rf;if(rf&&reflet.c)for(n in zones)if(zones[n].ok&&zones[n].g.visible&&zones[n].sols)s=s.concat(zones[n].sols);
  if(s.length){
   s.forEach(function(m){m.visible=false});monde.scale.y=-1;monde.updateMatrixWorld(true);var fond=scene.background;
   rendu.setRenderTarget(reflet.c);rendu.render(scene,cam);rendu.setRenderTarget(null);
   monde.scale.y=1;monde.updateMatrixWorld(true);s.forEach(function(m){m.visible=true});
  }
  rendu.render(scene,cam);if(api.surImage)api.surImage();
 }
 api.dessine=dessine;api.demande=demande;api.P=function(){return P};api.fige=function(){file=null;ou=VUES[ici].z;P=pose(ici);for(var k in but)ouvert[k]=but[k];dessine()};
 api.zones=zones;
 zone('rue',pret);
 return api;
};
