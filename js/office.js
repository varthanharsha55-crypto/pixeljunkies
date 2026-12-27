/* Homepage hero: the crew around one laptop, fun switched on or off.
   Original art in a comic-film style: ink lines, cel shading, halftone dots, offset colour, motion on twos. */
(function () {
  var I = "#10002b", Y = "#ffc700", W = "#fdfaea", M = "#ff2e88", C = "#19d3ff", P = "#6b00ff";
  function p(d, fill, sw, extra) { return '<path d="' + d + '" fill="' + fill + '" stroke="' + I + '" stroke-width="' + (sw === undefined ? 5 : sw) + '" stroke-linejoin="round" stroke-linecap="round"' + (extra || "") + "/>"; }
  function flat(d, fill, op) { return '<path d="' + d + '" fill="' + fill + '" opacity="' + (op || 1) + '"/>'; }
  function line(d, w, color, extra) { return '<path d="' + d + '" fill="none" stroke="' + (color || I) + '" stroke-width="' + (w || 5) + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || "") + "/>"; }
  function dot(x, y, r, fill) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>'; }
  function limb(d, w, color) { return line(d, w + 10) + line(d, w, color); }
  function fun(s) { return '<g class="fun">' + s + "</g>"; }
  function sad(s) { return '<g class="sad">' + s + "</g>"; }

  /* a three-quarter head facing right; flip with scale(-1,1) */
  function head(o) {
    var s = "";
    if (o.long) s += p("M-44-20Q-70 40-52 112Q-20 128-6 96L30 40Q60-60 0-66Q-42-64-44-20Z", o.hair);
    s += p("M-36-24Q-34-56 4-56Q42-52 42-12L46 8L36 14Q36 46 10 56Q-22 56-32 24Q-48 20-46 4Q-42-10-32-4Z", o.skin);
    s += flat("M-30 22Q-20 54 10 54Q-4 36-8 8Z", I, .22) + line("M36-12L45 7L34 12", 4);
    s += p(o.style, o.hair) + line(o.shine, 5, o.rim);
    s += fun(line("M-2-17q10-7 20-1M27-19q7-3 12 1", 4) + '<g class="blink">' + dot(10, -3, 5, I) + dot(32, -4, 4.5, I) + "</g>" +
      p("M6 24Q24 30 39 20Q34 44 20 43Q9 40 6 24Z", W, 4) + dot(-2, 16, 7, "#ff2e8866"));
    s += sad(line("M-2-12l20-6M28-18l12 5", 4) + line("M3 0h15M27-1h11", 5) + dot(11, 4, 3, I) + dot(32, 3, 3, I) + line("M12 34q12-9 24-1", 4));
    if (o.beard) s += flat("M-20 24Q0 40 8 22L14 40Q30 46 38 30Q36 52 10 56Q-12 54-20 24Z", o.hair, .9);
    return s;
  }
  function at(x, y, s, flip, cls, inner) { return '<g transform="translate(' + x + " " + y + ") scale(" + (flip ? -s : s) + " " + s + ')"><g class="' + cls + '">' + inner + "</g></g>"; }

  function room() {
    var s = '<rect width="1600" height="760" fill="#1a0444"/>';
    /* floor in perspective */
    s += flat("M0 520L1600 470V760H0Z", "#2b0a66");
    for (var i = -3; i < 14; i++) s += line("M" + (980 + i * 18) + " 470L" + (i * 260 - 200) + " 760", 3, "#5a2bd0", ' opacity=".45"');
    /* tall windows receding to the right */
    var xs = [820, 950, 1100, 1270, 1460, 1660];
    for (i = 0; i < 5; i++) {
      var a = xs[i], b = xs[i + 1] - 14, ta = 120 - i * 34, tb = 120 - (i + 1) * 34 + 8, ba = 430 + i * 30, bb = 430 + (i + 1) * 30 - 6;
      var d = "M" + a + " " + ta + "L" + b + " " + tb + "V" + bb + "L" + a + " " + ba + "Z";
      s += fun(p(d, i % 2 ? "#ff5fa8" : M, 8) + flat("M" + a + " " + (ba - 90) + "L" + b + " " + (bb - 150) + "V" + bb + "L" + a + " " + ba + "Z", Y, .85) + flat(d, "url(#dots)", .35));
      s += sad(p(d, "#3c3a5c", 8) + line("M" + (a + 30) + " " + (ta + 60) + "l-12 44M" + (a + 80) + " " + (ta + 150) + "l-12 44M" + (a + 45) + " " + (ta + 240) + "l-12 44", 4, "#8f9ac9", ' class="rain"'));
      s += line("M" + a + " " + (ta + 130) + "L" + b + " " + (tb + 120), 7);
    }
    /* city silhouettes */
    s += flat("M834 420V300H880V340H930V250H980V370H1040V280H1090V400H1150V230H1230V360H1300V300H1370V420H1440V250H1530V380H1600V520L834 430Z", "#35107a", .9);
    for (i = 0; i < 40; i++) s += '<rect x="' + (850 + (i * 97) % 730) + '" y="' + (340 + (i * 37) % 80) + '" width="9" height="13" fill="' + (i % 3 ? Y : C) + '" opacity=".8"/>';
    /* plant and frame */
    s += p("M660 500Q600 400 628 350Q660 410 668 470Q672 370 716 330Q722 420 684 490Q730 420 768 424Q744 490 690 510Z", "#12705c") + p("M646 500H712L700 590H658Z", "#b02466");
    return s;
  }

  function chair(x, y) {
    return p("M" + (x - 62) + " " + y + "Q" + (x - 66) + " " + (y - 20) + " " + (x - 40) + " " + (y - 18) + "L" + (x - 14) + " " + (y + 150) + "H" + (x + 66) + "V" + (y + 178) + "H" + (x - 34) + "Z", "#241052") +
      limb("M" + (x + 6) + " " + (y + 178) + "V" + (y + 262), 14, "#3a2a6a") + line("M" + (x - 46) + " " + (y + 276) + "L" + (x + 6) + " " + (y + 256) + "L" + (x + 62) + " " + (y + 276), 12);
  }

  function crew() {
    var s = "", skinA = "#d99a72", skinB = "#b8734e", skinC = "#f0bd98", skinD = "#8a5236";

    /* C: leaning in from behind */
    s += '<g class="lean">' + limb("M1190 440L1204 600", 44, "#2c2350") +
      p("M1108 318Q1150 270 1222 282Q1262 320 1240 450H1150Q1140 380 1108 318Z", "#2f7bff") + flat("M1200 286Q1254 320 1236 446H1196Q1226 370 1200 286Z", I, .28) +
      limb("M1222 320Q1290 320 1300 396L1330 430", 30, "#2f7bff") + dot(1334, 434, 16, skinC) +
      limb("M1130 320L1072 392L1096 450", 30, "#2f7bff") + dot(1100, 454, 16, skinC) +
      at(1132, 250, 1.05, true, "head", head({ skin: skinC, hair: "#5a2a12", rim: C, style: "M-42-8Q-58-62-10-70Q34-82 48-44Q30-52 14-44Q-20-44-24-8Q-32-22-42-8Z", shine: "M-30-52q22-18 48-12", beard: true })) + "</g>";

    /* A: standing on the left with a tablet */
    s += '<g class="stand">' + limb("M780 470L764 600L752 700", 40, "#cfc8ee") + limb("M822 470L846 590L862 702", 40, "#e6e1fb") +
      p("M722 700H770L780 724H722Z", W) + p("M840 702H884L912 724H842Z", W) +
      p("M748 270Q790 240 836 266Q868 340 846 486H756Q736 370 748 270Z", "#1f9e8f") + flat("M748 270Q736 370 756 486H790Q766 370 778 262Z", I, .3) + line("M840 280Q860 360 846 470", 6, C) +
      limb("M760 296Q728 372 786 396L856 384", 28, "#1f9e8f") +
      fun(p("M846 352L934 322L952 386L866 414Z", "#241052") + flat("M858 358L926 336L940 378L872 400Z", C, .9) + limb("M826 300Q856 350 912 388", 28, "#1f9e8f") + dot(916, 392, 15, skinA)) +
      sad(limb("M832 300Q866 380 860 470", 28, "#1f9e8f") + dot(860, 484, 15, skinA)) +
      at(808, 200, 1.08, false, "head", head({ skin: skinA, hair: "#23103f", rim: M, style: "M-42-6Q-56-66 2-72Q52-76 52-40Q34-30 8-42Q-24-36-26-4Q-34-18-42-6Z", shine: "M-32-50q24-22 56-12", beard: true })) + "</g>";

    /* B: seated in the middle, writing */
    s += chair(952, 440) + '<g class="sit">' + limb("M970 566L1062 576L1066 700", 46, "#7a4a2c") + p("M1046 700H1092L1112 724H1048Z", W) +
      p("M926 394Q962 360 1012 386Q1046 450 1026 578H938Q910 480 926 394Z", W) + flat("M926 394Q910 480 938 578H974Q946 470 962 378Z", "#9b8fd0", .7) +
      at(986, 326, 1.05, false, "head", head({ skin: skinB, hair: "#190a30", rim: C, long: true, style: "M-42 8Q-62-66 4-68Q56-66 48-6Q30-40 4-40Q-12-12-34-8Z", shine: "M-32-40q18-26 50-18" })) +
      '<g class="write">' + limb("M988 420Q1000 500 1076 500", 26, W) + dot(1088, 500, 15, skinB) + line("M1084 504l24-28", 6, Y) + "</g></g>";

    /* D: seated on the right, smoking */
    s += chair(1466, 432) + '<g class="sit d2">' + limb("M1448 562L1368 576L1356 700", 46, "#3a2f66") + p("M1340 700H1380L1376 724H1318Z", "#10002b") +
      p("M1402 382Q1450 356 1488 390Q1510 470 1490 576H1410Q1384 470 1402 382Z", Y) + flat("M1470 374Q1510 470 1490 576H1454Q1480 470 1446 368Z", "#c2410c", .55) +
      limb("M1420 420Q1390 500 1322 490", 28, Y) + dot(1310, 488, 15, skinD) +
      at(1438, 316, 1.05, true, "head", head({ skin: skinD, hair: "#10002b", rim: M, style: "M-44-6Q-70-20-52-42Q-58-70-26-68Q-12-90 14-72Q44-82 48-52Q68-32 42-18Q30-46 4-40Q-28-38-28-6Z", shine: "M-38-48q10-16 26-14" }) +
        '<g class="cig"><g transform="rotate(10 30 34)"><rect x="30" y="29" width="46" height="9" fill="' + W + '" stroke="' + I + '" stroke-width="3"/><rect x="70" y="29" width="9" height="9" fill="#ff7a00"/></g><g class="smoke">' + line("M82 38q20-20 0-38t6-40", 6, "#ffffff99") + "</g></g>") + "</g>";
    return s;
  }

  function desk() {
    var s = p("M1040 500L1560 486L1600 532L1030 552Z", "#3b1a80") + flat("M1056 506L1540 494L1560 516L1064 530Z", M, .25) + p("M1030 552L1600 532V556L1030 578Z", "#24094f") +
      limb("M1062 578L1050 738", 16, "#24094f") + limb("M1568 556L1590 738", 16, "#24094f");
    s += fun(p("M1150 516L1262 510L1296 416L1188 420Z", "#d9d2f5") + dot(1224, 463, 13, Y) + p("M1100 524L1262 510L1276 522L1112 538Z", "#a99be0") +
      flat("M1188 420L1096 370V520L1150 516Z", C, .16));
    s += sad(p("M1120 516L1268 506L1290 522L1138 534Z", "#a99be0"));
    s += p("M1352 470H1386L1382 508H1356Z", W) + fun('<g class="smoke">' + line("M1366 462q12-14 0-26t4-26", 5, "#ffffff88") + "</g>");
    return s;
  }

  function svg() {
    var s = '<defs><pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="7" cy="7" r="3.4" fill="' + I + '"/></pattern>' +
      '<pattern id="hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(48)"><rect width="4" height="12" fill="' + I + '"/></pattern>' +
      '<linearGradient id="dark" x1="0" x2="1"><stop offset=".3" stop-color="#160338"/><stop offset=".52" stop-color="#160338" stop-opacity="0"/></linearGradient></defs>';
    s += room() + '<rect width="1600" height="760" fill="url(#dark)"/>';
    /* light shafts across the floor */
    s += fun(flat("M1100 470L760 760H900L1190 470Z", M, .18) + flat("M1330 476L1130 760H1320L1440 480Z", Y, .15));
    s += flat("M640 724Q1100 700 1600 720V752H640Z", "url(#hatch)", .5);
    s += '<g class="ink">' + crew() + desk() + "</g>";
    /* speed ticks and sparks */
    var sparks = "";
    [[900, 190], [1050, 150], [1260, 190], [1520, 230], [700, 260], [1340, 120]].forEach(function (q, n) {
      sparks += '<g class="spark d' + (n % 4) + '">' + line("M" + q[0] + " " + (q[1] - 22) + "v-14M" + (q[0] + 18) + " " + (q[1] - 12) + "l11-11M" + (q[0] - 18) + " " + (q[1] - 12) + "l-11-11", 7, [Y, C, M][n % 3]) + "</g>";
    });
    s += fun(sparks) + sad('<g class="gloom">' + line("M796 96q20-28 40 0t40-6M1420 190q20-28 40 0t40-6", 6, "#8f9ac9") + "</g>");
    return '<svg class="office" viewBox="0 0 1600 760" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Four teammates gathered around a laptop in a studio">' + s + "</svg>";
  }

  var art = document.querySelector("[data-office]");
  if (!art) return;
  art.innerHTML = svg();
  var hero = art.closest(".hero"), btn = hero.querySelector(".funbtn");
  btn.addEventListener("click", function () {
    var off = hero.classList.toggle("nofun");
    btn.textContent = off ? "Give fun" : "Remove fun";
  });
})();
