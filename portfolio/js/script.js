// ============================================
// MAHAMUDUL HASAN PORTFOLIO - Main JavaScript
// Organized: js/script.js
// ============================================

// Preserve scroll position across page reloads.
const RELOAD_SCROLL_KEY = 'portfolio-scroll-y';

// Disable browser's own scroll restoration so it doesn't fight us.
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

function _saveScrollPos() {
  try {
    const scrollY = window.scrollY || window.pageYOffset || 0;
    sessionStorage.setItem(RELOAD_SCROLL_KEY, String(scrollY));
    window._reloadScrollTarget = scrollY;
  } catch (e) {
    window._reloadScrollTarget = 0;
  }
}

function _restoreScrollPos() {
  try {
    const stored = Number(sessionStorage.getItem(RELOAD_SCROLL_KEY) || '0');
    window._reloadScrollTarget = Number.isFinite(stored) ? stored : 0;
    if (window._reloadScrollTarget > 0) {
      requestAnimationFrame(function() {
        requestAnimationFrame(function() {
          window.scrollTo(0, window._reloadScrollTarget);
        });
      });
    }
  } catch (e) {
    window._reloadScrollTarget = 0;
  }
}

window.addEventListener('beforeunload', _saveScrollPos, { passive: true });
window.addEventListener('pageshow', _restoreScrollPos);

function applyPortfolioTheme(isLight) {
  if (isLight) {
    document.documentElement.classList.add('light');
    if (document.body) document.body.classList.add('light');
    localStorage.setItem('theme', 'light');
  } else {
    document.documentElement.classList.remove('light');
    if (document.body) document.body.classList.remove('light');
    localStorage.setItem('theme', 'dark');
  }
}

function getCurrentThemeIsLight() {
  return document.documentElement.classList.contains('light') || document.body.classList.contains('light');
}

applyPortfolioTheme(getCurrentThemeIsLight());

// Dark/Light mode toggle — Pull Chain Lamp (3D drag)
const lampToggle = document.getElementById('lampToggle');
if (lampToggle) {
  var _chainWrap = document.getElementById('lampChainWrap');
  var _PULL_THRESHOLD = 9;
  var _MAX_DRAG = 22;
  var _dragging = false;

  applyPortfolioTheme(getCurrentThemeIsLight());

  function _triggerPull() {
    if (_chainWrap) {
      _chainWrap.style.transition = '';
      _chainWrap.style.transform = '';
    }
    lampToggle.classList.remove('pulling');
    void lampToggle.offsetWidth;
    lampToggle.classList.add('pulling');
    setTimeout(function () { lampToggle.classList.remove('pulling'); }, 640);
    applyPortfolioTheme(!getCurrentThemeIsLight());
  }

  /* — Mouse drag — */
  lampToggle.addEventListener('mousedown', function (e) {
    e.preventDefault();
    _dragging = false;
    var startY = e.clientY;

    function onMove(ev) {
      var dy = Math.max(0, Math.min(ev.clientY - startY, _MAX_DRAG));
      if (dy > 3) _dragging = true;
      if (_chainWrap) {
        _chainWrap.style.transition = 'none';
        _chainWrap.style.transform = 'translateY(' + dy + 'px) scaleY(' + (1 - dy * 0.006) + ')';
      }
    }

    function onUp(ev) {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      var dy = ev.clientY - startY;
      if (dy >= _PULL_THRESHOLD) {
        // _triggerPull will reset chain; let it own the animation
        if (_chainWrap) {
          _chainWrap.style.transition = 'none';
          _chainWrap.style.transform = '';
        }
        _triggerPull();
      } else {
        // Spring snap-back: smooth settle to rest position
        if (_chainWrap) {
          _chainWrap.style.transition = 'transform 0.46s cubic-bezier(0.34, 1.38, 0.64, 1)';
          _chainWrap.style.transform  = 'translateY(0) scaleY(1)';
        }
      }
      setTimeout(function () { _dragging = false; }, 20);
    }

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  });

  /* Click fallback (no drag happened) */
  lampToggle.addEventListener('click', function () {
    if (!_dragging) _triggerPull();
  });

  /* — Touch drag — */
  var _touchStartY = 0;
  lampToggle.addEventListener('touchstart', function (e) {
    _touchStartY = e.touches[0].clientY;
    _dragging = false;
  }, { passive: true });

  lampToggle.addEventListener('touchmove', function (e) {
    var dy = Math.max(0, Math.min(e.touches[0].clientY - _touchStartY, _MAX_DRAG));
    if (dy > 3) _dragging = true;
    if (_chainWrap) {
      _chainWrap.style.transition = 'none';
      _chainWrap.style.transform = 'translateY(' + dy + 'px) scaleY(' + (1 - dy * 0.006) + ')';
    }
  }, { passive: true });

  lampToggle.addEventListener('touchend', function (e) {
    var dy = e.changedTouches[0].clientY - _touchStartY;
    if (_chainWrap) {
      _chainWrap.style.transition = '';
      _chainWrap.style.transform = '';
    }
    if (dy >= _PULL_THRESHOLD) _triggerPull();
    setTimeout(function () { _dragging = false; }, 20);
  });

  /* Keyboard */
  lampToggle.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      _triggerPull();
    }
  });
}

