const $=s=>document.querySelector(s);document.body.classList.add('locked');
const audio=$('#audio');
// Preserve the full uploaded recording; start and loop at the requested 1:06.
const MUSIC_START=66;
audio.addEventListener('loadedmetadata',()=>{if(audio.currentTime<MUSIC_START)audio.currentTime=MUSIC_START});
audio.addEventListener('ended',()=>{audio.currentTime=MUSIC_START;playMusic()});
const musicButton = $('#music');
function syncMusicButton() {
  const playing = !audio.paused && !audio.ended && !audio.error && !audio.muted && audio.volume > 0;
  const label = playing ? 'Pause background music' : 'Play background music';
  musicButton.querySelector('.music-note').hidden = !playing;
  musicButton.querySelector('.music-muted').toggleAttribute('hidden', playing);
  musicButton.querySelector('span').textContent = playing ? 'Music on' : 'Music off';
  musicButton.setAttribute('aria-label', label);
  musicButton.title = label;
}
for (const event of ['play','playing','pause','ended','emptied','volumechange','error']) {
  audio.addEventListener(event, syncMusicButton);
}
async function playMusic() {
  try {
    if (audio.currentTime < MUSIC_START) audio.currentTime = MUSIC_START;
    await audio.play();
  } catch {
    syncMusicButton();
  }
}
syncMusicButton();
function openGate(){$('#gate').classList.add('closed');$('#gate').inert=true;$('.hero h1').focus({preventScroll:true})}
// opening-film.js (window.heroFilm) hands the opening film over to the hero film and keeps scrolling locked until the hero film ends.
$('#begin').onclick=()=>{if(window.heroFilm)window.heroFilm.start(openGate);else{openGate();document.body.classList.remove('locked')}playMusic();};
musicButton.onclick = () => { if (audio.paused || audio.ended) playMusic(); else if (audio.muted || audio.volume === 0) { audio.muted = false; audio.volume = 1; } else audio.pause(); };
const captions=['A promise to keep, a lifetime to share.','The day our greatest adventure began.','Love in full bloom','The best team','Exploring together, always','Falling for you, every single day.','The day she said yes','Where the earth meets the sky, you and I','Locked in'];let photo=0;
// Persistent prints keep their identity, tilt and dimensions throughout a slide.
const track=$('.gallery-track'),mobileGallery=matchMedia('(max-width:600px)');
let position=3,sliding=false,galleryAnimation=null;
const reducedMotion=matchMedia('(prefers-reduced-motion:reduce)');
function galleryX(index=position){const visible=mobileGallery.matches?1:3;return -(index-(visible-1)/2)*$('.gallery').clientWidth/visible}
function updateGallery(){
  photo=(position-3+9)%9;
  $('#photo-count').textContent=`${String(photo+1).padStart(2,'0')} / 09`;
  [...track.children].forEach((card,index)=>{const visible=Math.abs(index-position)<=(mobileGallery.matches?0:1);card.tabIndex=visible?0:-1;card.setAttribute('aria-hidden',String(!visible))});
}
function gallery(){
  for(let index=0;index<15;index++){
    const i=(index-3+9)%9,b=document.createElement('button');
    b.className='photo';b.dataset.photo=String(i);b.style.setProperty('--print-tilt',`${[-1.3,.8,-.5,1.1,-.8,.5,-1,.7,-.4][i]}deg`);
    b.setAttribute('aria-label',`Open photograph ${i+1}: ${captions[i]}`);
    const img=new Image();img.src=`assets/our-moment-${i+1}.jpg?v=2`;img.alt=`Varun and Vishwa — ${captions[i]}`;img.draggable=false;img.width=500;img.height=500;
    const caption=document.createElement('span');caption.textContent=captions[i];b.append(img,caption);
    b.onclick=()=>{$('#lightbox img').src=img.src;$('#lightbox img').alt=img.alt;$('#lightbox-caption').textContent=caption.textContent;$('#lightbox').showModal()};track.append(b);
  }
  track.style.transform=`translate3d(${galleryX()}px,0,0)`;updateGallery();
}
function finishSlide(next){
  position=next;if(position<3)position+=9;if(position>11)position-=9;
  track.style.transform=`translate3d(${galleryX()}px,0,0)`;
  if(galleryAnimation){galleryAnimation.cancel();galleryAnimation=null}
  sliding=false;$('#prev').disabled=$('#next').disabled=false;updateGallery();
}
function slide(direction){
  if(sliding)return;sliding=true;$('#prev').disabled=$('#next').disabled=true;
  const next=position+direction;
  if(reducedMotion.matches){finishSlide(next);return}
  galleryAnimation=track.animate([{transform:`translate3d(${galleryX()}px,0,0)`},{transform:`translate3d(${galleryX(next)}px,0,0)`}],{duration:850,easing:'cubic-bezier(.22,.61,.36,1)',fill:'forwards'});
  galleryAnimation.finished.then(()=>finishSlide(next)).catch(()=>{});
}
$('#prev').onclick=()=>slide(-1);$('#next').onclick=()=>slide(1);
new ResizeObserver(()=>{if(sliding)finishSlide(position);else{track.style.transform=`translate3d(${galleryX()}px,0,0)`;updateGallery()}}).observe($('.gallery'));
$('#close-photo').onclick=()=>$('#lightbox').close();$('#lightbox').onclick=e=>{if(e.target===$('#lightbox'))$('#lightbox').close()};gallery();
const familyDialog=$('#family-dialog'),viewFamilyBtn=$('#view-family-card'),closeFamilyBtn=$('#close-family');
if(viewFamilyBtn&&familyDialog){
  viewFamilyBtn.onclick=()=>familyDialog.showModal();
  if(closeFamilyBtn)closeFamilyBtn.onclick=()=>familyDialog.close();
  familyDialog.onclick=e=>{if(e.target===familyDialog)familyDialog.close()};
}

