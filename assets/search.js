/**
 * kioskOG — Client-side Search
 * Uses Lunr.js for full-text indexing of all site pages.
 * Modal opens on Cmd+K / Ctrl+K or nav search button click.
 */
(function () {
  'use strict';

  var INDEX_URL = '/assets/search-index.json';
  var lunrIndex = null;
  var pagesData = [];
  var indexLoaded = false;
  var loading = false;

  /* ─── DOM refs ───────────────────────────────────────────────── */
  var modal, overlay, searchInput, resultsList, statusEl, closeBtn;
  var inlineWrap, inlineToggle, inlineInput, inlineClear, inlinePop, inlineStatus, inlineList, inlineMore;
  var inlineIdx = -1;

  /* ─── Bootstrap ─────────────────────────────────────────────── */
  function init() {
    injectModal();
    bindInlineSearch();
    bindTriggers();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* ─── Build modal HTML ───────────────────────────────────────── */
  function injectModal() {
    var el = document.createElement('div');
    el.innerHTML = [
      '<div id="ks-search-overlay" class="ks-search-overlay" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Site search">',
      '  <div class="ks-search-box" role="search">',
      '    <div class="ks-search-header">',
      '      <div class="ks-search-icon"><i class="fas fa-search" aria-hidden="true"></i></div>',
      '      <input id="ks-search-input" class="ks-search-input" type="search"',
      '        placeholder="Search pages, docs, topics…" autocomplete="off" spellcheck="false"',
      '        aria-label="Search the site" />',
      '      <button id="ks-search-close" class="ks-search-close" aria-label="Close search">',
      '        <span class="ks-kbd">ESC</span>',
      '      </button>',
      '    </div>',
      '    <div id="ks-search-status" class="ks-search-status"></div>',
      '    <ul id="ks-search-results" class="ks-search-results" role="listbox" aria-label="Search results"></ul>',
      '    <div class="ks-search-footer">',
      '      <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>',
      '      <span><kbd>↵</kbd> open</span>',
      '      <span><kbd>ESC</kbd> close</span>',
      '      <span class="ks-search-footer-brand">Powered by Lunr.js</span>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('');
    document.body.appendChild(el.firstElementChild);

    overlay    = document.getElementById('ks-search-overlay');
    modal      = overlay.querySelector('.ks-search-box');
    searchInput = document.getElementById('ks-search-input');
    resultsList = document.getElementById('ks-search-results');
    statusEl   = document.getElementById('ks-search-status');
    closeBtn   = document.getElementById('ks-search-close');

    /* Close on overlay backdrop click */
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeSearch();
    });
    closeBtn.addEventListener('click', closeSearch);

    /* Typing */
    searchInput.addEventListener('input', debounce(handleInput, 180));

    /* Keyboard: arrow keys + enter + esc */
    searchInput.addEventListener('keydown', handleKeydown);
  }

  /* ─── Inline Expanding Nav Search ───────────────────────────── */
  function bindInlineSearch() {
    inlineWrap   = document.getElementById('nav-search-expand');
    inlineToggle = document.getElementById('nav-search-toggle');
    inlineInput  = document.getElementById('nav-search-input');
    inlineClear  = document.getElementById('nav-search-clear');
    inlinePop    = document.getElementById('nav-search-popover');
    inlineStatus = document.getElementById('nav-search-pop-status');
    inlineList   = document.getElementById('nav-search-pop-list');
    inlineMore   = document.getElementById('nav-search-pop-more');
    if (!inlineWrap || !inlineToggle || !inlineInput) return;

    inlineToggle.addEventListener('click', function () {
      if (inlineWrap.classList.contains('is-expanded')) {
        if (!inlineInput.value.trim()) collapseInline();
        else inlineInput.focus();
      } else {
        expandInline();
      }
    });

    if (inlineClear) {
      inlineClear.addEventListener('click', function () {
        if (inlineInput.value.trim()) {
          inlineInput.value = '';
          inlineInput.focus();
          renderInlineRecents();
        } else {
          collapseInline();
        }
      });
    }

    if (inlineMore) {
      inlineMore.addEventListener('click', function () {
        var q = inlineInput.value;
        collapseInline();
        openSearch();
        if (q) {
          searchInput.value = q;
          handleInput();
        }
      });
    }

    inlineInput.addEventListener('input', debounce(function () {
      inlineIdx = -1;
      handleInlineInput();
    }, 120));

    inlineInput.addEventListener('keydown', function (e) {
      var items = inlineList.querySelectorAll('.nav-search-pop-item');
      if (e.key === 'Escape') {
        e.preventDefault();
        collapseInline();
        return;
      }
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        inlineIdx = Math.min(inlineIdx + 1, items.length - 1);
        activateInlineItem(items, inlineIdx);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        inlineIdx = Math.max(inlineIdx - 1, 0);
        activateInlineItem(items, inlineIdx);
      } else if (e.key === 'Enter' && inlineIdx >= 0 && items[inlineIdx]) {
        var a = items[inlineIdx].querySelector('a');
        if (a) { collapseInline(); window.location.href = a.href; }
      }
    });

    document.addEventListener('click', function (e) {
      if (inlineWrap.classList.contains('is-expanded') && !inlineWrap.contains(e.target)) {
        collapseInline();
      }
    });
  }

  function expandInline() {
    if (!inlineWrap) { openSearch(); return; }
    inlineWrap.classList.add('is-expanded');
    var nav = inlineWrap.closest('.site-nav');
    if (nav) nav.classList.add('search-open');
    inlineToggle.setAttribute('aria-expanded', 'true');
    inlineInput.setAttribute('tabindex', '0');
    if (inlineClear) inlineClear.setAttribute('tabindex', '0');
    if (!indexLoaded) loadIndex();
    setTimeout(function () { inlineInput.focus(); }, 110);
    if (inlineInput.value.trim()) {
      handleInlineInput();
    } else {
      renderInlineRecents();
    }
  }

  function collapseInline() {
    if (!inlineWrap) return;
    inlineWrap.classList.remove('is-expanded');
    var nav = inlineWrap.closest('.site-nav');
    if (nav) nav.classList.remove('search-open');
    inlineToggle.setAttribute('aria-expanded', 'false');
    inlineInput.setAttribute('tabindex', '-1');
    if (inlineClear) inlineClear.setAttribute('tabindex', '-1');
    inlineInput.value = '';
    inlinePop.classList.remove('is-open');
    inlineList.innerHTML = '';
    inlineStatus.textContent = '';
    inlineIdx = -1;
  }

  function renderInlineRecents() {
    var recents = getRecentArticles();
    inlineList.innerHTML = '';
    inlineIdx = -1;
    if (!recents || !recents.length) {
      inlineStatus.textContent = 'Type to search all guides';
      inlinePop.classList.add('is-open');
      return;
    }
    inlineStatus.textContent = 'Recently viewed';
    recents.slice(0, 5).forEach(function (item, idx) {
      var li = document.createElement('li');
      li.className = 'nav-search-pop-item' + (idx === 0 ? ' is-active' : '');
      li.innerHTML =
        '<a href="' + escHtml(item.url) + '">' +
        '  <div class="nav-search-pop-meta">' +
        '    <div class="nav-search-pop-title">' + escHtml(item.title) + '</div>' +
        '    <div class="nav-search-pop-sec">' + escHtml(item.section || 'Docs') + '</div>' +
        '  </div>' +
        '  <i class="fas fa-arrow-right nav-search-pop-arrow" aria-hidden="true"></i>' +
        '</a>';
      inlineList.appendChild(li);
    });
    inlineIdx = 0;
    inlinePop.classList.add('is-open');
  }

  function handleInlineInput() {
    if (!inlineInput || !inlineWrap.classList.contains('is-expanded')) return;
    var q = inlineInput.value.trim();
    if (!q) { renderInlineRecents(); return; }
    if (!indexLoaded) {
      inlineStatus.textContent = 'Loading index…';
      inlinePop.classList.add('is-open');
      loadIndex();
      return;
    }
    var results;
    try {
      results = lunrIndex.search(q + ' ' + q + '*');
    } catch (e) {
      results = lunrIndex.search(lunr.tokenizer(q).map(function (t) { return t.toString() + '*'; }).join(' '));
    }
    inlineList.innerHTML = '';
    inlineIdx = -1;
    if (!results.length) {
      inlineStatus.textContent = 'No matches for "' + escHtml(q) + '"';
      inlinePop.classList.add('is-open');
      return;
    }
    inlineStatus.textContent = results.length + ' result' + (results.length > 1 ? 's' : '');
    results.slice(0, 6).forEach(function (r, idx) {
      var page = pagesData.find(function (p) { return String(p.id) === String(r.ref); });
      if (!page) return;
      var li = document.createElement('li');
      li.className = 'nav-search-pop-item' + (idx === 0 ? ' is-active' : '');
      li.innerHTML =
        '<a href="' + escHtml(page.url) + '">' +
        '  <div class="nav-search-pop-meta">' +
        '    <div class="nav-search-pop-title">' + highlight(escHtml(page.title || ''), q) + '</div>' +
        '    <div class="nav-search-pop-sec">' + escHtml(page.section || page.parent || 'Docs') + '</div>' +
        '  </div>' +
        '  <i class="fas fa-arrow-right nav-search-pop-arrow" aria-hidden="true"></i>' +
        '</a>';
      inlineList.appendChild(li);
    });
    if (inlineList.children.length) inlineIdx = 0;
    inlinePop.classList.add('is-open');
  }

  function activateInlineItem(items, idx) {
    items.forEach(function (it, i) {
      it.classList.toggle('is-active', i === idx);
      if (i === idx) it.scrollIntoView({ block: 'nearest' });
    });
  }

  /* ─── Keyboard triggers ──────────────────────────────────────── */
  function bindTriggers() {
    /* Cmd+K / Ctrl+K opens full modal; "/" expands inline nav search */
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (inlineWrap && inlineWrap.classList.contains('is-expanded')) collapseInline();
        openSearch();
        return;
      }
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        var tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
        if (tag !== 'input' && tag !== 'textarea' && tag !== 'select' && !(document.activeElement && document.activeElement.isContentEditable)) {
          e.preventDefault();
          expandInline();
          return;
        }
      }
      if (e.key === 'Escape' && overlay && overlay.classList.contains('open')) {
        closeSearch();
      }
    });

    /* All elements with [data-search-trigger] */
    document.querySelectorAll('[data-search-trigger]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        if (inlineWrap && window.innerWidth > 640 && btn.classList.contains('hm-search')) {
          expandInline();
        } else {
          openSearch();
        }
      });
    });
  }

  /* ─── Open / Close ───────────────────────────────────────────── */
  function openSearch() {
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { searchInput.focus(); }, 60);
    if (!indexLoaded) loadIndex();
    if (!searchInput.value.trim()) {
      renderRecentArticles();
    }
  }

  function closeSearch() {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    searchInput.value = '';
    resultsList.innerHTML = '';
    statusEl.textContent = '';
  }

  /* ─── Recently Viewed Articles ──────────────────────────────── */
  function getRecentArticles() {
    try {
      return JSON.parse(localStorage.getItem('ks_recent_docs') || '[]');
    } catch (e) {
      return [];
    }
  }

  function clearRecentArticles() {
    try {
      localStorage.removeItem('ks_recent_docs');
    } catch (e) {}
    renderRecentArticles();
  }

  function renderRecentArticles() {
    var recents = getRecentArticles();
    resultsList.innerHTML = '';
    statusEl.textContent = '';

    if (!recents || !recents.length) return;

    var headerLi = document.createElement('li');
    headerLi.className = 'ks-search-recent-container';
    headerLi.innerHTML = [
      '<div class="ks-search-recent-header">',
      '  <span><i class="fas fa-history" aria-hidden="true"></i> Recently Viewed</span>',
      '  <button type="button" id="ks-clear-recents-btn" class="ks-search-recent-clear">Clear History</button>',
      '</div>'
    ].join('');
    resultsList.appendChild(headerLi);

    var clearBtn = headerLi.querySelector('#ks-clear-recents-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        clearRecentArticles();
      });
    }

    recents.slice(0, 5).forEach(function (item, idx) {
      var li = document.createElement('li');
      li.className = 'ks-result-item' + (idx === 0 ? ' ks-result-active' : '');
      li.setAttribute('role', 'option');
      li.setAttribute('data-href', item.url);

      var section = item.section || 'Doc';

      li.innerHTML = [
        '<a class="ks-result-link" href="' + escHtml(item.url) + '" tabindex="-1">',
        '  <div class="ks-result-icon"><i class="fas fa-clock" style="color: var(--accent-purple);" aria-hidden="true"></i></div>',
        '  <div class="ks-result-body">',
        '    <div class="ks-result-title">' + escHtml(item.title) + '</div>',
        '    <div class="ks-result-meta">',
        '      <span class="ks-result-section"><i class="fas fa-folder-open" aria-hidden="true"></i> ' + escHtml(section) + '</span>',
        '      <span class="ks-result-excerpt">Recently opened</span>',
        '    </div>',
        '  </div>',
        '  <div class="ks-result-arrow"><i class="fas fa-chevron-right" aria-hidden="true"></i></div>',
        '</a>'
      ].join('');

      li.querySelector('a').addEventListener('click', function () { closeSearch(); });
      resultsList.appendChild(li);
    });
  }

  /* ─── Lunr Loader ───────────────────────────────────────────── */
  function ensureLunr(callback) {
    if (typeof lunr !== 'undefined') {
      callback();
      return;
    }
    var script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/lunr.js/2.3.9/lunr.min.js';
    script.crossOrigin = 'anonymous';
    script.onload = function () {
      callback();
    };
    script.onerror = function () {
      loading = false;
      statusEl.textContent = 'Could not load search engine.';
      console.error('[Search] Failed to load lunr.min.js');
    };
    document.head.appendChild(script);
  }

  /* ─── Index loading ──────────────────────────────────────────── */
  function loadIndex() {
    if (loading) return;
    loading = true;
    statusEl.textContent = 'Loading search index…';

    ensureLunr(function () {
      fetch(INDEX_URL)
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then(function (data) {
          pagesData = data;
          lunrIndex = lunr(function () {
            this.ref('id');
            this.field('title', { boost: 10 });
            this.field('section', { boost: 5 });
            this.field('tags', { boost: 4 });
            this.field('content');
            var self = this;
            data.forEach(function (p) { self.add(p); });
          });
          indexLoaded = true;
          loading = false;
          statusEl.textContent = '';
          /* Run query if user already typed */
          if (searchInput && searchInput.value.trim()) handleInput();
          if (inlineInput && inlineInput.value.trim()) handleInlineInput();
        })
        .catch(function (err) {
          loading = false;
          statusEl.textContent = 'Could not load search index.';
          console.error('[Search]', err);
        });
    });
  }

  /* ─── Search handler ─────────────────────────────────────────── */
  function handleInput() {
    var q = searchInput.value.trim();
    if (!q) {
      renderRecentArticles();
      return;
    }
    if (!indexLoaded) { loadIndex(); return; }

    var results;
    try {
      /* Try exact and wildcard */
      results = lunrIndex.search(q + ' ' + q + '*');
    } catch (e) {
      results = lunrIndex.search(lunr.tokenizer(q).map(function(t){ return t.toString() + '*'; }).join(' '));
    }

    renderResults(results, q);
  }

  function renderResults(results, query) {
    resultsList.innerHTML = '';
    if (!results.length) {
      statusEl.textContent = 'No results for "' + escHtml(query) + '"';
      return;
    }
    statusEl.textContent = results.length + ' result' + (results.length > 1 ? 's' : '');

    var top = results.slice(0, 12);
    top.forEach(function (r, idx) {
      var page = pagesData.find(function (p) { return String(p.id) === String(r.ref); });
      if (!page) return;

      var li = document.createElement('li');
      li.className = 'ks-result-item' + (idx === 0 ? ' ks-result-active' : '');
      li.setAttribute('role', 'option');
      li.setAttribute('data-href', page.url);

      var excerpt = buildExcerpt(page.content || '', query, 120);
      var section = page.section || page.parent || 'Docs';

      li.innerHTML = [
        '<a class="ks-result-link" href="' + escHtml(page.url) + '" tabindex="-1">',
        '  <div class="ks-result-icon"><i class="fas fa-file-alt" aria-hidden="true"></i></div>',
        '  <div class="ks-result-body">',
        '    <div class="ks-result-title">' + highlight(escHtml(page.title || ''), query) + '</div>',
        '    <div class="ks-result-meta">',
        '      <span class="ks-result-section"><i class="fas fa-folder-open" aria-hidden="true"></i> ' + escHtml(section) + '</span>',
        excerpt ? '      <span class="ks-result-excerpt">' + excerpt + '</span>' : '',
        '    </div>',
        '  </div>',
        '  <div class="ks-result-arrow"><i class="fas fa-chevron-right" aria-hidden="true"></i></div>',
        '</a>'
      ].join('');

      li.querySelector('a').addEventListener('click', function () { closeSearch(); });
      resultsList.appendChild(li);
    });
  }

  /* ─── Keyboard nav within results ───────────────────────────── */
  var currentIdx = -1;
  function handleKeydown(e) {
    var items = resultsList.querySelectorAll('.ks-result-item');
    if (!items.length) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      currentIdx = Math.min(currentIdx + 1, items.length - 1);
      activateItem(items, currentIdx);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      currentIdx = Math.max(currentIdx - 1, 0);
      activateItem(items, currentIdx);
    } else if (e.key === 'Enter') {
      if (currentIdx >= 0 && items[currentIdx]) {
        var link = items[currentIdx].querySelector('a');
        if (link) { closeSearch(); window.location.href = link.href; }
      }
    }
  }
  function activateItem(items, idx) {
    items.forEach(function (it, i) {
      it.classList.toggle('ks-result-active', i === idx);
      if (i === idx) it.scrollIntoView({ block: 'nearest' });
    });
    currentIdx = idx;
  }
  searchInput && searchInput.addEventListener('input', function () { currentIdx = -1; });

  /* ─── Helpers ────────────────────────────────────────────────── */
  function buildExcerpt(content, query, maxLen) {
    if (!content) return '';
    var q = query.toLowerCase();
    var lo = content.toLowerCase();
    var idx = lo.indexOf(q.split(' ')[0]);
    var start = Math.max(0, idx - 40);
    var snippet = content.substring(start, start + maxLen);
    if (start > 0) snippet = '…' + snippet;
    if (start + maxLen < content.length) snippet += '…';
    return highlight(escHtml(snippet), query);
  }

  function highlight(text, query) {
    if (!query) return text;
    var words = query.split(/\s+/).filter(Boolean);
    words.forEach(function (w) {
      var re = new RegExp('(' + escRegex(w) + ')', 'gi');
      text = text.replace(re, '<mark class="ks-highlight">$1</mark>');
    });
    return text;
  }

  function escHtml(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function escRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  function debounce(fn, ms) {
    var t;
    return function () { clearTimeout(t); t = setTimeout(fn, ms); };
  }
})();
