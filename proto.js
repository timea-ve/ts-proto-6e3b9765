(function () {
  var screens = window.PROTO_SCREENS || [], links = window.PROTO_LINKS || {}, header = window.PROTO_HEADER || [];
  var id = document.body.getAttribute("data-screen");
  var byId = {}; screens.forEach(function (s, i) { s.i = i; byId[s.id] = s; });
  var me = byId[id], root = document.querySelector(".artboard > [data-id]");
  function go(t) { if (byId[t]) location.href = byId[t].slug + ".html"; }

  function ownText(el) {
    var s = ""; el.childNodes.forEach(function (n) { if (n.nodeType === 3) s += n.nodeValue; });
    return s.replace(/\s+/g, " ").trim();
  }
  var all = Array.prototype.slice.call(root.querySelectorAll("*"));
  function find(text) { return all.filter(function (el) { return ownText(el) === text; }); }
  function climb(el, o) {
    if (o.up !== undefined) { for (var i = 0; i < o.up && el.parentElement !== root; i++) el = el.parentElement; return el; }
    if (o.wide) { while (el.parentElement !== root && el.getBoundingClientRect().width < o.wide) el = el.parentElement; return el; }
    function quiet(p, c) {
      return Array.prototype.every.call(p.children, function (x) {
        var t = x.textContent.trim(); return x === c || !t || /^[a-z_]+$|^\(?\d+\)?$/.test(t);
      });
    }
    while (el.parentElement && el.parentElement !== root && el.parentElement.children.length <= 3 &&
           el.parentElement.getBoundingClientRect().width < 480 && quiet(el.parentElement, el)) el = el.parentElement;
    return el;
  }
  var outside = null, hotspots = [];
  function bind(spec) {
    var text = spec[0], target = spec[1], o = spec[2] || {};
    if (text === "@outside") { outside = target; return; }
    if (text === "@auto") { setTimeout(function () { go(target); }, o.delay || 1200); return; }
    var m = find(text); if (!m.length) return;
    var el = o.nth === undefined ? null : m[o.nth < 0 ? m.length + o.nth : o.nth];
    (el ? [el] : m).forEach(function (e) {
      var h = climb(e, o);
      if (h.hasAttribute("data-go")) return;
      h.setAttribute("data-go", target); h.classList.add("proto-hot"); hotspots.push(h);
    });
  }
  var hasTopBar = find("TwinScape").length > 0;
  (links[id] || []).forEach(bind);
  if (hasTopBar) header.forEach(bind);

  function classify(h) {
    var cs = getComputedStyle(h), r = h.getBoundingClientRect();
    var bg = cs.backgroundColor;
    var hasBg = bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent" && bg !== "rgb(255, 255, 255)";
    var hasFullBorder = parseFloat(cs.borderTopWidth) > 0 && parseFloat(cs.borderLeftWidth) > 0;
    var radius = parseFloat(cs.borderRadius) || 0;
    if (r.width >= 480) { h.classList.add("proto-h-row"); return; }
    if (h.closest("[data-overlay]")) { h.classList.add("proto-h-menu"); return; }
    if (hasBg) { h.classList.add("proto-h-fill"); return; }
    if (hasFullBorder) { h.classList.add("proto-h-outline"); return; }
    if (radius >= 8) { h.classList.add("proto-h-pill"); return; }
    var textEl = h.querySelector("*") || h;
    var tc = getComputedStyle(textEl).color;
    h.classList.add(tc === "rgb(0, 113, 188)" ? "proto-h-blue" : "proto-h-link");
  }
  hotspots.forEach(classify);

  document.addEventListener("click", function (e) {
    if (e.target.closest(".proto-bar") || e.target.closest(".proto-scrub-zone") || e.target.closest(".proto-scrub-handle")) return;
    var h = e.target.closest("[data-go]");
    if (h) { e.preventDefault(); go(h.getAttribute("data-go")); return; }
    var inPanel = e.target.closest(".proto-scrim > *, [data-overlay]");
    if (outside && !inPanel) { go(outside); return; }
    document.body.classList.add("proto-flash");
    setTimeout(function () { document.body.classList.remove("proto-flash"); }, 600);
  });

  // Interactive time scrubber on Health · final proposal (4H4U-0)
  if (id === "4H4U-0") {
    (function initHealthScrubber() {
      var line = document.querySelector('[data-id="4HBO-0"]');
      var container = line && line.parentElement;
      var chart = document.querySelector('[data-id="4H8J-0"]');
      if (!line || !container || !chart) return;

      var CHART_LEFT = 420, CHART_W = 700, INIT_X = 511;
      var DT2 = [[0,110.4],[5.9,109.3],[11.8,111.7],[17.7,113.2],[23.6,111.7],[29.5,110.9],[35.4,110.6],[41.3,111.7],[47.1,111.4],[53,111.2],[58.9,111.2],[64.8,112.6],[70.7,112.7],[76.6,112.9],[82.5,111.8],[88.4,110.1],[94.3,109.1],[100.2,109.8],[106.1,110.6],[112,111.9],[117.9,113.6],[123.8,114.8],[129.7,114.1],[135.5,114.1],[141.4,113.9],[147.3,111.9],[153.2,111.9],[159.1,111.7],[165,112.7],[170.9,114.2],[176.8,114.2],[182.7,114.8],[188.6,113.9],[194.5,111.6],[200.4,111.1],[206.3,112.5],[212.2,110.9],[218.1,110.2],[223.9,109.9],[229.8,109.1],[235.7,109],[241.6,108.9],[247.5,110.3],[248.5,91.6],[249,69.5],[249.4,54.2],[249.9,44],[250.3,33.8],[251.3,42.3],[251.4,44],[252.2,66.1],[252.3,69.5],[253.4,108.6],[259.3,109.1],[265.2,108.3],[271.1,110.6],[277,110.1],[282.9,109.9],[288.8,110.7],[294.7,111],[300.6,111.3],[306.5,110],[312.3,110.6],[318.2,109.8],[324.1,111],[330,109.9],[335.9,109.1],[341.8,110.1],[347.7,110.4],[353.6,109.4],[359.5,109.4],[365.4,110.2],[371.3,111.7],[377.2,112.4],[383.1,111.6],[389,112.9],[394.9,111.2],[400.7,112.3],[406.6,110.7],[412.5,111.8],[418.4,110.2],[471.5,110.9],[477.4,110.8],[483.3,112.7],[489.1,111.3],[495,110.7],[500.9,109.6],[506.8,111.5],[512.7,110.7],[518.6,112.7],[524.5,111.9],[530.4,112.8],[536.3,113.5],[542.2,110.2],[548.1,109.8],[554,108.8],[559.9,107.6],[565.8,107],[571.7,105.1],[577.5,102.5],[583.4,100.5],[589.3,98.2],[595.2,96.1],[601.1,93.6],[607,91.3],[612.9,88.4],[618.8,86.2],[624.7,83.1],[630.6,80.9],[636.5,78.1],[642.4,75.9],[648.3,73.5],[654.2,70.5],[656.6,69.5],[660.1,68.2],[665.9,67.5],[671.8,66.2],[677.7,65.4],[683.6,64.8],[694,62.7]];

      function sampleDT2(x) {
        if (x >= 424 && x <= 471) return null;
        if (x <= DT2[0][0]) return DT2[0][1];
        if (x >= DT2[DT2.length - 1][0]) return DT2[DT2.length - 1][1];
        for (var i = 1; i < DT2.length; i++) {
          if (DT2[i][0] >= x) {
            var a = DT2[i - 1], b = DT2[i];
            var f = (x - a[0]) / (b[0] - a[0] || 1);
            return a[1] + f * (b[1] - a[1]);
          }
        }
        return DT2[DT2.length - 1][1];
      }
      function wave(x, base, amp, freq, phase) {
        return base + amp * Math.sin(x * freq + phase) + (amp * 0.45) * Math.cos(x * freq * 2.3 + phase);
      }

      var elAt = document.querySelector('[data-id="4H6J-0"]');
      var elIcon = document.querySelector('[data-id="4H74-0"]');
      var elStat = document.querySelector('[data-id="4H75-0"]');
      var elEvent = document.querySelector('[data-id="4H7P-0"]');
      var elDT1 = document.querySelector('[data-id="4H84-0"]');
      var elDT2 = document.querySelector('[data-id="4H8I-0"]');
      var elV1 = document.querySelector('[data-id="4H8Z-0"]');
      var elV2 = document.querySelector('[data-id="4H99-0"]');
      var elV3 = document.querySelector('[data-id="4H9J-0"]');
      var elT1W = document.querySelector('[data-id="4HA6-0"]');
      var elT1H = document.querySelector('[data-id="4HAF-0"]');
      var elT2W = document.querySelector('[data-id="4HAO-0"]');
      var elT2H = document.querySelector('[data-id="4HAX-0"]');

      var ICON_OK = 'url("../assets/11C1XQMD94VZ72KJ03C8EGS9ZP.svg")';
      var ICON_WARN = 'url("../assets/721M0F7BKSZKZWM598QEBC2177.svg")';
      var ICON_ALARM = 'url("../assets/3QJ8MX92YPQP4EY2Q1DKHYW5C0.svg")';
      var degSpan = '<span style="font-family: \'Inter\', system-ui, sans-serif; font-weight: 500">°C</span>';

      line.classList.add("proto-scrub-line");
      var handle = document.createElement("div");
      handle.className = "proto-scrub-handle";
      handle.setAttribute("title", "Drag to inspect another time");
      line.appendChild(handle);

      var zone = document.createElement("div");
      zone.className = "proto-scrub-zone";
      zone.style.left = CHART_LEFT + "px";
      zone.style.top = "40px";
      zone.style.width = CHART_W + "px";
      zone.style.height = "830px";
      container.insertBefore(zone, line);

      var dot = document.createElement("div");
      dot.className = "proto-scrub-dot";
      chart.style.position = "relative";
      chart.appendChild(dot);

      function update(x) {
        x = Math.max(0, Math.min(CHART_W, x));
        line.style.left = (CHART_LEFT + x) + "px";

        // Format timestamp: 0..700 -> 1 Sep 00:00 .. 30 Sep ~17:00 (matches 11 Sep 15:00 & 22 Sep 16:40)
        var totalMins = Math.round((x / CHART_W) * 29.718 * 24 * 6) * 10;
        var day = Math.min(30, Math.floor(totalMins / 1440) + 1);
        var rem = totalMins % 1440;
        var hh = String(Math.floor(rem / 60)).padStart(2, "0");
        var mm = String(rem % 60).padStart(2, "0");
        if (elAt) elAt.textContent = "At " + day + "\u00A0Sep, " + hh + ":" + mm;

        var inGap = x >= 424 && x <= 471;
        var inAlarm = x >= 247 && x <= 253.5;
        var inWarn = x >= 526;

        // Status row
        if (elIcon && elStat) {
          if (inAlarm) {
            elIcon.style.backgroundImage = ICON_ALARM; elIcon.style.opacity = "1";
            elStat.textContent = "Alarm"; elStat.style.color = "#DC2626";
          } else if (inGap) {
            elIcon.style.backgroundImage = "none"; elIcon.style.opacity = "0";
            elStat.textContent = "No readings"; elStat.style.color = "#55585F";
          } else if (inWarn) {
            elIcon.style.backgroundImage = ICON_WARN; elIcon.style.opacity = "1";
            elStat.textContent = "Warning"; elStat.style.color = "#0B0B0C";
          } else {
            elIcon.style.backgroundImage = ICON_OK; elIcon.style.opacity = "1";
            elStat.textContent = "OK"; elStat.style.color = "#0B0B0C";
          }
        }

        // Events row
        if (elEvent) {
          if (inAlarm) { elEvent.textContent = "Device temperature 2 alarm"; elEvent.style.color = "#DC2626"; }
          else if (x >= 498 && x <= 515) { elEvent.textContent = "Software update"; elEvent.style.color = "#0B0B0C"; }
          else if (x > 515 && x <= 532) { elEvent.textContent = "Calibration warning"; elEvent.style.color = "#0B0B0C"; }
          else { elEvent.textContent = "–"; elEvent.style.color = "#7E838A"; }
        }

        // Device temperature 2 (exact SVG curve)
        var y2 = sampleDT2(x);
        if (y2 === null) {
          dot.style.display = "none";
          if (elDT2) elDT2.textContent = "–";
        } else {
          var temp2 = 26.1 + (y2 - 111.0) * ((28.9 - 26.1) / (62.7 - 111.0));
          dot.style.display = "block";
          dot.style.left = x + "px";
          dot.style.top = y2 + "px";
          dot.style.backgroundColor = y2 <= 44 ? "#DC2626" : (y2 <= 69.5 ? "#A88600" : "#16A34A");
          if (elDT2) elDT2.innerHTML = temp2.toFixed(1) + " " + degSpan;
        }

        // Other readbacks (matching exact values at x=511 and x=694)
        var isInit = Math.abs(x - INIT_X) < 1.5;
        if (elDT1) elDT1.innerHTML = inGap ? "–" : ((isInit ? 25.7 : wave(x, 25.75, 0.14, 0.032, 0.4)).toFixed(1) + "\u00A0" + degSpan);
        if (elV1) elV1.textContent = inGap ? "–" : (isInit ? 2.61 : wave(x, 2.61, 0.02, 0.041, 1.1)).toFixed(2);
        if (elV2) elV2.textContent = inGap ? "–" : (isInit ? 0.84 : wave(x, 0.84, 0.012, 0.037, 2.0)).toFixed(2);
        if (elV3) elV3.textContent = inGap ? "–" : (isInit ? 2.4 : wave(x, 2.4, 0.09, 0.029, 0.7)).toFixed(1);
        if (elT1W) elT1W.textContent = String(isInit ? 75 : Math.round(wave(x, 74.5, 1.4, 0.035, 0.2)));
        if (elT1H) elT1H.textContent = String(isInit ? 999 : Math.round(wave(x, 999.5, 1.2, 0.025, 1.7)));
        if (elT2W) elT2W.textContent = String(isInit ? 118 : Math.round(wave(x, 118, 1.3, 0.031, 2.4)));
        if (elT2H) elT2H.textContent = String(isInit ? 997 : Math.round(wave(x, 997.5, 1.3, 0.028, 0.9)));
      }

      var dragging = false;
      function xFromEvent(e) {
        var r = container.getBoundingClientRect();
        return e.clientX - r.left - CHART_LEFT;
      }
      function startDrag(e) {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        dragging = true;
        document.body.classList.add("proto-scrub-dragging");
        if (e.currentTarget && e.currentTarget.setPointerCapture) {
          try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
        }
        update(xFromEvent(e));
      }
      function moveDrag(e) {
        if (!dragging) return;
        update(xFromEvent(e));
      }
      function endDrag() {
        if (!dragging) return;
        dragging = false;
        document.body.classList.remove("proto-scrub-dragging");
      }
      zone.addEventListener("pointerdown", startDrag);
      handle.addEventListener("pointerdown", startDrag);
      window.addEventListener("pointermove", moveDrag);
      window.addEventListener("pointerup", endDrag);
      window.addEventListener("pointercancel", endDrag);

      update(INIT_X);
    })();
  }

  // Floating prototype toolbar
  var prev = screens[me ? me.i - 1 : -1], next = screens[me ? me.i + 1 : -1];
  var bar = document.createElement("nav");
  bar.className = "proto-bar";
  bar.innerHTML = '<a href="../index.html" title="All screens (Esc)">▦ Screens</a>' +
    '<span class="proto-name"></span>' +
    (prev ? '<a href="' + prev.slug + '.html" title="Previous screen ([)">‹</a>' : '<span class="off">‹</span>') +
    (next ? '<a href="' + next.slug + '.html" title="Next screen (])">›</a>' : '<span class="off">›</span>') +
    '<button type="button" title="Show clickable areas (H)">Hotspots</button>';
  bar.querySelector(".proto-name").textContent = me ? me.name : id;
  var btn = bar.querySelector("button");
  function toggle(on) {
    document.body.classList.toggle("proto-show", on);
    btn.classList.toggle("on", on);
    try { sessionStorage.setItem("proto-hot", on ? "1" : ""); } catch (_) {}
  }
  btn.addEventListener("click", function () { toggle(!document.body.classList.contains("proto-show")); });
  document.body.appendChild(bar);
  try { if (sessionStorage.getItem("proto-hot")) toggle(true); } catch (_) {}
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "h" || e.key === "H") toggle(!document.body.classList.contains("proto-show"));
    else if (e.key === "[" && prev) go(prev.id);
    else if (e.key === "]" && next) go(next.id);
    else if (e.key === "Escape") { if (outside) go(outside); else location.href = "../index.html"; }
  });
})();