const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
  function updateThemeToggleLabel() {
    themeToggle.textContent = getCurrentThemeIsLight() ? '☀' : '☾';
    themeToggle.setAttribute('aria-pressed', String(getCurrentThemeIsLight()));
  }

  themeToggle.addEventListener('click', function() {
    applyPortfolioTheme(!getCurrentThemeIsLight());
    updateThemeToggleLabel();
  });

  updateThemeToggleLabel();
}
// Navbar active state on scroll
document.addEventListener('DOMContentLoaded', function() {
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-links a');
  const hashNavLinks = Array.from(navLinks).filter(function(link) {
    const href = link.getAttribute('href') || '';
    return href.charAt(0) === '#';
  });
  const nav = document.querySelector('.navbar');
  const primaryNav = document.getElementById('primaryNav');
  const navToggle = document.getElementById('navToggle');
  const navBackdrop = document.getElementById('navBackdrop');
  let visibleActiveId = '';

  function closeMobileMenu() {
    if (!nav || !navToggle) return;
    nav.classList.remove('nav-open');
    document.body.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
  }

  if (nav && navToggle) {
    navToggle.addEventListener('click', function(e) {
      e.stopPropagation();
      const isOpen = nav.classList.toggle('nav-open');
      document.body.classList.toggle('nav-open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    });

    if (navBackdrop) {
      navBackdrop.addEventListener('click', closeMobileMenu);
      navBackdrop.addEventListener('touchstart', closeMobileMenu, { passive: true });
    }

    navLinks.forEach(function(link) {
      link.addEventListener('click', function() {
        const href = link.getAttribute('href') || '';
        if (href.charAt(0) === '#') {
          hashNavLinks.forEach(function(item) { item.classList.remove('active'); });
          link.classList.add('active');
        }
        closeMobileMenu();
      });
    });

    window.addEventListener('resize', function() {
      if (window.innerWidth > 900) {
        closeMobileMenu();
      }
    });
  }

  let lastScrollY = window.scrollY || document.documentElement.scrollTop || 0;

  function onScroll() {
    const scrollPos = window.scrollY || document.documentElement.scrollTop || 0;
    const navOffset = (nav ? nav.offsetHeight : 0) + 16;
    let activeId = '';

    sections.forEach(function(section) {
      if (!section.id) return;
      if (section.offsetTop - navOffset <= scrollPos) {
        activeId = section.id;
      }
    });

    let activeLink = null;
    hashNavLinks.forEach(function(link) {
      const id = (link.getAttribute('href') || '').substring(1);
      const isActive = id === activeId;
      link.classList.toggle('active', isActive);
      if (isActive) activeLink = link;
    });

    if (activeId && activeId !== visibleActiveId) {
      visibleActiveId = activeId;
    }

    if (nav) {
      const menuOpen = nav.classList.contains('nav-open');
      if (menuOpen || scrollPos <= 60) {
        nav.classList.remove('nav-hidden');
      } else {
        const delta = scrollPos - lastScrollY;
        if (delta > 6 && scrollPos > 90) {
          nav.classList.add('nav-hidden');
        } else if (delta < -6) {
          nav.classList.remove('nav-hidden');
        }
      }
    }
    lastScrollY = scrollPos;
  }

  let navTicking = false;
  function requestNavUpdate() {
    if (navTicking) return;
    navTicking = true;
    window.requestAnimationFrame(function() {
      onScroll();
      navTicking = false;
    });
  }

  window.addEventListener('scroll', requestNavUpdate, { passive: true });
  onScroll();
});
// Profile image slider with fade animation
document.addEventListener('DOMContentLoaded', async function() {
  const defaultProfileImages = [
    'assets/images/profile/profile-01.jpg',
    'assets/images/profile/profile-02.jpg',
    'assets/images/profile/profile-03.jpg',
    'assets/images/profile/profile-04.jpg'
  ];

  function uniqueStrings(list) {
    const seen = new Set();
    return list.filter(function(item) {
      if (typeof item !== 'string') return false;
      const value = item.trim();
      if (!value || seen.has(value)) return false;
      seen.add(value);
      return true;
    });
  }

  function checkImageExists(src) {
    return new Promise(function(resolve) {
      const probe = new Image();
      probe.onload = function() { resolve(true); };
      probe.onerror = function() { resolve(false); };
      probe.src = src;
    });
  }

  async function detectPatternImages() {
    // limit probes to a few files to avoid many 404s and heavy network I/O
    const candidates = [];
    for (let i = 1; i <= 8; i += 1) {
      candidates.push('assets/images/profile/profile-' + String(i).padStart(2, '0') + '.jpg');
    }

    // Probe all candidates in parallel — much faster than sequential await
    const results = await Promise.all(candidates.map(function(c) {
      return checkImageExists(c).then(function(ok) { return ok ? c : null; });
    }));
    // Filter nulls while preserving order
    return results.filter(Boolean);
  }

  const configuredImages = Array.isArray(window.PORTFOLIO_PROFILE_IMAGES)
    ? uniqueStrings(window.PORTFOLIO_PROFILE_IMAGES)
    : [];
  const fallbackProfileImages = configuredImages.length > 0
    ? configuredImages
    : defaultProfileImages;

  const profileCircle = document.querySelector('#hero .profile-circle');
  let heroMediaRevealed = false;
  function revealHeroMedia() {
    if (heroMediaRevealed) return;
    heroMediaRevealed = true;
    if (profileCircle) {
      profileCircle.classList.remove('media-pending');
    }
    // Re-apply scroll after this layout shift (media-pending removal causes reflow)
    if (window._reloadScrollTarget > 0) {
      requestAnimationFrame(function() {
        window.scrollTo(0, window._reloadScrollTarget);
      });
    }
  }

  const profileSlider = document.getElementById('profileSlider');
  const quickSlideDurationMs = 3500;

  // Prevent reload flash of the hardcoded first image by setting a clock-synced image instantly.
  if (profileSlider && fallbackProfileImages.length > 0) {
    const quickIndex = Math.floor(Date.now() / quickSlideDurationMs) % fallbackProfileImages.length;
    profileSlider.src = fallbackProfileImages[quickIndex];
  }

  // Sync orbit icon phase immediately so reload does not show first-cycle behavior.
  const orbitIconsEarly = document.querySelectorAll('#hero .skills-icons .icon');
  if (orbitIconsEarly.length > 0) {
    const parseCssTimeToMsEarly = function(value) {
      if (!value || typeof value !== 'string') return 0;
      const first = value.split(',')[0].trim();
      if (first.endsWith('ms')) {
        const num = parseFloat(first.slice(0, -2));
        return Number.isFinite(num) ? num : 0;
      }
      if (first.endsWith('s')) {
        const num = parseFloat(first.slice(0, -1));
        return Number.isFinite(num) ? num * 1000 : 0;
      }
      return 0;
    };

    const syncOrbitIconsEarly = function() {
      const now = Date.now();
      orbitIconsEarly.forEach(function(icon) {
        const style = window.getComputedStyle(icon);
        const durationMs = parseCssTimeToMsEarly(style.animationDuration) || 13800;
        const offsetMs = now % durationMs;
        icon.style.animationDelay = '-' + (offsetMs / 1000).toFixed(3) + 's';
        icon.style.animationPlayState = 'running';
      });
    };

    syncOrbitIconsEarly();
    window.requestAnimationFrame(function() {
      syncOrbitIconsEarly();
      revealHeroMedia();
    });
  } else {
    window.requestAnimationFrame(function() {
      revealHeroMedia();
    });
  }

  const autoDetectedImages = configuredImages.length > 0
    ? []
    : await detectPatternImages();
  const profileImages = uniqueStrings(configuredImages.concat(autoDetectedImages));
  const finalProfileImages = profileImages.length > 0 ? profileImages : fallbackProfileImages;

  if (profileSlider && finalProfileImages.length > 0) {
    const slideDurationMs = 3500;
    const imageCount = finalProfileImages.length;
    const switchDelayMs = 430;
    const animationResetMs = 980;
    const pollIntervalMs = 180;
    const resumeSettlingMs = 950;

    let currentProfile = 0;
    let lastClockStep = Math.floor(Date.now() / slideDurationMs);
    let imageSwapTimer = null;
    let animationResetTimer = null;
    let sliderInterval = null;
    let suppressAnimationUntil = 0;

    function startSliderLoop() {
      if (sliderInterval) return;
      sliderInterval = window.setInterval(tickSlider, pollIntervalMs);
    }

    function stopSliderLoop() {
      if (!sliderInterval) return;
      clearInterval(sliderInterval);
      sliderInterval = null;
    }

    function clearSlideAnimation() {
      if (imageSwapTimer) {
        clearTimeout(imageSwapTimer);
        imageSwapTimer = null;
      }
      profileSlider.classList.remove('profile-slider-slide');
      if (animationResetTimer) {
        clearTimeout(animationResetTimer);
        animationResetTimer = null;
      }
    }

    function applyStep(step, withAnimation) {
      const nextIndex = ((step % imageCount) + imageCount) % imageCount;
      if (nextIndex === currentProfile) return;

      if (withAnimation) {
        clearSlideAnimation();
        // Force reflow so re-adding the class reliably restarts keyframes.
        void profileSlider.offsetWidth;
        profileSlider.classList.add('profile-slider-slide');

        imageSwapTimer = setTimeout(function() {
          currentProfile = nextIndex;
          profileSlider.src = finalProfileImages[currentProfile];
          imageSwapTimer = null;
        }, switchDelayMs);

        animationResetTimer = setTimeout(function() {
          clearSlideAnimation();
        }, animationResetMs);
      } else {
        clearSlideAnimation();
        currentProfile = nextIndex;
        profileSlider.src = finalProfileImages[currentProfile];
      }
    }

    function findImageIndexBySrc(images, currentSrc) {
      if (!currentSrc) return -1;
      const normalizedSrc = String(currentSrc).toLowerCase();
      for (let i = 0; i < images.length; i += 1) {
        const name = String(images[i] || '').toLowerCase();
        if (name && normalizedSrc.endsWith('/' + name)) {
          return i;
        }
      }
      return -1;
    }

    function tickSlider() {
      const now = Date.now();
      const stepNow = Math.floor(now / slideDurationMs);
      if (stepNow === lastClockStep) return;

      const stepDiff = stepNow - lastClockStep;
      const pageVisible = document.visibilityState === 'visible';
      const canAnimateNow = now >= suppressAnimationUntil;
      const shouldAnimate = pageVisible && document.hasFocus() && stepDiff === 1 && canAnimateNow;

      applyStep(stepNow, shouldAnimate);
      lastClockStep = stepNow;
    }

    const existingIndex = findImageIndexBySrc(finalProfileImages, profileSlider.getAttribute('src') || profileSlider.src);
    if (existingIndex >= 0) {
      currentProfile = existingIndex;
    } else {
      currentProfile = ((lastClockStep % imageCount) + imageCount) % imageCount;
      profileSlider.src = finalProfileImages[currentProfile];
    }

    startSliderLoop();

    // Ensure we resync immediately after tab visibility changes.
    document.addEventListener('visibilitychange', function() {
      if (document.hidden) {
        clearSlideAnimation();
        suppressAnimationUntil = Date.now() + resumeSettlingMs;
        return;
      }
      const stepNow = Math.floor(Date.now() / slideDurationMs);
      applyStep(stepNow, false);
      lastClockStep = stepNow;
      suppressAnimationUntil = Date.now() + resumeSettlingMs;
    });

    window.addEventListener('blur', function() {
      clearSlideAnimation();
      suppressAnimationUntil = Date.now() + resumeSettlingMs;
    });

    window.addEventListener('focus', function() {
      const stepNow = Math.floor(Date.now() / slideDurationMs);
      applyStep(stepNow, false);
      lastClockStep = stepNow;
      suppressAnimationUntil = Date.now() + resumeSettlingMs;
    });

    // Cleanup for page transitions to avoid orphaned timers.
    window.addEventListener('beforeunload', function() {
      stopSliderLoop();
      clearSlideAnimation();
    }, { once: true });
  }

  const orbitIcons = document.querySelectorAll('#hero .skills-icons .icon');
  if (orbitIcons.length > 0) {
    function parseCssTimeToMs(value) {
      if (!value || typeof value !== 'string') return 0;
      const first = value.split(',')[0].trim();
      if (first.endsWith('ms')) {
        const num = parseFloat(first.slice(0, -2));
        return Number.isFinite(num) ? num : 0;
      }
      if (first.endsWith('s')) {
        const num = parseFloat(first.slice(0, -1));
        return Number.isFinite(num) ? num * 1000 : 0;
      }
      return 0;
    }

    function syncOrbitIconsToClock() {
      const now = Date.now();
      orbitIcons.forEach(function(icon) {
        const style = window.getComputedStyle(icon);
        const durationMs = parseCssTimeToMs(style.animationDuration) || 13800;
        const offsetMs = now % durationMs;
        icon.style.animationDelay = '-' + (offsetMs / 1000).toFixed(3) + 's';
        icon.style.animationPlayState = 'running';
      });
    }

    syncOrbitIconsToClock();

    document.addEventListener('visibilitychange', function() {
      if (!document.hidden) {
        syncOrbitIconsToClock();
      }
    });

    window.addEventListener('focus', function() {
      syncOrbitIconsToClock();
    });

    window.addEventListener('pageshow', function() {
      syncOrbitIconsToClock();
    });
  }

  const fadeEls = document.querySelectorAll('.fade-in:not(.hero-content)');
  const revealEls = document.querySelectorAll('.reveal');

  // Stagger sibling .fade-in elements that share a parent
  (function staggerSiblings() {
    var parents = new Map();
    fadeEls.forEach(function(el) {
      var p = el.parentElement;
      if (!p) return;
      if (!parents.has(p)) parents.set(p, []);
      parents.get(p).push(el);
    });
    parents.forEach(function(children) {
      if (children.length < 2) return;
      // Mark the parent for CSS stagger
      children[0].parentElement.classList.add('sr-stagger');
    });
  })();

  function revealElement(el) {
    if (el.classList.contains('fade-in')) {
      el.style.animationPlayState = 'running';
      el.classList.add('sr-revealed');
      el.querySelectorAll('.fade-in').forEach(function(child) {
        child.style.animationPlayState = 'running';
      });
    }
    if (el.classList.contains('reveal')) {
      el.classList.add('revealed');
    }
  }

  function revealInViewport() {
    var viewHeight = window.innerHeight || document.documentElement.clientHeight || 900;
    fadeEls.forEach(function(el) {
      if (el.getBoundingClientRect().top <= viewHeight + 40) revealElement(el);
    });
    revealEls.forEach(function(el) {
      if (el.getBoundingClientRect().top <= viewHeight + 40) revealElement(el);
    });
  }

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(function(entries, observer) {
      entries.forEach(function(entry) {
        if (!entry.isIntersecting) return;
        revealElement(entry.target);
        observer.unobserve(entry.target);
      });
    }, {
      root: null,
      rootMargin: '0px 0px -24px 0px',
      threshold: 0.02
    });

    fadeEls.forEach(function(el) { revealObserver.observe(el); });
    revealEls.forEach(function(el) { revealObserver.observe(el); });
    revealInViewport();
    window.addEventListener('load', revealInViewport, { once: true });
    window.addEventListener('scroll', revealInViewport, { passive: true });
  } else {
    fadeEls.forEach(function(el) { revealElement(el); });
    revealEls.forEach(function(el) { revealElement(el); });
  }
});
// Smooth scroll with sticky-navbar offset for all in-page anchors.
const anchorLinks = document.querySelectorAll('a[href^="#"]');
anchorLinks.forEach(function(link) {
  link.addEventListener('click', function(e) {
    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();
    const nav = document.querySelector('.navbar');
    const navHeight = nav ? nav.offsetHeight : 0;
    const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight - 10;

    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: 'smooth'
    });
  });
});

