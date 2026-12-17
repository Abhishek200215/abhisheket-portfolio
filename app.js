'use strict';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const pointerMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

const menu = document.querySelector('.menu-toggle');
const nav = document.getElementById('site-nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(min-width: 761px)').addEventListener('change', event => { if (event.matches) setMenu(false); });

const filterBar = document.querySelector('.filters');
if (filterBar) {
  const cards = Array.from(document.querySelectorAll('.project-card'));
  filterBar.addEventListener('click', event => {
    const selected = event.target.closest('[data-filter]');
    if (!selected || selected.getAttribute('aria-pressed') === 'true') return;
    // Capture visible positions before applying a filter. New cards can enter in place.
    const animateResults = !reducedMotion.matches && 'animate' in Element.prototype;
    const positions = new Map();
    if (animateResults) {
      for (const card of cards) {
        if (!card.hidden) positions.set(card, card.getBoundingClientRect());
        card.getAnimations().forEach(animation=>animation.cancel());
      }
    }
    for (const button of filterBar.querySelectorAll('button')) {
      const active = button === selected;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    }
    for (const card of cards) {
      card.hidden = selected.dataset.filter !== 'All' && card.dataset.category !== selected.dataset.filter;
    }
    const shown = cards.filter(card => !card.hidden);
    const count = shown.length;
    const grid = document.querySelector('.project-grid');
    grid.classList.toggle('filtered', count !== cards.length);
    grid.classList.toggle('single', count === 1);
    if (animateResults) {
      const boxes = shown.map(card=>card.getBoundingClientRect());
      shown.forEach((card,i)=>{
        const old = positions.get(card);
        const x = old ? old.left - boxes[i].left : 0;
        const y = old ? old.top - boxes[i].top : 20;
        const nearby = old && Math.abs(y) < innerHeight * .8;
        const start = nearby ? 'translate('+x+'px,'+y+'px)' : 'translateY(20px) scale(.985)';
        card.animate([
          {transform:start,opacity:nearby?1:.4},
          {transform:'none',opacity:1}
        ], {duration:420, delay:nearby?0:Math.min(i*45,135), fill:'backwards', easing:'cubic-bezier(.19,.75,.25,1)'});
      });
    }
    document.querySelector('.filter-status').textContent = count + (count === 1 ? ' project shown.' : ' projects shown.');
  });
}

