/* Auto-generated Chirpy-style TOC for post pages */
(function () {
  'use strict';

  var MIN_HEADINGS = 2;
  var HEADING_SELECTOR = 'h2, h3';
  var DESKTOP_MQ = '(min-width: 1200px)';

  function onReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
    } else {
      fn();
    }
  }

  function slugify(text) {
    var base = String(text || '')
      .trim()
      .toLowerCase()
      .normalize('NFKC')
      .replace(/[''`]/g, '')
      .replace(/[^\w\uac00-\ud7a3\u1100-\u11ff\u3130-\u318f]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/-{2,}/g, '-');
    return base || 'section';
  }

  function ensureUniqueId(el, used) {
    if (el.id) {
      var owner = document.getElementById(el.id);
      if (!owner || owner === el) {
        used.add(el.id);
        return el.id;
      }
    }

    var base = slugify(el.textContent);
    var id = base;
    var n = 2;
    while (used.has(id) || document.getElementById(id)) {
      id = base + '-' + n;
      n += 1;
    }
    el.id = id;
    used.add(id);
    return id;
  }

  function collectHeadings(prose) {
    return Array.prototype.slice.call(prose.querySelectorAll(HEADING_SELECTOR)).filter(function (el) {
      return !el.closest('nav.toc, .post-toc, .update-log');
    });
  }

  function buildList(headings) {
    var root = document.createElement('ul');
    root.className = 'post-toc-list';

    var currentH2Item = null;
    var currentH2Sublist = null;

    headings.forEach(function (heading) {
      var level = heading.tagName === 'H3' ? 3 : 2;
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.className = 'post-toc-link';
      a.href = '#' + heading.id;
      a.textContent = heading.textContent.trim();
      a.dataset.level = String(level);
      a.dataset.target = heading.id;
      li.appendChild(a);

      if (level === 2) {
        root.appendChild(li);
        currentH2Item = li;
        currentH2Sublist = null;
        return;
      }

      if (currentH2Item) {
        if (!currentH2Sublist) {
          currentH2Sublist = document.createElement('ul');
          currentH2Item.appendChild(currentH2Sublist);
        }
        currentH2Sublist.appendChild(li);
      } else {
        root.appendChild(li);
      }
    });

    return root;
  }

  function createToc(list) {
    var aside = document.createElement('aside');
    aside.className = 'post-toc';
    aside.id = 'post-toc';

    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'post-toc-toggle';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'post-toc-panel');
    toggle.innerHTML =
      '<span class="post-toc-toggle-label">목차</span>' +
      '<svg class="post-toc-toggle-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M6 9l6 6 6-6"/>' +
      '</svg>';

    var panel = document.createElement('div');
    panel.className = 'post-toc-panel';
    panel.id = 'post-toc-panel';

    var inner = document.createElement('div');
    inner.className = 'post-toc-panel-inner';

    var nav = document.createElement('nav');
    nav.className = 'post-toc-nav';
    nav.setAttribute('aria-label', '목차');

    var title = document.createElement('p');
    title.className = 'post-toc-title';
    title.textContent = '목차';

    nav.appendChild(title);
    nav.appendChild(list);
    inner.appendChild(nav);
    panel.appendChild(inner);
    aside.appendChild(toggle);
    aside.appendChild(panel);

    return { aside: aside, toggle: toggle, panel: panel, nav: nav };
  }

  function setOpen(aside, toggle, open) {
    aside.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function isDesktop() {
    return window.matchMedia(DESKTOP_MQ).matches;
  }

  function headingScrollMargin(target) {
    var raw = window.getComputedStyle(target).scrollMarginTop;
    var n = parseFloat(raw);
    return isFinite(n) ? n : 88;
  }

  function scrollToHeading(target, behavior) {
    if (!target) return;
    var top =
      target.getBoundingClientRect().top +
      (window.scrollY || window.pageYOffset) -
      headingScrollMargin(target);
    window.scrollTo({
      top: Math.max(0, Math.round(top)),
      behavior: behavior || 'auto'
    });
  }

  var activeScrollToken = 0;
  var activeScrollTimers = [];
  var activeScrollImgHandlers = [];
  var userScrollCancelBound = false;

  function clearActiveScrollWork() {
    activeScrollTimers.forEach(function (id) {
      window.clearTimeout(id);
    });
    activeScrollTimers = [];
    activeScrollImgHandlers.forEach(function (item) {
      item.img.removeEventListener('load', item.fn);
    });
    activeScrollImgHandlers = [];
  }

  function invalidateActiveScroll() {
    activeScrollToken += 1;
    clearActiveScrollWork();
  }

  function bindUserScrollCancel() {
    if (userScrollCancelBound) return;
    userScrollCancelBound = true;
    var cancel = function () {
      invalidateActiveScroll();
    };
    window.addEventListener('wheel', cancel, { passive: true });
    window.addEventListener('touchstart', cancel, { passive: true });
    window.addEventListener('keydown', function (event) {
      var keys = {
        ArrowUp: 1,
        ArrowDown: 1,
        PageUp: 1,
        PageDown: 1,
        Home: 1,
        End: 1,
        ' ': 1,
        Spacebar: 1
      };
      if (keys[event.key]) cancel();
    });
  }

  function settleScrollToHeading(target) {
    if (!target) return;
    bindUserScrollCancel();
    invalidateActiveScroll();
    var token = activeScrollToken;

    // Jump once immediately to the exact spot.
    scrollToHeading(target, 'auto');

    function stillActive() {
      return token === activeScrollToken;
    }

    function adjustIfNeeded() {
      if (!stillActive()) return;
      var desired =
        target.getBoundingClientRect().top +
        (window.scrollY || window.pageYOffset) -
        headingScrollMargin(target);
      desired = Math.max(0, Math.round(desired));
      var current = Math.round(window.scrollY || window.pageYOffset);
      if (Math.abs(current - desired) <= 2) return;
      window.scrollTo({ top: desired, behavior: 'auto' });
    }

    // Only micro-correct after layout/image changes while this click is still active.
    [120, 320].forEach(function (delay) {
      var id = window.setTimeout(function () {
        adjustIfNeeded();
      }, delay);
      activeScrollTimers.push(id);
    });

    var prose = document.querySelector('article.post .prose');
    if (!prose) return;
    Array.prototype.forEach.call(prose.querySelectorAll('img'), function (img) {
      if (img.complete) return;
      var onLoad = function () {
        adjustIfNeeded();
      };
      img.addEventListener('load', onLoad, { once: true });
      activeScrollImgHandlers.push({ img: img, fn: onLoad });
    });
  }

  function setupHashScroll(aside, toggle) {
    function handleAnchorClick(event) {
      var link = event.target.closest('a[href^="#"]');
      if (!link) return;
      var href = link.getAttribute('href') || '';
      if (href.length < 2 || href === '#') return;
      var id = decodeURIComponent(href.slice(1));
      var target = document.getElementById(id);
      if (!target) return;
      if (!target.matches('h2, h3, h4') && !target.closest('.prose')) return;

      event.preventDefault();
      if (aside && toggle && link.classList.contains('post-toc-link') && !isDesktop()) {
        setOpen(aside, toggle, false);
      }
      settleScrollToHeading(target);
      if (history.replaceState) {
        history.replaceState(null, '', '#' + id);
      } else {
        location.hash = id;
      }
    }

    document.addEventListener('click', handleAnchorClick);

    window.addEventListener('hashchange', function () {
      var id = decodeURIComponent((location.hash || '').replace(/^#/, ''));
      if (!id) return;
      var target = document.getElementById(id);
      if (target) settleScrollToHeading(target);
    });

    if (location.hash) {
      var initial = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (initial) {
        window.setTimeout(function () {
          settleScrollToHeading(initial);
        }, 0);
      }
    }
  }

  function setupToggle(aside, toggle) {
    toggle.addEventListener('click', function () {
      if (isDesktop()) return;
      setOpen(aside, toggle, !aside.classList.contains('is-open'));
    });
  }

  function syncDesktopOffset(aside, prose, article) {
    var sync = function () {
      if (!isDesktop()) {
        aside.style.top = '';
        return;
      }
      var articleTop = article.getBoundingClientRect().top + (window.scrollY || window.pageYOffset);
      var proseTop = prose.getBoundingClientRect().top + (window.scrollY || window.pageYOffset);
      aside.style.top = Math.max(0, Math.round(proseTop - articleTop)) + 'px';
    };
    sync();
    window.addEventListener('resize', sync);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(sync).catch(function () {});
    }
  }

  function setupScrollSpy(headings, aside) {
    var links = Array.prototype.slice.call(aside.querySelectorAll('a.post-toc-link'));
    var activeId = null;
    var ticking = false;

    function setActive(id) {
      if (!id || id === activeId) return;
      activeId = id;
      links.forEach(function (link) {
        var on = link.dataset.target === id;
        link.classList.toggle('is-active', on);
        if (on) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });

      var activeLink = aside.querySelector('a.post-toc-link.is-active');
      var nav = aside.querySelector('.post-toc-nav');
      if (activeLink && nav && isDesktop()) {
        var linkTop = activeLink.offsetTop;
        var linkBottom = linkTop + activeLink.offsetHeight;
        var viewTop = nav.scrollTop + 8;
        var viewBottom = nav.scrollTop + nav.clientHeight - 8;
        if (linkTop < viewTop) {
          nav.scrollTop = Math.max(0, linkTop - 8);
        } else if (linkBottom > viewBottom) {
          nav.scrollTop = linkBottom - nav.clientHeight + 8;
        }
      }
    }

    function currentHeadingId() {
      var offset = 110;
      var position = (window.scrollY || window.pageYOffset) + offset;
      var current = headings[0] && headings[0].id;
      for (var i = 0; i < headings.length; i += 1) {
        var top = headings[i].getBoundingClientRect().top + (window.scrollY || window.pageYOffset);
        if (top <= position) current = headings[i].id;
        else break;
      }
      return current;
    }

    function update() {
      ticking = false;
      setActive(currentHeadingId());
    }

    function onScrollOrResize() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(onScrollOrResize, {
        rootMargin: '-15% 0px -70% 0px',
        threshold: [0, 0.25, 0.5, 1]
      });
      headings.forEach(function (heading) {
        observer.observe(heading);
      });
    }

    update();
  }

  function init() {
    var article = document.querySelector('article.post');
    var prose = article && article.querySelector('.prose');
    if (!prose) return;

    var headings = collectHeadings(prose);
    if (headings.length < MIN_HEADINGS) return;

    var used = new Set();
    Array.prototype.forEach.call(document.querySelectorAll('[id]'), function (el) {
      used.add(el.id);
    });
    headings.forEach(function (heading) {
      ensureUniqueId(heading, used);
    });

    var list = buildList(headings);
    var parts = createToc(list);
    article.insertBefore(parts.aside, prose);

    document.documentElement.classList.add('has-post-toc');
    document.body.classList.add('has-post-toc');

    setupToggle(parts.aside, parts.toggle);
    setupHashScroll(parts.aside, parts.toggle);
    syncDesktopOffset(parts.aside, prose, article);
    setupScrollSpy(headings, parts.aside);
  }

  onReady(init);
})();
