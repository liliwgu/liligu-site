// home: the reel rises from below as you scroll and plays silently; without motion it stays a click-to-play player under the title
(function(){var st=document.querySelector('.stage');if(!st)return;var b=st.querySelector('.reel-embed .dim'),f=st.querySelector('.reel-embed iframe'),fig=st.querySelector('.reel-embed');
var V='https://player.vimeo.com',ID='158287395';function send(m,v){try{f.contentWindow.postMessage(JSON.stringify(v===undefined?{method:m}:{method:m,value:v}),V)}catch(e){}}
var calm=!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator.connection&&navigator.connection.saveData);
// the Vimeo player is only fetched when it's needed, so the first screen loads fast: when you press play,
// or (with motion on) once you scroll it close to view, where it starts playing silently as before
if(calm){b.addEventListener('click',function(){b.classList.add('gone');f.src=V+'/video/'+ID+'?autoplay=1&title=0&byline=0&portrait=0&dnt=1';setTimeout(function(){b.remove()},400)});return}
st.classList.add('roll');var near=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;near.disconnect();f.src=V+'/video/'+ID+'?background=1&dnt=1'},{rootMargin:'0px 0px 20% 0px'});near.observe(fig);f.title='Lili Gu film reel, playing silently';f.addEventListener('load',function(){send('addEventListener','timeupdate')});
var snd=st.querySelector('.rl-snd'),pz=st.querySelector('.rl-pz');snd.hidden=pz.hidden=false;var at=0,paused=false,sound=false,tick=false;
addEventListener('message',function(e){if(e.origin!==V||e.source!==f.contentWindow)return;var d;try{d=typeof e.data==='string'?JSON.parse(e.data):e.data}catch(x){return}
if(d&&(d.event==='timeupdate'||d.event==='playProgress')&&d.data)at=d.data.seconds});
// rise: 0 while the frame's natural top sits at the bottom of the window, 1 once it has climbed most of the way up
var scr=st.querySelector('.screen');var sp=document.createElement('div');sp.className='spot';sp.setAttribute('aria-hidden','true');scr.insertBefore(sp,fig);var R=document.documentElement;

function rise(){tick=false;var vh=innerHeight,y=scr.getBoundingClientRect().top+fig.offsetTop;
var p=(vh-y)/(vh*.75);p=p<0?0:p>1?1:p;p=1-Math.pow(1-p,2);fig.style.setProperty('--p',p.toFixed(3));spot()}
// how much of the frame is on screen (below the header): dim from 70% visible, full at 100%; none while paused
function spot(){var r=fig.querySelector('.frame').getBoundingClientRect(),hd=document.querySelector('header.site'),t=hd?hd.getBoundingClientRect().bottom:0;var vis=(Math.min(r.bottom,innerHeight)-Math.max(r.top,t))/r.height;var k=paused?0:(vis-.7)/.28;k=k<0?0:k>1?1:k;k=k*(fig.style.getPropertyValue('--p')>.9?1:0);R.style.setProperty('--spot',k.toFixed(3));R.classList.toggle('spotlit',k>0);st.classList.toggle('lit',k>.5)}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(rise)}},{passive:true});addEventListener('resize',rise);rise();
pz.addEventListener('click',function(){paused=!paused;send(paused?'pause':'play');pz.textContent=paused?'Play':'Pause';pz.setAttribute('aria-pressed',paused);spot()});
snd.addEventListener('click',function(){sound=true;st.classList.add('sound');f.src=V+'/video/'+ID+'?autoplay=1&title=0&byline=0&portrait=0&dnt=1#t='+Math.floor(at)+'s';f.title='Lili Gu film reel';snd.remove();pz.remove()});
new IntersectionObserver(function(es){if(sound||paused)return;send(es[0].isIntersecting?'play':'pause')}).observe(fig);
})();