// Contact form submission
const contactForm = document.getElementById('contactForm');
const contactSuccess = document.getElementById('contactSuccess');
if (contactForm && contactSuccess) {
  var contactStartedAt = Date.now();
  var contactStartedInput = document.getElementById('contactStartedAt');
  if (contactStartedInput) contactStartedInput.value = String(contactStartedAt);
  contactForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const name = (document.getElementById('contactName') && document.getElementById('contactName').value || '').trim();
    const email = (document.getElementById('contactEmail') && document.getElementById('contactEmail').value || '').trim();
    const phone = (document.getElementById('contactPhone') && document.getElementById('contactPhone').value || '').trim();
    const subject = (document.getElementById('contactSubject') && document.getElementById('contactSubject').value || '').trim();
    const message = (document.getElementById('contactMessage') && document.getElementById('contactMessage').value || '').trim();
    const hp = (document.getElementById('contactHp') && document.getElementById('contactHp').value || '').trim();
    const submitBtn = contactForm.querySelector('button[type="submit"]');

    // Honeypot check: if filled, silently treat as spam (don't send)
    if (hp) {
      contactSuccess.textContent = 'Message sent successfully.';
      contactSuccess.classList.add('visible');
      setTimeout(function() { contactSuccess.classList.remove('visible'); }, 2200);
      if (submitBtn) { submitBtn.disabled = false; }
      return;
    }

    if (!name || !email || !message) {
      contactSuccess.textContent = 'Please fill in all fields before sending.';
      contactSuccess.classList.add('visible');
      setTimeout(function() {
        contactSuccess.classList.remove('visible');
      }, 2200);
      return;
    }

    const oldBtnText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }

    const oldSuccessText = contactSuccess.textContent;

    try {
      const response = await fetch(contactForm.getAttribute('action') || '/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: name, email: email, phone: phone, subject: subject, message: message, hp: hp, startedAt: contactStartedAt })
      });

      if (!response.ok) {
        const data = await response.json().catch(function() { return {}; });
        throw new Error(data.error || 'Request failed');
      }

      contactSuccess.textContent = 'Message sent successfully.';
      contactSuccess.classList.add('visible');
      contactForm.reset();
      contactStartedAt = Date.now();
      if (contactStartedInput) contactStartedInput.value = String(contactStartedAt);
      setTimeout(function() {
        contactSuccess.classList.remove('visible');
        contactSuccess.textContent = oldSuccessText;
      }, 3200);
    } catch (err) {
      contactSuccess.textContent = 'Message could not be sent right now. Please try again.';
      contactSuccess.classList.add('visible');
      setTimeout(function() {
        contactSuccess.classList.remove('visible');
        contactSuccess.textContent = oldSuccessText;
      }, 3200);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = oldBtnText || 'Send Message';
      }
    }
  });
}

