/* =========================================================
   CARROSSEL 3D DE GARRAFAS (home, "Alguns rótulos para começar")
   Adaptado do CircularCarousel (React Bits) para JS puro:
   anel em cilindro que gira sozinho (inclusive com o mouse em cima),
   dá para arrastar/arremessar e para no cartão quando solta.
   Uso: criarCarrossel(elemento, itens, opções) → { focusIndex, stepBy, pause, destroy }
   itens: [{ src, alt, title, subtitle, href }]
   (Mesmo código do site atual, js/carrossel.js; aqui ganhou tipos e destroy()
   para o React poder desmontar.)
========================================================= */

/* eslint-disable @typescript-eslint/no-explicit-any */

  const TO_RAD = Math.PI / 180;
  const DRAG_THRESHOLD = 5;
  const SPRING = 118;
  const SETTLE_SPEED = 9;
  const INTRO_MS = 1400;

  const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
  const wrap = (degrees: number) => ((((degrees + 180) % 360) + 360) % 360) - 180;
  const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);

  const rotateX = (p: number[], degrees: number) => {
    const r = degrees * TO_RAD, c = Math.cos(r), s = Math.sin(r);
    return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
  };

  const rotateY = (p: number[], degrees: number) => {
    const r = degrees * TO_RAD, c = Math.cos(r), s = Math.sin(r);
    return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
  };

  const pad = (n: number) => String(n).padStart(2, '0');

  const el = (tag: string, className?: string, attrs: Record<string, any> = {}): any => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  };

  const DEFAULTS: Record<string, any> = {
    cardWidth: 200,       // px
    aspectRatio: 0.62,    // largura / altura (garrafa em pé)
    gap: 26,              // px entre cartões
    tilt: -6,             // câmera olhando um pouco de cima
    perspective: 2400,
    speed: 7,             // graus por segundo (uma volta a cada ~50 s)
    momentum: 0.6,
    pauseOnHover: false,  // true = para de girar com o mouse em cima
    parallax: 0.3,
    stretch: 0.5,
    depthFade: 0.6,
    minCardPx: 132,       // no celular o anel passa da tela para o cartão não ficar minúsculo
    overflow: 1.3,        // quanto o anel pode passar da largura (as pontas somem no degradê)
    captionSpace: 140,
    hint: '',             // dica embaixo da legenda (ex.: "Clique em um rótulo...")
    label: 'Rótulos em destaque',
    onSelect: null        // clique numa garrafa / no nome / Enter: (item, índice, elementoDaGarrafa)
  };


  function ViniCarrossel(root: HTMLElement, items: any[], options: Record<string, any> = {}) {

    const o = { ...DEFAULTS, ...options };
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;

    const count = items.length;
    const step = 360 / count;
    const cardW = o.cardWidth;
    const cardH = cardW / o.aspectRatio;
    const pitch = cardW + o.gap;
    const radius = Math.max(pitch / (2 * Math.sin(Math.PI / Math.max(count, 3))), cardW * 0.6);
    const parallax = reduced ? 0 : o.parallax;
    const stretch = reduced ? 0 : o.stretch;
    const autoplay = !reduced;


    /* ---------- DOM ---------- */

    root.classList.add('carrossel');
    root.replaceChildren();
    root.tabIndex = 0;
    root.setAttribute('role', 'region');
    root.setAttribute('aria-roledescription', 'carrossel');
    root.setAttribute('aria-label', `${o.label}. Use as setas para girar e Enter para abrir.`);

    const view = el('div', 'carrossel__view');
    const stage = el('div', 'carrossel__stage');
    const camera = el('div', 'carrossel__camera');
    const ring = el('div', 'carrossel__ring');

    const face = (item: any, back: boolean) => {
      const node = el('div', `carrossel__face${back ? ' carrossel__face--back' : ''}`);
      node.style.cssText = `left:${-cardW / 2}px;top:${-cardH / 2}px;width:${cardW}px;height:${cardH}px`;
      const img = el('img', '', { alt: '', draggable: 'false', decoding: 'async' });
      img.src = item.src;
      node.append(img);
      if (back) node.append(el('div', 'carrossel__inner'));
      node.append(el('div', 'carrossel__shade'));
      return node;
    };

    const cards = items.map((item: any, index: number) => {
      const card = el('div', 'carrossel__card', {
        'data-index': index,
        role: 'group',
        'aria-roledescription': 'slide',
        'aria-label': `${item.title || item.alt}, ${index + 1} de ${count}`
      });
      card.append(face(item, false), face(item, true));
      ring.append(card);
      return card;
    });

    camera.append(ring);
    stage.append(camera);
    view.append(stage);

    // Legenda do cartão da frente, com link de verdade (teclado, leitor de tela, Ctrl+clique).
    const caption = el('div', 'carrossel__caption');
    const subtitle = el('span', 'carrossel__subtitle');
    const title = el('a', 'carrossel__title');
    const meta = el('span', 'carrossel__meta');
    const counter = el('span', 'carrossel__count');
    const more = el('span', 'carrossel__more');
    more.innerHTML = 'Ver detalhes <span aria-hidden="true">→</span>';
    meta.append(more, counter);
    caption.append(subtitle, title, meta);

    if (o.hint) {
      const hint = el('p', 'carrossel__hint');
      hint.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11.5V5a1.5 1.5 0 0 1 3 0v5.5"/><path d="M12 10V8.5a1.5 1.5 0 0 1 3 0V11"/><path d="M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.6a6 6 0 0 1-4.6-2.2L4.4 15.6a1.6 1.6 0 0 1 2.4-2.1L9 15.5"/></svg>';
      hint.append(document.createTextNode(o.hint));
      caption.append(hint);
    }

    const live = el('div', 'carrossel__live', { 'aria-live': 'polite', 'aria-atomic': 'true' });

    root.append(view, caption, live);


    /* ---------- ESTADO ---------- */

    const state: Record<string, any> = {
      angle: 0, velocity: 0, target: null, dir: -1,
      press: null, drag: false, hover: false,
      pointer: { inside: false, x: 0, y: 0 },
      yaw: 0, pitch: 0,
      intro: null, introDone: false, ready: false,
      holdUntil: 0, suppressClick: false, wheelTimer: 0,
      fit: 1, shift: 0, drop: 0, last: 0, active: -1, paused: false
    };

    let raf = 0;
    let visible = true;
    const limpezas: (() => void)[] = [];
    const on = (tipo: string, fn: (e: any) => void, opcoes?: AddEventListenerOptions) => {
      root.addEventListener(tipo, fn, opcoes);
      limpezas.push(() => root.removeEventListener(tipo, fn, opcoes));
    };

    const nearest = (angle: number) => Math.round(angle / step) * step;


    function setActive(index: number) {
      if (index === state.active) return;
      state.active = index;
      const item = items[index];
      subtitle.textContent = item.subtitle || '';
      title.textContent = item.title || item.alt || '';
      if (item.href) title.href = item.href; else title.removeAttribute('href');
      counter.textContent = `${pad(index + 1)} / ${pad(count)}`;
      title.classList.remove('is-new');
      void title.offsetWidth; // reinicia a animação de entrada do nome
      title.classList.add('is-new');
      live.textContent = `${item.title || item.alt}, ${index + 1} de ${count}`;
      cards.forEach((card: HTMLElement, i: number) => card.classList.toggle('is-front', i === index));
    }


    /* ---------- MEDIDA: o anel cabe no espaço (com folga nas laterais) ---------- */

    function measure() {
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const width = rect.width * 0.94;
      const height = (rect.height - o.captionSpace) * 0.92;
      const P = o.perspective;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      const corners: number[][] = [[-cardW / 2, -cardH / 2], [cardW / 2, -cardH / 2], [-cardW / 2, cardH / 2], [cardW / 2, cardH / 2]];
      for (let a = -180; a <= 180; a += 7.5) {
        for (const [cx, cy] of corners) {
          let p = rotateX(rotateY([cx, cy, radius], a), o.tilt);
          p = [p[0], p[1], p[2] - radius];
          if (p[2] >= P * 0.95) continue;
          const k = P / (P - p[2]);
          minX = Math.min(minX, p[0] * k);
          maxX = Math.max(maxX, p[0] * k);
          minY = Math.min(minY, p[1] * k);
          maxY = Math.max(maxY, p[1] * k);
        }
      }
      const fitW = (width * o.overflow) / Math.max(maxX - minX, 1);
      const fitH = height / Math.max(maxY - minY, 1);
      const fit = Math.min(1, fitH, Math.max(fitW, o.minCardPx / cardW));
      state.fit = fit;
      state.shift = -((minY + maxY) / 2) * fit - o.captionSpace / 2;
      state.drop = (rect.height / fit) * 0.55 + cardH;
      stage.style.perspective = `${P}px`;
      stage.style.transform = `translate3d(0, ${state.shift}px, 0) scale(${fit})`;
    }


    /* ---------- MOVIMENTO ---------- */

    function advance(dt: number, now: number) {
      if (!state.introDone && state.ready) {
        if (!state.intro) {
          if (reduced) state.introDone = true;
          else state.intro = { start: now };
        }
        if (state.intro && now - state.intro.start >= INTRO_MS) {
          state.intro = null;
          state.introDone = true;
        }
      }

      const paused = state.paused || (o.pauseOnHover && state.hover) || state.drag || now < state.holdUntil;
      const cruise = autoplay && !paused && !state.intro ? o.speed * state.dir : 0;
      let busy = Boolean(state.intro) || state.drag;

      if (state.drag || state.intro) {
        if (!state.drag) state.velocity = 0;
      } else if (state.target !== null) {
        let remaining = dt;
        const damping = 2 * Math.sqrt(SPRING);
        while (remaining > 0) {
          const h = Math.min(remaining, 1 / 240);
          const accel = SPRING * (state.target - state.angle) - damping * state.velocity;
          state.velocity += accel * h;
          state.angle += state.velocity * h;
          remaining -= h;
        }
        if (Math.abs(state.target - state.angle) < 0.004 && Math.abs(state.velocity) < 0.03) {
          state.angle = state.target;
          state.velocity = 0;
          state.target = null;
        }
        busy = true;
      } else {
        const tau = 0.18 + o.momentum * 1.5;
        state.velocity += (cruise - state.velocity) * (1 - Math.exp(-dt / tau));
        state.angle += state.velocity * dt;
        if (cruise === 0 && Math.abs(state.velocity) < SETTLE_SPEED) state.target = nearest(state.angle);
        busy = busy || cruise !== 0 || Math.abs(state.velocity) > 0.01 || state.target !== null;
      }

      if (now < state.holdUntil) busy = true;

      const ease = 1 - Math.exp(-dt / 0.35);
      const aimYaw = state.pointer.inside ? state.pointer.x * parallax * 9 : 0;
      const aimPitch = state.pointer.inside ? -state.pointer.y * parallax * 6 : 0;
      state.yaw += (aimYaw - state.yaw) * ease;
      state.pitch += (aimPitch - state.pitch) * ease;
      if (Math.abs(aimYaw - state.yaw) > 0.01 || Math.abs(aimPitch - state.pitch) > 0.01) busy = true;

      return busy;
    }


    function render(now: number) {
      const elapsed = state.intro ? now - state.intro.start : 0;
      const swell = 1 + stretch * 0.12 * Math.min(1, Math.abs(state.velocity) / 420);
      const R = radius * swell;

      camera.style.transform = `translate3d(0, 0, ${-R}px) rotateX(${o.tilt + state.pitch}deg) rotateY(${state.yaw}deg)`;
      ring.style.transform = `rotateY(${state.angle}deg)`;

      for (let index = 0; index < count; index++) {
        const base = index * step;
        const world = wrap(base + state.angle);
        let transform = `rotateY(${base}deg) translateZ(${R}px)`;
        if (state.intro || !state.ready) {
          // Entrada "rise": cada garrafa sobe da beira, as da frente primeiro.
          const delay = (Math.abs(world) / 180) * 480;
          const p = state.intro ? easeOutQuint(clamp((elapsed - delay) / 900, 0, 1)) : 0;
          const lift = reduced ? 0 : (1 - p) * state.drop;
          if (lift) transform += ` translateY(${lift}px)`;
        }
        cards[index].style.transform = transform;
        const facing = Math.cos(world * TO_RAD);
        cards[index].style.setProperty('--cc-depth', (o.depthFade * Math.pow((1 - facing) / 2, 1.25)).toFixed(3));
      }

      setActive(((Math.round(-state.angle / step) % count) + count) % count || 0);
    }


    function frame(now: number) {
      raf = 0;
      const dt = state.last ? Math.min((now - state.last) / 1000, 0.05) : 1 / 60;
      state.last = now;
      const busy = advance(dt, now);
      render(now);
      if (busy && visible && !document.hidden) raf = requestAnimationFrame(frame);
      else state.last = 0;
    }

    const wake = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const sleep = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      state.last = 0;
    };


    /* ---------- AÇÕES ---------- */

    function focusIndex(index: number) {
      let target = -index * step;
      target += 360 * Math.round((state.angle - target) / 360);
      state.target = target;
      state.holdUntil = performance.now() + 2800;
      wake();
    }

    function stepBy(delta: number) {
      const base = state.target ?? nearest(state.angle);
      state.target = base - delta * step;
      state.holdUntil = performance.now() + 2800;
      wake();
    }

    const select = (index: number) => {
      if (typeof o.onSelect === 'function') o.onSelect(items[index], index, cards[index].firstElementChild);
    };

    // Para o giro enquanto a ficha do vinho está aberta.
    function pause(flag: boolean) {
      state.paused = Boolean(flag);
      wake();
    }


    /* ---------- PONTEIRO: arrastar, arremessar, clicar ---------- */

    const updatePointer = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      state.pointer.x = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      state.pointer.y = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
    };

    on('pointerdown', event => {
      state.suppressClick = false;
      if (event.button !== 0 || (event.target as Element).closest('.carrossel__caption')) return;
      state.press = {
        id: event.pointerId, x: event.clientX, y: event.clientY,
        angle: state.angle, moved: false, origin: 0,
        samples: [{ time: performance.now(), angle: state.angle }]
      };
    });

    on('pointermove', event => {
      if (event.pointerType === 'mouse') {
        state.pointer.inside = true;
        updatePointer(event);
      }
      const press = state.press;
      if (!press || press.id !== event.pointerId) {
        wake();
        return;
      }
      const delta = event.clientX - press.x;
      const cross = event.clientY - press.y;
      if (!press.moved) {
        if (Math.abs(delta) < DRAG_THRESHOLD) return;
        // No celular, gesto mais vertical que horizontal é rolagem da página.
        if (Math.abs(cross) > Math.abs(delta) * 1.2 && event.pointerType !== 'mouse') {
          state.press = null;
          return;
        }
        press.moved = true;
        press.origin = delta;
        state.drag = true;
        state.target = null;
        state.velocity = 0;
        root.classList.add('is-dragging');
        try { root.setPointerCapture(event.pointerId); } catch { /* ok */ }
      }
      const perPixel = 180 / (Math.PI * radius * state.fit);
      state.angle = press.angle + (delta - press.origin) * perPixel;
      const now = performance.now();
      press.samples.push({ time: now, angle: state.angle });
      while (press.samples.length > 2 && now - press.samples[0].time > 110) press.samples.shift();
      wake();
    });

    const release = (event: PointerEvent) => {
      const press = state.press;
      if (!press || press.id !== event.pointerId) return;
      state.press = null;
      if (!press.moved) return;
      state.drag = false;
      root.classList.remove('is-dragging');
      state.suppressClick = true;
      const first = press.samples[0];
      const last = press.samples[press.samples.length - 1];
      const span = (last.time - first.time) / 1000;
      const velocity = span > 0.008 ? clamp((last.angle - first.angle) / span, -1400, 1400) : 0;
      state.velocity = velocity;
      if (Math.abs(velocity) > 60) state.dir = Math.sign(velocity);
      const coasting = autoplay && !(o.pauseOnHover && state.hover && event.pointerType === 'mouse');
      if (!coasting) {
        const tau = 0.18 + o.momentum * 1.5;
        state.target = Math.round((state.angle + velocity * tau * 0.55) / step) * step;
      }
      wake();
    };

    on('pointerup', release);
    on('pointercancel', release);

    on('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      state.hover = true;
      wake();
    });

    on('pointerleave', event => {
      if (event.pointerType === 'mouse') {
        state.hover = false;
        state.pointer.inside = false;
      }
      wake();
    });

    // Clique numa garrafa: ela vem para a frente e abre os detalhes.
    on('click', event => {
      if (state.suppressClick) {
        state.suppressClick = false;
        if ((event.target as Element).closest('a')) event.preventDefault();
        return;
      }
      // Nome na legenda: abre os detalhes aqui (Ctrl/Cmd+clique segue o link em outra aba).
      if ((event.target as Element).closest('.carrossel__title')) {
        if (!o.onSelect || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        select(state.active);
        return;
      }
      const card = (event.target as Element).closest('[data-index]');
      if (!card) return;
      const index = Number((card as HTMLElement).dataset.index);
      focusIndex(index);
      select(index);
    });

    on('keydown', event => {
      if (event.target !== root) return; // o link da legenda cuida do próprio Enter
      if (event.key === 'ArrowRight') stepBy(1);
      else if (event.key === 'ArrowLeft') stepBy(-1);
      else if (event.key === 'Home') focusIndex(0);
      else if (event.key === 'End') focusIndex(count - 1);
      else if (event.key === 'Enter' || event.key === ' ') select(state.active);
      else return;
      event.preventDefault();
    });

    // Trackpad: rolagem horizontal gira o anel; a vertical continua rolando a página.
    on('wheel', event => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : 0;
      if (!delta) return;
      event.preventDefault();
      const perPixel = 180 / (Math.PI * radius * state.fit);
      state.target = null;
      state.angle -= delta * perPixel;
      state.velocity = -delta * perPixel * 30;
      state.holdUntil = performance.now() + 1600;
      clearTimeout(state.wheelTimer);
      state.wheelTimer = setTimeout(() => {
        state.target = nearest(state.angle + state.velocity * 0.12);
        wake();
      }, 140);
      wake();
    }, { passive: false });


    /* ---------- SÓ ANIMA QUANDO APARECE NA TELA ---------- */

    const tamanho = new ResizeObserver(() => { measure(); wake(); });
    tamanho.observe(root);

    const vista = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        // A entrada só começa quando o carrossel aparece na tela.
        if (!state.ready) {
          state.ready = true;
          root.classList.add('is-ready');
        }
        wake();
      } else sleep();
    }, { threshold: 0.15 });
    vista.observe(root);

    const aba = () => (document.hidden ? sleep() : wake());
    document.addEventListener('visibilitychange', aba);

    function destroy() {
      sleep();
      clearTimeout(state.wheelTimer);
      tamanho.disconnect();
      vista.disconnect();
      document.removeEventListener('visibilitychange', aba);
      limpezas.forEach(fn => fn());
      root.replaceChildren();
      root.classList.remove('carrossel', 'is-ready', 'is-dragging');
    }

    measure();
    render(performance.now());

    return { focusIndex, stepBy, pause, destroy };

  }

export type ItemCarrossel = { src: string; alt?: string; title?: string; subtitle?: string; href?: string };
export const criarCarrossel = ViniCarrossel as (
  root: HTMLElement,
  items: ItemCarrossel[],
  options?: Partial<typeof DEFAULTS> & { onSelect?: ((item: ItemCarrossel, index: number, bottle: Element | null) => void) | null }
) => { focusIndex: (i: number) => void; stepBy: (d: number) => void; pause: (f: boolean) => void; destroy: () => void };
