/* ==========================================================================
   ELITE TRANS — إيليت ترانس
   Shared Bilingual (AR / EN) Progressive Enhancement Script
   - Thin gold scroll progress indicator
   - Sticky header + mobile navigation drawer
   - One-tap copy buttons with inline feedback + toast
   - Service composer synced with ?service= query parameter
   - Smooth scroll-reveal animations
   ========================================================================== */

(() => {
  'use strict';

  const WHATSAPP_NUM = '201033804624';
  const EMAIL_ADDR = 'elitetranstourism@gmail.com';
  const IS_EN = (document.documentElement.lang || '').toLowerCase().startsWith('en');

  // 1. Scroll Progress Bar & Sticky Header State
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgressBar');
  let ticking = false;

  const updateScrollUI = () => {
    const y = window.scrollY || 0;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  };

  updateScrollUI();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateScrollUI, { passive: true });

  // 2. Mobile Navigation Drawer
  const drawer = document.getElementById('mobileDrawer');
  const openBtn = document.getElementById('navOpenBtn');
  const closeBtn = document.getElementById('navCloseBtn');
  const backdrop = document.getElementById('drawerBackdrop');

  const setDrawer = (open) => {
    if (!drawer) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    if (openBtn) openBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (openBtn) openBtn.addEventListener('click', () => setDrawer(true));
  if (closeBtn) closeBtn.addEventListener('click', () => setDrawer(false));
  if (backdrop) backdrop.addEventListener('click', () => setDrawer(false));
  if (drawer) {
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawer(false));
    });
  }

  // 3. Toast Notification
  const toast = document.getElementById('toast');
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2300);
  };

  // 4. One-Tap Copy Buttons (Contact cards + Footer)
  const copyText = async (value) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(value);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const labelSpan = btn.querySelector('[data-copy-text]');
    const originalText = labelSpan ? labelSpan.textContent : '';

    btn.addEventListener('click', async () => {
      const val = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-copy-label') || val;
      if (!val) return;
      try {
        await copyText(val);
        btn.classList.add('is-copied');
        if (labelSpan) labelSpan.textContent = IS_EN ? 'Copied' : 'تم النسخ';
        showToast(IS_EN ? `Copied: ${label}` : `تم نسخ ${label}`);
        setTimeout(() => {
          btn.classList.remove('is-copied');
          if (labelSpan) labelSpan.textContent = originalText;
        }, 1600);
      } catch {
        showToast(IS_EN ? 'Unable to copy' : 'تعذّر النسخ');
      }
    });
  });

  // 5. Scroll Reveal Animations
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -28px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 6. Bilingual Direct Service Composer (Contact Page)
  const chips = document.querySelectorAll('.chip[data-service]');
  const nameInput = document.getElementById('inqName');
  const noteInput = document.getElementById('inqNote');
  const waBtn = document.getElementById('composerWaBtn');
  const mailBtn = document.getElementById('composerMailBtn');

  if (chips.length && (waBtn || mailBtn)) {
    const SERVICE_MAP = {
      tourism: IS_EN ? 'Tourism Transportation' : 'نقل سياحي',
      internal: IS_EN ? 'Internal Transportation' : 'نقل داخلي',
      schools: IS_EN ? 'School Transportation' : 'نقل مدارس',
      employees: IS_EN ? 'Employee Transportation' : 'نقل موظفين'
    };

    let selectedKey = 'tourism';

    const buildMessage = () => {
      const serviceLabel = SERVICE_MAP[selectedKey] || SERVICE_MAP.tourism;
      const name = nameInput ? nameInput.value.trim() : '';
      const note = noteInput ? noteInput.value.trim() : '';

      if (IS_EN) {
        const lines = [
          'Hello ELITE TRANS,',
          `I would like to inquire about: ${serviceLabel}.`
        ];
        if (name) lines.push(`Name: ${name}`);
        if (note) lines.push(`Details: ${note}`);
        return lines.join('\n');
      }

      const lines = [
        'السلام عليكم ورحمة الله وبركاته،',
        `أرغب في الاستفسار عن خدمة: ${serviceLabel} لدى إيليت ترانس (ELITE TRANS).`
      ];
      if (name) lines.push(`الاسم: ${name}`);
      if (note) lines.push(`التفاصيل: ${note}`);
      return lines.join('\n');
    };

    const syncLinks = () => {
      const serviceLabel = SERVICE_MAP[selectedKey] || SERVICE_MAP.tourism;
      const message = buildMessage();
      const encoded = encodeURIComponent(message);
      if (waBtn) waBtn.href = `https://wa.me/${WHATSAPP_NUM}?text=${encoded}`;
      if (mailBtn) {
        const subject = IS_EN
          ? `Inquiry — ${serviceLabel} | ELITE TRANS`
          : `طلب خدمة — ${serviceLabel} | إيليت ترانس`;
        mailBtn.href = `mailto:${EMAIL_ADDR}?subject=${encodeURIComponent(subject)}&body=${encoded}`;
      }
    };

    const selectService = (key) => {
      if (!SERVICE_MAP[key]) return;
      selectedKey = key;
      chips.forEach((c) => {
        const active = c.getAttribute('data-service') === key;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      syncLinks();
    };

    // Pre-select from ?service= query param (e.g., contact.html?service=schools)
    const params = new URLSearchParams(window.location.search);
    const paramService = (params.get('service') || '').toLowerCase();
    if (SERVICE_MAP[paramService]) {
      selectService(paramService);
    } else {
      syncLinks();
    }

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const key = chip.getAttribute('data-service');
        if (key) selectService(key);
      });
    });

    if (nameInput) nameInput.addEventListener('input', syncLinks);
    if (noteInput) noteInput.addEventListener('input', syncLinks);
  }

  // 7. Escape closes mobile drawer
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setDrawer(false);
  });
})();
