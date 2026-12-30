/* SaudaOne Shared Interactive UI Script */
(function () {
  const SAUDAONE_CONFIG = window.SAUDAONE_CONFIG || {
    erpLoginUrl: 'https://demo.saudaone.in',
    contactEmailPlaceholder: 'info@saudaone.in',
    contactPhonePlaceholder: '8103085067',
  };

  const $ = (id) => document.getElementById(id);

  function initHeader() {
    const header = $('site-header');
    const progress = $('scroll-progress');
    const topBtn = $('back-to-top');
    if (!header) return;

    const forceSolid = header.dataset.solid === 'true';
    const update = () => {
      const y = window.scrollY;
      const scrolled = forceSolid || y > 24;
      header.classList.toggle('bg-ink-950/90', scrolled);
      header.classList.toggle('backdrop-blur-xl', scrolled);
      header.classList.toggle('border-white/10', scrolled);
      header.classList.toggle('border-transparent', !scrolled);
      if (progress) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
      }
      if (topBtn) {
        const show = y > 600;
        topBtn.classList.toggle('opacity-0', !show);
        topBtn.classList.toggle('pointer-events-none', !show);
        topBtn.classList.toggle('translate-y-3', !show);
      }
    };
    window.addEventListener('scroll', update, { passive: true });
    update();

    if (topBtn) {
      topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    // Desktop accessible dropdowns
    const dropdowns = [...document.querySelectorAll('.nav-dropdown')];
    const closeAll = (except) => {
      dropdowns.forEach((dd) => {
        if (dd === except) return;
        dd.dataset.open = 'false';
        const btn = dd.querySelector('button[aria-expanded]');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    };

    dropdowns.forEach((dd) => {
      const btn = dd.querySelector('button[aria-expanded]');
      let hoverTimer = null;
      const open = () => {
        clearTimeout(hoverTimer);
        closeAll(dd);
        dd.dataset.open = 'true';
        if (btn) btn.setAttribute('aria-expanded', 'true');
      };
      const close = () => {
        dd.dataset.open = 'false';
        if (btn) btn.setAttribute('aria-expanded', 'false');
      };

      if (btn) {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const isOpen = dd.dataset.open === 'true';
          if (isOpen) close();
          else open();
        });
      }
      dd.addEventListener('mouseenter', () => {
        if (window.matchMedia('(hover: hover)').matches) open();
      });
      dd.addEventListener('mouseleave', () => {
        if (window.matchMedia('(hover: hover)').matches) {
          hoverTimer = setTimeout(close, 160);
        }
      });
      dd.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          close();
          if (btn) btn.focus();
        }
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.nav-dropdown')) closeAll();
    });

    // Mobile menu
    const toggle = $('mobile-menu-toggle');
    const menu = $('mobile-menu');
    if (toggle && menu) {
      const setOpen = (open) => {
        menu.classList.toggle('hidden', !open);
        toggle.setAttribute('aria-expanded', String(open));
        const openIcon = $('icon-menu-open');
        const closeIcon = $('icon-menu-close');
        if (openIcon) openIcon.classList.toggle('hidden', open);
        if (closeIcon) closeIcon.classList.toggle('hidden', !open);
        header.classList.toggle('bg-ink-950', open);
      };
      toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
      menu.querySelectorAll('a.mobile-nav-link').forEach((l) => l.addEventListener('click', () => setOpen(false)));

      // Mobile accordions
      menu.querySelectorAll('[data-mobile-acc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = $(btn.dataset.mobileAcc);
          if (!target) return;
          const isOpen = target.classList.toggle('open');
          btn.setAttribute('aria-expanded', String(isOpen));
          const chev = btn.querySelector('.mobile-chev');
          if (chev) chev.classList.toggle('rotate-180', isOpen);
        });
      });
    }
  }

  function initFaq() {
    document.querySelectorAll('.faq-accordion').forEach((container) => {
      container.querySelectorAll('.faq-trigger').forEach((t) => {
        t.addEventListener('click', () => {
          const open = t.getAttribute('aria-expanded') === 'true';
          const item = t.closest('.faq-item');
          const body = document.getElementById(t.getAttribute('aria-controls'));
          t.setAttribute('aria-expanded', String(!open));
          if (body) body.classList.toggle('open', !open);
          const icon = t.querySelector('.faq-icon');
          if (icon) {
            icon.classList.toggle('rotate-45', !open);
            icon.classList.toggle('bg-forge-500', !open);
            icon.classList.toggle('text-white', !open);
            icon.classList.toggle('bg-slate-100', open);
            icon.classList.toggle('text-slate-600', open);
          }
          if (item) {
            item.classList.toggle('border-forge-400/60', !open);
            item.classList.toggle('bg-forge-50/40', !open);
            item.classList.toggle('border-slate-200', open);
            item.classList.toggle('bg-white', open);
          }
        });
      });
    });
  }

  function initDemoForm() {
    const form = $('demo-request-form');
    const box = $('demo-form-status');
    const emailBtn = $('demo-email-btn');
    const waBtn = $('demo-whatsapp-btn');
    if (!form || !emailBtn || !waBtn) return;

    const setErr = (name, msg) => {
      const input = form.querySelector(`[name="${name}"]`);
      const el = form.querySelector(`[data-error-for="${name}"]`);
      if (input) {
        input.classList.toggle('invalid', !!msg);
        input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      }
      if (el) {
        el.textContent = msg || '';
        el.classList.toggle('hidden', !msg);
      }
    };

    const clear = () => ['full_name', 'business_name', 'mobile_number', 'email_address', 'city', 'business_type'].forEach((n) => setErr(n, ''));
    const show = (type, msg) => {
      if (!box) return;
      box.classList.remove('hidden', 'bg-green-50', 'border-green-200', 'text-green-800', 'bg-red-50', 'border-red-200', 'text-red-800');
      box.classList.add(...(type === 'success' ? ['bg-green-50', 'border-green-200', 'text-green-800'] : ['bg-red-50', 'border-red-200', 'text-red-800']));
      box.textContent = msg;
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    const getValidatedData = () => {
      clear();
      if (box) box.classList.add('hidden');
      const hp = form.querySelector('#website_url');
      if (hp && hp.value.trim()) {
        show('success', 'Thank you. Your demo request has been received.');
        form.reset();
        return null;
      }
      const d = {
        full_name: form.full_name.value.trim(),
        business_name: form.business_name.value.trim(),
        mobile_number: form.mobile_number.value.trim(),
        email_address: form.email_address.value.trim(),
        city: form.city.value.trim(),
        business_type: form.business_type.value.trim(),
        monthly_volume: form.monthly_volume ? form.monthly_volume.value.trim() : '',
        message: form.message ? form.message.value.trim() : '',
        source_page: form.dataset.source || document.title,
      };
      let bad = false;
      if (d.full_name.length < 2) { setErr('full_name', 'Please enter your full name.'); bad = true; }
      if (d.business_name.length < 2) { setErr('business_name', 'Please enter your business name.'); bad = true; }
      const digits = d.mobile_number.replace(/[\s\-()]/g, '').replace(/^(\+91|91)/, '');
      if (!/^\d{10}$/.test(digits)) { setErr('mobile_number', 'Please enter a valid 10-digit mobile number.'); bad = true; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email_address)) { setErr('email_address', 'Please enter a valid email address.'); bad = true; }
      if (d.city.length < 2) { setErr('city', 'Please enter your city.'); bad = true; }
      if (!d.business_type) { setErr('business_type', 'Please select your business type.'); bad = true; }

      if (bad) {
        show('error', 'Please review the highlighted fields and correct any errors before continuing.');
        const first = form.querySelector('.invalid');
        if (first) first.focus({ preventScroll: true });
        return null;
      }
      return { ...d, mobile_number: digits };
    };

    form.querySelectorAll('input, select').forEach((el) =>
      el.addEventListener('input', () => el.name && setErr(el.name, ''))
    );
    form.addEventListener('submit', (e) => e.preventDefault());

    emailBtn.addEventListener('click', () => {
      const d = getValidatedData();
      if (!d) return;
      const to = (SAUDAONE_CONFIG.contactEmailPlaceholder || 'info@saudaone.in').trim();
      const subject = `SaudaOne Demo Request - ${d.business_name} (${d.city})`;
      const bodyLines = [
        'Hello SaudaOne Team,',
        '',
        'I would like to request a free demo of SaudaOne.',
        '',
        '--- Contact & Business Details ---',
        `Full Name: ${d.full_name}`,
        `Business Name: ${d.business_name}`,
        `Mobile Number: ${d.mobile_number}`,
        `Email Address: ${d.email_address}`,
        `City: ${d.city}`,
        `Business Type: ${d.business_type}`,
        `Monthly Volume: ${d.monthly_volume || 'Not specified'}`,
        `Page: ${d.source_page}`,
        '',
        `Message: ${d.message || 'N/A'}`,
        '',
        'Regards,',
        d.full_name,
      ];
      window.location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
      show('success', `Opening your email app with your prefilled demo request to ${to}.`);
    });

    waBtn.addEventListener('click', () => {
      const d = getValidatedData();
      if (!d) return;
      const rawPhone = (SAUDAONE_CONFIG.contactPhonePlaceholder || '8103085067').replace(/\D/g, '');
      const waPhone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
      const waLines = [
        '*SaudaOne Demo Request*',
        '',
        'Hello SaudaOne Team, I would like to book a free demo.',
        '',
        `*Full Name:* ${d.full_name}`,
        `*Business Name:* ${d.business_name}`,
        `*Mobile Number:* ${d.mobile_number}`,
        `*Email:* ${d.email_address}`,
        `*City:* ${d.city}`,
        `*Business Type:* ${d.business_type}`,
        `*Monthly Volume:* ${d.monthly_volume || 'Not specified'}`,
        `*Page:* ${d.source_page}`,
        `*Message:* ${d.message || 'N/A'}`,
      ];
      window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(waLines.join('\n'))}`, '_blank', 'noopener,noreferrer');
      show('success', 'Opening WhatsApp with your prefilled demo request message.');
    });
  }

  function initModal() {
    const modal = $('site-modal');
    if (!modal) return;
    let lastFocus = null;
    const open = (title, html) => {
      lastFocus = document.activeElement;
      $('modal-title').textContent = title;
      $('modal-body').innerHTML = html;
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      document.body.style.overflow = 'hidden';
      const closeBtn = $('modal-close-btn');
      if (closeBtn) closeBtn.focus();
    };
    const close = () => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };
    const closeBtn = $('modal-close-btn');
    const okBtn = $('modal-ok-btn');
    if (closeBtn) closeBtn.addEventListener('click', close);
    if (okBtn) okBtn.addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) close();
    });

    document.querySelectorAll('[data-erp-login]').forEach((l) => l.addEventListener('click', (e) => {
      e.preventDefault();
      const url = (SAUDAONE_CONFIG.erpLoginUrl || '').trim();
      if (url && /^https?:\/\//i.test(url)) {
        window.open(url, '_blank', 'noopener,noreferrer');
        return;
      }
      open('SaudaOne ERP Login', `
        <p>The SaudaOne ERP login destination is controlled via a single configuration setting, so no production domain is hardcoded.</p>
        <div class="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-700 font-mono break-all">SAUDAONE_CONFIG.erpLoginUrl = "https://your-erp-domain/login";</div>
        <p>Need access to your SaudaOne workspace? Call <a href="tel:+918103085067" class="font-semibold text-brand-700 underline">+91 81030 85067</a> or email <a href="mailto:info@saudaone.in" class="font-semibold text-brand-700 underline">info@saudaone.in</a>.</p>`);
    }));

    document.querySelectorAll('[data-open-modal]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.openModal === 'privacy') {
        open('Privacy Policy', `
          <p><strong class="text-ink-900">SaudaOne Privacy Policy</strong></p>
          <p>Information submitted through the SaudaOne Demo Request form (name, business name, mobile number, email address, city, and business type) is collected solely for scheduling product demonstrations and responding to business inquiries.</p>
          <p>We do not sell or rent business contact information to third parties. Before going live, replace this summary with your organisation's finalised Privacy Policy and official contact details.</p>`);
      } else {
        open('Terms and Conditions', `
          <p><strong class="text-ink-900">SaudaOne Terms and Conditions</strong></p>
          <p>This website provides product information and demonstration scheduling for SaudaOne, a business management ERP for steel traders, distributors, dealers, and suppliers.</p>
          <p>Access to the SaudaOne ERP application and Customer Portal is governed by the business subscription and service agreement executed upon onboarding. Replace this placeholder text with your finalised legal terms before production release.</p>`);
      }
    }));
  }

  function initReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -32px 0px' });
    els.forEach((el) => io.observe(el));
  }

  function initBars() {
    document.querySelectorAll('[data-w]').forEach((el) => {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        el.style.width = el.dataset.w + '%';
      }));
    });
  }

  function initTocHighlight() {
    const toc = $('article-toc');
    if (!toc) return;
    const links = [...toc.querySelectorAll('a[href^="#"]')];
    const headings = links.map((l) => document.querySelector(l.getAttribute('href'))).filter(Boolean);
    if (!headings.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const id = '#' + en.target.id;
        links.forEach((l) => {
          const on = l.getAttribute('href') === id;
          l.classList.toggle('text-forge-600', on);
          l.classList.toggle('font-semibold', on);
          l.classList.toggle('border-forge-500', on);
          l.classList.toggle('text-slate-600', !on);
          l.classList.toggle('border-transparent', !on);
        });
      });
    }, { rootMargin: '-18% 0px -70% 0px' });
    headings.forEach((h) => io.observe(h));
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initFaq();
    initDemoForm();
    initModal();
    initReveal();
    initBars();
    initTocHighlight();
    const yr = $('copyright-year');
    if (yr) yr.textContent = String(new Date().getFullYear());
  });
})();
