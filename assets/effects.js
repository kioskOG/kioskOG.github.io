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
  // 9. TEXT DECODE — letters scramble cleanly, then resolve into headline
  // =========================================================================
  function decodeHeadline(el) {
    if (!el) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789/+#';
    // Walk text nodes so nested <em>, <br>, <span> markup stays intact
    var nodes = [];
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) {
      if (n.nodeValue && n.nodeValue.trim().length > 0) {
        nodes.push({ node: n, target: n.nodeValue });
      }
    }
    if (!nodes.length) return;
    var total = nodes.reduce(function (sum, item) { return sum + item.target.length; }, 0);
    var start = null;
    var duration = 680;
    el.classList.add('is-decoding');

    function frame(ts) {
      if (start === null) start = ts;
      var progress = Math.min(1, (ts - start) / duration);
      var resolved = Math.floor(progress * total);
      var seen = 0;

      nodes.forEach(function (item) {
        var out = '';
        var str = item.target;
        for (var i = 0; i < str.length; i++) {
          var ch = str[i];
          if (ch === ' ' || ch === '\n' || ch === '\t' || seen < resolved) {
            out += ch;
          } else if (seen < resolved + 5) {
            out += glyphs[(Math.floor(ts / 35) + i * 7 + seen * 3) % glyphs.length];
          } else {
            out += glyphs[(i * 11 + seen * 5) % glyphs.length];
          }
          seen++;
        }
        item.node.nodeValue = out;
      });

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        nodes.forEach(function (item) { item.node.nodeValue = item.target; });
        el.classList.remove('is-decoding');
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
  // BOOTSTRAP INITIALIZATION
  // =========================================================================
  function initAll() {
    initPageTransitions();
    initParticles();
    initThemePresetsDropdown();
    initDocTocRail();
    initTextDecode();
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