// Project card Read More expand/collapse
const projectReadMoreButtons = document.querySelectorAll('.project-read-more');
projectReadMoreButtons.forEach(function(button) {
  button.addEventListener('click', function() {
    const targetId = button.getAttribute('aria-controls');
    if (!targetId) return;

    const panel = document.getElementById(targetId);
    if (!panel) return;

    const isExpanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!isExpanded));
    panel.hidden = isExpanded;
  });
});

// Project action buttons (Live/Case Study/etc.) open same in-card details.
const projectOpenMoreButtons = document.querySelectorAll('.project-open-more');
projectOpenMoreButtons.forEach(function(button) {
  button.addEventListener('click', function() {
    const targetId = button.getAttribute('data-target');
    if (!targetId) return;

    const panel = document.getElementById(targetId);
    if (!panel) return;

    const readMoreButton = document.querySelector('.project-read-more[aria-controls="' + targetId + '"]');
    if (!panel.hidden) return;

    panel.hidden = false;
    if (readMoreButton) {
      readMoreButton.setAttribute('aria-expanded', 'true');
      readMoreButton.textContent = 'Read Less';
    }
  });
});

// Back to top button behavior
(function() {
  var btn = document.getElementById('backToTop');
  if (!btn) return;

  var showAt = 120;
  var ticking = false;

  function update() {
    var sc = window.scrollY || document.documentElement.scrollTop;
    btn.classList.toggle('visible', sc > showAt);
    ticking = false;
  }

  window.addEventListener('scroll', function() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }, { passive: true });

  btn.addEventListener('click', function() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    btn.blur();
  });

  btn.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      btn.click();
    }
  });

  update();
})();

