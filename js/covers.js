/* Poster-style covers for the concept projects. Key content sits in the centre so any crop works. */
(function () {
  var I = "#10002b", Y = "#ffc700", W = "#fdfaea", M = "#ff2e88", C = "#19d3ff", P = "#6b00ff";
  function r(x, y, w, h, f, rx, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + f + '"' + (extra || "") + "/>"; }
  function o(x, y, s, f, extra) { return '<circle cx="' + x + '" cy="' + y + '" r="' + s + '" fill="' + f + '"' + (extra || "") + "/>"; }
  function t(x, y, size, f, text, extra) { return '<text x="' + x + '" y="' + y + '" font-family="Lilita One,Impact" font-size="' + size + '" text-anchor="middle" fill="' + f + '"' + (extra || "") + ">" + text + "</text>"; }
  function sm(x, y, f, text) { return '<text x="' + x + '" y="' + y + '" font-family="DM Sans,sans-serif" font-size="19" font-weight="700" letter-spacing="4" text-anchor="middle" fill="' + f + '">' + text + "</text>"; }
  function sock(x, y, f, a) { return '<g transform="translate(' + x + " " + y + ") rotate(" + a + ')"><path d="M-34-110h68V20q0 30 30 46q40 22 18 56q-22 30-68 8l-28-16q-20-14-20-44Z" fill="' + f + '"/>' + r(-34, -110, 68, 22, I) + r(-34, -76, 68, 10, I) + "</g>"; }

  var covers = [
    function () { return r(0, 0, 800, 600, M) + t(400, 250, 190, W, "SOGGY", ' opacity=".22"') + t(400, 420, 190, W, "SOCKS", ' opacity=".22"') +
      '<g class="float">' + sock(350, 270, Y, -14) + "</g>" + '<g class="float d2">' + sock(470, 300, C, 16) + "</g>" + t(400, 480, 52, W, "WEAR THE PUDDLE") + sm(400, 512, I, "SOGGY SOCKS CO."); },
    function () { return r(0, 0, 800, 600, Y) + r(165, 110, 470, 350, I, 22) + o(195, 138, 7, M) + o(217, 138, 7, Y) + o(239, 138, 7, C) +
      t(400, 210, 34, W, "Level up your savings") + r(215, 240, 370, 22, "#ffffff22", 11) + r(215, 240, 260, 22, C, 11, ' class="type"') +
      [0, 1, 2, 3, 4].map(function (i) { return r(230 + i * 72, 420 - (40 + i * 24), 48, 40 + i * 24, i === 4 ? Y : P, 8, ' class="grow d' + (i % 4) + '"'); }).join("") +
      '<g class="float">' + o(645, 150, 54, W) + t(645, 170, 58, I, "$") + "</g>" + sm(400, 505, I, "BANANA BANK"); },
    function () { return r(0, 0, 800, 600, P) + '<g class="spin">' + Array.apply(0, Array(16)).map(function (_, i) { return '<path transform="rotate(' + i * 22.5 + ' 400 290)" d="M400 290L372-160h56Z" fill="#ffffff" opacity=".08"/>'; }).join("") + o(400, 290, 1, P) + "</g>" +
      '<g class="float"><path d="M250 320q0-120 150-120t150 120q0 30-30 30H280q-30 0-30-30Z" fill="' + Y + '"/><path d="M320 240l30 50M390 220l24 60M465 236l20 52" stroke="#c2410c" stroke-width="14" stroke-linecap="round"/>' + o(360, 318, 8, I) + o(440, 318, 8, I) + '<path d="M378 326q22 24 44 0" stroke="' + I + '" stroke-width="7" fill="none" stroke-linecap="round"/></g>' +
      t(400, 440, 74, W, "CAPTAIN CRUMB") + sm(400, 478, Y, "BAKED HEROES, DAILY"); },
    function () { return r(0, 0, 800, 600, I) + r(180, 130, 440, 62, W, 31) + o(215, 161, 10, "none", ' stroke="' + P + '" stroke-width="5"') + r(245, 154, 250, 14, I, 7, ' class="type"') +
      r(180, 222, 440, 120, "#ffffff14", 16) + sm(232, 254, Y, "AD") + t(400, 290, 36, W, "Slow delivery. Great attitude.") + r(250, 310, 300, 10, "#ffffff55", 5) +
      t(400, 412, 76, Y, "TURBO") + t(400, 462, 46, W, "TORTOISE"); },
    function () { return r(0, 0, 800, 600, "#24085e") + Array.apply(0, Array(26)).map(function (_, i) { return o((i * 173) % 800, (i * 97) % 340, i % 4 ? 3 : 5, W, ' class="pop d' + (i % 4) + '"'); }).join("") +
      '<g class="float"><path d="M440 120a120 120 0 1 0 90 190a100 100 0 0 1-90-190Z" fill="' + Y + '"/></g>' + t(290, 200, 60, W, "z", ' class="float d1"') + t(330, 150, 42, W, "z", ' class="float d3"') +
      t(400, 420, 100, W, "NAP CLUB") + r(300, 450, 200, 54, M, 27) + t(400, 486, 26, W, "Book a snooze"); },
    function () { return r(0, 0, 800, 600, C) + t(400, 200, 150, W, "LOUD", ' stroke="' + I + '" stroke-width="12" paint-order="stroke"') +
      '<g class="float">' + r(320, 220, 160, 270, Y, 34, ' stroke="' + I + '" stroke-width="10"') + r(340, 195, 120, 34, W, 10, ' stroke="' + I + '" stroke-width="10"') + o(400, 340, 54, W) + t(400, 362, 60, I, "!!") + "</g>" +
      '<g class="pop" fill="none" stroke="' + I + '" stroke-width="12" stroke-linecap="round"><path d="M270 290q-30 50 0 100M225 265q-54 76 0 150M530 290q30 50 0 100M575 265q54 76 0 150"/></g>'; }
  ];

  [].forEach.call(document.querySelectorAll("[data-cover]"), function (el) {
    el.innerHTML = '<svg class="art-anim" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Concept artwork">' + covers[el.dataset.cover]() + "</svg>";
    if (el.dataset.tag) el.insertAdjacentHTML("beforeend", '<span class="tag">' + el.dataset.tag + "</span>");
  });
})();
