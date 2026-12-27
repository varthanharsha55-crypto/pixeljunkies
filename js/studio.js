/* Footer: 3 AM on the rooftop. The sun comes up while the crew is still at it. */
(function () {
  var I = "#10002b", Y = "#ffc700", W = "#fdfaea", M = "#ff2e88", C = "#19d3ff";
  var holder = document.querySelector("footer .mascot");
  if (!holder) return;
  function path(d, f, sw, extra) { return '<path d="' + d + '" fill="' + f + '" stroke="' + I + '" stroke-width="' + (sw === undefined ? 5 : sw) + '" stroke-linejoin="round" stroke-linecap="round"' + (extra || "") + "/>"; }
  function line(d, w, c, extra) { return '<path d="' + d + '" fill="none" stroke="' + (c || I) + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || "") + "/>"; }
  function dot(x, y, r, f, extra) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (extra || "") + "/>"; }
  function box(x, y, w, h, f, rx, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + f + '"' + (extra || "") + "/>"; }

  /* sitting cross-legged, laptop in the lap, screen light on the face */
  function person(n, x, y, o) {
    var s = '<ellipse cx="0" cy="118" rx="96" ry="14" fill="' + I + '" opacity=".45"/>';
    s += path("M-82 100Q-60 66 0 80Q60 66 82 100Q60 124 0 112Q-60 124-82 100Z", o.pants);
    s += '<g class="who w' + n + '">' + path("M-48 92Q-52 14 0 10Q52 14 48 92Z", o.shirt) + path("M20 16Q50 30 46 90H26Q34 46 10 14Z", I, 0, ' opacity=".28"');
    s += dot(0, -30, 36, o.skin, ' stroke="' + I + '" stroke-width="5"') + path(o.shape, o.hair);
    s += '<g class="blink">' + dot(-12, -28, 4.5, I) + dot(13, -28, 4.5, I) + "</g>" + path("M-12-14H13Q9 0 0 0Q-8 0-12-14Z", W, 4);
    s += line("M-32-6Q-20 22 2 24Q24 22 32-6", 6, C, ' opacity=".55"');
    if (o.smoke) s += '<g transform="rotate(12 10 -10)">' + box(10, -13, 36, 7, W) + box(42, -13, 8, 7, "#ff7a00") + "</g>" + '<g class="smoke">' + line("M52-6q16-16 0-30t6-32", 5, "#ffffff99") + "</g>";
    s += "</g>";
    s += '<ellipse class="glow" cx="0" cy="58" rx="76" ry="52" fill="url(#screen)"/>';
    s += path("M-42 100L-36 46H36L42 100Z", "#d9d2f5") + dot(0, 74, 8, o.logo) + path("M-52 100H52L46 110H-46Z", "#a99be0");
    s += '<g class="tap">' + dot(-50, 98, 10, o.skin, ' stroke="' + I + '" stroke-width="4"') + '</g><g class="tap b">' + dot(50, 98, 10, o.skin, ' stroke="' + I + '" stroke-width="4"') + "</g>";
    return '<g transform="translate(' + x + " " + y + ')">' + s + "</g>";
  }

  function scene() {
    var s = '<defs><linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0c0030"/><stop offset="1" stop-color="#3a0c8c"/></linearGradient>' +
      '<linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3d1a9e"/><stop offset=".55" stop-color="#ff2e88"/><stop offset="1" stop-color="#ffc700"/></linearGradient>' +
      '<radialGradient id="screen"><stop stop-color="#8ff0ff" stop-opacity=".75"/><stop offset="1" stop-color="#19d3ff" stop-opacity="0"/></radialGradient></defs>';
    s += box(0, 0, 1000, 480, "url(#night)") + box(0, 0, 1000, 420, "url(#dawn)", 0, ' class="dawnsky"');
    var stars = "";
    for (var i = 0; i < 34; i++) stars += dot((i * 149) % 990 + 5, (i * 67) % 190 + 10, i % 5 ? 2 : 3.5, W);
    s += '<g class="stars">' + stars + "</g>";
    s += '<g class="moon">' + path("M110 50a34 34 0 1 0 36 48a28 28 0 0 1-36-48Z", W, 4) + "</g>";
    s += '<g class="sun">' + dot(690, 270, 92, "#ffe27a") + dot(690, 270, 66, W) + "</g>";
    [[0, 90, 190], [88, 70, 250], [156, 110, 160], [264, 80, 220], [342, 120, 270], [460, 70, 200], [528, 100, 290], [626, 130, 310], [754, 90, 230], [842, 80, 180], [920, 90, 250]].forEach(function (b, n) {
      s += box(b[0], b[2], b[1], 420 - b[2], n % 2 ? "#24085e" : "#1b0549");
      for (var r = 0; r < 4; r++) for (var c = 0; c < 3; c++) if ((n + r * 2 + c) % 4 === 0) s += box(b[0] + 14 + c * (b[1] - 40) / 2, b[2] + 18 + r * 30, 11, 15, Y, 0, ' class="win"');
    });
    /* rooftop */
    s += path("M-10 370H1010V490H-10Z", "#32106e") + box(0, 370, 1000, 12, "#6b35d6") + line("M0 420H1000M0 456H1000", 3, "#4a1ca0");
    for (i = 0; i < 12; i++) s += line("M" + (i * 90 + 30) + " 382L" + (i * 110 - 60) + " 480", 3, "#4a1ca0");
    /* fairy lights */
    s += line("M30 150Q250 240 500 165Q750 240 970 150", 3, I);
    for (i = 1; i < 16; i++) { var x = 30 + i * 59, t = (x < 500 ? (x - 30) / 470 : (x - 500) / 470), yy = (x < 500 ? (1 - t) * (1 - t) * 150 + 2 * t * (1 - t) * 240 + t * t * 165 : (1 - t) * (1 - t) * 165 + 2 * t * (1 - t) * 240 + t * t * 150); s += dot(x, yy + 9, 8, [Y, M, C][i % 3], ' class="bulb d' + (i % 3) + '"'); }
    s += person(0, 190, 318, { skin: "#f2b98c", shirt: M, pants: "#2f7bff", hair: "#7a3b12", logo: M, shape: "M-38-34Q-36-78 4-74Q40-76 38-38Q18-56-2-50Q-22-46-38-34Z" });
    s += person(1, 395, 336, { skin: "#8d5a3b", shirt: C, pants: "#4a2a8c", hair: I, logo: Y, shape: "M-38-26Q-48-72 0-70Q48-72 38-26Q26-56 0-52Q-26-56-38-26ZM-14-68a17 17 0 1 1 28 0Z" });
    s += person(2, 610, 330, { skin: "#e0a070", shirt: Y, pants: "#1f9e8f", hair: "#ff7a00", logo: "#6b00ff", smoke: true, shape: "M-38-34L-46-70L-20-60L-6-86L10-62L34-80L32-56L48-52L36-34Q0-62-38-34Z" });
    s += person(3, 815, 320, { skin: "#c98b62", shirt: "#9b6bff", pants: "#241052", hair: M, logo: C, shape: "M-39-36Q-38-78 0-78Q38-78 39-36Z" });
    /* coffee and pizza */
    [[292, 420], [716, 430]].forEach(function (q) { s += path("M" + q[0] + " " + q[1] + "h24l-3 30h-18Z", W, 4) + '<g class="smoke">' + line("M" + (q[0] + 12) + " " + (q[1] - 6) + "q10-10 0-20t2-20", 4, "#ffffff77") + "</g>"; });
    s += path("M472 442L546 426L536 466Z", Y, 4) + dot(516, 444, 6, M) + dot(531, 436, 5, M);
    return '<svg viewBox="0 0 1000 480" role="img" aria-label="Four teammates working on a rooftop as the sun rises">' + s + "</svg>";
  }

  holder.innerHTML = '<div class="roof"><p class="roof-line">Sleepless nights<br>because <span>we love it</span></p>' + scene() + "</div>";
  var roof = holder.firstChild;
  /* the sun starts rising each time the footer comes into view */
  new IntersectionObserver(function (es) { roof.classList.toggle("dawn", es[0].isIntersecting); }, { threshold: .35 }).observe(roof);
})();