// Skills: counter animations
(function () {
  var _wrapper = document.querySelector('.skills-wrapper');
  if (!_wrapper) return;

  function _countUp() {
    document.querySelectorAll('.skill-stat-num').forEach(function (el) {
      var target = parseInt(el.dataset.target, 10);
      var t0 = null;
      requestAnimationFrame(function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / 1400, 1);
        el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target);
        if (p < 1) requestAnimationFrame(step);
      });
    });
  }

  if ('IntersectionObserver' in window) {
    var _fired = false;
    new IntersectionObserver(function (entries, obs) {
      if (!entries[0].isIntersecting || _fired) return;
      _fired = true;
      setTimeout(_countUp, 200);
      obs.disconnect();
    }, { threshold: 0.1 }).observe(_wrapper);
  } else {
    _countUp();
  }
})();

/* ─────────────────────────────────────────
   SCROLL PROGRESS BAR
───────────────────────────────────────── */
(function () {
  function initProgressBar() {
    var bar = document.getElementById('scrollProgressBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'scrollProgressBar';
      bar.className = 'scroll-progress-bar';
      bar.setAttribute('aria-hidden', 'true');
      document.body.prepend(bar);
    }

    var ticking = false;
    function updateBar() {
      var scrollTop = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
      var scrollHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
      var clientHeight = window.innerHeight || document.documentElement.clientHeight || 0;
      var maxScroll = scrollHeight - clientHeight;
      var pct = maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0;
      bar.style.width = Math.min(100, Math.max(0, pct)) + '%';
    }

    function requestBarUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        updateBar();
        ticking = false;
      });
    }

    window.addEventListener('scroll', requestBarUpdate, { passive: true });
    window.addEventListener('resize', requestBarUpdate, { passive: true });
    window.addEventListener('load', updateBar);
    updateBar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProgressBar);
  } else {
    initProgressBar();
  }
})();

