// home: Tim's watercolor FILM REEL card covers the reel; press it and the reel plays with sound in place.
// With motion on, the reel also rises from below as you scroll, and the page dims around it while it plays.
(function(){var st=document.querySelector('.stage');if(!st)return;var fig=st.querySelector('.reel-embed'),b=fig.querySelector('.dim'),f=fig.querySelector('iframe');
var V='https://player.vimeo.com',ID='158287395',playing=false;
function send(m,v){try{f.contentWindow.postMessage(JSON.stringify(v===undefined?{method:m}:{method:m,value:v}),V)}catch(e){}}
// the Vimeo player is only fetched when you press play, so the first screen loads fast
b.addEventListener('click',function(){fig.classList.add('playing');playing=true;f.src=V+'/video/'+ID+'?autoplay=1&title=0&byline=0&portrait=0&dnt=1';b.tabIndex=-1;spot()});
f.addEventListener('load',function(){if(f.src){send('addEventListener','play');send('addEventListener','pause');send('addEventListener','ended')}});
addEventListener('message',function(e){if(e.origin!==V||e.source!==f.contentWindow)return;var d;try{d=typeof e.data==='string'?JSON.parse(e.data):e.data}catch(x){return}
if(!d||!d.event)return;if(d.event==='play')playing=true;else if(d.event==='pause'||d.event==='ended')playing=false;spot()});
var calm=!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches;
var R=document.documentElement,sp=null,tick=false;
// spotlight: the rest of the page dims while the reel is playing and fully in view (motion on only)
function spot(){if(!sp)return;var r=fig.querySelector('.frame').getBoundingClientRect(),hd=document.querySelector('header.site'),t=hd?hd.getBoundingClientRect().bottom:0;var vis=(Math.min(r.bottom,innerHeight)-Math.max(r.top,t))/r.height;var k=playing?(vis-.7)/.28:0;k=k<0?0:k>1?1:k;k=k*(fig.style.getPropertyValue('--p')>.9?1:0);R.style.setProperty('--spot',k.toFixed(3));R.classList.toggle('spotlit',k>0);st.classList.toggle('lit',k>.5)}
if(calm)return;
st.classList.add('roll');var scr=st.querySelector('.screen');sp=document.createElement('div');sp.className='spot';sp.setAttribute('aria-hidden','true');scr.insertBefore(sp,fig);
// rise: 0 while the frame's natural top sits at the bottom of the window, 1 once it has climbed most of the way up
function rise(){tick=false;var vh=innerHeight,y=scr.getBoundingClientRect().top+fig.offsetTop;
var p=(vh-y)/(vh*.75);p=p<0?0:p>1?1:p;p=1-Math.pow(1-p,2);fig.style.setProperty('--p',p.toFixed(3));spot()}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(rise)}},{passive:true});addEventListener('resize',rise);rise();
})();
