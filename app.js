/* Concept 1: c1-jab-dark — Battle Release v3 Runtime (Classic Script, http:// & file:/// safe) */
(function () {
  'use strict';

  var DATA = window.SITE_DATA;
  if (!DATA) return;

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasGSAP = Boolean(window.gsap && window.ScrollTrigger);
  var lenisInstance = null;

  /* 152-FZ Local A/B Mode (?v=a|b & ?img=a|b) */
  var ab = (function readAB() {
    var v = 'a';
    var img = '';
    try {
      var params = new URLSearchParams(window.location.search);
      if ((params.get('v') || '').toLowerCase() === 'b') v = 'b';
      var rawImg = (params.get('img') || '').toLowerCase();
      if (rawImg === 'a' || rawImg === 'b') img = rawImg;
    } catch (err) {
      /* ignore malformed search */
    }
    return {
      variant: v,
      imgVariant: img || v
    };
  })();

  document.documentElement.classList.add('ab-variant-' + ab.variant, 'ab-img-' + ab.imgVariant);

  var modalState = {
    project: null,
    index: 0,
    lastFocus: null
  };
  var wizardState = {
    step: 1,
    maxReached: 1,
    reasons: [],
    details: '',
    budget: '',
    timeline: ''
  };
  var guideState = {
    index: 0,
    open: false,
    manual: false,
    activeChip: null
  };
  var audioCtrl = {
    ready: Boolean(DATA.audioConfig && DATA.audioConfig.ready === true),
    basePath: (DATA.audioConfig && DATA.audioConfig.basePath) || './shared/audio/',
    el: null,
    currentId: null
  };

  var copyTimer = null;
  var footerCopyTimer = null;
  var emailRowCopyTimer = null;
  var toastTimer = null;
  var syncGuideVisibilityFn = null;
  var syncScrollProgressFn = null;

  var SKILLS = [
    'ИИ-ассистенты',
    'Боты MAX и Telegram',
    'Оплата по СБП',
    'Генераторы PDF',
    'Карты для бизнеса',
    'Алгоритмы риска',
    'Веб-сервисы',
    'Аналитика в таблицах',
    'Восстановление сайтов',
    'Автотесты до запуска'
  ];

  var CONTACT_ORDER = ['max', 'telegram', 'vk', 'email'];

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function svgEl(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    return node;
  }

  function createSvg(name, size) {
    var px = size || 16;
    var svg = svgEl('svg', {
      viewBox: '0 0 24 24',
      width: px,
      height: px,
      'aria-hidden': 'true'
    });

    if (name === 'max') {
      svg.appendChild(svgEl('path', {
        d: 'M12 3.2c-4.97 0-9 3.68-9 8.22 0 1.98.76 3.8 2.04 5.22L4 21l4.55-1.56c1.08.35 2.24.54 3.45.54 4.97 0 9-3.68 9-8.22S16.97 3.2 12 3.2z',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.9',
        'stroke-linejoin': 'round'
      }));
      svg.appendChild(svgEl('circle', {
        cx: '12',
        cy: '11.4',
        r: '3.1',
        fill: 'currentColor'
      }));
    } else if (name === 'telegram') {
      svg.appendChild(svgEl('path', {
        d: 'M21.2 4.6L3.6 11.4c-.7.28-.68 1.28.03 1.52l4.4 1.48 1.72 5.2c.22.66 1.07.82 1.52.28l2.58-3.1 4.65 3.42c.56.41 1.36.11 1.52-.57l2.5-13.9c.14-.76-.62-1.36-1.32-1.13z',
        fill: 'currentColor'
      }));
    } else if (name === 'vk') {
      svg.appendChild(svgEl('path', {
        d: 'M3.5 7.5h2.6c.2 3.7 1.9 5.3 3.3 5.7V7.5h2.5v3.2c1.4-.15 2.8-1.6 3.3-3.2h2.5c-.4 2-1.9 3.5-3 4.1 1.1.5 2.8 1.8 3.4 4.9h-2.7c-.6-1.8-2-3.2-3.5-3.4v3.4h-.3C6.8 16.5 3.8 13.2 3.5 7.5z',
        fill: 'currentColor'
      }));
    } else if (name === 'email') {
      svg.appendChild(svgEl('rect', {
        x: '3',
        y: '5.5',
        width: '18',
        height: '13',
        rx: '2.2',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.9'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M4 7l8 5.6L20 7',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.9',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      }));
    } else if (name === 'check') {
      svg.appendChild(svgEl('path', {
        d: 'M5 12.5l4.4 4.4L19 7.5',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2.4',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      }));
    } else if (name === 'spark') {
      svg.appendChild(svgEl('path', {
        d: 'M12 2l2.3 7.2L21.5 12l-7.2 2.3L12 21.5l-2.3-7.2L2.5 12l7.2-2.8L12 2z',
        fill: 'currentColor'
      }));
    } else if (name === 'bot') {
      svg.appendChild(svgEl('rect', {
        x: '4',
        y: '7',
        width: '16',
        height: '12',
        rx: '3.5',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M12 3v4M9 12.5h.01M15 12.5h.01M9.5 16h5',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
        'stroke-linecap': 'round'
      }));
    } else if (name === 'table') {
      svg.appendChild(svgEl('rect', {
        x: '3.5',
        y: '4.5',
        width: '17',
        height: '15',
        rx: '2',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M3.5 9.5h17M3.5 14.5h17M9.5 9.5v10',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2'
      }));
    } else if (name === 'layers') {
      svg.appendChild(svgEl('path', {
        d: 'M12 3.5l8.5 4.8L12 13 3.5 8.3 12 3.5z',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
        'stroke-linejoin': 'round'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M3.5 12.5L12 17.2l8.5-4.7M3.5 16.5L12 21.2l8.5-4.7',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      }));
    } else if (name === 'shield') {
      svg.appendChild(svgEl('path', {
        d: 'M12 3l7.5 3v5.5c0 4.6-3.1 8.2-7.5 9.5-4.4-1.3-7.5-4.9-7.5-9.5V6L12 3z',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
        'stroke-linejoin': 'round'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M9 12l2 2 4-4',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      }));
    }
    return svg;
  }

  function pad2(num) {
    return num < 10 ? '0' + num : String(num);
  }

  function getOrderedContacts() {
    return CONTACT_ORDER.map(function (id) {
      return DATA.contacts.find(function (c) { return c.id === id; });
    }).filter(Boolean);
  }

  function showToast(msg) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  function fallbackCopy(text, onDone) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch (err) {
      /* ignore */
    }
    document.body.removeChild(ta);
    if (onDone) onDone();
  }

  function copyText(text, onDone) {
    if (navigator.clipboard && window.isSecureContext) {
      var settled = false;
      navigator.clipboard.writeText(text).then(function () {
        if (!settled) {
          settled = true;
          if (onDone) onDone();
        }
      }).catch(function () {
        if (!settled) {
          settled = true;
          fallbackCopy(text, onDone);
        }
      });
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function scrollToTarget(selector) {
    var target = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (!target) return;
    if (lenisInstance) {
      lenisInstance.scrollTo(target, { offset: -64, duration: 1.0 });
    } else {
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function pluralScreens(n) {
    if (n === 1) return 'экран';
    if (n >= 2 && n <= 4) return 'экрана';
    return 'экранов';
  }

  /* 1. Hydrate Brand, Hero, Header Quick Contacts & Variant Images */
  function hydrateBrand() {
    var b = DATA.brand;
    var nameEl = document.getElementById('header-name');
    var avatarHeader = document.getElementById('header-avatar');
    var headerMax = document.getElementById('header-max-link');
    var headerTg = document.getElementById('header-tg-link');
    var statusEl = document.getElementById('hero-status-text');
    var cityEl = document.getElementById('hero-eyebrow-city');
    var leadEl = document.getElementById('hero-lead');
    var portraitEl = document.getElementById('hero-portrait');
    var portraitCapEl = document.getElementById('portrait-caption');
    var workspaceEl = document.getElementById('workspace-img');
    var workspaceCapEl = document.getElementById('workspace-caption');
    var guideAvatar = document.getElementById('guide-avatar');
    var guideCardAvatar = document.getElementById('guide-card-avatar');

    if (nameEl) nameEl.textContent = b.name;
    if (avatarHeader) avatarHeader.src = b.portrait;
    if (statusEl) statusEl.textContent = b.status || 'Открыт к проектам';
    if (cityEl) cityEl.textContent = b.city;
    if (leadEl) {
      leadEl.textContent = ab.variant === 'b' ? (b.heroLeadB || b.heroLeadA) : (b.heroLeadA || b.tagline);
    }
    if (portraitEl) portraitEl.src = b.portrait;
    if (portraitCapEl) portraitCapEl.textContent = b.portraitCaption || 'ИИ · Боты СБП · Финтех · Веб';

    var wsSrc = ab.imgVariant === 'b' ? (b.workspaceB || b.workspace) : (b.workspaceA || b.workspace);
    var wsCap = ab.imgVariant === 'b' ? (b.workspaceCaptionB || b.workspaceCaptionA) : b.workspaceCaptionA;
    if (workspaceEl && wsSrc) workspaceEl.src = wsSrc;
    if (workspaceCapEl && wsCap) workspaceCapEl.textContent = wsCap;

    if (guideAvatar) guideAvatar.src = b.portrait;
    if (guideCardAvatar) guideCardAvatar.src = b.portrait;

    var maxContact = DATA.contacts.find(function (c) { return c.id === 'max'; });
    var tgContact = DATA.contacts.find(function (c) { return c.id === 'telegram'; });
    if (headerMax && maxContact) headerMax.href = maxContact.href;
    if (headerTg && tgContact) headerTg.href = tgContact.href;

    var mobileContacts = document.getElementById('mobile-nav-contacts');
    if (mobileContacts) {
      mobileContacts.textContent = '';
      getOrderedContacts().forEach(function (c) {
        if (c.id === 'email') {
          var copyLink = el('a', '', c.label);
          copyLink.href = '#footer';
          copyLink.addEventListener('click', function (e) {
            e.preventDefault();
            copyText(c.value, function () {
              showToast('Почта ' + c.value + ' скопирована ✓');
            });
          });
          mobileContacts.appendChild(copyLink);
        } else {
          var link = el('a', '', c.label);
          link.href = c.href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          mobileContacts.appendChild(link);
        }
      });
    }
  }

  /* 2. Manifesto Word-by-Word Wrap & A/B Lead Visibility */
  function buildManifesto() {
    var m = DATA.manifesto;
    var headEl = document.getElementById('manifesto-headline');
    var leadEl = document.getElementById('manifesto-lead');

    if (leadEl) {
      leadEl.textContent = m.lead;
      leadEl.hidden = (ab.variant === 'b');
    }

    if (headEl) {
      var text = m.headline || 'Разработка — это не строчки кода, а материализация идеи в живой инструмент для человека.';
      var words = text.split(' ');
      headEl.textContent = '';
      words.forEach(function (word, idx) {
        headEl.appendChild(el('span', 'scrub-word', word));
        if (idx < words.length - 1) {
          headEl.appendChild(document.createTextNode(' '));
        }
      });
    }
  }

  /* 3. Flagships Showcase (Tier 1) — Clickable Gallery Segments */
  function renderFlagships() {
    var container = document.getElementById('flagships-list');
    if (!container) return;

    var flagships = DATA.projects.filter(function (p) { return p.tier === 1; });
    container.textContent = '';

    flagships.forEach(function (project, idx) {
      var gallery = (project.gallery && project.gallery.length)
        ? project.gallery
        : [{ src: project.cover, caption: project.subtitle }];
      var activeSlide = 0;

      var article = el('article', 'flagship-row' + (idx % 2 === 1 ? ' is-flipped' : ''));
      article.id = 'project-' + project.id;
      article.setAttribute('data-guide-section', project.id);

      var mediaCol = el('div', 'flagship-media-col');
      var stageWrap = el('div', 'flagship-stage-wrap' + (project.mediaFit === 'contain' ? ' is-framed' : (project.mediaFit === 'plate' ? ' is-plate' : '')));
      if (gallery.length > 1) {
        var preloaded = false;
        stageWrap.addEventListener('pointerenter', function () {
          if (preloaded) return;
          preloaded = true;
          gallery.slice(1).forEach(function (it) {
            var pre = new Image();
            pre.src = it.src;
          });
        }, { once: true });
      }

      var stageBtn = el('button', 'flagship-stage-btn');
      stageBtn.type = 'button';
      stageBtn.setAttribute('aria-label', 'Открыть разбор проекта ' + project.title);

      var parallaxWrap = el('div', 'flagship-parallax');
      var img = document.createElement('img');
      img.src = gallery[0].src;
      img.alt = gallery[0].caption || (project.title + ' — ' + project.subtitle);
      img.width = 1440;
      img.height = 900;
      img.loading = 'eager';
      img.decoding = 'sync';
      parallaxWrap.appendChild(img);

      stageBtn.appendChild(parallaxWrap);
      stageBtn.addEventListener('click', function () {
        openModal(project, stageBtn, activeSlide);
      });

      stageWrap.appendChild(stageBtn);
      mediaCol.appendChild(stageWrap);

      var stageFoot = el('div', 'flagship-stage-foot');
      var footLeft = el('div', 'flagship-foot-left');
      var footCaption = el('span', 'flagship-foot-caption', gallery[0].caption || project.subtitle);
      var footOpen = el('button', 'flagship-foot-open', 'Разбор ↗');
      footOpen.type = 'button';
      footOpen.addEventListener('click', function () {
        openModal(project, footOpen, activeSlide);
      });

      var segButtons = [];
      function selectSlide(nextIdx) {
        if (nextIdx < 0) nextIdx = gallery.length - 1;
        if (nextIdx >= gallery.length) nextIdx = 0;
        if (nextIdx === activeSlide) return;
        activeSlide = nextIdx;
        var nextItem = gallery[activeSlide];
        footCaption.textContent = nextItem.caption || project.subtitle;
        segButtons.forEach(function (sb, si) {
          var isAct = si === activeSlide;
          sb.classList.toggle('is-active', isAct);
          sb.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });

        img.style.opacity = '0.68';
        img.onload = function () {
          img.style.opacity = '1';
          img.onload = null;
          img.onerror = null;
        };
        img.onerror = function () {
          img.style.opacity = '1';
          img.onload = null;
          img.onerror = null;
        };
        img.src = nextItem.src;
        img.alt = nextItem.caption || (project.title + ' — ' + project.subtitle);
        if (img.complete) {
          img.style.opacity = '1';
          img.onload = null;
          img.onerror = null;
        }
      }

      if (gallery.length > 1) {
        var segBar = el('div', 'flagship-num-tabs');
        segBar.setAttribute('role', 'tablist');
        segBar.setAttribute('aria-label', 'Кадры проекта ' + project.title);

        gallery.forEach(function (g, gIdx) {
          var sb = el('button', 'flagship-num-tab' + (gIdx === 0 ? ' is-active' : ''), pad2(gIdx + 1));
          sb.type = 'button';
          sb.setAttribute('role', 'tab');
          sb.setAttribute('aria-selected', gIdx === 0 ? 'true' : 'false');
          sb.setAttribute('aria-label', 'Кадр ' + (gIdx + 1) + ' из ' + gallery.length + ': ' + (g.caption || project.title));

          sb.addEventListener('click', function () {
            selectSlide(gIdx);
          });
          sb.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              var nIdx = (activeSlide + 1) % gallery.length;
              selectSlide(nIdx);
              segButtons[nIdx].focus();
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              var pIdx = (activeSlide - 1 + gallery.length) % gallery.length;
              selectSlide(pIdx);
              segButtons[pIdx].focus();
            }
          });

          segButtons.push(sb);
          segBar.appendChild(sb);
        });

        footLeft.appendChild(segBar);

        if (canHover) {
          stageBtn.addEventListener('pointermove', function (e) {
            if (e.pointerType === 'touch') return;
            var rect = stageBtn.getBoundingClientRect();
            if (!rect.width) return;
            var ratio = Math.max(0, Math.min(0.9999, (e.clientX - rect.left) / rect.width));
            var targetIdx = Math.floor(ratio * gallery.length);
            selectSlide(targetIdx);
          });
        }
      }

      footLeft.appendChild(footCaption);
      stageFoot.appendChild(footLeft);
      stageFoot.appendChild(footOpen);
      mediaCol.appendChild(stageFoot);

      var info = el('div', 'flagship-info');

      var meta = el('div', 'flagship-meta');
      meta.appendChild(el('span', 'flagship-idx', pad2(idx + 1)));
      meta.appendChild(el('span', '', project.tag));
      meta.appendChild(el('span', '', '· ' + project.year));

      var title = el('h3', 'flagship-title', project.title);
      var sub = el('p', 'flagship-sub', project.subtitle);
      var valueText = ab.variant === 'b'
        ? (project.shortHumanValue || project.humanValue)
        : project.humanValue;
      var val = el('p', 'flagship-value', valueText);

      var metrics = el('div', 'flagship-metrics');
      project.metrics.forEach(function (m) {
        var mCell = el('div', 'flagship-metric');
        mCell.appendChild(el('span', 'flagship-metric-val', m.value));
        mCell.appendChild(el('span', 'flagship-metric-lbl', m.label));
        metrics.appendChild(mCell);
      });

      var actions = el('div', 'flagship-actions');
      var cta = el('button', 'btn-case');
      cta.type = 'button';
      cta.appendChild(el('span', '', 'Разбор'));
      cta.appendChild(el('span', '', '↗'));
      cta.addEventListener('click', function () {
        openModal(project, cta, activeSlide);
      });
      actions.appendChild(cta);

      if (project.liveUrl) {
        var live = el('a', 'live-inline-link', project.liveLabel || 'Открыть сайт ↗');
        live.href = project.liveUrl;
        live.target = '_blank';
        live.rel = 'noopener noreferrer';
        actions.appendChild(live);
      }

      info.appendChild(meta);
      info.appendChild(title);
      info.appendChild(sub);
      info.appendChild(val);
      info.appendChild(metrics);
      info.appendChild(actions);

      article.appendChild(mediaCol);
      article.appendChild(info);
      container.appendChild(article);
    });
  }

  /* 4. Kinetic Skills Ribbon */
  function renderSkillsRibbon() {
    var track = document.getElementById('skills-track');
    if (!track) return;
    track.textContent = '';

    for (var repeat = 0; repeat < 3; repeat++) {
      SKILLS.forEach(function (skill) {
        var item = el('span', 'skills-item');
        item.appendChild(el('span', '', skill));
        var sep = el('span', 'skills-sep');
        sep.setAttribute('aria-hidden', 'true');
        item.appendChild(sep);
        track.appendChild(item);
      });
    }
  }

  /* 5. Archive (Tier 2) — Crisp 1-Line Subtitle + Stack Micro-Tags */
  function renderArchive() {
    var list = document.getElementById('archive-list');
    var preview = document.getElementById('archive-preview');
    var previewImg = document.getElementById('archive-preview-img');
    var previewCap = document.getElementById('archive-preview-caption');
    if (!list) return;

    var archive = DATA.projects.filter(function (p) { return p.tier === 2; });
    list.textContent = '';

    if (previewImg && archive.length) {
      previewImg.src = archive[0].cover;
    }

    var quickX = null;
    var quickY = null;
    var quickRot = null;
    var lastX = 0;
    var previewActive = false;

    function clampPreviewPos(cx, cy) {
      var tx = cx + 26;
      if (tx + 372 > window.innerWidth) {
        tx = Math.max(16, cx - 386);
      }
      var ty = Math.max(140, Math.min(window.innerHeight - 140, cy));
      return { x: tx, y: ty };
    }

    if (canHover && preview && hasGSAP && !prefersReduced) {
      window.gsap.set(preview, { xPercent: 0, yPercent: -50, scale: 0.92, autoAlpha: 0 });
      quickX = window.gsap.quickTo(preview, 'x', { duration: 0.42, ease: 'power3.out' });
      quickY = window.gsap.quickTo(preview, 'y', { duration: 0.42, ease: 'power3.out' });
      quickRot = window.gsap.quickTo(preview, 'rotation', { duration: 0.35, ease: 'power2.out' });

      list.addEventListener('pointermove', function (e) {
        if (!previewActive) return;
        var dx = e.clientX - lastX;
        lastX = e.clientX;
        var tilt = Math.max(-7, Math.min(7, dx * 0.3));
        var pos = clampPreviewPos(e.clientX, e.clientY);
        quickX(pos.x);
        quickY(pos.y);
        quickRot(tilt);
      });

      list.addEventListener('pointerleave', function () {
        previewActive = false;
        window.gsap.to(preview, {
          autoAlpha: 0,
          scale: 0.9,
          rotation: 0,
          duration: 0.25,
          ease: 'power2.out'
        });
      });
    }

    archive.forEach(function (project, idx) {
      var num = pad2(idx + 5);
      var row = el('button', 'archive-row');
      row.type = 'button';
      row.setAttribute('aria-label', 'Открыть проект ' + project.title);

      var head = el('div', 'archive-row-head');
      head.appendChild(el('span', 'archive-idx', num));
      var thumb = document.createElement('img');
      thumb.className = 'archive-mobile-thumb';
      thumb.src = project.cover;
      thumb.alt = project.title;
      thumb.width = 72;
      thumb.height = 45;
      thumb.loading = 'eager';
      thumb.decoding = 'sync';
      head.appendChild(thumb);

      var main = el('div', 'archive-main');
      main.appendChild(el('span', 'archive-title', project.title));
      main.appendChild(el('span', 'archive-tag', project.tag + ' · ' + project.year));

      var subCol = el('div', 'archive-sub-col');
      subCol.appendChild(el('p', 'archive-subtitle', project.subtitle));

      var metric = el('div', 'archive-metric');
      if (project.metrics && project.metrics[0]) {
        metric.appendChild(el('span', 'archive-metric-val', project.metrics[0].value));
        metric.appendChild(el('span', 'archive-metric-lbl', project.metrics[0].label));
      }

      var arrow = el('span', 'archive-arrow', '↗');
      arrow.setAttribute('aria-hidden', 'true');

      row.appendChild(head);
      row.appendChild(main);
      row.appendChild(subCol);
      row.appendChild(metric);
      row.appendChild(arrow);

      row.addEventListener('click', function () {
        openModal(project, row, 0);
      });

      if (canHover && preview && previewImg && hasGSAP && !prefersReduced) {
        row.addEventListener('pointerenter', function (e) {
          lastX = e.clientX;
          previewImg.src = project.cover;
          previewImg.alt = project.title;
          if (previewCap) {
            previewCap.textContent = project.title + ' · ' + project.gallery.length + ' ' + pluralScreens(project.gallery.length);
          }
          if (!previewActive) {
            var enterPos = clampPreviewPos(e.clientX, e.clientY);
            window.gsap.set(preview, { x: enterPos.x, y: enterPos.y, yPercent: -50 });
          }
          previewActive = true;
          window.gsap.to(preview, {
            autoAlpha: 1,
            scale: 1,
            duration: 0.28,
            ease: 'power3.out'
          });
        });
      }

      list.appendChild(row);
    });
  }

  /* 6. Band 6: Approach Split + Typographic Rules Accordion + Horizontal Chronology + Editorial Quote Stage */
  function renderApproach() {
    var approachTitleEl = document.getElementById('approach-title');
    var approachLineEl = document.getElementById('approach-line');
    var chronoEl = document.getElementById('bio-chronology');
    var card = DATA.characterCard;
    var titleEl = document.getElementById('char-title');
    var subEl = document.getElementById('char-subtitle');
    var statsEl = document.getElementById('char-stats');
    var reviewsEl = document.getElementById('reviews-strip');

    if (approachTitleEl && DATA.manifesto && DATA.manifesto.approachTitleMain) {
      approachTitleEl.textContent = '';
      approachTitleEl.appendChild(document.createTextNode(DATA.manifesto.approachTitleMain + ' '));
      approachTitleEl.appendChild(el('span', 'serif-accent', DATA.manifesto.approachTitleAccent || ''));
    }

    if (approachLineEl && DATA.manifesto) {
      approachLineEl.textContent = DATA.manifesto.approachLine || '';
    }

    if (chronoEl && DATA.chronology && DATA.chronology.length) {
      chronoEl.textContent = '';
      DATA.chronology.forEach(function (item) {
        var node = el('div', 'bio-node');
        node.appendChild(el('span', 'bio-year', item.year));
        node.appendChild(el('span', 'bio-text', item.text));
        chronoEl.appendChild(node);
      });
    }

    if (titleEl) titleEl.textContent = card.title;
    if (subEl) subEl.textContent = card.subtitle;

    if (statsEl) {
      statsEl.textContent = '';
      card.stats.forEach(function (st, idx) {
        var isOpen = idx === 0;
        var isYes = st.tone === 'full';
        var row = el('div', 'char-stat-row ' + (isYes ? 'is-full' : 'is-zero') + (isOpen ? ' is-open' : ''));
        var noteId = 'char-note-' + idx;

        var toggle = el('button', 'char-stat-toggle');
        toggle.type = 'button';
        toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        toggle.setAttribute('aria-controls', noteId);

        var top = el('div', 'char-stat-top');
        top.appendChild(el('span', 'char-stat-label', st.label));

        var right = el('span', 'char-stat-right');
        var verdictText = st.verdict || (isYes ? 'ДА' : 'НЕТ');
        right.appendChild(el('span', 'char-stat-verdict', verdictText));
        var plus = el('span', 'char-stat-plus', '+');
        plus.setAttribute('aria-hidden', 'true');
        right.appendChild(plus);
        top.appendChild(right);

        toggle.appendChild(top);

        var noteWrap = el('div', 'char-stat-note-wrap');
        noteWrap.id = noteId;
        noteWrap.hidden = !isOpen;
        noteWrap.appendChild(el('p', 'char-stat-note', st.note));

        toggle.addEventListener('click', function () {
          var nextOpen = noteWrap.hidden;
          noteWrap.hidden = !nextOpen;
          row.classList.toggle('is-open', nextOpen);
          toggle.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
        });

        row.appendChild(toggle);
        row.appendChild(noteWrap);
        statsEl.appendChild(row);
      });
    }

    if (reviewsEl && DATA.reviews && DATA.reviews.items && DATA.reviews.items.length) {
      var items = DATA.reviews.items;
      var activeQuote = 0;

      reviewsEl.textContent = '';

      var qHead = el('div', 'quote-stage-head');
      qHead.appendChild(el('h3', 'reviews-title', DATA.reviews.title || 'Что пишут клиенты после сдачи'));
      var qCounter = el('span', 'quote-stage-counter', '01 / ' + pad2(items.length));
      qHead.appendChild(qCounter);
      reviewsEl.appendChild(qHead);

      var qBlock = el('figure', 'quote-stage');
      var qBody = el('blockquote', 'quote-stage-body', items[0].quote);
      var qMeta = el('figcaption', 'quote-stage-meta');
      var qProj = el('span', 'quote-stage-project', items[0].project);
      var qCtx = el('span', 'quote-stage-context', items[0].context + ' · ' + items[0].channel);
      qMeta.appendChild(qProj);
      qMeta.appendChild(qCtx);
      qBlock.appendChild(qBody);
      qBlock.appendChild(qMeta);
      reviewsEl.appendChild(qBlock);

      var qControls = el('div', 'quote-stage-controls');
      var qTabs = el('div', 'quote-tabs');
      qTabs.setAttribute('role', 'tablist');
      qTabs.setAttribute('aria-label', 'Выбор отзыва');

      var tabButtons = [];
      function selectQuote(idx) {
        if (idx < 0) idx = items.length - 1;
        if (idx >= items.length) idx = 0;
        activeQuote = idx;
        var rev = items[activeQuote];
        qCounter.textContent = pad2(activeQuote + 1) + ' / ' + pad2(items.length);
        qBody.textContent = rev.quote;
        qProj.textContent = rev.project;
        qCtx.textContent = rev.context + ' · ' + rev.channel;
        tabButtons.forEach(function (tb, ti) {
          var isAct = ti === activeQuote;
          tb.classList.toggle('is-active', isAct);
          tb.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });
      }

      items.forEach(function (rev, idx) {
        var btn = el('button', 'quote-tab' + (idx === 0 ? ' is-active' : ''), rev.shortLabel || rev.project);
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
        btn.addEventListener('click', function () {
          selectQuote(idx);
        });
        tabButtons.push(btn);
        qTabs.appendChild(btn);
      });

      var qArrows = el('div', 'quote-arrows');
      var qPrev = el('button', 'quote-arrow-btn', '←');
      qPrev.type = 'button';
      qPrev.setAttribute('aria-label', 'Предыдущий отзыв');
      qPrev.addEventListener('click', function () { selectQuote(activeQuote - 1); });

      var qNext = el('button', 'quote-arrow-btn', '→');
      qNext.type = 'button';
      qNext.setAttribute('aria-label', 'Следующий отзыв');
      qNext.addEventListener('click', function () { selectQuote(activeQuote + 1); });

      qArrows.appendChild(qPrev);
      qArrows.appendChild(qNext);

      qControls.appendChild(qTabs);
      qControls.appendChild(qArrows);
      reviewsEl.appendChild(qControls);

      if (DATA.reviews.disclaimer) {
        reviewsEl.appendChild(el('p', 'reviews-disclaimer', DATA.reviews.disclaimer));
      }
    }
  }

  /* 7. Calm Formats Ledger */
  function renderFormats() {
    var list = document.getElementById('formats-list');
    if (!list) return;
    list.textContent = '';

    var budgetMap = {
      '01': 'b-small',
      '02': 'b-mid',
      '03': 'b-big'
    };

    DATA.formats.forEach(function (fmt) {
      var row = el('article', 'format-row');
      row.appendChild(el('span', 'format-num', fmt.num));

      var info = el('div', 'format-info');
      info.appendChild(el('h3', 'format-name', fmt.name));
      info.appendChild(el('p', 'format-desc', fmt.desc));
      row.appendChild(info);

      row.appendChild(el('span', 'format-term', fmt.term));
      row.appendChild(el('span', 'format-price', fmt.price));

      var btn = el('button', 'format-pick-btn', 'Выбрать →');
      btn.type = 'button';
      btn.addEventListener('click', function () {
        wizardState.budget = fmt.budgetId || budgetMap[fmt.num] || '';
        wizardState.step = 1;
        renderWizard();
        showToast('Выбран формат: ' + fmt.name);
        scrollToTarget('#brief');
      });
      row.appendChild(btn);

      list.appendChild(row);
    });
  }

  /* 8. Direct Contacts (Strictly MAX -> Telegram -> VK -> Email with Brand Inline SVGs) */
  function renderContacts() {
    var container = document.getElementById('direct-contacts');
    if (!container) return;
    container.textContent = '';

    getOrderedContacts().forEach(function (c) {
      var isEmail = c.id === 'email';
      var row = el(isEmail ? 'button' : 'a', 'direct-row' + (isEmail ? ' direct-row-btn' : ''));
      if (isEmail) {
        row.type = 'button';
        row.setAttribute('aria-label', 'Скопировать почту ' + c.value);
      } else {
        row.href = c.href;
        row.target = '_blank';
        row.rel = 'noopener noreferrer';
      }

      var iconBox = el('span', 'direct-icon-box');
      iconBox.appendChild(createSvg(c.id, 17));

      var main = el('div', 'direct-row-main');
      var labelRow = el('div', 'direct-label-row');
      labelRow.appendChild(el('span', 'direct-label', c.label));
      main.appendChild(labelRow);
      main.appendChild(el('span', 'direct-sub', c.id === 'max' ? c.note : c.value));

      row.appendChild(iconBox);
      row.appendChild(main);

      if (isEmail) {
        var statusPill = el('span', 'direct-row-status', 'Копировать');
        row.appendChild(statusPill);
        row.addEventListener('click', function () {
          copyText(c.value, function () {
            row.classList.add('is-copied');
            statusPill.textContent = 'Скопировано ✓';
            showToast('Почта ' + c.value + ' скопирована ✓');
            if (emailRowCopyTimer) clearTimeout(emailRowCopyTimer);
            emailRowCopyTimer = setTimeout(function () {
              row.classList.remove('is-copied');
              statusPill.textContent = 'Копировать';
            }, 2800);
          });
        });
      } else {
        var arrow = el('span', 'direct-arrow', '↗');
        arrow.setAttribute('aria-hidden', 'true');
        row.appendChild(arrow);
      }

      container.appendChild(row);
    });
  }

  /* 9. Interactive 4-Step Brief Wizard */
  var STEP_META = [
    { label: '01 Задача', heading: DATA.briefWizard.step1Title },
    { label: '02 Детали', heading: DATA.briefWizard.step2Title },
    { label: '03 Условия', heading: DATA.briefWizard.step3Title },
    { label: '04 Отправка', heading: DATA.briefWizard.step4Title }
  ];

  function buildBriefText() {
    var bw = DATA.briefWizard;
    var reasonLabels = wizardState.reasons.map(function (id) {
      var found = bw.reasons.find(function (r) { return r.id === id; });
      return found ? found.label : id;
    });
    var budgetObj = bw.budgets.find(function (b) { return b.id === wizardState.budget; });
    var timelineObj = bw.timelines.find(function (t) { return t.id === wizardState.timeline; });

    var lines = ['Добрый день, Иван! Пишу с ivanaidev.ru.'];
    if (reasonLabels.length) {
      lines.push('Тема: ' + reasonLabels.join(', '));
    }
    if (wizardState.details.trim()) {
      lines.push('Задача: ' + wizardState.details.trim());
    }
    if (budgetObj) {
      lines.push('Бюджет: ' + budgetObj.label);
    }
    if (timelineObj) {
      lines.push('Срок: ' + timelineObj.label);
    }
    return lines.join('\n');
  }

  function renderWizardProgress() {
    var bar = document.getElementById('wizard-progress');
    if (!bar) return;
    bar.textContent = '';

    STEP_META.forEach(function (meta, idx) {
      var num = idx + 1;
      var seg = el('button', 'progress-seg');
      seg.type = 'button';
      seg.setAttribute('role', 'tab');
      seg.setAttribute('aria-selected', wizardState.step === num ? 'true' : 'false');
      if (num === wizardState.step) seg.classList.add('is-active');
      if (num < wizardState.step || (num <= wizardState.maxReached && num !== wizardState.step)) {
        seg.classList.add('is-done');
      }
      seg.disabled = num > wizardState.maxReached;

      seg.appendChild(el('span', 'progress-seg-bar'));
      seg.appendChild(el('span', 'progress-seg-lbl', meta.label));
      seg.addEventListener('click', function () {
        if (num <= wizardState.maxReached) {
          wizardState.step = num;
          renderWizard();
        }
      });
      bar.appendChild(seg);
    });
  }

  function renderWizard() {
    var bw = DATA.briefWizard;
    var stepLabel = document.getElementById('wizard-step-label');
    var headingEl = document.getElementById('wizard-heading');
    var subEl = document.getElementById('wizard-sub');
    var bodyEl = document.getElementById('wizard-body');
    var backBtn = document.getElementById('wizard-back');
    var nextBtn = document.getElementById('wizard-next');

    if (!bodyEl) return;

    if (wizardState.step > wizardState.maxReached) {
      wizardState.maxReached = wizardState.step;
    }

    if (stepLabel) stepLabel.textContent = 'Шаг ' + wizardState.step + ' из 4';
    if (headingEl) headingEl.textContent = STEP_META[wizardState.step - 1].heading;
    if (subEl) {
      if (wizardState.step === 4) {
        subEl.textContent = 'Проверьте текст и выберите удобный мессенджер.';
        subEl.hidden = false;
      } else {
        subEl.textContent = '';
        subEl.hidden = true;
      }
    }

    renderWizardProgress();
    bodyEl.textContent = '';

    if (wizardState.step === 1) {
      var grid = el('div', 'pill-grid');
      bw.reasons.forEach(function (r) {
        var selected = wizardState.reasons.indexOf(r.id) !== -1;
        var pill = el('button', 'choice-pill' + (selected ? ' is-selected' : ''));
        pill.type = 'button';
        pill.setAttribute('aria-pressed', selected ? 'true' : 'false');
        pill.appendChild(el('span', '', r.label));

        pill.addEventListener('click', function () {
          var pos = wizardState.reasons.indexOf(r.id);
          if (pos === -1) {
            wizardState.reasons.push(r.id);
          } else {
            wizardState.reasons.splice(pos, 1);
          }
          renderWizard();
        });
        grid.appendChild(pill);
      });
      bodyEl.appendChild(grid);
      bodyEl.appendChild(el('p', 'wizard-hint', 'Можно выбрать один или несколько вариантов — или сразу нажать «Дальше».'));
    } else if (wizardState.step === 2) {
      var wrap = el('div', 'wizard-textarea-wrap');
      var ta = document.createElement('textarea');
      ta.className = 'wizard-textarea';
      ta.id = 'wizard-details-input';
      ta.placeholder = bw.step2Placeholder;
      ta.value = wizardState.details;
      ta.maxLength = 1200;
      ta.setAttribute('aria-keyshortcuts', 'Control+Enter Meta+Enter');

      var meta = el('div', 'wizard-textarea-meta');
      var countEl = el('span', '', wizardState.details.length + ' / 1200');
      meta.appendChild(el('span', '', 'Пара предложений достаточно — остальное уточним в чате'));
      meta.appendChild(countEl);

      ta.addEventListener('input', function () {
        wizardState.details = ta.value;
        countEl.textContent = wizardState.details.length + ' / 1200';
      });
      ta.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          wizardState.step = 3;
          if (wizardState.step > wizardState.maxReached) {
            wizardState.maxReached = wizardState.step;
          }
          renderWizard();
        }
      });

      wrap.appendChild(ta);
      wrap.appendChild(meta);
      bodyEl.appendChild(wrap);
    } else if (wizardState.step === 3) {
      var bGroup = el('div', 'wizard-group');
      bGroup.appendChild(el('span', 'wizard-group-label', 'Ориентир бюджета'));
      var bGrid = el('div', 'pill-grid');
      bw.budgets.forEach(function (b) {
        var isSel = wizardState.budget === b.id;
        var pill = el('button', 'choice-pill' + (isSel ? ' is-selected' : ''));
        pill.type = 'button';
        pill.setAttribute('aria-pressed', isSel ? 'true' : 'false');
        pill.appendChild(el('span', '', b.label));
        pill.addEventListener('click', function () {
          wizardState.budget = isSel ? '' : b.id;
          renderWizard();
        });
        bGrid.appendChild(pill);
      });
      bGroup.appendChild(bGrid);
      bodyEl.appendChild(bGroup);

      var tGroup = el('div', 'wizard-group');
      tGroup.appendChild(el('span', 'wizard-group-label', 'Желаемый срок'));
      var tGrid = el('div', 'pill-grid');
      bw.timelines.forEach(function (t) {
        var isSel = wizardState.timeline === t.id;
        var pill = el('button', 'choice-pill' + (isSel ? ' is-selected' : ''));
        pill.type = 'button';
        pill.setAttribute('aria-pressed', isSel ? 'true' : 'false');
        pill.appendChild(el('span', '', t.label));
        pill.addEventListener('click', function () {
          wizardState.timeline = isSel ? '' : t.id;
          renderWizard();
        });
        tGrid.appendChild(pill);
      });
      tGroup.appendChild(tGrid);
      bodyEl.appendChild(tGroup);
    } else {
      var msgText = buildBriefText();
      bodyEl.appendChild(el('div', 'wizard-preview-box', msgText));

      var sendGrid = el('div', 'wizard-send-grid');

      var maxContact = DATA.contacts.find(function (c) { return c.id === 'max'; });
      if (maxContact) {
        var maxBtn = el('a', 'btn-copy-brief btn-max-combo');
        maxBtn.id = 'wizard-max-btn';
        maxBtn.href = maxContact.href;
        maxBtn.target = '_blank';
        maxBtn.rel = 'noopener noreferrer';
        maxBtn.appendChild(createSvg('max', 16));
        maxBtn.appendChild(el('span', '', 'Скопировать и открыть MAX ↗'));

        maxBtn.addEventListener('click', function () {
          copyText(msgText, function () {
            maxBtn.classList.add('is-copied');
            maxBtn.textContent = '';
            maxBtn.appendChild(createSvg('check', 16));
            maxBtn.appendChild(el('span', '', 'Скопировано — вставьте в чат ✓'));
            showToast('Текст скопирован — вставьте его в чат MAX ✓');
          });
        });
        sendGrid.appendChild(maxBtn);
      }

      var tgContact = DATA.contacts.find(function (c) { return c.id === 'telegram'; });
      if (tgContact) {
        var tgBtn = el('a', 'btn-channel btn-tg-combo');
        tgBtn.id = 'wizard-tg-btn';
        tgBtn.href = tgContact.href + '?text=' + encodeURIComponent(msgText);
        tgBtn.target = '_blank';
        tgBtn.rel = 'noopener noreferrer';
        tgBtn.appendChild(createSvg('telegram', 16));
        tgBtn.appendChild(el('span', '', 'Отправить в Telegram ↗'));
        sendGrid.appendChild(tgBtn);
      }

      var copyBtn = el('button', 'btn-copy-secondary', 'Копировать текст');
      copyBtn.type = 'button';
      copyBtn.id = 'wizard-copy-btn';
      copyBtn.addEventListener('click', function () {
        copyText(msgText, function () {
          copyBtn.classList.add('is-copied');
          copyBtn.textContent = 'Скопировано ✓';
          showToast('Текст брифа скопирован ✓');
          if (copyTimer) clearTimeout(copyTimer);
          copyTimer = setTimeout(function () {
            copyBtn.classList.remove('is-copied');
            copyBtn.textContent = 'Копировать текст';
          }, 3200);
        });
      });
      sendGrid.appendChild(copyBtn);

      bodyEl.appendChild(sendGrid);
    }

    if (backBtn) {
      backBtn.disabled = wizardState.step === 1;
    }

    if (nextBtn) {
      nextBtn.textContent = '';
      if (wizardState.step < 4) {
        nextBtn.appendChild(el('span', '', 'Дальше'));
        nextBtn.appendChild(el('span', '', '→'));
      } else {
        nextBtn.appendChild(el('span', '', 'Собрать заново'));
        nextBtn.appendChild(el('span', '', '↺'));
      }
    }
  }

  function initWizard() {
    var backBtn = document.getElementById('wizard-back');
    var nextBtn = document.getElementById('wizard-next');

    if (backBtn) {
      backBtn.addEventListener('click', function () {
        if (wizardState.step > 1) {
          wizardState.step -= 1;
          renderWizard();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (wizardState.step < 4) {
          wizardState.step += 1;
          if (wizardState.step > wizardState.maxReached) {
            wizardState.maxReached = wizardState.step;
          }
          renderWizard();
        } else {
          wizardState.step = 1;
          wizardState.maxReached = 1;
          wizardState.reasons = [];
          wizardState.details = '';
          wizardState.budget = '';
          wizardState.timeline = '';
          renderWizard();
        }
      });
    }

    renderWizard();
  }

  /* 10. Case Study Modal */
  function openModal(project, triggerEl, startIndex) {
    var modal = document.getElementById('case-modal');
    if (!modal || !project) return;

    var len = (project.gallery && project.gallery.length) ? project.gallery.length : 1;
    var safeIndex = typeof startIndex === 'number' && startIndex >= 0 && startIndex < len ? startIndex : 0;

    modalState.project = project;
    modalState.index = safeIndex;
    modalState.lastFocus = triggerEl || document.activeElement;

    var idx = DATA.projects.findIndex(function (p) { return p.id === project.id; });
    var metaEl = document.getElementById('modal-meta');
    var liveTop = document.getElementById('modal-live-top');
    var liveBottom = document.getElementById('modal-live-bottom');
    var titleEl = document.getElementById('modal-title');
    var hvEl = document.getElementById('modal-human-value');
    var sumEl = document.getElementById('modal-summary');
    var metricsEl = document.getElementById('modal-metrics');
    var decisionsBlock = document.getElementById('modal-decisions-block');
    var decisionsEl = document.getElementById('modal-decisions');
    var detailsEl = document.getElementById('modal-details');
    var roleEl = document.getElementById('modal-role');
    var stackEl = document.getElementById('modal-stack');

    if (metaEl) metaEl.textContent = pad2(idx + 1) + ' · ' + project.tag + ' · ' + project.year;
    if (titleEl) titleEl.textContent = project.title;
    if (hvEl) hvEl.textContent = project.humanValue;
    if (sumEl) sumEl.textContent = project.summary;
    if (roleEl) roleEl.textContent = project.role;

    var stageWrapEl = document.getElementById('modal-stage');
    if (stageWrapEl) {
      stageWrapEl.classList.toggle('is-framed', project.mediaFit === 'contain');
      stageWrapEl.classList.toggle('is-plate', project.mediaFit === 'plate');
    }

    if (liveTop) {
      if (project.liveUrl) {
        liveTop.href = project.liveUrl;
        liveTop.textContent = project.liveLabel || 'Открыть сайт ↗';
        liveTop.hidden = false;
      } else {
        liveTop.hidden = true;
      }
    }

    if (liveBottom) {
      if (project.liveUrl) {
        liveBottom.href = project.liveUrl;
        liveBottom.textContent = project.liveLabel || 'Открыть сайт ↗';
        liveBottom.hidden = false;
      } else {
        liveBottom.hidden = true;
      }
    }

    if (metricsEl) {
      metricsEl.textContent = '';
      project.metrics.forEach(function (m) {
        var cell = el('div', 'modal-metric');
        cell.appendChild(el('span', 'modal-metric-val', m.value));
        cell.appendChild(el('span', 'modal-metric-lbl', m.label));
        metricsEl.appendChild(cell);
      });
    }

    if (decisionsBlock && decisionsEl) {
      decisionsEl.textContent = '';
      if (project.decisions && project.decisions.length) {
        decisionsBlock.hidden = false;
        project.decisions.forEach(function (dec, dIdx) {
          var row = el('div', 'decision-row');
          row.appendChild(el('span', 'decision-idx', pad2(dIdx + 1)));
          row.appendChild(el('div', 'decision-fork', dec.fork));
          row.appendChild(el('div', 'decision-choice', dec.choice));
          decisionsEl.appendChild(row);
        });
      } else {
        decisionsBlock.hidden = true;
      }
    }

    if (detailsEl) {
      detailsEl.textContent = '';
      project.details.forEach(function (d) {
        detailsEl.appendChild(el('li', '', d));
      });
    }

    if (stackEl) {
      stackEl.textContent = (project.stack || []).join(' · ');
    }

    updateModalGallery();

    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (lenisInstance) lenisInstance.stop();

    var backdropEl = document.getElementById('modal-backdrop');
    var dialogEl = modal.querySelector('.modal-dialog');
    if (hasGSAP && !prefersReduced && backdropEl && dialogEl) {
      modal.classList.remove('is-css-open');
      window.gsap.killTweensOf([backdropEl, dialogEl]);
      window.gsap.fromTo(backdropEl,
        { opacity: 0 },
        { opacity: 1, duration: 0.24, ease: 'power2.out', clearProps: 'opacity' }
      );
      window.gsap.fromTo(dialogEl,
        { opacity: 0, y: 20, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.34, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    } else if (!prefersReduced) {
      modal.classList.remove('is-css-open');
      void modal.offsetWidth;
      modal.classList.add('is-css-open');
    }

    var scrollBox = modal.querySelector('.modal-scroll');
    if (scrollBox) scrollBox.scrollTop = 0;

    var closeBtn = document.getElementById('modal-close');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function updateModalGallery() {
    var project = modalState.project;
    if (!project || !project.gallery || !project.gallery.length) return;

    var len = project.gallery.length;
    if (modalState.index < 0) modalState.index = len - 1;
    if (modalState.index >= len) modalState.index = 0;

    var item = project.gallery[modalState.index];
    var stageImg = document.getElementById('modal-stage-img');
    var captionEl = document.getElementById('modal-caption');
    var counterEl = document.getElementById('modal-counter');
    var prevBtn = document.getElementById('modal-prev');
    var nextBtn = document.getElementById('modal-next');
    var thumbsEl = document.getElementById('modal-thumbs');

    if (stageImg) {
      stageImg.style.opacity = '0.45';
      stageImg.onload = function () {
        stageImg.style.opacity = '1';
        stageImg.onload = null;
        stageImg.onerror = null;
      };
      stageImg.onerror = function () {
        stageImg.style.opacity = '1';
        stageImg.onload = null;
        stageImg.onerror = null;
      };
      stageImg.src = item.src;
      stageImg.alt = item.caption || project.title;
      if (stageImg.complete) {
        stageImg.style.opacity = '1';
        stageImg.onload = null;
        stageImg.onerror = null;
      }
    }
    if (captionEl) captionEl.textContent = item.caption || '';
    if (counterEl) counterEl.textContent = (modalState.index + 1) + ' / ' + len;
    if (prevBtn) prevBtn.hidden = len <= 1;
    if (nextBtn) nextBtn.hidden = len <= 1;

    if (thumbsEl) {
      thumbsEl.textContent = '';
      thumbsEl.style.display = len > 1 ? 'flex' : 'none';
      if (len > 1) {
        var activeThumb = null;
        project.gallery.forEach(function (g, i) {
          var pre = new Image();
          pre.src = g.src;
          var tBtn = el('button', 'modal-thumb' + (i === modalState.index ? ' is-active' : ''));
          tBtn.type = 'button';
          tBtn.setAttribute('aria-label', 'Кадр ' + (i + 1) + ': ' + (g.caption || project.title));
          var tImg = document.createElement('img');
          tImg.src = g.src;
          tImg.alt = '';
          tImg.width = 96;
          tImg.height = 60;
          tImg.loading = 'eager';
          tImg.decoding = 'sync';
          tBtn.appendChild(tImg);
          tBtn.addEventListener('click', function () {
            modalState.index = i;
            updateModalGallery();
          });
          if (i === modalState.index) activeThumb = tBtn;
          thumbsEl.appendChild(tBtn);
        });
        if (activeThumb && typeof activeThumb.scrollIntoView === 'function') {
          activeThumb.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', inline: 'nearest', block: 'nearest' });
        }
      }
    }
  }

  function getModalFocusable() {
    var dialog = document.querySelector('#case-modal .modal-dialog');
    if (!dialog) return [];
    var selector = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.prototype.slice.call(dialog.querySelectorAll(selector)).filter(function (node) {
      if (node.hidden || node.closest('[hidden]')) return false;
      var style = window.getComputedStyle(node);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      return node.offsetParent !== null || node.getClientRects().length > 0;
    });
  }

  function closeModal() {
    var modal = document.getElementById('case-modal');
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-css-open');
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lenisInstance) lenisInstance.start();
    if (modalState.lastFocus && typeof modalState.lastFocus.focus === 'function') {
      modalState.lastFocus.focus({ preventScroll: true });
    }
    modalState.project = null;
  }

  function initModal() {
    var backdrop = document.getElementById('modal-backdrop');
    var closeBtn = document.getElementById('modal-close');
    var prevBtn = document.getElementById('modal-prev');
    var nextBtn = document.getElementById('modal-next');
    var discussBtn = document.getElementById('modal-discuss-btn');
    var stageEl = document.querySelector('.modal-stage');

    if (backdrop) backdrop.addEventListener('click', closeModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        modalState.index -= 1;
        updateModalGallery();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        modalState.index += 1;
        updateModalGallery();
      });
    }
    if (stageEl) {
      var touchStartX = 0;
      var touchStartY = 0;
      var touchTracking = false;

      stageEl.addEventListener('touchstart', function (e) {
        if (!modalState.project || !modalState.project.gallery || modalState.project.gallery.length <= 1) return;
        if (!e.touches || e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchTracking = true;
      }, { passive: true });

      stageEl.addEventListener('touchend', function (e) {
        if (!touchTracking || !e.changedTouches || !e.changedTouches.length) return;
        touchTracking = false;
        var dx = e.changedTouches[0].clientX - touchStartX;
        var dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          modalState.index += dx < 0 ? 1 : -1;
          updateModalGallery();
        }
      }, { passive: true });

      stageEl.addEventListener('touchcancel', function () {
        touchTracking = false;
      }, { passive: true });
    }

    if (discussBtn) {
      discussBtn.addEventListener('click', function () {
        var proj = modalState.project;
        closeModal();
        if (proj) {
          wizardState.details = 'Интересна система, похожая на «' + proj.title + '». ';
          var mapReason = {
            zamenii: 'ai-agent',
            'mexc-algo': 'algo-system',
            fizroom: 'bot-sbp',
            'light-industrial': 'automation',
            'archeage-shtab': 'algo-system',
            'buro-104': 'algo-system',
            checkbeget: 'audit',
            'airtable-crm': 'automation',
            rinavision: 'algo-system'
          };
          wizardState.reasons = mapReason[proj.id] ? [mapReason[proj.id]] : [];
          wizardState.step = 1;
          if (wizardState.maxReached < 1) wizardState.maxReached = 1;
          renderWizard();
        }
        scrollToTarget('#brief');
      });
    }

    document.addEventListener('keydown', function (e) {
      var modal = document.getElementById('case-modal');
      if (e.key === 'Escape') {
        if (modal && !modal.hidden) {
          closeModal();
        } else if (guideState.open) {
          setGuideOpen(false);
        } else {
          closeMobileMenu();
        }
      } else if (modal && !modal.hidden) {
        if (e.key === 'Tab') {
          var focusable = getModalFocusable();
          if (!focusable.length) {
            e.preventDefault();
            return;
          }
          var first = focusable[0];
          var last = focusable[focusable.length - 1];
          var active = document.activeElement;
          var dialog = modal.querySelector('.modal-dialog');
          if (!dialog || !dialog.contains(active)) {
            e.preventDefault();
            (e.shiftKey ? last : first).focus({ preventScroll: true });
          } else if (e.shiftKey && active === first) {
            e.preventDefault();
            last.focus({ preventScroll: true });
          } else if (!e.shiftKey && active === last) {
            e.preventDefault();
            first.focus({ preventScroll: true });
          }
        } else if (e.key === 'ArrowRight') {
          modalState.index += 1;
          updateModalGallery();
        } else if (e.key === 'ArrowLeft') {
          modalState.index -= 1;
          updateModalGallery();
        }
      }
    });
  }

  /* 11. Upgraded «Гид-Иван» Companion (Hero Auto-Hide, 4 Q&A Chips, Auto-Ready Local Audio) */
  function getActiveGuideItem() {
    if (guideState.activeChip && DATA.guideChips) {
      var chip = DATA.guideChips.find(function (c) { return c.id === guideState.activeChip; });
      if (chip) return chip;
    }
    var lines = DATA.guideLines || [];
    return lines[guideState.index] || null;
  }

  function syncAudioUI(isPlaying) {
    var widget = document.getElementById('guide-widget');
    var playIcon = document.querySelector('.guide-audio-icon-play');
    var pauseIcon = document.querySelector('.guide-audio-icon-pause');
    var label = document.getElementById('guide-audio-label');
    var btn = document.getElementById('guide-audio-btn');

    if (widget) widget.classList.toggle('is-audio-playing', Boolean(isPlaying));
    if (playIcon) playIcon.hidden = Boolean(isPlaying);
    if (pauseIcon) pauseIcon.hidden = !isPlaying;
    if (label) label.textContent = isPlaying ? 'Пауза' : 'Слушать';
    if (btn) btn.setAttribute('aria-label', isPlaying ? 'Поставить на паузу' : 'Слушать комментарий');
  }

  function stopGuideAudio() {
    if (audioCtrl.el) {
      try {
        audioCtrl.el.pause();
        audioCtrl.el.currentTime = 0;
      } catch (err) {
        /* ignore */
      }
    }
    syncAudioUI(false);
  }

  function ensureAudioElement() {
    if (!audioCtrl.ready) return null;
    if (!audioCtrl.el) {
      audioCtrl.el = new window.Audio();
      audioCtrl.el.preload = 'none';
      audioCtrl.el.addEventListener('play', function () { syncAudioUI(true); });
      audioCtrl.el.addEventListener('pause', function () { syncAudioUI(false); });
      audioCtrl.el.addEventListener('ended', function () { syncAudioUI(false); });
      audioCtrl.el.addEventListener('error', function () { syncAudioUI(false); });
    }
    return audioCtrl.el;
  }

  function renderGuideChips() {
    var wrap = document.getElementById('guide-chips');
    if (!wrap) return;
    var chips = DATA.guideChips || [];

    if (!wrap.children.length) {
      chips.forEach(function (chip) {
        var btn = el('button', 'guide-chip', chip.label);
        btn.type = 'button';
        btn.dataset.chipId = chip.id;
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          guideState.manual = true;
          guideState.activeChip = chip.id;
          stopGuideAudio();
          renderGuide();
        });
        wrap.appendChild(btn);
      });
    }

    Array.prototype.slice.call(wrap.children).forEach(function (btn) {
      var isAct = guideState.activeChip === btn.dataset.chipId;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
  }

  function renderGuide() {
    var lines = DATA.guideLines || [];
    var item = getActiveGuideItem();
    if (!item) return;

    var titlePill = document.getElementById('guide-title-pill');
    var cardTitle = document.getElementById('guide-card-title');
    var cardQuote = document.getElementById('guide-card-quote');
    var cardIdx = document.getElementById('guide-card-index');
    var audioBtn = document.getElementById('guide-audio-btn');
    var footerNote = document.getElementById('guide-footer-note');

    if (titlePill) titlePill.textContent = item.title;
    if (cardTitle) cardTitle.textContent = item.title;
    if (cardQuote) cardQuote.textContent = item.quote;
    if (cardIdx) {
      cardIdx.textContent = guideState.activeChip
        ? 'FAQ'
        : ((guideState.index + 1) + '/' + lines.length);
    }

    if (audioBtn) audioBtn.hidden = !(audioCtrl.ready && Boolean(item.audioId));
    if (footerNote) footerNote.hidden = audioCtrl.ready;

    renderGuideChips();
  }

  function setGuideOpen(isOpen) {
    guideState.open = isOpen;
    if (!isOpen) {
      guideState.manual = false;
      guideState.activeChip = null;
      stopGuideAudio();
      renderGuide();
    }
    var card = document.getElementById('guide-card');
    var toggle = document.getElementById('guide-toggle');
    if (card) card.hidden = !isOpen;
    if (toggle) toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (syncGuideVisibilityFn) syncGuideVisibilityFn();
  }

  function initGuide() {
    var widget = document.getElementById('guide-widget');
    var toggle = document.getElementById('guide-toggle');
    var closeBtn = document.getElementById('guide-close');
    var prevBtn = document.getElementById('guide-prev');
    var nextBtn = document.getElementById('guide-next');
    var audioBtn = document.getElementById('guide-audio-btn');
    var heroEl = document.getElementById('hero');
    var lines = DATA.guideLines || [];

    syncGuideVisibilityFn = function () {
      if (!widget) return;
      var heroHeight = heroEl ? heroEl.offsetHeight : 650;
      var threshold = Math.min(heroHeight * 0.55, 360);
      var shouldHide = window.scrollY < threshold && !guideState.open;
      widget.classList.toggle('is-hero-hidden', shouldHide);
    };

    renderGuide();
    syncAudioUI(false);
    syncGuideVisibilityFn();
    window.addEventListener('scroll', syncGuideVisibilityFn, { passive: true });
    window.addEventListener('resize', syncGuideVisibilityFn, { passive: true });

    if (toggle) {
      toggle.addEventListener('click', function () {
        setGuideOpen(!guideState.open);
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        setGuideOpen(false);
      });
    }
    document.addEventListener('click', function (e) {
      if (!guideState.open || !widget) return;
      if (!widget.contains(e.target)) {
        setGuideOpen(false);
      }
    });
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        guideState.manual = true;
        guideState.activeChip = null;
        stopGuideAudio();
        guideState.index = (guideState.index - 1 + lines.length) % lines.length;
        renderGuide();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        guideState.manual = true;
        guideState.activeChip = null;
        stopGuideAudio();
        guideState.index = (guideState.index + 1) % lines.length;
        renderGuide();
      });
    }
    if (audioBtn) {
      audioBtn.addEventListener('click', function () {
        if (!audioCtrl.ready) return;
        var item = getActiveGuideItem();
        if (!item || !item.audioId) return;
        var audio = ensureAudioElement();
        if (!audio) return;

        var src = audioCtrl.basePath + item.audioId + '.mp3';
        if (audioCtrl.currentId !== item.audioId) {
          audioCtrl.currentId = item.audioId;
          audio.src = src;
        }
        if (audio.paused) {
          var p = audio.play();
          if (p && typeof p.catch === 'function') {
            p.catch(function () { syncAudioUI(false); });
          }
        } else {
          audio.pause();
        }
      });
    }

    if ('IntersectionObserver' in window) {
      var sectionTargets = document.querySelectorAll('[data-guide-section]');
      var observer = new IntersectionObserver(function (entries) {
        if (guideState.manual || guideState.activeChip) return;
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var key = entry.target.getAttribute('data-guide-section');
            var foundIdx = lines.findIndex(function (l) { return l.section === key; });
            if (foundIdx !== -1 && foundIdx !== guideState.index) {
              guideState.index = foundIdx;
              renderGuide();
            }
          }
        });
      }, { rootMargin: '-32% 0px -48% 0px', threshold: 0.01 });

      sectionTargets.forEach(function (t) { observer.observe(t); });
    }
  }

  /* 12. Header Morph, Scroll Vernier Line, Mobile Drawer, Anchors & Footer Copy */
  function closeMobileMenu() {
    var nav = document.getElementById('mobile-nav');
    var btn = document.getElementById('menu-toggle');
    if (!nav || !btn) return;
    nav.classList.remove('is-open');
    nav.setAttribute('aria-hidden', 'true');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Открыть меню');
    document.body.classList.remove('menu-open');
    if (lenisInstance) lenisInstance.start();
  }

  function initHeaderAndNav() {
    var header = document.getElementById('site-header');
    var progressEl = document.getElementById('scroll-progress');
    var toggle = document.getElementById('menu-toggle');
    var mobileNav = document.getElementById('mobile-nav');

    syncScrollProgressFn = function () {
      if (header) {
        header.classList.toggle('is-scrolled', window.scrollY > 40);
      }
      if (progressEl) {
        var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        var ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
        progressEl.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      }
    };
    syncScrollProgressFn();
    window.addEventListener('scroll', syncScrollProgressFn, { passive: true });
    window.addEventListener('resize', syncScrollProgressFn, { passive: true });

    if (toggle && mobileNav) {
      toggle.addEventListener('click', function () {
        var expanded = toggle.getAttribute('aria-expanded') === 'true';
        if (expanded) {
          closeMobileMenu();
        } else {
          mobileNav.scrollTop = 0;
          mobileNav.classList.add('is-open');
          mobileNav.setAttribute('aria-hidden', 'false');
          toggle.setAttribute('aria-expanded', 'true');
          toggle.setAttribute('aria-label', 'Закрыть меню');
          document.body.classList.add('menu-open');
          if (lenisInstance) lenisInstance.stop();
        }
      });
    }

    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        var href = anchor.getAttribute('href');
        if (!href || href === '#' || href.length < 2) return;
        var target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        closeMobileMenu();
        scrollToTarget(target);
      });
    });

    /* Active nav tracking */
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav .nav-link'));
    if ('IntersectionObserver' in window && navLinks.length) {
      var trackedIds = ['hero', 'manifesto', 'systems', 'archive', 'approach', 'formats', 'brief'];
      var sections = trackedIds.map(function (id) {
        return document.getElementById(id);
      }).filter(Boolean);

      var navObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = '#' + entry.target.id;
            navLinks.forEach(function (l) {
              l.classList.toggle('is-active', l.getAttribute('href') === id);
            });
          }
        });
      }, { rootMargin: '-35% 0px -55% 0px' });

      sections.forEach(function (sec) { navObs.observe(sec); });
    }

    /* Footer copy email with inline spinning @ preserved via DOM nodes */
    var copyBtn = document.getElementById('copy-email-btn');
    var emailText = document.getElementById('footer-email-text');
    var footerBadge = document.getElementById('footer-copy-badge');
    var emailContact = DATA.contacts.find(function (c) { return c.id === 'email'; });
    var emailValue = emailContact ? emailContact.value : 'hi@ivanaidev.ru';
    if (emailText) {
      var parts = emailValue.split('@');
      emailText.textContent = '';
      if (parts.length === 2) {
        emailText.appendChild(document.createTextNode(parts[0]));
        var atSpan = el('span', 'email-at', '@');
        atSpan.setAttribute('aria-hidden', 'true');
        emailText.appendChild(atSpan);
        emailText.appendChild(document.createTextNode(parts[1]));
      } else {
        emailText.textContent = emailValue;
      }
    }
    if (copyBtn) {
      copyBtn.setAttribute('aria-label', 'Скопировать ' + emailValue);
      copyBtn.addEventListener('click', function () {
        copyText(emailValue, function () {
          copyBtn.classList.add('is-copied');
          if (footerBadge) footerBadge.textContent = 'Скопировано ✓';
          showToast('Почта ' + emailValue + ' скопирована ✓');
          if (footerCopyTimer) clearTimeout(footerCopyTimer);
          footerCopyTimer = setTimeout(function () {
            copyBtn.classList.remove('is-copied');
            if (footerBadge) footerBadge.textContent = 'Копировать';
          }, 2800);
        });
      });
    }

    /* Magnetic CTA feel (desktop pointer only) */
    if (!prefersReduced && canHover && hasGSAP) {
      document.querySelectorAll('[data-magnetic]').forEach(function (btn) {
        btn.addEventListener('pointermove', function (e) {
          var rect = btn.getBoundingClientRect();
          var relX = e.clientX - rect.left - rect.width / 2;
          var relY = e.clientY - rect.top - rect.height / 2;
          window.gsap.to(btn, { x: relX * 0.16, y: relY * 0.2, duration: 0.35, ease: 'power3.out' });
        });
        btn.addEventListener('pointerleave', function () {
          window.gsap.to(btn, { x: 0, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.5)' });
        });
      });
    }
  }

  /* 13. Seamless Offscreen-Paused Wave Marquee (exact measured periodicity!) */
  function initWaveMarquee() {
    var band = document.getElementById('wave-marquee');
    var tpDesk = document.getElementById('wave-textpath-desktop');
    var tpMob = document.getElementById('wave-textpath-mobile');
    var pathDesk = document.getElementById('wave-path-desktop');
    var pathMob = document.getElementById('wave-path-mobile');
    if (!tpDesk && !tpMob) return;

    var UNIT = 'ИИ-АССИСТЕНТ В MAX И TELEGRAM · ЗАПИСЬ И ОПЛАТА ПО СБП · ГЕНЕРАЦИЯ PDF ИЗ ТАБЛИЦ · СВЯЗКА С CRM · ВЕБ-СЕРВИСЫ\u00A0\u00A0✦\u00A0\u00A0';
    var COPIES = 3;
    var repeated = UNIT + UNIT + UNIT;

    if (tpDesk) tpDesk.textContent = repeated;
    if (tpMob) tpMob.textContent = repeated;

    if (prefersReduced) return;

    var deskState = { tp: tpDesk, path: pathDesk, period: 1850, offset: 0, speed: 0.9 };
    var mobState = { tp: tpMob, path: pathMob, period: 1450, offset: 0, speed: 0.65 };

    function measureTrack(st) {
      if (!st.tp) return;
      var total = 0;
      try {
        total = st.tp.getComputedTextLength();
      } catch (err) {
        total = 0;
      }
      if (total && isFinite(total) && total > 100) {
        st.period = total / COPIES;
      } else if (st.path && typeof st.path.getTotalLength === 'function') {
        st.period = st.path.getTotalLength();
      }
    }

    function measureAll() {
      measureTrack(deskState);
      measureTrack(mobState);
    }

    measureAll();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measureAll);
    }
    window.addEventListener('load', measureAll);
    window.addEventListener('resize', measureAll, { passive: true });

    var scrollVelocity = 0;
    var lastScrollY = window.scrollY;
    window.addEventListener('scroll', function () {
      var cur = window.scrollY;
      var delta = cur - lastScrollY;
      lastScrollY = cur;
      scrollVelocity = Math.max(-5.5, Math.min(5.5, delta * 0.085));
    }, { passive: true });

    var isWaveVisible = true;
    var rafId = null;

    function advance(st, vel) {
      if (!st.tp || !st.period) return;
      st.offset -= (st.speed + vel);
      while (st.offset <= -st.period) st.offset += st.period;
      while (st.offset > 0) st.offset -= st.period;
      st.tp.setAttribute('startOffset', st.offset.toFixed(1));
    }

    function tick() {
      rafId = null;
      if (!isWaveVisible || document.hidden) return;
      advance(deskState, scrollVelocity);
      advance(mobState, scrollVelocity * 0.72);
      scrollVelocity *= 0.9;
      if (Math.abs(scrollVelocity) < 0.01) scrollVelocity = 0;
      rafId = window.requestAnimationFrame(tick);
    }

    function startWave() {
      if (rafId === null && isWaveVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function stopWave() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    if ('IntersectionObserver' in window && band) {
      var waveObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          isWaveVisible = entry.isIntersecting;
          if (isWaveVisible) {
            measureAll();
            startWave();
          } else {
            stopWave();
          }
        });
      }, { rootMargin: '60px 0px 60px 0px', threshold: 0 });
      waveObs.observe(band);
    } else {
      startWave();
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopWave();
      } else {
        startWave();
      }
    });
  }

  /* 14. Lenis + GSAP + ScrollTrigger Integration */
  function initMotion() {
    if (!prefersReduced && window.Lenis) {
      lenisInstance = new window.Lenis({
        duration: 1.05,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        smoothWheel: true,
        touchMultiplier: 1.5
      });

      lenisInstance.on('scroll', function () {
        if (syncScrollProgressFn) syncScrollProgressFn();
        if (syncGuideVisibilityFn) syncGuideVisibilityFn();
        if (hasGSAP) window.ScrollTrigger.update();
      });

      if (hasGSAP) {
        window.gsap.ticker.add(function (time) {
          lenisInstance.raf(time * 1000);
        });
        window.gsap.ticker.lagSmoothing(0);
      } else {
        function rafLoop(time) {
          lenisInstance.raf(time);
          window.requestAnimationFrame(rafLoop);
        }
        window.requestAnimationFrame(rafLoop);
      }
    }

    if (!hasGSAP) return;
    window.gsap.registerPlugin(window.ScrollTrigger);

    if (prefersReduced) return;

    var gsap = window.gsap;
    var ST = window.ScrollTrigger;

    /* Subtle hero arrival (never stuck invisible) */
    gsap.fromTo('.hero-copy > *',
      { y: 18, opacity: 0.92 },
      { y: 0, opacity: 1, duration: 0.85, stagger: 0.07, ease: 'power4.out', clearProps: 'transform,opacity' }
    );

    /* Hero portrait scrub parallax */
    var heroPortWrap = document.getElementById('hero-portrait-wrap');
    if (heroPortWrap) {
      gsap.fromTo(heroPortWrap,
        { yPercent: -4 },
        {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: '#hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    }

    /* Rotating ring badge scrubbed with scroll (svgOrigin prevents center drift!) */
    var ringRot = document.getElementById('hero-ring-rot');
    if (ringRot) {
      gsap.to(ringRot, {
        rotation: 360,
        svgOrigin: '60 60',
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.4
        }
      });
    }

    /* Lime manifesto progressive word illumination */
    var headEl = document.getElementById('manifesto-headline');
    var scrubWords = headEl ? headEl.querySelectorAll('.scrub-word') : [];
    if (headEl && scrubWords.length) {
      headEl.classList.add('is-scrub-ready');
      gsap.fromTo(scrubWords,
        { color: 'rgba(16, 17, 15, 0.34)' },
        {
          color: '#10110F',
          stagger: 0.14,
          ease: 'none',
          scrollTrigger: {
            trigger: '#manifesto',
            start: 'top 88%',
            end: 'top 25%',
            scrub: 0.45
          }
        }
      );
    }

    /* Flagship soft clip-path reveal + gentle scrub parallax */
    document.querySelectorAll('.flagship-stage-wrap').forEach(function (stageWrap) {
      var wrap = stageWrap.querySelector('.flagship-parallax');
      var img = wrap ? wrap.querySelector('img') : null;
      if (!wrap || !img) return;
      var isStatic = stageWrap.classList.contains('is-framed') || stageWrap.classList.contains('is-plate');
      gsap.fromTo(wrap,
        { clipPath: 'inset(4% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: stageWrap,
            start: 'top 88%',
            once: true
          }
        }
      );
      if (isStatic) {
        gsap.fromTo(wrap,
          { yPercent: -1.0 },
          {
            yPercent: 1.0,
            ease: 'none',
            scrollTrigger: {
              trigger: stageWrap,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          }
        );
      } else {
        gsap.fromTo(wrap,
          { yPercent: -1.4 },
          {
            yPercent: 1.4,
            ease: 'none',
            scrollTrigger: {
              trigger: stageWrap,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          }
        );
      }
    });

    /* Full-bleed kinetic lime skills ribbon scrub */
    var skillsTrack = document.getElementById('skills-track');
    if (skillsTrack) {
      gsap.fromTo(skillsTrack,
        { xPercent: -4 },
        {
          xPercent: -26,
          ease: 'none',
          scrollTrigger: {
            trigger: '#skills-ribbon',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.5
          }
        }
      );
    }

    /* Workspace image scrub parallax */
    var wsImg = document.querySelector('#workspace-parallax img');
    if (wsImg) {
      gsap.fromTo(wsImg,
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: '#workspace-parallax',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    }

    /* Subtle upward settle for flagship info & quote stage (never stuck at opacity 0) */
    gsap.utils.toArray('.flagship-info, .quote-stage').forEach(function (node) {
      gsap.fromTo(node,
        { y: 20, opacity: 0.88 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: node,
            start: 'top 90%',
            once: true
          }
        }
      );
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        ST.refresh();
        if (syncScrollProgressFn) syncScrollProgressFn();
      });
    }
    window.addEventListener('load', function () {
      ST.refresh();
      if (syncScrollProgressFn) syncScrollProgressFn();
      if (syncGuideVisibilityFn) syncGuideVisibilityFn();
    });
    window.setTimeout(function () {
      ST.refresh();
      if (syncScrollProgressFn) syncScrollProgressFn();
    }, 600);
  }

  /* Bootstrap */
  hydrateBrand();
  buildManifesto();
  renderFlagships();
  renderSkillsRibbon();
  renderArchive();
  renderApproach();
  renderFormats();
  renderContacts();
  initWizard();
  initModal();
  initGuide();
  initHeaderAndNav();
  initWaveMarquee();
  initMotion();
})();
