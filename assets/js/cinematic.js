(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenis = null;

  /* Smooth inertia scroll */
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);

    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const target = document.querySelector(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -104, duration: 1.4 });
      });
    });

    // freeze scrolling while the gallery modal is open
    new MutationObserver(() => {
      document.body.classList.contains('modal-open') ? lenis.stop() : lenis.start();
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  /* Staggered reveals (also fills the skill bars) */
  ScrollTrigger.batch('.rv', {
    start: 'top 90%', once: true,
    onEnter: els => {
      gsap.fromTo(els, { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.1, stagger: .09, ease: 'power3.out', overwrite: true, clearProps: 'transform' });
      els.forEach(el => el.querySelectorAll('.skfill').forEach(b => b.style.width = b.dataset.w + '%'));
    }
  });

  if (!reduce) {
    /* Hero drifts up and fades as you leave it */
    gsap.to('.hero-inner', {
      yPercent: -10, opacity: .25, ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
    });
    /* Timeline line draws as you scroll */
    gsap.to('.timeline', {
      '--p': 1, ease: 'none',
      scrollTrigger: { trigger: '.timeline', start: 'top 75%', end: 'bottom 60%', scrub: true }
    });
  }

  /* Videos only play while visible */
  const vio = new IntersectionObserver(es => es.forEach(e =>
    e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .3 });
  document.querySelectorAll('.pslide video').forEach(v => vio.observe(v));

  /* Desktop: pinned horizontal sections */
  gsap.matchMedia().add('(min-width: 1025px)', () => {
    /* Selected Works */
    const pTrack = document.getElementById('proj-track');
    const n = pTrack.children.length;
    const pFill = document.getElementById('projFill');
    const pCur = document.getElementById('projCur');
    gsap.to(pTrack, {
      xPercent: -100 * (n - 1) / n, ease: 'none',
      scrollTrigger: {
        trigger: '#proj-sticky', start: 'top 104px',
        end: () => '+=' + innerHeight * (n - 1) * 0.8,
        pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: s => {
          pFill.style.width = s.progress * 100 + '%';
          pCur.textContent = Math.round(s.progress * (n - 1)) + 1;
        }
      }
    });

    /* Recommendations */
    const rTrack = document.getElementById('rec-track');
    const rSticky = document.getElementById('rec-sticky');
    const rSlides = [...document.querySelectorAll('.rec-slide')];
    const rFill = document.getElementById('recFill');
    const rCur = document.getElementById('recCur');
    const dist = () => Math.max(0, rTrack.scrollWidth - rSticky.clientWidth);
    let last = -1;
    gsap.to(rTrack, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '#rec-sticky', start: 'top 104px',
        end: () => '+=' + dist(),
        pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: s => {
          rFill.style.width = s.progress * 100 + '%';
          const idx = Math.round(s.progress * (rSlides.length - 1));
          if (idx === last) return;
          last = idx;
          rCur.textContent = idx + 1;
          rSlides.forEach((sl, i) => sl.querySelectorAll('.postit')
            .forEach((p, j) => p.classList.toggle('is-active', i === idx && j === 0)));
        }
      }
    });
  });

  /* Text length changes with language, so recalc positions */
  const refresh = () => ScrollTrigger.refresh();
  addEventListener('load', refresh);
  document.fonts && document.fonts.ready.then(refresh);
  const lb = document.getElementById('langBtn');
  if (lb) lb.addEventListener('click', () => setTimeout(refresh, 80));
})();
