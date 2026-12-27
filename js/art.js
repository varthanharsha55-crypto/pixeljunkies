/* Original pixeljunkies animations, drawn in SVG and moved with CSS */
(function () {
  var Y = "#ffc700", K = "#1f004a", W = "#fdfaea", G = "#3a1178", P = "#6b00ff";
  function r(x, y, w, h, f, rx, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '" rx="' + (rx || 0) + '"' + (c ? ' class="' + c + '"' : "") + "/>"; }
  function o(x, y, s, f, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + s + '" fill="' + f + '"' + (c ? ' class="' + c + '"' : "") + "/>"; }
  function g(x, y, s, inner) { return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' + inner + "</g>"; }
  function txt(x, y, s, f, t, c) { return '<text x="' + x + '" y="' + y + '" font-family="Lilita One,Impact" font-size="' + s + '" text-anchor="middle" fill="' + f + '"' + (c ? ' class="' + c + '"' : "") + ">" + t + "</text>"; }
  function svg(w, h, inner, label) { return '<svg class="art-anim" viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + label + '">' + inner + "</svg>"; }

  /* a junkie: blocky head, shades or eyes, waving arm */
  function buddy(skin, shirt, c, shades) {
    return '<g class="' + c + '">' + r(-45, 60, 90, 110, shirt, 30) +
      r(38, 40, 22, 70, shirt, 11, "wave") + r(-60, 80, 22, 70, shirt, 11) +
      r(-52, -40, 104, 100, skin, 34) + r(-56, -52, 112, 34, K, 17) + r(10, -30, 66, 14, K, 7) +
      (shades ? r(-36, 0, 32, 20, K, 6) + r(8, 0, 32, 20, K, 6) + r(-6, 6, 16, 5, K) : o(-18, 10, 7, K, "blink") + o(20, 10, 7, K, "blink")) +
      '<path d="M-18 34q18 18 38 0" stroke="' + K + '" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      r(-35, 165, 26, 60, G, 10) + r(9, 165, 26, 60, G, 10) + "</g>";
  }

  /* comic-book hero: thick ink, halftone dots, speed lines, stepped "on twos" motion */
  function hero() {
    var I = "#14002e", R = "#ff2e63", C = "#19d3ff";
    function path(d, f, c, sw) { return '<path d="' + d + '" fill="' + f + '" stroke="' + I + '" stroke-width="' + (sw === undefined ? 7 : sw) + '" stroke-linejoin="round" stroke-linecap="round"' + (c ? ' class="' + c + '"' : "") + "/>"; }
    function burst(x, y, outer, inner, n, f, c) {
      var d = "";
      for (var i = 0; i < n * 2; i++) { var a = i * Math.PI / n, q = i % 2 ? inner : outer * (i % 4 ? 1 : .86); d += (i ? "L" : "M") + (x + Math.cos(a) * q) + " " + (y + Math.sin(a) * q * .72); }
      return path(d + "Z", f, c);
    }
    function word(x, y, size, fill, t, rot) { return '<text transform="rotate(' + rot + " " + x + " " + y + ')" x="' + x + '" y="' + y + '" font-family="Bangers,Impact" font-size="' + size + '" text-anchor="middle" letter-spacing="3" fill="' + fill + '" stroke="' + I + '" stroke-width="10" paint-order="stroke">' + t + "</text>"; }
    function hand(x, y) { return o(x, y, 17, "currentColor"); }
    function person(skin, shirt, hair, style, c) {
      var p = '<g class="' + c + '" color="' + skin + '">';
      p += path("M-62 190Q-70 70 0 62Q70 70 62 190Z", shirt);
      p += path("M-52 100L-108 40L-88 22L-34 76Z", shirt, "wave") + '<g stroke="' + I + '" stroke-width="7">' + hand(-103, 26) + hand(96, 128) + "</g>";
      p += path("M48 96L104 118L92 140L42 134Z", shirt);
      p += path("M-52-18Q-54-66 0-66Q54-66 52-18Q50 54 0 60Q-50 54-52-18Z", skin);
      if (style === "cap") p += path("M-56-30Q-52-86 6-82Q54-76 54-34Z", hair) + path("M40-48L92-36L50-28Z", hair);
      if (style === "bun") p += o(0, -82, 26, hair) + path("M-56-6Q-70-78 0-74Q70-78 56-6Q34-46-4-42Q-38-40-56-6Z", hair);
      if (style === "spike") p += path("M-56-24L-66-74L-32-60L-24-100L2-68L30-96L34-60L68-70L54-24Q0-54-56-24Z", hair);
      if (style === "beanie") p += path("M-58-26Q-56-92 0-92Q56-92 58-26Z", hair) + path("M-60-44H60V-22H-60Z", C) + o(0, -96, 13, W);
      p += path("M-38-12Q-22-26-6-12Q-8 10-22 10Q-36 10-38-12Z", W, "", 5) + path("M6-12Q22-26 38-12Q36 10 22 10Q8 10 6-12Z", W, "", 5);
      p += o(-18, -3, 6, I, "blink") + o(20, -3, 6, I, "blink");
      p += path("M-22 24Q0 30 24 20Q14 48-4 45Q-18 42-22 24Z", "#7a0c2e", "", 5);
      return p + "</g>";
    }
    var s = '<defs><pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="9" cy="9" r="4.2" fill="' + I + '"/></pattern>' +
      '<linearGradient id="fadeR" x1="0" x2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>' +
      '<mask id="side"><rect x="500" width="1100" height="760" fill="url(#fadeR)"/></mask></defs>';
    s += r(0, 0, 1600, 760, "#5a00e0");
    var rays = "";
    for (var i = 0; i < 28; i++) { var a = i * Math.PI / 14, a2 = a + .085; rays += "M1040 330L" + (1040 + Math.cos(a) * 1500) + " " + (330 + Math.sin(a) * 1500) + "L" + (1040 + Math.cos(a2) * 1500) + " " + (330 + Math.sin(a2) * 1500) + "Z"; }
    s += '<path d="' + rays + '" fill="#8a2bff"/>';
    s += '<circle cx="1040" cy="330" r="300" fill="' + R + '" stroke="' + I + '" stroke-width="9"/><circle cx="1040" cy="330" r="215" fill="' + Y + '"/>';
    s += '<g mask="url(#side)" opacity=".38">' + r(0, 0, 1600, 760, "url(#dots)") + "</g>";
    /* city skyline */
    var sky = "M0 760V430";
    [[90, 360], [70, 450], [120, 300], [80, 400], [110, 350], [90, 470], [460, 560], [100, 420], [80, 320], [120, 440], [90, 370], [90, 410]].forEach(function (b, n, all) {
      var x = all.slice(0, n).reduce(function (q, v) { return q + v[0]; }, 0); sky += "L" + x + " " + b[1] + "H" + (x + b[0]);
    });
    s += path(sky + "H1600V760Z", "#2b0470");
    for (i = 0; i < 46; i++) { var wx = (i % 2 ? 1420 : 30) + (i * 53) % 170, wy = 470 + (i * 41) % 180; s += r(wx, wy, 13, 18, i % 4 ? Y : C); }
    /* the crew leaping out of the rooftop */
    s += path("M560 650L1520 610L1550 760H530Z", "#1b0247") + path("M560 650L1520 610", "none", "", 12);
    s += g(850, 455, 1.12, person("#f2b98c", Y, R, "cap", "bob")) + g(1030, 390, 1.3, person("#8d5a3b", R, I, "bun", "bob2")) +
      g(1215, 440, 1.18, person("#e0a070", C, "#ff8a00", "spike", "bob d1")) + g(1385, 455, 1.02, person("#c98b62", W, "#6b00ff", "beanie", "bob2 d2"));
    /* comic lettering and speech bubbles */
    s += '<g class="sign"><g class="pow">' + burst(1360, 170, 150, 92, 13, W) + word(1360, 200, 92, R, "BOOM!", -9) + "</g>" +
      path("M610 130Q600 80 690 78H790Q870 80 862 140Q858 192 780 190H735L725 236L700 190H688Q615 188 610 130Z", W, "bob") + word(736, 156, 56, "#6b00ff", "SHIP IT!", 0) +
      '<g class="pow d2">' + word(1180, 96, 72, C, "ZAP!", 10) + "</g></g>";
    for (i = 0; i < 9; i++) s += path("M" + (520 + i * 14) + " " + (300 + i * 38) + "h" + (90 - (i * 17) % 50), "none", "dash d" + (i % 4), 6);
    return svg(1600, 760, s, "Comic-style drawing of the pixeljunkies crew leaping over a city").replace('class="art-anim"', 'class="art-anim comic"');
  }
  var scenes = {
    web: function () { return r(0, 0, 400, 400, P) + r(40, 60, 320, 270, K, 18) + o(65, 82, 6, Y) + o(85, 82, 6, W) + o(105, 82, 6, "#a066ff") +
      r(60, 105, 280, 80, W, 10, "type") + r(60, 200, 85, 100, Y, 10, "pop") + r(158, 200, 85, 100, W, 10, "pop d1") + r(255, 200, 85, 100, Y, 10, "pop d2") +
      '<path class="bob" d="M250 240l60 80-30 0 12 35-22 8-12-36-22 20z" fill="' + W + '" stroke="' + K + '" stroke-width="7"/>'; },
    dev: function () { var s = r(0, 0, 400, 400, G) + r(30, 60, 340, 250, K, 18) + txt(200, 355, 34, Y, "&lt;/SHIP IT&gt;", "bob");
      [[55, 100, 120, Y], [85, 130, 210, W], [85, 160, 160, "#a066ff"], [115, 190, 190, Y], [115, 220, 110, W], [55, 250, 80, Y]].forEach(function (l, i) { s += r(l[0], l[1], l[2], 14, l[3], 7, "type d" + (i % 4)); }); return s; },
    copy: function () { return r(0, 0, 400, 400, W) + r(70, 40, 260, 320, K, 14) + txt(200, 110, 44, Y, "WORDS!") + r(100, 145, 200, 12, W, 6, "type") + r(100, 175, 170, 12, W, 6, "type d1") +
      r(100, 205, 190, 12, W, 6, "type d2") + r(100, 235, 120, 12, "#a066ff", 6, "type d3") + '<g class="wave"><path d="M290 340l60-150 30 12-60 150-36 26z" fill="' + Y + '" stroke="' + K + '" stroke-width="7"/></g>'; },
    meta: function () { var s = r(0, 0, 400, 400, P) + r(115, 40, 170, 320, K, 30) + r(130, 80, 140, 190, W, 14) + g(200, 165, .6, buddy("#8d5a3b", Y, "bob", true)) + r(130, 290, 140, 34, Y, 17, "pop");
      [[65, 110], [330, 90], [60, 270], [340, 240]].forEach(function (p, i) { s += '<g class="pop d' + i + '">' + o(p[0], p[1], 34, K) + txt(p[0], p[1] + 13, 36, i % 2 ? W : Y, "&#9829;") + "</g>"; }); return s; },
    ads: function () { var s = r(0, 0, 400, 400, K) + r(45, 45, 310, 56, W, 28) + r(75, 67, 190, 12, K, 6, "type") + o(320, 73, 14, Y, "pop");
      [80, 120, 105, 170, 215].forEach(function (h, i) { s += r(60 + i * 60, 350 - h, 42, h, i === 4 ? Y : W, 8, "grow d" + (i % 4)); }); return s + txt(200, 385, 22, Y, "LINE GO UP"); },
    fun: function () { var s = r(0, 0, 400, 400, Y) + '<g class="spin">'; for (var i = 0; i < 12; i++) s += '<path transform="rotate(' + i * 30 + ' 200 200)" d="M200 200L170-60h60z" fill="#ffe45c"/>';
      return s + "</g>" + g(200, 170, 1.15, buddy("#f2b98c", K, "bob", true)); }
  };

  /* mascot: Byte, a yellow frog-lizard with a guitar */
  function mascot() {
    var s = '<ellipse cx="220" cy="405" rx="150" ry="18" fill="#3a1178"/><g class="bob">' +
      '<path d="M290 330q110 20 90-80" stroke="' + Y + '" stroke-width="30" fill="none" stroke-linecap="round" class="wave"/>' +
      r(150, 200, 160, 180, Y, 70) + r(120, 90, 220, 140, Y, 70) + o(160, 95, 44, Y) + o(300, 95, 44, Y) + o(160, 92, 28, W) + o(300, 92, 28, W) +
      o(165, 95, 14, K, "blink") + o(295, 95, 14, K, "blink") + r(165, 165, 130, 22, K, 11) + r(225, 176, 30, 55, "#ff7a7a", 15, "grow") +
      '<g class="wave">' + r(190, 270, 220, 20, W, 8) + '<circle cx="190" cy="290" r="58" fill="' + K + '" stroke="' + W + '" stroke-width="8"/></g>' +
      r(150, 260, 70, 28, Y, 14, "wave") + r(160, 370, 46, 34, Y, 16) + r(260, 370, 46, 34, Y, 16) + "</g>";
    s += txt(60, 120, 46, Y, "&#9834;", "pop") + txt(400, 160, 56, W, "&#9835;", "pop d2");
    return svg(440, 430, s, "Byte, the pixeljunkies mascot, playing guitar").replace("slice", "meet");
  }

  window.PJArt = {
    hero: hero, mascot: mascot,
    scene: function (n) { return svg(400, 400, (scenes[n] || scenes.fun)(), n + " animation"); },
    bug: function () { return svg(80, 80, o(40, 44, 26, K) + o(30, 36, 7, W, "blink") + o(52, 36, 7, W, "blink") + r(14, 8, 6, 22, K, 3, "wave") + r(60, 8, 6, 22, K, 3, "wave d2"), "a bug"); }
  };
})();
