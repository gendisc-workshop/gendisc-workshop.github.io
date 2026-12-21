/* A single living landscape. Dragging pulls a region, then gently releases it. */
(() => {
  'use strict';
  const figure = document.querySelector('.hero-figure');
  const fallback = figure?.querySelector('img');
  if (!figure || !fallback || !window.GenDiscField || !window.GenDiscBackdrop) return;
  const NS = 'http://www.w3.org/2000/svg', W = 760, H = 620;
  const anchors = [{ x: 463, y: 130 }, { x: 648, y: 244 }, { x: 580, y: 454 }];
  const names = ['Upper discovery region', 'Right discovery region', 'Lower discovery region'];
  const node = (tag, attributes = {}) => {
    const element = document.createElementNS(NS, tag);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    return element;
  };

  fetch('assets/oxford/discovery-aligned.svg?v=release-20261221', { cache: 'no-store' }).then(response => {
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
    // Keep the observed sample positions fixed, with a more legible visual weight.
    [...samples.children].forEach((point, index) => {
      if (index % 3 === 1) point.style.display = 'none';
      point.setAttribute('r', '2.75');
      point.setAttribute('opacity', point.getAttribute('fill') === '#f4f6fc' ? '.9' : '.8');
    });
    samples.classList.add('discovery-data');
    svg.querySelectorAll('text').forEach(label => {
      label.classList.add('discovery-label');
      label.setAttribute('font-family', 'Inter, Arial, sans-serif');
      label.textContent = label.textContent.toUpperCase();
    });
    [...svg.querySelectorAll('text')].find(label => label.textContent === 'NEW CANDIDATES').setAttribute('x', '480');
    svg.querySelector('text[text-anchor="middle"]').setAttribute('y', '600');
    leaders.forEach(leader => leader.classList.add('discovery-leader'));
    [...paths, ...underlays].forEach(path => path.remove());
    // Shared open arrowheads keep the outward and return routes in one family.
    svg.querySelectorAll('marker').forEach(marker => {
      const feedbackMarker = marker.id.includes('feedback');
      marker.setAttribute('viewBox', '0 0 12 12');
      marker.setAttribute('markerUnits', 'userSpaceOnUse');
      marker.setAttribute('markerWidth', '12');
      marker.setAttribute('markerHeight', '12');
      marker.setAttribute('refX', '9');
      marker.setAttribute('refY', '6');
      marker.setAttribute('orient', 'auto');
      marker.replaceChildren(node('path', {
        d: 'M3 2L9 6L3 10', fill: 'none', stroke: feedbackMarker ? '#304b88' : '#6548c7',
        'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        'stroke-dasharray': 'none', 'stroke-dashoffset': '0'
      }));
    });
    feedback.classList.add('discovery-feedback');
    const feedbackPoints = feedback.getAttribute('d').match(/-?\d*\.?\d+/g).map(Number);
    function feedbackCurve(dx = 0, dy = 0) {
      const points = [0, 2, 4, 6].map(i => ({ x: feedbackPoints[i], y: feedbackPoints[i + 1] }));
      points[0].x += dx; points[0].y += dy;
      const lerp = (a, b) => ({ x: a.x + (b.x - a.x) * .96, y: a.y + (b.y - a.y) * .96 });
      const a = lerp(points[0], points[1]), b = lerp(points[1], points[2]), c = lerp(points[2], points[3]);
      const d = lerp(a, b), e = lerp(b, c), f = lerp(d, e);
      const xy = point => `${point.x.toFixed(3)} ${point.y.toFixed(3)}`;
      return { body: `M${xy(points[0])}C${xy(a)} ${xy(d)} ${xy(f)}`, tip: `M${xy(f)}C${xy(e)} ${xy(c)} ${xy(points[3])}` };
    }
    // The last part of the feedback curve and its head are a fixed, solid path.
    const feedbackTerminal = node('path', {
      class: 'discovery-feedback-terminal', d: feedbackCurve().tip,
      'marker-end': feedback.getAttribute('marker-end')
    });
    feedback.removeAttribute('marker-end');
    feedback.after(feedbackTerminal);
    const field = window.GenDiscField.create(svg);
    const scene = document.createElement('div');
    scene.className = 'discovery-scene';
    const instructions = document.createElement('span');
    instructions.className = 'discovery-sr-only';
    instructions.id = 'discovery-instructions';
    instructions.textContent = 'Drag a discovery point to pull its landscape. It returns when released. Arrow keys pull a focused point; Enter nudges it. Escape releases a drag. Motion follows your reduced-motion preference.';
    scene.append(svg, instructions);

    // True enclosing outlines keep the upper lobe nested while reaching behind the title.
    const backdrop = window.GenDiscBackdrop.create(svg, field.group);
    const routes = anchors.map((anchor, index) => {
      const button = document.createElement('button');
      button.className = 'discovery-target'; button.type = 'button';
      button.setAttribute('aria-label', `${names[index]}: drag to explore`);
      button.setAttribute('aria-describedby', instructions.id);
      scene.append(button);
      rings[index].classList.add('discovery-candidate-ring');
      cores[index].classList.add('discovery-candidate-core');
      return { ...anchor, ring: rings[index], core: cores[index], button };
    });

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0, last = 0, time = 0, visible = true;
    let focusIndex = null, dragging = null, suppressedClick = null, pull = null, pointer = null, pointerTarget = null, heldKey = null, returnMotion = null;

    function place(index, dx = 0, dy = 0) {
      const route = routes[index];
      route.button.style.left = `${(route.x + dx) / W * 100}%`;
      route.button.style.top = `${(route.y + dy) / H * 100}%`;
      [route.ring, route.core].forEach(item => { item.setAttribute('cx', route.x + dx); item.setAttribute('cy', route.y + dy); });
      if (index === 0) leaders[1].setAttribute('d', `M519 84 ${route.x + dx + 14} ${route.y + dy - 11}`);
      if (index === 1) leaders[2].setAttribute('d', `M622 88 ${route.x + dx - 5} ${route.y + dy - 18}`);
      if (index === 2) {
        feedback.setAttribute('d', feedbackCurve(dx, dy).body);
        // Anchor the dash pattern at the solid tip; no autonomous dash motion.
        feedback.setAttribute('stroke-dashoffset', ((5 - feedback.getTotalLength() % 13 + 13) % 13).toFixed(3));
      }
    }
    function focus(index) {
      focusIndex = index;
      routes.forEach((route, i) => { route.ring.classList.toggle('is-engaged', i === index); route.ring.setAttribute('r', i === index ? '14' : '12'); });
    }
    function render() {
      const still = reduced.matches;
      field.update(time, { focusIndex, pointer, pull, energy: dragging ? 1 : .5, reduced: still });
      backdrop.update(time, { pull, reduced: still });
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
        // A critically damped release starts gently and settles without bouncing.
        if (!returnMotion) returnMotion = { ...pull, start: time };
        const elapsed = Math.max(0, time - returnMotion.start), spring = 9.6;
        const decay = reduced.matches ? 0 : (1 + spring * elapsed) * Math.exp(-spring * elapsed);
        pull.dx = returnMotion.dx * decay; pull.dy = returnMotion.dy * decay;
        if (Math.hypot(pull.dx, pull.dy) < .06) { place(pull.index); pull = null; returnMotion = null; }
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
      returnMotion = pull ? { ...pull, start: time } : null;
      if (reduced.matches && pull) { place(pull.index); pull = null; returnMotion = null; render(); }
      wake();
    }
    function setPull(index, dx, dy) {
      if (pull && pull.index !== index) place(pull.index);
      const length = Math.hypot(dx / 48, dy / 38);
      if (length > 1) { dx /= length; dy /= length; }
      pull = { index, dx, dy };
      returnMotion = !dragging && heldKey === null ? { ...pull, start: time } : null;
      place(index, dx, dy); render(); wake();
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
        returnMotion = null;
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
      pointer = pointerTarget = null; heldKey = null; returnMotion = null; render(); wake();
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
