/* Helper selectors */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

/* -------- NAVBAR / HAMBURGER -------- */
const hamburger = $('#hamburger');
const navLinks = $('#navLinks');

hamburger.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  hamburger.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', String(open));
});

/* Close mobile nav on link click */
$$('.nav-link').forEach(a => a.addEventListener('click', () => {
  navLinks.classList.remove('open');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
}));

/* -------- AGE (years, months, days) & NEXT BIRTHDAY COUNTDOWN -------- */
(function computeAgeAndCountdown(){
  const birth = new Date('Oct 19, 2020');
  const ageEl = $('#agePretty');
  const cdEl = $('#countdown');

  function calcAgeDetailed(birthDate, fromDate = new Date()){
    // years, months, days
    let y = fromDate.getFullYear() - birthDate.getFullYear();
    let m = fromDate.getMonth() - birthDate.getMonth();
    let d = fromDate.getDate() - birthDate.getDate();

    if (d < 0) {
      // borrow days from previous month
      const prevMonth = new Date(fromDate.getFullYear(), fromDate.getMonth(), 0);
      d += prevMonth.getDate();
      m -= 1;
    }
    if (m < 0) { m += 12; y -= 1; }
    return { years: y, months: m, days: d };
  }

  function nextBirthdayFromNow(){
    const now = new Date();
    let year = now.getFullYear();
    const candidate = new Date(year, 9, 19, 0, 0, 0); // month index: 9 = Oct
    if (candidate.getTime() <= now.getTime()) candidate.setFullYear(year + 1);
    return candidate;
  }

  function update(){
    const now = new Date();
    const a = calcAgeDetailed(birth, now);
    ageEl.textContent = `${a.years} yrs • ${a.months} mos • ${a.days} days`;

    // countdown to next birthday
    const target = nextBirthdayFromNow().getTime();
    const dist = target - Date.now();
    if (dist <= 0) {
      cdEl.textContent = "🎉 It's Tiwa's Birthday Today!";
      return;
    }
    const days = Math.floor(dist / (1000 * 60 * 60 * 24));
    const hours = Math.floor((dist % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((dist % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((dist % (1000 * 60)) / 1000);

    cdEl.textContent = `${days}d ${hours}h ${minutes}m ${seconds}s`;
  }

  update();
  setInterval(update, 1000);
})();

/* -------- Simple hero carousel (autoplay + controls) -------- */
function simpleCarousel(rootId, opts = {}) {
  const root = document.getElementById(rootId);
  if (!root) return;
  const slidesWrap = root.querySelector('.slides');
  const slides = Array.from(root.querySelectorAll('.slide'));
  const prevBtn = root.querySelector('.carousel-btn.prev');
  const nextBtn = root.querySelector('.carousel-btn.next');
  let current = 0;
  let timer = null;
  const delay = opts.delay || 3500;
  const autoplay = opts.autoplay ?? true;

  function update() {
    slidesWrap.style.transform = `translateX(-${current * 100}%)`;
  }
  function go(i){ current = (i + slides.length) % slides.length; update(); }
  function next(){ go(current + 1); }
  function prev(){ go(current - 1); }

  if (nextBtn) nextBtn.addEventListener('click', () => { next(); reset(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); reset(); });

  function start(){ if (autoplay) timer = setInterval(next, delay); }
  function stop(){ clearInterval(timer); }

  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', start);

  // touch swipe (simple)
  let startX = 0;
  slidesWrap.addEventListener('touchstart', (e) => startX = e.touches[0].clientX);
  slidesWrap.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (dx > 50) prev();
    else if (dx < -50) next();
  });

  function reset(){ stop(); start(); }
  go(0);
  start();
}

/* initialize hero carousel */
document.addEventListener('DOMContentLoaded', () => {
  simpleCarousel('heroCarousel', {autoplay:true, delay:3000});
});

/* -------- GALLERY: lightbox preview (images and videos) -------- */
const galleryItems = $$('#galleryGrid .media-item');
const lightbox = $('#lightbox');
const lightboxContent = $('#lightboxContent');
const lightboxClose = $('#lightboxClose');

galleryItems.forEach(item => {
  item.addEventListener('click', () => {
    const type = item.getAttribute('data-type');
    const src = item.getAttribute('data-src');
    openLightbox(type, src);
  });
});

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

function openLightbox(type, src){
  lightboxContent.innerHTML = '';
  if (type === 'image') {
    const img = document.createElement('img');
    img.src = src;
    img.alt = 'Tiwa photo';
    lightboxContent.appendChild(img);
  } else if (type === 'video') {
    const vid = document.createElement('video');
    vid.src = src;
    vid.autoplay = true;
    vid.loop = true;
    vid.muted = true;
    vid.playsInline = true;
    // no controls per request
    lightboxContent.appendChild(vid);
    // ensure play started (attempt)
    vid.play().catch(()=>{/* silence autoplay rejection */});
  }
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden','false');
}

function closeLightbox(){
  // stop any playing media
  Array.from(lightboxContent.querySelectorAll('video')).forEach(v => { v.pause(); v.src = ''; });
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden','true');
  lightboxContent.innerHTML = '';
}

const wishForm = $('#wishForm');
const previewBtn = $('#previewBtn');
const WISHES_EMAIL = 'tbabashekoni@gmail.com';

wishForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('wishName').value.trim();
  const message = document.getElementById('wishMessage').value.trim();
  if (!name || !message) {
    alert('Please enter your name and message.');
    return;
  }

  const subject = `Birthday wish for Tiwa from ${name}`;
  const body = `${name} sends a birthday wish to Tiwa:\n\n${message}\n\n— Sent from the TIWA birthday page`;

  const mailto = `mailto:${encodeURIComponent(WISHES_EMAIL)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  // open default email client
  window.location.href = mailto;

  // reset
  wishForm.reset();
});

// preview
previewBtn.addEventListener('click', () => {
  const name = document.getElementById('wishName').value.trim() || 'Your name';
  const message = document.getElementById('wishMessage').value.trim() || 'Your lovely birthday wish...';
  alert(`${name} wishes Tiwa:\n\n${message}`);
});
