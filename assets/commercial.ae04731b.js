document.querySelectorAll('.vid').forEach(function(b){b.addEventListener('click',function(){if(window.lgPop){lgPop(b.dataset.src,b.getAttribute('aria-label').replace(/^Play /,''));return}var f=document.createElement('iframe');f.src=b.dataset.src;f.title=b.getAttribute('aria-label').replace(/^Play /,'');f.allow='autoplay; fullscreen; picture-in-picture';f.allowFullscreen=true;b.replaceWith(f);if(window.lgSpot)lgSpot(f);});});
// spotlight: while a video you started is playing and mostly in view, the rest of the page dims
(function(){var R=document.documentElement,ov=null,list=[],tick=false;
function vis(el){var r=el.getBoundingClientRect(),hd=document.querySelector('header.site'),t=hd?hd.getBoundingClientRect().bottom:0;return (Math.min(r.bottom,innerHeight)-Math.max(r.top,t))/r.height}
function paint(){tick=false;var best=0,who=null;list.forEach(function(v){var k=v.on?(vis(v.f)-.7)/.28:0;k=k<0?0:k>1?1:k;if(k>best){best=k;who=v}});
list.forEach(function(v){v.box.classList.toggle('spot-on',v===who)});ov.style.opacity=(best*.84).toFixed(3);R.style.setProperty('--spot',best.toFixed(3));R.classList.toggle('spotlit',best>0)}
function q(){if(!tick){tick=true;requestAnimationFrame(paint)}}
addEventListener('message',function(e){var d;try{d=typeof e.data==='string'?JSON.parse(e.data):e.data}catch(x){return}if(!d)return;
list.forEach(function(v){if(v.f.contentWindow!==e.source)return;
if(d.event==='play')v.on=true;else if(d.event==='pause'||d.event==='finish'||d.event==='ended')v.on=false;
else if(d.event==='infoDelivery'&&d.info&&typeof d.info.playerState==='number')v.on=d.info.playerState===1||d.info.playerState===3;else return;q()})});
window.lgSpot=function(f){if(!ov){ov=document.createElement('div');ov.className='spot-all';ov.setAttribute('aria-hidden','true');document.body.appendChild(ov);addEventListener('scroll',q,{passive:true});addEventListener('resize',q)}
var yt=/youtube/.test(f.src),v={f:f,box:f.parentNode,on:true};
if(yt&&!/enablejsapi/.test(f.src))f.src=f.src+(f.src.indexOf('?')<0?'?':'&')+'enablejsapi=1';
f.addEventListener('load',function(){try{if(yt){f.contentWindow.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),'*')}else{['play','pause','finish'].forEach(function(n){f.contentWindow.postMessage(JSON.stringify({method:'addEventListener',value:n}),'https://player.vimeo.com')})}}catch(x){}});
list.push(v);q()};})();
(function(){var d=document.getElementById('sp-pop');if(!d||!d.showModal)return;var fr=d.querySelector('.rp-frame');
document.querySelectorAll('.ph[data-embed]').forEach(function(b){b.addEventListener('click',function(){fr.innerHTML='<iframe src="'+b.dataset.embed+'" title="'+b.getAttribute('aria-label').replace(/^Play /,'')+'" allow="autoplay; fullscreen; encrypted-media" allowfullscreen></iframe>';d.showModal();});});
d.addEventListener('close',function(){fr.innerHTML='';});d.querySelector('.rp-x').addEventListener('click',function(){d.close();});d.addEventListener('click',function(e){if(e.target===d)d.close();});})();
document.querySelectorAll('.cs-strip').forEach(function(st){
  var w=document.createElement('div');w.className='cs-sw';st.parentNode.insertBefore(w,st);w.appendChild(st);
  function mk(c,l,t,d){var b=document.createElement('button');b.type='button';b.className='cs-nav '+c;b.setAttribute('aria-label',l);b.textContent=t;b.addEventListener('click',function(){st.scrollBy({left:d*Math.max(200,st.clientWidth*0.8),behavior:'smooth'})});w.appendChild(b);return b}
  var pv=mk('cs-prev','Scroll back','←',-1),nx=mk('cs-next','Scroll forward','→',1);
  function upd(){var m=st.scrollWidth-st.clientWidth;pv.disabled=st.scrollLeft<4;nx.disabled=st.scrollLeft>m-4;var im=st.querySelector('.photo');if(im)w.style.setProperty('--cs-thumb',im.offsetHeight+'px')}
  st.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();setTimeout(upd,500);
  var down=false,x0=0,s0=0,moved=false;
  st.addEventListener('pointerdown',function(ev){if(ev.pointerType!=='mouse'||ev.button!==0)return;down=true;moved=false;x0=ev.clientX;s0=st.scrollLeft});
  addEventListener('pointermove',function(ev){if(!down)return;var dx=ev.clientX-x0;if(!moved&&Math.abs(dx)>6){moved=true;st.classList.add('drag')}if(moved){st.scrollLeft=s0-dx;ev.preventDefault()}});
  addEventListener('pointerup',function(){if(!down)return;down=false;if(moved){var sl=st.scrollLeft;st.classList.remove('drag');st.scrollLeft=sl}});
  st.addEventListener('click',function(ev){if(moved){ev.preventDefault();ev.stopPropagation();moved=false}},true);
  st.addEventListener('dragstart',function(ev){ev.preventDefault()});
});