/* ─────────────────────────────────────────
   TYPEWRITER HERO TEXT
───────────────────────────────────────── */
(function () {
  var el = document.getElementById('typewriterText');
  if (!el) return;

  var phrases = Array.isArray(window.PORTFOLIO_TYPEWRITER_PHRASES) && window.PORTFOLIO_TYPEWRITER_PHRASES.length
    ? window.PORTFOLIO_TYPEWRITER_PHRASES
    : [
    'CSE Student & Developer',
    'Problem Solver',
    'Builder',
    'Open to Opportunities'
  ];

  var phraseIndex  = 0;
  var charIndex    = 0;
  var isDeleting   = false;
  var typeDelay    = 72;   // ms per character when typing
  var deleteDelay  = 38;   // ms per character when deleting
  var pauseAfter   = 1800; // ms to pause when phrase is complete
  var pauseBefore  = 420;  // ms before starting to delete

  function tick() {
    var current = phrases[phraseIndex];

    if (!isDeleting) {
      // Typing forward
      charIndex++;
      el.textContent = current.slice(0, charIndex);

      if (charIndex === current.length) {
        // Phrase complete — pause then start deleting
        isDeleting = true;
        setTimeout(tick, pauseAfter);
        return;
      }
      setTimeout(tick, typeDelay);
    } else {
      // Deleting
      charIndex--;
      el.textContent = current.slice(0, charIndex);

      if (charIndex === 0) {
        // Done deleting — move to next phrase
        isDeleting   = false;
        phraseIndex  = (phraseIndex + 1) % phrases.length;
        setTimeout(tick, pauseBefore);
        return;
      }
      setTimeout(tick, deleteDelay);
    }
  }

  // Start after a short initial delay
  setTimeout(tick, 800);
})();

