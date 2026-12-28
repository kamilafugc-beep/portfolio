// Écrit en JavaScript classique (ES5) pour fonctionner sur les anciens iPad.
(function(){
 var $=function(i){return document.getElementById(i)},html=document.documentElement,tous=function(q){return [].slice.call(document.querySelectorAll(q))};

 /* Le stylo : il écrit le nom, les titres et les petits croquis.
    « s » est la longueur d'encre déjà posée ; elle rattrape l'endroit où en est la lecture. */
 var main=$('page'),stylo=$('stylo'),calme=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
 var P=[],total=0,s=0,finNom=0,tourne=false,avant=0,px=null,py=null;

 function boite(e){var r=e.getBoundingClientRect(),m=main.getBoundingClientRect();return {x:r.left-m.left,y:r.top-m.top,w:r.width,h:r.height}}
 function ajoute(p){p.a=total;total+=p.n;p.b=total;p.fait=-1;P.push(p)}
 function mot(e){
  var b=boite(e),r=b.h*.13,o=Math.max(4,Math.round(e.textContent.length*1.6));
  ajoute({n:b.w*1.5,y:b.y+b.h*.6,
   pose:function(f){var v=f>=1?'none':'inset(-60% '+((1-f)*100).toFixed(1)+'% -60% -20%)';e.style.webkitClipPath=v;e.style.clipPath=v},
   ou:function(f){return [b.x+b.w*f,b.y+b.h*.56+Math.sin(f*o*6.2832)*r]}});
 }
 function dessin(svg){
  var b=boite(svg),v=svg.viewBox.baseVal,libre=svg.getAttribute('preserveAspectRatio')==='none',kx=b.w/v.width,ky=b.h/v.height,t=svg.querySelectorAll('.trait');
  if(!libre)kx=ky=Math.min(kx,ky);
  var ox=b.x+(b.w-v.width*kx)/2-v.x*kx,oy=b.y+(b.h-v.height*ky)/2-v.y*ky;
  // une liste se coche ou se dessine d'un seul trait
  var ligne=svg.parentNode.tagName==='LI'?svg.parentNode:null;
  [].forEach.call(t,function(el){
   var L=el.getTotalLength();el.style.strokeDasharray=L+' '+(L+400);el.style.strokeDashoffset=L;
   ajoute({n:L*kx,y:ligne?boite(ligne.parentNode).y+30:b.y+b.h*.5,pose:function(f){el.style.strokeDashoffset=L*(1-f)},ou:function(f){var p=el.getPointAtLength(L*f);return [p.x*kx+ox,p.y*ky+oy]}});
  });
 }
 function repose(x,y){ajoute({n:60,y:P.length?P[P.length-1].y:0,pose:function(){},ou:function(){return [x,y]}})}
 function construit(){
  P=[];total=0;var i,b,W=main.offsetWidth,g=W>=700,e=tous('#nom, h2 span, svg.main, .repos');
  for(i=0;i<e.length;i++){
   if(e[i].id==='nom'){dessin(e[i]);finNom=total;b=boite(document.querySelector('.lettre'));repose(b.x+b.w-(W>=1000?178:g?170:44),b.y+b.h-(g?34:18));finNom=total}
   else if(e[i].tagName.toLowerCase()==='svg')dessin(e[i]);
   else if(/repos/.test(e[i].className)){
    // le stylo se range toujours là où il ne cache aucun texte
    b=boite(e[i].parentNode);var q=e[i].getAttribute('data-ou');
    if(q==='titre')repose(g?b.x+b.w+(W>=1000?46:30):W-34,b.y+b.h-8);
    else if(q==='carte')repose(b.x+b.w-(g?(W>=1000?150:-30):92),b.y+b.h-(g?26:24));
    else if(q==='mail')repose(W>=1000?b.x+b.w-190:g?W+40:W-16,b.y+b.h-(g?100:150));
    else repose(W+40,b.y+b.h);
   }
   else mot(e[i]);
  }
 }
 function but(){
  var r=main.getBoundingClientRect(),lim=-r.top+window.innerHeight*.86,i,c=finNom;
  for(i=0;i<P.length;i++){if(P[i].b>finNom&&P[i].y>lim)break;c=P[i].b}
  return Math.max(c,finNom);
 }
 function pose(){
  var i,p,f,o=null;
  for(i=0;i<P.length;i++){p=P[i];f=s>=p.b?1:s<=p.a?0:(s-p.a)/p.n;if(f!==p.fait){p.pose(f);p.fait=f}if(f>0&&s<=p.b)o=p.ou(f)}
  return o||(P.length?P[0].ou(0):null);
 }
 var maxi=0;
 function image(t){
  var dt=Math.min(.05,(t-avant)/1000||.016),d,v,o,e;avant=t;
  maxi=Math.max(maxi,but());d=maxi-s;
  // le nom s'écrit à vitesse d'écriture ; ce qui a déjà été écrit reste écrit
  v=s<finNom?finNom/3.6:Math.max(420,d*2.6);
  s=d<=v*dt?maxi:s+v*dt;
  o=pose();
  if(px===null){px=o[0];py=o[1]}
  e=Math.min(1,dt*(Math.abs(o[1]-py)>innerHeight?60:s===maxi?7:26));px+=(o[0]-px)*e;py+=(o[1]-py)*e;
  stylo.style.webkitTransform=stylo.style.transform='translate('+px.toFixed(1)+'px,'+py.toFixed(1)+'px)';
  if(s===maxi&&Math.abs(px-o[0])+Math.abs(py-o[1])<.6){tourne=false;return}
  requestAnimationFrame(image);
 }
 function lance(){if(!tourne){tourne=true;avant=0;requestAnimationFrame(image)}}
 function refait(){var n=0,i,f=0;for(i=0;i<P.length;i++)if(s>=P[i].b)n=i+1;f=s<finNom?s/finNom:-1;construit();maxi=0;s=f>=0?f*finNom:(n?P[n-1].b:0);pose();lance()}

 if(calme||!window.requestAnimationFrame||!$('nom').viewBox){stylo.style.display='none';html.className='js ecrit'}
 else{
  var parti=false,part=function(){if(parti)return;parti=true;construit();s=0;pose();html.className='js ecrit';lance()};
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(parti)refait();else part()});
  setTimeout(part,1500);
  window.addEventListener('load',function(){if(parti)refait()});
  window.addEventListener('scroll',function(){if(parti)lance()});
  var lw=innerWidth,att;
  window.addEventListener('resize',function(){if(innerWidth===lw)return;lw=innerWidth;clearTimeout(att);att=setTimeout(refait,200)});
 }

 /* Le téléphone du bureau fait défiler les vidéos */
 var vues=tous('.ecran img'),n=0;
 if(!calme)setInterval(function(){if(document.hidden||window.pageYOffset>innerHeight)return;vues[n].className='';n=(n+1)%vues.length;vues[n].className='vu'},2600);

 /* Menu : la partie en cours est soulignée */
 var menu=tous('nav a'),parties=menu.map(function(a){return $(a.getAttribute('href').slice(1))});
 function ici(){var k=-1,j;for(j=0;j<parties.length;j++)if(parties[j].getBoundingClientRect().top<innerHeight*.4)k=j;if(window.pageYOffset+innerHeight>=document.documentElement.scrollHeight-4)k=parties.length-1;for(j=0;j<menu.length;j++)menu[j].className=j===k?'ici':''}
 window.addEventListener('scroll',ici);ici();

 /* Vidéos par thème */
 var filtres=tous('.filtres button'),groupes=tous('.grp');
 filtres.forEach(function(b,i){b.addEventListener('click',function(){
  filtres.forEach(function(x,j){x.className=j===i?'ici':'';x.setAttribute('aria-pressed',j===i?'true':'false')});
  groupes.forEach(function(g,j){g.className=g.className.replace(' non','')+(i&&j!==i-1?' non':'')});
  $('mur').className=i?'mur un':'mur';if(parti)refait();
 })});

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
