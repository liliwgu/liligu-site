// Commercial page backdrop, fixed to the window behind everything: a sheet of small + signs. Pass over one and it flips once in 3D
// and settles, an open grid connects behind it, and the sheet lifts toward the cursor. The grid fades a moment later.
// Picked by Lili 2026-12-28 ("Flip in 3D"), in place of the earlier polka dots.
(function(){
if(!document.getElementById('brand'))return;
var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
var cv=document.createElement('canvas');cv.className='dots-bg';cv.setAttribute('aria-hidden','true');document.body.insertBefore(cv,document.body.firstChild);
var g=cv.getContext('2d'),W=0,H=0,cols=0,rows=0,M=[],rest=[0,0,0],hot=[0,0,0],hotCss='',run=false,last=0,calm=0;
var C=48,ARM=7,TURN=1.1,REACH=115; // square size, half the width of a +, seconds per flip, how near counts as passing over
var R=120,HIGH=70;                 // width and height of the lift
var P={x:0,y:0,px:0,py:0,on:false,touch:false}; // the cursor or finger
var S={x:0,y:0,vx:0,vy:0,h:0,vh:0};             // the lift: where it is and how high, on springs
function soft(t){return t*t*t*(t*(t*6-15)+10)} // starts and stops with no jolt
function rgb(name){var h=getComputedStyle(document.documentElement).getPropertyValue(name).trim().replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');var n=parseInt(h,16);return [n>>16&255,n>>8&255,n&255]}
function mix(k){return 'rgb('+rest.map(function(v,i){return Math.round(v+(hot[i]-v)*k)}).join(',')+')'}
function colors(){rest=rgb('--dot');hot=rgb('--teal');hotCss=mix(1);wake()}

function size(){var d=Math.min(2,devicePixelRatio||1);W=document.documentElement.clientWidth;H=cv.clientHeight||innerHeight;
  cv.width=innerWidth*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);
  cols=Math.ceil(W/C)+2;rows=Math.ceil(H/C)+2;var x0=(W%C)/2-C/2;M=[];
  for(var j=0;j<rows;j++)for(var i=0;i<cols;i++)M.push({x:x0+i*C,y:(j-.25)*C,k:(i*7+j*13)%10/10,a:0,c:0,t:0,wait:0,hold:0,done:false,near:false,ux:.7,uy:.7});
  wake()}

// ---- The 3D sheet: height lifts a point and brings it nearer
function lift(x,y){var dx=x-S.x,dy=y-S.y,q=dx*dx+dy*dy;return q>R*R*5?0:S.h*Math.exp(-q/(R*R*.9))}
function see(x,y){var z=lift(x,y),k=z/(420-z);return [x+(x-S.x)*k,y+(y-S.y)*k-z*.62]}
function follow(dt){var goal=P.on?(P.touch?HIGH*.6:HIGH):0,t=dt/2;
  if(P.on&&Math.abs(S.h)<1){S.x=P.x;S.y=P.y;S.vx=S.vy=0}
  for(var i=0;i<2;i++){
    if(P.on){S.vx+=((P.x-S.x)*150-S.vx*22)*t;S.vy+=((P.y-S.y)*150-S.vy*22)*t;S.x+=S.vx*t;S.y+=S.vy*t}
    S.vh+=((goal-S.h)*70-S.vh*11)*t;S.h+=S.vh*t}
  if(Math.abs(S.h-goal)>.1||Math.abs(S.vh)>.3||(P.on&&Math.abs(P.x-S.x)+Math.abs(P.y-S.y)>.5))return true;
  if(!P.on)S.h=S.vh=0;
  return false}

// ---- Each +
// distance to the path since the last frame, so a fast swipe doesn't skip any
function gap(m){var ax=P.x-P.px,ay=P.y-P.py,l=ax*ax+ay*ay,t=l?Math.max(0,Math.min(1,((m.x-P.px)*ax+(m.y-P.py)*ay)/l)):0;return Math.hypot(m.x-P.px-ax*t,m.y-P.py-ay*t)}
function step(m,dt){var d=P.on?gap(m):1e9,n=d<REACH;
  if(n&&!m.near&&!m.t){m.t=.0001;m.ux=Math.SQRT1_2*(m.x<P.x?-1:1);m.uy=Math.SQRT1_2*(m.y<P.y?-1:1);m.wait=Math.max(0,d/REACH-.2)*.14}
  if(n)m.hold=1.5+m.k*.5;
  m.near=n;
  if(m.t>0){if(m.wait>0)m.wait-=dt;else m.t+=dt/TURN;
    if(m.t>.82&&!m.done){m.done=true;m.hold=2+m.k*.5}
    if(m.t>=1)m.t=0}
  else if(m.done&&!n&&(m.hold-=dt)<=0)m.done=false;
  var a=m.done?1:0,c=m.t>0||m.done?1:0;
  m.a=Math.max(0,Math.min(1,m.a+dt*(a?1.5:-.8)));
  m.c+=(c-m.c)*(1-Math.exp(-(c?9:2.5)*dt));if(Math.abs(m.c-c)<.004)m.c=c;
  return m.t>0||m.done||m.a>0||m.c>0}
// a half turn in 3D around a diagonal, which is what lets the + land exactly on itself
function tip(m,x,y){var e=soft(m.t)*Math.PI,r=x*m.ux+y*m.uy,k=60/(60-r*Math.sin(e)*2.2),c=r*(Math.cos(e)-1);return see(m.x+(x+m.ux*c)*k,m.y+(y+m.uy*c)*k)}
function plus(m){var a=tip(m,-ARM,0),b=tip(m,ARM,0),c=tip(m,0,-ARM),d=tip(m,0,ARM);
  g.strokeStyle=mix(m.c);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.moveTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.stroke()}
// a grid line grows from halfway between two + signs, bending with the sheet
function rule(m,o){var a=Math.min(m.a,o.a);if(a<=0)return;
  var k=soft(a),u=(m.x+o.x)/2,v=(m.y+o.y)/2,x=u+(m.x-u)*k,y=v+(m.y-v)*k,dx=(o.x-m.x)*k,dy=(o.y-m.y)*k,n=S.h?6:1,p=see(x,y);
  g.globalAlpha=.48*k;g.beginPath();g.moveTo(p[0],p[1]);
  for(var i=1;i<=n;i++){p=see(x+dx*i/n,y+dy*i/n);g.lineTo(p[0],p[1])}
  g.stroke()}

// ---- Words: the backdrop fades behind any text on screen, so it stays easy to read
var words=[],io='IntersectionObserver' in window&&new IntersectionObserver(function(es){es.forEach(function(e){var i=words.indexOf(e.target);if(e.isIntersecting&&i<0)words.push(e.target);else if(!e.isIntersecting&&i>=0)words.splice(i,1)});wake()});
if(io)document.querySelectorAll('#brand h2,#brand h3,#brand h4,#brand p,#brand dl,#brand li,#brand .links').forEach(function(e){io.observe(e)});
function quiet(){g.globalCompositeOperation='destination-out';g.globalAlpha=.68;
  words.forEach(function(e){var r=e.getBoundingClientRect();if(r.width)g.fillRect(r.left-6,r.top-3,r.width+12,r.height+6)});
  g.globalCompositeOperation='source-over'}

function draw(dt){var busy=still?false:follow(dt),i,j,m;
  if(!still)for(i=0;i<M.length;i++)if(step(M[i],dt))busy=true;
  P.px=P.x;P.py=P.y;
  g.clearRect(0,0,innerWidth,H);g.strokeStyle=hotCss;g.lineWidth=1;
  for(j=0;j<rows;j++)for(i=0;i<cols;i++){m=M[j*cols+i];if(!m.a)continue;if(i<cols-1)rule(m,M[j*cols+i+1]);if(j<rows-1)rule(m,M[(j+1)*cols+i])}
  g.globalAlpha=.9;g.lineWidth=1.3;M.forEach(plus);quiet();
  return busy}
// it only draws while something is moving, then sleeps
function loop(t){var dt=Math.min(.05,(t-last)/1000||.016);last=t;calm=draw(dt)?0:calm+1;if(calm<10&&!document.hidden)requestAnimationFrame(loop);else run=false}
function wake(){calm=0;if(!run&&M.length){run=true;last=performance.now();requestAnimationFrame(loop)}}

var let0;
function at(e){clearTimeout(let0);if(!P.on){P.px=e.clientX;P.py=e.clientY}P.x=e.clientX;P.y=e.clientY;P.on=true;P.touch=e.pointerType==='touch';wake()}
function off(){P.on=false;wake()}
if(!still){
  addEventListener('pointermove',at,{passive:true});
  document.documentElement.addEventListener('pointerleave',function(e){if(e.pointerType!=='touch')off()});
  // on a phone it answers a tap or a sideways drag, more gently, and lets go just after the finger lifts or the page starts to scroll
  addEventListener('pointerdown',at,{passive:true});
  ['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(e){if(e.pointerType==='touch'){clearTimeout(let0);let0=setTimeout(off,450)}})})}
addEventListener('scroll',wake,{passive:true}); // keeps the quiet patches lined up with the words
document.addEventListener('visibilitychange',function(){if(!document.hidden)wake()});
// the phone address bar hiding or showing fires resize too, so only a real change of size redraws
var rt;addEventListener('resize',function(){if(document.documentElement.clientWidth===W&&(cv.clientHeight||innerHeight)===H)return;clearTimeout(rt);rt=setTimeout(size,150)});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',colors);
new MutationObserver(colors).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
colors();size();
})();