const studio = document.getElementById('tour');
if (studio) {
  const floors = Array.from(studio.querySelectorAll('.exhibit'));
  const picker = document.getElementById('floor-select');
  const previous = studio.querySelector('.control-prev');
  const next = studio.querySelector('.control-next');
  const entry = document.querySelector('.tour-entry');
  const tabs = Array.from(studio.querySelectorAll('[data-floor-target]'));
  tabs.forEach((button,index)=>button.addEventListener('click',()=>selectFloor(index)));
  let floor = 0;
  function selectFloor(index) {
    studio.style.setProperty('--arrival', index < floor ? '-1' : '1');
    floor = Math.max(0, Math.min(index, floors.length - 1));
    floors.forEach((exhibit, i) => { exhibit.hidden = i !== floor; });
    tabs.forEach((tab,index)=>tab.setAttribute('aria-pressed',String(index===floor)));
    picker.value = String(floor);
    previous.disabled = floor === 0;
    next.disabled = floor === floors.length - 1;
    document.getElementById('floor-status').textContent = 'Showing ' + picker.selectedOptions[0].textContent;
  }
  previous.addEventListener('click', () => selectFloor(floor - 1));
  next.addEventListener('click', () => selectFloor(floor + 1));
  picker.addEventListener('change', () => selectFloor(Number(picker.value)));
  entry.addEventListener('click', () => {
    selectFloor(floor);
    studio.showModal();
    document.body.classList.add('locked');
    studio.querySelector('.close-tour').focus();
  });
  studio.querySelector('.close-tour').addEventListener('click', () => studio.close());
  studio.addEventListener('click', event => {
    if (event.target !== studio) return;
    const box = studio.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) studio.close();
  });
  studio.addEventListener('close', () => {
    document.body.classList.remove('locked');
    entry.focus({preventScroll:true});
  });
  studio.addEventListener('keydown', event => {
    if (event.target === picker) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      selectFloor(floor + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
}

const copyButton = document.querySelector('.copy-email');
if (copyButton) {
  copyButton.addEventListener('click', async () => {
    const email = copyButton.dataset.email;
    const status = document.querySelector('.copy-status');
    try {
      await navigator.clipboard.writeText(email);
      status.textContent = 'Email address copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector('.contact-mail'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Email selected. Use your device’s Copy command.';
    }
  });
}

// Switch between two matching views of the hill, including the project pages.
const sky = document.querySelector('.sky-switch');
function useSky(isNight) {
  document.documentElement.dataset.sky = isNight ? 'night' : 'day';
  sky.title = isNight ? 'Switch to day' : 'Switch to night';
  sky.setAttribute('aria-label',sky.title);
  document.querySelector('meta[name="theme-color"]').content = isNight ? '#0a1631' : '#a9ddff';
}
useSky(document.documentElement.dataset.sky === 'night');
sky.addEventListener('click', () => {
  useSky(document.documentElement.dataset.sky !== 'night');
  try { localStorage.setItem('abhishek-sky', document.documentElement.dataset.sky); } catch {}
});
document.addEventListener('click', event => {
  if (!event.target.closest('.site-header')) setMenu(false);
});
const particles = document.querySelector('.motes');
if (particles && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  for (let i = 0; i < 32; i++) {
    const light = document.createElement('i');
    const vars = {x:(42 + Math.random()*57)+'%', y:(24 + Math.random()*75)+'%', d:(1 + Math.random()*2.6)+'px', delay:-Math.random()*13+'s', dur:(5+Math.random()*10)+'s'};
    for (const [key,value] of Object.entries(vars)) light.style.setProperty('--'+key,value);
    particles.append(light);
  }
}

// User-initiated ambient score. Notes have a soft attack and a long release.
const sound = document.querySelector('.ambience');
if (sound) {
  let ctx, volume, timer, beat = 0;
  const AmbientAudio = window.AudioContext || window.webkitAudioContext;
  const chords = [[146.83,220,277.18,329.63],[110,164.81,246.94,277.18],
    [123.47,185,220,293.66],[98,146.83,220,246.94]];
  function note(hz,time,duration,gain) {
    const voice = ctx.createOscillator(), envelope = ctx.createGain();
    voice.frequency.value = hz;
    envelope.gain.setValueAtTime(.0001,time);
    envelope.gain.exponentialRampToValueAtTime(gain,time+duration*.21);
    envelope.gain.exponentialRampToValueAtTime(.0001,time+duration);
    voice.connect(envelope).connect(volume);
    voice.start(time);
    voice.stop(time+duration+.05);
  }
  function playChord() {
    const time = ctx.currentTime;
    const chord = chords[beat%chords.length];
    chord.forEach((hz,i)=>note(hz,time+i*.12,8-i*.3,.052-i*.006));
    note(chord[2+beat%2]*2,time+1.1,4.6,.019);
    if (beat%2) note(chord[1]*2,time+2.8,3.8,.014);
    beat++;
  }
  function quiet() {
    clearInterval(timer);
    volume.gain.setTargetAtTime(0,ctx.currentTime,.085);
    sound.setAttribute('aria-pressed','false');
    sound.querySelector('.sound-label').textContent = 'Sound off';
    sound.title = 'Play ambient music';
    sound.setAttribute('aria-label',sound.title);
  }
  if (!AmbientAudio) sound.hidden = true;
  sound.addEventListener('click', async () => {
    if (sound.getAttribute('aria-pressed') === 'true') return quiet();
    if (!ctx) {
      ctx = new AmbientAudio();
      volume = ctx.createGain();
      volume.gain.value = 0;
      volume.connect(ctx.destination);
    }
    await ctx.resume();
    if (sound.getAttribute('aria-pressed') === 'true') return;
    volume.gain.setTargetAtTime(.73,ctx.currentTime,.13);
    playChord();
    timer = setInterval(playChord,4750);
    sound.setAttribute('aria-pressed','true');
    sound.querySelector('.sound-label').textContent = 'Sound on';
    sound.title = 'Mute ambient music';
    sound.setAttribute('aria-label',sound.title);
  });
  window.addEventListener('pagehide', () => { if (ctx) quiet(); });
}

const example = document.querySelector('.qa-demo');
if (example) {
  const rows = [...example.querySelectorAll('.finding')];
  const count = example.querySelector('.qa-count');
  function update() {
    const left = rows.filter(row => !row.classList.contains('is-fixed')).length;
    count.textContent = left ? left + (left === 1 ? ' issue left' : ' issues left') : 'All 3 sample issues fixed';
  }
  function setFix(row, fixed) {
    const button = row.querySelector('button');
    const source = row.querySelector('code');
    source.textContent = fixed ? source.dataset.fixed : source.dataset.original;
    row.classList.toggle('is-fixed',fixed);
    button.textContent = fixed ? 'Undo fix' : 'Apply fix';
    button.setAttribute('aria-pressed',String(fixed));
    button.setAttribute('aria-label',button.textContent + ' for ' + row.querySelector('.line-number').textContent.toLowerCase());
  }
  rows.forEach(row => {
    const source = row.querySelector('code');
    source.dataset.original = source.textContent;
    setFix(row,false);
    row.querySelector('button').addEventListener('click',()=>{
      setFix(row,!row.classList.contains('is-fixed'));
      update();
    });
  });
  example.querySelector('.reset-demo').addEventListener('click',()=>{
    rows.forEach(row=>setFix(row,false));
    update();
  });
}

// Keep the banner in place. Navigation returns only once it has scrolled away.
const cover = document.querySelector('.hero');
const header = document.querySelector('.site-header');
if (cover) {
  const sections = [...nav.querySelectorAll('a')].filter(link => link.hash).map(link=>[link,document.querySelector(link.hash)]);
  let waiting = false;
  function refreshNavigation() {
    const pin = cover.getBoundingClientRect().bottom <= 92;
    header.classList.toggle('pinned',pin);
    const range = Math.max(1,document.documentElement.scrollHeight - innerHeight);
    const bottom = scrollY >= range - 4;
    if (pin) header.style.setProperty('--progress', String(Math.min(1,Math.max(0,scrollY / range))));
    const here = bottom ? sections[sections.length-1] : sections.filter(([,section])=>section && section.getBoundingClientRect().top < 145).pop();
    for (const [link] of sections) {
      if (pin && here && here[0]===link) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    waiting = false;
  }
  function scheduleNav() {
    if (!waiting) requestAnimationFrame(refreshNavigation);
    waiting = true;
  }
  window.addEventListener('scroll',scheduleNav,{passive:true});
  window.addEventListener('resize',scheduleNav);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleNav).observe(document.body);
  refreshNavigation();
}

const viewer = document.querySelector('.lightbox');
if (viewer) {
  const picture = viewer.querySelector('img');
  const viewport = viewer.querySelector('.zoom-body');
  const zoom = viewer.querySelector('.zoom-mode');
  let trigger;
  function magnify(active) {
    viewport.classList.toggle('enlarged',active);
    zoom.textContent = active ? 'Fit image' : 'Zoom in';
    viewport.scrollTop=viewport.scrollLeft=0;
  }
  document.querySelectorAll('.expand-shot, .portrait-open').forEach(button=>button.addEventListener('click',()=>{
    viewer.classList.toggle('portrait-view',button.classList.contains('portrait-open'));
    trigger = button;
    viewer.querySelector('h2').textContent=button.dataset.title;
    picture.src=button.dataset.src;
    picture.alt=button.querySelector('img')?.alt || button.dataset.description;
    viewer.querySelector('.zoom-description').textContent=button.dataset.description;
    magnify(false);
    viewer.showModal();
    document.body.classList.add('locked');
    viewer.querySelector('.zoom-close').focus();
  }));
  zoom.addEventListener('click',()=>magnify(!viewport.classList.contains('enlarged')));
  viewer.querySelector('.zoom-close').addEventListener('click',()=>viewer.close());
  viewer.addEventListener('close',()=>{
    document.body.classList.remove('locked');
    if (trigger) trigger.focus({preventScroll:true});
  });
  viewer.addEventListener('click',e=>{
    if(e.target!==viewer) return;
    const rect=viewer.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom) viewer.close();
  });
}

// Render the same email document at two actual viewport widths.
const lab = document.querySelector('.mail-lab');
if (lab) {
  const frame = lab.querySelector('iframe');
  const holder = lab.querySelector('.mail-frame');
  const stage = lab.querySelector('.email-stage');
  const code = stage.querySelector('pre');
  const notes = {
    desktop:'On a wide screen the image and invitation sit side by side.',
    mobile:'Below 460 pixels, the image stacks above the invitation and the link stays easy to tap.',
    code:'This is the HTML for the sample above. The media query changes the layout on small screens.'
  };
  function fitEmail() {
    if (holder.hidden) return;
    const mobile = stage.dataset.view === 'mobile';
    const width = mobile ? 320 : 600;
    const height = mobile ? 428 : 284;
    const css = getComputedStyle(stage);
    const size = stage.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight);
    const scale = Math.min(1,size/width);
    if (scale <= 0) return;
    frame.width=width;
    frame.height=height;
    frame.style.transform='scale('+scale+')';
    holder.style.width=(width*scale)+'px';
    holder.style.height=Math.ceil(height*scale)+'px';
  }
  const layouts=lab.querySelectorAll('[data-layout]');
  function choose(view) {
    for(const button of layouts) button.setAttribute('aria-pressed',String(button.dataset.layout===view));
    stage.dataset.view=view;
    code.hidden=view!=='code';
    holder.hidden=!code.hidden;
    lab.querySelector('.lab-note').textContent=notes[view];
    fitEmail();
  }
  layouts.forEach(btn=>btn.addEventListener('click',()=>choose(btn.dataset.layout)));
  choose(matchMedia('(max-width: 580px)').matches?'mobile':'desktop');
  if (window.ResizeObserver) new ResizeObserver(fitEmail).observe(stage);
  else window.addEventListener('resize',fitEmail);
}
const routes = document.querySelectorAll('[data-route]');
routes.forEach(button=>button.addEventListener('click',()=>{
  for (const item of routes) {
    item.setAttribute('aria-pressed', String(item===button));
    document.getElementById(item.dataset.route).hidden=item!==button;
  }
}));

