const $=id=>document.getElementById(id),all=groups.flatMap(g=>g.items),film=x=>x.src.endsWith('mp4'),pic=x=>x.src.replace('mp4','jpg'),movies=all.filter(film),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,v=$('sky'),d=$('viewer'),slug=x=>x.title.toLowerCase().replaceAll(' — ','-').replaceAll(' ','-'),buttons=(obj)=>Object.entries(obj).forEach(([id,f])=>$(id).onclick=f)
let scene=3,running=!reduce,group=0,index=0,origin='',start
function show(n){scene=(n+5)%5;v.style.opacity=reduce?1:0.55;v.onloadeddata=()=>v.style.opacity=1;v.poster='media/film-'+scene+'.jpg';v.src='media/film-'+scene+'.mp4';$('count').textContent='0'+([3,0,1,2,4].indexOf(scene)+1)+' / 05';if(running&&!d.open)v.play().catch(sync);sync()}
function sync(){$('play').textContent=v.paused?'▷':'Ⅱ';$('play').ariaLabel=v.paused?'Play film':'Pause film'}
v.onpause=v.onplay=sync;v.ontimeupdate=()=>$('progress').style.width=(100*v.currentTime/v.duration||0)+'%';v.onended=()=>change(1)
function change(k){let seq=[3,0,1,2,4];show(seq[(seq.indexOf(scene)+k+5)%5])}
function layout(list){$('cards').className=list?'index':'grid';$('list').ariaPressed=String(list);$('grid').ariaPressed=String(!list)}
function card(parent,x,title,info,fn,duration){
let b=document.createElement('button');b.className='card';b.innerHTML='<span class="frame"><img loading="lazy" alt="'+x.title+'" src="'+pic(x)+'">'+(duration?'<span class="stamp">▶　'+duration+'</span>':'')+'</span><strong>'+title+'</strong><small>'+info+'</small>';b.onclick=fn;$(parent).append(b)
if(duration&&!reduce&&matchMedia('(hover:hover)').matches){let a=document.createElement('video');a.muted=true;a.playsInline=true;a.loop=true;b.onmouseenter=()=>{a.src=x.src;b.firstChild.insertBefore(a,b.firstChild.lastChild);a.play().catch(()=>{})};b.onmouseleave=()=>{a.pause();a.remove()}}
}
groups[0].items.forEach((x,i)=>card('cards',x,['City in Motion','A Turning Sun','Somewhere on the Road','Into the Blue','An Hour of Gold','The Window Watcher','Autumn in the Valley'][i],i===1?'Between light and architecture':'',()=>openAt(0,i)))
movies.forEach((x,i)=>{let g=groups.findIndex(y=>y.items.includes(x));card('reels',x,x.title,'Film 0'+(i+1),()=>openAt(g,groups[g].items.indexOf(x)),['0:37','0:26','0:09','0:10','0:05','0:14'][i])})
function openAt(g,i){if(!d.open){origin=location.hash.startsWith('#view/')?'#work':location.hash;d.showModal();v.pause();document.querySelectorAll('#reels video').forEach(a=>a.pause())}
group=g;let a=groups[g],items=a.items;index=(i+items.length)%items.length;let x=items[index];history.replaceState(null,'','#view/'+slug(a)+'/'+slug(x));$('which').textContent=a.title+'　'+(index+1)+' / '+items.length;$('caption').textContent=x.title;$('story').textContent=x.caption;$('notes').open=false;$('share').textContent='Copy link'
$('stage').innerHTML='<button id="back" class="round" aria-label="Previous work">←</button>'+(film(x)?'<video controls playsinline autoplay poster="'+pic(x)+'" src="'+x.src+'"></video>':'<img alt="'+x.caption+'" src="'+x.src+'">')+'<button id="forward" class="round" aria-label="Next work">→</button>'
$('thumbs').innerHTML=items.map((y,j)=>'<button aria-current="'+(index===j)+'"><img alt="'+y.title+'" src="'+pic(y)+'"></button>').join('');[...$('thumbs').children].forEach((b,j)=>b.onclick=()=>openAt(g,j));$('more').textContent='Next collection　·　'+groups[(g+1)%groups.length].title+' →';buttons({back:()=>step(-1),forward:()=>step(1)})
}
function step(n){openAt(group,index+n)}
d.onclose=()=>{$('stage').replaceChildren();history.replaceState(null,'',origin||location.pathname);if(running)v.play().catch(sync)}
d.onkeydown=e=>{if(e.target.tagName==='VIDEO')return;if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)}
$('stage').ontouchstart=e=>start=e.touches[0].clientX
$('stage').ontouchend=e=>{let dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>65&&e.target.tagName!=='VIDEO')step(dx<0?1:-1)}
function roll(n){$('reels').scrollBy({left:n*($('reels').firstChild.offsetWidth+20),behavior:reduce?'instant':'smooth'})}
buttons({grid:()=>layout(false),list:()=>layout(true),prev:()=>change(-1),next:()=>change(1),play:()=>{running=v.paused;if(running)v.play().catch(sync);else v.pause()},exit:()=>d.close(),theme:()=>$('theme').textContent=d.classList.toggle('light')?'Dark mode':'Light mode',more:()=>openAt((group+1)%groups.length,0),share:async()=>{try{await navigator.clipboard.writeText(location.href);$('share').textContent='Copied ✓'}catch{prompt('Copy this link',location.href)}},left:()=>roll(-1),right:()=>roll(1),random:()=>{let x=all[Math.floor(Math.random()*all.length)],g=groups.findIndex(y=>y.items.includes(x));openAt(g,groups[g].items.indexOf(x))},portrait:()=>{let b=$('portrait'),img=b.querySelector('img'),s=img.src.includes('suit');img.src='media/sriraman-'+(s?'portrait':'suit')+'-hd.webp';b.lastChild.textContent=s?'Back to Sriraman ↻':'Meet my alter ego ↻'}})
show(3)
function route(){let [prefix,a,b]=location.hash.split('/'),g=groups.findIndex(y=>slug(y)===a);if(location.hash==='#photos')$('work').scrollIntoView();if(prefix==='#view'&&g<0)g=groups.findIndex(t=>t.items.some(y=>slug(y)===b));if(prefix==='#view'&&g>=0)openAt(g,Math.max(0,groups[g].items.findIndex(x=>slug(x)===b)))}
route();window.onhashchange=route
