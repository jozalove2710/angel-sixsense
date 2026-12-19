(() => {
  'use strict';

  // Add/reorder pages here. All images are bundled locally (no external service).
  const pages = [
    { src: 'images/page-01.webp', title: 'ปกเมนู Angel Sixsense' },
    { src: 'images/page-02.webp', title: 'คำถามเจาะจงและราคา' },
    { src: 'images/page-03.webp', title: 'Life Overview Angel' },
    { src: 'images/page-04.webp', title: 'Love Angel Talking' },
    { src: 'images/page-05.webp', title: 'Love Angel Single' },
    { src: 'images/page-06.webp', title: 'Love Angel Couple' },
    { src: 'images/page-07.webp', title: 'Work Angel' },
    { src: 'images/page-08.webp', title: 'Money & Luck Angel' }
  ];

  const $ = id => document.getElementById(id);
  const book = $('book'), sheet = $('turnSheet'), left = $('leftImage'), right = $('rightImage');
  const front = $('frontImage'), back = $('backImage'), prev = $('prev'), next = $('next');
  const counter = $('counter'), dots = $('dots'), reader = $('reader'), fs = $('fullscreen');
  const mobileMedia = matchMedia('(max-width: 660px)');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let mobile = mobileMedia.matches;
  let index = 0; // index of the first visible page, zero-based
  let busy = false, destination = 0, timeout = null, swipeStart = null;
  const step = () => mobile ? 1 : 2;
  const last = () => Math.floor((pages.length - 1) / step()) * step();
  const fmt = n => String(n).padStart(2, '0');

  pages.forEach(page => { const img = new Image(); img.src = page.src; });

  function setImage(img, i) {
    if (pages[i]) {
      img.src = pages[i].src;
      img.alt = pages[i].title;
      img.hidden = false;
    } else {
      img.removeAttribute('src');
      img.alt = '';
      img.hidden = true;
    }
  }

  function updateControls() {
    const end = Math.min(index + step(), pages.length);
    counter.replaceChildren(document.createTextNode(end === index + 1 ? fmt(index + 1) + ' ' : fmt(index + 1) + '–' + fmt(end) + ' '));
    const total = document.createElement('span');
    total.textContent = '/ ' + fmt(pages.length);
    counter.append(total);
    prev.disabled = busy || index === 0;
    next.disabled = busy || index >= last();
    dots.querySelectorAll('button').forEach((btn, i) => {
      btn.disabled = busy;
      if (i * step() === index) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
  }

  function buildDots() {
    dots.replaceChildren();
    for (let i = 0; i < pages.length; i += step()) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dot';
      const end = Math.min(i + step(), pages.length);
      btn.setAttribute('aria-label', 'ไปหน้า ' + (i + 1) + (end > i + 1 ? '–' + end : ''));
      btn.addEventListener('click', () => goTo(i));
      dots.append(btn);
    }
  }

  function render() {
    setImage(left, index);
    setImage(right, mobile ? -1 : index + 1);
    updateControls();
  }

  function completeTurn() {
    if (!busy) return;
    clearTimeout(timeout);
    index = destination;
    busy = false;
    // Replace the underlying pages before removing the animated leaf.
    render();
    sheet.hidden = true;
    sheet.className = 'turn-sheet';
    book.removeAttribute('aria-busy');
  }

  function goTo(target) {
    target = Math.max(0, Math.min(last(), Math.floor(target / step()) * step()));
    if (busy || target === index) return;
    const forward = target > index;
    if (reduceMotion.matches || Math.abs(target - index) > step()) {
      index = target;
      render();
      return;
    }
    destination = target;
    busy = true;
    book.setAttribute('aria-busy', 'true');
    updateControls();
    sheet.className = 'turn-sheet ' + (forward ? 'forward' : 'backward');

    if (mobile) {
      setImage(front, index);
      setImage(back, target);
      setImage(left, target);
    } else if (forward) {
      setImage(front, index + 1);
      setImage(back, target);
      setImage(right, target + 1);
    } else {
      setImage(front, index);
      setImage(back, target + 1);
      setImage(left, target);
    }
    // The leaf is now in place; force a style update before starting its rotation.
    sheet.hidden = false;
    void sheet.offsetWidth;
    sheet.classList.add('play');
    const animationDuration = getComputedStyle(sheet).animationDuration;
    const durationMs = parseFloat(animationDuration) * (animationDuration.includes('ms') ? 1 : 1000);
    timeout = setTimeout(completeTurn, (durationMs || 720) + 160); // fallback if animationend is interrupted
  }

  sheet.addEventListener('animationend', e => {
    if (e.target === sheet) completeTurn();
  });
  prev.addEventListener('click', () => goTo(index - step()));
  next.addEventListener('click', () => goTo(index + step()));
  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); goTo(index + step()); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goTo(index - step()); }
    if (e.key === 'Home') { e.preventDefault(); goTo(0); }
    if (e.key === 'End') { e.preventDefault(); goTo(last()); }
  });
  book.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    swipeStart = { x: e.clientX, y: e.clientY, id: e.pointerId };
    try { book.setPointerCapture(e.pointerId); } catch (_) {}
  });
  book.addEventListener('pointerup', e => {
    if (!swipeStart || swipeStart.id !== e.pointerId) return;
    const dx = e.clientX - swipeStart.x, dy = e.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      goTo(index + (dx < 0 ? step() : -step()));
    }
  });
  book.addEventListener('pointercancel', () => { swipeStart = null; });

  function onSizeChange() {
    if (busy) completeTurn();
    mobile = mobileMedia.matches;
    index = Math.floor(index / step()) * step();
    buildDots();
    render();
    $('tip').textContent = mobile ? 'ปัดซ้าย–ขวา หรือกดปุ่มเพื่อพลิกหน้า' : 'กดปุ่มลูกศร หรือใช้ปุ่ม ← → เพื่อพลิกหน้า';
  }
  mobileMedia.addEventListener('change', onSizeChange);
  if (document.fullscreenEnabled && reader.requestFullscreen) {
    fs.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await reader.requestFullscreen();
      } catch (_) { fs.title = 'เบราว์เซอร์ไม่รองรับโหมดเต็มหน้าจอ'; }
    });
    document.addEventListener('fullscreenchange', () => {
      const active = Boolean(document.fullscreenElement);
      fs.setAttribute('aria-label', active ? 'ออกจากโหมดเต็มหน้าจอ' : 'แสดงเต็มหน้าจอ');
      fs.title = fs.getAttribute('aria-label');
      $('fullscreen-icon').setAttribute('d', active ? 'M4 8h4V4m12 4h-4V4M8 20v-4H4m12 4v-4h4' : 'M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4');
    });
  } else {
    fs.hidden = true;
    fs.style.display = 'none';
  }
  onSizeChange();
})();
