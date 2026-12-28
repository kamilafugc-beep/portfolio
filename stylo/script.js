// Écrit en JavaScript classique (ES5) pour fonctionner sur les anciens iPad.
(function(){
 var $=function(i){return document.getElementById(i)},html=document.documentElement,tous=function(q){return [].slice.call(document.querySelectorAll(q))};

 /* Le stylo : tout ce qu'il trace est une suite de morceaux (nom, titres, ligne, croquis).
    « s » est la longueur d'encre déjà posée ; elle rattrape l'endroit où en est la lecture. */
 var main=$('page'),couche=$('traits'),stylo=$('stylo'),calme=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
 var P=[],total=0,s=0,cible=0,finNom=0,tourne=false,avant=0,px=null,py=null,NS='http://www.w3.org/2000/svg',W,larg;

 function boite(e){var r=e.getBoundingClientRect(),m=main.getBoundingClientRect();return {x:r.left-m.left,y:r.top-m.top,w:r.width,h:r.height}}
 function ajoute(p){p.a=total;total+=p.n;p.b=total;p.fait=-1;P.push(p)}
 // Courbe souple passant par des points
 function souple(t){
  var d='M'+t[0][0].toFixed(1)+' '+t[0][1].toFixed(1),i,a,b,c,e;
  for(i=0;i<t.length-1;i++){a=t[Math.max(0,i-1)];b=t[i];c=t[i+1];e=t[Math.min(t.length-1,i+2)];
   d+='C'+[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,c[0],c[1]].map(function(v){return v.toFixed(1)}).join(' ')}
  return d;
 }
 // Des boucles, comme ses cheveux, entre deux points
 function boucles(x1,y1,x2,y2,n,r){
  var t=[],i,k=n*10,f;
  for(i=0;i<=k;i++){f=i/k;var g=Math.min(1,f*n*1.6,(1-f)*n*1.6),a=f*n*6.2832;t.push([x1+(x2-x1)*f-Math.sin(a)*r*g*(x2<x1?-1:1),y1+(y2-y1)*f+(Math.cos(a)-1)*r*g*.9])}
  return t;
 }
 function trace(el,ech,ox,oy,y){
  // el : <path> ; ech, ox, oy : passage des unités du dessin à la page
  var L=el.getTotalLength(),i,k,pas,q,ys=[],m=-1e9;
  el.style.strokeDasharray=L+' '+(L+400);el.style.strokeDashoffset=L;
  if(y===undefined){k=Math.max(2,Math.ceil(L/14));pas=L/k;for(i=0;i<=k;i++){q=el.getPointAtLength(i*pas).y*ech+oy;if(q>m)m=q;ys.push(m)}}
  ajoute({n:L*ech,y:y===undefined?ys[0]:y,ys:ys,
   pose:function(f){el.style.strokeDashoffset=L*(1-f)},
   ou:function(f){var p=el.getPointAtLength(L*f);return [p.x*ech+ox,p.y*ech+oy]}});
 }
 function ligne(t){
  var g=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path');
  p.setAttribute('d',souple(t));p.setAttribute('class','dessin');g.appendChild(p);couche.appendChild(g);trace(p,1,0,0);
 }
 function mot(e){
  var b=boite(e),r=b.h*.13,o=Math.max(4,Math.round(e.textContent.length*1.6));
  ajoute({n:b.w*1.5,y:b.y+b.h*.6,ys:[],
   pose:function(f){var v=f>=1?'none':'inset(-60% '+((1-f)*100).toFixed(1)+'% -60% -20%)';e.style.webkitClipPath=v;e.style.clipPath=v},
   ou:function(f){return [b.x+b.w*f,b.y+b.h*.56+Math.sin(f*o*6.2832)*r]}});
  return b;
 }
 function dessin(svg){
  var b=boite(svg),v=svg.viewBox.baseVal,k=Math.min(b.w/v.width,b.h/v.height),i,t=svg.querySelectorAll('.trait'),ox=b.x+(b.w-v.width*k)/2-v.x*k,oy=b.y+(b.h-v.height*k)/2-v.y*k;
  for(i=0;i<t.length;i++)trace(t[i],k,ox,oy,b.y+b.h*.5);
  return {b:b,k:k,ox:ox,oy:oy};
 }
 // Va de la fin d'un mot au début du suivant en passant par la marge
 function relie(x1,y1,x2,y2,style){
  var m=larg?W-W*.035:W-11,h=y2-y1,haut=larg?130:84,yb=y2-haut,t=[[x1,y1]],i,n;
  if(Math.abs(h)<haut&&x2>x1)return ligne([[x1,y1],[x1+(x2-x1)*.35,y1+22],[x1+(x2-x1)*.7,y1+14],[x2,y2]]);
  if(h>haut*2){
   t.push([x1+(m-x1)*.6,y1+Math.min(18,h*.05)],[m,y1+Math.min(70,h*.2)]);
   n=Math.floor((yb-y1-120)/260);for(i=1;i<=n;i++)t.push([m-(i%2?(larg?14:5):0),y1+70+(yb-y1-120)*i/(n+1)]);
   t.push([m-2,yb-24]);
  }
  if(style==='boucles'){var r=larg?34:18;t=t.concat(boucles(m-(larg?70:26),yb+6,x2+(larg?90:44),yb+18,Math.round((m-x2-(larg?160:70))/(r*3.3)),r))}
  else if(style==='noeud'){var c=W*.52,q=larg?40:22;t.push([W*.74,yb+4],[c+q,yb+q*.7],[c-q*.5,yb+q*.3],[c-q*.2,yb-q],[c+q*.7,yb-q*.6],[c+q*.2,yb+q*.6],[c-q*2,yb+q*.7])}
  else t.push([W*.7,yb+8],[W*.4,yb-6]);
  t.push([Math.max(larg?W*.045:9,x2-(larg?46:14)),y2-haut*.42],[x2,y2]);
  ligne(t);
 }

 function construit(){
  W=main.offsetWidth;larg=W>=900;P=[];total=0;couche.innerHTML='';
  var n=dessin($('nom')),fin=[4125*n.k+n.ox,-180*n.k+n.oy],a=$('nom'),bas=n.b.y+n.b.h;
  // paraphe sous le nom, puis la ligne descend
  var titres=tous('h2'),spans,t0,b,f,i,j,p,x,y;
  spans=titres[0].querySelectorAll('span');b=boite(spans[0]);
  var g=larg?W*.075:10,H=$('accueil').offsetHeight;
  var bl=boite($('accueil').querySelector('.bloc')),fb=bl.y+bl.h,pause=larg?[g,bas+110]:[W*.5,Math.min(H-24,fb+(W>=700?250:150))];
  t0=[fin,[Math.min(W-14,fin[0]+W*.035),fin[1]+n.b.h*.2],[W*.8,bas-n.b.h*.06],[W*.56,bas+4],[W*.3,bas+(larg?14:12)],[W*.12,bas+(larg?34:22)]];
  // sur téléphone, le stylo se repose sous les boutons pour ne rien cacher
  if(!larg)t0.push([g,bas+70],[g+2,(bas+fb)/2+30],[g+4,fb+20],[W*.2,pause[1]-14]);
  t0.push(pause);ligne(t0);
  finNom=total;
  if(larg)ligne([pause,[g+16,(bas+H)/2+30],[g-8,H-10],[g+4,(H+b.y)/2],[b.x+4,b.y+b.h*.6]]);
  else ligne([pause,[W*.7,pause[1]+6],[W*.72,pause[1]+44],[W*.4,H+34],[g+2,(H+b.y)/2+30],[b.x+4,b.y+b.h*.6]]);
  for(i=0;i<titres.length;i++){
   spans=titres[i].querySelectorAll('span');
   if(i){b=boite(spans[0]);relie(x,y,b.x+4,b.y+b.h*.6,titres[i].getAttribute('data-lien'))}
   for(j=0;j<spans.length;j++)f=mot(spans[j]);
   x=f.x+f.w;y=f.y+f.h*.58;
   var c=tous('#'+titres[i].parentNode.id+' .croquis, [data-apres="'+titres[i].id+'"] .croquis');
   for(j=0;j<c.length;j++){p=dessin(c[j]);x=p.b.x+p.b.w;y=p.b.y+p.b.h*.8}
  }
  // l'adresse entourée
  b=boite($('adresse'));
  var cx=b.x+b.w/2,cy=b.y+b.h/2,rx=b.w/2,ry=b.h*.46,t=[],k;
  relieCourt(x,y,cx+Math.cos(.45)*rx,cy+Math.sin(.45)*ry);
  for(k=0;k<=15;k++){var an=.45-k/15*6.9;t.push([cx+Math.cos(an)*rx*(1+k*.004),cy+Math.sin(an)*ry*(1+k*.012)])}
  ligne(t);
 }
 function relieCourt(x1,y1,x2,y2){ligne([[x1,y1],[x1+(larg?60:14),y1+(y2-y1)*.25],[Math.min(W-14,Math.max(x1,x2)+(larg?70:12)),y1+(y2-y1)*.62],[x2,y2]])}

 function but(){
  var lim=window.pageYOffset-(main.getBoundingClientRect().top+window.pageYOffset)+window.innerHeight*.74,i,p,k;
  if(window.pageYOffset+window.innerHeight>=document.body.offsetHeight-60)return total;
  cible=finNom;
  for(i=0;i<P.length;i++){p=P[i];if(p.b<=finNom)continue;
   if(p.y>lim)break;
   if(p.ys.length){for(k=0;k<p.ys.length&&p.ys[k]<=lim;k++);cible=p.a+p.n*Math.min(1,k/(p.ys.length-1));if(k<p.ys.length-1)break}
   else cible=p.b;
  }
  return cible;
 }
 function pose(){
  var i,p,f,o=null;
  for(i=0;i<P.length;i++){p=P[i];f=s>=p.b?1:s<=p.a?0:(s-p.a)/p.n;if(f!==p.fait){p.pose(f);p.fait=f}if(s>=p.a&&(s<p.b||i===P.length-1))o=p.ou(f)}
  return o;
 }
 function image(t){
  var dt=Math.min(.05,(t-avant)/1000||.016),d,v,o;avant=t;
  cible=but();d=cible-s;
  // le nom s'écrit à vitesse d'écriture, la suite suit la lecture
  v=s<finNom&&cible<finNom*1.02?finNom/3.4:Math.max(260,Math.abs(d)*4.2);
  if(Math.abs(d)<=v*dt)s=cible;else s+=(d>0?1:-1)*v*dt;
  o=pose();
  if(o){if(px===null){px=o[0];py=o[1]}var e=Math.min(1,dt*38);px+=(o[0]-px)*e;py+=(o[1]-py)*e;
   stylo.style.webkitTransform=stylo.style.transform='translate('+px.toFixed(1)+'px,'+py.toFixed(1)+'px)'}
  if(s===cible&&o&&Math.abs(px-o[0])+Math.abs(py-o[1])<.6){tourne=false;return}
  requestAnimationFrame(image);
 }
 function lance(){if(!tourne){tourne=true;avant=0;requestAnimationFrame(image)}}
 function refait(){var debut=s<finNom?s/finNom:-1;construit();if(debut>=0)s=debut*finNom;else s=but();pose();lance()}

 if(calme||!window.requestAnimationFrame||!stylo.style||!$('nom').viewBox){stylo.style.display='none'}
 else{
  var parti=false,part=function(){if(parti)return;parti=true;construit();s=0;pose();html.className='js ecrit';lance()};
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(parti)refait();else part()});
  setTimeout(part,1500);
  window.addEventListener('load',function(){if(parti)refait()});
  window.addEventListener('scroll',function(){if(parti)lance()});
  var lw=innerWidth,att;
  window.addEventListener('resize',function(){if(innerWidth===lw)return;lw=innerWidth;clearTimeout(att);att=setTimeout(refait,200)});
 }

 /* Lecteur vidéo */
 var lecteur=$('lecteur'),film=$('film'),lien=$('fl'),retour=null;
 function ouvre(a){
  var ig=a.getAttribute('data-ig'),p;
  film.setAttribute('poster',a.querySelector('img').getAttribute('src'));film.src=a.getAttribute('href');
  $('ft').textContent=a.querySelector('b').textContent;$('fd').textContent=a.querySelector('small').textContent;
  lien.style.display=ig?'':'none';if(ig)lien.href='https://www.instagram.com/reel/'+ig+'/';
  retour=a;lecteur.className='ouvert';document.body.style.overflow='hidden';$('fermer').focus();
  p=film.play();if(p&&p['catch'])p['catch'](function(){});
 }
 function ferme(){
  if(!retour)return;
  film.pause();film.removeAttribute('src');film.load();
  lecteur.className='';document.body.style.overflow='';retour.focus();retour=null;
 }
 var v=document.querySelectorAll('.vid'),i;
 for(i=0;i<v.length;i++)v[i].addEventListener('click',function(e){e.preventDefault();ouvre(this)});
 $('fermer').addEventListener('click',ferme);
 lecteur.addEventListener('click',function(e){if(e.target===lecteur)ferme()});
 document.addEventListener('keydown',function(e){if(e.keyCode===27)ferme()});

 $('copier').addEventListener('click',function(){
  var b=this,t='kamilaf.ugc@gmail.com';
  function dit(m){b.textContent=m;setTimeout(function(){b.textContent="Copier l'adresse"},2500)}
  function ancien(){
   var z=document.createElement('textarea'),ok=false;z.value=t;z.readOnly=true;z.style.position='fixed';z.style.opacity='0';
   document.body.appendChild(z);z.focus();z.setSelectionRange(0,t.length);
   try{ok=document.execCommand('copy')}catch(err){}
   document.body.removeChild(z);dit(ok?'Adresse copiée':'Copie bloquée, adresse ci-dessus');
  }
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){dit('Adresse copiée')},ancien);else ancien();
 });
})();
