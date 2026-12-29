// La coiffeuse en 3D (three.js r124, dernière série encore en ES5 et compatible WebGL 1).
// Toutes les mesures sont en unités de scène ; le dessus du meuble est à y = 0.
window.Coiffeuse=function(toile,pret){
 var T=window.THREE,V=function(x,y,z){return new T.Vector3(x,y,z)};
 var rendu=new T.WebGLRenderer({canvas:toile,antialias:true,powerPreference:'high-performance'});
 rendu.outputEncoding=T.sRGBEncoding;rendu.toneMapping=T.ACESFilmicToneMapping;rendu.toneMappingExposure=.9;
 rendu.shadowMap.enabled=true;rendu.shadowMap.type=T.PCFSoftShadowMap;rendu.shadowMap.autoUpdate=false;
 var scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,60),objets={},cibles=[];
 function teinte(h){return new T.Color(h).convertSRGBToLinear()}
 scene.background=teinte(0xe9e4dc);

 // Studio photo invisible : des panneaux lumineux qui se reflètent dans l'or et la laque
 (function(){
  var s=new T.Scene(),g=new T.BoxBufferGeometry(1,1,1);
  function p(x,y,z,l,h,e,c,i){var m=new T.Mesh(g,new T.MeshBasicMaterial({color:teinte(c).multiplyScalar(i)}));m.position.set(x,y,z);m.scale.set(l,h,e);m.lookAt(0,0,0);s.add(m)}
  s.background=teinte(0xd8d0c5);
  p(-5,4,4,3.4,4.5,.1,0xfffaf2,5);p(6,3,2,1.2,6,.1,0xfff4e6,5);p(0,8,0,5,5,.1,0xffffff,3);p(2.5,1,9,1.4,5,.1,0xa08c74,1);p(-1,1,9,3,4,.1,0xfff6e8,1.7);p(-7,0,-3,1,6,.1,0x7a6a58,1);p(0,-6,0,12,12,.1,0xb5a898,1);
  var f=new T.PMREMGenerator(rendu);scene.environment=f.fromScene(s,.025).texture;f.dispose();
 })();

 function mat(c,rug,met,plus){var o={color:teinte(c),roughness:rug,metalness:met||0},k;for(k in plus)o[k]=plus[k];return new T.MeshStandardMaterial(o)}
 var or=mat(0xecc88f,.3,1),orDoux=mat(0xe6c491,.42,1),laque=new T.MeshPhysicalMaterial({color:teinte(0xf3efe8),roughness:.5,clearcoat:.35,clearcoatRoughness:.35}),
  ivoire=new T.MeshPhysicalMaterial({color:teinte(0xf6f1e8),roughness:.3,clearcoat:.8,clearcoatRoughness:.12}),noir=mat(0x2b2624,.5),creme=mat(0xfffdf8,.45);
 function pose(geo,m,x,y,z,parent,sans){var o=new T.Mesh(geo,m);o.position.set(x||0,y||0,z||0);o.castShadow=!sans;o.receiveShadow=true;(parent||scene).add(o);return o}
 function groupe(x,y,z,parent){var g=new T.Group();g.position.set(x,y,z);(parent||scene).add(g);return g}
 // Boîte aux arêtes adoucies
 function boite(l,h,e,r,b){
  b=b===undefined?.012:b;r=Math.max(r,b+.001);var s=new T.Shape(),x=l/2-b,y=h/2-b,q=r-b;
  s.moveTo(-x+q,-y);s.lineTo(x-q,-y);s.absarc(x-q,-y+q,q,-Math.PI/2,0);s.lineTo(x,y-q);s.absarc(x-q,y-q,q,0,Math.PI/2);s.lineTo(-x+q,y);s.absarc(-x+q,y-q,q,Math.PI/2,Math.PI);s.lineTo(-x,-y+q);s.absarc(-x+q,-y+q,q,Math.PI,Math.PI*1.5);
  var g=new T.ExtrudeBufferGeometry(s,{depth:Math.max(.0001,e-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:10});g.translate(0,0,-(e-2*b)/2);return g;
 }
 function tour(pts,n){return new T.LatheBufferGeometry(pts.map(function(p){return new T.Vector2(p[0],p[1])}),n||56)}
 // Tour lissé : les points donnés sont reliés par une courbe
 function galbe(pts,n){var c=new T.CatmullRomCurve3(pts.map(function(p){return V(p[0],p[1],0)}),false,'centripetal');return tour(c.getPoints(56).map(function(p){return[Math.max(0,p.x),p.y]}),n)}
 function tube(pts,r,n){return new T.TubeBufferGeometry(new T.CatmullRomCurve3(pts),n||60,r,14,false)}
 function dessin(l,h,f){var c=document.createElement('canvas');c.width=l;c.height=h;f(c.getContext('2d'),l,h);var t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
 var alea=(function(){var s=7;return function(){s=(s*16807)%2147483647;return s/2147483647}})();

 // Marbre blanc veiné de gris
 function voile(c,l,h,n,clair,fonce){for(var i=0;i<n;i++){var x=alea()*l,y=alea()*h,r=l*(.04+alea()*.16),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,alea()>.5?clair:fonce);g.addColorStop(1,'rgba(235,232,228,0)');c.fillStyle=g;c.fillRect(0,0,l,h)}}
 var marbre=dessin(2048,1024,function(c,l,h){
  c.fillStyle='#f3f1ee';c.fillRect(0,0,l,h);voile(c,l,h,60,'rgba(255,255,255,.4)','rgba(176,174,174,.17)');
  function veine(x,y,e,o,a,n){c.lineCap=c.lineJoin='round';n*=2;for(var i=0,f=alea()*9;i<n&&y<h+40;i++){var X=x+Math.cos(a)*13+(alea()-.5)*13,Y=y+Math.sin(a)*13+(alea()-.5)*9;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle='rgba(122,120,122,'+Math.min(1,o*(.75+.45*Math.sin(i*.09+f)))+')';c.lineWidth=e*(.8+.55*Math.sin(i*.13+f*2));c.stroke();if(alea()<.035&&e>1)veine(X,Y,e*.45,o*.8,a+(alea()-.5)*1.5,12+alea()*22);x=X;y=Y;a+=(alea()-.5)*.15}}
  for(var i=0;i<9;i++){var x=-300+i*300+alea()*120,a=.72+alea()*.3;c.filter='none';veine(x,-20,26,.07,a,90);veine(x,-20,4.5,.62,a,90)}
  for(i=0;i<9;i++)veine(alea()*l,-10,1.8,.42,.5+alea()*.9,80);
 });
 marbre.wrapS=marbre.wrapT=T.RepeatWrapping;
 // Matières en relief : enduit taloché, lin, laine bouclée
 function relief(n,f,rx,ry){var t=dessin(n,n,f);t.encoding=T.LinearEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);return t}
 function grain(c,n,force){var d=c.getImageData(0,0,n,n),i;for(i=0;i<d.data.length;i+=4){var k=(alea()-.5)*force;d.data[i]+=k;d.data[i+1]+=k;d.data[i+2]+=k}c.putImageData(d,0,0)}
 var enduit=relief(1024,function(c,n){
  c.fillStyle='#808080';c.fillRect(0,0,n,n);c.lineCap='round';
  for(var i=0;i<900;i++){var x=alea()*n,y=alea()*n,a=alea()*6.3,r=40+alea()*170,o=.035+alea()*.06,s=alea()>.5?255:0,w=8+alea()*46;c.strokeStyle='rgba('+s+','+s+','+s+','+o+')';c.lineWidth=w;[-n,0,n].forEach(function(dx){[-n,0,n].forEach(function(dy){if(x+dx>-260&&x+dx<n+260&&y+dy>-260&&y+dy<n+260){c.beginPath();c.arc(x+dx,y+dy,r,a,a+.5+r*.003);c.stroke()}})})}
  grain(c,n,16);
 },4.2,2);
 var lin=relief(256,function(c,n){c.fillStyle='#808080';c.fillRect(0,0,n,n);for(var i=0;i<n;i+=3){var v=90+alea()*120|0;c.fillStyle='rgba('+v+','+v+','+v+',.55)';c.fillRect(i,0,1.6,n);v=90+alea()*120|0;c.fillStyle='rgba('+v+','+v+','+v+',.55)';c.fillRect(0,i,n,1.6)}grain(c,n,40)},9,14);
 var bouclette=relief(512,function(c,n){c.fillStyle='#4a4a4a';c.fillRect(0,0,n,n);for(var i=0;i<5200;i++){var x=alea()*n,y=alea()*n,r=5+alea()*6,v=120+alea()*135|0;c.strokeStyle='rgba('+v+','+v+','+v+',.75)';c.lineWidth=2.6;c.beginPath();c.arc(x,y,r*.6,alea()*6,alea()*6+3.6);c.stroke()}},6.5,6.5);

 /* Décor : mur en enduit avec moulures, voilage en lin, sol en pierre */
 (function(){
  var mur=mat(0xe0d9ce,.95,0,{bumpMap:enduit,bumpScale:.034}),relie=mat(0xe9e3d9,.8);
  pose(new T.PlaneBufferGeometry(18,8),mur,0,2.36,-1.25,null,true);
  function cadre(x,l){
   var y0=-1.02,H=4.3;function rect(m){var a=l/2-m,p=new T.Shape();p.moveTo(-a,y0+m);p.lineTo(a,y0+m);p.lineTo(a,y0+H-m);p.lineTo(-a,y0+H-m);p.lineTo(-a,y0+m);return p}
   [[0,.05,.022],[.075,.018,.012]].forEach(function(k){var s=rect(k[0]);s.holes.push(new T.Path(rect(k[0]+k[1]).getPoints().reverse()));pose(new T.ExtrudeBufferGeometry(s,{depth:k[2],bevelEnabled:true,bevelThickness:.014,bevelSize:.008,bevelSegments:4}),relie,x,0,-1.25)})
  }
  cadre(0,2.9);cadre(-2.72,2.1);cadre(2.72,2.1);cadre(-5.1,2.2);cadre(5.1,2.2);
  pose(boite(18,.3,.05,.012,.01),relie,0,-1.47,-1.225);pose(boite(18,.035,.075,.012,.01),relie,0,-1.305,-1.22);
  var g=new T.PlaneBufferGeometry(1.9,7.2,260,1),p=g.attributes.position,i;
  for(i=0;i<p.count;i++){var x=p.getX(i),b=p.getY(i)<0?1.12:1;p.setX(i,x*b);p.setZ(i,(.075*Math.sin(x*15+.8*Math.sin(x*3.1))+.022*Math.sin(x*37+1))*b)}
  g.computeVertexNormals();pose(g,mat(0xf4efe7,.95,0,{bumpMap:lin,bumpScale:.004,side:T.DoubleSide}),-3.55,1.99,-.98);
  var dalle=dessin(1024,1024,function(c,l,h){c.fillStyle='#ddd5c9';c.fillRect(0,0,l,h);voile(c,l,h,50,'rgba(246,241,233,.5)','rgba(186,172,154,.2)');for(var i=0;i<260;i++){var y=alea()*h;c.fillStyle='rgba('+(alea()>.5?'250,246,240':'170,154,134')+','+(.05+alea()*.13)+')';c.fillRect(alea()*l-200,y,120+alea()*500,1+alea()*4)}c.fillStyle='rgba(140,126,108,.55)';c.fillRect(0,0,l,2.5);c.fillRect(0,h/2,l,2.5);c.fillRect(l*.3,0,2.5,h/2);c.fillRect(l*.8,h/2,2.5,h/2)});
  dalle.wrapS=dalle.wrapT=T.RepeatWrapping;dalle.repeat.set(6,4.5);
  var sol=pose(new T.PlaneBufferGeometry(18,13.5),new T.MeshPhysicalMaterial({map:dalle,roughness:.5,clearcoat:.3,clearcoatRoughness:.35}),0,-1.62,5.5,null,true);sol.rotation.x=-Math.PI/2;
  var tapis=pose(new T.CylinderBufferGeometry(1.62,1.64,.035,96),mat(0xf3eee5,1,0,{bumpMap:bouclette,bumpScale:.02}),0,-1.603,.5);tapis.castShadow=false;
  // Ombres douces de contact
  function ombreDouce(l,h,o,x,y,z,couche){var m=pose(new T.PlaneBufferGeometry(l,h),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:dessin(128,128,function(c){var g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(74,60,46,'+o+')');g.addColorStop(.5,'rgba(74,60,46,'+o*.42+')');g.addColorStop(1,'rgba(74,60,46,0)');c.fillStyle=g;c.fillRect(0,0,128,128)})}),x,y,z,null,true);m.receiveShadow=false;if(couche)m.rotation.x=-Math.PI/2}
  ombreDouce(4,2.6,.42,0,-1.58,.05,true);ombreDouce(4.2,2.6,.3,.15,-.4,-1.2);ombreDouce(2,2.7,.2,.12,.85,-1.195);
 })();

 /* Meuble */
 var plat=boite(2.44,.98,.075,.16,.016);
 (function(){var uv=plat.attributes.uv,i;for(i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.41+.5,uv.getY(i)*.82+.5)})();
 var dessus=pose(plat,new T.MeshPhysicalMaterial({map:marbre,roughness:.3,clearcoat:.8,clearcoatRoughness:.1}),0,-.0375,0);dessus.rotation.x=-Math.PI/2;
 var lisere=pose(boite(2.4,.94,.022,.15,.004),or,0,-.086,0);lisere.rotation.x=-Math.PI/2;
 // Façade cannelée : demi-rondins verticaux
 function canneles(x,y,z,l,h,parent){var n=Math.round(l/.0305),p=l/n,g=new T.CylinderBufferGeometry(p*.5,p*.5,h,14,1,false,-Math.PI/2,Math.PI),m=new T.InstancedMesh(g,laque.clone(),n),M=new T.Matrix4(),i;for(i=0;i<n;i++){M.makeTranslation(x-l/2+p*(i+.5),y,z);m.setMatrixAt(i,M)}m.castShadow=m.receiveShadow=true;parent.add(m)}
 // Caisson en U autour du tiroir central
 pose(boite(.78,.36,.86,.05),laque,-.77,-.28,0);pose(boite(.78,.36,.86,.05),laque,.77,-.28,0);
 pose(boite(.8,.03,.84,.012,.006),laque,0,-.112,0);pose(boite(.8,.03,.84,.012,.006),laque,0,-.445,0);pose(boite(.8,.34,.03,.012,.006),laque,0,-.28,-.4);
 [-1,1].forEach(function(k){
  canneles(k*.77,-.28,.43,.7,.3,scene);
  pose(new T.SphereBufferGeometry(.028,24,18),or,k*.77,-.28,.478);
  [-.32,.32].forEach(function(z){
   pose(tour([[.018,-1.62],[.022,-1.58],[.05,-.5],[.052,-.44]]),laque,k*1.04,0,z);
   pose(tour([[0,-1.62],[.021,-1.62],[.0315,-1.24],[.0325,-1.235]]),or,k*1.04,0,z);
  });
 });

 /* Tiroir : les vidéos */
 var lie=mat(0xcdbfae,.95),tiroir=objets.videos=groupe(0,-.28,0),charge=new T.TextureLoader(),reste=5;
 function image(u){var t=charge.load(u,fini,null,fini);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
 function fini(){reste--;ombre=2;demande();if(!reste)pret()}
 pose(boite(.74,.29,.035,.025,.008),laque,0,0,.425,tiroir);
 canneles(0,0,.436,.7,.26,tiroir);
 pose(new T.SphereBufferGeometry(.03,24,18),or,0,0,.486,tiroir);
 pose(boite(.7,.018,.78,.006,.003),lie,0,-.13,.02,tiroir);pose(boite(.02,.22,.78,.006,.003),lie,-.345,-.04,.02,tiroir);pose(boite(.02,.22,.78,.006,.003),lie,.345,-.04,.02,tiroir);
 var tirages=[];
 [['asiam',-.225],['matcha',-.075],['sac',.075],['athena',.225]].forEach(function(a,i){
  var g=groupe(a[1],-.01,.27-.03*(i%2),tiroir);g.rotation.set(-.5,(i-1.5)*-.06,(i-1.5)*-.035);
  pose(boite(.142,.212,.005,.008,.002),creme,0,0,0,g);
  pose(new T.PlaneBufferGeometry(.126,.19),new T.MeshStandardMaterial({map:image((window.RACINE||'')+'img/t-'+a[0]+'.jpg'),roughness:.45}),0,0,.0045,g,true);tirages.push(g);
 });

 /* Miroir : à propos */
 var miroir=objets.propos=groupe(0,0,-.3);
 function arche(l,h){var s=new T.Shape(),r=l/2;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,Math.PI);s.lineTo(-r,0);return s}
 (function(){
  var cadre=arche(1.02,1.6),trou=arche(.9,1.48),h=new T.Path(trou.getPoints(48).map(function(p){return new T.Vector2(p.x,p.y+.06)}));cadre.holes.push(h);
  pose(new T.ExtrudeBufferGeometry(cadre,{depth:.05,bevelEnabled:true,bevelThickness:.016,bevelSize:.014,bevelSegments:5,curveSegments:60}),or,0,.05,-.025,miroir);
  pose(new T.ExtrudeBufferGeometry(arche(1,1.59),{depth:.02,bevelEnabled:false,curveSegments:60}),noir,0,.05,-.045,miroir);
  var g=new T.ShapeBufferGeometry(arche(.91,1.49),60),uv=g.attributes.uv,i;
  for(i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/(1.49*860/1258)+.5,uv.getY(i)/1.49);
  pose(g,new T.MeshBasicMaterial({map:image((window.RACINE||'')+'img/reflet.jpg?v=3'),toneMapped:false}),0,.105,0,miroir,true);
  // Biseau et éclat du verre
  pose(g.clone(),new T.MeshPhysicalMaterial({color:0x000000,roughness:.04,metalness:0,clearcoat:1,transparent:true,opacity:.05,blending:T.AdditiveBlending,depthWrite:false}),0,.105,.006,miroir,true).receiveShadow=false;
  pose(boite(.62,.05,.2,.022,.01),or,0,.028,0,miroir);
  // Lampes globes
  [-1,1].forEach(function(k){
   pose(tube([V(k*.5,.62,-.01),V(k*.62,.6,.03),V(k*.665,.68,.06),V(k*.665,.78,.06)],.013),or,0,0,0,miroir);
   pose(tour([[0,0],[.05,0],[.062,.02],[.04,.04],[0,.04]]),or,k*.665,.76,.06,miroir);
   var b=pose(new T.SphereBufferGeometry(.105,40,30),new T.MeshStandardMaterial({color:teinte(0xfff8ec),emissive:teinte(0xffe9c8),emissiveIntensity:.42,roughness:.35}),k*.665,.895,.06,miroir,true);b.receiveShadow=false;
   var halo=new T.Sprite(new T.SpriteMaterial({map:dessin(128,128,function(c){var g=c.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,'rgba(255,222,170,.2)');g.addColorStop(.4,'rgba(255,214,160,.07)');g.addColorStop(1,'rgba(255,214,160,0)');c.fillStyle=g;c.fillRect(0,0,128,128)}),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
   halo.scale.set(.85,.85,1);halo.position.set(k*.665,.895,.1);miroir.add(halo);
   var l=new T.PointLight(0xffd9a8,.12,3.2,2);l.position.set(k*.7,.895,.25);miroir.add(l);
  });
 })();

 /* Téléphone : contact */
 var tel=objets.contact=groupe(-.86,0,.02),combine,cordon,tendu=-1;tel.rotation.y=.42;
 (function(){
  var s=new T.Shape();s.moveTo(-.17,0);s.lineTo(.19,0);s.quadraticCurveTo(.2,.05,.13,.085);s.quadraticCurveTo(.03,.15,-.02,.2);s.lineTo(-.12,.2);s.quadraticCurveTo(-.17,.1,-.17,0);
  var g=new T.ExtrudeBufferGeometry(s,{depth:.28,bevelEnabled:true,bevelThickness:.03,bevelSize:.022,bevelSegments:7,curveSegments:18});g.translate(0,0,-.14);
  var c=pose(g,ivoire,0,.035,0,tel);c.rotation.y=-Math.PI/2;
  pose(boite(.4,.43,.02,.05,.005),or,0,.012,.01,tel).rotation.x=-Math.PI/2;
  var d=groupe(0,.2,.069,tel);d.scale.set(.88,.88,.88);d.rotation.x=.655;// l'axe y du cadran sort de la pente
  pose(tour([[0,.004],[.108,.004],[.112,.012],[.104,.02],[0,.022]]),or,0,0,0,d);
  pose(new T.CylinderBufferGeometry(.042,.042,.008,40),ivoire,0,.025,0,d);
  for(var i=0;i<10;i++){var a=i*.56-.55;pose(new T.CylinderBufferGeometry(.0165,.0165,.004,20),noir,Math.cos(a)*.075,.0215,-Math.sin(a)*.075,d,true)}
  [-1,1].forEach(function(k){pose(boite(.034,.05,.1,.012,.006),or,k*.095,.262,-.07,tel)});
  combine=groupe(0,.3,-.07,tel);
  pose(tube([V(-.2,.0,0),V(-.13,.042,0),V(0,.058,0),V(.13,.042,0),V(.2,.0,0)],.026),ivoire,0,0,0,combine);
  [-1,1].forEach(function(k){
   var e=groupe(k*.205,-.006,0,combine);e.rotation.z=k*-.18;
   pose(galbe([[.06,-.045],[.058,-.03],[.046,.0],[.03,.03],[0,.035]]),ivoire,0,0,0,e);pose(tour([[0,-.052],[.056,-.052],[.062,-.046],[.06,-.036]]),or,0,0,0,e);
  });
  var p=[],n;for(n=0;n<=420;n++){var t=n/420,a2=t*Math.PI*2*26,b=new T.CubicBezierCurve3(V(-.2,.27,-.07),V(-.42,.0,-.02),V(-.36,-.03,.16),V(-.17,.045,.13)).getPoint(t);p.push(V(b.x+Math.cos(a2)*.015,Math.max(.018,b.y)+Math.sin(a2)*.015,b.z+Math.cos(a2)*.006))}
  cordon=pose(new T.TubeBufferGeometry(new T.CatmullRomCurve3(p),900,.0046,6,false),ivoire,0,0,0,tel);cordon.frustumCulled=false;cordon.repos=cordon.geometry.attributes.position.array.slice(0);
 })();

 /* Brosse : les boucles */
 var brosse=objets.boucles=groupe(-.36,.0,.27);brosse.rotation.y=.5;
 (function(){
  var corps=groupe(0,.052,0,brosse);corps.rotation.z=-.045;
  var t=pose(new T.SphereBufferGeometry(1,48,32),laque,-.13,0,0,corps);t.scale.set(.155,.03,.1);
  var c=pose(new T.SphereBufferGeometry(1,48,32),mat(0xd9c6b0,.7),-.13,.014,0,corps);c.scale.set(.132,.026,.08);
  var m=pose(galbe([[0,-.17],[.02,-.165],[.029,-.12],[.021,-.03],[.018,.05],[.024,.13],[.016,.17]]),laque,.185,.0,0,corps);m.rotation.z=Math.PI/2;
  var a=pose(new T.CylinderBufferGeometry(.0225,.0225,.022,30),or,.045,0,0,corps);a.rotation.z=Math.PI/2;
  var po=[],x,z;for(x=-6;x<=6;x++)for(z=-4;z<=4;z++){var px=x*.0185+(z%2?.009:0),pz=z*.0165,r=px*px/.0148+pz*pz/.0052;if(r<1)po.push([px-.13,pz,Math.sqrt(1-r*.8)])}
  var q=new T.InstancedMesh(new T.CylinderBufferGeometry(.0017,.0021,.062,6),noir.clone(),po.length),b=new T.InstancedMesh(new T.SphereBufferGeometry(.0042,8,6),or.clone(),po.length),M=new T.Matrix4();
  po.forEach(function(p,i){var y=.03+.022*p[2];M.makeTranslation(p[0],y+.02,p[1]);q.setMatrixAt(i,M);M.makeTranslation(p[0],y+.052,p[1]);b.setMatrixAt(i,M)});q.castShadow=true;corps.add(q,b);
 })();

 /* Pot de crème : skincare */
 var pot=objets.peau=groupe(.3,0,.27),couvercle;
 (function(){
  pose(galbe([[0,.004],[.1,.004],[.128,.02],[.134,.07],[.126,.115],[.112,.125]]),ivoire,0,0,0,pot);
  pose(tour([[.112,.122],[.114,.142],[.106,.146],[.1,.14],[.098,.118]]),or,0,0,0,pot);
  var g=new T.CircleBufferGeometry(.1,72),n=new T.PlaneBufferGeometry(.2,.2,60,60),p=n.attributes.position,i;
  for(i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i),r=Math.sqrt(x*x+y*y),a=Math.atan2(y,x),k=Math.min(1,.1/Math.max(r,.001));if(k<1){x*=k;y*=k;r=.1}p.setXYZ(i,x,y,(1-r/.1)*.03+.009*Math.sin(a*1-r*130)*Math.min(1,r*40)*(1-r/.13))}
  n.computeVertexNormals();pose(n,creme,0,.128,0,pot).rotation.x=-Math.PI/2;
  couvercle=groupe(0,.148,0,pot);
  pose(tour([[0,0],[.121,0],[.125,.004],[.125,.052],[.122,.062],[.11,.07],[0,.07]]),or,0,0,0,couvercle);
 })();

 /* Parfum : marques et résultats */
 var parfum=objets.marques=groupe(.62,0,-.02),bouchon;parfum.rotation.y=-.2;
 (function(){
  pose(boite(.2,.24,.07,.03,.008),new T.MeshPhysicalMaterial({color:teinte(0xe3c79c),roughness:.12,clearcoat:1,transparent:true,opacity:.82}),0,.145,0,parfum);
  var v=pose(boite(.245,.3,.115,.045,.014),new T.MeshPhysicalMaterial({color:teinte(0xffeedd),roughness:.03,clearcoat:1,transparent:true,opacity:.24,depthWrite:false}),0,.152,0,parfum);v.castShadow=false;
  pose(new T.PlaneBufferGeometry(.15,.11),new T.MeshStandardMaterial({map:dessin(384,282,function(c,l,h){c.fillStyle='#fffdf9';c.fillRect(0,0,l,h);c.strokeStyle='#b98a48';c.lineWidth=5;c.strokeRect(14,14,l-28,h-28);c.fillStyle='#2a2421';c.textAlign='center';c.font='150px "League Gothic","Arial Narrow",sans-serif';c.fillText('KF',l/2,172);c.font='30px Jost,sans-serif';c.fillText('PARIS',l/2,226)}),roughness:.5}),0,.15,.0592,parfum,true);
  pose(new T.CylinderBufferGeometry(.034,.036,.03,40),or,0,.316,0,parfum);
  bouchon=pose(boite(.1,.1,.1,.022,.01),or,0,.382,0,parfum);
 })();

 /* Carte : les tarifs */
 var carte=objets.offres=groupe(.96,0,.2);carte.rotation.y=-.36;
 (function(){
  var c=groupe(0,.004,0,carte);c.rotation.x=-.2;
  pose(boite(.27,.36,.008,.012,.002),creme,0,.18,0,c);
  pose(new T.PlaneBufferGeometry(.262,.352),new T.MeshStandardMaterial({map:dessin(512,688,function(x,l,h){
   x.fillStyle='#fffdf9';x.fillRect(0,0,l,h);x.strokeStyle='#b98a48';x.lineWidth=5;x.strokeRect(24,24,l-48,h-48);x.lineWidth=2;x.strokeRect(36,36,l-72,h-72);
   x.fillStyle='#2a2421';x.textAlign='center';x.font='128px "League Gothic","Arial Narrow",sans-serif';x.fillText('TARIFS',l/2,190);
   x.font='500 40px Jost,sans-serif';[['Starter','200 \u20ac'],['Growth','320 \u20ac'],['Scale','580 \u20ac']].forEach(function(a,i){var y=310+i*96;x.textAlign='left';x.fillText(a[0],78,y);x.textAlign='right';x.fillText(a[1],l-78,y);x.fillStyle='#dccfbd';x.fillRect(78,y+28,l-156,2);x.fillStyle='#2a2421'})}),roughness:.55}),0,.18,.0052,c,true);
  var p=pose(boite(.12,.3,.005,.01,.001),orDoux,0,.145,-.1,carte);p.rotation.x=-.02;p.position.set(0,.13,-.12);p.rotation.x=.3;
 })();

 /* Collier de perles */
 (function(){
  var c=new T.CatmullRomCurve3([V(-.06,0,.4),V(.02,0,.33),V(.05,0,.2),V(-.03,0,.1),V(-.16,0,.06),V(-.1,0,-.02),V(.08,0,.02),V(.14,0,.12),V(.13,0,.22)]),n=78,m=new T.InstancedMesh(new T.SphereBufferGeometry(.0128,18,14),new T.MeshPhysicalMaterial({color:teinte(0xf8ebe0),roughness:.22,clearcoat:1,clearcoatRoughness:.1}),n),M=new T.Matrix4(),i;
  for(i=0;i<n;i++){var p=c.getPointAt(i/(n-1));M.makeTranslation(p.x,.0128,p.z);m.setMatrixAt(i,M)}m.castShadow=true;scene.add(m);
 })();

 /* Lumières */
 scene.add(new T.HemisphereLight(0xffffff,0xcbbba6,.34));
 var cle=new T.SpotLight(0xfff6ea,1.55,0,.62,.8,0);cle.position.set(-4.2,4.6,4.8);cle.target.position.set(0,-.1,0);cle.castShadow=true;cle.shadow.mapSize.set(1536,1536);cle.shadow.camera.near=3;cle.shadow.camera.far=14;cle.shadow.bias=-.0004;cle.shadow.normalBias=.012;cle.shadow.radius=11;scene.add(cle,cle.target);
 var contre=new T.DirectionalLight(0xfff1e0,.22);contre.position.set(4,2.2,2.5);scene.add(contre);
 scene.traverse(function(o){var m=o.material;if(o.isMesh&&m.isMeshStandardMaterial)m.envMapIntensity=m.metalness?1.05:m.clearcoat?.5:.42});

 /* Zones à toucher, plus larges que les objets */
 function zone(n,x,y,z,l,h,e){var m=new T.Mesh(new T.BoxBufferGeometry(l,h,e),new T.MeshBasicMaterial());m.position.set(x,y,z);m.visible=false;m.name=n;m.updateMatrixWorld();cibles.push(m)}
 zone('propos',0,.88,-.3,1.05,1.6,.1);zone('contact',-.88,.17,.03,.56,.4,.46);zone('boucles',-.36,.06,.27,.56,.16,.34);zone('peau',.3,.12,.27,.3,.28,.3);zone('marques',.62,.22,-.02,.28,.48,.16);zone('offres',.96,.18,.2,.3,.38,.14);zone('videos',0,-.28,.5,.78,.34,.3);

 /* Caméra. Chaque vue : point visé, azimut, élévation, largeur et hauteur à faire tenir dans l'espace libre */
 var vues={
  accueil:[V(0,.33,0),-.2,.17,2.62,2.75],
  propos:[V(0,.88,-.3),0,.03,1.35,1.8],contact:[V(-.88,.24,.0),.3,.26,.74,.7],boucles:[V(-.38,.06,.27),.2,.62,.62,.5],
  peau:[V(.3,.17,.27),-.12,.45,.5,.56],marques:[V(.62,.22,-.02),-.25,.16,.5,.62],offres:[V(.95,.18,.2),-.3,.14,.5,.52],videos:[V(0,-.16,.75),0,.72,.95,.7]};
 // Repères des étiquettes
 var ancres={propos:V(0,1.72,-.3),contact:V(-.88,.42,-.02),boucles:V(-.44,.12,.3),peau:V(.3,.24,.27),marques:V(.62,.47,-.02),offres:V(.97,.4,.16),videos:V(0,-.28,.48)};
 var etat={cible:V(0,.33,0),az:-.75,el:.3,d:9,dx:0,dy:0},but={cible:V(0,.33,0),az:-.2,el:.17,d:6,dx:0,dy:0},L=1,H=1,libre={x:0,y:0,l:1,h:1},ici='accueil',ombre=2,actif={},anime=false,avant=0,enPause=false,lent=0,mesures=0,densite=Math.min(window.devicePixelRatio||1,2);
 var api={ancres:ancres,surImage:null,rendu:rendu};
 function vise(){
  var v=vues[ici],t=2*Math.tan(cam.fov*Math.PI/360),ppu=Math.min(libre.l/v[3],libre.h/v[4]);
  but.cible.copy(v[0]);but.d=H/(ppu*t);but.dx=L/2-(libre.x+libre.l/2);but.dy=H/2-(libre.y+libre.h/2);demande();
 }
 api.taille=function(l,h,zoneLibre){L=l;H=h;libre=zoneLibre;rendu.setPixelRatio(densite);rendu.setSize(l,h,false);cam.aspect=l/h;vise()};
 api.va=function(n,zoneLibre,net){libre=zoneLibre;ici=vues[n]?n:'accueil';but.az=vues[ici][1];but.el=vues[ici][2];vise();if(net){etat.cible.copy(but.cible);['az','el','d','dx','dy'].forEach(function(k){etat[k]=but[k]})}};
 api.tourne=function(dx,dy){var v=vues[ici],m=ici==='accueil'?.95:.5;but.az=Math.max(v[1]-m,Math.min(v[1]+m,but.az-dx*.006));but.el=Math.max(.02,Math.min(.95,but.el+dy*.005));demande()};
 api.touche=function(x,y){var r=new T.Raycaster();r.setFromCamera(new T.Vector2(x/L*2-1,1-y/H*2),cam);cibles.forEach(function(c){c.visible=true});var i=r.intersectObjects(cibles)[0];cibles.forEach(function(c){c.visible=false});return i&&i.object.name};
 api.projette=function(n){var p=ancres[n].clone().project(cam);return{x:(p.x+1)/2*L,y:(1-p.y)/2*H}};
 api.pause=function(b){enPause=b;if(!b)demande()};
 var prog={};['propos','contact','boucles','peau','marques','offres','videos'].forEach(function(k){prog[k]=0});
 var sonne=0;api.sonne=function(){sonne=1.3;demande()};
 // Mouvements des objets, de 0 (rangé) à 1 (ouvert)
 function bouge(t){
  var p=prog;
  tiroir.position.z=.1+.42*p.videos;tirages.forEach(function(g,i){g.position.y=-.01+.1*p.videos;g.rotation.x=-.5+.12*p.videos});
  couvercle.position.set(.285*p.peau,.148-.146*p.peau*p.peau+.13*Math.sin(Math.PI*p.peau),.07*p.peau);couvercle.rotation.z=-.5*Math.sin(Math.PI*p.peau);
  brosse.position.y=.1*p.boucles;brosse.rotation.y=.5+.5*p.boucles;brosse.rotation.x=.35*p.boucles;
  bouchon.position.y=.382+.09*p.marques;parfum.rotation.y=-.2-.05*p.marques;
  carte.position.set(.96,.03*p.offres,.2+.05*p.offres);
  var v=sonne>0?Math.sin(t*.06)*.05*Math.min(1,sonne*3):0;
  combine.position.y=.3+.13*p.contact+Math.abs(v)*.25;combine.rotation.z=.32*p.contact+v;combine.rotation.x=v*.6;
  // Le cordon suit le combiné
  var a=combine.rotation.z,ux=-.22*Math.cos(a)+.03*Math.sin(a)+.22,uy=combine.position.y-.3-.22*Math.sin(a)-.03*Math.cos(a)+.03,cle2=ux*7+uy;
  if(Math.abs(cle2-tendu)>1e-5){tendu=cle2;var q=cordon.geometry.attributes.position,N=901,i,j;for(i=0;i<N;i++){var w=Math.pow(1-i/900,2);for(j=0;j<7;j++){var b=(i*7+j)*3;q.array[b]=cordon.repos[b]+ux*w;q.array[b+1]=cordon.repos[b+1]+uy*w}}q.needsUpdate=true}
 }
 function demande(){if(!anime&&!enPause){anime=true;avant=0;requestAnimationFrame(image2)}}
 function image2(t){
  anime=false;var dt=avant?Math.min(.05,(t-avant)/1000):.016,reel=avant?t-avant:0;avant=t;
  // Appareil lent : on baisse la finesse plutôt que la fluidité
  if(reel&&mesures<40){mesures++;if(reel>45)lent++;if(mesures===40&&lent>24&&densite>1){densite=1;rendu.setPixelRatio(1);rendu.setSize(L,H,false)}}
  var k=1-Math.exp(-dt*3.4),e=0,n;
  ['az','el','d','dx','dy'].forEach(function(c){var x=but[c]-etat[c];etat[c]+=x*k;e+=Math.abs(x)*(c==='dx'||c==='dy'?.01:1)});
  e+=etat.cible.distanceTo(but.cible);etat.cible.lerp(but.cible,k);
  for(n in prog){var x=(ici===n?1:0)-prog[n];if(Math.abs(x)>.002){prog[n]+=x*(1-Math.exp(-dt*4.2));e+=Math.abs(x);ombre=1}else prog[n]=ici===n?1:0}
  if(sonne>0){sonne-=dt;e+=1;ombre=1}
  dessine(t);
  if(e>.0012&&!enPause){anime=true;requestAnimationFrame(image2)}else avant=0;
 }
 function dessine(t){
  bouge(t||0);var c=Math.cos(etat.el)*etat.d;
  cam.position.set(etat.cible.x+Math.sin(etat.az)*c,etat.cible.y+Math.sin(etat.el)*etat.d,etat.cible.z+Math.cos(etat.az)*c);cam.lookAt(etat.cible);
  cam.setViewOffset(L,H,etat.dx,etat.dy,L,H);cam.updateMatrixWorld();
  if(ombre){rendu.shadowMap.needsUpdate=true;ombre--}
  rendu.render(scene,cam);if(api.surImage)api.surImage();
 }
 // Saute directement à la fin des mouvements (mouvement réduit, images de secours)
 api.fige=function(){for(var n in prog)prog[n]=ici===n?1:0;etat.cible.copy(but.cible);['az','el','d','dx','dy'].forEach(function(k){etat[k]=but[k]});ombre=1;dessine(0)};
 api.demande=demande;
 return api;
};