// Illuminated February 2027 keepsake calendar with interactive wedding-day seal & .ics export.
function buildDateKeepsake() {
  const host = $('#cal-days');
  if (!host) return;
  const firstDay = new Date(2027, 1, 1).getDay(); // Feb 1, 2027
  const totalDays = new Date(2027, 2, 0).getDate(); // 28 days
  for (let i = 0; i < firstDay; i++) {
    const pad = document.createElement('span');
    pad.className = 'cal-pad';
    pad.setAttribute('aria-hidden', 'true');
    host.append(pad);
  }
  for (let d = 1; d <= totalDays; d++) {
    if (d === 12) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal-day is-wedding-day';
      btn.textContent = '12';
      btn.setAttribute('aria-label', 'Friday, 12 February 2027 — Wedding day, tap to celebrate');
      btn.onclick = () => {
        const card = $('.date-keepsake');
        card.classList.remove('is-celebrating');
        void card.offsetWidth;
        card.classList.add('is-celebrating');
        celebratePetals();
      };
      host.append(btn);
    } else {
      const cell = document.createElement('span');
      cell.className = 'cal-day';
      cell.textContent = String(d);
      host.append(cell);
    }
  }
  const saveBtn = $('#save-date-btn');
  if (saveBtn) {
    saveBtn.onclick = () => {
      celebratePetals();
      const venue = $('#venue');
      const location = venue
        ? `${venue.querySelector('h4').textContent.trim()}, ${venue.querySelector('address').textContent.trim().replace(/\s+/g, ' ')}`
        : 'Mumbai';
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Varun & Vishwa//Wedding Invitation//EN',
        'BEGIN:VEVENT',
        'UID:varun-vishwa-20270212@wedding',
        'DTSTAMP:20261203T000000Z',
        'DTSTART:20270212T053000Z',
        'DTEND:20270212T103000Z',
        'SUMMARY:Wedding of Varun & Vishwa',
        'DESCRIPTION:With the blessings of our families — Our forever begins.',
        `LOCATION:${location}`,
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Varun-Vishwa-Wedding.ics';
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
  }
}
buildDateKeepsake();

