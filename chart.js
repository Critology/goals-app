// Minimal SVG line chart helper (no CDN).
const Chart = (() => {

  function movingAvg(points, win) {
    // points: [{date, weight}] -> [{date, v}] smoothed over `win` days
    return points.map((p, i) => {
      const lo = Math.max(0, i - win + 1);
      const slice = points.slice(lo, i + 1);
      const avg = slice.reduce((s, q) => s + q.weight, 0) / slice.length;
      return { date: p.date, v: Math.round(avg * 10) / 10 };
    });
  }

  function lineChart(el, points, opts = {}) {
    const W = el.clientWidth || 340, H = opts.height || 200;
    const padL = 38, padR = 10, padT = 12, padB = 24;
    if (!points.length) { el.innerHTML = '<div class="empty">No data yet</div>'; return; }

    let xs, ys, target = opts.target ?? null;
    const raw = points.map(p => p.weight); // always keep raw values for dots
    if (opts.movingAvg) {
      const ma = movingAvg(points, opts.win || 7);
      xs = ma.map(p => p.date); ys = ma.map(p => p.v);
    } else {
      xs = points.map(p => p.date); ys = raw;
    }

    let lo = Math.min(...ys), hi = Math.max(...ys);
    if (opts.movingAvg) { lo = Math.min(lo, ...raw); hi = Math.max(hi, ...raw); }
    if (target != null) { lo = Math.min(lo, target); hi = Math.max(hi, target); }
    const span = (hi - lo) || 1; lo -= span * 0.1; hi += span * 0.1;

    const X = i => padL + (xs.length === 1 ? 0.5 : i / (xs.length - 1)) * (W - padL - padR);
    const Y = v => padT + (1 - (v - lo) / (hi - lo)) * (H - padT - padB);

    let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}">`;
    // gridlines: 4 horizontal
    for (let g = 0; g <= 3; g++) {
      const v = lo + (hi - lo) * g / 3, y = Y(v);
      s += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" style="stroke:var(--track)"/>`;
      s += `<text x="${padL - 4}" y="${y + 4}" fill="var(--muted)" font-size="10" text-anchor="end">${v.toFixed(1)}</text>`;
    }
    if (target != null) {
      const y = Y(target);
      s += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" style="stroke:var(--green)" stroke-dasharray="5 4"/>`;
    }
    // raw weigh-in dots (context under the MA line)
    if (opts.movingAvg && points.length > 1) {
      const n = points.length;
      raw.forEach((v, i) => {
        const x = padL + (n === 1 ? 0.5 : i / (n - 1)) * (W - padL - padR);
        s += `<circle cx="${x.toFixed(1)}" cy="${Y(v).toFixed(1)}" r="2.5" fill="var(--muted)"/>`;
      });
    }
    // main line + dots
    const d = ys.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
    s += `<path d="${d}" fill="none" style="stroke:var(--accent)" stroke-width="2.5"/>`;
    ys.forEach((v, i) => { s += `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3" style="fill:var(--accent)"/>`; });
    // x labels: first + last date (MM-DD)
    const fmt = t => t.slice(5);
    s += `<text x="${padL}" y="${H - 6}" fill="var(--muted)" font-size="10">${fmt(xs[0])}</text>`;
    if (xs.length > 1)
      s += `<text x="${W - padR}" y="${H - 6}" fill="var(--muted)" font-size="10" text-anchor="end">${fmt(xs[xs.length - 1])}</text>`;
    // legend when MA mode
    if (opts.movingAvg) {
      s += `<circle cx="${padL + 46}" cy="${H - 9}" r="2.5" fill="var(--muted)"/>`;
      s += `<text x="${padL + 53}" y="${H - 6}" fill="var(--muted)" font-size="10">weigh-ins</text>`;
      s += `<line x1="${padL + 112}" y1="${H - 9}" x2="${padL + 128}" y2="${H - 9}" style="stroke:var(--accent)" stroke-width="2.5"/>`;
      s += `<text x="${padL + 132}" y="${H - 6}" fill="var(--muted)" font-size="10">${opts.win || 7}-day avg</text>`;
    }
    s += `</svg>`;
    el.innerHTML = s;
  }

  // Donut ring for a percentage (0-100). Returns an SVG string.
  function donut(pct, size, color) {
    size = size || 96;
    const r = (size - 12) / 2, c = 2 * Math.PI * r;
    const p = Math.max(0, Math.min(100, pct || 0));
    let s = `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">`;
    s += `<circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" style="stroke:var(--track)" stroke-width="8"/>`;
    s += `<circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" style="stroke:${color || "var(--accent)"}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(c * p / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size/2} ${size/2})"/>`;
    s += `<text x="${size/2}" y="${size/2 + 1}" fill="#e8eaf2" font-size="${size/4}" font-weight="700" text-anchor="middle" dominant-baseline="central">${Math.round(p)}%</text>`;
    s += `</svg>`;
    return s;
  }

  // Mini bar sparkline: values (hours), labels, optional dashed target line.
  function spark(el, values, labels, opts) {
    opts = opts || {};
    const W = el.clientWidth || 340, H = 96;
    const n = values.length;
    if (!n) { el.innerHTML = '<div class="empty">No data yet</div>'; return; }
    const maxV = Math.max.apply(null, values.concat([opts.target || 0, 1]));
    const padT = 14, padB = 16;
    const bw = (W - 8) / n;
    let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}">`;
    if (opts.target) {
      const y = padT + (1 - opts.target / maxV) * (H - padT - padB);
      s += `<line x1="4" y1="${y.toFixed(1)}" x2="${W - 4}" y2="${y.toFixed(1)}" style="stroke:var(--green)" stroke-dasharray="5 4" stroke-width="1"/>`;
      s += `<text x="${W - 4}" y="${(y - 4).toFixed(1)}" fill="var(--green)" font-size="9" text-anchor="end">${opts.target}h target</text>`;
    }
    values.forEach((v, i) => {
      const h = Math.max(2, (v / maxV) * (H - padT - padB));
      const x = 4 + i * bw + 2;
      const y = H - padB - h;
      const cur = i === n - 1;
      s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw - 4).toFixed(1)}" height="${h.toFixed(1)}" rx="1" style="fill:${cur ? "var(--accent)" : "var(--track)"}"><title>${labels[i]}: ${v.toFixed(1)} h</title></rect>`;
      if (v > 0)
        s += `<text x="${(x + (bw - 4) / 2).toFixed(1)}" y="${(y - 3).toFixed(1)}" fill="var(--muted)" font-size="9" text-anchor="middle">${v.toFixed(1)}</text>`;
    });
    s += `<text x="6" y="${H - 3}" fill="var(--muted)" font-size="9">${labels[0]}</text>`;
    if (n > 1)
      s += `<text x="${W - 6}" y="${H - 3}" fill="var(--muted)" font-size="9" text-anchor="end">${labels[n - 1]}</text>`;
    s += `</svg>`;
    el.innerHTML = s;
  }

  // GitHub-style activity heatmap. data: {dateISO: minutes}; one column per week.
  function heatmap(el, data, weeks) {
    weeks = weeks || 12;
    const cell = 12, gap = 3;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dow = (today.getDay() + 6) % 7; // Monday = 0
    const lastMon = new Date(today); lastMon.setDate(today.getDate() - dow);
    const start = new Date(lastMon); start.setDate(lastMon.getDate() - (weeks - 1) * 7);
    const W = 9 + weeks * (cell + gap), H = 7 * (cell + gap) + 18;
    const pad2 = x => (x < 10 ? "0" + x : "" + x);
    const iso = d => d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" preserveAspectRatio="xMinYMin meet">`;
    let lastMonth = -1;
    for (let w = 0; w < weeks; w++) {
      for (let d = 0; d < 7; d++) {
        const day = new Date(start); day.setDate(start.getDate() + w * 7 + d);
        const key = iso(day);
        const mins = data[key] || 0;
        const future = day > today;
        const fill = future ? "var(--hm-future)" : mins === 0 ? "var(--hm-zero)" : mins <= 30 ? "var(--hm-1)" : mins <= 90 ? "var(--hm-2)" : "var(--hm-3)";
        const x = 2 + w * (cell + gap), y = 16 + d * (cell + gap);
        s += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" style="fill:${fill}">`;
        if (!future && mins > 0) s += `<title>${key} - ${mins} min</title>`;
        s += `</rect>`;
      }
      const m = new Date(start); m.setDate(start.getDate() + w * 7);
      if (m.getMonth() !== lastMonth && (w === 0 || w > 1)) {
        lastMonth = m.getMonth();
        s += `<text x="${2 + w * (cell + gap)}" y="10" fill="var(--muted)" font-size="9">${months[lastMonth]}</text>`;
      }
    }
    s += `</svg>`;
    el.innerHTML = s;
  }

  return { lineChart, movingAvg, donut, spark, heatmap };
})();