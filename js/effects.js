/**
 * effects.js — Magic Painting Plus
 * Three.js · Motion (Framer Motion vanilla) · Spline-ready
 *
 * Skills appliqués :
 *   • threejs-webgl  → particules métalliques dans le hero
 *   • motion-framer  → spring scroll reveals + hover physics
 *   • spline-interactive → stub ready pour intégration scene Spline
 *
 * Contraintes performances (taste-skill) :
 *   • Animate ONLY transform + opacity — jamais top/left/width/height
 *   • Canvas grain sur pseudo-elements pointer-events-none uniquement
 *   • prefers-reduced-motion respecté
 */

'use strict';

// ─── REDUCED MOTION GUARD ───────────────────────────────────────────────────
const prefersReducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;

// ─── THREE.JS — HERO PARTICLE SYSTEM ────────────────────────────────────────
/**
 * Système de particules métalliques flottantes dans le hero.
 * Simule des micro-particules de peinture automobile en suspension.
 * Utilise AdditiveBlending pour un rendu premium sans fond opaque.
 */
function initHeroParticles() {
  if (prefersReducedMotion) return;
  if (typeof THREE === 'undefined') return;
  // Désactivé sur mobile : GPU limité, batterie préservée
  if (window.innerWidth < 768) return;

  const hero = document.querySelector('.hero');
  if (!hero) return;

  // Canvas WebGL — se glisse entre l'overlay et la grille (z-index: 0.5)
  const canvas = document.createElement('canvas');
  canvas.id = 'hero-particles-canvas';
  canvas.style.cssText = [
    'position:absolute',
    'inset:0',
    'width:100%',
    'height:100%',
    'pointer-events:none',
    'z-index:1',
    'opacity:0',
    'transition:opacity 1.2s ease',
  ].join(';');

  const heroBg = hero.querySelector('.hero-bg');
  if (heroBg) heroBg.appendChild(canvas);
  else hero.insertBefore(canvas, hero.firstChild);

  const W = hero.offsetWidth;
  const H = hero.offsetHeight;

  // ── Renderer ──────────────────────────────────────────────────────────────
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: 'low-power',
  });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

  // ── Scène & Caméra ────────────────────────────────────────────────────────
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(65, W / H, 0.1, 50);
  camera.position.z = 5;

  // ── Palette automotive premium ────────────────────────────────────────────
  const COLORS = [
    new THREE.Color('#ff6500'), // orange MPP
    new THREE.Color('#c8c8c8'), // aluminium
    new THREE.Color('#ffffff'), // reflet blanc
    new THREE.Color('#ff8c40'), // orange chaud
    new THREE.Color('#a0a0a0'), // métal sombre
  ];

  // ── Particules ────────────────────────────────────────────────────────────
  const COUNT = window.innerWidth < 768 ? 80 : 160;
  const positions  = new Float32Array(COUNT * 3);
  const colors     = new Float32Array(COUNT * 3);
  const sizes      = new Float32Array(COUNT);
  const velocities = new Float32Array(COUNT * 3); // vx, vy, vz

  for (let i = 0; i < COUNT; i++) {
    // Position initiale aléatoire dans un volume rectangulaire
    positions[i * 3]     = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 3;

    // Couleur aléatoire dans la palette
    const col = COLORS[Math.floor(Math.random() * COLORS.length)];
    colors[i * 3]     = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;

    // Taille variant selon la profondeur (z)
    sizes[i] = Math.random() * 2.5 + 0.5;

    // Vélocités : dérive vers le haut + oscillation latérale lente
    velocities[i * 3]     = (Math.random() - 0.5) * 0.004;
    velocities[i * 3 + 1] = Math.random() * 0.006 + 0.001;
    velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.002;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color',    new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.055,
    vertexColors: true,
    transparent: true,
    opacity: 0.55,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  // ── Boucle d'animation ────────────────────────────────────────────────────
  let rafId;
  let time = 0;

  function tick() {
    rafId = requestAnimationFrame(tick);
    time += 0.005;

    const pos = geometry.attributes.position.array;
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3]     += velocities[i * 3] + Math.sin(time + i) * 0.0008;
      pos[i * 3 + 1] += velocities[i * 3 + 1];
      pos[i * 3 + 2] += velocities[i * 3 + 2];

      // Reboucle : si particule sort par le haut → réapparaît en bas
      if (pos[i * 3 + 1] > 5.5) {
        pos[i * 3 + 1] = -5.5;
        pos[i * 3] = (Math.random() - 0.5) * 16;
      }
      // Reboucle horizontal
      if (pos[i * 3] > 8.5)  pos[i * 3] = -8.5;
      if (pos[i * 3] < -8.5) pos[i * 3] =  8.5;
    }
    geometry.attributes.position.needsUpdate = true;

    // Légère rotation globale du nuage
    points.rotation.y = Math.sin(time * 0.15) * 0.06;
    points.rotation.x = Math.sin(time * 0.10) * 0.03;

    renderer.render(scene, camera);
  }

  tick();

  // Fade-in après premier frame
  requestAnimationFrame(() => { canvas.style.opacity = '1'; });

  // ── Resize ────────────────────────────────────────────────────────────────
  const onResize = () => {
    const nW = hero.offsetWidth;
    const nH = hero.offsetHeight;
    camera.aspect = nW / nH;
    camera.updateProjectionMatrix();
    renderer.setSize(nW, nH, false);
  };
  window.addEventListener('resize', onResize, { passive: true });

  // ── Pause quand hors viewport ─────────────────────────────────────────────
  const io = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      if (!rafId) tick();
    } else {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }, { threshold: 0 });
  io.observe(hero);
}

