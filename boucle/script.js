// Écrit en JavaScript classique (ES5) pour fonctionner sur les anciens iPad.
(function(){
 var $=function(i){return document.getElementById(i)},html=document.documentElement;

 /* La boucle : un ruban de mèches enroulé en hélice. Tendue, elle devient un trait ; relâchée, elle rebondit. */
 var hero=$('accueil'),toile=$('toile'),prise=$('prise'),aide=$('aide'),c=toile.getContext&&toile.getContext('2d');
 var calme=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
 var W,H,X,R,L0,LM,TOURS=4.4,PAS=34,MECHES,px=1,meches=[],tons=[],NT=16;
 var L,vL=0,D=0,vD=0,tient=false,tourne=false,avant=0,cL,cD;
 function alea(n){var s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)}
 function mesure(){
  var large=innerWidth>=700&&innerWidth>=innerHeight;
  W=hero.offsetWidth;H=hero.offsetHeight;
  X=W*(large?.38:.25);R=large?Math.min(W*.034,H*.062):Math.min(W*.074,H*.055);
  L0=large?H*.47:H*.4;LM=H*1.06;MECHES=large?120:84;
  px=Math.min(window.devicePixelRatio||1,2);
  toile.width=W*px;toile.height=H*px;toile.style.width=W+'px';toile.style.height=H+'px';
  prise.style.left=(X-R*2.2)+'px';prise.style.width=R*4.4+'px';prise.style.height=(L0+R)+'px';
  aide.style.left=X-(large?R*2.9:36)+'px';aide.style.top=(large?L0*.72:L0+R*1.2)+'px';
  meches=[];
  // Les cheveux se regroupent en petites mèches ; quelques-uns s'échappent.
  for(var j=0;j<MECHES;j++){
   var g=Math.floor(j/MECHES*9),libre=alea(j+21)>.93,u=(g+.5)/9-.5+(alea(j+60)-.5)*.13;
   meches.push({u:u*(libre?1.5:1),r:1+(alea(g)-.5)*.16+(alea(j)-.5)*(libre?.26:.1),f:(alea(g+90)-.5)*.3+(alea(j+90)-.5)*(libre?.4:.1),b:1-alea(g+40)*.08-alea(j+40)*.05,t:(alea(j+7)-.5)*.5+(alea(g+5)-.5)*.25,o:alea(j+3)*6.28,l:libre?.5:.7+alea(j+13)*.6});
  }
 }
 // Du brun presque noir au reflet chaud, comme sur ses photos
 for(var k=0;k<NT;k++){var q=k/(NT-1),q2=q*q;tons.push('rgb('+Math.round(15+q*42+q2*108)+','+Math.round(9+q*26+q2*92)+','+Math.round(8+q*20+q2*78)+')')}
 function dessine(){
  c.setTransform(px,0,0,px,0,0);c.clearRect(0,0,W,H);
  var e=Math.min(1,Math.max(0,L/LM)),e0=L0/LM,a=Math.sqrt(Math.max(0,1-e*e)/(1-e0*e0)),bande=L0/TOURS*.62*Math.min(1,a)+3;
  a=Math.min(a,1.16);
  var N=TOURS*PAS,seaux=[[],[]],p,j,i,m,s,ph,rr,x,y,z,ox,oy,oz,l,w,g;
  for(p=0;p<2;p++)for(i=0;i<NT;i++)seaux[p].push([]);
  for(j=0;j<MECHES;j++){
   m=meches[j];ox=null;
   for(i=0;i<=N;i++){
    s=i/N;if(s>m.b)break;
    ph=s*TOURS*6.2832+m.f+.6;
    rr=R*a*m.r*(.35+.65*Math.min(1,s*4.5))*(1-.3*Math.max(0,(s-.7)/.3));
    w=bande*(.35+.65*Math.min(1,s*5))*(1-.93*Math.max(0,(s-.68)/.32));
    z=Math.sin(ph);
    x=X+Math.cos(ph)*rr+D*s*s+Math.sin(s*7+1)*R*.09+Math.sin(s*3+m.o)*1.2;
    // les tours se resserrent vers la pointe
    y=-14+L*(s*1.12-.12*s*s)+m.u*w+z*rr*.42;
    if(ox!==null){
     // lumière venant de la gauche, reflet étroit au milieu du ruban
     l=Math.cos(ph-2.2);l=l>0?l*l*l*l:0;g=1-Math.abs(m.u+.1)*1.7;
     l=(l*Math.max(.12,g)*.8*(1+m.t)+.1+m.t*.14)*(z>0?1:.4);
     l=Math.max(0,Math.min(NT-1,Math.round(l*(NT-1))));
     seaux[z>0?1:0][l].push(ox,oy,x,y);
    }
    ox=x;oy=y;
   }
  }
  c.lineCap='round';c.lineWidth=Math.max(.7,R*.021);
  for(p=0;p<2;p++)for(i=0;i<NT;i++){
   m=seaux[p][i];if(!m.length)continue;
   c.strokeStyle=tons[i];c.beginPath();
   for(j=0;j<m.length;j+=4){c.moveTo(m[j],m[j+1]);c.lineTo(m[j+2],m[j+3])}
   c.stroke();
  }
 }
 function image(t){
  var dt=Math.min(.034,(t-avant)/1000||.016),n;avant=t;
  if(tient){L+=(cL-L)*.35;D+=(cD-D)*.35;vL=vD=0}
  else for(n=0;n<3;n++){
   vL+=(-118*(L-L0)-3.6*vL)*dt/3;L+=vL*dt/3;
   vD+=(-46*D-2.2*vD)*dt/3;D+=vD*dt/3;
  }
  dessine();
  if(!tient&&Math.abs(L-L0)<.3&&Math.abs(vL)<2&&Math.abs(D)<.3&&Math.abs(vD)<2){L=L0;D=0;tourne=false;dessine();return}
  requestAnimationFrame(image);
 }
 function lance(){if(!tourne){tourne=true;avant=0;requestAnimationFrame(image)}}
 function pret(){if(!/pret/.test(html.className))html.className+=' pret'}
 setTimeout(pret,2500);
 if(c&&window.requestAnimationFrame){
  mesure();
  if(calme||document.hidden){L=L0;dessine();pret()}
  else{L=LM;dessine();setTimeout(function(){pret();vD=R*5;lance()},650)}
  var x0,y0,l0,d0;
  var debut=function(x,y){tient=true;x0=x;y0=y;l0=L;d0=D;cL=L;cD=D;html.className+=' tire';lance()};
  var bouge=function(x,y){if(!tient)return;cL=Math.max(L0*.72,Math.min(LM*.995,l0+(y-y0)*1.15));cD=Math.max(-W*.4,Math.min(W*.5,d0+(x-x0)*1.1))};
  var fin=function(){tient=false};
  prise.addEventListener('touchstart',function(e){e.preventDefault();debut(e.touches[0].clientX,e.touches[0].clientY)},false);
  prise.addEventListener('touchmove',function(e){e.preventDefault();bouge(e.touches[0].clientX,e.touches[0].clientY)},false);
  prise.addEventListener('touchend',fin);prise.addEventListener('touchcancel',fin);
  prise.addEventListener('mousedown',function(e){e.preventDefault();debut(e.clientX,e.clientY)});
  window.addEventListener('mousemove',function(e){bouge(e.clientX,e.clientY)});
  window.addEventListener('mouseup',fin);
  // Un léger balancement quand on fait défiler la page
  var ys=window.pageYOffset;
  window.addEventListener('scroll',function(){var d=window.pageYOffset-ys;ys=window.pageYOffset;if(calme||tient||ys>H)return;vL-=Math.max(-60,Math.min(60,d))*3;lance()});
  var lw=innerWidth;
  window.addEventListener('resize',function(){if(innerWidth===lw&&Math.abs(hero.offsetHeight-H)<2)return;lw=innerWidth;mesure();L=L0;D=vL=vD=0;dessine()});
 }else{aide.style.display='none';pret()}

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
