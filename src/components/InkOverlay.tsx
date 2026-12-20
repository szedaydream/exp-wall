import { useEffect, useRef } from "react";
import { gsap } from "gsap";

const DPR_CAP = 2;
const SPRITE_SIZE = 128;
const MAX_BURSTS = 4;
const MAX_TRAILS = 4;
const BURST_EXPAND_SECONDS = 0.5;
const BURST_FADE_SECONDS = 2;
const BURST_TOTAL_SECONDS = BURST_EXPAND_SECONDS + BURST_FADE_SECONDS;
const DRAG_THRESHOLD_PX = 6;
const TRAIL_MIN_STEP_PX = 7;
const TRAIL_MIN_LIFE_MS = 1700;
const TRAIL_MAX_LIFE_MS = 2300;
const TRAIL_MAX_PARTICLES = 190;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const TAU = Math.PI * 2;

const NEON_HUES = [
  184, 198, 214, 228, 244, 262, 278, 292, 310, 326, 344, 6, 24, 42, 56, 138, 158,
];

type InkParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  born: number;
  life: number;
  radius0: number;
  radius1: number;
  alpha: number;
  spriteIndex: number;
  drag: number;
  flowScale: number;
};

type Timeline = ReturnType<typeof gsap.timeline>;

type Burst = {
  particles: InkParticle[];
  sprites: HTMLCanvasElement[];
  seed: number;
  fade: number;
  timeline: Timeline | null;
  x: number;
  y: number;
  swirl: number;
};

type Trail = {
  particles: InkParticle[];
  sprites: HTMLCanvasElement[];
  seed: number;
};

type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  lastT: number;
  moved: boolean;
  trail: Trail | null;
  emitX: number;
  emitY: number;
  emitT: number;
  velX: number;
  velY: number;
};

function randomNeonHue(): number {
  const base = NEON_HUES[Math.floor(Math.random() * NEON_HUES.length)];
  return (base + (Math.random() - 0.5) * 16 + 360) % 360;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function createGlowSprite(hue: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = SPRITE_SIZE;
  canvas.height = SPRITE_SIZE;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const half = SPRITE_SIZE / 2;
  const gradient = context.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, `hsla(${hue}, 100%, 78%, 0.74)`);
  gradient.addColorStop(0.18, `hsla(${hue}, 100%, 67%, 0.52)`);
  gradient.addColorStop(0.46, `hsla(${hue}, 100%, 60%, 0.27)`);
  gradient.addColorStop(0.78, `hsla(${hue}, 100%, 54%, 0.07)`);
  gradient.addColorStop(1, `hsla(${hue}, 100%, 50%, 0)`);

  context.fillStyle = gradient;
  context.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  return canvas;
}

/**
 * 轻量二维流场：同一团墨水内的粒子共享同一流场，所以会一起
 * 被卷曲、拉伸、缓慢漂走，而不是各自随机乱飞。
 */
function flowVector(
  x: number,
  y: number,
  time: number,
  seed: number,
): [number, number] {
  const nx = x * 0.011 + seed * 0.7;
  const ny = y * 0.011 - seed * 1.1;
  const fx =
    Math.sin(ny * 1.55 + time * 0.75) +
    0.55 * Math.sin((nx + ny) * 1.3 - time * 0.55 + 1.7);
  const fy =
    Math.cos(nx * 1.4 - time * 0.68) +
    0.55 * Math.cos((nx - ny) * 1.2 + time * 0.82 + 0.6);
  return [fx, fy];
}

type InkEngine = {
  cleanup: () => void;
};