// The analog hands and the digital label both use Bengaluru time, wherever a visitor lives.
const cityTime = document.querySelector('.city-time');
if (cityTime) {
  const place = cityTime.closest('.local-time');
  const ist = new Intl.DateTimeFormat('en-GB',{
    timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
  });
  let clockTimer;
  const tick = () => {
    clearTimeout(clockTimer);
    if (document.hidden) return;
    const now = new Date();
    const [hours,minutes] = ist.format(now).split(':').map(Number);
    const value = (hours%12 || 12) + ':' + String(minutes).padStart(2,'0') + (hours<12?' AM':' PM') + ' IST';
    cityTime.dateTime = now.toISOString();
    cityTime.textContent = value;
    cityTime.setAttribute('aria-label','Bengaluru local time, '+value);
    place.style.setProperty('--hour',((hours%12)*30+minutes*.5)+'deg');
    place.style.setProperty('--minute',minutes*6+'deg');
    clockTimer = setTimeout(tick, 60025 - (now.getTime()%60000));
  };
  document.addEventListener('visibilitychange',tick);
  window.addEventListener('pageshow',tick);
  tick();
}

// Content is visible by default, including for deep links and browsers without observers.
if ('IntersectionObserver' in window) {
  const enter = new IntersectionObserver((entries, observer)=>{
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (reducedMotion.matches || target.matches(':focus-within')) continue;
      if (target.matches('.project-card') && target.getAnimations?.().length) continue;
      target.classList.add('arrived');
    }
  },{rootMargin:'0px 0px 24px 0px',threshold:.015});
  document.querySelectorAll([
    '.work-heading','.project-card','.desk-art','.job','.delivery','.toolkit h2','.accordion','.mail-lab',
    '.portrait','#about-heading','.bio','.contact-inner','.footer-grid','.case-art','.case-story h2',
    '.product-screen','.qa-demo','.walkthrough'
  ].join(',')).forEach(element=>enter.observe(element));
}

