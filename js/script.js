/* ==========================================================================
   RAJU TEA STALL — Vanilla JavaScript Interactions
   No frameworks, no build step, zero external dependencies.
   ========================================================================== */

(function () {
  'use strict';

  var PHONE_INTL = '919073720864';
  var PHONE_DISPLAY = '+91 90737 20864';

  /* Toast Helper */
  var toastEl = null;
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 3200);
  }

  /* Sticky Header Shadow */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 18) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* Mobile Navigation Drawer */
  var menuToggle = document.querySelector('.menu-toggle');
  var mobileNav = document.querySelector('.mobile-nav');
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      var isOpen = mobileNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
        mobileNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* Scroll Reveal Animations */
  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length > 0 && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    reveals.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  /* Filterable Menu Tabs (services.html) */
  var menuTabContainer = document.querySelector('[data-menu-tabs]');
  if (menuTabContainer) {
    var tabs = menuTabContainer.querySelectorAll('.tab-btn');
    var groups = document.querySelectorAll('[data-menu-group]');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var filter = tab.getAttribute('data-filter');
        tabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        groups.forEach(function (g) {
          var id = g.getAttribute('data-menu-group');
          g.style.display = filter === 'all' || filter === id ? '' : 'none';
        });
      });
    });
  }

  /* Copy Phone Number Buttons */
  document.querySelectorAll('[data-copy-phone]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText('9073720864')
          .then(function () {
            showToast('Phone number copied: ' + PHONE_DISPLAY);
          })
          .catch(function () {
            showToast('Call us at ' + PHONE_DISPLAY);
          });
      } else {
        showToast('Call us at ' + PHONE_DISPLAY);
      }
    });
  });

  /* Accessible Photo Gallery Lightbox */
  var galleryButtons = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox-src]'));
  if (galleryButtons.length > 0) {
    var lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Shop photograph viewer');
    lb.innerHTML =
      '<div class="lightbox-inner">' +
      '  <div class="lightbox-media">' +
      '    <span class="lightbox-counter" id="lb-counter"></span>' +
      '    <img id="lb-img" src="" alt="" />' +
      '  </div>' +
      '  <div class="lightbox-bar">' +
      '    <div><h3 id="lb-title"></h3><p id="lb-caption"></p></div>' +
      '    <div class="lightbox-btns">' +
      '      <button type="button" class="lb-btn" id="lb-prev" aria-label="Previous photo">&#8249;</button>' +
      '      <button type="button" class="lb-btn" id="lb-next" aria-label="Next photo">&#8250;</button>' +
      '      <button type="button" class="lb-btn" id="lb-close" aria-label="Close viewer">&times;</button>' +
      '    </div>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(lb);

    var lbImg = document.getElementById('lb-img');
    var lbTitle = document.getElementById('lb-title');
    var lbCaption = document.getElementById('lb-caption');
    var lbCounter = document.getElementById('lb-counter');
    var currentIdx = 0;

    function openAt(idx) {
      currentIdx = (idx + galleryButtons.length) % galleryButtons.length;
      var btn = galleryButtons[currentIdx];
      lbImg.src = btn.getAttribute('data-lightbox-src') || '';
      lbImg.alt = btn.getAttribute('data-lightbox-title') || 'Raju Tea Stall photograph';
      lbTitle.textContent = btn.getAttribute('data-lightbox-title') || '';
      lbCaption.textContent = btn.getAttribute('data-lightbox-caption') || '';
      lbCounter.textContent = currentIdx + 1 + ' / ' + galleryButtons.length;
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeLb() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    }

    galleryButtons.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        openAt(idx);
      });
    });

    document.getElementById('lb-prev').addEventListener('click', function (e) {
      e.stopPropagation();
      openAt(currentIdx - 1);
    });
    document.getElementById('lb-next').addEventListener('click', function (e) {
      e.stopPropagation();
      openAt(currentIdx + 1);
    });
    document.getElementById('lb-close').addEventListener('click', function (e) {
      e.stopPropagation();
      closeLb();
    });
    lb.addEventListener('click', function (e) {
      if (e.target === lb) closeLb();
    });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') openAt(currentIdx + 1);
      if (e.key === 'ArrowLeft') openAt(currentIdx - 1);
    });
  }

  /* Contact Form Validation + WhatsApp / SMS / Copy Handoff (No fake backend!) */
  var form = document.getElementById('contact-form');
  if (form) {
    var nameInput = document.getElementById('cf-name');
    var phoneInput = document.getElementById('cf-phone');
    var topicInput = document.getElementById('cf-topic');
    var messageInput = document.getElementById('cf-message');
    var resultBox = document.getElementById('form-result');
    var draftPreview = document.getElementById('draft-preview');
    var waLink = document.getElementById('draft-wa-link');
    var smsLink = document.getElementById('draft-sms-link');
    var copyBtn = document.getElementById('draft-copy-btn');
    var latestDraft = '';

    function setError(input, errId, msg) {
      var errEl = document.getElementById(errId);
      if (msg) {
        input.classList.add('invalid');
        input.setAttribute('aria-invalid', 'true');
        if (errEl) errEl.textContent = msg;
        return false;
      }
      input.classList.remove('invalid');
      input.removeAttribute('aria-invalid');
      if (errEl) errEl.textContent = '';
      return true;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameVal = nameInput.value.trim();
      var phoneVal = phoneInput.value.trim();
      var msgVal = messageInput.value.trim();
      var topicVal = topicInput.value;

      var okName = setError(
        nameInput,
        'err-name',
        nameVal.length < 2 ? 'Please enter your name.' : ''
      );
      var okPhone = setError(
        phoneInput,
        'err-phone',
        phoneVal && !/^[+\d\s\-()]{8,18}$/.test(phoneVal)
          ? 'Please enter a valid phone number or leave blank.'
          : ''
      );
      var okMsg = setError(
        messageInput,
        'err-message',
        msgVal.length < 8 ? 'Please write a short message (at least 8 characters).' : ''
      );

      if (!okName || !okPhone || !okMsg) {
        showToast('Please check the highlighted fields.');
        return;
      }

      latestDraft =
        'Namaste Raju ji, I am ' +
        nameVal +
        (phoneVal ? ' (' + phoneVal + ')' : '') +
        '. Inquiry: ' +
        topicVal +
        '. ' +
        msgVal;

      draftPreview.textContent = latestDraft;
      waLink.href = 'https://wa.me/' + PHONE_INTL + '?text=' + encodeURIComponent(latestDraft);
      smsLink.href = 'sms:+' + PHONE_INTL + '?body=' + encodeURIComponent(latestDraft);
      resultBox.classList.add('visible');
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      showToast('Message ready! Choose WhatsApp, SMS, or Copy.');
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!latestDraft) return;
        navigator.clipboard
          .writeText(latestDraft)
          .then(function () {
            showToast('Inquiry message copied to clipboard.');
          })
          .catch(function () {
            showToast('Copy unavailable — please select the text above.');
          });
      });
    }
  }

  /* Dynamic Copyright Year */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