const target=new Date('2027-02-12T11:00:00+05:30').getTime();
const clock=$('#clock'),clockLabels=['Days','Hours','Minutes','Seconds'];
const clockUnits=clockLabels.map(label=>{const unit=document.createElement('div');unit.className='clock-unit';const digits=document.createElement('div');digits.className='clock-digits';digits.setAttribute('aria-hidden','true');const caption=document.createElement('span');caption.className='clock-label';caption.textContent=label;unit.append(digits,caption);clock.append(unit);return{unit,digits,label}});
function createDigit(value){
  const el=document.createElement('div');el.className='flip-digit';el.dataset.value=value;
  for(const cls of ['top-static','bottom-static','top-moving','bottom-moving']){const leaf=document.createElement('div');leaf.className=`flip-leaf ${cls}`;const number=document.createElement('b');number.textContent=value;leaf.append(number);el.append(leaf)}
  return el;
}
function setDigit(el,next,animate){
  const old=el.dataset.value;if(old===next)return;el.dataset.value=next;
  el.classList.remove('flipping');
  el.querySelector('.top-static b').textContent=next;el.querySelector('.bottom-static b').textContent=old;
  el.querySelector('.top-moving b').textContent=old;el.querySelector('.bottom-moving b').textContent=next;
  if(!animate||reducedMotion.matches){el.querySelector('.bottom-static b').textContent=next;return}
  // Reflow starts a fresh half-turn only for the digits whose value changed.
  void el.offsetWidth;el.classList.add('flipping');
  clearTimeout(el.flipTimer);el.flipTimer=setTimeout(()=>{el.querySelector('.bottom-static b').textContent=next;el.classList.remove('flipping')},760);
}
let clockInitialized=false;
function tick(){
  const seconds=Math.max(0,Math.floor((target-Date.now())/1000));
  const values=[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
  clockUnits.forEach((unit,i)=>{const value=String(values[i]).padStart(2,'0');
    if(unit.digits.children.length!==value.length){unit.digits.replaceChildren(...[...value].map(createDigit))}
    else [...unit.digits.children].forEach((digit,index)=>setDigit(digit,value[index],clockInitialized));
    unit.unit.setAttribute('aria-label',`${values[i]} ${unit.label.toLowerCase()}`);
  });
  clockInitialized=true;
}
tick();setInterval(tick,1000);

const RSVP_NUMBERS={groom:{label:'Groom Side (Varun)',phone:'917039757439'},bride:{label:'Bride Side (Vishwa)',phone:'918238813417'}};
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){localStorage.setItem(k,JSON.stringify(v))}};
const guest=$('#guests'),noteInput=$('#rsvp-note');
$('#minus').onclick=()=>guest.value=Math.max(1,Number(guest.value||1)-1);
$('#plus').onclick=()=>guest.value=Math.min(20,Number(guest.value||1)+1);
const sideInputs=[...document.querySelectorAll('[name=side]')];
const eventInputs=[...document.querySelectorAll('[name=events]')];
const sendButtons=[...document.querySelectorAll('.rsvp-send')];
function syncSideHighlight(){
  const selected=(sideInputs.find(x=>x.checked)?.value)||'groom';
  sendButtons.forEach(btn=>btn.classList.toggle('is-primary',btn.dataset.target===selected));
}
sideInputs.forEach(r=>r.onchange=syncSideHighlight);
eventInputs.forEach(c=>c.onchange=()=>{if(c.id==='unable'&&c.checked)eventInputs.filter(x=>x!==c).forEach(x=>x.checked=false);else if(c.checked)$('#unable').checked=false});
function fillRsvp(){
  const r=store.get('vintage-rsvp');
  if(!r)return;
  if(r.name)$('#name').value=r.name;
  if(r.guests)guest.value=r.guests;
  if(r.side){const match=sideInputs.find(s=>s.value===r.side);if(match)match.checked=true}
  if(Array.isArray(r.events))eventInputs.forEach(c=>c.checked=r.events.includes(c.value));
  if(r.note&&noteInput)noteInput.value=r.note;
  $('#rsvp-status').textContent='Your previous response is shown above.';
}
fillRsvp();syncSideHighlight();
$('#rsvp-form').onsubmit=e=>{
  e.preventDefault();
  const name=$('#name').value.trim();
  const events=eventInputs.filter(x=>x.checked).map(x=>x.value);
  if(!name||!events.length){
    $('#rsvp-status').textContent='Please enter your name and select at least one event (or "Unable to attend").';
    return;
  }
  const count=Number(guest.value);
  if(!Number.isInteger(count)||count<1||count>20)return;
  const sideKey=(e.submitter&&e.submitter.dataset.target)||(sideInputs.find(x=>x.checked)?.value)||'groom';
  const note=noteInput?noteInput.value.trim():'';
  try{store.set('vintage-rsvp',{name,guests:count,side:sideKey,events,note})}catch{}
  const attending=!events.includes('Unable to attend');
  const guestSide=(sideInputs.find(x=>x.checked)?.value)||sideKey;
  const lines=[
    'Wedding RSVP — Varun & Vishwa',
    '',
    'Guest name: '+name,
    'Family side: '+RSVP_NUMBERS[guestSide].label,
    'Attendance: '+(attending?'Attending':'Unable to attend'),
    'Number of guests: '+(attending?count:0)
  ];
  if(attending){
    lines.push('','Events attending:');
    events.forEach(title=>lines.push('• '+title));
    const venue=$('#venue');
    if(venue)lines.push('','Venue: '+venue.querySelector('h4').textContent.trim()+', '+venue.querySelector('address').textContent.trim().replace(/\s+/g,' '));
  }
  if(note)lines.push('','Note: '+note);
  const encoded=encodeURIComponent(lines.join('\n'));
  const groomUrl=`https://wa.me/${RSVP_NUMBERS.groom.phone}?text=${encoded}`;
  const brideUrl=`https://wa.me/${RSVP_NUMBERS.bride.phone}?text=${encoded}`;
  const primaryUrl=sideKey==='bride'?brideUrl:groomUrl;
  const status=$('#rsvp-status');
  status.replaceChildren(document.createTextNode(`Opening WhatsApp for ${RSVP_NUMBERS[sideKey].label}… `));
  const aGroom=document.createElement('a');aGroom.href=groomUrl;aGroom.target='_blank';aGroom.rel='noopener';aGroom.textContent='Groom Side';
  const aBride=document.createElement('a');aBride.href=brideUrl;aBride.target='_blank';aBride.rel='noopener';aBride.textContent='Bride Side';
  status.append(aGroom,document.createTextNode(' · '),aBride);
  celebratePetals();
  window.open(primaryUrl,'_blank','noopener');
};
$('#clear').onclick=()=>{
  try{localStorage.removeItem('vintage-rsvp')}catch{}
  $('#rsvp-form').reset();
  syncSideHighlight();
  $('#rsvp-status').textContent='Response cleared.';
};

