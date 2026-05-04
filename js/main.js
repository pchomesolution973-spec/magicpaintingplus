/* ============================================================
   MAGIC PAINTING PLUS — main.js v2
   Navbar · Split text · Scroll reveal · Compteurs · Parallax
   FAQ · Stepper · Calendrier · Tabs · Auth · Animations
   ============================================================ */

/* Respect du paramètre d'accessibilité */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {

  /* ----------------------------------------------------------
     1. NAVBAR — scroll effect + hamburger
  ---------------------------------------------------------- */
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu= document.getElementById('mobileMenu');

  if (navbar) {
    const handleScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 30);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
  }

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    mobileMenu.querySelectorAll('a, button').forEach(el => {
      el.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ----------------------------------------------------------
     2. ACTIVE NAV LINK
  ---------------------------------------------------------- */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage) link.classList.add('active');
    else link.classList.remove('active');
  });

  /* ----------------------------------------------------------
     3. SCROLL REVEAL — IntersectionObserver
  ---------------------------------------------------------- */
  const revealEls = document.querySelectorAll(
    '.reveal, .reveal-left, .reveal-right, .service-card, .feature-card, .testimonial-card, .stat-item, .process-step, .faq-item:not(.faq-item-managed)'
  );

  if (revealEls.length) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -48px 0px' });

    revealEls.forEach(el => {
      if (!el.classList.contains('visible')) revealObserver.observe(el);
    });
  }

  /* ----------------------------------------------------------
     4. IMAGE REVEAL MASQUE (specialty-img)
  ---------------------------------------------------------- */
  const imgRevealEls = document.querySelectorAll('.specialty-img');
  if (imgRevealEls.length) {
    const imgObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('revealed'), 100);
          imgObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    imgRevealEls.forEach(el => imgObserver.observe(el));
  }

  /* ----------------------------------------------------------
     5. COMPTEURS ANIMÉS (section stats)
  ---------------------------------------------------------- */
  const counterEls = document.querySelectorAll('[data-count]');

  if (counterEls.length && !prefersReducedMotion) {
    const countObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counterEls.forEach(el => countObserver.observe(el));
  } else {
    // Affichage direct sans animation
    counterEls.forEach(el => {
      el.textContent = el.dataset.count;
    });
  }

  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    const duration = 1800;
    const start = performance.now();

    const easeOut = t => 1 - Math.pow(1 - t, 3);

    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const current = Math.round(easeOut(progress) * target);
      el.textContent = current.toLocaleString('fr-FR');
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  }

  /* ----------------------------------------------------------
     6. PARALLAX LÉGER — fond hero
  ---------------------------------------------------------- */
  const heroBgImg = document.querySelector('.hero-bg-img');
  if (heroBgImg && !prefersReducedMotion) {
    const onScrollParallax = () => {
      const scrollY = window.scrollY;
      if (scrollY < window.innerHeight * 1.2) {
        heroBgImg.style.transform = `scale(1.05) translateY(${scrollY * 0.12}px)`;
      }
    };
    window.addEventListener('scroll', onScrollParallax, { passive: true });
    heroBgImg.classList.add('loaded');
  }

  /* ----------------------------------------------------------
     7. VEHICLE TABS (page services)
  ---------------------------------------------------------- */
  const tabs    = document.querySelectorAll('.tab-btn');
  const contents = document.querySelectorAll('.tab-content');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const target = tab.dataset.tab;
      contents.forEach(c => {
        c.style.display = c.dataset.content === target ? '' : 'none';
      });

      // Re-trigger reveal pour le contenu affiché
      setTimeout(() => {
        const newCards = document.querySelectorAll(`[data-content="${target}"] .service-card`);
        newCards.forEach((card, i) => {
          card.style.transitionDelay = `${i * 80}ms`;
          setTimeout(() => card.classList.add('visible'), 10 + i * 60);
        });
      }, 20);
    });
  });

  // Déclencher l'onglet actif au chargement
  const activeTab = document.querySelector('.tab-btn.active');
  if (activeTab) {
    const target = activeTab.dataset.tab;
    if (target) {
      contents.forEach(c => {
        c.style.display = c.dataset.content === target ? '' : 'none';
      });
    }
  }

  /* ----------------------------------------------------------
     8. STAGGER SERVICE CARDS
  ---------------------------------------------------------- */
  document.querySelectorAll('.services-grid, .features-grid, .testimonials-grid').forEach(grid => {
    const items = grid.querySelectorAll('.service-card, .feature-card, .testimonial-card');
    items.forEach((item, i) => {
      item.style.transitionDelay = `${i * 80}ms`;
    });
  });

  /* ----------------------------------------------------------
     9. FAQ ACCORDION
  ---------------------------------------------------------- */
  document.querySelectorAll('.faq-question').forEach(question => {
    question.addEventListener('click', () => {
      const item = question.closest('.faq-item');
      const isOpen = item.classList.contains('open');

      // Fermer tous les autres
      document.querySelectorAll('.faq-item.open').forEach(el => {
        if (el !== item) el.classList.remove('open');
      });

      item.classList.toggle('open', !isOpen);
    });
  });

  /* ----------------------------------------------------------
     10. RENDEZ-VOUS STEPPER
  ---------------------------------------------------------- */
  const stepPages    = document.querySelectorAll('.step-page');
  const stepCircles  = document.querySelectorAll('.step-wrapper .step');
  const btnNexts     = document.querySelectorAll('[data-next]');
  const btnPrevs     = document.querySelectorAll('[data-prev]');
  let currentStep = 0;

  function goToStep(n) {
    stepPages.forEach((page, i) => {
      page.style.display = i === n ? 'block' : 'none';
    });
    stepCircles.forEach((step, i) => {
      step.classList.toggle('active', i === n);
      step.classList.toggle('done',   i < n);
    });
    currentStep = n;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    updateRecap();
  }

  if (stepPages.length) goToStep(0);

  btnNexts.forEach(btn => {
    btn.addEventListener('click', () => {
      if (currentStep < stepPages.length - 1) goToStep(currentStep + 1);
    });
  });
  btnPrevs.forEach(btn => {
    btn.addEventListener('click', () => {
      if (currentStep > 0) goToStep(currentStep - 1);
    });
  });

  /* Sélection service RDV */
  document.querySelectorAll('.rdv-service-item').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.rdv-service-item').forEach(i => i.classList.remove('selected'));
      item.classList.add('selected');
      updateRecap();
    });
  });

  /* Mise à jour du récapitulatif */
  function updateRecap() {
    const selectedService = document.querySelector('.rdv-service-item.selected');
    const selectedDay     = document.querySelector('.cal-day.selected:not(.cal-header)');
    const selectedTime    = document.querySelector('.time-slot.selected');

    const recapService = document.getElementById('recap-service');
    const recapDate    = document.getElementById('recap-date');
    const recapTime    = document.getElementById('recap-time');

    if (recapService && selectedService) {
      const name = selectedService.querySelector('.rdv-service-name');
      recapService.textContent = name ? name.textContent : '—';
    }
    if (recapDate && selectedDay) {
      const calTitle = document.querySelector('.cal-month-title');
      recapDate.textContent = calTitle ? `${selectedDay.textContent} ${calTitle.textContent}` : selectedDay.textContent;
    }
    if (recapTime && selectedTime) {
      recapTime.textContent = selectedTime.textContent;
    }
  }

  /* ----------------------------------------------------------
     11. CALENDRIER
  ---------------------------------------------------------- */
  const calGrid = document.querySelector('.calendar-grid');
  if (calGrid) {
    const today = new Date();
    let viewYear  = today.getFullYear();
    let viewMonth = today.getMonth();

    function buildCalendar(year, month) {
      const monthNames = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
      const dayNames   = ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];

      const calTitle = document.querySelector('.cal-month-title');
      if (calTitle) calTitle.textContent = `${monthNames[month]} ${year}`;

      calGrid.innerHTML = '';

      // En-têtes jours
      dayNames.forEach(d => {
        const h = document.createElement('div');
        h.className = 'cal-day cal-header';
        h.textContent = d;
        calGrid.appendChild(h);
      });

      // Cellules vides avant le 1er
      const firstDay = new Date(year, month, 1).getDay();
      const startOffset = firstDay === 0 ? 6 : firstDay - 1;
      for (let i = 0; i < startOffset; i++) {
        const empty = document.createElement('div');
        empty.className = 'cal-day empty';
        calGrid.appendChild(empty);
      }

      // Jours du mois
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());

      for (let d = 1; d <= daysInMonth; d++) {
        const cell = document.createElement('div');
        cell.className = 'cal-day';
        cell.textContent = d;

        const cellDate = new Date(year, month, d);
        const isPast    = cellDate < todayMidnight;
        const isWeekend = cellDate.getDay() === 0 || cellDate.getDay() === 6;

        if (isPast || isWeekend) {
          cell.classList.add('past');
        } else {
          cell.addEventListener('click', () => {
            calGrid.querySelectorAll('.cal-day:not(.cal-header)').forEach(c => c.classList.remove('selected'));
            cell.classList.add('selected');
            updateRecap();
          });
        }
        calGrid.appendChild(cell);
      }
    }

    buildCalendar(viewYear, viewMonth);

    // Navigation mois
    const prevBtn = document.querySelector('.cal-nav-btn[data-dir="prev"]');
    const nextBtn = document.querySelector('.cal-nav-btn[data-dir="next"]');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        viewMonth--;
        if (viewMonth < 0) { viewMonth = 11; viewYear--; }
        buildCalendar(viewYear, viewMonth);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        viewMonth++;
        if (viewMonth > 11) { viewMonth = 0; viewYear++; }
        buildCalendar(viewYear, viewMonth);
      });
    }
  }

  /* Sélection créneau */
  document.querySelectorAll('.time-slot').forEach(slot => {
    slot.addEventListener('click', () => {
      document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
      slot.classList.add('selected');
      updateRecap();
    });
  });

  /* ----------------------------------------------------------
     12. AUTH — Toggle login / inscription
  ---------------------------------------------------------- */
  const authTabs  = document.querySelectorAll('.auth-tab');
  const authForms = document.querySelectorAll('[data-auth-form]');

  authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.authTab;
      authTabs.forEach(t => t.classList.toggle('active', t.dataset.authTab === target));
      authForms.forEach(f => {
        f.style.display = f.dataset.authForm === target ? 'flex' : 'none';
      });
    });
  });

  // Liens switch ancien style
  document.querySelectorAll('[data-auth-switch]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.dataset.authSwitch;
      authTabs.forEach(t => t.classList.toggle('active', t.dataset.authTab === target));
      authForms.forEach(f => {
        f.style.display = f.dataset.authForm === target ? 'flex' : 'none';
      });
    });
  });

  /* ----------------------------------------------------------
     13. DÉMO LOGIN (mon-espace)
  ---------------------------------------------------------- */
  const loginForm    = document.querySelector('[data-auth-form="login"] form, #loginForm');
  const authSection  = document.querySelector('.auth-section');
  const dashboard    = document.querySelector('.dashboard');

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (authSection) authSection.style.display = 'none';
      if (dashboard) {
        dashboard.classList.add('visible');
        dashboard.scrollIntoView({ behavior: 'smooth' });
        // Re-trigger reveal pour les éléments du dashboard
        setTimeout(() => {
          dashboard.querySelectorAll('.reveal, .dashboard-stat').forEach(el => {
            el.classList.add('visible');
          });
        }, 100);
      }
    });
  }

  // Bouton déconnexion
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      if (dashboard)   { dashboard.classList.remove('visible'); dashboard.style.display = ''; }
      if (authSection) { authSection.style.display = ''; }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ----------------------------------------------------------
     14. IMAGE HERO — lazy load progressif
  ---------------------------------------------------------- */
  const heroBg = document.querySelector('.hero-bg-img');
  if (heroBg && !prefersReducedMotion) {
    // Légère animation au chargement de la page
    setTimeout(() => heroBg.classList.add('loaded'), 200);
  }

  /* ----------------------------------------------------------
     15. SMOOTH HOVER BOUTONS (effet ripple optionnel)
  ---------------------------------------------------------- */
  // Classe helper pour identifier les éléments focusables
  document.querySelectorAll('.btn-primary, .btn-ghost').forEach(btn => {
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        btn.click();
      }
    });
  });

});
