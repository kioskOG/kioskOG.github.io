/**
 * effects.js
 * Visual Redesign enhancements: Page Transitions, Canvas Particles, Theme Presets dropdown.
 * Compliance: respects prefers-reduced-motion and implements safe page transition exclusions.
 */
(function () {
  'use strict';

  // Global variables
  var isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Listen to system changes for reduced motion
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', function (e) {
    isReducedMotion = e.matches;
    if (isReducedMotion) {
      stopParticles();
      document.body.classList.remove('page-entering', 'page-exiting');
    } else {
      initParticles();
    }
  });

  // =========================================================================
  // 1. FLUID PAGE TRANSITIONS (WITH SAFE EXCLUSIONS)
  // =========================================================================
  function initPageTransitions() {
    if (isReducedMotion) {
      // Remove any transition classes immediately if reduced motion is requested
      document.body.classList.remove('page-entering');
      return;
    }

    // Apply entering state on load
    document.body.classList.add('page-entering');
    
    // Fade in page by removing class after animation duration
    window.addEventListener('DOMContentLoaded', function () {
      setTimeout(function () {
        document.body.classList.remove('page-entering');
      }, 250);
    });

    // Handle bfcache back/forward navigation
    window.addEventListener('pageshow', function (event) {
      document.body.classList.remove('page-entering', 'page-exiting');
    });

    // Intercept clicks on links
    document.addEventListener('click', function (e) {
      var anchor = e.target.closest('a');
      if (!anchor) return;

      var href = anchor.getAttribute('href');
      if (!href) return;

      // --- EXCLUSION RULES ---
      // 1. Target="_blank" links
      if (anchor.target === '_blank') return;

      // 2. Protocol links
      if (href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:') || href.startsWith('sms:')) return;

      // 3. Anchor / Hash links (same page navigation)
      if (href.startsWith('#') || anchor.hash) {
        // Only skip if the destination is on the same page
        var currentPath = window.location.pathname;
        var linkPath = anchor.pathname || '';
        // Normalize paths
        if (currentPath.replace(/\/$/, '') === linkPath.replace(/\/$/, '')) {
          return;
        }
      }

      // 4. External links
      var linkHost = anchor.hostname;
      if (linkHost && linkHost !== window.location.hostname) return;

      // 5. Download links
      if (anchor.hasAttribute('download')) return;

      // 6. Custom transition skip tags
      if (anchor.hasAttribute('data-no-transition') || anchor.closest('[data-no-transition]')) return;

      // Prevent default navigation and run exiting animation
      e.preventDefault();
      document.body.classList.add('page-exiting');

      setTimeout(function () {
        window.location.href = anchor.href;
      }, 220); // Sync with CSS transition duration (0.22s)
    });
  }

  // =========================================================================
  // 2. INTERACTIVE CANVAS PARTICLES
  // =========================================================================
  var canvas, ctx, animationFrameId;
  var particles = [];
  var mouse = { x: null, y: null, radius: 100 };

  function initParticles() {
    canvas = document.getElementById('particle-canvas');
    if (!canvas) return;

    if (isReducedMotion) {
      canvas.style.display = 'none';
      return;
    }

    canvas.style.display = 'block';
    ctx = canvas.getContext('2d');
    
    resizeCanvas();
    window.addEventListener('resize', throttle(resizeCanvas, 100));

    // Mouse tracking
    window.addEventListener('mousemove', function (e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', function () {
      mouse.x = null;
      mouse.y = null;
    });

    // Populate particles
    createParticles();
    
    // Start animation loop
    animateParticles();
  }

  function createParticles() {
    if (!canvas) return;
    particles = [];
    var count = Math.min(60, Math.floor((canvas.width * canvas.height) / 18000));
    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 2 + 1,
        colorType: Math.floor(Math.random() * 3) // 0: blue, 1: green, 2: purple
      });
    }
  }

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    createParticles();
  }

  function stopParticles() {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
    if (canvas) {
      canvas.style.display = 'none';
    }
  }

  function parseToRgb(color) {
    if (!color) return '59,130,246';
    if (color.startsWith('rgba') || color.startsWith('rgb')) {
      return color.replace(/rgb\(|rgba\(|\)/g, '').split(',').slice(0, 3).join(',').trim();
    }
    var hex = color.replace('#', '').trim();
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    var r = parseInt(hex.substring(0, 2), 16) || 59;
    var g = parseInt(hex.substring(2, 4), 16) || 130;
    var b = parseInt(hex.substring(4, 6), 16) || 246;
    return r + ',' + g + ',' + b;
  }

  function getThemeColors() {
    var computedStyle = getComputedStyle(document.documentElement);
    var colorBlue = computedStyle.getPropertyValue('--accent-blue').trim() || '#3b82f6';
    var colorGreen = computedStyle.getPropertyValue('--accent-green').trim() || '#10b981';
    var colorPurple = computedStyle.getPropertyValue('--accent-purple').trim() || '#8b5cf6';
    
    return {
      blue: parseToRgb(colorBlue),
      green: parseToRgb(colorGreen),
      purple: parseToRgb(colorPurple)
    };
  }

  function animateParticles() {
    if (isReducedMotion) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    var colors = getThemeColors();

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];

      // Update positions
      p.x += p.vx;
      p.y += p.vy;

      // Wall collisions
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

      // Mouse repulsion
      if (mouse.x !== null && mouse.y !== null) {
        var dx = p.x - mouse.x;
        var dy = p.y - mouse.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
          var force = (mouse.radius - dist) / mouse.radius;
          var angle = Math.atan2(dy, dx);
          p.x += Math.cos(angle) * force * 1.5;
          p.y += Math.sin(angle) * force * 1.5;
        }
      }

      // Map color category
      var pRgb = p.colorType === 0 ? colors.blue : (p.colorType === 1 ? colors.green : colors.purple);

      // Draw particle
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + pRgb + ', 0.35)';
      ctx.fill();

      // Draw connections
      for (var j = i + 1; j < particles.length; j++) {
        var p2 = particles[j];
        var dx2 = p.x - p2.x;
        var dy2 = p.y - p2.y;
        var dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);

        if (dist2 < 120) {
          var p2Rgb = p2.colorType === 0 ? colors.blue : (p2.colorType === 1 ? colors.green : colors.purple);
          var lineOpacity = ((120 - dist2) / 120) * 0.08;

          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          
          // Linear gradient connection for beautiful blending
          var grad = ctx.createLinearGradient(p.x, p.y, p2.x, p2.y);
          grad.addColorStop(0, 'rgba(' + pRgb + ',' + lineOpacity + ')');
          grad.addColorStop(1, 'rgba(' + p2Rgb + ',' + lineOpacity + ')');
          
          ctx.strokeStyle = grad;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    animationFrameId = requestAnimationFrame(animateParticles);
  }

  // =========================================================================
  // 3. THEME PRESETS DROPDOWN SELECTOR
  // =========================================================================
  function initThemePresetsDropdown() {
    var btn = document.getElementById('theme-dropdown-btn');
    var menu = document.getElementById('theme-dropdown');
    if (!btn || !menu) return;

    // Toggle menu
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      menu.classList.toggle('open');
    });

    // Close menu when clicking outside
    document.addEventListener('click', function () {
      menu.classList.remove('open');
    });

    // Close menu when pressing escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') menu.classList.remove('open');
    });

    // Handle dropdown item selections with optional circular ripple View Transition
    menu.querySelectorAll('.theme-dropdown-item').forEach(function (item) {
      item.addEventListener('click', function () {
        var theme = this.getAttribute('data-theme-preset');
        if (!theme) return;

        var self = this;
        var applyTheme = function () {
          document.documentElement.setAttribute('data-theme', theme);
          localStorage.setItem('theme-preset', theme);
          menu.querySelectorAll('.theme-dropdown-item').forEach(function (el) {
            el.classList.remove('active');
          });
          self.classList.add('active');
          updateDropdownIcon(theme);
          createParticles();
        };

        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (document.startViewTransition && !reduce) {
          var rect = btn.getBoundingClientRect();
          var x = Math.round(rect.left + rect.width / 2);
          var y = Math.round(rect.top + rect.height / 2);
          var endR = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y)
          );
          document.documentElement.style.setProperty('--vt-x', x + 'px');
          document.documentElement.style.setProperty('--vt-y', y + 'px');
          document.documentElement.style.setProperty('--vt-r', Math.ceil(endR) + 'px');
          document.documentElement.classList.add('theme-vt');

          // Emit a subtle expanding ink-edge ring straight from the toggle
          var ring = document.createElement('span');
          ring.className = 'ink-spread-ring';
          ring.style.left = x + 'px';
          ring.style.top = y + 'px';
          document.body.appendChild(ring);
          setTimeout(function () { if (ring.parentNode) ring.parentNode.removeChild(ring); }, 700);

          var vt = document.startViewTransition(applyTheme);
          if (vt && vt.finished) {
            vt.finished.finally(function () {
              document.documentElement.classList.remove('theme-vt');
            });
          } else {
            document.documentElement.classList.remove('theme-vt');
          }
        } else {
          applyTheme();
        }
      });
    });

    // Initialize switcher state to match current theme
    var activeTheme = document.documentElement.getAttribute('data-theme') || 'light';
    var activeItem = menu.querySelector('[data-theme-preset="' + activeTheme + '"]');
    if (activeItem) {
      activeItem.classList.add('active');
    }
    updateDropdownIcon(activeTheme);
  }

  function updateDropdownIcon(theme) {
    var icon = document.getElementById('theme-dropdown-icon');
    if (!icon) return;
    
    // Choose appropriate Font Awesome icon based on theme preset
    switch(theme) {
      case 'light':
        icon.className = 'fas fa-sun';
        break;
      case 'dark':
        icon.className = 'fas fa-moon';
        break;
      case 'dracula':
        icon.className = 'fas fa-ghost';
        break;
      case 'nord':
        icon.className = 'fas fa-snowflake';
        break;
      case 'emerald':
        icon.className = 'fas fa-terminal';
        break;
      case 'plum-gold':
        icon.className = 'fas fa-gem';
        break;
      case 'forest-cream':
        icon.className = 'fas fa-leaf';
        break;
      default:
        icon.className = 'fas fa-palette';
    }
  }

  // =========================================================================
  // UTILITY HELPERS
  // =========================================================================
  function throttle(func, limit) {
    var inThrottle;
    return function() {
      var args = arguments;
      var context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(function() { inThrottle = false; }, limit);
      }
    };
  }

  // =========================================================================
  // 4. SCROLL REVEAL EFFECT
  // =========================================================================
  function initScrollReveal() {
    var reveals = document.querySelectorAll('.reveal');
    if (reveals.length === 0) return;

    if (isReducedMotion) {
      reveals.forEach(function (el) {
        el.classList.add('visible');
      });
      return;
    }

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            io.unobserve(e.target);
          }
        });
      }, { threshold: 0.08 });
      reveals.forEach(function (el) {
        io.observe(el);
      });
    } else {
      reveals.forEach(function (el) {
        el.classList.add('visible');
      });
    }
  }

  // =========================================================================
  // 5. GLOBAL MOBILE NAVIGATION
  // =========================================================================
  function initMobileNav() {
    var ham = document.getElementById('hamburger');
    var nav = document.getElementById('nav-links');
    if (ham && nav) {
      ham.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        ham.setAttribute('aria-expanded', String(open));
      });
      nav.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          nav.classList.remove('open');
          ham.setAttribute('aria-expanded', 'false');
        });
      });
    }
  }

  // =========================================================================
  // 6. GLOBAL FOOTER YEAR
  // =========================================================================
  function initFooterYear() {
    var y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  }

  // =========================================================================
  // 7. REAL-TIME CATEGORY HUB FILTER (BENTO CARDS & TOPIC TAGS)
  // =========================================================================
  function initHubFilters() {
    var grid = document.querySelector('.bento-projects-grid');
    if (!grid) return;

    var cards = Array.from(grid.querySelectorAll('.project-card'));
    // Hide filter bar on very small hubs (<= 2 cards, e.g. /docs/ml/) to reduce clutter
    if (cards.length < 3) return;

    // Collect concise tags
    var tagCounts = {};
    var allTags = [];
    cards.forEach(function (card) {
      var tagEls = card.querySelectorAll('.tags .tag, .tags a');
      tagEls.forEach(function (t) {
        var text = t.textContent.trim();
        if (text && text.length <= 26) {
          if (!tagCounts[text]) {
            tagCounts[text] = 0;
            allTags.push(text);
          }
          tagCounts[text]++;
        }
      });
    });

    // Sort tags by frequency and cap to top 8 pills for calm visual balance
    allTags.sort(function (a, b) { return tagCounts[b] - tagCounts[a]; });
    var topTags = allTags.slice(0, 8);

    // Build filter UI
    var filterBar = document.createElement('div');
    filterBar.className = 'hub-filter-bar';
    filterBar.innerHTML = [
      '<div class="hub-filter-search-wrapper">',
      '  <i class="fas fa-search" aria-hidden="true"></i>',
      '  <input type="search" class="hub-filter-search-input" placeholder="Filter topics, concepts, or keywords…" aria-label="Filter topics in this category" />',
      '</div>',
      '<div class="hub-tag-pills" role="toolbar" aria-label="Filter by tag">',
      '  <button type="button" class="hub-tag-pill is-active" data-tag="all">All Topics (' + cards.length + ')</button>',
      topTags.map(function (tag) {
        return '<button type="button" class="hub-tag-pill" data-tag="' + tag.replace(/"/g, '&quot;') + '">' + tag + ' <span style="opacity:0.6;font-size:0.72rem">(' + tagCounts[tag] + ')</span></button>';
      }).join(''),
      '</div>',
      '<div class="hub-filter-status">',
      '  <span id="hub-filter-count">Showing ' + cards.length + ' of ' + cards.length + ' topics</span>',
      '  <span style="font-size:0.74rem;opacity:0.8"><kbd style="background:var(--bg-alt);padding:1px 5px;border-radius:4px;border:1px solid var(--border)">Esc</kbd> to clear</span>',
      '</div>'
    ].join('');

    grid.parentNode.insertBefore(filterBar, grid);

    var searchInput = filterBar.querySelector('.hub-filter-search-input');
    var tagPills = filterBar.querySelectorAll('.hub-tag-pill');
    var countEl = filterBar.querySelector('#hub-filter-count');
    var activeTag = 'all';

    // No results element
    var noResultsEl = document.createElement('div');
    noResultsEl.className = 'hub-no-results';
    noResultsEl.style.display = 'none';
    noResultsEl.innerHTML = '<i class="fas fa-filter-circle-xmark"></i><p>No matching topics found. Try refining your keyword or clearing filters.</p>';
    grid.appendChild(noResultsEl);

    function applyFilter() {
      var query = searchInput.value.toLowerCase().trim();
      var visibleCount = 0;

      cards.forEach(function (card) {
        var cardText = (card.textContent || '').toLowerCase();
        var cardTags = Array.from(card.querySelectorAll('.tags .tag, .tags a')).map(function (t) {
          return t.textContent.trim().toLowerCase();
        });

        var matchesQuery = !query || cardText.indexOf(query) !== -1;
        var matchesTag = (activeTag === 'all') || cardTags.indexOf(activeTag.toLowerCase()) !== -1;

        if (matchesQuery && matchesTag) {
          card.style.display = '';
          card.style.opacity = '1';
          visibleCount++;
        } else {
          card.style.display = 'none';
          card.style.opacity = '0';
        }
      });

      if (countEl) {
        countEl.textContent = 'Showing ' + visibleCount + ' of ' + cards.length + ' topics';
      }

      if (visibleCount === 0) {
        noResultsEl.style.display = 'block';
      } else {
        noResultsEl.style.display = 'none';
      }
    }

    searchInput.addEventListener('input', applyFilter);
    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        searchInput.value = '';
        activeTag = 'all';
        tagPills.forEach(function (p) { p.classList.toggle('is-active', p.dataset.tag === 'all'); });
        applyFilter();
      }
    });

    tagPills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        tagPills.forEach(function (p) { p.classList.remove('is-active'); });
        pill.classList.add('is-active');
        activeTag = pill.dataset.tag;
        applyFilter();
      });
    });
  }

  // =========================================================================
  // 8. SLIDING VERTICAL RAIL ON DOC RIGHT-HAND TOC
  // =========================================================================
  function initDocTocRail() {
    var toc = document.querySelector('.doc-right-sidebar .toc-list, .doc-right-sidebar ul');
    if (!toc) return;
    toc.style.position = 'relative';
    var rail = document.createElement('span');
    rail.className = 'toc-sliding-rail';
    rail.setAttribute('aria-hidden', 'true');
    toc.appendChild(rail);

    function moveRail() {
      var active = toc.querySelector('a.active, a.is-active, li.active > a');
      if (!active) { rail.style.opacity = '0'; return; }
      var tr = toc.getBoundingClientRect();
      var ar = active.getBoundingClientRect();
      rail.style.opacity = '1';
      rail.style.transform = 'translate3d(0, ' + Math.round(ar.top - tr.top + toc.scrollTop) + 'px, 0)';
      rail.style.height = Math.max(16, Math.round(ar.height)) + 'px';
    }

    var mo = new MutationObserver(moveRail);
    mo.observe(toc, { attributes: true, subtree: true, attributeFilter: ['class'] });
    window.addEventListener('resize', moveRail, { passive: true });
    setTimeout(moveRail, 250);
  }

  // =========================================================================
  // 9. TEXT DECODE — typographic scramble wave with accent edge & clean settle
  // =========================================================================
  function decodeHeadline(el) {
    if (!el || el.dataset.tdRunning === '1') return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var origHTML = el.innerHTML;
    var origHeight = el.getBoundingClientRect().height;
    el.dataset.tdRunning = '1';
    el.style.minHeight = Math.ceil(origHeight) + 'px';
    el.classList.add('is-decoding');

    var glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·+';
    var charSpans = [];

    // Wrap every visible character inside a lightweight span while keeping <em>/<br> intact
    function wrapTextNodes(parent) {
      Array.from(parent.childNodes).forEach(function (node) {
        if (node.nodeType === 3) {
          var text = node.nodeValue;
          if (!text || !text.trim()) return;
          var frag = document.createDocumentFragment();
          for (var i = 0; i < text.length; i++) {
            var ch = text[i];
            if (ch === ' ' || ch === '\n' || ch === '\t') {
              frag.appendChild(document.createTextNode(ch));
            } else {
              var span = document.createElement('span');
              span.className = 'td-ch td-pending';
              span.dataset.target = ch;
              // Match width closely during scramble so the headline never jumps
              span.textContent = glyphs[(i * 7 + ch.charCodeAt(0)) % glyphs.length];
              frag.appendChild(span);
              charSpans.push(span);
            }
          }
          parent.replaceChild(frag, node);
        } else if (node.nodeType === 1 && node.tagName !== 'BR') {
          wrapTextNodes(node);
        }
      });
    }

    wrapTextNodes(el);
    if (!charSpans.length) {
      el.innerHTML = origHTML;
      el.style.minHeight = '';
      el.classList.remove('is-decoding');
      delete el.dataset.tdRunning;
      return;
    }

    var caret = document.createElement('span');
    caret.className = 'td-caret';
    caret.setAttribute('aria-hidden', 'true');
    charSpans[0].parentNode.insertBefore(caret, charSpans[0].nextSibling);

    var total = charSpans.length;
    var duration = 960;
    var start = null;
    var lastGlyphTick = 0;

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function frame(ts) {
      if (start === null) start = ts;
      var raw = Math.min(1, (ts - start) / duration);
      var eased = easeOutCubic(raw);
      var resolved = Math.floor(eased * total);
      var shouldShuffle = ts - lastGlyphTick >= 42;
      if (shouldShuffle) lastGlyphTick = ts;

      for (var i = 0; i < total; i++) {
        var sp = charSpans[i];
        if (i < resolved) {
          if (!sp.classList.contains('td-done')) {
            sp.textContent = sp.dataset.target;
            sp.className = 'td-ch td-done';
          }
        } else if (i < resolved + 3) {
          if (shouldShuffle || !sp.classList.contains('td-active')) {
            sp.textContent = glyphs[(Math.floor(ts / 40) + i * 5) % glyphs.length];
          }
          sp.className = 'td-ch td-active';
        } else {
          if (shouldShuffle && (i + Math.floor(ts / 120)) % 3 === 0) {
            sp.textContent = glyphs[(Math.floor(ts / 90) + i * 11) % glyphs.length];
          }
          sp.className = 'td-ch td-pending';
        }
      }

      // Ride caret smoothly right beside the leading edge of the wave
      var anchorIdx = Math.min(total - 1, Math.max(0, resolved));
      var anchor = charSpans[anchorIdx];
      if (anchor && anchor.parentNode && caret.previousSibling !== anchor) {
        anchor.parentNode.insertBefore(caret, anchor.nextSibling);
      }

      if (raw < 1) {
        requestAnimationFrame(frame);
      } else {
        // Restore exact clean original HTML (zero leftover spans / SEO intact)
        el.innerHTML = origHTML;
        el.style.minHeight = '';
        el.classList.remove('is-decoding');
        delete el.dataset.tdRunning;
      }
    }

    requestAnimationFrame(frame);
  }

  function initTextDecode() {
    var headline = document.querySelector('.bb-title, .ph-title');
    if (!headline) return;
    setTimeout(function () { decodeHeadline(headline); }, 180);
  }

  // =========================================================================
  // 10. CONTINUE READING STRIP (homepage, reads existing ks_recent_docs)
  // =========================================================================
  function initContinueReading() {
    var sec = document.getElementById('hm-continue');
    var grid = document.getElementById('hm-continue-grid');
    var clearBtn = document.getElementById('hm-continue-clear');
    if (!sec || !grid) return;

    function esc(s) {
      return String(s || '').replace(/[&<>"']/g, function (c) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
      });
    }

    function render() {
      var recents = [];
      try { recents = JSON.parse(localStorage.getItem('ks_recent_docs') || '[]'); } catch (e) {}
      if (!recents || !recents.length) {
        sec.hidden = true;
        grid.innerHTML = '';
        return;
      }
      grid.innerHTML = recents.slice(0, 3).map(function (item) {
        return (
          '<a class="hm-continue-card" href="' + esc(item.url) + '">' +
          '  <span class="hm-continue-meta"><span>' + esc(item.section || 'Guide') + '</span><i class="fas fa-arrow-right" aria-hidden="true"></i></span>' +
          '  <span class="hm-continue-title">' + esc(item.title) + '</span>' +
          '  <span class="hm-continue-sub">Continue reading</span>' +
          '</a>'
        );
      }).join('');
      sec.hidden = false;
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        try { localStorage.removeItem('ks_recent_docs'); } catch (e) {}
        render();
      });
    }
    render();
  }

  // =========================================================================
  // 11. DIAGRAM & INFOGRAPHIC LIGHTBOX (click any img / mermaid SVG to zoom)
  // =========================================================================
  function initDiagramLightbox() {
    var article = document.querySelector('.doc-article');
    if (!article) return;

    var overlay = document.createElement('div');
    overlay.className = 'ks-lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Zoomed diagram view');
    overlay.innerHTML =
      '<button type="button" class="ks-lightbox-close" aria-label="Close zoom"><i class="fas fa-xmark"></i></button>' +
      '<div class="ks-lightbox-stage"></div>' +
      '<div class="ks-lightbox-caption"></div>';
    document.body.appendChild(overlay);

    var stage = overlay.querySelector('.ks-lightbox-stage');
    var caption = overlay.querySelector('.ks-lightbox-caption');
    var closeBtn = overlay.querySelector('.ks-lightbox-close');

    function close() {
      overlay.classList.remove('is-open');
      document.body.style.overflow = '';
      setTimeout(function () { stage.innerHTML = ''; caption.textContent = ''; }, 200);
    }

    function openNode(el, label) {
      stage.innerHTML = '';
      var clone = el.cloneNode(true);
      clone.removeAttribute('width');
      clone.removeAttribute('height');
      clone.style.maxWidth = '92vw';
      clone.style.maxHeight = '86vh';
      stage.appendChild(clone);
      caption.textContent = label || 'Click anywhere or press Esc to close';
      overlay.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }

    article.addEventListener('click', function (e) {
      if (e.target.closest('a, button, #nca-app, .exam-app-wrapper')) return;
      var img = e.target.closest('img:not(.no-lightbox)');
      if (img) {
        openNode(img, img.alt || '');
        return;
      }
      var svg = e.target.closest('.mermaid svg');
      if (svg) {
        openNode(svg, 'Mermaid diagram — press Esc to close');
      }
    });

    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) close();
    });
  }

  // =========================================================================
  // 12. ARROW-KEY SERIES NAVIGATION (Left / Right on doc pages)
  // =========================================================================
  function initSeriesArrowNav() {
    var nav = document.querySelector('.doc-page-nav');
    if (!nav) return;

    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var active = document.activeElement;
      var tag = (active && active.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (active && active.isContentEditable)) return;
      if (active && active.closest && active.closest('#nca-app, #aif-app, .exam-app-wrapper, .ks-search-overlay.open, .ks-lightbox.is-open, dialog[open]')) return;
      var lb = document.querySelector('.ks-lightbox.is-open, .ks-search-overlay.open');
      if (lb) return;
      var ncaQuiz = document.getElementById('quiz');
      var aifQuiz = document.getElementById('aif-quiz');
      if ((ncaQuiz && !ncaQuiz.hidden) || (aifQuiz && !aifQuiz.hidden)) return;

      var link = e.key === 'ArrowLeft'
        ? nav.querySelector('a.prev, a:not(.next)')
        : nav.querySelector('a.next');
      if (link && link.href) window.location.href = link.href;
    });
  }

  // =========================================================================
  // 13. KEYBOARD SHORTCUTS SHEET ('?' key)
  // =========================================================================
  function initShortcutsSheet() {
    var overlay = document.createElement('div');
    overlay.className = 'ks-shortcuts-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Keyboard shortcuts');
    overlay.innerHTML =
      '<div class="ks-shortcuts-card">' +
      '  <div class="ks-shortcuts-head">' +
      '    <h3>Keyboard shortcuts</h3>' +
      '    <button type="button" class="ks-shortcuts-close" aria-label="Close"><i class="fas fa-xmark"></i></button>' +
      '  </div>' +
      '  <ul class="ks-shortcuts-list">' +
      '    <li><span>Expand inline search</span><span><kbd>/</kbd></span></li>' +
      '    <li><span>Open full search modal</span><span><kbd>⌘</kbd><kbd>K</kbd></span></li>' +
      '    <li><span>Previous / next guide</span><span><kbd>←</kbd><kbd>→</kbd></span></li>' +
      '    <li><span>Close popup / search / zoom</span><span><kbd>Esc</kbd></span></li>' +
      '    <li><span>Toggle this sheet</span><span><kbd>?</kbd></span></li>' +
      '  </ul>' +
      '</div>';
    document.body.appendChild(overlay);

    var closeBtn = overlay.querySelector('.ks-shortcuts-close');
    function close() { overlay.classList.remove('is-open'); }
    function toggle() { overlay.classList.toggle('is-open'); }

    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) { close(); return; }
      if (e.key !== '?' || e.metaKey || e.ctrlKey || e.altKey) return;
      var active = document.activeElement;
      var tag = (active && active.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (active && active.isContentEditable)) return;
      e.preventDefault();
      toggle();
    });
  }

  // =========================================================================
  // BOOTSTRAP INITIALIZATION
  // =========================================================================
  function initAll() {
    initPageTransitions();
    initParticles();
    initThemePresetsDropdown();
    initDocTocRail();
    initTextDecode();
    initContinueReading();
    initDiagramLightbox();
    initSeriesArrowNav();
    initShortcutsSheet();
    initScrollReveal();
    initMobileNav();
    initFooterYear();
    initHubFilters();
  }

  // Execute
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

})();

