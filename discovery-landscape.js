/* A single living landscape. Dragging pulls a region, then gently releases it. */
(() => {
  'use strict';
  const figure = document.querySelector('.hero-figure');
  const fallback = figure?.querySelector('img');
  if (!figure || !fallback || !window.GenDiscField) return;
  const NS = 'http://www.w3.org/2000/svg', W = 760, H = 620;
  const anchors = [{ x: 463, y: 130 }, { x: 648, y: 244 }, { x: 580, y: 454 }];
  const names = ['Upper discovery region', 'Right discovery region', 'Lower discovery region'];
  const node = (tag, attributes = {}) => {
    const element = document.createElementNS(NS, tag);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    return element;
  };
  const clamp = value => Math.min(1, Math.max(0, value));

  fetch(fallback.src).then(response => {
    if (!response.ok) throw new Error('Figure unavailable');
    return response.text();
  }).then(source => {
    const parsed = new DOMParser().parseFromString(source, 'image/svg+xml');
    if (parsed.querySelector('parsererror')) throw new Error('Invalid figure');
    enhance(document.importNode(parsed.documentElement, true));
  }).catch(() => { /* Keep the original labelled illustration as a fallback. */ });

  function enhance(svg) {
    const paths = [...svg.querySelector('g[marker-end]').querySelectorAll('path')];
    const underlays = [...svg.querySelector('g[stroke="#f4f6fc"]').querySelectorAll('path')];
    const rings = [...svg.querySelectorAll('circle[r="12"]')];
    const cores = [...svg.querySelectorAll('circle[r="5.1"]')];
    const leaders = [...svg.querySelector('g[fill="none"][stroke="#304b88"]').querySelectorAll('path')];
    const feedback = svg.querySelector('path[stroke-dasharray]');
    const samples = svg.querySelector('g[fill="#304b88"]');
    if (paths.length !== 3 || rings.length !== 3) throw new Error('Unexpected artwork');

    const ids = new Map([...svg.querySelectorAll('[id]')].map(item => [item.id, `gd-live-${item.id}`]));
    svg.querySelectorAll('*').forEach(element => [...element.attributes].forEach(attribute => {
      let value = attribute.value;
      ids.forEach((replacement, original) => {
        value = value.replaceAll(`url(#${original})`, `url(#${replacement})`);
        if (attribute.name === 'id' && value === original) value = replacement;
        if (attribute.name.startsWith('aria-')) value = value.split(' ').map(id => id === original ? replacement : id).join(' ');
      });
      if (value !== attribute.value) element.setAttribute(attribute.name, value);
    }));
    svg.setAttribute('class', 'discovery-svg');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('aria-labelledby', ids.get('discovery-title'));
    svg.setAttribute('aria-describedby', ids.get('discovery-description'));
    svg.querySelector('desc').textContent = 'A moving density landscape: known data at its peak, exploration toward new candidates, and experimental feedback. Drag a candidate to pull its region; release it to return. This is a conceptual illustration, not a scientific simulation.';
    // Reduce visual noise without moving the observed sample cloud.
    [...samples.children].forEach((point, index) => { if (index % 3 === 1) point.style.display = 'none'; });
    feedback.classList.add('discovery-feedback');
    const field = window.GenDiscField.create(svg);
    const scene = document.createElement('div');
    scene.className = 'discovery-scene';
    const instructions = document.createElement('span');
    instructions.className = 'discovery-sr-only';
    instructions.id = 'discovery-instructions';
    instructions.textContent = 'Drag a discovery point to pull its landscape. It returns when released. Arrow keys pull a focused point; Enter nudges it. Escape releases a drag. Motion follows your reduced-motion preference.';
    scene.append(svg, instructions);

    // Only two pale outer contours reach behind the title, fading before the metadata.
    const atmosphere = node('g', { class: 'discovery-atmosphere', 'aria-hidden': 'true', 'pointer-events': 'none', mask: 'url(#gd-atmosphere-mask)' });
    const expanded = node('g', { transform: 'translate(236 348) scale(3.45 1.7) translate(-236 -348)' });
    const outerPaths = [...field.group.querySelectorAll('path')].filter(path => path.style.display !== 'none').slice(0, 2);
    const echoes = outerPaths.map((path, i) => {
      const echo = node('path', { d: path.getAttribute('d'), fill: i ? '#ae9ce8' : '#c9e6ef', 'fill-opacity': i ? '.065' : '.17', stroke: i ? '#ae9ce8' : '#c9e6ef', 'stroke-opacity': '.3', 'stroke-width': '.65' });
      expanded.append(echo);
      return echo;
    });
    const fade = node('linearGradient', { id: 'gd-atmosphere-fade', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 65, x2: 0, y2: 445 });
    [['0','0'],['.3','1'],['.66','1'],['1','0']].forEach(([offset, opacity]) => fade.append(node('stop', { offset, 'stop-color': 'white', 'stop-opacity': opacity })));
    const mask = node('mask', { id: 'gd-atmosphere-mask', maskUnits: 'userSpaceOnUse', x: -1000, y: -300, width: 2400, height: 1200 });
    mask.append(node('rect', { x: -1000, y: -300, width: 2400, height: 1200, fill: 'url(#gd-atmosphere-fade)' }));
    svg.querySelector('defs').append(fade, mask);
    atmosphere.append(expanded);
    svg.insertBefore(atmosphere, field.group);
    const flow = node('g', { class: 'discovery-flow', 'aria-hidden': 'true', 'pointer-events': 'none' });
    svg.insertBefore(flow, rings[0].parentNode);
    const routes = anchors.map((anchor, index) => {
      const path = paths[index];
      path.classList.add('discovery-route');
      const button = document.createElement('button');
      button.className = 'discovery-target'; button.type = 'button';
      button.setAttribute('aria-label', `${names[index]}: drag to explore`);
      button.setAttribute('aria-describedby', instructions.id);
      scene.append(button);
      const beads = [0, 1, 2].map(i => {
        const bead = node('circle', { class: 'discovery-bead', r: 4.6 - i * .8, opacity: 0 });
        flow.append(bead); return bead;
      });
      rings[index].classList.add('discovery-candidate-ring');
      cores[index].classList.add('discovery-candidate-core');
      return { ...anchor, path, points: path.getAttribute('d').match(/-?\d*\.?\d+/g).map(Number), underlay: underlays[index], ring: rings[index], core: cores[index], button, beads, length: 0 };
    });

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0, last = 0, time = 0, visible = true, lastEcho = -Infinity;
    let focusIndex = null, dragging = null, suppressedClick = null, pull = null, pointer = null, pointerTarget = null, heldKey = null;

    function place(index, dx = 0, dy = 0) {
      const route = routes[index], p = route.points;
      route.button.style.left = `${(route.x + dx) / W * 100}%`;
      route.button.style.top = `${(route.y + dy) / H * 100}%`;
      [route.ring, route.core].forEach(item => { item.setAttribute('cx', route.x + dx); item.setAttribute('cy', route.y + dy); });
      const d = `M${p[0]} ${p[1]}C${p[2]} ${p[3]} ${p[4] + dx} ${p[5] + dy} ${p[6] + dx} ${p[7] + dy}`;
      [route.path, route.underlay].forEach(item => item.setAttribute('d', d));
      route.length = route.path.getTotalLength();
      if (index === 0) leaders[1].setAttribute('d', `M519 84 ${route.x + dx + 14} ${route.y + dy - 11}`);
      if (index === 1) leaders[2].setAttribute('d', `M622 88 ${route.x + dx - 5} ${route.y + dy - 18}`);
      if (index === 2) feedback.setAttribute('d', `M${route.x + dx - 1} ${route.y + dy + 19}C537 567 267 603 184 489`);
    }
    function focus(index) {
      focusIndex = index;
      routes.forEach((route, i) => { route.ring.classList.toggle('is-engaged', i === index); route.ring.setAttribute('r', i === index ? '15' : '12'); });
    }
    function render() {
      const still = reduced.matches;
      field.update(time, { focusIndex, pointer, pull, energy: dragging ? 1 : .5, reduced: still });
      if (time - lastEcho >= .065 || still || dragging) {
        outerPaths.forEach((path, i) => echoes[i].setAttribute('d', path.getAttribute('d'))); lastEcho = time;
      }
      routes.forEach((route, index) => route.beads.forEach((bead, i) => {
        if (still) { bead.setAttribute('opacity', 0); return; }
        const progress = ((time / 5.3 - index * .13 - i * .065) % 1 + 1) % 1;
        const point = route.path.getPointAtLength(progress * route.length);
        bead.setAttribute('cx', point.x); bead.setAttribute('cy', point.y);
        bead.setAttribute('opacity', Math.min(clamp(progress / .1), clamp((1 - progress) / .16)) * (1 - i * .22));
      }));
      feedback.setAttribute('stroke-dashoffset', still ? 0 : -time * 7);
    }
    function stop() { cancelAnimationFrame(raf); raf = 0; last = 0; }
    function wake() { if (!raf && visible && !document.hidden && (!reduced.matches || dragging || pull || pointerTarget)) raf = requestAnimationFrame(tick); }
    function tick(now) {
      raf = 0;
      if (!visible || document.hidden) { last = 0; return; }
      const dt = last ? Math.min((now - last) / 1000, .05) : .016; last = now;
      if (!reduced.matches) time += dt;
      if (pointerTarget) {
        if (!pointer) pointer = { ...pointerTarget };
        const k = 1 - Math.exp(-dt * 7);
        pointer.x += (pointerTarget.x - pointer.x) * k; pointer.y += (pointerTarget.y - pointer.y) * k;
      } else pointer = null;
      if (pull && !dragging && heldKey === null) {
        const decay = reduced.matches ? 0 : Math.exp(-dt * 5.6);
        pull.dx *= decay; pull.dy *= decay;
        if (Math.hypot(pull.dx, pull.dy) < .06) { place(pull.index); pull = null; }
        else place(pull.index, pull.dx, pull.dy);
      }
      render();
      if (!reduced.matches || (pull && !dragging && heldKey === null)) wake(); else last = 0;
    }
    function scenePoint(event) {
      const box = scene.getBoundingClientRect();
      return { x: (event.clientX - box.left) / box.width * W, y: (event.clientY - box.top) / box.height * H };
    }
    function release() {
      if (!dragging) return;
      const capture = dragging; dragging = null; figure.classList.remove('is-dragging');
      if (routes[capture.index].button.hasPointerCapture(capture.id)) routes[capture.index].button.releasePointerCapture(capture.id);
      if (capture.moved) suppressedClick = capture.index;
      if (!routes[capture.index].button.matches(':hover, :focus-visible')) focus(null);
      if (reduced.matches && pull) { place(pull.index); pull = null; render(); }
      wake();
    }
    function setPull(index, dx, dy) {
      if (pull && pull.index !== index) place(pull.index);
      const length = Math.hypot(dx / 48, dy / 38);
      if (length > 1) { dx /= length; dy /= length; }
      pull = { index, dx, dy }; place(index, dx, dy); render(); wake();
    }
    scene.addEventListener('pointermove', event => { if (event.pointerType !== 'touch') { pointerTarget = scenePoint(event); wake(); } });
    scene.addEventListener('pointerleave', () => { pointerTarget = null; if (!dragging) focus(null); });
    routes.forEach((route, index) => {
      route.button.addEventListener('pointerenter', () => focus(index));
      route.button.addEventListener('pointerleave', () => { if (!dragging) focus(null); });
      route.button.addEventListener('focus', () => focus(index));
      route.button.addEventListener('blur', () => {
        if (!dragging) focus(null);
        if (heldKey === index) {
          heldKey = null;
          if (pull) { place(pull.index); pull = null; render(); }
        }
      });
      route.button.addEventListener('pointerdown', event => {
        if (event.button !== 0 || !event.isPrimary || dragging) return;
        suppressedClick = null;
        if (pull && pull.index !== index) { place(pull.index); pull = null; }
        dragging = { index, id: event.pointerId, origin: scenePoint(event), offset: pull ? { x: pull.dx, y: pull.dy } : { x: 0, y: 0 }, moved: false };
        route.button.setPointerCapture(event.pointerId); figure.classList.add('is-dragging'); focus(index); wake();
      });
      route.button.addEventListener('pointermove', event => {
        if (!dragging || dragging.id !== event.pointerId || dragging.index !== index) return;
        const p = scenePoint(event), dx = p.x - dragging.origin.x, dy = p.y - dragging.origin.y;
        if (Math.hypot(dx, dy) > 3) dragging.moved = true;
        if (dragging.moved) setPull(index, dx + dragging.offset.x, dy + dragging.offset.y);
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => route.button.addEventListener(name, event => { if (dragging?.id === event.pointerId && dragging.index === index) release(); }));
      route.button.addEventListener('click', event => {
        if (event.detail > 0 && suppressedClick === index) { suppressedClick = null; return; }
        if (!reduced.matches) setPull(index, ...[[14,-22],[28,-6],[20,18]][index]);
      });
      route.button.addEventListener('keydown', event => {
        const v = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] }[event.key];
        if (v) {
          event.preventDefault();
          if (reduced.matches) heldKey = index;
          setPull(index, v[0] * 30, v[1] * 24);
        }
      });
      route.button.addEventListener('keyup', event => {
        if (heldKey === index && event.key.startsWith('Arrow')) {
          heldKey = null;
          if (pull) { place(pull.index); pull = null; render(); }
        }
      });
    });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && dragging) { event.preventDefault(); release(); } });
    reduced.addEventListener('change', () => {
      stop(); if (pull && !dragging) { place(pull.index); pull = null; }
      pointer = pointerTarget = null; heldKey = null; render(); wake();
    });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : wake());
    window.addEventListener('pagehide', stop);
    fallback.hidden = true; fallback.classList.add('discovery-fallback'); scene.prepend(fallback);
    figure.replaceChildren(scene); figure.classList.add('discovery-interactive');
    routes.forEach((_, index) => place(index)); render();
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting; if (visible) wake(); else stop();
    }, { threshold: .06 }).observe(scene);
    figure.dataset.interactive = 'ready'; wake();
  }
})();
