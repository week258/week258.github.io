/*
 * Pixel sharks for 数据质检专员.
 * Created By 周隆鑫
 *
 * The silhouette is derived from the MIT-licensed ascii-sharks project, but
 * it is rendered as coloured square pixels only. No glyph, digit or symbol is
 * painted on the canvas.
 */

(() => {
  "use strict";

  const CREATOR = "Created By 周隆鑫";
  window.__QA_STUDIO_CREATOR__ = CREATOR;

  const canvas = document.querySelector("#sharkCanvas");
  if (!(canvas instanceof HTMLCanvasElement)) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const SPRITE = [
    "                            ;'",
    "                             %%'",
    "                              .t;.               .oooo",
    "                               S;:S%              %8S8.",
    "                                ;:tt%t '..        XX%%S",
    "t'                            ''XSSS8SSX%XX8#.    %XSX%",
    " :;'               ;.''X8%8XX%%S%%S%SStt%tSX8S#X8't%ttt.",
    "  ::%'       ''8XXXSSt%Stttttt%8@%%@%8@8%Sttt%%%%SSSSS%tt.",
    "  'SXXtt%t%%%S%:;StS%ttSS%tSXSt88@@%8%@8%tStS%%X%SS%%S%;;t",
    " .@##88#@...'@@@@#@8@88X88#XXXSX8SX88SX8%SS%S%%S88St%t%%%.",
    "  %;%t             :.    '.'##@###@X#888XX##8@@@#.X%XS%.",
    " .%t                            ;%%%#@@##@@@.     SXS%%",
    " t.                            .%;%%%.            %%XXS",
    "                              '%t:t              .SXSS'",
    "                             '::.                ooooo",
    "                            .S'",
    "                            ."
  ];

  const COLS = Math.max(...SPRITE.map((line) => line.length));
  const ROWS = SPRITE.length;
  const PIXEL_AREA_FACTOR = 5;
  const PIXEL_LINEAR_FACTOR = Math.sqrt(PIXEL_AREA_FACTOR);
  const DETAIL = 2;
  const cells = [];
  for (let row = 0; row < ROWS; row += 1) {
    const padded = SPRITE[row].padEnd(COLS, " ");
    for (let col = 0; col < COLS; col += 1) {
      if (padded[col] !== " ") {
        cells.push({ row, col });
      }
    }
  }
  const filledKeys = new Set(cells.map((cell) => `${cell.row},${cell.col}`));

  const PALETTES = {
    gold: {
      base: [116, 89, 48],
      mid: [140, 110, 65],
      light: [173, 147, 99],
      pale: [205, 193, 170],
      dark: [67, 57, 43],
      deep: [43, 39, 33]
    },
    silver: {
      base: [126, 126, 119],
      mid: [154, 153, 145],
      light: [188, 186, 176],
      pale: [216, 214, 205],
      dark: [80, 81, 78],
      deep: [52, 53, 51]
    },
    graphite: {
      base: [92, 91, 86],
      mid: [121, 119, 112],
      light: [153, 151, 143],
      pale: [190, 188, 180],
      dark: [55, 56, 54],
      deep: [35, 36, 35]
    }
  };

  const state = {
    width: 0,
    height: 0,
    dpr: 1,
    time: 0,
    pointerX: 0,
    pointerY: 0,
    visible: true,
    raf: 0,
    lastFrame: 0,
    accumulator: 0,
    ripples: [],
    reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches
  };

  const sharks = [
    {
      scale: 3.25,
      alpha: 0.52,
      palette: "gold",
      speed: 54,
      parallax: 1
    },
    {
      scale: 2.4,
      alpha: 0.36,
      palette: "silver",
      speed: 42,
      parallax: -0.7
    },
    {
      scale: 1.75,
      alpha: 0.27,
      palette: "graphite",
      speed: 31,
      parallax: 0.45
    }
  ];

  function hash(a, b, c = 0) {
    let value = Math.imul(a + 17, 374761393);
    value = Math.imul(value ^ (b + 31), 668265263);
    value ^= Math.imul(c + 7, 2246822519);
    value ^= value >>> 13;
    return ((value >>> 0) % 1000) / 1000;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = rect.width;
    state.height = rect.height;
    canvas.width = Math.round(rect.width * state.dpr);
    canvas.height = Math.round(rect.height * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    sharks.forEach((shark) => {
      shark.route = null;
    });
    draw(state.time);
  }

  function isFilled(row, col) {
    return filledKeys.has(`${row},${col}`);
  }

  function chooseColor(palette, row, col, time, edge, microX, microY) {
    const p = PALETTES[palette];
    const noise = hash(
      row * DETAIL + microY,
      col * DETAIL + microX,
      Math.floor(time * 1.1)
    );
    const vertical = row / (ROWS - 1);
    if (edge) {
      if (noise < 0.1) return p.dark;
      if (noise < 0.34) return p.light;
      return p.pale;
    }
    if (noise < 0.035) return p.pale;
    if (noise < 0.12) return p.light;
    if (vertical < 0.25) {
      return noise < 0.62 ? p.light : p.mid;
    }
    if (vertical > 0.7) {
      return noise < 0.42 ? p.deep : p.dark;
    }
    if (noise < 0.18) return p.mid;
    if (noise > 0.8) return p.dark;
    if (noise > 0.98) return p.deep;
    return noise < 0.5 ? p.base : p.mid;
  }

  const paintLayers = new Map();

  function getPaintLayers(palette) {
    if (paintLayers.has(palette)) return paintLayers.get(palette);
    const colors = new Map();
    for (const cell of cells) {
      const sourceCol = cell.col;
      const edge =
        !isFilled(cell.row - 1, sourceCol) ||
        !isFilled(cell.row + 1, sourceCol) ||
        !isFilled(cell.row, sourceCol - 1) ||
        !isFilled(cell.row, sourceCol + 1);
      const tailDistance =
        1 - cell.col / Math.max(1, COLS - 1);
      for (let microY = 0; microY < DETAIL; microY += 1) {
        for (let microX = 0; microX < DETAIL; microX += 1) {
          const texture = hash(
            cell.row * DETAIL + microY,
            cell.col * DETAIL + microX,
            5
          );
          if (!edge && texture < 0.025) continue;
          if (edge && texture < 0.08) continue;
          const [r, g, b] = chooseColor(
            palette,
            cell.row,
            cell.col,
            0,
            edge,
            microX,
            microY
          );
          const color = `rgb(${r} ${g} ${b})`;
          if (!colors.has(color)) colors.set(color, []);
          colors.get(color).push({
            col: cell.col,
            row: cell.row,
            microX,
            microY,
            tailDistance
          });
        }
      }
    }
    const layers = Array.from(colors, ([color, blocks]) => ({ color, blocks }));
    paintLayers.set(palette, layers);
    return layers;
  }

  const EDGE_TOP = 0;
  const EDGE_RIGHT = 1;
  const EDGE_BOTTOM = 2;
  const EDGE_LEFT = 3;

  function edgePoint(edge, margin) {
    const acrossX = -margin + Math.random() * (state.width + margin * 2);
    const acrossY = -margin + Math.random() * (state.height + margin * 2);
    if (edge === EDGE_TOP) return { x: acrossX, y: -margin };
    if (edge === EDGE_RIGHT) return { x: state.width + margin, y: acrossY };
    if (edge === EDGE_BOTTOM) return { x: acrossX, y: state.height + margin };
    return { x: -margin, y: acrossY };
  }

  function makeRoute(shark, startMargin, endMargin, initialProgress) {
    const minimumTravel = Math.max(220, Math.min(state.width, state.height) * 0.62);
    let entry;
    let exit;
    let distance = 0;

    for (let attempt = 0; attempt < 28; attempt += 1) {
      const entryEdge = Math.floor(Math.random() * 4);
      let exitEdge = Math.floor(Math.random() * 4);
      if (exitEdge === entryEdge) exitEdge = (exitEdge + 1 + Math.floor(Math.random() * 3)) % 4;
      entry = edgePoint(entryEdge, startMargin);
      exit = edgePoint(exitEdge, endMargin);
      distance = Math.hypot(exit.x - entry.x, exit.y - entry.y);
      if (distance >= minimumTravel) break;
    }

    if (distance < minimumTravel) {
      entry = { x: -startMargin, y: Math.random() * state.height };
      exit = {
        x: state.width + endMargin,
        y: Math.random() * state.height
      };
      distance = Math.hypot(exit.x - entry.x, exit.y - entry.y);
    }

    const duration = Math.max(7, distance / shark.speed);
    return {
      entry,
      exit,
      distance,
      duration,
      start: state.time - initialProgress * duration,
      bend: (Math.random() * 2 - 1) * Math.min(135, distance * 0.17),
      drift: 9 + Math.random() * 23,
      waves: 0.55 + Math.random() * 0.75,
      phase: Math.random() * Math.PI * 2
    };
  }

  function pointOnRoute(route, progress) {
    const t = Math.max(0, Math.min(1, progress));
    const dx = route.exit.x - route.entry.x;
    const dy = route.exit.y - route.entry.y;
    const normalX = -dy / route.distance;
    const normalY = dx / route.distance;
    const envelope = Math.sin(Math.PI * t);
    const lateral =
      Math.sin(Math.PI * t) * route.bend +
      Math.sin(t * Math.PI * 2 * route.waves + route.phase) *
        route.drift *
        envelope;
    return {
      x: route.entry.x + dx * t + normalX * lateral,
      y: route.entry.y + dy * t + normalY * lateral
    };
  }

  function drawShark(shark, index) {
    const block = shark.scale * PIXEL_LINEAR_FACTOR;
    const detail = DETAIL;
    const spriteWidth = COLS * detail * block;
    const spriteHeight = ROWS * detail * block;
    if (!shark.route || state.time - shark.route.start > shark.route.duration) {
      const firstRoute = !shark.route;
      const clearance = Math.hypot(spriteWidth, spriteHeight) / 2 + 44;
      shark.route = makeRoute(
        shark,
        clearance,
        clearance,
        0
      );
      if (firstRoute) {
        shark.route.start =
          state.time + index * 0.45 + Math.random() * 0.7;
      }
    }

    const route = shark.route;
    const progress = (state.time - route.start) / route.duration;
    const position = pointOnRoute(route, progress);
    const before = pointOnRoute(route, progress - 0.0012);
    const after = pointOnRoute(route, progress + 0.0012);
    const headingX = after.x - before.x;
    const headingY = after.y - before.y;
    const angle =
      Math.atan2(headingY, headingX) +
      Math.sin(state.time * 0.24 + route.phase) * 0.025;
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    const centerX =
      position.x + state.pointerX * 9 * shark.parallax;
    const centerY =
      position.y + state.pointerY * 7 * shark.parallax;

    ctx.save();
    const fadeIn = Math.min(1, Math.max(0, (state.time - route.start) / 0.8));
    ctx.globalAlpha = shark.alpha * fadeIn * fadeIn * (3 - 2 * fadeIn);
    for (const layer of getPaintLayers(shark.palette)) {
      ctx.fillStyle = layer.color;
      for (const pixel of layer.blocks) {
        const wave =
          Math.sin(
            state.time * 2.35 +
              pixel.col * 0.19 +
              route.phase +
              index * 0.8
          ) *
          Math.pow(pixel.tailDistance, 1.45) *
          block *
          detail *
          1.48;
        const secondaryWave =
          Math.sin(
            state.time * 4.1 + pixel.col * 0.46 + route.phase * 1.7
          ) *
          Math.pow(pixel.tailDistance, 1.15) *
          block *
          detail *
          0.2;
        const localX = (pixel.col * detail + pixel.microX) * block;
        const localY =
          (pixel.row * detail + pixel.microY) * block +
          wave +
          secondaryWave;
        const dx = localX - spriteWidth / 2;
        const dy = localY - spriteHeight / 2;
        const x = centerX + dx * cosine - dy * sine;
        const y = centerY + dx * sine + dy * cosine;
        ctx.fillRect(
          Math.round(x),
          Math.round(y),
          Math.max(1, block * 0.84),
          Math.max(1, block * 0.84)
        );
      }
    }
    ctx.restore();
  }

  function drawBubbles() {
    ctx.save();
    for (let i = 0; i < 84; i += 1) {
      const size = i % 7 === 0 ? 3 : i % 3 === 0 ? 2 : 1;
      const speed = 1.8 + (i % 6) * 0.52;
      const x =
        (hash(i, 3, 7) * state.width + state.time * speed * 0.32) %
        (state.width + 40);
      const y =
        (hash(i, 9, 4) * state.height -
          state.time * (1.1 + (i % 3) * 0.2)) %
        (state.height + 40);
      const wrappedY = y < -20 ? y + state.height + 40 : y;
      ctx.globalAlpha = 0.035 + (i % 5) * 0.014;
      ctx.fillStyle = i % 3 === 0 ? "#8b7a5e" : "#8d8d86";
      ctx.fillRect(Math.round(x), Math.round(wrappedY), size, size);
    }
    ctx.restore();
  }

  function drawOceanWaves(time) {
    ctx.save();
    for (let band = 0; band < 13; band += 1) {
      const baseY = hash(band, 41, 7) * state.height;
      const amplitude = 4 + hash(band, 13, 2) * 15;
      const wavelength = 70 + hash(band, 29, 4) * 120;
      const speed = 3.5 + hash(band, 5, 9) * 7;
      const phase = hash(band, 61, 3) * Math.PI * 2;
      const alpha = 0.018 + (band % 4) * 0.008;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = band % 3 === 0 ? "#806b4b" : "#8d8b84";
      const step = 11 + (band % 4) * 3;
      for (let x = -20; x < state.width + 20; x += step) {
        const y =
          baseY +
          Math.sin((x + time * speed) / wavelength + phase) * amplitude +
          Math.sin((x - time * speed * 0.7) / (wavelength * 0.42) + phase * 1.7) *
            amplitude *
            0.32;
        const block = 2 + (hash(band, x, 5) > 0.78 ? 2 : 0);
        ctx.fillRect(Math.round(x), Math.round(y), block, 1);
      }
    }
    for (let cluster = 0; cluster < 24; cluster += 1) {
      const x =
        (hash(cluster, 21, 9) * state.width + time * (1.5 + cluster % 3)) %
        (state.width + 30);
      const y = hash(cluster, 31, 1) * state.height;
      ctx.globalAlpha = 0.02 + (cluster % 4) * 0.01;
      ctx.fillStyle = cluster % 3 === 0 ? "#856f4c" : "#97958d";
      for (let block = 0; block < 3; block += 1) {
        const offset = hash(cluster, block, 17);
        ctx.fillRect(
          Math.round(x + block * 4 - offset * 6),
          Math.round(y + (hash(block, cluster, 4) - 0.5) * 5),
          2 + (block % 2),
          2
        );
      }
    }
    ctx.restore();
  }

  function drawRipples(time) {
    const lifetime = 1.8;
    state.ripples = state.ripples.filter(
      (ripple) => time - ripple.start <= lifetime
    );
    ctx.save();
    for (const ripple of state.ripples) {
      const age = Math.max(0, time - ripple.start);
      const progress = Math.min(1, age / lifetime);
      const centerX =
        ripple.x +
        Math.sin(progress * Math.PI * 1.4 + ripple.seed * 9) * 8 * progress;
      const centerY =
        ripple.y +
        Math.cos(progress * Math.PI * 1.1 + ripple.seed * 6) * 4 * progress;
      if (progress < 0.32) {
        const splash = 1 - progress / 0.32;
        for (let block = 0; block < 13; block += 1) {
          const angle = hash(block, 1, Math.floor(ripple.seed * 1000)) * Math.PI * 2;
          const distance = 4 + hash(block, 2, 9) * 18;
          ctx.globalAlpha = splash * (0.22 + hash(block, 5, 3) * 0.3);
          ctx.fillStyle = block % 4 === 0 ? "#7d6543" : "#8c8a82";
          ctx.fillRect(
            Math.round(centerX + Math.cos(angle) * distance),
            Math.round(centerY + Math.sin(angle) * distance * 0.55),
            2 + (block % 3),
            2 + (block % 2)
          );
        }
      }
      for (let wave = 0; wave < 4; wave += 1) {
        const delay = wave * 0.09;
        if (age < delay) continue;
        const local = Math.min(1, (age - delay) / (lifetime - delay));
        const fade = Math.pow(1 - local, 1.55);
        const radius =
          (12 + local * (86 + ripple.radiusScale * 38)) *
          (1 + wave * 0.18);
        const ellipse = ripple.ellipse + wave * 0.035;
        const segments = 24 + wave * 7;
        for (let segment = 0; segment < segments; segment += 1) {
          const noise = hash(
            segment,
            wave,
            Math.floor(ripple.seed * 1000) + Math.floor(local * 9)
          );
          if (noise < 0.09) continue;
          const angle =
            (segment / segments) * Math.PI * 2 +
            Math.sin(local * 4 + ripple.seed * 7 + segment) * 0.045;
          const radial = 0.78 + hash(segment, 11, wave) * 0.3;
          const x = centerX + Math.cos(angle) * radius * radial;
          const y = centerY + Math.sin(angle) * radius * ellipse * radial;
          const size = 2 + (noise > 0.76 ? 2 : 0);
          ctx.globalAlpha = fade * (0.15 + noise * 0.3);
          ctx.fillStyle = segment % 5 === 0 ? "#7d6543" : "#8c8a82";
          ctx.fillRect(Math.round(x), Math.round(y), size, size);
        }
      }
    }
    ctx.restore();
  }

  function draw(time) {
    if (!state.width || !state.height) return;
    ctx.clearRect(0, 0, state.width, state.height);
    drawOceanWaves(time);
    drawBubbles();
    drawRipples(time);
    sharks.forEach((shark, index) => drawShark(shark, index));
  }

  function frame(now) {
    if (!state.visible || state.reduced) return;
    if (!state.lastFrame) state.lastFrame = now;
    const elapsed = Math.max(0, Math.min(66, now - state.lastFrame));
    state.lastFrame = now;
    state.accumulator += elapsed;
    if (state.accumulator < 31) {
      state.raf = requestAnimationFrame(frame);
      return;
    }
    const step = Math.min(state.accumulator, 66);
    state.accumulator -= step;
    state.time += step / 1000;
    draw(state.time);
    state.raf = requestAnimationFrame(frame);
  }

  function start() {
    cancelAnimationFrame(state.raf);
    state.lastFrame = 0;
    state.accumulator = 0;
    if (state.reduced) {
      state.time = 5.2;
      draw(state.time);
      return;
    }
    state.raf = requestAnimationFrame(frame);
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  document.addEventListener(
    "visibilitychange",
    () => {
      state.visible = !document.hidden;
      if (state.visible) start();
      else cancelAnimationFrame(state.raf);
    },
    { passive: true }
  );

  window.addEventListener(
    "pointermove",
    (event) => {
      state.pointerX = event.clientX / Math.max(1, window.innerWidth) - 0.5;
      state.pointerY = event.clientY / Math.max(1, window.innerHeight) - 0.5;
    },
    { passive: true }
  );

  const hero = document.querySelector(".hero");
  hero?.addEventListener(
    "pointerdown",
    (event) => {
      if (event.button !== 0) return;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      state.ripples.push({
        x,
        y,
        start: state.reduced ? state.time + 0.12 : state.time,
        seed: Math.random(),
        radiusScale: 0.8 + Math.random() * 0.55,
        ellipse: 0.4 + Math.random() * 0.18
      });
      state.ripples = state.ripples.slice(-8);
      if (state.reduced) draw(state.time);
    },
    { passive: true }
  );

  window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
    "change",
    (event) => {
      state.reduced = event.matches;
      start();
    }
  );

  resize();
  start();
})();