// Bounded decorative particles; no pointer interception or motion when reduced motion is requested.
function makePetals(host,count,burst=false){
  if(reducedMotion.matches)return null;
  const layer=document.createElement('div');layer.className='petal-layer'+(burst?' petal-burst':'');layer.setAttribute('aria-hidden','true');
  for(let i=0;i<count;i++){const p=document.createElement('i');p.className='falling-petal';p.style.cssText=`left:${(i*37.7)%100}%;--drift:${(i%2?1:-1)*(24+i%5*17)}px;--turn:${180+i%4*95}deg;--duration:${burst?3.8+i%5*.4:9+i%7}s;--delay:${burst?i*.065:-i*.83}s;--size:${7+i%5*2}px`;layer.append(p)}
  host.append(layer);return layer;
}
function celebratePetals(){const layer=makePetals(document.body,36,true);if(layer)setTimeout(()=>layer.remove(),8500)}
const heroPetals=makePetals($('.hero'),22);const gatePetals=makePetals($('#gate'),14);
if('IntersectionObserver' in window){new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('motion-paused',!e.isIntersecting)),{threshold:0}).observe($('.hero'))}
document.addEventListener('visibilitychange',()=>document.body.classList.toggle('page-hidden',document.hidden));
reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches)document.querySelectorAll('.petal-layer').forEach(e=>e.remove())});
