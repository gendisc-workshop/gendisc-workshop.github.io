/*
 * A living, illustrative density landscape. Every contour is transported by
 * the same smooth field: nested bands move together rather than independently.
 * The data basin and candidate centres are anchors. This is visual motion, not
 * an estimate of a changing scientific distribution.
 */
(() => {
  'use strict';

  const CORE = { x: 236, y: 348 };
  const CANDIDATES = [{ x: 463, y: 130 }, { x: 648, y: 244 }, { x: 580, y: 454 }];
  const VIOLET = [101, 72, 199];
  const ICE = [201, 230, 239];
  const PALETTE = {
    0: '#E6F1F6',
    2: '#CEDFEF',
    4: '#BDBCE7',
    7: '#9477D2',
    9: '#6548C7'
  };
  const NUMBER = /[-+]?(?:\d*\.)?\d+(?:[eE][-+]?\d+)?/g;
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
  const rgb = hex => [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16));
  const mix = (a, b, amount) => `rgb(${a.map((value, i) => Math.round(value + (b[i] - value) * amount)).join(' ')})`;

  function create(svg) {
    const group = [...svg.children].find(node => node.tagName.toLowerCase() === 'g' && node.getAttribute('stroke-width') === '.7');
    if (!group) return { update() {}, reset() {}, group: null };

    const paths = [...group.children].filter(node => node.tagName.toLowerCase() === 'path');
    const levels = [...new Set(paths.map(path => path.getAttribute('fill')))];
    // Five bands keep the data basin and three discovery lobes legible.
    // Cool blue occupies the open landscape; violet concentrates in the core.
    const visibleLevels = new Set(Object.keys(PALETTE).map(Number));
    const originals = paths.map(path => ({
      path,
      d: path.getAttribute('d'),
      fill: path.getAttribute('fill'),
      stroke: path.getAttribute('stroke'),
      width: path.getAttribute('stroke-width'),
      display: path.style.display,
      levelIndex: levels.indexOf(path.getAttribute('fill'))
    }));
    originals.forEach(original => {
      if (!visibleLevels.has(original.levelIndex)) original.path.style.display = 'none';
      else {
        original.fill = PALETTE[original.levelIndex];
        original.stroke = 'none';
        original.path.setAttribute('fill', original.fill);
        original.path.setAttribute('stroke', original.stroke);
        original.path.setAttribute('stroke-width', '0');
      }
    });

    const contours = originals.filter(original => visibleLevels.has(original.levelIndex)).map(original => {
      const points = [];
      // The authored illustration uses absolute M/C/Z commands. Parsing once
      // leaves only arithmetic and serialization in the animation frame.
      (original.d.match(/[MCZ][^MCZ]*/g) || []).forEach(segment => {
        const command = segment[0];
        if (command === 'Z') return;
        const values = (segment.slice(1).match(NUMBER) || []).map(Number);
        for (let i = 0; i < values.length; i += 2) {
          const x = values[i], y = values[i + 1];
          const dx = x - CORE.x, dy = y - CORE.y;
          const radius = Math.hypot(dx, dy);
          const angle = Math.atan2(dy, dx);
          // The strongest density stays aligned with its observed data cloud.
          let anchor = smooth((radius - 65) / 150);
          CANDIDATES.forEach(candidate => {
            anchor *= smooth((Math.hypot(x - candidate.x, y - candidate.y) - 18) / 65);
          });
          anchor *= smooth(x / 55) * smooth((760 - x) / 55);
          const lobes = CANDIDATES.map(candidate => Math.exp(-((x - candidate.x) ** 2 + (y - candidate.y) ** 2) / (2 * 125 ** 2)));
          const pulls = CANDIDATES.map((candidate, index) => {
            let weight = Math.exp(-((x - candidate.x) ** 2 + (y - candidate.y) ** 2) / (2 * 120 ** 2));
            weight *= smooth((radius - 80) / 130);
            CANDIDATES.forEach((other, otherIndex) => {
              if (otherIndex !== index) weight *= smooth((Math.hypot(x - other.x, y - other.y) - 18) / 65);
            });
            return weight;
          });
          points.push({
            prefix: i === 0 ? command : ' ', x, y, dx, dy, radius, anchor, lobes, pulls,
            // Spatial coefficients are fixed and shared by every contour.
            radialX: dx / (radius || 1), radialY: dy / (radius || 1),
            swirlX: -dy / (radius || 1), swirlY: dx / (radius || 1),
            waveA: Math.sin(angle * 2 + radius / 250),
            waveB: Math.cos(angle * 2 + radius / 250)
          });
        }
      });
      return {
        ...original, points, parts: new Array(points.length + 1),
        colour: rgb(original.fill),
        level: levels.indexOf(original.fill) / Math.max(1, levels.length - 1)
      };
    });

    group.classList.add('discovery-density');
    let lastTime = -Infinity;
    let wasReduced = false;
    let hadReducedPull = false;
    let focus = [0, 0, 0];
    let pointer = { x: CORE.x, y: CORE.y, amount: 0 };

    function reset() {
      originals.forEach(original => {
        original.path.setAttribute('d', original.d);
        original.path.setAttribute('fill', original.fill);
        original.path.setAttribute('stroke', original.stroke);
        if (original.width === null) original.path.removeAttribute('stroke-width');
        else original.path.setAttribute('stroke-width', original.width);
      });
      lastTime = -Infinity;
      hadReducedPull = false;
      focus = [0, 0, 0];
      pointer = { x: CORE.x, y: CORE.y, amount: 0 };
    }

    function update(time, state = {}) {
      if (!Number.isFinite(time)) return;
      const pull = state.pull && Number.isInteger(state.pull.index) && state.pull.index >= 0 && state.pull.index < 3 ? state.pull : null;
      const pullX = pull && Number.isFinite(pull.dx) ? clamp(pull.dx, -70, 70) : 0;
      const pullY = pull && Number.isFinite(pull.dy) ? clamp(pull.dy, -70, 70) : 0;
      if (state.reduced) {
        if (!wasReduced) reset();
        // Reduced motion suppresses autonomous movement, not direct feedback
        // to a drag. This branch intentionally works when the clock is frozen.
        if (pull) {
          contours.forEach(contour => {
            contour.points.forEach((point, index) => {
              const weight = point.pulls[pull.index];
              contour.parts[index] = `${point.prefix}${(point.x + pullX * weight).toFixed(2)},${(point.y + pullY * weight).toFixed(2)}`;
            });
            contour.parts[contour.points.length] = 'Z';
            contour.path.setAttribute('d', contour.parts.join(''));
          });
        } else if (hadReducedPull) reset();
        wasReduced = true;
        hadReducedPull = !!pull;
        return;
      }
      wasReduced = false;
      // Deliberately capped at 30 fps. The parent owns RAF and stops it for
      // pause, reduced motion, background tabs and out-of-view figures.
      if (time >= lastTime && time - lastTime < 1 / 30) return;
      const dt = Number.isFinite(lastTime) ? clamp(time - lastTime, 1 / 120, .10) : 1 / 30;
      lastTime = time;
      const follow = 1 - Math.exp(-dt * 3.5);
      const active = Number.isInteger(state.focusIndex) ? state.focusIndex : null;
      focus = focus.map((value, index) => value + ((index === active ? 1 : 0) - value) * follow);
      const hasPointer = Number.isFinite(state.pointer?.x) && Number.isFinite(state.pointer?.y);
      pointer.amount += ((hasPointer ? 1 : 0) - pointer.amount) * follow;
      if (hasPointer) {
        pointer.x += (clamp(state.pointer.x, 0, 760) - pointer.x) * follow;
        pointer.y += (clamp(state.pointer.y, 0, 620) - pointer.y) * follow;
      }

      const entry = smooth(time / 1.8);
      const energy = clamp(Number.isFinite(state.energy) ? state.energy : .65);
      const amplitude = entry * (0.9 + energy * .25);
      const wave = time * Math.PI * 2 / 12;
      const sin = Math.sin(wave), cos = Math.cos(wave);
      const breath = Math.sin(wave - .5);
      const directionX = clamp((pointer.x - CORE.x) / 300, -1, 1) * pointer.amount;
      const directionY = clamp((pointer.y - CORE.y) / 250, -1, 1) * pointer.amount;

      contours.forEach(contour => {
        const points = contour.points;
        for (let i = 0; i < points.length; i++) {
          const p = points[i];
          // Broad breathing, a slow travelling wave and a very small twist.
          // No independent per-band transforms: this is one continuous map.
          const radial = 18 * breath + 10 * (p.waveA * cos - p.waveB * sin);
          const tangential = 3 * (p.waveB * cos + p.waveA * sin);
          const focusPull = p.lobes[0] * focus[0] + p.lobes[1] * focus[1] + p.lobes[2] * focus[2];
          const force = p.anchor * amplitude;
          // Parent moves the candidate marker and arrow by the same pull.
          // This weight is exactly 1 at that candidate, 0 in the data core
          // and at the other candidates, so the dragged lobe stays attached.
          const pullWeight = pull ? p.pulls[pull.index] : 0;
          const shiftX = force * (p.radialX * (radial + focusPull * 9) + p.swirlX * tangential + directionX * 7) + pullX * pullWeight;
          const shiftY = force * (p.radialY * (radial + focusPull * 9) + p.swirlY * tangential + directionY * 7) + pullY * pullWeight;
          contour.parts[i] = `${p.prefix}${(p.x + shiftX).toFixed(2)},${(p.y + shiftY).toFixed(2)}`;
        }
        contour.parts[points.length] = 'Z';
        contour.path.setAttribute('d', contour.parts.join(''));

        // A broad, unhurried contour wave keeps the movement legible without
        // glows, gradients, blinking or a detached decorative overlay.
        const colourWave = .5 + .5 * Math.sin(wave - contour.level * 2);
        const emphasis = colourWave ** 3 * entry;
        const lightness = contour.level < .55 ? .018 : .012;
        contour.path.setAttribute('fill', mix(contour.colour, contour.level < .55 ? VIOLET : ICE, emphasis * lightness));
      });
    }

    return {
      update,
      reset,
      group,
      destroy() {
        reset();
        originals.forEach(original => { original.path.style.display = original.display; });
        group.classList.remove('discovery-density');
      }
    };
  }

  window.GenDiscField = { create };
})();
