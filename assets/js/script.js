(() => {


  const modal = document.getElementById('modal');
  const modalCard = document.getElementById('modalCard');
  const modalImgWrap = document.getElementById('modalImgWrap');
  const modalClose = document.getElementById('modalClose');
  const backdrop = document.getElementById('modalBackdrop');
  const modalPrev = document.getElementById('modalPrev');
  const modalNext = document.getElementById('modalNext');
  const modalCounter = document.getElementById('modalCounter');

  let curGallery = [];
  let curGallIdx = 0;
  let trackEl = null;

  function updateModalImg() {
    if (trackEl) trackEl.style.transform = `translateX(-${curGallIdx * 100}%)`;
    if (modalCounter) modalCounter.textContent = `${curGallIdx + 1} / ${curGallery.length}`;
    const multi = curGallery.length > 1;
    modalPrev.style.display = multi ? 'flex' : 'none';
    modalNext.style.display = multi ? 'flex' : 'none';
  }

  function openModal(items, startIdx = 0) {
    curGallery = Array.isArray(items) ? items : [items];
    curGallIdx = startIdx;
    modalImgWrap.innerHTML = '';
    trackEl = document.createElement('div');
    trackEl.className = 'modal-track';
    curGallery.forEach(src => {
      const img = document.createElement('img');
      img.src = src.trim();
      img.alt = 'Project gallery image';
      img.setAttribute('draggable', 'false');
      trackEl.appendChild(img);
    });
    modalImgWrap.appendChild(trackEl);
    updateModalImg();
    modal.style.display = 'flex';
    modalCard.style.animation = 'none';
    modalCard.offsetHeight; // reflow
    modalCard.style.animation = '';
    document.body.classList.add('modal-open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.style.display = 'none';
    modalImgWrap.innerHTML = '';
    trackEl = null;
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
  }

  modalClose.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);

  if (modalPrev) modalPrev.addEventListener('click', e => {
    e.stopPropagation();
    curGallIdx = (curGallIdx - 1 + curGallery.length) % curGallery.length;
    updateModalImg();
  });
  if (modalNext) modalNext.addEventListener('click', e => {
    e.stopPropagation();
    curGallIdx = (curGallIdx + 1) % curGallery.length;
    updateModalImg();
  });

  document.addEventListener('keydown', e => {
    if (modal.style.display !== 'flex') return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft' && curGallery.length > 1) modalPrev.click();
    if (e.key === 'ArrowRight' && curGallery.length > 1) modalNext.click();
  });

  /* Modal swipe */
  let swipeStartX = 0, swipeEndX = 0, isDragging = false;
  modalImgWrap.addEventListener('touchstart', e => { swipeStartX = e.changedTouches[0].screenX; }, { passive: true });
  modalImgWrap.addEventListener('touchend', e => { swipeEndX = e.changedTouches[0].screenX; handleSwipe(); }, { passive: true });
  modalImgWrap.addEventListener('mousedown', e => { isDragging = true; swipeStartX = e.clientX; modalImgWrap.style.cursor = 'grabbing'; });
  modalImgWrap.addEventListener('mouseup', e => {
    if (!isDragging) return;
    isDragging = false; modalImgWrap.style.cursor = 'default'; swipeEndX = e.clientX; handleSwipe();
  });
  modalImgWrap.addEventListener('mouseleave', () => { if (isDragging) { isDragging = false; modalImgWrap.style.cursor = 'default'; } });

  function handleSwipe() {
    const threshold = 50;
    if (swipeEndX < swipeStartX - threshold && curGallery.length > 1) modalNext.click();
    else if (swipeEndX > swipeStartX + threshold && curGallery.length > 1) modalPrev.click();
  }

  document.querySelectorAll('.img-wrap').forEach(wrap => {
    wrap.style.cursor = 'pointer';
    wrap.addEventListener('click', () => {
      const g = wrap.getAttribute('data-gallery');
      const s = wrap.getAttribute('data-src');
      if (g) openModal(g.split(','));
      else if (s) openModal(s);
    });
  });

  /* ━━ CURSOR ━━ */
  const cur = document.getElementById('cur');
  const ring = document.getElementById('curRing');
  const hasRealCursor = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (hasRealCursor) {
    let mx = 0, my = 0, rx = 0, ry = 0;
    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; cur.style.left = mx + 'px'; cur.style.top = my + 'px'; });
    (function animRing() {
      rx += (mx - rx) * .12;
      ry += (my - ry) * .12;
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
      requestAnimationFrame(animRing);
    })();
    document.querySelectorAll('a,button,.hstat,.spec-item,.skcard,.cert-card,.edu-card,.img-wrap').forEach(el => {
      el.addEventListener('mouseenter', () => { ring.style.transform = 'translate(-50%,-50%) scale(2)'; ring.style.opacity = '.25'; });
      el.addEventListener('mouseleave', () => { ring.style.transform = 'translate(-50%,-50%) scale(1)'; ring.style.opacity = '.45'; });
    });
  }

  /* ━━ SCROLL PROGRESS BAR ━━ */
  const pb = document.getElementById('pb');
  function onScroll() {
    const h = document.documentElement, b = document.body;
    const pct = (h.scrollTop || b.scrollTop) / ((h.scrollHeight || b.scrollHeight) - h.clientHeight) * 100;
    pb.style.width = pct + '%';
  }

  /* ━━ EDUCATION CARDS ━━ */
  const eduObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
  }, { threshold: 0.3 });
  document.querySelectorAll('.edu-card').forEach(el => eduObs.observe(el));

  /* ━━ SCROLLSPY ━━ */
  const navLinks = document.querySelectorAll('nav a, .m-link');
  const scrollspySections = document.querySelectorAll('main > section, main > #projects-section, main > #recommendations, #contact');

  function updateNavActive() {
    if (!scrollspySections.length) return;
    const headerH = 104;
    const triggerLine = headerH + 16;
    let activeId = scrollspySections[0].id;

    scrollspySections.forEach(sec => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= triggerLine && rect.bottom > triggerLine) {
        activeId = sec.id;
      }
    });

    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
    });
  }

  /* Scroll-driven motion (projects, recommendations, reveals) now lives in cinematic.js */
  let scrollRAF = null;
  window.addEventListener('scroll', () => {
    if (scrollRAF) return;
    scrollRAF = requestAnimationFrame(() => {
      onScroll();
      updateNavActive();
      scrollRAF = null;
    });
  }, { passive: true });

  /* ━━ DEBOUNCED RESIZE ━━ */
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(updateNavActive, 120);
  });

  /* ━━ LANGUAGE ━━ */
  let lang = 'en';
  document.getElementById('langBtn').addEventListener('click', () => {
    if (lang === 'en') {
      lang = 'fr';
    } else if (lang === 'fr') {
      lang = 'de';
    } else {
      lang = 'en';
    }
    document.documentElement.classList.toggle('fr', lang === 'fr');
    document.documentElement.classList.toggle('de', lang === 'de');
    document.documentElement.lang = lang;
    applyAttrLang();
  });

  /* Translate placeholders and tooltips (cannot use .lang-xx spans) */
  function applyAttrLang() {
    document.querySelectorAll('[data-ph-' + lang + ']').forEach(el => {
      el.setAttribute('placeholder', el.getAttribute('data-ph-' + lang));
    });
    document.querySelectorAll('[data-title-' + lang + ']').forEach(el => {
      el.setAttribute('title', el.getAttribute('data-title-' + lang));
    });
  }

  /* ━━ THEME ━━ */
  let dark = false;
  document.getElementById('themeBtn').addEventListener('click', () => {
    dark = !dark;
    document.documentElement.classList.toggle('dark', dark);
  });

  /* ━━ MOBILE NAV ━━ */
  const menuBtn = document.getElementById('menuBtn');
  const mNav = document.getElementById('mNav');
  if (menuBtn && mNav) {
    menuBtn.addEventListener('click', () => {
      mNav.classList.toggle('active');
      const icon = menuBtn.querySelector('i');
      icon.classList.toggle('fa-bars', !mNav.classList.contains('active'));
      icon.classList.toggle('fa-times', mNav.classList.contains('active'));
    });
    document.querySelectorAll('.m-link').forEach(link => {
      link.addEventListener('click', () => {
        mNav.classList.remove('active');
        const icon = menuBtn.querySelector('i');
        icon.classList.replace('fa-times', 'fa-bars');
      });
    });
  }


  (() => {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    // Respect prefers-reduced-motion: don't run the particle field at all.
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    let W, H, pts = [];

    const resize = () => { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener('resize', resize);

    // Pause the animation loop while the hero is offscreen
    let heroVisible = true;
    new IntersectionObserver(e => { heroVisible = e[0].isIntersecting; }).observe(document.getElementById('hero'));

    const palette = [
      [75, 126, 255],
      [255, 112, 64],
      [16, 185, 129],
      [168, 85, 247],
      [251, 191, 36],
      [236, 72, 153],
    ];

    for (let i = 0; i < 80; i++) {
      const col = palette[Math.floor(Math.random() * palette.length)];
      pts.push({
        x: Math.random() * 2000,
        y: Math.random() * 1000,
        vx: (Math.random() - .5) * .5,
        vy: (Math.random() - .5) * .5,
        r: Math.random() * 1.6 + .5,
        col,
        pulse: Math.random() * Math.PI * 2,
        fillStyle: `rgba(${col[0]},${col[1]},${col[2]},0.65)`,
        glowStyle: `rgba(${col[0]},${col[1]},${col[2]},0.15)`,
      });
    }

    const MAX_D = 130;
    const MAX_D2 = MAX_D * MAX_D;

    let tick = 0;
    function drawParticles() {
      if (!heroVisible) { requestAnimationFrame(drawParticles); return; }
      tick++;
      ctx.clearRect(0, 0, W, H);

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;

        const pr = p.r + Math.sin(tick * 0.04 + p.pulse) * 0.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, pr, 0, Math.PI * 2);
        ctx.fillStyle = p.fillStyle;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, pr + 2, 0, Math.PI * 2);
        ctx.strokeStyle = p.glowStyle;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const d2 = dx * dx + dy * dy;
          if (d2 >= MAX_D2) continue;

          const d = Math.sqrt(d2);
          const alpha = 0.18 * (1 - d / MAX_D);
          const [r1, g1, b1] = pts[i].col;
          const [r2, g2, b2] = pts[j].col;
          const mr = (r1 + r2) >> 1;
          const mg = (g1 + g2) >> 1;
          const mb = (b1 + b2) >> 1;

          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.strokeStyle = `rgba(${mr},${mg},${mb},${alpha})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }

      requestAnimationFrame(drawParticles);
    }
    drawParticles();
  })();

  /* ━━ TYPEWRITER ━━ */
  (() => {
    const el = document.getElementById('typed-role');
    if (!el) return;
    const texts = ['Electrical Design Engineer', 'CATIA V5 · Siemens NX Expert', 'EV Powertrain Specialist', 'Aerospace & Automotive', 'PLM · 3D Harness Routing'];
    const frTexts = ['Ingénieur Conception Électrique', 'Expert CATIA V5 · Siemens NX', 'Spécialiste en Groupes Motopropulseurs VE', 'Aéronautique & Automobile', 'Conception de Faisceaux 3D · PLM'];
    const deTexts = ['Ingenieur Elektrokonstruktion', 'Experte CATIA V5 · Siemens NX', 'Spezialist für E-Antriebsstränge', 'Luftfahrt & Automobilindustrie', 'PLM · 3D-Leitungssatzentwicklung'];
    let ti = 0, ci = 0, deleting = false;
    function type() {
      const isFr = document.documentElement.classList.contains('fr');
      const isDe = document.documentElement.classList.contains('de');
      const t = isFr ? frTexts[ti] : (isDe ? deTexts[ti] : texts[ti]);
      el.textContent = deleting ? t.slice(0, --ci) : t.slice(0, ++ci);
      if (!deleting && ci === t.length) { deleting = true; setTimeout(type, 2200); return; }
      if (deleting && ci === 0) { deleting = false; ti = (ti + 1) % texts.length; }
      setTimeout(type, deleting ? 34 : 68);
    }
    setTimeout(type, 800);
  })();

  /* ━━ STATS COUNTER ━━ */
  (() => {
    const bar = document.getElementById('stats-bar');
    if (!bar) return;
    let fired = false;
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !fired) {
        fired = true;
        document.querySelectorAll('.stat-num[data-target]').forEach(el => {
          const target = +el.dataset.target;
          const dur = 1600, step = 16;
          let cur = 0;
          const inc = target / (dur / step);
          const t = setInterval(() => { cur = Math.min(cur + inc, target); el.textContent = Math.round(cur); if (cur >= target) clearInterval(t); }, step);
        });
      }
    }, { threshold: 0.5 });
    obs.observe(bar);
  })();

  /* ━━ CONTACT FORM (EmailJS) ━━ */
  const contactForm = document.getElementById('contact-form');
  const contactMsg = document.getElementById('cf-msg');
  const contactBtn = document.getElementById('cf-btn');
  const contactBtnText = document.getElementById('cf-btn-text');
  if (window.emailjs) emailjs.init("Gr6HKmOLlYUFzNUb5");

  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      contactBtn.disabled = true;
      const originalBtnHtml = contactBtnText.innerHTML;
      contactBtnText.textContent = lang === 'fr' ? 'Envoi...' : (lang === 'de' ? 'Senden...' : 'Sending...');


      emailjs.sendForm('service_gzav76g', 'template_qdfvj4l', contactForm)
        .then(() => {
          contactMsg.textContent = lang === 'fr' ? '✓ Message envoyé avec succès !' : (lang === 'de' ? '✓ Nachricht erfolgreich gesendet!' : '✓ Message sent successfully!');
          contactMsg.className = 'form-msg success';
          contactForm.reset();
        })
        .catch(err => {
          console.error('EmailJS Error:', err);
          contactMsg.textContent = lang === 'fr' ? '✕ Erreur lors de l\'envoi. Réessayez.' : (lang === 'de' ? '✕ Fehler beim Senden. Bitte versuchen Sie es erneut.' : '✕ Error sending. Please try again.');
          contactMsg.className = 'form-msg error';
        })
        .finally(() => {
          contactBtn.disabled = false;
          contactBtnText.innerHTML = originalBtnHtml;
          setTimeout(() => { if (contactMsg) contactMsg.className = 'form-msg'; }, 5000);
        });
    });
  }

})();