function createInkEngine(canvas: HTMLCanvasElement): InkEngine {
  const context = canvas.getContext("2d");
  if (!context) {
    return { cleanup: () => {} };
  }

  let dpr = 1;
  let width = 0;
  let height = 0;
  let tickerActive = false;
  let bursts: Burst[] = [];
  let trails: Trail[] = [];
  let dragState: DragState | null = null;
  let lastFrameTime = 0;

  const clearCanvas = () => {
    context.save();
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.globalAlpha = 1;
    context.globalCompositeOperation = "source-over";
    context.clearRect(0, 0, width, height);
    context.restore();
  };

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    clearCanvas();
  };

  const removeBurst = (burst: Burst) => {
    const index = bursts.indexOf(burst);
    if (index >= 0) bursts.splice(index, 1);
    if (bursts.length === 0 && trails.length === 0 && tickerActive) {
      stopTicker();
    }
  };

  const createBurstParticles = (
    x: number,
    y: number,
    now: number,
  ): InkParticle[] => {
    const particles: InkParticle[] = [];
    const burstLife = BURST_TOTAL_SECONDS * 1000;
    const pickSprite = () => {
      return Math.random() < 0.68 ? 0 : 1;
    };

    // 中央浓墨：大而慢的墨团，负责把整团颜色连起来。
    for (let i = 0; i < 10; i += 1) {
      const angle = Math.random() * TAU;
      const offset = Math.random() * 16;
      const radius = 40 + Math.random() * 28;
      particles.push({
        x: x + Math.cos(angle) * offset,
        y: y + Math.sin(angle) * offset,
        vx: (Math.random() - 0.5) * 90,
        vy: (Math.random() - 0.5) * 90,
        born: now,
        life: burstLife,
        radius0: radius,
        radius1: radius * (1.3 + Math.random() * 0.4),
        alpha: 0.06 + Math.random() * 0.04,
        spriteIndex: pickSprite(),
        drag: 4.2 + Math.random() * 1.4,
        flowScale: 0.55 + Math.random() * 0.45,
      });
    }

    // 主墨团：按黄金角排布并加随机扰动，避免对称“花朵”感。
    // 每粒拥有独立初速度；约 0.5 秒后初始速度被阻尼吃掉，然后随流场缓慢游走。
    for (let i = 0; i < 78; i += 1) {
      const angle = i * GOLDEN_ANGLE + (Math.random() - 0.5) * 0.9;
      const reach = 30 + Math.pow(Math.random(), 0.55) * 136;
      const drag = 4.8 + Math.random() * 2;
      const radialSpeed =
        (reach * drag) / (1 - Math.exp(-drag * BURST_EXPAND_SECONDS));
      const tangential =
        (Math.random() - 0.5) * radialSpeed * 0.5 +
        (Math.random() - 0.5) * 90;
      const radius = 12 + Math.random() * 16;
      const startOffset = Math.random() * 6;

      particles.push({
        x: x + Math.cos(angle) * startOffset,
        y: y + Math.sin(angle) * startOffset,
        vx:
          Math.cos(angle) * radialSpeed -
          Math.sin(angle) * tangential,
        vy:
          Math.sin(angle) * radialSpeed +
          Math.cos(angle) * tangential,
        born: now,
        life: burstLife,
        radius0: radius,
        radius1: radius * (1.35 + Math.random() * 0.55),
        alpha: 0.095 + Math.random() * 0.075,
        spriteIndex: pickSprite(),
        drag,
        flowScale: 0.7 + Math.random() * 0.55,
      });
    }

    // 细长的墨丝，负责在云团边缘拖出更有机的触须。
    for (let i = 0; i < 18; i += 1) {
      const angle = Math.random() * TAU;
      const reach = 95 + Math.random() * 60;
      const drag = 5.2 + Math.random() * 1.5;
      const radialSpeed =
        (reach * drag) / (1 - Math.exp(-drag * BURST_EXPAND_SECONDS));
      const tangential = (Math.random() - 0.5) * radialSpeed * 0.35;
      const radius = 7 + Math.random() * 9;

      particles.push({
        x,
        y,
        vx:
          Math.cos(angle) * radialSpeed -
          Math.sin(angle) * tangential,
        vy:
          Math.sin(angle) * radialSpeed +
          Math.cos(angle) * tangential,
        born: now,
        life: burstLife,
        radius0: radius,
        radius1: radius * (1.5 + Math.random() * 0.7),
        alpha: 0.105 + Math.random() * 0.075,
        spriteIndex: pickSprite(),
        drag,
        flowScale: 0.8 + Math.random() * 0.5,
      });
    }

    return particles;
  };

  const spawnBurst = (x: number, y: number) => {
    const now = performance.now();
    const hueA = randomNeonHue();
    const hueB = (hueA + 24 + Math.random() * 52) % 360;

    const burst: Burst = {
      particles: createBurstParticles(x, y, now),
      sprites: [createGlowSprite(hueA), createGlowSprite(hueB)],
      seed: Math.random() * TAU,
      fade: 1,
      timeline: null,
      x,
      y,
      swirl: Math.random() < 0.5 ? -1 : 1,
    };

    const timeline = gsap.timeline({
      onComplete: () => {
        burst.timeline = null;
        removeBurst(burst);
      },
    });

    // 前 0.5 秒由粒子初速度向外扩散；之后用 2 秒缓慢淡出。
    timeline.to(
      burst,
      {
        fade: 0,
        duration: BURST_FADE_SECONDS,
        ease: "power2.inOut",
      },
      BURST_EXPAND_SECONDS,
    );
    burst.timeline = timeline;

    bursts.push(burst);
    while (bursts.length > MAX_BURSTS) {
      const oldest = bursts.shift();
      oldest?.timeline?.kill();
    }

    ensureTicker();
  };

  const startTrail = (): Trail => {
    const hueA = randomNeonHue();
    const hueB = (hueA + 25 + Math.random() * 60) % 360;
    const trail: Trail = {
      particles: [],
      sprites: [createGlowSprite(hueA), createGlowSprite(hueB)],
      seed: Math.random() * TAU,
    };
    trails.push(trail);
    while (trails.length > MAX_TRAILS) {
      trails.shift();
    }
    return trail;
  };

  const emitTrailParticle = (
    trail: Trail,
    x: number,
    y: number,
    born: number,
    pointerVX: number,
    pointerVY: number,
  ) => {
    const angle = Math.random() * TAU;
    const sideSpeed = 5 + Math.random() * 18;
    const inherit = 0.05 + Math.random() * 0.12;
    const radius = 12 + Math.random() * 10;
    const life =
      TRAIL_MIN_LIFE_MS +
      Math.random() * (TRAIL_MAX_LIFE_MS - TRAIL_MIN_LIFE_MS);

    trail.particles.push({
      x: x + Math.cos(angle) * Math.random() * 2.5,
      y: y + Math.sin(angle) * Math.random() * 2.5,
      vx: pointerVX * inherit + Math.cos(angle) * sideSpeed,
      vy: pointerVY * inherit + Math.sin(angle) * sideSpeed,
      born,
      life,
      radius0: radius,
      radius1: radius * (1.4 + Math.random() * 0.6),
      alpha: 0.055 + Math.random() * 0.065,
      spriteIndex: Math.random() < 0.74 ? 0 : 1,
      drag: 2.0 + Math.random() * 1.1,
      flowScale: 0.8 + Math.random() * 0.35,
    });
  };

  const emitTrailSegment = (
    trail: Trail,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    startTime: number,
    endTime: number,
    pointerVX: number,
    pointerVY: number,
  ) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const distance = Math.hypot(dx, dy);
    if (distance <= 0) return;

    const steps = Math.max(1, Math.ceil(distance / TRAIL_MIN_STEP_PX));

    for (let k = 1; k <= steps; k += 1) {
      const progress = k / steps;
      const x = x0 + dx * progress;
      const y = y0 + dy * progress;
      const born = startTime + (endTime - startTime) * progress;

      emitTrailParticle(trail, x, y, born, pointerVX, pointerVY);
      emitTrailParticle(
        trail,
        x + (Math.random() - 0.5) * 4,
        y + (Math.random() - 0.5) * 4,
        born,
        pointerVX,
        pointerVY,
      );
    }

    if (trail.particles.length > TRAIL_MAX_PARTICLES) {
      trail.particles.splice(
        0,
        trail.particles.length - TRAIL_MAX_PARTICLES,
      );
    }
  };

  const advanceParticles = (
    particles: InkParticle[],
    seed: number,
    now: number,
    dt: number,
    flowStrength: number,
    vortex?: { x: number; y: number; swirl: number },
  ) => {
    const time = now / 1000;

    for (const particle of particles) {
      const [baseFlowX, baseFlowY] = flowVector(
        particle.x,
        particle.y,
        time,
        seed,
      );
      let flowX = baseFlowX * flowStrength;
      let flowY = baseFlowY * flowStrength;

      if (vortex) {
        const dx = particle.x - vortex.x;
        const dy = particle.y - vortex.y;
        const distance = Math.hypot(dx, dy) || 1;
        // 缓慢的涡旋让墨团在淡出前继续转开，而不是定格。
        const tangential = (vortex.swirl * 52) / (1 + distance / 130);
        flowX += (-dy / distance) * tangential;
        flowY += (dx / distance) * tangential;
      }

      const damping = Math.exp(-particle.drag * dt);
      particle.vx *= damping;
      particle.vy *= damping;

      // 墨团自身的残余速度 + 水的缓慢流动。前者让它散开，后者让它持续游动。
      particle.x +=
        (particle.vx + flowX * particle.flowScale) * dt;
      particle.y +=
        (particle.vy + flowY * particle.flowScale) * dt;
    }
  };

  const drawParticle = (
    particle: InkParticle,
    sprites: HTMLCanvasElement[],
    now: number,
    alphaScale: number,
  ) => {
    const age = now - particle.born;
    const ageFraction = clamp01(age / particle.life);
    const growth = 1 - Math.exp(-ageFraction * 3.2);
    const radius =
      particle.radius0 +
      (particle.radius1 - particle.radius0) * growth;
    const alpha = clamp01(particle.alpha * alphaScale);
    if (alpha <= 0.002 || radius <= 0.1) return;

    const sprite = sprites[particle.spriteIndex];
    if (!sprite) return;

    context.globalAlpha = alpha;
    context.drawImage(
      sprite,
      particle.x - radius,
      particle.y - radius,
      radius * 2,
      radius * 2,
    );
  };

  const drawBurst = (burst: Burst, now: number) => {
    const fade = clamp01(burst.fade);
    if (fade <= 0) return;
    for (const particle of burst.particles) {
      drawParticle(particle, burst.sprites, now, fade);
    }
  };

  const pruneTrails = (now: number) => {
    for (let i = trails.length - 1; i >= 0; i -= 1) {
      const trail = trails[i];
      trail.particles = trail.particles.filter(
        (particle) => now - particle.born <= particle.life,
      );
      if (trail.particles.length === 0) {
        trails.splice(i, 1);
      }
    }
  };

  const drawTrails = (now: number) => {
    for (const trail of trails) {
      for (const particle of trail.particles) {
        const age = now - particle.born;
        const ageFraction = clamp01(age / particle.life);
        const life = Math.pow(1 - ageFraction, 1.35);
        drawParticle(particle, trail.sprites, now, life);
      }
    }
  };

  const render = () => {
    const now = performance.now();
    const dt =
      lastFrameTime === 0
        ? 1 / 60
        : Math.min(0.033, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    pruneTrails(now);

    if (bursts.length === 0 && trails.length === 0) {
      clearCanvas();
      stopTicker();
      return;
    }

    for (const burst of bursts) {
      advanceParticles(burst.particles, burst.seed, now, dt, 26, {
        x: burst.x,
        y: burst.y,
        swirl: burst.swirl,
      });
    }
    for (const trail of trails) {
      advanceParticles(trail.particles, trail.seed, now, dt, 20);
    }

    const trailAlive = trails.length > 0;
    context.save();
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, width, height);
    context.globalCompositeOperation = "lighter";

    for (const burst of bursts) drawBurst(burst, now);
    if (trailAlive) drawTrails(now);

    context.restore();

    if (bursts.length === 0 && trails.length === 0) {
      stopTicker();
    }
  };

  function stopTicker() {
    if (!tickerActive) return;
    tickerActive = false;
    lastFrameTime = 0;
    gsap.ticker.remove(render);
    clearCanvas();
  }

  function ensureTicker() {
    if (tickerActive) return;
    tickerActive = true;
    lastFrameTime = 0;
    gsap.ticker.add(render);
  }

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    if (
      event.target instanceof Element &&
      event.target.closest("[data-no-ink], dialog[open]")
    ) {
      return;
    }

    const state = dragState;
    if (!state) return;
    if (event.pointerId !== state.pointerId) return;
    if ((event.buttons & 1) !== 1) return;

    const now = performance.now();
    const deltaSeconds = Math.max((now - state.lastT) / 1000, 0.001);
    let vx = (event.clientX - state.lastX) / deltaSeconds;
    let vy = (event.clientY - state.lastY) / deltaSeconds;
    const speed = Math.hypot(vx, vy);
    const maxSpeed = 1800;
    if (speed > maxSpeed) {
      vx = (vx / speed) * maxSpeed;
      vy = (vy / speed) * maxSpeed;
    }
    state.velX = state.velX * 0.55 + vx * 0.45;
    state.velY = state.velY * 0.55 + vy * 0.45;
    state.lastX = event.clientX;
    state.lastY = event.clientY;
    state.lastT = now;

    const dxStart = event.clientX - state.startX;
    const dyStart = event.clientY - state.startY;

    if (!state.moved) {
      if (Math.hypot(dxStart, dyStart) < DRAG_THRESHOLD_PX) return;
      state.moved = true;
      state.trail = startTrail();
      state.emitX = state.startX;
      state.emitY = state.startY;
      state.emitT = now;
    }

    if (!state.trail) return;

    const dx = event.clientX - state.emitX;
    const dy = event.clientY - state.emitY;
    if (Math.hypot(dx, dy) < TRAIL_MIN_STEP_PX) return;

    emitTrailSegment(
      state.trail,
      state.emitX,
      state.emitY,
      event.clientX,
      event.clientY,
      state.emitT,
      now,
      state.velX,
      state.velY,
    );
    state.emitX = event.clientX;
    state.emitY = event.clientY;
    state.emitT = now;

    ensureTicker();
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    if (event.pointerType === "touch") return;
    if (
      event.target instanceof Element &&
      event.target.closest("[data-no-ink], dialog[open]")
    ) {
      return;
    }
    if (dragState) finishDrag();

    const now = performance.now();
    dragState = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      lastT: now,
      moved: false,
      trail: null,
      emitX: event.clientX,
      emitY: event.clientY,
      emitT: now,
      velX: 0,
      velY: 0,
    };
    document.documentElement.classList.add("is-ink-dragging");
  };

  function finishDrag(shouldBurst = false) {
    const state = dragState;
    if (!state) return;
    dragState = null;
    document.documentElement.classList.remove("is-ink-dragging");

    if (state.trail) {
      if (state.trail.particles.length === 0) {
        const index = trails.indexOf(state.trail);
        if (index >= 0) trails.splice(index, 1);
      }
    } else if (shouldBurst) {
      spawnBurst(state.startX, state.startY);
    }
  }

  const onPointerUp = (event: PointerEvent) => {
    const state = dragState;
    if (!state || event.pointerId !== state.pointerId) return;
    finishDrag(!state.moved);
  };

  const onPointerCancel = (event: PointerEvent) => {
    const state = dragState;
    if (!state || event.pointerId !== state.pointerId) return;
    finishDrag(false);
  };

  const releaseDrag = () => {
    if (dragState) finishDrag(false);
  };

  const onPointerOut = (event: PointerEvent) => {
    if (!event.relatedTarget && dragState) {
      finishDrag(false);
    }
  };

  resize();

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });
  window.addEventListener("pointercancel", onPointerCancel, { passive: true });
  window.addEventListener("pointerout", onPointerOut);
  window.addEventListener("blur", releaseDrag);

  return {
    cleanup: () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("blur", releaseDrag);

      for (const burst of bursts) {
        burst.timeline?.kill();
      }
      bursts = [];
      trails = [];
      dragState = null;
      document.documentElement.classList.remove("is-ink-dragging");
      stopTicker();
      clearCanvas();
    },
  };
}

/**
 * 全屏透明墨水层：
 * - 点击：粒子团在 0.5s 内扩散到约 200px 尺度，随后用 2s 淡出；
 * - 粒子受阻尼、共享流场与缓慢涡旋驱动，散开后仍会继续游动、卷曲，不是静态放射图形；
 * - 按住拖动：沿指针路径发射连续墨粒，轨迹会随流场扭动并慢慢消散；
 * - canvas 始终透明、pointer-events: none，不会拦截点击或滚轮。
 */
export function InkOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const engine = createInkEngine(canvas);
    return () => engine.cleanup();
  }, []);

  return <canvas ref={canvasRef} className="cloth-ink" aria-hidden="true" />;
}
