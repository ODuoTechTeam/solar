(function () {
  'use strict';

  const header = document.getElementById('header');
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const whatsappFloat = document.getElementById('whatsappFloat');
  const mobileLinks = mobileMenu ? mobileMenu.querySelectorAll('a') : [];

  /* ==========================================================================
     HEADER - shadow on scroll + WhatsApp floating button visibility
     ========================================================================== */
  let ticking = false;

  function handleScroll() {
    const y = window.scrollY;

    if (header) {
      if (y > 20) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    }

    if (whatsappFloat) {
      if (y > 200) whatsappFloat.classList.add('visible');
      else whatsappFloat.classList.remove('visible');
    }

    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(handleScroll);
      ticking = true;
    }
  }, { passive: true });

  handleScroll();

  /* ==========================================================================
     MOBILE MENU TOGGLE
     ========================================================================== */
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      const isActive = menuToggle.classList.toggle('active');
      mobileMenu.classList.toggle('active');
      menuToggle.setAttribute('aria-expanded', isActive ? 'true' : 'false');
      mobileMenu.setAttribute('aria-hidden', isActive ? 'false' : 'true');
      document.body.style.overflow = isActive ? 'hidden' : '';
    });

    mobileLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        menuToggle.classList.remove('active');
        mobileMenu.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
        menuToggle.classList.remove('active');
        mobileMenu.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }
    });
  }

  /* ==========================================================================
     SMOOTH SCROLL for anchor links (fallback for browsers without CSS smooth)
     ========================================================================== */
  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  anchorLinks.forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#' || href.length < 2) return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const headerHeight = header ? header.offsetHeight : 80;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 10;

      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* ==========================================================================
     INTERSECTION OBSERVER - reveal animations
     ========================================================================== */
  const revealItems = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -60px 0px'
    });

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add('visible');
    });
  }

  /* ==========================================================================
     YEAR in footer (dynamic)
     ========================================================================== */
  const yearEl = document.querySelector('[data-current-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ==========================================================================
     GALLERY TOGGLE (Ver mais / Ver menos)
     ========================================================================== */
  const galleryToggle = document.getElementById('galleryToggle');
  const galleryGrid = document.getElementById('galleryGrid');
  const galleryToggleText = galleryToggle ? galleryToggle.querySelector('.gallery-toggle-text') : null;

  if (galleryToggle && galleryGrid) {
    galleryToggle.addEventListener('click', function () {
      const isExpanded = galleryGrid.classList.toggle('expanded');
      galleryToggle.classList.toggle('expanded', isExpanded);
      galleryToggle.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
      if (galleryToggleText) {
        galleryToggleText.textContent = isExpanded ? 'Ver menos imagens' : 'Ver mais imagens';
      }

      if (!isExpanded) {
        const gallerySection = document.getElementById('galeria');
        if (gallerySection) {
          requestAnimationFrame(function () {
            const headerOffset = (header ? header.offsetHeight : 80) + 20;
            const top = gallerySection.getBoundingClientRect().top + window.scrollY - headerOffset;
            window.scrollTo({ top: top, behavior: 'smooth' });
          });
        }
      }
    });
  }

  /* ==========================================================================
     LIGHTBOX (gallery image viewer)
     ========================================================================== */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));

  let currentIndex = 0;
  let lastFocused = null;

  function renderImage(index) {
    const item = galleryItems[index];
    if (!item) return;
    const img = item.querySelector('img');
    if (!img) return;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || '';
    if (lightboxCaption) lightboxCaption.textContent = img.alt || '';
  }

  function openLightbox(index) {
    if (!lightbox) return;
    currentIndex = index;
    lastFocused = document.activeElement;
    renderImage(currentIndex);
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  function showNext() {
    if (galleryItems.length === 0) return;
    currentIndex = (currentIndex + 1) % galleryItems.length;
    renderImage(currentIndex);
  }

  function showPrev() {
    if (galleryItems.length === 0) return;
    currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
    renderImage(currentIndex);
  }

  galleryItems.forEach(function (item, index) {
    item.addEventListener('click', function (e) {
      e.preventDefault();
      openLightbox(index);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', showPrev);
  if (lightboxNext) lightboxNext.addEventListener('click', showNext);

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (!lightbox || !lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowRight') showNext();
    else if (e.key === 'ArrowLeft') showPrev();
  });

  /* Touch swipe navigation for mobile */
  if (lightbox) {
    let touchStartX = 0;
    lightbox.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    lightbox.addEventListener('touchend', function (e) {
      const touchEndX = e.changedTouches[0].screenX;
      const diff = touchEndX - touchStartX;
      if (Math.abs(diff) > 50) {
        if (diff < 0) showNext();
        else showPrev();
      }
    }, { passive: true });
  }
})();