// ─── MOTION.JS — SPRING ANIMATIONS ──────────────────────────────────────────
/**
 * Utilise la bibliothèque Motion (vanilla JS) pour remplacer les transitions
 * CSS basiques par de la physique spring.
 * Référence skill : motion-framer — spring stiffness 100, damping 20
 */
function initMotionAnimations() {
  if (typeof Motion === 'undefined') return;

  const { animate, inView, stagger } = Motion;

  // NOTE : main.js gère déjà service-card, feature-card, stat-item,
  // testimonial-card via IntersectionObserver + classes CSS.
  // Motion.js se concentre sur les éléments non couverts + micro-interactions.

  // ── 1. Spring entrance — gallery items (nouveau, non géré par main.js) ────
  const galleryItems = document.querySelectorAll('.gallery-item');
  if (galleryItems.length) {
    galleryItems.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'scale(0.94) translateY(30px)';
    });

    inView('.gallery-grid', () => {
      animate(
        Array.from(galleryItems),
        { opacity: 1, scale: 1, y: 0 },
        {
          delay: stagger(0.12),
          duration: 0.7,
          easing: [0.34, 1.56, 0.64, 1], // spring overshoot élastique
        }
      );
    }, { margin: '-60px' });
  }

  // ── 2. Gallery header reveal avec spring ─────────────────────────────────
  const galleryHeader = document.querySelector('.gallery-header');
  if (galleryHeader) {
    galleryHeader.style.opacity = '0';
    galleryHeader.style.transform = 'translateY(24px)';
    inView(galleryHeader, () => {
      animate(galleryHeader, { opacity: 1, y: 0 }, {
        duration: 0.75,
        easing: [0.16, 1, 0.3, 1],
      });
    }, { margin: '-40px' });
  }

  // ── 3. Section tag badges — spring pop ────────────────────────────────────
  document.querySelectorAll('.section-tag, .label').forEach((el, i) => {
    inView(el, () => {
      animate(el, { opacity: [0, 1], scale: [0.85, 1] }, {
        duration: 0.5,
        delay: 0.05 * i,
        easing: [0.34, 1.56, 0.64, 1],
      });
    }, { margin: '-20px' });
  });

  // ── 4. Micro-interaction — boutons spring tap ─────────────────────────────
  // Complète le CSS :active — ajoute un rebond à la relâche
  document.querySelectorAll('.btn-primary, .btn-ghost').forEach(btn => {
    btn.addEventListener('pointerdown', () => {
      if (prefersReducedMotion) return;
      animate(btn, { scale: 0.96 }, { duration: 0.12, easing: 'ease-out' });
    });
    const release = () => {
      if (prefersReducedMotion) return;
      animate(btn, { scale: 1 }, {
        duration: 0.5,
        easing: [0.34, 1.56, 0.64, 1], // rebond spring
      });
    };
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointerleave', release);
  });

  // ── 5. Hero badge pulsation spring ───────────────────────────────────────
  const heroBadge = document.querySelector('.hero-badge');
  if (heroBadge) {
    // Intro spring après 0.8s
    setTimeout(() => {
      animate(heroBadge, { opacity: [0, 1], y: [-8, 0] }, {
        duration: 0.6,
        easing: [0.34, 1.56, 0.64, 1],
      });
    }, 800);
  }

  // ── 6. Specialty images — scale reveal spring ─────────────────────────────
  document.querySelectorAll('.specialty-img').forEach(img => {
    inView(img, () => {
      animate(img.querySelector('img'), { scale: [1.08, 1] }, {
        duration: 1.0,
        easing: [0.16, 1, 0.3, 1],
      });
    }, { margin: '-80px' });
  });
}

// ─── SPLINE — STUB PRÊT À L'EMPLOI ──────────────────────────────────────────
/**
 * Pour activer une scène Spline :
 * 1. Créez votre scène sur spline.design
 * 2. Exportez → "Share" → copiez l'URL de la scène
 * 3. Remplacez VOTRE_URL_SPLINE ci-dessous
 * 4. Décommentez initSplineScene()
 *
 * L'élément <spline-viewer> est un Web Component natif :
 * <spline-viewer url="https://prod.spline.design/xxx/scene.splinecode"></spline-viewer>
 */
function initSplineScene() {
  const placeholder = document.getElementById('spline-container');
  if (!placeholder) return;
  if (typeof customElements.get('spline-viewer') === 'undefined') {
    console.warn('[Spline] Le web component n\'est pas chargé. Ajoutez le script CDN.');
    return;
  }

  const viewer = document.createElement('spline-viewer');
  viewer.setAttribute('url', 'VOTRE_URL_SPLINE_ICI');
  viewer.setAttribute('loading-anim-type', 'none');
  viewer.style.cssText = 'width:100%;height:100%;display:block;';
  placeholder.appendChild(viewer);
}

// ─── INIT ────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Three.js — particules hero
  initHeroParticles();

  // Motion.js — spring animations (se déclenche après que Three.js soit prêt)
  if (typeof Motion !== 'undefined') {
    initMotionAnimations();
  } else {
    // Motion non chargé — les animations CSS existantes prennent le relais
    console.info('[Effects] Motion.js non disponible, fallback CSS animations.');
  }

  // Spline — décommenter quand une scène est disponible
  // initSplineScene();
});