/* ─────────────────────────────────────────
   LIVE DHAKA TIME
───────────────────────────────────────── */
(function () {
  var el = document.getElementById('dhakaTime');
  if (!el) return;

  function updateTime() {
    var now = new Date();
    // Bangladesh Standard Time = UTC+6
    var bstOffset = 6 * 60;
    var localOffset = now.getTimezoneOffset(); // minutes behind UTC
    var bstTime = new Date(now.getTime() + (bstOffset + localOffset) * 60000);

    var hours = bstTime.getHours();
    var mins  = bstTime.getMinutes();
    var ampm  = hours >= 12 ? 'PM' : 'AM';
    var h12   = hours % 12 || 12;
    var m2    = mins < 10 ? '0' + mins : String(mins);

    el.textContent = h12 + ':' + m2 + ' ' + ampm;
  }

  updateTime();
  setInterval(updateTime, 1000);
})();



// Project Category Filter Handler
(function() {
  const filterBtns = document.querySelectorAll('.proj-filter-btn');
  const projectCards = document.querySelectorAll('.projects-list .project-card');
  if (!filterBtns.length || !projectCards.length) return;

  filterBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      filterBtns.forEach(function(b) {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const filter = btn.dataset.filter || 'all';
      projectCards.forEach(function(card) {
        if (filter === 'all' || card.dataset.category === filter) {
          card.style.display = '';
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
})();

// Project Details Accordion Toggle
(function() {
  const toggleBtns = document.querySelectorAll('.project-read-more');
  toggleBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      const controlsId = btn.getAttribute('aria-controls');
      const target = controlsId ? document.getElementById(controlsId) : null;
      if (!target) return;

      const isExpanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!isExpanded));
      target.hidden = isExpanded;
    });
  });
})();


