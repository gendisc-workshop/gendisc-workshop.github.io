/* One ice-blue enclosing surface, continuous with the living landscape. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const CORE = { x: 236, y: 348 };
  const SAMPLES = 256;
  const NUMBER = /[-+]?(?:\d*\.)?\d+(?:[eE][-+]?\d+)?/g;
  let serial = 0;
  const smooth = value => {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  };
  const node = (tag, attributes = {}) => {
    const element = document.createElementNS(NS, tag);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    return element;
  };

  function create(svg, fieldGroup) {
    const source = fieldGroup?.querySelector('path');
    if (!source) return { update() {}, destroy() {}, group: null, outlines: [] };
    const prefix = `gd-envelope-${++serial}`;
    const group = node('g', {
      class: 'discovery-atmosphere', 'aria-hidden': 'true', 'pointer-events': 'none',
      mask: `url(#${prefix}-mask)`
    });
    // One coherent ice envelope surrounds the live contour. There is no
    // secondary violet silhouette or separately scaled background geometry.
    const outlines = [
      node('path', { class: 'discovery-envelope discovery-envelope-outer', fill: '#c9e6ef', 'fill-opacity': '.30', stroke: 'none' })
    ];
    group.append(...outlines);
    const fade = node('linearGradient', {
      id: `${prefix}-fade`, gradientUnits: 'userSpaceOnUse', x1: 0, y1: -70, x2: 0, y2: 470
    });
    [['0','0'],['.14','.75'],['.3','1'],['.68','1'],['1','0']].forEach(([offset, opacity]) => {
      fade.append(node('stop', { offset, 'stop-color': 'white', 'stop-opacity': opacity }));
    });
    const mask = node('mask', {
      id: `${prefix}-mask`, maskUnits: 'userSpaceOnUse', x: -1000, y: -300, width: 2400, height: 1200
    });
    mask.append(node('rect', { x: -1000, y: -300, width: 2400, height: 1200, fill: `url(#${prefix}-fade)` }));
    svg.querySelector('defs').append(fade, mask);
    svg.insertBefore(group, fieldGroup);

    const directions = Array.from({ length: SAMPLES }, (_, index) => {
      const angle = index * Math.PI * 2 / SAMPLES;
      const x = Math.cos(angle), y = Math.sin(angle);
      // A low, horizontal shoulder reaches behind the heading. Concentrating
      // the extension toward the left avoids a large circular halo overhead.
      const left = smooth((-x - .1) / .9);
      return { x, y, left: left * left * left };
    });
    let previous = '';

    function polygon(d) {
      const points = [];
      // Source geometry consists of densely spaced absolute M/C segments.
      // Their endpoints give a faithful polygon without repeated SVG layout reads.
      (d.match(/[MC][^MCZ]*/g) || []).forEach(segment => {
        const values = (segment.slice(1).match(NUMBER) || []).map(Number);
        if (segment[0] === 'M') points.push({ x: values[0] - CORE.x, y: values[1] - CORE.y });
        else for (let index = 0; index + 5 < values.length; index += 6) {
          points.push({ x: values[index + 4] - CORE.x, y: values[index + 5] - CORE.y });
        }
      });
      return points;
    }

    function envelopeRadii(points) {
      const radii = directions.map(direction => {
        let farthest = 0;
        for (let index = 0; index < points.length; index++) {
          const a = points[index], b = points[(index + 1) % points.length];
          const sx = b.x - a.x, sy = b.y - a.y;
          const cross = direction.x * sy - direction.y * sx;
          if (Math.abs(cross) < 1e-8) continue;
          const distance = (a.x * sy - a.y * sx) / cross;
          const along = (a.x * direction.y - a.y * direction.x) / cross;
          if (distance > farthest && along >= 0 && along <= 1) farthest = distance;
        }
        return farthest;
      });
      // Some rays meet more than one lobe. A small angular closing bridges
      // those changes without the narrow notches a raw radial hull would have.
      // Dilation exceeds the combined smoothing support, so smoothing cannot
      // pull a sample below its original enclosing radius.
      let rounded = radii.map((_, index) => {
        let radius = 0;
        for (let offset = -5; offset <= 5; offset++) radius = Math.max(radius, radii[(index + offset + SAMPLES) % SAMPLES]);
        return radius;
      });
      for (let pass = 0; pass < 2; pass++) {
        rounded = rounded.map((_, index) => [-2, -1, 0, 1, 2].reduce((sum, offset) => {
          return sum + rounded[(index + offset + SAMPLES) % SAMPLES] * (3 - Math.abs(offset));
        }, 0) / 9);
      }
      return rounded;
    }

    function pathFrom(points) {
      // Closed Catmull–Rom interpolation provides a smooth organic outline.
      // A generous enclosing margin absorbs the subpixel interpolation error.
      const n = points.length;
      let d = `M${points[0].x.toFixed(2)},${points[0].y.toFixed(2)}`;
      for (let index = 0; index < n; index++) {
        const p0 = points[(index - 1 + n) % n], p1 = points[index];
        const p2 = points[(index + 1) % n], p3 = points[(index + 2) % n];
        d += `C${(p1.x + (p2.x - p0.x) / 6).toFixed(2)},${(p1.y + (p2.y - p0.y) / 6).toFixed(2)} `;
        d += `${(p2.x - (p3.x - p1.x) / 6).toFixed(2)},${(p2.y - (p3.y - p1.y) / 6).toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;
      }
      return `${d}Z`;
    }

    function roundedBoundary(points) {
      // At a tight concavity an outward offset can fold over itself. Keep the
      // outside boundary and round the join instead of leaving a pointed loop.
      let boundary = points;
      for (let pass = 0; pass < 8; pass++) {
        let crossing = null;
        for (let i = 0; i < boundary.length && !crossing; i++) {
          const a = boundary[i], b = boundary[(i + 1) % boundary.length];
          const rx = b.x - a.x, ry = b.y - a.y;
          for (let j = i + 2; j < boundary.length; j++) {
            if (i === 0 && j === boundary.length - 1) continue;
            const c = boundary[j], d = boundary[(j + 1) % boundary.length];
            const sx = d.x - c.x, sy = d.y - c.y;
            const denominator = rx * sy - ry * sx;
            if (Math.abs(denominator) < 1e-8) continue;
            const tx = c.x - a.x, ty = c.y - a.y;
            const t = (tx * sy - ty * sx) / denominator;
            const u = (tx * ry - ty * rx) / denominator;
            if (t > 0 && t < 1 && u > 0 && u < 1) {
              crossing = { i, j, point: { x: a.x + t * rx, y: a.y + t * ry } };
              break;
            }
          }
        }
        if (!crossing) break;
        const { i, j, point } = crossing;
        boundary = j - i <= boundary.length / 2
          ? [...boundary.slice(0, i + 1), point, ...boundary.slice(j + 1)]
          : [point, ...boundary.slice(i + 1, j + 1)];
      }
      for (let pass = 0; pass < 3; pass++) {
        boundary = boundary.map((_, index) => {
          let x = 0, y = 0;
          [-2, -1, 0, 1, 2].forEach((offset, kernel) => {
            const point = boundary[(index + offset + boundary.length) % boundary.length];
            const weight = [1, 4, 6, 4, 1][kernel] / 16;
            x += point.x * weight; y += point.y * weight;
          });
          return { x, y };
        });
      }
      return boundary;
    }

    function update() {
      const d = source.getAttribute('d');
      if (d === previous) return;
      previous = d;
      const points = polygon(d);
      if (points.length < 3) return;
      const radii = envelopeRadii(points);
      const envelope = directions.map((direction, index) => {
        // A tighter upper arc preserves headroom through the strongest motion.
        // The positive margin still encloses the live lobe in every direction.
        const upward = smooth((-direction.y - .15) / .85);
        const margin = 40 - 16 * upward;
        const radius = radii[index] + margin + 340 * direction.left;
        return radius;
      });
      const signedArea = points.reduce((area, point, index) => {
        const next = points[(index + 1) % points.length];
        return area + point.x * next.y - next.x * point.y;
      }, 0);
      const orientation = signedArea >= 0 ? 1 : -1;
      const expanded = points.map((point, index) => {
        const before = points[(index - 1 + points.length) % points.length];
        const after = points[(index + 1) % points.length];
        const incoming = Math.hypot(point.x - before.x, point.y - before.y) || 1;
        const outgoing = Math.hypot(after.x - point.x, after.y - point.y) || 1;
        const nx = orientation * ((point.y - before.y) / incoming + (after.y - point.y) / outgoing);
        const ny = -orientation * ((point.x - before.x) / incoming + (after.x - point.x) / outgoing);
        const normalLength = Math.hypot(nx, ny) || 1;
        const normalX = nx / normalLength, normalY = ny / normalLength;
        const tangentDot = normalX * orientation * (after.y - point.y) / outgoing - normalY * orientation * (after.x - point.x) / outgoing;
        const offset = 26 / Math.max(.5, tangentDot);

        let sample = Math.atan2(point.y, point.x) * SAMPLES / (Math.PI * 2);
        if (sample < 0) sample += SAMPLES;
        const base = Math.floor(sample), fraction = sample - base;
        const radius = envelope[base] * (1 - fraction) + envelope[(base + 1) % SAMPLES] * fraction;
        const length = Math.hypot(point.x, point.y) || 1;
        const radialX = point.x * radius / length, radialY = point.y * radius / length;
        // Keep the approved heading shoulder and upper arc. Around the right
        // lobes, follow the live curve's outward normal instead of a radial hull;
        // this retains the indentation between the two discovery branches.
        const following = smooth((point.x + CORE.x - 320) / 140) * smooth((point.y + CORE.y - 75) / 90);
        return {
          x: CORE.x + radialX * (1 - following) + (point.x + normalX * offset) * following,
          y: CORE.y + radialY * (1 - following) + (point.y + normalY * offset) * following
        };
      });
      outlines[0].setAttribute('d', pathFrom(roundedBoundary(expanded)));
    }
    update();
    return {
      update, group, outlines,
      destroy() { group.remove(); fade.remove(); mask.remove(); }
    };
  }
  window.GenDiscBackdrop = { create };
})();
