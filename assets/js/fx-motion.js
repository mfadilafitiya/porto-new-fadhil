(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  var saveData = !!(conn && conn.saveData);
  var lowCpu = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;
  var lowMem = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2;
  var isLite = reduce || saveData || (lowCpu && lowMem);
  var isMobile = window.innerWidth <= 768;

  if (isLite && document.body) {
    document.body.classList.add('fx-lite');
  }

  var burstLayer = null;
  var stage = null;
  var els = {};
  var activeTimer = [];

  function clearTimers() {
    while (activeTimer.length) clearTimeout(activeTimer.pop());
  }

  function later(fn, ms) {
    var id = setTimeout(fn, ms);
    activeTimer.push(id);
    return id;
  }

  function optimizeMedia() {
    isMobile = window.innerWidth <= 768;
    var vid = document.getElementById('bgvideo');
    if (vid) {
      if (reduce || saveData) {
        vid.pause();
        vid.removeAttribute('src');
        while (vid.firstChild) vid.removeChild(vid.firstChild);
        vid.remove();
      } else {
        var activate = function () {
          vid.classList.add('on');
          vid.play().catch(function () {});
        };
        vid.preload = 'auto';
        if (vid.readyState >= 2) {
          activate();
        } else {
          vid.addEventListener('canplay', activate, { once: true });
          vid.load();
        }
        document.addEventListener('visibilitychange', function () {
          if (!vid.isConnected) return;
          if (document.hidden) vid.pause();
          else vid.play().catch(function () {});
        });
      }
    }
  }

  function buildStage() {
    if (stage) return;

    burstLayer = document.createElement('div');
    burstLayer.id = 'fx-burst-layer';
    burstLayer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(burstLayer);

    stage = document.createElement('div');
    stage.id = 'fx-stage';
    stage.setAttribute('aria-hidden', 'true');

    stage.innerHTML =
      '<div class="fx-backdrop"></div>' +
      '<div class="fx-energy-ring"></div>' +
      '<div class="fx-cloud-bank fx-cloud-left">' +
        '<svg viewBox="0 0 800 900" preserveAspectRatio="none">' +
          '<defs>' +
            '<linearGradient id="fxCloudMidL" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#6b34d9"/>' +
              '<stop offset="65%" stop-color="#3f1a82"/>' +
              '<stop offset="100%" stop-color="#1e0d42"/>' +
            '</linearGradient>' +
            '<linearGradient id="fxCloudHiL" x1="0" y1="0" x2="1" y2="0.5">' +
              '<stop offset="0%" stop-color="#c9bdff"/>' +
              '<stop offset="100%" stop-color="#8a5cf6"/>' +
            '</linearGradient>' +
          '</defs>' +
          '<path d="M-60,-40 L360,-40 C430,20 470,95 435,175 C515,210 565,305 510,400 C595,455 620,575 545,670 C625,730 640,840 595,940 L-60,940 Z" fill="url(#fxCloudMidL)"/>' +
          '<path d="M350,-10 C425,45 455,115 418,185 C488,225 530,305 478,395 C555,445 582,555 512,648 C582,705 595,820 555,920 L485,920 C525,820 508,715 445,658 C515,565 495,460 422,405 C470,315 435,235 368,195 C405,120 375,55 315,5 Z" fill="url(#fxCloudHiL)" opacity="0.55"/>' +
          '<path d="M-60,460 C40,420 140,440 205,505 C285,480 390,520 430,610 C505,635 555,720 515,820 C545,860 565,905 565,940 L-60,940 Z" fill="#170b33"/>' +
          '<path d="M-60,640 C40,605 145,635 190,710 C275,685 370,730 395,825 C445,845 480,895 490,940 L-60,940 Z" fill="#0f091f"/>' +
        '</svg>' +
      '</div>' +
      '<div class="fx-cloud-bank fx-cloud-right">' +
        '<svg viewBox="0 0 800 900" preserveAspectRatio="none">' +
          '<defs>' +
            '<linearGradient id="fxCloudMidR" x1="1" y1="0" x2="0" y2="1">' +
              '<stop offset="0%" stop-color="#6b34d9"/>' +
              '<stop offset="65%" stop-color="#3f1a82"/>' +
              '<stop offset="100%" stop-color="#1e0d42"/>' +
            '</linearGradient>' +
            '<linearGradient id="fxCloudHiR" x1="1" y1="0" x2="0" y2="0.5">' +
              '<stop offset="0%" stop-color="#c9bdff"/>' +
              '<stop offset="100%" stop-color="#8a5cf6"/>' +
            '</linearGradient>' +
          '</defs>' +
          '<path d="M860,-40 L440,-40 C370,20 330,95 365,175 C285,210 235,305 290,400 C205,455 180,575 255,670 C175,730 160,840 205,940 L860,940 Z" fill="url(#fxCloudMidR)"/>' +
          '<path d="M450,-10 C375,45 345,115 382,185 C312,225 270,305 322,395 C245,445 218,555 288,648 C218,705 205,820 245,920 L315,920 C275,820 292,715 355,658 C285,565 305,460 378,405 C330,315 365,235 432,195 C395,120 425,55 485,5 Z" fill="url(#fxCloudHiR)" opacity="0.55"/>' +
          '<path d="M860,460 C760,420 660,440 595,505 C515,480 410,520 370,610 C295,635 245,720 285,820 C255,860 235,905 235,940 L860,940 Z" fill="#170b33"/>' +
          '<path d="M860,640 C760,605 655,635 610,710 C525,685 430,730 405,825 C355,845 320,895 310,940 L860,940 Z" fill="#0f091f"/>' +
        '</svg>' +
      '</div>' +
      '<div class="fx-wind-wrap">' +
        '<svg viewBox="0 0 1440 900" preserveAspectRatio="none">' +
          '<path class="fx-wind-path" d="M-80,310 C240,210 560,240 820,340 C1060,430 1240,420 1520,350" fill="none" stroke="#d8c8ff" stroke-width="10" stroke-linecap="round" opacity="0.72"/>' +
          '<path class="fx-wind-path" d="M-60,460 C260,365 540,425 760,495 C980,565 1230,525 1520,440" fill="none" stroke="#eef0f5" stroke-width="6" stroke-linecap="round" opacity="0.75"/>' +
          '<path class="fx-wind-path" d="M120,175 C420,95 690,145 940,195 C1150,235 1320,195 1500,150" fill="none" stroke="#c9bdff" stroke-width="5" stroke-linecap="round" opacity="0.55"/>' +
          '<path class="fx-wind-path" d="M-40,710 C320,640 690,670 1050,740 C1240,775 1380,740 1520,695" fill="none" stroke="#b8becb" stroke-width="4" stroke-linecap="round" opacity="0.65"/>' +
        '</svg>' +
      '</div>' +
      '<div class="fx-hud-center">' +
        '<div class="fx-hud-row">' +
          '<div class="fx-hud-avatar"><img id="fxHudImg" src="assets/images/start.jpeg" alt="Fadhil" decoding="async"></div>' +
          '<div class="fx-hud-banner">' +
            '<div class="fx-cyber-heading" id="fxHudTitle">FADHIL // START</div>' +
            '<div class="fx-chrome-bar">' +
              '<span class="fx-bar-label" id="fxHudLabel">FULLSTACK PORTFOLIO 2026</span>' +
              '<span class="fx-bar-pill" id="fxHudBadge">SYSTEM ONLINE</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="fx-hud-subline" id="fxHudSub"><span>⚡</span><b>MEMUAT TAMPILAN...</b><span>⚡</span></div>' +
      '</div>';

    document.body.appendChild(stage);
    els.img = document.getElementById('fxHudImg');
    els.title = document.getElementById('fxHudTitle');
    els.label = document.getElementById('fxHudLabel');
    els.badge = document.getElementById('fxHudBadge');
    els.sub = document.getElementById('fxHudSub');
  }

  function setStageContent(opts) {
    if (!stage) buildStage();
    opts = opts || {};
    if (els.img) {
      els.img.src = opts.image || 'assets/images/start.jpeg';
      els.img.onerror = function () { this.onerror = null; this.src = 'assets/images/logo.jpg'; };
    }
    if (els.title) els.title.textContent = opts.title || 'FADHIL // START';
    if (els.label) els.label.textContent = opts.label || 'FULLSTACK PORTFOLIO 2026';
    if (els.badge) els.badge.textContent = opts.badge || 'SYSTEM ONLINE';
    if (els.sub) {
      els.sub.innerHTML = '<span>⚡</span><b>' + (opts.subline || 'MEMUAT TAMPILAN...') + '</b><span>⚡</span>';
    }
  }

  function burst(x, y, count) {
    if (reduce || isLite) return;
    if (!burstLayer) buildStage();
    var ripple = document.createElement('span');
    ripple.className = 'fx-ripple';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    burstLayer.appendChild(ripple);
    setTimeout(function () { ripple.remove(); }, 520);

    var maxSparks = window.innerWidth <= 768 ? 6 : (count || 10);
    var n = Math.min(count || 10, maxSparks);
    var palette = ['#ffffff', '#d4d8e2', '#9ca3b4', '#c9bdff'];
    for (var i = 0; i < n; i++) {
      var sp = document.createElement('span');
      sp.className = 'fx-spark';
      var angle = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.45;
      var dist = (window.innerWidth <= 768 ? 26 : 36) + Math.random() * 54;
      sp.style.left = x + 'px';
      sp.style.top = y + 'px';
      sp.style.setProperty('--tx', (Math.cos(angle) * dist).toFixed(1) + 'px');
      sp.style.setProperty('--ty', (Math.sin(angle) * dist).toFixed(1) + 'px');
      sp.style.setProperty('--sz', (4 + Math.random() * 4).toFixed(1) + 'px');
      sp.style.setProperty('--col', palette[i % palette.length]);
      burstLayer.appendChild(sp);
      (function (el) {
        setTimeout(function () { el.remove(); }, 540);
      })(sp);
    }
  }

  function burstFromEl(el, e, count) {
    if (reduce || isLite) return;
    var x, y;
    if (e && typeof e.clientX === 'number' && (e.clientX !== 0 || e.clientY !== 0)) {
      x = e.clientX;
      y = e.clientY;
    } else if (el && el.getBoundingClientRect) {
      var r = el.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    } else {
      x = window.innerWidth / 2;
      y = window.innerHeight / 2;
    }
    burst(x, y, count);
  }

  function pulseElement(el) {
    if (!el || reduce) return;
    el.classList.remove('fx-pressed');
    void el.offsetWidth;
    el.classList.add('fx-pressed');
    setTimeout(function () { el.classList.remove('fx-pressed'); }, 380);
  }

  function playStartCinema(onCovered, onDone) {
    if (reduce) {
      if (onCovered) onCovered();
      if (onDone) onDone();
      return;
    }
    clearTimers();
    buildStage();
    setStageContent({
      title: 'FADHIL // START',
      label: 'FULLSTACK DEVELOPER',
      badge: 'PORTFOLIO 2026',
      subline: 'MEMBUKA HALAMAN HOME...',
      image: 'assets/images/start.jpeg'
    });

    stage.className = 'active';
    void stage.offsetWidth;
    stage.classList.add('phase-cover');

    later(function () {
      stage.classList.remove('phase-cover');
      stage.classList.add('phase-hold');
      if (onCovered) onCovered();
    }, 520);

    later(function () {
      stage.classList.remove('phase-hold');
      stage.classList.add('phase-part');
      burst(window.innerWidth / 2, window.innerHeight / 2, 12);
    }, 860);

    later(function () {
      stage.className = '';
      if (onDone) onDone();
    }, 1560);
  }

  function playNavOut(opts, targetUrl) {
    if (reduce || isLite) {
      window.location.href = targetUrl;
      return;
    }
    clearTimers();
    buildStage();
    setStageContent(opts);
    try {
      sessionStorage.setItem('fxIncoming', JSON.stringify(opts || {}));
    } catch (e) {}

    stage.className = 'active';
    void stage.offsetWidth;
    stage.classList.add('phase-cover');

    later(function () {
      window.location.href = targetUrl;
    }, 500);
  }

  function clearIncomingClass() {
    document.documentElement.classList.remove('fx-incoming');
  }

  function checkIncomingReveal() {
    if (reduce || isLite) {
      clearIncomingClass();
      return;
    }
    var raw = null;
    try {
      raw = sessionStorage.getItem('fxIncoming');
      sessionStorage.removeItem('fxIncoming');
    } catch (e) {}
    if (!raw) {
      clearIncomingClass();
      return;
    }

    var opts = {};
    try { opts = JSON.parse(raw) || {}; } catch (e) {}
    buildStage();
    setStageContent(opts);
    stage.className = 'active phase-hold fx-no-trans';
    void stage.offsetWidth;

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        stage.classList.remove('fx-no-trans');
        void stage.offsetWidth;
        clearIncomingClass();
        later(function () {
          stage.classList.remove('phase-hold');
          stage.classList.add('phase-part');
          burst(window.innerWidth / 2, window.innerHeight / 2, 10);
        }, 60);
        later(function () {
          stage.className = '';
        }, 780);
      });
    });
  }

  function animatePanel(panelEl, tabName) {
    if (!panelEl) return;
    var items = panelEl.querySelectorAll('.project, .cert, .tech, .stack-group');
    items.forEach(function (item, idx) {
      item.style.setProperty('--fx-idx', idx);
    });
    if (!reduce && !isLite) {
      panelEl.classList.remove('fx-panel-enter');
      void panelEl.offsetWidth;
      panelEl.classList.add('fx-panel-enter');
    }
    var statusText = document.getElementById('fxTabStatusText');
    if (statusText) {
      var map = {
        projects: 'MODE // PROYEK UNGGULAN',
        certificates: 'MODE // SERTIFIKAT RESMI',
        techstack: 'MODE // FULLSTACK TECH STACK'
      };
      statusText.textContent = map[tabName] || 'MODE // PORTFOLIO';
    }
  }

  function getRouteMeta(href) {
    if (!href) return null;
    if (href.indexOf('portfolio.html') !== -1) {
      return {
        title: 'PORTFOLIO // ARCHIVE',
        label: 'PROYEK · SERTIFIKAT · TECH STACK',
        badge: 'EXPLORE WORK',
        subline: 'MEMBUKA HALAMAN PORTFOLIO...',
        image: 'assets/images/profil.jpeg'
      };
    }
    if (href.indexOf('contact.html') !== -1) {
      return {
        title: 'CONTACT // CONNECT',
        label: 'KOLABORASI & PENAWARAN PROYEK',
        badge: 'SIAP TERHUBUNG',
        subline: 'MEMBUKA HALAMAN CONTACT...',
        image: 'assets/images/logo.jpg'
      };
    }
    if (href.indexOf('index.html#home') !== -1) {
      return {
        title: 'HOME // OVERVIEW',
        label: 'M. FADHIL ADITYA · FULLSTACK',
        badge: 'HOME READY',
        subline: 'KEMBALI KE HALAMAN HOME...',
        image: 'assets/images/start.jpeg'
      };
    }
    if (href === 'index.html' || href.indexOf('index.html?') !== -1) {
      return {
        title: 'SYSTEM // START',
        label: 'LAYAR PEMBUKA INTERAKTIF',
        badge: 'REPLAY START',
        subline: 'MEMBUKA LAYAR START...',
        image: 'assets/images/start.jpeg'
      };
    }
    return null;
  }

  function ensureStartNavButton() {
    var navUl = document.querySelector('header nav ul');
    if (!navUl || navUl.querySelector('[data-fx-start]')) return;
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.href = 'index.html';
    a.className = 'fx-nav-start';
    a.setAttribute('data-fx-start', '1');
    a.textContent = '▶ Start';
    li.appendChild(a);
    navUl.insertBefore(li, navUl.firstChild);
  }

  function bindInteractions() {
    ensureStartNavButton();

    var hdr = document.querySelector('body > header');
    if (hdr) {
      var lastY = window.scrollY;
      var onScrollHdr = function () {
        var scrolled = window.scrollY > 60;
        hdr.classList.toggle('fx-scrolled', scrolled);
        if (!scrolled || Math.abs(window.scrollY - lastY) > 18) {
          hdr.classList.remove('fx-open');
        }
        lastY = window.scrollY;
      };
      window.addEventListener('scroll', onScrollHdr, { passive: true });
      onScrollHdr();
    }

    document.addEventListener('click', function (e) {
      if (hdr && hdr.classList.contains('fx-scrolled') && hdr.classList.contains('fx-open') && !e.target.closest('header .nav')) {
        hdr.classList.remove('fx-open');
      }

      var brandClick = e.target.closest('header .brand');
      if (brandClick && hdr && hdr.classList.contains('fx-scrolled') && !hdr.classList.contains('fx-open')) {
        e.preventDefault();
        hdr.classList.add('fx-open');
        burstFromEl(brandClick, e, 10);
        pulseElement(brandClick);
        return;
      }
      var startBtn = e.target.closest('[data-fx-start]');
      if (startBtn) {
        e.preventDefault();
        burstFromEl(startBtn, e, 12);
        pulseElement(startBtn);
        playNavOut(getRouteMeta('index.html'), 'index.html');
        return;
      }

      var link = e.target.closest('a[href]');
      if (link) {
        var href = link.getAttribute('href') || '';
        var isBlank = link.getAttribute('target') === '_blank';
        if (isBlank || href.indexOf('.pdf') !== -1 || href.indexOf('http') === 0 || href.indexOf('mailto:') === 0) {
          burstFromEl(link, e, 8);
          pulseElement(link);
          return;
        }
        var meta = getRouteMeta(href);
        if (meta) {
          var onIndex = !!document.getElementById('home');
          if (onIndex && href === 'index.html#home') {
            e.preventDefault();
            burstFromEl(link, e, 10);
            pulseElement(link);
            var homeEl = document.getElementById('home');
            if (homeEl) homeEl.scrollIntoView({ behavior: 'smooth' });
            return;
          }
          e.preventDefault();
          burstFromEl(link, e, 12);
          pulseElement(link);
          playNavOut(meta, href);
          return;
        }
      }

      var interactive = e.target.closest('button, .chips li, .focus article, .stat, .project, .cert, .tech, .float-card, .email, .fx-rv-card');
      if (interactive) {
        burstFromEl(interactive, e, 8);
        pulseElement(interactive);
      }
    });
  }

  window.addEventListener('pageshow', function (e) {
    clearIncomingClass();
    if (e.persisted && stage) {
      clearTimers();
      stage.className = '';
    }
  });

  window.FXMotion = {
    burst: burst,
    burstFromEl: burstFromEl,
    pulseElement: pulseElement,
    playStartCinema: playStartCinema,
    playNavOut: playNavOut,
    animatePanel: animatePanel,
    isLite: isLite
  };

  // Shared Global Reviews & OAuth Engine (Supabase Auth + REST + Offline Cache)
  var SB_BASE = 'https://ywolfubnkpgibyxfmzpu.supabase.co';
  var RV_URL = SB_BASE + '/rest/v1/reviews';
  var RV_KEY = 'sb_publishable_Cz_e-8yj7MIR0lgwCaYzqA_qrlCC1m8';
  var RV_CACHE = 'fadhil_portfolio_reviews_cache_v1';
  var sbClient = null;

  function getClient() {
    if (sbClient) return sbClient;
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      sbClient = window.supabase.createClient(SB_BASE, RV_KEY, {
        auth: {
          flowType: 'pkce',
          detectSessionInUrl: true,
          persistSession: true,
          autoRefreshToken: true
        }
      });
    }
    return sbClient;
  }

  function getSession() {
    var client = getClient();
    if (!client) return Promise.resolve(null);
    return client.auth.getSession().then(function (res) {
      if (res && res.error) throw res.error;
      return (res && res.data && res.data.session) ? res.data.session : null;
    });
  }

  function getUserProfile(session) {
    if (!session || !session.user) return null;
    var u = session.user;
    var meta = u.user_metadata || {};
    var appMeta = u.app_metadata || {};
    var rawProvider = appMeta.provider || (Array.isArray(u.identities) && u.identities[0] ? u.identities[0].provider : '');
    var provider = String(rawProvider || '').toLowerCase();
    var displayName = meta.full_name || meta.name || meta.user_name || meta.preferred_username || (u.email ? u.email.split('@')[0] : 'Pengguna');
    var avatarUrl = meta.avatar_url || meta.picture || '';
    var handle = u.email || (meta.user_name ? '@' + meta.user_name : '') || 'Akun Terverifikasi';
    return {
      id: u.id,
      name: String(displayName),
      handle: String(handle),
      avatarUrl: String(avatarUrl),
      provider: provider
    };
  }

  function signInWithProvider(provider) {
    var client = getClient();
    if (!client) {
      return Promise.reject(new Error('Library autentikasi Supabase belum termuat.'));
    }
    if (window.location.protocol === 'file:') {
      return Promise.reject(new Error('Login Google/GitHub tidak bisa berjalan di mode file://. Jalankan melalui http://localhost atau domain website.'));
    }
    var redirectTo = window.location.origin + window.location.pathname + '#reviews';
    return client.auth.signInWithOAuth({
      provider: provider,
      options: { redirectTo: redirectTo }
    }).then(function (res) {
      if (res && res.error) throw res.error;
      return res;
    });
  }

  function signOut() {
    var client = getClient();
    if (!client) return Promise.resolve();
    return client.auth.signOut().then(function (res) {
      if (res && res.error) throw res.error;
    });
  }

  function onAuthChange(cb) {
    var client = getClient();
    if (!client || typeof cb !== 'function') return null;
    var sub = client.auth.onAuthStateChange(function (event, session) {
      cb(event, session || null);
    });
    return sub && sub.data && sub.data.subscription ? sub.data.subscription : null;
  }

  function loadRvCache() {
    try {
      var raw = localStorage.getItem(RV_CACHE);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveRvCache(list) {
    try {
      localStorage.setItem(RV_CACHE, JSON.stringify(list));
    } catch (e) {}
  }

  function rvInitials(name) {
    var parts = String(name || 'CL').trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0].slice(0, 2).toUpperCase();
  }

  function rvFormatDate(ts) {
    try {
      return new Date(ts).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) {
      return 'Baru saja';
    }
  }

  function rvStars(n) {
    var val = Math.max(1, Math.min(5, Number(n) || 5));
    return '★★★★★'.slice(0, val) + '☆☆☆☆☆'.slice(0, 5 - val);
  }

  function rvProviderLabel(provider) {
    var p = String(provider || '').toLowerCase();
    if (p === 'google') return 'Verified · Google';
    if (p === 'github') return 'Verified · GitHub';
    return 'Global Verified';
  }

  function computeSummary(list) {
    var count = list.length;
    var avg = '5.0';
    if (count > 0) {
      var sum = list.reduce(function (acc, item) { return acc + (Number(item.rating) || 5); }, 0);
      avg = (sum / count).toFixed(1);
    }
    return { count: count, avg: avg };
  }

  function renderFeed(feedEl, list, opts) {
    if (!feedEl) return;
    opts = opts || {};
    var filter = opts.filter || 'all';
    var loading = !!opts.loading;
    var limit = opts.limit || 0;
    var filtered = filter === 'all'
      ? list
      : list.filter(function (item) { return item.category === filter; });
    if (limit > 0) filtered = filtered.slice(0, limit);

    feedEl.innerHTML = '';

    if (loading && !list.length) {
      var loadBox = document.createElement('div');
      loadBox.className = 'rv-empty';
      var lb = document.createElement('b');
      lb.textContent = 'Memuat tanggapan...';
      var lp = document.createElement('p');
      lp.textContent = 'Sedang mengambil ulasan global dari server.';
      loadBox.appendChild(lb);
      loadBox.appendChild(lp);
      feedEl.appendChild(loadBox);
      return;
    }

    if (!filtered.length) {
      var empty = document.createElement('div');
      empty.className = 'rv-empty';
      var eb = document.createElement('b');
      eb.textContent = list.length ? 'Belum ada tanggapan di kategori ini' : 'Belum ada tanggapan tersimpan';
      var ep = document.createElement('p');
      ep.textContent = list.length
        ? 'Pilih kategori lain atau tulis tanggapan baru.'
        : 'Jadilah yang pertama login dan mengisi tanggapan kerja sama / jasa coding di sini.';
      empty.appendChild(eb);
      empty.appendChild(ep);
      feedEl.appendChild(empty);
      return;
    }

    filtered.forEach(function (item, idx) {
      var card = document.createElement('article');
      card.className = 'fx-rv-card rv-enter';
      card.style.setProperty('--rv-idx', idx);

      var top = document.createElement('div');
      top.className = 'rv-top';

      var av = document.createElement('div');
      av.className = 'rv-avatar';
      if (item.avatar_url && /^https?:\/\//i.test(item.avatar_url)) {
        var avImg = document.createElement('img');
        avImg.src = item.avatar_url;
        avImg.alt = item.name || 'Avatar';
        avImg.referrerPolicy = 'no-referrer';
        avImg.onerror = function () {
          av.textContent = rvInitials(item.name);
        };
        av.appendChild(avImg);
      } else {
        av.textContent = rvInitials(item.name);
      }

      var author = document.createElement('div');
      author.className = 'rv-author';
      var b = document.createElement('b');
      b.textContent = item.name;
      var sp = document.createElement('span');
      sp.textContent = item.role || 'Klien & Partner';
      author.appendChild(b);
      author.appendChild(sp);

      top.appendChild(av);
      top.appendChild(author);

      var meta = document.createElement('div');
      meta.className = 'rv-meta';
      var cat = document.createElement('span');
      cat.className = 'rv-cat';
      cat.textContent = item.category;
      var stars = document.createElement('span');
      stars.className = 'rv-stars';
      stars.setAttribute('aria-label', item.rating + ' dari 5 bintang');
      stars.textContent = rvStars(item.rating);
      meta.appendChild(cat);
      meta.appendChild(stars);

      var msg = document.createElement('p');
      msg.className = 'rv-text';
      msg.textContent = '“' + item.message + '”';

      var foot = document.createElement('div');
      foot.className = 'rv-date';
      var dLeft = document.createElement('span');
      dLeft.textContent = rvFormatDate(item.created_at || item.createdAt);
      var dRight = document.createElement('span');
      dRight.className = 'rv-live-tag';
      dRight.textContent = rvProviderLabel(item.auth_provider);
      foot.appendChild(dLeft);
      foot.appendChild(dRight);

      card.appendChild(top);
      card.appendChild(meta);
      card.appendChild(msg);
      card.appendChild(foot);
      feedEl.appendChild(card);
    });
  }

  function fetchGlobalReviews(limit) {
    var maxRows = limit || 50;
    var fullSelect = 'id,name,role,category,rating,message,created_at,avatar_url,auth_provider';
    var baseSelect = 'id,name,role,category,rating,message,created_at';

    function runFetch(cols) {
      return fetch(RV_URL + '?select=' + cols + '&order=created_at.desc&limit=' + maxRows, {
        method: 'GET',
        headers: { 'apikey': RV_KEY }
      });
    }

    return runFetch(fullSelect).then(function (res) {
      if (res.status === 400) return runFetch(baseSelect);
      return res;
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (rows) {
      if (Array.isArray(rows)) {
        saveRvCache(rows);
        return rows;
      }
      return loadRvCache();
    });
  }

  function postGlobalReview(payload) {
    return getSession().then(function (session) {
      if (!session || !session.access_token) {
        throw new Error('AUTH_REQUIRED');
      }
      var profile = getUserProfile(session) || {};
      var baseBody = {
        name: payload.name,
        role: payload.role,
        category: payload.category,
        rating: payload.rating,
        message: payload.message
      };
      var fullBody = Object.assign({}, baseBody, {
        user_id: profile.id || null,
        avatar_url: profile.avatarUrl || '',
        auth_provider: profile.provider || ''
      });

      function sendPost(bodyObj) {
        return fetch(RV_URL, {
          method: 'POST',
          headers: {
            'apikey': RV_KEY,
            'Authorization': 'Bearer ' + session.access_token,
            'Content-Type': 'application/json',
            'Prefer': 'return=representation'
          },
          body: JSON.stringify(bodyObj)
        });
      }

      return sendPost(fullBody).then(function (res) {
        if (res.status === 400) return sendPost(baseBody);
        return res;
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      });
    });
  }

  window.FXReviews = {
    getClient: getClient,
    getSession: getSession,
    getUserProfile: getUserProfile,
    signInWithProvider: signInWithProvider,
    signOut: signOut,
    onAuthChange: onAuthChange,
    loadCache: loadRvCache,
    saveCache: saveRvCache,
    computeSummary: computeSummary,
    renderFeed: renderFeed,
    fetchGlobal: fetchGlobalReviews,
    postReview: postGlobalReview
  };

  function onReady() {
    if (isLite) document.body.classList.add('fx-lite');
    optimizeMedia();
    buildStage();
    checkIncomingReveal();
    bindInteractions();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();
