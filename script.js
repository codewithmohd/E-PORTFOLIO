/* ══════════════════════════════════════════════════════════════
   MOHD SAMEER PORTFOLIO — script.js
   All animations, interactions, 3D effects & canvas work
   ══════════════════════════════════════════════════════════════ */

"use strict";

/* ── WAIT FOR DOM ── */
document.addEventListener('DOMContentLoaded', () => {

  /* ════════════════════════════════════════
     1. CUSTOM CURSOR
  ════════════════════════════════════════ */
  const dot      = document.getElementById('cursor-dot');
  const ring     = document.getElementById('cursor-ring');
  const curText  = document.getElementById('cursor-text');

  let mx = 0, my = 0;
  let rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
  });

  function animRing() {
    rx += (mx - rx) * 0.13;
    ry += (my - ry) * 0.13;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    curText.style.left = rx + 'px';
    curText.style.top  = (ry + 48) + 'px';
    requestAnimationFrame(animRing);
  }
  animRing();

  /* hover grow */
  document.querySelectorAll('a, button, .proj-card, .soc-card, .skill-cat, .about-card-3d').forEach(el => {
    const label = el.dataset.cursor || '';
    el.addEventListener('mouseenter', () => {
      ring.classList.add('hovered');
      if (label) { curText.textContent = label; curText.classList.add('show'); }
    });
    el.addEventListener('mouseleave', () => {
      ring.classList.remove('hovered');
      curText.classList.remove('show');
    });
  });


  /* ════════════════════════════════════════
     2. LOADER
  ════════════════════════════════════════ */
  const loader    = document.getElementById('loader');
  const loaderPct = document.getElementById('loader-pct');
  let pct = 0;

  const pctInterval = setInterval(() => {
    pct = Math.min(pct + Math.random() * 16, 98);
    loaderPct.textContent = Math.floor(pct) + '%';
  }, 100);

  setTimeout(() => {
    clearInterval(pctInterval);
    loaderPct.textContent = '100%';
    setTimeout(() => {
      loader.classList.add('hidden');
      startParticles();
      startProjectCanvases();
    }, 400);
  }, 2000);


  /* ════════════════════════════════════════
     3. NAV SCROLL + MOBILE TOGGLE
  ════════════════════════════════════════ */
  const navbar   = document.getElementById('navbar');
  const toggle   = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  toggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const spans = toggle.querySelectorAll('span');
    const isOpen = navLinks.classList.contains('open');
    spans[0].style.transform = isOpen ? 'rotate(45deg) translate(5px,5px)' : '';
    spans[1].style.opacity   = isOpen ? '0' : '';
    spans[2].style.transform = isOpen ? 'rotate(-45deg) translate(5px,-5px)' : '';
  });

  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      const spans = toggle.querySelectorAll('span');
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });


  /* ════════════════════════════════════════
     4. HERO PARTICLE CANVAS
  ════════════════════════════════════════ */
  function startParticles() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];

    function resize() {
      W = canvas.width  = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    class Particle {
      constructor() { this.init(); }
      init() {
        this.x  = Math.random() * W;
        this.y  = Math.random() * H;
        this.vx = (Math.random() - .5) * .45;
        this.vy = (Math.random() - .5) * .45;
        this.r  = Math.random() * 1.8 + .3;
        this.a  = Math.random() * .45 + .08;
        this.type = Math.random() > .5 ? 'dot' : 'square';
        this.size = this.r * 2;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.init();
      }
      draw() {
        ctx.save();
        ctx.globalAlpha = this.a;
        if (this.type === 'square') {
          ctx.fillStyle = 'rgba(255,42,0,.6)';
          ctx.fillRect(this.x - this.size/2, this.y - this.size/2, this.size, this.size);
        } else {
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,42,0,1)';
          ctx.fill();
        }
        ctx.restore();
      }
    }

    for (let i = 0; i < 80; i++) particles.push(new Particle());

    function drawLines() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const d  = Math.sqrt(dx*dx + dy*dy);
          if (d < 110) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(255,42,0,${.07 * (1 - d/110)})`;
            ctx.lineWidth = .5;
            ctx.stroke();
          }
        }
      }
    }

    function loop() {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => { p.update(); p.draw(); });
      drawLines();
      requestAnimationFrame(loop);
    }
    loop();

    /* mouse repel */
    canvas.parentElement.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      particles.forEach(p => {
        const dx = p.x - mx, dy = p.y - my;
        const d = Math.sqrt(dx*dx + dy*dy);
        if (d < 80) {
          p.vx += dx / d * .4;
          p.vy += dy / d * .4;
        }
      });
    }, { passive: true });
  }

  window.addEventListener("load", () => {
  const img = document.querySelector(".hero-image");
  img.classList.add("show");
});


  /* ════════════════════════════════════════
     5. PHOTO UPLOAD
  ════════════════════════════════════════ */
  const photoUpload = document.getElementById('photo-upload');
  const photoImg    = document.getElementById('photo-img');
  const photoPlaceholder = document.getElementById('photo-placeholder');

  if (photoUpload) {
    photoUpload.addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        photoImg.src = ev.target.result;
        photoImg.style.display = 'block';
        photoPlaceholder.style.display = 'none';

        // animate in
        photoImg.style.opacity = '0';
        photoImg.style.transform = 'scale(1.05)';
        photoImg.style.transition = 'opacity .6s ease, transform .6s ease';
        setTimeout(() => {
          photoImg.style.opacity = '1';
          photoImg.style.transform = 'scale(1)';
        }, 50);
      };
      reader.readAsDataURL(file);
    });
  }


  /* ════════════════════════════════════════
     6. 3D CARD TILT (About Card)
  ════════════════════════════════════════ */
  const card3d = document.getElementById('about-card-3d');
  if (card3d) {
    card3d.addEventListener('mousemove', e => {
      const rect = card3d.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const rx = -(dy / (rect.height / 2)) * 10;
      const ry =  (dx / (rect.width  / 2)) * 10;

      card3d.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.02)`;

      // glow follow
      const glow = card3d.querySelector('.ac3d-glow');
      if (glow) {
        const px = ((e.clientX - rect.left) / rect.width  * 100).toFixed(1) + '%';
        const py = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1) + '%';
        glow.style.setProperty('--mx', px);
        glow.style.setProperty('--my', py);
      }
    });

    card3d.addEventListener('mouseleave', () => {
      card3d.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) scale(1)';
    });
  }


  /* ════════════════════════════════════════
     7. PROJECT CARD MINI-CANVAS (animated bg)
  ════════════════════════════════════════ */
  function startProjectCanvases() {
    document.querySelectorAll('.proj-canvas').forEach(canvas => {
      const ctx = canvas.getContext('2d');
      const colStr = canvas.dataset.color || '255,42,0';
      const [r, g, b] = colStr.split(',').map(Number);

      canvas.width  = canvas.offsetWidth  || 400;
      canvas.height = canvas.offsetHeight || 200;
      const W = canvas.width, H = canvas.height;

      // animated triangles + circles for each card
      const shapes = [];
      for (let i = 0; i < 8; i++) {
        shapes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - .5) * .6,
          vy: (Math.random() - .5) * .6,
          size: Math.random() * 28 + 8,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - .5) * .02,
          type: ['triangle','circle','square'][Math.floor(Math.random() * 3)],
          a: Math.random() * .18 + .05,
        });
      }

      function drawShape(s) {
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.globalAlpha = s.a;
        ctx.strokeStyle = `rgb(${r},${g},${b})`;
        ctx.lineWidth = 1.2;

        if (s.type === 'triangle') {
          ctx.beginPath();
          ctx.moveTo(0, -s.size);
          ctx.lineTo(s.size * .866,  s.size * .5);
          ctx.lineTo(-s.size * .866, s.size * .5);
          ctx.closePath();
          ctx.stroke();
        } else if (s.type === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, s.size, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.strokeRect(-s.size/2, -s.size/2, s.size, s.size);
        }
        ctx.restore();
      }

      function loop() {
        ctx.clearRect(0, 0, W, H);

        // subtle gradient bg
        const grad = ctx.createLinearGradient(0, 0, W, H);
        grad.addColorStop(0, 'rgba(8,8,8,1)');
        grad.addColorStop(1, `rgba(${r},${g},${b},0.04)`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        shapes.forEach(s => {
          s.x   += s.vx;
          s.y   += s.vy;
          s.rot += s.vrot;
          if (s.x < -50 || s.x > W+50) s.vx *= -1;
          if (s.y < -50 || s.y > H+50) s.vy *= -1;
          drawShape(s);
        });

        requestAnimationFrame(loop);
      }
      loop();
    });
  }


  /* ════════════════════════════════════════
     8. SCROLL REVEAL (IntersectionObserver)
  ════════════════════════════════════════ */
  const revObs = new IntersectionObserver(entries => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 80);
      }
    });
  }, { threshold: .1 });

  document.querySelectorAll('.reveal').forEach(el => revObs.observe(el));


  /* ════════════════════════════════════════
     9. SKILL BAR ANIMATION
  ════════════════════════════════════════ */
  const skillObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.querySelectorAll('.sk-fill').forEach((fill, i) => {
          setTimeout(() => fill.classList.add('go'), i * 120);
        });
        skillObs.unobserve(e.target);
      }
    });
  }, { threshold: .3 });

  document.querySelectorAll('.skill-cat').forEach(c => skillObs.observe(c));


  /* ════════════════════════════════════════
     10. COUNTER ANIMATION (Social Proof)
  ════════════════════════════════════════ */
  const countObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el  = e.target;
      const end = parseInt(el.dataset.target);
      if (!end) return;
      let cur = 0;
      const duration = 1800;
      const step = end / (duration / 16);
      const timer = setInterval(() => {
        cur = Math.min(cur + step, end);
        el.textContent = Math.floor(cur).toLocaleString() + '+';
        if (cur >= end) clearInterval(timer);
      }, 16);
      countObs.unobserve(el);
    });
  }, { threshold: .5 });

  document.querySelectorAll('.soc-num[data-target]').forEach(el => countObs.observe(el));


  /* ════════════════════════════════════════
     11. STAT COUNTER (About section)
  ════════════════════════════════════════ */
  const astatObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el  = e.target;
      const end = parseInt(el.dataset.count);
      if (!end) return;
      let cur = 0;
      const step = end / 80;
      const timer = setInterval(() => {
        cur = Math.min(cur + step, end);
        el.textContent = Math.floor(cur).toLocaleString();
        if (cur >= end) clearInterval(timer);
      }, 20);
      astatObs.unobserve(el);
    });
  }, { threshold: .5 });

  document.querySelectorAll('.astat-n[data-count]').forEach(el => astatObs.observe(el));


  /* ════════════════════════════════════════
     12. PARALLAX BG WORDS ON SCROLL
  ════════════════════════════════════════ */
  const bgWords = document.querySelectorAll('.hero-bg-word, .sec-bg-word');

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    bgWords.forEach((el, i) => {
      const factor = i % 2 === 0 ? .06 : -.04;
      el.style.transform = `translateY(${scrollY * factor}px)`;
    });
  }, { passive: true });


  /* ════════════════════════════════════════
     13. TIMELINE REVEAL WITH DELAY
  ════════════════════════════════════════ */
  const tlObs = new IntersectionObserver(entries => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 150);
      }
    });
  }, { threshold: .15 });

  document.querySelectorAll('.tl-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    el.style.transition = 'opacity .65s ease, transform .65s ease';
    tlObs.observe(el);
  });


  /* ════════════════════════════════════════
     14. PROJECT CARD 3D TILT
  ════════════════════════════════════════ */
  document.querySelectorAll('.proj-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const rx = -(dy / (rect.height / 2)) * 5;
      const ry =  (dx / (rect.width  / 2)) * 5;
      card.style.transform = `translateY(-7px) perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'translateY(0) perspective(800px) rotateX(0deg) rotateY(0deg)';
    });
  });


  /* ════════════════════════════════════════
     15. CONTACT FORM SUBMIT
  ════════════════════════════════════════ */
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn = form.querySelector('.cf-submit');
      const svg = btn.querySelector('svg');
      btn.querySelector('span').textContent = 'Message Sent ✓';
      if (svg) svg.style.display = 'none';
      btn.style.background = '#0a6b0a';
      btn.style.boxShadow  = '0 0 28px rgba(0,220,80,.3)';
      setTimeout(() => {
        btn.querySelector('span').textContent = 'Send Message';
        if (svg) svg.style.display = '';
        btn.style.background = 'var(--red)';
        btn.style.boxShadow  = '';
        form.reset();
      }, 3500);
    });
  }


  /* ════════════════════════════════════════
     16. SMOOTH HOVER GLOW on Social Cards
  ════════════════════════════════════════ */
  document.querySelectorAll('.soc-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', x + 'px');
      card.style.setProperty('--my', y + 'px');
    });
  });


  /* ════════════════════════════════════════
     17. HERO NAME GLITCH EFFECT (on hover)
  ════════════════════════════════════════ */
  const heroName = document.querySelector('.hero-name');
  if (heroName) {
    heroName.addEventListener('mouseenter', () => {
      heroName.classList.add('glitch');
    });
    heroName.addEventListener('mouseleave', () => {
      heroName.classList.remove('glitch');
    });
  }


  /* ════════════════════════════════════════
     18. SHAPE FIELD MOUSE PARALLAX
  ════════════════════════════════════════ */
  const shapeField = document.getElementById('shape-field');
  if (shapeField) {
    document.addEventListener('mousemove', e => {
      const xPct = (e.clientX / window.innerWidth  - .5) * 18;
      const yPct = (e.clientY / window.innerHeight - .5) * 18;
      shapeField.style.transform = `translate(${xPct}px, ${yPct}px)`;
    }, { passive: true });
  }


  /* ════════════════════════════════════════
     19. ACTIVE NAV LINK HIGHLIGHT
  ════════════════════════════════════════ */
  const sections   = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  function setActiveNav() {
    const scrollY = window.scrollY + 120;
    sections.forEach(sec => {
      const top    = sec.offsetTop;
      const height = sec.offsetHeight;
      const id     = '#' + sec.id;
      if (scrollY >= top && scrollY < top + height) {
        navAnchors.forEach(a => {
          a.style.color = a.getAttribute('href') === id ? '#fff' : '';
        });
      }
    });
  }
  window.addEventListener('scroll', setActiveNav, { passive: true });
  setActiveNav();


  /* ════════════════════════════════════════
     20. PAGE ENTRANCE STAGGER (sections fade)
  ════════════════════════════════════════ */
  // Small stagger on all section labels when they enter view
  const labelObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity = '1';
        e.target.style.transform = 'translateX(0)';
      }
    });
  }, { threshold: .2 });

  document.querySelectorAll('.sec-label').forEach(el => {
    el.style.opacity   = '0';
    el.style.transform = 'translateX(-20px)';
    el.style.transition = 'opacity .6s ease, transform .6s ease';
    labelObs.observe(el);
  });


  /* ════════════════════════════════════════
     21. FOOTER SHAPES ANIMATION TOGGLE
     (pause when not in view to save CPU)
  ════════════════════════════════════════ */
  const footer = document.querySelector('footer');
  if (footer) {
    const footerObs = new IntersectionObserver(([e]) => {
      const method = e.isIntersecting ? 'running' : 'paused';
      footer.querySelectorAll('.fs-tri,.fs-circle,.fs-sq').forEach(el => {
        el.style.animationPlayState = method;
      });
    });
    footerObs.observe(footer);
  }


  /* ════════════════════════════════════════
     22. SUBTLE CURSOR TRAIL DOTS
  ════════════════════════════════════════ */
  const trailDots = [];
  const TRAIL_COUNT = 8;

  for (let i = 0; i < TRAIL_COUNT; i++) {
    const d = document.createElement('div');
    d.style.cssText = `
      position: fixed;
      width: 4px; height: 4px;
      background: rgba(255,42,0,${.5 - i * .06});
      border-radius: 50%;
      pointer-events: none;
      z-index: 9990;
      transform: translate(-50%,-50%);
      transition: left ${.05 + i * .04}s ease, top ${.05 + i * .04}s ease;
    `;
    document.body.appendChild(d);
    trailDots.push(d);
  }

  document.addEventListener('mousemove', e => {
    trailDots.forEach(d => {
      d.style.left = e.clientX + 'px';
      d.style.top  = e.clientY + 'px';
    });
  });


  /* ════════════════════════════════════════
     23. SECTION PROGRESS INDICATOR
     (thin red line on left side of viewport)
  ════════════════════════════════════════ */
  const progressLine = document.createElement('div');
  progressLine.style.cssText = `
    position: fixed; left: 0; top: 0;
    width: 3px; height: 0%;
    background: linear-gradient(to bottom, var(--red), rgba(255,42,0,.2));
    z-index: 850;
    transition: height .1s linear;
    border-radius: 0 2px 2px 0;
  `;
  document.body.appendChild(progressLine);

  window.addEventListener('scroll', () => {
    const scrollTop  = document.documentElement.scrollTop;
    const scrollFull = document.documentElement.scrollHeight - window.innerHeight;
    const pct = (scrollTop / scrollFull * 100).toFixed(1);
    progressLine.style.height = pct + '%';
  }, { passive: true });


  /* ════════════════════════════════════════
     24. ABOUT PHOTO WRAPPER DRAG HINT
  ════════════════════════════════════════ */
  const photoLabel = document.querySelector('.photo-label');
  if (photoLabel) {
    let dragOver = false;
    const frame = document.querySelector('.photo-frame');

    frame.addEventListener('dragover', e => {
      e.preventDefault();
      if (!dragOver) {
        dragOver = true;
        frame.style.borderColor = 'var(--red)';
        frame.style.boxShadow   = '0 0 24px rgba(255,42,0,.3)';
      }
    });
    frame.addEventListener('dragleave', () => {
      dragOver = false;
      frame.style.borderColor = '';
      frame.style.boxShadow   = '';
    });
    frame.addEventListener('drop', e => {
      e.preventDefault();
      dragOver = false;
      frame.style.borderColor = '';
      frame.style.boxShadow   = '';
      const file = e.dataTransfer.files[0];
      if (!file || !file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = ev => {
        const img = document.getElementById('photo-img');
        const ph  = document.getElementById('photo-placeholder');
        img.src = ev.target.result;
        img.style.display = 'block';
        ph.style.display  = 'none';
        img.style.opacity = '0';
        img.style.transform = 'scale(1.06)';
        img.style.transition = 'opacity .6s ease, transform .6s ease';
        setTimeout(() => { img.style.opacity = '1'; img.style.transform = 'scale(1)'; }, 50);
      };
      reader.readAsDataURL(file);
    });
  }


  /* ════════════════════════════════════════
     25. CONSOLE EASTER EGG
  ════════════════════════════════════════ */
  console.log(
    '%c MOHD SAMEER ',
    'background: #ff2a00; color: white; font-size: 20px; font-weight: bold; padding: 8px 16px; border-radius: 4px;'
  );
  console.log(
    '%c AI/ML Engineer · Web Developer · Designer\n Bijnor, India · GEHU Dehradun\n\n Built with ❤️ + pure HTML/CSS/JS',
    'color: #aaa; font-size: 13px; line-height: 1.8;'
  );

}); /* END DOMContentLoaded */