// Tilt the print and artwork, never the text. Revert to flat on touch and reduced motion.
function trackArtwork(area) {
  let frame = 0;
  let horizontal = 0, vertical = 0;
  const reset = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    area.classList.remove('tracking');
    area.style.removeProperty('--turn-x');
    area.style.removeProperty('--turn-y');
  };
  const limit = value => Math.min(1,Math.max(-1,value));
  area.addEventListener('pointermove', event=>{
    if (!pointerMotion.matches || event.pointerType === 'touch') return;
    horizontal = event.clientX;
    vertical = event.clientY;
    if (frame) return;
    frame = requestAnimationFrame(()=>{
      frame = 0;
      const box=area.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const x=limit(2*(horizontal-box.left)/box.width-1);
      const y=limit(2*(vertical-box.top)/box.height-1);
      area.style.setProperty('--turn-x',(-y*4).toFixed(2)+'deg');
      area.style.setProperty('--turn-y',(x*5).toFixed(2)+'deg');
      area.classList.add('tracking');
    });
  },{passive:true});
  area.addEventListener('pointerleave',reset);
  area.addEventListener('pointercancel',reset);
  pointerMotion.addEventListener('change',reset);
}
document.querySelectorAll('.portrait,.project-card,.case-art').forEach(trackArtwork);
