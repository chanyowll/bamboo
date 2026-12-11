/* Home intro story: three pinned-jar scenes, then the jar lands in the clay hero and the page scrolls normally. */
(function(){
'use strict';
var root=document.documentElement, main=document.getElementById('top'), foot=document.querySelector('footer'), header=document.getElementById('nav');
var heroJar=document.getElementById('heroJar'), heroArt=heroJar&&heroJar.closest('.hero-art');
function giveUp(){root.classList.remove('st-pre','st-lock','st-flying');root.classList.add('st-done');window.__stReady=true}
if(!main||!foot||!heroJar||!heroArt){giveUp();return}
window.__stReady=true;
heroArt.classList.add('in');

var A='assets/', S='assets/story/';
var JAR_R=1392/1184, CR_R=899/1138;
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- build ---- */
var wrap=document.createElement('div');wrap.id='stWrap';
main.parentNode.insertBefore(wrap,main);wrap.appendChild(main);wrap.appendChild(foot);

function el(html){var d=document.createElement('div');d.innerHTML=html.trim();return d.firstChild}
var heroL=el('<div class="st-layer st-hero" aria-hidden="true"><div class="st-frame">'+
  '<img class="st-grove l" src="'+A+'bamboo-stalks.webp" alt=""><img class="st-grove r" src="'+A+'bamboo-stalks.webp" alt=""><div class="st-ground"></div></div>'+
  '<img class="st-drift" src="'+A+'leaf-a.webp" alt="" style="left:18%;--t:17s;--d:-3s;--r0:20deg;--x1:80px;--x2:10px">'+
  '<img class="st-drift" src="'+A+'leaf-d.webp" alt="" style="left:72%;--t:21s;--d:-11s;--r0:-40deg;--x1:-70px;--x2:-20px">'+
  '<img class="st-drift" src="'+A+'leaf-b.webp" alt="" style="left:86%;--t:19s;--d:-6s;--r0:70deg;--x1:-50px;--x2:-110px;width:3.4%">'+
  '<p class="st-mark">SILICA</p></div>');
var CH=[['chip-leaves','Bamboo leaves','The part usually thrown away'],['chip-blumeana','Native bamboo','<em>Bambusa blumeana</em>'],['chip-silica','Natural silica','Found in the leaf itself'],['chip-research','Research-driven','Refined in the lab'],['chip-zerowaste','Zero waste','Leaves put to work']];
var ingr=el('<div class="st-layer st-ingr" aria-label="What is inside">'+CH.map(function(c){return '<div class="st-chip"><div class="in-w"><div class="st-circ"><i style="background-image:url('+S+c[0]+'.webp)"></i></div><b>'+c[1]+'</b><span>'+c[2]+'</span></div></div>'}).join('')+'</div>');
var RW=[['thumb-skin','Supports firm-looking skin','Silica helps support the collagen and elastin that keep skin firm and supple.'],['thumb-plant','Plant-origin silica','Sourced from bamboo leaves, a renewable plant that grows across the Philippines.'],['thumb-formula','Ready for your formula','A fine white powder made for skincare and cosmetic brands.']];
var bene=el('<div class="st-layer st-bene" aria-label="Benefits"><div class="st-rows">'+RW.map(function(r){return '<div class="st-row"><div class="st-thumb"><i style="background-image:url('+S+r[0]+'.webp)"></i></div><div><h3>'+r[1]+'</h3><p>'+r[2]+'</p></div></div>'}).join('')+'</div></div>');
var cradle=el('<img id="stCradle" src="'+S+'story-cradle.webp" alt="">');
var jar=el('<img id="stJar" src="'+heroJar.getAttribute('src')+'" alt="">');
[heroL,ingr,bene,cradle,jar].forEach(function(n){document.body.appendChild(n)});
var powder=heroArt&&heroArt.querySelector('.powder'),pclone=null;
if(powder){pclone=powder.cloneNode(false);pclone.removeAttribute('class');pclone.id='stPowder';pclone.setAttribute('aria-hidden','true');document.body.appendChild(pclone)}
var heroF=heroL.querySelector('.st-frame'), mark=heroL.querySelector('.st-mark'), rowsEl=bene.querySelector('.st-rows');
var chips=[].slice.call(ingr.querySelectorAll('.st-chip'));

/* ---- easing + channels ---- */
function bez(x1,y1,x2,y2){
  function A_(a,b){return 1-3*b+3*a}function B_(a,b){return 3*b-6*a}function C_(a){return 3*a}
  function calc(t,a,b){return((A_(a,b)*t+B_(a,b))*t+C_(a))*t}
  function slope(t,a,b){return 3*A_(a,b)*t*t+2*B_(a,b)*t+C_(a)}
  return function(x){if(x<=0)return 0;if(x>=1)return 1;var t=x;for(var i=0;i<8;i++){var s=slope(t,x1,x2);if(Math.abs(s)<1e-6)break;t-=(calc(t,x1,x2)-x)/s}
    if(t<0||t>1){var lo=0,hi=1;t=x;while(hi-lo>1e-6){if(calc(t,x1,x2)<x)lo=t;else hi=t;t=(lo+hi)/2}}return calc(t,y1,y2)};
}
var EJ=bez(.3,0,.05,1),EP=bez(.3,0,.15,1),EF=bez(.25,.1,.25,1),EY=bez(.5,0,.1,1),EI=bez(.5,0,0,1);
function Ch(v){this.v=v;this.f=v;this.to=v;this.t0=0;this.dl=0;this.du=0;this.e=EP}
Ch.prototype.go=function(to,du,e,dl,now){this.f=this.v;this.to=to;this.t0=now;this.du=du||0;this.e=e||EP;this.dl=dl||0;if(!du&&!dl)this.v=to};
Ch.prototype.set=function(v){this.v=this.f=this.to=v;this.du=0;this.dl=0};
Ch.prototype.tick=function(now){var t=now-this.t0-this.dl;if(t<0||(this.v===this.to&&t>this.du))return;var p=this.du?Math.min(t/this.du,1):1;this.v=this.f+(this.to-this.f)*this.e(p)};
var ch={jx:new Ch(0),jy:new Ch(0),jw:new Ch(0),hero:new Ch(1),bene:new Ch(0),handOut:new Ch(0),rows:new Ch(0),page:new Ch(0),intro:new Ch(0)};

/* ---- layout ---- */
var L={};
function heroTarget(){ // where the jar sits in the clay hero, at rest
  var r=heroJar.getBoundingClientRect(), off=(1-ch.page.v)*L.vh;
  return {x:r.left+r.width/2,y:r.bottom-off,w:r.width};
}
function layout(){
  var vw=innerWidth, vh=innerHeight;
  var s=Math.max(vw/1440,vh/900), c=Math.min(vw/1440,vh/900);
  var fl=(vw-1440*s)/2, ft=(vh-900*s)/2, ul=(vw-1440*c)/2, ut=(vh-900*c)/2;
  var portrait=vw/vh<0.9, R=root.style;
  function set(k,v){R.setProperty(k,v)}
  set('--st-s',s+'px');set('--st-fl',fl+'px');set('--st-ft',ft+'px');
  function F(x,y,w){return{x:fl+x*s,y:ft+y*s,w:w*s}}
  function U(x,y,w){return{x:ul+x*c,y:ut+y*c,w:w*c}}
  var navB=header?header.getBoundingClientRect().bottom:0;
  L={vw:vw,vh:vh};
  var K0=F(720,720,330); if(portrait)K0.w=Math.min(K0.w,.48*vw);
  var K0top=K0.y-K0.w*JAR_R; if(K0top<navB+16){var sh=navB+16-K0top;K0.y+=sh;}
  var chip,K1,K2,pts;
  if(!portrait){
    chip=Math.max(44,116*c);
    set('--chip',chip+'px');set('--cn',Math.max(12,21*c)+'px');set('--cs',Math.max(11,17.5*c)+'px');
    var dy=Math.max(0,navB+10-(ut+196*c-chip/2)), kx=Math.max(c,.96*vw/1440);
    pts=[[230,421],[454,268],[720,196],[988,278],[1212,439]].map(function(p){return{x:vw/2+(p[0]-720)*kx,y:ut+p[1]*c+dy}});
    K1=U(720,1012,466);K1.y+=dy;
    K2=U(465,660,300);
    set('--rt',Math.max(48,96*c)+'px');set('--rh',Math.max(14,25*c)+'px');set('--rp',Math.max(11,16.5*c)+'px');set('--rg',Math.max(14,40*c)+'px');set('--rw',Math.max(200,330*c)+'px');
    rowsEl.style.left=(ul+915*c)+'px';rowsEl.style.right='';rowsEl.style.top=(navB+(vh-navB)/2)+'px';rowsEl.style.transform='translateY(-44%)';
  }else{
    chip=Math.min(Math.max(58,.17*vw),96);
    var cn=Math.min(Math.max(12,.034*vw),17), cs=Math.min(Math.max(11,.029*vw),15);
    set('--chip',chip+'px');set('--cn',cn+'px');set('--cs',cs+'px');
    var top=Math.max(64,.06*vh,navB+10)+chip/2+8, row2=top+chip+Math.max(84,.10*vh), a=.55*chip;
    pts=[{x:.25*vw,y:row2+a},{x:.20*vw,y:top+.35*chip+a},{x:.5*vw,y:top+a},{x:.80*vw,y:top+.35*chip+a},{x:.75*vw,y:row2+a}];
    var w1=Math.min(.72*vw,.42*vh), lowest=row2+a+chip/2+chip*.2+cn*1.3+cs*2.7;
    K1={x:vw/2,y:Math.max(vh+.16*w1*JAR_R,lowest+10+w1*JAR_R),w:w1};
    K2={x:vw/2,y:.84*vh,w:Math.min(.40*vw,.22*vh)};
    set('--rt',Math.min(Math.max(48,.13*vw),76)+'px');set('--rh',Math.min(Math.max(15,.042*vw),22)+'px');set('--rp',Math.min(Math.max(12,.033*vw),16)+'px');set('--rg',Math.min(Math.max(12,.022*vh),26)+'px');set('--rw','none');
    var side=Math.max(18,.06*vw);
    rowsEl.style.left=side+'px';rowsEl.style.right=side+'px';rowsEl.style.top=(navB+Math.max(16,.03*vh))+'px';rowsEl.style.transform='none';
  }
  var cw=portrait?Math.min(chip*2.3,.29*vw):chip*2.3;
  chips.forEach(function(e,i){e.style.left=pts[i].x+'px';e.style.top=pts[i].y+'px';e.style.width=cw+'px'});
  var hw=K2.w*2.25;
  L.hw=hw;L.hx0=K2.x-.47*hw;L.htop=K2.y-.62*(K2.w*JAR_R)-.5*(hw*CR_R);
  cradle.style.width=hw+'px';
  L.K=[K0,K1,K2];
  var W=Math.max(K0.w,K1.w,K2.w,heroJar.getBoundingClientRect().width||0);L.W=W;jar.style.width=W+'px';
  /* wordmark behind the jar's upper quarter */
  var target=portrait?.9*vw:Math.min(960*s,.9*vw);
  var cv=layout.cv||(layout.cv=document.createElement('canvas')), cx=cv.getContext('2d');
  var fam='"DM Serif Display", Georgia, serif';
  cx.font='400 100px '+fam; var m=cx.measureText('SILICA'), fs=100*target/m.width;
  cx.font='400 '+fs+'px '+fam; m=cx.measureText('SILICA');
  var asc=m.fontBoundingBoxAscent||fs*.94, desc=m.fontBoundingBoxDescent||fs*.3, capH=m.actualBoundingBoxAscent||fs*.7;
  var capTopOff=(fs-(asc+desc))/2+asc-capH, jh=K0.w*JAR_R, capTop=Math.max(K0.y-jh+.25*jh-capH/2,navB+12);
  mark.style.fontSize=fs+'px';mark.style.top=(capTop-capTopOff)+'px';
}

/* ---- render ---- */
function render(){
  var vh=L.vh, io=ch.intro.v*vh, W=L.W;
  jar.style.transform='translate3d('+(ch.jx.v-W/2)+'px,'+(ch.jy.v-W*JAR_R+io)+'px,0) scale('+(ch.jw.v/W)+')';
  heroF.style.transform='translate3d(0,'+io+'px,0) scale('+(1+(1-ch.hero.v)*.06)+')';
  heroL.style.opacity=ch.hero.v;heroL.style.visibility=ch.hero.v<.005?'hidden':'visible';
  bene.style.transform='translateY('+((1-ch.bene.v)*100)+'%)';
  rowsEl.style.opacity=ch.rows.v;
  wrap.style.transform=ch.page.v>=1?'':'translate3d(0,'+((1-ch.page.v)*vh)+'px,0)';
  if(pclone&&root.classList.contains('st-flying')){var pr=powder.getBoundingClientRect();pclone.style.width=pr.width+'px';pclone.style.transform='translate3d('+pr.left+'px,'+pr.top+'px,0)'}
  var hx=L.hx0-ch.handOut.v*(L.hx0+1.05*L.hw);
  cradle.style.transform='translate3d('+hx+'px,'+(L.htop+(1-ch.bene.v)*vh)+'px,0)';
  cradle.style.visibility=(ch.bene.v<.001||ch.handOut.v>.999)?'hidden':'visible';
}
var running=false;
function frame(now){for(var k in ch)ch[k].tick(now);render();if(running)requestAnimationFrame(frame)}
function startLoop(){if(!running){running=true;requestAnimationFrame(frame)}}

/* ---- states: 0 grove, 1 inside, 2 benefits, 3 home page ---- */
var state=0,timers=[];
function later(fn,ms){timers.push(setTimeout(fn,ms))}
function clearT(){timers.forEach(clearTimeout);timers=[]}
function setOn(n){ingr.classList.toggle('on',n===1);bene.classList.toggle('on',n===2)}
function lock(){root.classList.add('st-lock');root.classList.remove('st-done');if(scrollY)scrollTo(0,0)}
function finish(){ // hand the jar over to the clay hero and give the page back
  root.classList.remove('st-flying','st-lock');root.classList.add('st-done');running=false;ch.page.set(1);render();
}
function go(n,instant){
  n=Math.max(0,Math.min(3,n));
  var from=state, now=performance.now(), K=L.K;
  clearT();
  if(from===3&&n<3){ // coming back up from the page
    lock();layout();var t=heroTarget();ch.jx.set(t.x);ch.jy.set(t.y);ch.jw.set(t.w);ch.page.set(1);
    root.classList.add('st-flying');startLoop();
  }
  state=n;
  if(instant||reduce){snap();setOn(n);if(n===3)finish();return}
  ingr.classList.remove('on');bene.classList.remove('on');
  function jarTo(k,du,e){ch.jx.go(k.x,du,e,0,now);ch.jy.go(k.y,du,e,0,now);ch.jw.go(k.w,du,e,0,now)}
  if(n===0){jarTo(K[0],1150,EJ);ch.hero.go(1,700,EP,0,now);ch.bene.go(0,650,EP,0,now);ch.handOut.go(0,650,EP,0,now);ch.rows.go(0,400,EF,0,now);ch.page.go(0,650,EP,0,now)}
  if(n===1){jarTo(K[1],1150,EJ);ch.hero.go(0,700,EP,0,now);ch.bene.go(0,650,EP,0,now);ch.handOut.go(0,650,EP,0,now);ch.rows.go(0,400,EF,0,now);ch.page.go(0,650,EP,0,now);
    later(function(){ingr.classList.add('on')},n>from?700:600)}
  if(n===2){jarTo(K[2],1150,EJ);ch.hero.go(0,700,EP,0,now);ch.bene.go(1,650,EP,0,now);
    if(from===3){ch.page.go(0,750,EP,0,now);ch.handOut.go(0,650,EP,250,now);ch.rows.go(1,500,EF,400,now)}else{ch.page.go(0,650,EP,0,now);ch.handOut.go(0,650,EP,0,now);ch.rows.go(1,500,EF,0,now)}
    later(function(){bene.classList.add('on')},from===3?450:550)}
  if(n===3){
    root.classList.add('st-flying');
    var t=heroTarget();
    if(from===2){ch.jx.go(t.x,900,EJ,0,now);ch.jy.go(t.y,1500,EY,0,now);ch.jw.go(t.w,1500,EJ,0,now)}else jarTo(t,1150,EJ);
    ch.hero.go(0,700,EP,0,now);ch.handOut.go(1,600,EP,0,now);ch.rows.go(0,400,EF,0,now);ch.page.go(1,750,EP,300,now);
    if(from<2)ch.bene.go(1,650,EP,0,now);
    later(finish,1560);
  }
}
function snap(){
  if(state<3){var k=L.K[state];ch.jx.set(k.x);ch.jy.set(k.y);ch.jw.set(k.w)}
  ch.hero.set(state===0?1:0);ch.bene.set(state>=2?1:0);ch.handOut.set(state===3?1:0);ch.rows.set(state===2?1:0);ch.page.set(state===3?1:0);
  if(state===3){var t=heroTarget();ch.jx.set(t.x);ch.jy.set(t.y);ch.jw.set(t.w)}
  render();
}

/* ---- input: one gesture = one step while the story is pinned ---- */
var lockUntil=0,acc=0,lastT=0,lastD=0,lastScrollT=0;
addEventListener('scroll',function(){lastScrollT=performance.now()},{passive:true});
function pinned(){return root.classList.contains('st-lock')}
function step(d){var now=performance.now();if(now<lockUntil)return;var n=state+d;if(n<0||n>3)return;lockUntil=now+1000;acc=0;go(n)}
function atTopReady(){return state===3&&scrollY<=0&&performance.now()-lastScrollT>300&&performance.now()>lockUntil}
addEventListener('wheel',function(e){
  var now=performance.now(), d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
  var fresh=now-lastT>160||Math.abs(d)>1.6*Math.abs(lastD)+4;
  lastT=now;lastD=d;
  if(!pinned()){
    if(d<0&&fresh&&atTopReady()){e.preventDefault();step(-1)}
    return;
  }
  e.preventDefault();
  if(now<lockUntil)return;
  if(fresh)acc=0;
  acc+=d;
  if(Math.abs(acc)>24)step(acc>0?1:-1);
},{passive:false});
var ty=null;
addEventListener('touchstart',function(e){ty=e.touches[0].clientY},{passive:true});
addEventListener('touchmove',function(e){
  if(ty===null)return;
  var d=ty-e.touches[0].clientY;
  if(pinned()){if(!(e.target.closest&&e.target.closest('a,button')))e.preventDefault();if(Math.abs(d)>40){step(d>0?1:-1);ty=null}return}
  if(d<-60&&atTopReady()){e.preventDefault();step(-1);ty=null}
},{passive:false});
addEventListener('touchend',function(){ty=null});
addEventListener('keydown',function(e){
  if(e.target.closest&&e.target.closest('input,textarea,select'))return;
  var k=e.key;
  if(pinned()){
    if(k==='ArrowDown'||k==='PageDown'||k===' '){e.preventDefault();step(1)}
    else if(k==='ArrowUp'||k==='PageUp'){e.preventDefault();step(-1)}
    else if(k==='Home'){e.preventDefault();lockUntil=0;go(0)}
    else if(k==='End'){e.preventDefault();lockUntil=0;go(3)}
  }else if((k==='ArrowUp'||k==='PageUp')&&atTopReady()){e.preventDefault();step(-1)}
});
addEventListener('resize',function(){if(state<3||pinned()){layout();snap()}});
window.bambooStory={go:go,get state(){return state}};

/* ---- start ---- */
var skip=!!location.hash;
if('scrollRestoration' in history&&!skip)history.scrollRestoration='manual';
if(skip){state=3;giveUp();return}
lock();
var started=false;
function begin(){
  if(started)return;started=true;
  scrollTo(0,0);layout();snap();
  root.classList.remove('st-pre');
  startLoop();
  if(reduce)return;
  ch.intro.set(.276);ch.intro.go(0,1600,EI,0,performance.now());render();
  mark.style.transition='opacity .45s ease-out .06s';mark.style.opacity=0;
  requestAnimationFrame(function(){mark.style.opacity=1});
}
var waits=[jar,cradle].map(function(im){return im.complete?Promise.resolve():new Promise(function(r){im.onload=im.onerror=r})});
if(document.fonts&&document.fonts.load)waits.push(document.fonts.load('400 100px "DM Serif Display"').catch(function(){}));
Promise.all(waits).then(begin);
setTimeout(begin,3500);
})();
