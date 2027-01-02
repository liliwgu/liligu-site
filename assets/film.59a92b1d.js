const FILMS=[
  {y:"—",t:"Haircut",img:"haircut",op:"50% 83%",og:1,f:"Documentary",g:"Documentary / installation"},
  {y:"—",t:"Love Doc",img:"lovedoc",op:"50% 100%",og:1,f:"Documentary",g:"Documentary / installation"},
  {y:2022,t:"We Don't Just Matter In Death",img:"wdjmid",f:"Documentary",trt:"9:22",r:"Producer, Writer, Director, Editor"},
  {y:2020,t:"One Second a Day",og:1,f:"Experimental",g:"Experimental documentary series",img:"https://i.ytimg.com/vi/24LJkwQRIvI/maxresdefault.jpg",u:"https://youtu.be/24LJkwQRIvI",yt:[["2026","24LJkwQRIvI"],["2025","WSPStqxztRU"],["2024","-ZvWVRpXbJY"]]},
  {y:2020,t:"BIPOC Excellence in Ultimate",img:"bipoc",f:"Highlight Reel",trt:"4:25",r:"Producer, Editor",u:"https://vimeo.com/445467655",v:"445467655",vt:150},
  {y:"—",t:"The Sky Is Red",img:"skyisred",f:"Documentary",hold:1,r:"Producer, Writer, Director",u:"https://vimeo.com/305896047",v:"305896047",vt:10,cr:.02},
  {y:2017,t:"Sadness and Other Self Portraits",img:"sadness",og:1,r:"Producer, Director, Editor",f:"Experimental",g:"Experimental documentary"},
  {y:2016,t:"Experiment",img:"experiment",f:"Experimental",trt:"3:30",r:"Producer, Writer, Director, Editor",u:"https://vimeo.com/246539799",v:"246539799",vt:15,l:[
    "Finalist, Sight of Sound International Film Competition (2016)",
    "Featured on the Dallas-area PBS television show Frame of Mind (2016)",
    "Official Selection, First Friday Film Festival (2016)",
    "Official Selection, Festival Internacional de Cortometrajes Independientes (2017)",
    "Official Selection, NXMW Micro-Budget Film Festival (2017)",
    "Official Selection, Silk Road International Film Festival (2017)",
    "Official Selection, Cine City (2017)",
    "Official Selection, International Peace and Film Festival (2017)"]},
  {y:2016,t:"All-Star Ultimate Tour: The Documentary",img:"allstar",f:"Documentary",trt:"1:38:16",r:"Associate Producer"},
  {y:2015,t:"Not Yet, But Soon",img:"notyet",f:"Documentary",trt:"45:18",r:"Producer, Writer, Director, Editor"},
  {y:2014,t:"Fly on the Wall",img:"flyonthewall",f:"Documentary",trt:"30:22",r:"Producer, Writer, Director, Editor"},
  {y:2013,t:"What Do You Actually Feel?",img:"wdyaf",f:"Experimental",trt:"1:41",r:"Producer, Writer, Director, Editor"},
  {y:2012,t:"Stopstart",img:"stopstart",f:"Narrative",trt:"4:00",r:"Producer, Writer, Director, Editor",l:["Official Selection, UCLA Film Festival (2013)"]},
  {y:2012,t:"For Andy",img:"forandy",f:"Documentary",trt:"34:31",r:"Producer, Writer, Director, Editor",l:["Best Documentary, UCLA Film Festival (2013)"]},
  {y:2011,t:"Joel and Milo",img:"joelmilo",f:"Narrative",trt:"4:28",r:"Producer, Writer, Director, Editor"},
  {y:2011,t:"Two Monkeys Hugging",img:"twomonkeys",f:"Narrative",trt:"4:09",r:"Producer, Writer, Director, Editor",u:"https://vimeo.com/88327430",v:"88327430",vt:88},
  {y:2011,t:"Brother",img:"brother",f:"Documentary",trt:"13:14",r:"Producer, Writer, Director, Editor"},
  {y:2009,t:"The End",img:"theend",f:"Narrative",trt:"4:19",r:"Producer, Writer, Director, Editor"},
  {y:2009,t:"Falling and Filling",img:"falling",f:"Narrative",trt:"10:45",r:"Producer, Writer, Director, Editor"},
  {y:2008,t:"Distance",img:"distance",f:"Documentary",trt:"3:14",r:"Producer, Writer, Director, Editor"}
];
const secs=s=>s.split(":").map(Number).reduce((a,n)=>a*60+n,0);
const fmt=s=>{const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+":"+String(m).padStart(2,"0"):m)+":"+String(x).padStart(2,"0")};
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const list=document.getElementById("film-list"),pv=document.getElementById("ix-pv");
const pvm=pv.querySelector(".mv"),pcap=pv.querySelector(".pv-c");
// phones and tablets have no hover, so there the film you scroll to is the one that lights up (see "scroll picks the film" below)
const byScroll=matchMedia("(max-width:760px),(hover:none)"),stacked=matchMedia("(max-width:760px)");
const moving=!matchMedia("(prefers-reduced-motion: reduce)").matches&&!(navigator.connection&&navigator.connection.saveData);
const frames={};let cur=null;
const send=(f,m,v)=>{try{f.contentWindow.postMessage(JSON.stringify({method:m,value:v}),"https://player.vimeo.com")}catch(e){}};
// a new still dissolves in over the last one, at the same speed as the videos (.mv img.still in site.css)
let still=pvm.querySelector("img");
function setStill(f){
  const src=f.img.includes("/")?f.img:"img/"+f.img+".webp";
  if(still.getAttribute("src")===src)return;
  const im=new Image(1280,720),first=!still.getAttribute("src");im.alt="";im.src=src;im.style.objectPosition=f.op||"";
  if(first){still.replaceWith(im);still=im;return}
  im.className="still";pvm.insertBefore(im,pvm.querySelector("iframe"));still=im;
  const go=()=>{if(still!==im){if(!im.classList.contains("in"))im.remove();return}
    void im.offsetWidth;im.classList.add("in");
    // once it has fully covered the earlier stills, they can go
    setTimeout(()=>{if(!im.isConnected)return;while(im.previousElementSibling&&im.previousElementSibling.tagName==="IMG")im.previousElementSibling.remove()},1500)};
  im.decode().then(go,go);
}
const pvOn=()=>pv.getClientRects().length>0;
// loads a film's clip into the preview; it stays hidden until it is really playing (a phone in low power mode never plays it, so the still stays)
function clip(f){
  if(frames[f.v])return frames[f.v];
  const fr=document.createElement("iframe");fr.src="https://player.vimeo.com/video/"+f.v+"?background=1&dnt=1#t="+(f.vt||0)+"s";fr.title="";fr.tabIndex=-1;fr.allow="autoplay";if(f.cr)fr.style.transform="translate(-50%,-50%) scale("+(1/(1-2*f.cr)).toFixed(3)+")";
  pvm.appendChild(fr);return frames[f.v]=fr;
}
addEventListener("message",e=>{
  if(e.origin!=="https://player.vimeo.com")return;
  const v=Object.keys(frames).find(k=>frames[k].contentWindow===e.source);if(!v)return;
  let d=e.data;try{if(typeof d==="string")d=JSON.parse(d)}catch(x){return}
  const fr=frames[v],on=cur&&FILMS[+cur.dataset.i].v===v;
  if(d.event==="ready")send(fr,"addEventListener","timeupdate");
  else if(d.event==="timeupdate"||d.event==="playProgress"){if(!on)send(fr,"pause");if(!fr.dataset.ok){fr.dataset.ok=1;if(on)fr.classList.add("show")}}
});
function show(li){
  if(!li||li===cur)return;
  if(cur)cur.classList.remove("on");cur=li;li.classList.add("on");
  const f=FILMS[+li.dataset.i];
  if(f.img)setStill(f);
  Object.keys(frames).forEach(k=>{if(k!==f.v){frames[k].classList.remove("show");send(frames[k],"pause")}});
  if(moving&&f.v&&pvOn()){const had=frames[f.v],fr=clip(f);if(had)send(fr,"play");if(fr.dataset.ok)fr.classList.add("show")}
  pvm.classList.toggle("pop",!!(f.v||f.yt));
  const html=li.querySelector(".det").innerHTML,old=pcap.querySelector("ul.laurels"),tok=(show.t=(show.t||0)+1);
  const put=()=>{if(tok!==show.t)return;pcap.innerHTML=html;const ul=pcap.querySelector("ul.laurels");
    if(ul&&!matchMedia("(prefers-reduced-motion: reduce)").matches){ul.classList.add("blur");ul.querySelectorAll("li").forEach((x,k)=>x.style.setProperty("--i",k));void ul.offsetWidth;requestAnimationFrame(()=>ul.classList.add("in"))}
    place()};
  if(old&&old.classList.contains("blur")){old.classList.remove("in");old.classList.add("out");setTimeout(put,220)}else put();
}
function place(){if(!cur)return;if(stacked.matches){pv.parentNode.style.minHeight="";pv.style.transform="";return}pv.parentNode.style.minHeight=(pv.offsetHeight+16)+"px";const y=cur.offsetTop+cur.offsetHeight/2-pv.offsetHeight/2;const max=Math.max(0,list.offsetHeight-pv.offsetHeight);pv.style.transform="translateY("+Math.max(0,Math.min(max,y))+"px)";}
function render(filter){
  const rows=FILMS.map((f,i)=>[f,i]).filter(([f])=>filter==="all"||f.f===filter);
  list.innerHTML=rows.map(([f,i])=>`<li class="ixr" data-i="${i}">
    <span class="yr">${f.y}</span>
    <span class="tl"><span class="t">${f.u?`<a href="${f.u}" target="_blank" rel="noopener">${esc(f.t)}<span class="sr">${f.v||f.yt?" (plays video)":" (opens Vimeo)"}</span></a>`:esc(f.t)}</span>
    <span class="tags"><span>${f.g||f.f}</span>${f.og?'<span class="og">Ongoing</span>':""}${f.hold?'<span class="hold">On hold</span>':f.trt?`<span>TRT ${f.trt}</span>`:""}${f.v||f.yt?'<span class="vm wt">▶ Watch</span>':""}${f.u&&!f.yt?'<span class="vm">Vimeo ↗</span>':""}</span></span>
    <span class="det">${f.hold?'<span class="note">On hold</span>':""}${f.og?'<span class="note og">Ongoing</span>':""}${f.r?`<span class="role">${esc(f.r)}</span>`:""}${f.sz||f.md?`<span class="spec">${[f.sz,f.md].filter(Boolean).map(esc).join(" · ")}</span>`:""}${f.d?`<span class="desc">${esc(f.d)}</span>`:""}${f.yt?`<span class="eps">Watch ${f.yt.map(([y,id])=>`<button type="button" data-yt="${id}">${y}</button>`).join("")}</span>`:""}${f.l?`<ul class="laurels">${f.l.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}</span></li>`).join("");
  cur=null;show(list.firstElementChild);if(byScroll.matches)pick();
}
// hover intent: while the pointer is heading for the preview, rows it crosses on the way don't take over
let hov=null,pend=0,lx=-1,ly=-1,qx=-1,qy=-1;
addEventListener("mousemove",e=>{qx=lx;qy=ly;lx=e.clientX;ly=e.clientY},{passive:true});
function aiming(){if(qx<0||lx<=qx)return false;const q=pv.getBoundingClientRect();if(!q.width)return false;
  const ax=qx,ay=qy,bx=q.left,by=q.top-40,cx=q.left,cy=q.bottom+40;
  const sgn=(x1,y1,x2,y2,x3,y3)=>(x1-x3)*(y2-y3)-(x2-x3)*(y1-y3);
  const d1=sgn(lx,ly,ax,ay,bx,by),d2=sgn(lx,ly,bx,by,cx,cy),d3=sgn(lx,ly,cx,cy,ax,ay);
  return !((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0))}
list.addEventListener("mouseover",e=>{if(byScroll.matches)return;const li=e.target.closest(".ixr");if(!li)return;hov=li;clearTimeout(pend);
  if(cur&&li!==cur&&aiming()){pend=setTimeout(()=>{if(hov===li)show(li)},320);return}show(li)});
list.addEventListener("mouseleave",()=>{hov=null;clearTimeout(pend)});
list.addEventListener("focusin",e=>{const li=e.target.closest(".ixr");if(li)show(li)});
const ix=list.parentNode;let px=-1,py=-1;addEventListener("mousemove",e=>{px=e.clientX;py=e.clientY},{passive:true});
function atPointer(){if(byScroll.matches){pick();return}if(py<0)return;const q=pv.getBoundingClientRect();if(px>=q.left&&px<=q.right&&py>=q.top&&py<=q.bottom)return;const b=ix.getBoundingClientRect();if(px<b.left||px>b.right||py<b.top||py>b.bottom)return;for(const li of list.children){const r=li.getBoundingClientRect();if(py>=r.top&&py<r.bottom){show(li);return}}}
// scroll picks the film: on phones the picture stays pinned under the menu and the title just below it lights up;
// on tablets the picture glides beside whichever title is near the middle of the screen
const hd=document.querySelector("header.site");
function pin(){pv.style.setProperty("--hd",(hd.offsetHeight+(parseFloat(getComputedStyle(hd).top)||0)-1)+"px")}
const lineY=()=>stacked.matches&&pvOn()?pv.getBoundingClientRect().bottom+44:innerHeight*.45;
function pick(){
  const y=lineY(),rows=[...list.children];if(!rows.length)return;
  let i=rows.findIndex(li=>li.getBoundingClientRect().bottom>y);if(i<0)i=rows.length-1;
  show(rows[i]);
  // get the next pictures and any clip coming up ready before you reach them
  const b=ix.getBoundingClientRect();if(!pvOn()||b.top>innerHeight*1.5||b.bottom<0)return;
  rows.slice(i+1,i+4).forEach(li=>{const f=FILMS[+li.dataset.i];
    if(f.img&&!f.pre){f.pre=new Image();f.pre.src=f.img.includes("/")?f.img:"img/"+f.img+".webp"}
    if(moving&&f.v)clip(f)});
}
pin();new ResizeObserver(pin).observe(hd);
let sq=false;addEventListener("scroll",()=>{if(!sq){sq=true;requestAnimationFrame(()=>{sq=false;atPointer()})}},{passive:true});
const ytPlay=id=>{if(window.lgPop)lgPop("https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1&rel=0","One Second a Day");else open("https://youtu.be/"+id,"_blank")};
pvm.addEventListener("click",()=>{if(!cur)return;const f=FILMS[+cur.dataset.i];if(f.yt)ytPlay(f.yt[0][1]);else if(f.v&&window.lgVimeo)lgVimeo(f.v,0,f.cr)});
pcap.addEventListener("click",e=>{const b=e.target.closest("[data-yt]");if(b)ytPlay(b.dataset.yt)});
// clicking a film's title (or its Watch tag) opens the video full screen here; cmd/ctrl-click still opens Vimeo
list.addEventListener("click",e=>{const yb=e.target.closest("[data-yt]");if(yb){ytPlay(yb.dataset.yt);return}const li=e.target.closest(".ixr");if(!li)return;const f=FILMS[+li.dataset.i];if(f.yt&&!e.metaKey&&!e.ctrlKey){e.preventDefault();ytPlay(f.yt[0][1]);return}if(f.v&&window.lgVimeo&&!e.metaKey&&!e.ctrlKey){e.preventDefault();lgVimeo(f.v,0,f.cr);return}
  // no video to open: on a phone or tablet, tapping the film brings it up to the picture
  if(byScroll.matches&&!f.u)scrollBy({top:li.getBoundingClientRect().top+(stacked.matches?20:li.offsetHeight/2)-lineY(),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})});
addEventListener("resize",()=>{pin();place();if(byScroll.matches)pick()});
document.querySelectorAll(".chip").forEach(b=>b.addEventListener("click",()=>{
  document.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",String(c===b)));
  render(b.dataset.f);
}));
render("all");
