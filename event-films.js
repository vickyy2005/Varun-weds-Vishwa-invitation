/* Celebration films: play only while on screen, pause when scrolled away, and
   loop with a true crossfade. Each card holds two copies of its film. Shortly
   before the playing copy ends, the other copy starts from the beginning on top
   of it and fades in, so the end dissolves straight into the opening frames:
   there is never an empty (black) moment between loops. */
(()=>{
 const FADE=0.9; // seconds; matches the CSS opacity transition on .film
 const films=[...document.querySelectorAll('.film-event')].map(card=>{
  const vids=[...card.querySelectorAll('video')];
  const f={card,vids,cur:0,visible:false,crossing:false,url:vids[0].getAttribute('src'),inMemory:false};
  vids[0].classList.add('show');vids[0].style.zIndex=2;vids[1].style.zIndex=1;
  vids.forEach((v,i)=>{
   v.muted=true;
   v.addEventListener('timeupdate',()=>{
    if(i!==f.cur||f.crossing||!v.duration)return;
    if(v.currentTime>=v.duration-FADE-0.3)crossfade(f);
   });
   // Safety net: if a copy reaches its end without a crossfade (e.g. a slow device), restart it in place.
   v.addEventListener('ended',()=>{if(i===f.cur&&!f.crossing){v.currentTime=0;if(f.visible)play(v)}});
  });
  return f;
 });
 if(!films.length)return;
 function play(v){v.muted=true;const p=v.play();if(p)p.catch(()=>{})}
 function crossfade(f){
  const out=f.vids[f.cur],inc=f.vids[1-f.cur];
  f.crossing=true;
  inc.currentTime=0;
  let started=false;
  const start=()=>{
   if(started)return;started=true;
   inc.removeEventListener('playing',start);
   inc.style.zIndex=2;out.style.zIndex=1;
   inc.classList.add('show');
   setTimeout(()=>{
    out.classList.remove('show');out.pause();out.currentTime=0;
    f.cur=1-f.cur;f.crossing=false;
   },FADE*1000+150);
  };
  inc.addEventListener('playing',start);
  play(inc);
  setTimeout(()=>{if(!started&&f.visible)start()},1500); // never leave the loop stuck if 'playing' is slow to arrive
 }
 function setVisible(f,on){
  f.visible=on;
  if(on){play(f.vids[f.cur]);if(f.crossing)play(f.vids[1-f.cur])}
  else f.vids.forEach(v=>v.pause());
 }
 // Background download: as soon as the hero film and the song are in (opening-film.js fires
 // 'invitation:warm'), fetch each event film once, in page order, and give both copies in its
 // card the same in-memory file. By the time a guest scrolls down, the films start instantly
 // and loop without ever downloading twice. Each card shows its poster image until then.
 let warmStarted=false;
 async function warmFilms(){
  if(warmStarted||!window.fetch||!window.URL||!URL.createObjectURL)return;warmStarted=true;
  for(const f of films){
   try{
    const r=await fetch(f.url);if(!r.ok)continue;
    const mem=URL.createObjectURL(await r.blob());f.inMemory=true;
    f.vids.forEach((v,i)=>{
     if(!v.paused&&v.currentTime>0)return; // already playing from the network: leave it alone
     v.preload='auto';v.src=mem;v.load();
     if(f.visible&&i===f.cur)play(v);
    });
   }catch{}
  }
 }
 window.addEventListener('invitation:warm',warmFilms,{once:true});

 if(!('IntersectionObserver' in window)){films.forEach(f=>setVisible(f,true));return}
 const io=new IntersectionObserver(entries=>{
  for(const e of entries){const f=films.find(x=>x.card===e.target);if(f)setVisible(f,e.isIntersecting)}
 },{threshold:0.25});
 films.forEach(f=>io.observe(f.card));
 // Start downloading a film when the guest is within about a screen and a half of it, so it is
 // ready by the time it scrolls into view, without slowing down the opening of the invitation.
 const near=new IntersectionObserver(entries=>{
  for(const e of entries){
   if(!e.isIntersecting)continue;near.unobserve(e.target);
   const f=films.find(x=>x.card===e.target);if(!f||f.inMemory)continue;
   const [a,b]=f.vids;
   if(a.preload!=='auto'){a.preload='auto';a.load()}
   // The second copy (used only for the loop crossfade) loads once the first is fully in,
   // so it comes from the browser's cache instead of a second download competing with the first.
   const second=()=>{if(b.preload!=='auto'){b.preload='auto';b.load()}};
   if(a.readyState>=4)second();else{a.addEventListener('canplaythrough',second,{once:true});setTimeout(second,8000)}
  }
 },{rootMargin:'150% 0px 150% 0px'});
 films.forEach(f=>near.observe(f.card));
 document.addEventListener('visibilitychange',()=>films.forEach(f=>{if(document.hidden)f.vids.forEach(v=>v.pause());else if(f.visible)setVisible(f,true)}));
})();
