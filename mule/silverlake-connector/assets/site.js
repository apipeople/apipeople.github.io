// Silverlake Connector documentation site: theme toggle, mobile navigation, outline highlighting,
// copy buttons on code blocks and back-to-top. The pages work without it.
(function () {
  var root = document.documentElement;

  // Theme: follows the system unless the reader picked one (remembered per browser).
  var themeBtn = document.querySelector('.theme-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var dark = root.getAttribute('data-theme')
        ? root.getAttribute('data-theme') === 'dark'
        : window.matchMedia('(prefers-color-scheme: dark)').matches;
      var next = dark ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('sl-docs-theme', next); } catch (e) { /* storage unavailable */ }
    });
  }

  // Mobile navigation drawer.
  var menuBtn = document.querySelector('.menu-btn');
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
        document.body.classList.remove('nav-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
    document.body.addEventListener('click', function (e) {
      if (document.body.classList.contains('nav-open') && !e.target.closest('.sidenav, .menu-btn')) {
        document.body.classList.remove('nav-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // "On this page": open in the side column, collapsed above the content on narrow screens.
  var tocDetails = document.querySelector('.pagetoc details');
  var wide = window.matchMedia('(min-width: 1201px)');
  function syncToc() { if (tocDetails) tocDetails.open = wide.matches; }
  syncToc();
  if (wide.addEventListener) wide.addEventListener('change', syncToc);
  if (tocDetails) {
    tocDetails.addEventListener('click', function (e) {
      if (e.target.closest('a') && !wide.matches) tocDetails.open = false;
    });
    tocDetails.querySelector('summary').addEventListener('click', function (e) {
      if (wide.matches) e.preventDefault();
    });
  }

  // Highlight the outline entry of the section being read.
  var links = Array.prototype.slice.call(document.querySelectorAll('.pagetoc a[href^="#"]'));
  if (links.length && 'IntersectionObserver' in window) {
    var byId = {};
    links.forEach(function (a) { byId[decodeURIComponent(a.getAttribute('href').slice(1))] = a; });
    var headings = Object.keys(byId).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var visible = {};
    var current = null;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      var first = null;
      for (var i = 0; i < headings.length; i++) {
        if (visible[headings[i].id]) { first = headings[i]; break; }
      }
      if (!first) return;
      if (current) current.classList.remove('active');
      current = byId[first.id];
      current.classList.add('active');
      if (wide.matches) {
        var box = current.closest('.pagetoc');
        var top = current.offsetTop;
        if (top < box.scrollTop || top > box.scrollTop + box.clientHeight - 40) box.scrollTop = top - 80;
      }
    }, { rootMargin: '-64px 0px -60% 0px' });
    headings.forEach(function (h) { observer.observe(h); });
  }

  // Language label and copy button on code blocks.
  document.querySelectorAll('.listingblock pre').forEach(function (pre) {
    var block = pre.closest('.listingblock');
    var code = pre.querySelector('code');
    var lang = code && code.getAttribute('data-lang');
    if (lang) {
      var label = document.createElement('span');
      label.className = 'code-lang';
      label.textContent = lang;
      block.insertBefore(label, block.firstChild);
    }
    if (!navigator.clipboard) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = 'Copy';
    btn.setAttribute('aria-label', 'Copy code to clipboard');
    btn.addEventListener('click', function () {
      navigator.clipboard.writeText((code || pre).innerText).then(function () {
        btn.textContent = 'Copied';
        btn.classList.add('copied');
        setTimeout(function () { btn.textContent = 'Copy'; btn.classList.remove('copied'); }, 1600);
      });
    });
    block.appendChild(btn);
  });

  // Back to top.
  var backtop = document.querySelector('.backtop');
  if (backtop) {
    window.addEventListener('scroll', function () {
      backtop.classList.toggle('show', window.scrollY > 900);
    }, { passive: true });
    backtop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }
})();