// V3 Project Category Tab Switcher
(function() {
  const tabBtns = document.querySelectorAll('.proj-tab-btn');
  const projectCards = document.querySelectorAll('.proj-card-v3');
  if (!tabBtns.length || !projectCards.length) return;

  tabBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      tabBtns.forEach(function(b) {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const filter = btn.dataset.filter || 'all';
      projectCards.forEach(function(card) {
        if (filter === 'all' || card.dataset.category === filter) {
          card.style.display = '';
          card.style.opacity = '1';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
})();

// Mobile App-Style Bottom Navigation Dock (<= 900px only)
(function() {
  if (!document.querySelector('.navbar') || document.querySelector('.mobile-bottom-dock')) return;

  var currentPath = (window.location.pathname || '/').replace(/\/+$/, '') || '/';
  var dockItems = [
    { href: '/', label: 'Home', path: 'M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1v-9.5z' },
    { href: '/projects', label: 'Projects', path: 'M3 7a2 2 0 012-2h5l2 2h7a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z' },
    { href: '/blogs', label: 'Blogs', path: 'M5 4h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1zm3 4h8M8 12h8M8 16h5' },
    { href: '/resume', label: 'CV', path: 'M7 3h7l5 5v13a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1zm7 0v5h5M9 13h6M9 17h4' },
    { href: '/contact', label: 'Contact', path: 'M4 6h16a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V7a1 1 0 011-1zm0 1l8 6 8-6' }
  ];

  var dock = document.createElement('nav');
  dock.className = 'mobile-bottom-dock';
  dock.setAttribute('aria-label', 'Mobile quick navigation');

  var svgNS = 'http://www.w3.org/2000/svg';
  dockItems.forEach(function(item) {
    var a = document.createElement('a');
    a.href = item.href;
    a.className = 'mobile-dock-link';
    if (currentPath === item.href) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }

    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '20');
    svg.setAttribute('height', '20');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');

    var p = document.createElementNS(svgNS, 'path');
    p.setAttribute('d', item.path);
    p.setAttribute('stroke', 'currentColor');
    p.setAttribute('stroke-width', '1.9');
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(p);

    var span = document.createElement('span');
    span.textContent = item.label;

    a.appendChild(svg);
    a.appendChild(span);
    dock.appendChild(a);
  });

  document.body.appendChild(dock);
})();
