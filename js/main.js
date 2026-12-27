(function () {
  /* Fill these in to make the forms deliver messages */
  var CONFIG = {
    formEndpoint: "",  /* e.g. a Formspree URL */
    email: ""          /* your public business email; used if there is no endpoint */
  };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var links = [["Home", "index.html"], ["Work", "work.html"], ["About Us", "about.html"], ["Services", "services.html"], ["Contact", "contact.html"]];
  var nav = links.map(function (l) { return '<a href="' + l[1] + '">' + l[0] + "</a>"; }).join("");
  var logo = '<a class="logo" href="index.html">pixel<i>junkies</i></a>';
  var legal = '<a href="terms.html">Terms of Service</a> <a href="privacy.html">Privacy Policy</a>';

  document.body.insertAdjacentHTML("afterbegin", '<header class="bar">' + logo + '<button class="pill" id="open" aria-expanded="false">Menu</button></header>');
  document.body.insertAdjacentHTML("beforeend",
    '<div class="marquee" aria-hidden="true"><span>' + new Array(5).join("web design &#10022; web dev &#10022; copywriting &#10022; meta ads &#10022; google ads &#10022; ") + "</span></div>" +
    '<footer><div class="ftop"><nav>' + nav + '</nav></div><div class="mascot">' + PJArt.mascot() + "</div>" +
    '<div class="loop"><h3>Stay in the loop.</h3><p>New work, bad jokes, and things worth sharing.</p><form data-form="newsletter"><input type="email" name="email" required placeholder="name@email.com" aria-label="Email"><button class="pill">Subscribe</button></form><p class="note" role="status"></p></div>' +
    '<div class="fine"><span>' + new Date().getFullYear() + " &copy; pixeljunkies</span>" + legal + "</div></footer>" +
    '<div class="menu" id="menu" hidden role="dialog" aria-label="Menu"><nav>' + nav + '</nav><div class="dim"></div><svg class="beam"></svg>' +
    '<div class="top">' + logo + '<button class="pill" id="close">&#127916; Close</button></div><p class="foot">' + legal + "</p></div>");

  $$(".menu nav a, .ftop nav a").forEach(function (a) { if (location.pathname.split("/").pop() === a.getAttribute("href")) a.setAttribute("aria-current", "page"); });
  $$("[data-scene]").forEach(function (e) { e.innerHTML = PJArt.scene(e.dataset.scene); if (e.dataset.tag) e.insertAdjacentHTML("beforeend", '<span class="tag">' + e.dataset.tag + "</span>"); });
  $$("[data-hero]").forEach(function (e) { e.innerHTML = PJArt.hero(); });

  /* ---- menu with a cinema lamp that follows the pointer ---- */
  var menu = $("#menu"), beam = $(".beam", menu), tx, ty, x, y, moved = 0, raf;
  function frame(t) {
    var w = innerWidth, h = innerHeight;
    if (t - moved > 2500) { tx = w / 2 + Math.sin(t / 900) * w * .2; ty = h / 2 + Math.sin(t / 1400) * h * .26; }
    x += (tx - x) * .1; y += (ty - y) * .1;
    var lx = w * .88, ly = h * .76, a = Math.atan2(y - ly, x - lx), len = Math.hypot(x - lx, y - ly) + 120, s = w < 600 ? .6 : 1;
    function pt(d, off) { return (lx + Math.cos(a) * d - Math.sin(a) * off) + "," + (ly + Math.sin(a) * d + Math.cos(a) * off); }
    menu.style.setProperty("--x", x + "px"); menu.style.setProperty("--yy", y + "px");
    beam.innerHTML = '<defs><linearGradient id="lg" gradientUnits="userSpaceOnUse" x1="' + lx + '" y1="' + ly + '" x2="' + x + '" y2="' + y + '"><stop stop-color="#fff3b0" stop-opacity=".75"/><stop offset="1" stop-color="#ffc700" stop-opacity=".12"/></linearGradient></defs>' +
      '<polygon fill="url(#lg)" points="' + [pt(52 * s, -34 * s), pt(len, -210 * s), pt(len, 210 * s), pt(52 * s, 34 * s)].join(" ") + '"/>' +
      '<g stroke="#8a8a8a" stroke-width="7" stroke-linecap="round" fill="none"><path d="M' + lx + " " + ly + "V" + h + "M" + lx + " " + (h - 70) + "l-55 70M" + lx + " " + (h - 70) + 'l55 70"/></g>' +
      '<g transform="translate(' + lx + " " + ly + ") rotate(" + a * 180 / Math.PI + ") scale(" + s + ')"><rect x="-52" y="-38" width="90" height="76" rx="16" fill="#555" stroke="#aaa" stroke-width="4"/>' +
      '<path d="M38-38l34-22v30L48-24zM38 38l34 22V30L48 24z" fill="#777"/><ellipse cx="42" rx="13" ry="32" fill="#fff6c4"/><path d="M-40-20v40M-25-22v44M-10-22v44" stroke="#222" stroke-width="6"/></g>';
    /* the word the light is on turns into pixel type */
    $$("nav a", menu).forEach(function (l) {
      var b = l.getBoundingClientRect(), hit = y >= b.top && y < b.bottom && Math.abs(x - (b.left + b.width / 2)) < Math.max(b.width / 2, 200);
      if (hit !== l.classList.contains("lit")) {
        l.classList.toggle("lit", hit);
        var h = l.getAttribute("href");
        var wacky = { "index.html": "Take me back", "work.html": "Ooh, shiny", "about.html": "Who dis?", "services.html": "Take my money", "contact.html": "Slide in" };
        l.textContent = hit ? wacky[h] : links.filter(function (k) { return k[1] === h; })[0][0];
      }
    });
    raf = requestAnimationFrame(frame);
  }
  function point(e) { tx = e.clientX; ty = e.clientY; moved = performance.now(); }
  menu.addEventListener("pointermove", point); menu.addEventListener("pointerdown", point);
  $$("nav a", menu).forEach(function (a) { a.addEventListener("focus", function () { var b = a.getBoundingClientRect(); point({ clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 }); }); });
  function toggle(open) {
    menu.hidden = !open; document.documentElement.style.overflow = open ? "hidden" : ""; $("#open").setAttribute("aria-expanded", open);
    cancelAnimationFrame(raf);
    if (open) { x = tx = innerWidth / 2; y = ty = innerHeight / 2; moved = 0; raf = requestAnimationFrame(frame); $("#close").focus(); }
  }
  $("#open").onclick = function () { toggle(true); };
  $("#close").onclick = function () { toggle(false); $("#open").focus(); };

  /* ---- show reel ---- */
  var reelTimer;
  function closeReel() { clearInterval(reelTimer); var l = $(".lightbox"); if (l) l.remove(); }
  $$("[data-reel]").forEach(function (b) {
    b.onclick = function () {
      var order = ["web", "dev", "copy", "meta", "ads", "fun"], i = 0;
      document.body.insertAdjacentHTML("beforeend", '<div class="lightbox"><div class="screen"></div><button class="pill">Close reel</button></div>');
      var show = function () { $(".lightbox .screen").innerHTML = PJArt.scene(order[i++ % order.length]).replace("slice", "meet"); };
      show(); reelTimer = setInterval(show, 2200); $(".lightbox button").onclick = closeReel; $(".lightbox button").focus();
    };
  });
  addEventListener("keydown", function (e) { if (e.key === "Escape") { closeReel(); if (!menu.hidden) { toggle(false); $("#open").focus(); } } });

  /* ---- services scroll carousel ---- */
  var sc = $(".scroller");
  if (sc) {
    var slides = $$(".slide", sc), dots = $$(".dots b", sc);
    var onScroll = function () {
      var p = -sc.getBoundingClientRect().top / (sc.offsetHeight - innerHeight);
      var i = Math.max(0, Math.min(slides.length - 1, Math.floor(p * slides.length)));
      slides.forEach(function (s, n) { s.classList.toggle("on", n === i); s.inert = n !== i; });
      dots.forEach(function (d, n) { d.classList.toggle("on", n === i); });
    };
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); onScroll();
  }

  /* ---- work filter (also reads ?type=) ---- */
  var filters = $$("[data-filter]");
  function filter(v) {
    filters.forEach(function (b) { b.classList.toggle("on", b.dataset.filter === v); });
    $$("[data-types]").forEach(function (f) { f.hidden = v !== "all" && f.dataset.types.split(" ").indexOf(v) < 0; });
  }
  filters.forEach(function (b) { b.onclick = function () { filter(b.dataset.filter); }; });
  var want = new URLSearchParams(location.search).get("type");
  if (filters.length) filter(filters.some(function (b) { return b.dataset.filter === want; }) ? want : "all");

  /* ---- squash the bug game ---- */
  var arena = $(".arena");
  if (arena) {
    var n = 0, bug = document.createElement("button");
    bug.innerHTML = PJArt.bug(); bug.setAttribute("aria-label", "Squash the bug"); arena.appendChild(bug);
    /* every 100 squashes: the bug gets smaller, quicker and hops more often */
    var level = 0, timer;
    var hop = function () {
      var size = Math.max(34, 74 - level * 10), wait = Math.max(450, 1400 - level * 250);
      bug.style.width = size + "px";
      bug.style.transitionDuration = Math.max(.08, .25 - level * .05) + "s";
      bug.style.left = Math.random() * (arena.clientWidth - size) + "px";
      bug.style.top = Math.random() * (arena.clientHeight - size) + "px";
      clearTimeout(timer); timer = setTimeout(hop, wait);
    };
    var splat = function (cx, cy) {
      var s = '<svg viewBox="-100 -100 200 200"><g class="core" fill="#c4001a"><circle r="26"/>';
      for (var i = 0; i < 14; i++) {
        var a = Math.random() * 6.283, d = 30 + Math.random() * 25;
        s += '<circle cx="' + Math.cos(a) * d * .7 + '" cy="' + Math.sin(a) * d * .7 + '" r="' + (6 + Math.random() * 10) + '"/>';
      }
      s += "</g>";
      for (i = 0; i < 16; i++) {
        a = Math.random() * 6.283; d = 55 + Math.random() * 40;
        s += '<circle class="drop" fill="#e00020" r="' + (2 + Math.random() * 6) + '" style="--dx:' + Math.cos(a) * d + "px;--dy:" + Math.sin(a) * d + 'px"/>';
      }
      var el = document.createElement("div");
      el.className = "splat"; el.style.left = cx + "px"; el.style.top = cy + "px"; el.innerHTML = s + "</svg>";
      arena.appendChild(el);
      setTimeout(function () { el.remove(); }, 2500);
    };
    bug.onclick = function () {
      $("#score").textContent = ++n;
      level = Math.floor(n / 100);
      if (n === 50) $("#taunt").textContent = "Wow, you really are unemployed.";
      if (level && n % 100 === 0) $("#taunt").textContent = "Level " + (level + 1) + ". The bugs are getting serious.";
      var a = arena.getBoundingClientRect(), b = bug.getBoundingClientRect();
      splat(b.left - a.left + b.width / 2, b.top - a.top + b.height / 2);
      hop();
    };
    hop();
  }

  /* ---- forms ---- */
  $$("form[data-form]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var note = f.parentNode.querySelector(".note"), data = new FormData(f);
      data.append("form", f.dataset.form);
      if (CONFIG.formEndpoint) {
        note.textContent = "Sending...";
        fetch(CONFIG.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
          .then(function (r) { if (!r.ok) throw 0; f.reset(); note.textContent = "Got it. We'll be in touch."; })
          .catch(function () { note.textContent = "That didn't send. Please try again."; });
      } else if (CONFIG.email) {
        var body = []; data.forEach(function (v, k) { body.push(k + ": " + v); });
        location.href = "mailto:" + CONFIG.email + "?subject=" + encodeURIComponent("Hello pixeljunkies") + "&body=" + encodeURIComponent(body.join("\n"));
        note.textContent = "Opening your email app...";
      } else note.textContent = "Our inbox isn't hooked up yet, so nothing was sent.";
    });
  });

  /* ---- the hero shrinks into the Featured Work grid ---- */
  var zoom = $(".zoom");
  if (zoom) {
    var stage = $(".stage", zoom), hero = $(".hero", zoom), slot = $(".slot", zoom), copy = $(".copy", hero), board = $(".board", zoom);
    var shrink = function () {
      hero.style.setProperty("--ch", copy.offsetHeight + "px");
      var p = Math.max(0, Math.min(1, -zoom.getBoundingClientRect().top / (zoom.offsetHeight - stage.offsetHeight) / .85));
      var e = p * p * (3 - 2 * p), s = stage.getBoundingClientRect(), t = slot.getBoundingClientRect();
      var mix = function (a, b) { return a + (b - a) * e + "px"; };
      hero.style.left = mix(0, t.left - s.left); hero.style.top = mix(0, t.top - s.top);
      hero.style.width = mix(s.width, t.width); hero.style.height = mix(s.height, t.height);
      hero.style.borderRadius = mix(0, 18);
      copy.style.opacity = Math.max(0, 1 - p * 3); copy.style.visibility = p > .33 ? "hidden" : "visible";
      $(".funbtn", hero).style.visibility = p > .5 ? "hidden" : "visible";
      /* crop toward the crew as the hero becomes a card */
      var office = $(".office", hero);
      var stacked = matchMedia("(max-width:800px),(max-aspect-ratio:3/2)").matches;
      if (office) office.setAttribute("viewBox", stacked ? (p > .5 ? "380 40 1220 700" : "630 40 940 700") : (600 * e) + " 0 " + (1600 - 600 * e) + " 760");
      if (office) office.setAttribute("preserveAspectRatio", !stacked ? "xMaxYMax slice" : p > .5 ? "xMidYMid slice" : "xMidYMid meet");
      board.style.setProperty("--in", e);
      hero.style.setProperty("--fade", Math.max(0, 1 - p * 1.6));
      slot.classList.toggle("done", p === 1);
    };
    addEventListener("load", shrink); if (document.fonts) document.fonts.ready.then(shrink);
    addEventListener("scroll", shrink, { passive: true }); addEventListener("resize", shrink); shrink();
  }

  /* no header bar, so switch the logo and button to black over light sections */
  var bar = $(".bar");
  function tone() {
    var dark = $$(".hero, .page-hero, .scroller, .section.dark, footer").some(function (e) {
      var r = e.getBoundingClientRect(); return r.top <= 44 && r.bottom >= 44;
    });
    bar.classList.toggle("on-light", !dark);
    bar.classList.toggle("scrolled", scrollY > (zoom ? zoom.offsetHeight - innerHeight + 60 : 60));
  }
  addEventListener("scroll", tone, { passive: true }); addEventListener("resize", tone); tone();

  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); });
  $$(".rise").forEach(function (e) { io.observe(e); });
})();
