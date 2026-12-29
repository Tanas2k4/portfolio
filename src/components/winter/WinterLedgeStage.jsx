import { useEffect, useRef, useState, useCallback } from "react";
import Matter from "matter-js";
import { ChristmasTree, StreetLamp, SantaSleigh, WalkingSanta, MusicBox } from "./winterArt";
import { musicBoxPlayer } from "../../utils/musicBox";

const STAGE_HEIGHT = 172;
const CELL_W = 4;
const MAX_GIFTS = 7;

const GIFT_PALETTES = [
  { box: "#d63b47", ribbon: "#ffd166", bow: "#ffde8a", dark: "#9e242f" },
  { box: "#236b4b", ribbon: "#f4f1e6", bow: "#ffffff", dark: "#174732" },
  { box: "#2c5f8a", ribbon: "#dce6f2", bow: "#f0f6fc", dark: "#1d4261" },
  { box: "#d99b26", ribbon: "#c92a37", bow: "#e03a48", dark: "#a37215" },
  { box: "#7c3f6b", ribbon: "#ffd166", bow: "#ffe18f", dark: "#572a4b" },
];

function randomPalette() {
  return GIFT_PALETTES[Math.floor(Math.random() * GIFT_PALETTES.length)];
}

/**
 * Interactive winter ledge seated strictly along the bottom edge of the banner
 * (to the right of the avatar on desktop, never overlapping nav links or headings).
 * Handles:
 *  - Snowdrift heightmap (push horizontally to carve snow & roll snowballs)
 *  - Matter.js physics for snowballs, stacked snowmen, and gift boxes
 *  - 2 Vintage street lamps (warm glow cones in Dark mode) & frosted Christmas tree
 *  - Random looping Santa Claus sleigh:
 *      (1) Fly-by parachute gift drop
 *      (2) Land, hop out, walk to tree, place gift, wave, walk back & take off
 */
const WinterLedgeStage = ({
  isDark = false,
  snowEnabled = true,
  lamp1Ref,
  lamp2Ref,
  summonCount = 0,
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const spawnGiftRef = useRef(null);
  const stageWidthRef = useRef(680);

  const settingsRef = useRef({ isDark, snowEnabled });
  useEffect(() => {
    settingsRef.current = { isDark, snowEnabled };
  }, [isDark, snowEnabled]);

  // Santa animation state for lightweight SVG overlay rendering
  const [santaState, setSantaState] = useState(null);
  const [parachuteGift, setParachuteGift] = useState(null);
  const [sparkles, setSparkles] = useState([]);
  const [isMusicPlaying, setIsMusicPlaying] = useState(() => musicBoxPlayer.isPlaying());
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 640 : false
  );

  // Stop music box cleanly when leaving page
  useEffect(() => {
    return () => {
      musicBoxPlayer.stop();
    };
  }, []);

  const handleToggleMusic = () => {
    const playing = musicBoxPlayer.toggle();
    setIsMusicPlaying(playing);
  };

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Main Matter.js + Snowdrift Canvas Engine
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    let width = Math.max(220, container.clientWidth);
    stageWidthRef.current = width;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const setupCanvas = () => {
      width = Math.max(220, container.clientWidth);
      stageWidthRef.current = width;
      // Cap DPR at 1.5 for crisp visuals with significantly lower GPU fill rate
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(STAGE_HEIGHT * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${STAGE_HEIGHT}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    setupCanvas();

    // Snowdrift 1D heightmap (heights in px from bottom edge)
    let cols = Math.ceil(width / CELL_W) + 1;
    let heightMap = new Float32Array(cols);
    const baseHeightAt = (i, total) => {
      const u = i / Math.max(1, total - 1);
      // Slight cozy mounds near tree (~0.24) and lamps (~0.48, ~0.85)
      const wave =
        Math.sin(u * Math.PI * 3.2) * 2.1 +
        Math.sin(u * Math.PI * 7.5 + 1.1) * 1.0;
      const treeMound = Math.exp(-Math.pow((u - 0.24) / 0.08, 2)) * 5.2;
      const lamp1Mound = Math.exp(-Math.pow((u - 0.48) / 0.05, 2)) * 2.8;
      const lamp2Mound = Math.exp(-Math.pow((u - 0.85) / 0.05, 2)) * 2.8;
      return 10.5 + wave + treeMound + lamp1Mound + lamp2Mound;
    };
    const initHeightMap = () => {
      cols = Math.ceil(width / CELL_W) + 1;
      heightMap = new Float32Array(cols);
      for (let i = 0; i < cols; i++) {
        heightMap[i] = baseHeightAt(i, cols);
      }
    };
    initHeightMap();

    // Matter.js Engine Setup (enableSleeping avoids wasted physics ticks on resting objects!)
    const { Engine, World, Bodies, Body, Composite, Events } = Matter;
    const engine = Engine.create({
      gravity: { x: 0, y: 1.05 },
      enableSleeping: true,
    });
    engineRef.current = engine;

    const groundY = STAGE_HEIGHT - 6;
    const wallOpts = {
      isStatic: true,
      friction: 0.78,
      restitution: 0.22,
      render: { visible: false },
    };
    let ground = Bodies.rectangle(width / 2, groundY + 20, width + 100, 40, wallOpts);
    let leftWall = Bodies.rectangle(-20, STAGE_HEIGHT / 2, 40, STAGE_HEIGHT * 2, wallOpts);
    let rightWall = Bodies.rectangle(width + 20, STAGE_HEIGHT / 2, 40, STAGE_HEIGHT * 2, wallOpts);
    World.add(engine.world, [ground, leftWall, rightWall]);

    // Track custom game entities & shatter particles
    // entity: { id, kind: 'gift' | 'snowball' | 'snowman', body, ... }
    let entities = [];
    let particles = [];
    let nextId = 1;
    let mergeCooldown = 0;

    // Emit snow shatter burst when snowball/snowman breaks from a strong throw/impact
    const shatterEntity = (ent, impactVx = 0, impactVy = 0) => {
      if (!ent || ent.fading) return;
      const { x, y } = ent.body.position;
      const isMan = ent.kind === "snowman";
      const count = isMan ? (ent.tiers === 3 ? 34 : 26) : 18;
      const spread = isMan ? 5.6 : 4.4;

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * spread;
        let color = "#ffffff";
        if (isMan && i < 4) color = ent.scarf;
        else if (isMan && i === 4) color = "#f97316"; // carrot nose flying!
        else if (isMan && ent.tiers === 3 && i === 5) color = "#1c222d"; // hat speck!
        particles.push({
          x: x + (Math.random() - 0.5) * (isMan ? ent.baseR * 1.2 : ent.r),
          y: y + (Math.random() - 0.5) * (isMan ? ent.totalH * 0.55 : ent.r),
          vx: Math.cos(angle) * speed + impactVx * 0.25,
          vy: Math.sin(angle) * speed - 1.8 + impactVy * 0.15,
          r: (isMan ? 2.2 : 1.8) + Math.random() * 3.8,
          alpha: 1,
          life: 40 + Math.random() * 32,
          maxLife: 72,
          color,
          isSnow: color === "#ffffff",
        });
      }

      // Remove shattered body immediately
      World.remove(engine.world, ent.body);
      entities = entities.filter((e) => e !== ent);
      if (dragState?.mode === "body" && dragState.entity === ent) {
        dragState = null;
        canvas.style.cursor = "default";
      }
    };

    // Snow carving / rolling state
    let dragState = null;
    // dragState =
    //  { mode: 'body', entity, offsetX, offsetY, lastX, lastY, vx, vy }
    //  { mode: 'carve', x, y, startX, pushedDist, radius, activeBall }

    const createGiftEntity = (x, y, size = 20, palette = randomPalette(), vy = 0) => {
      // Fade oldest gift if exceeding cap
      const liveGifts = entities.filter((e) => e.kind === "gift" && !e.fading);
      if (liveGifts.length >= MAX_GIFTS) {
        const oldest = liveGifts[0];
        oldest.fading = true;
      }

      const w = size + Math.floor(Math.random() * 6);
      const h = size - 2 + Math.floor(Math.random() * 5);
      const body = Bodies.rectangle(x, y, w, h, {
        restitution: 0.28,
        friction: 0.65,
        frictionAir: 0.012,
        density: 0.0022,
        chamfer: { radius: 2 },
      });
      if (vy !== 0) {
        Body.setVelocity(body, { x: (Math.random() - 0.5) * 1.1, y: vy });
      }
      World.add(engine.world, body);
      const entity = {
        id: nextId++,
        kind: "gift",
        body,
        w,
        h,
        palette,
        alpha: 0,
        fading: false,
      };
      entities.push(entity);
      return entity;
    };

    spawnGiftRef.current = (x, y = 20, palette = randomPalette(), vy = 1.4) => {
      const clampedX = Math.max(24, Math.min(width - 24, x));
      return createGiftEntity(clampedX, y, 18, palette, vy);
    };

    const createSnowballEntity = (x, y, r, vx = 0, vy = 0) => {
      const body = Bodies.circle(x, y, r, {
        restitution: 0.16,
        friction: 0.72,
        frictionAir: 0.015,
        density: 0.0018,
      });
      Body.setVelocity(body, { x: vx, y: vy });
      World.add(engine.world, body);
      const entity = {
        id: nextId++,
        kind: "snowball",
        body,
        r,
        alpha: 1,
        fading: false,
      };
      entities.push(entity);
      return entity;
    };

    const createSnowmanEntity = (x, y, tiers, baseR) => {
      const totalH = tiers === 3 ? baseR * 4.4 : baseR * 3.15;
      const body = Bodies.rectangle(x, y, baseR * 1.75, totalH, {
        restitution: 0.12,
        friction: 0.85,
        frictionAir: 0.025,
        density: 0.0024,
        chamfer: { radius: 8 },
        inertia: Infinity, // Keep adorably upright while sliding & bumping!
      });
      World.add(engine.world, body);
      const scarfColors = ["#d63b47", "#236b4b", "#2c5f8a", "#e67e22"];
      const entity = {
        id: nextId++,
        kind: "snowman",
        body,
        tiers,
        baseR,
        totalH,
        scarf: scarfColors[Math.floor(Math.random() * scarfColors.length)],
        alpha: 1,
        fading: false,
        popScale: 1.28,
      };
      entities.push(entity);
      return entity;
    };

    // Cap snowballs so canvas stays clean
    const enforceSnowCap = () => {
      const balls = entities.filter((e) => e.kind === "snowball" && !e.fading);
      if (balls.length > 8) {
        balls[0].fading = true;
      }
      const men = entities.filter((e) => e.kind === "snowman" && !e.fading);
      if (men.length > 3) {
        men[0].fading = true;
      }
    };

    // Place 3 starter gifts right under the Christmas tree
    const treeX = width * 0.24;
    createGiftEntity(treeX - 18, groundY - 12, 18, GIFT_PALETTES[0]);
    createGiftEntity(treeX + 12, groundY - 12, 19, GIFT_PALETTES[1]);
    createGiftEntity(treeX - 2, groundY - 32, 15, GIFT_PALETTES[3]);

    // Check high-impact shatter OR gentle stacking snowball -> snowman on collisions
    const tryMergePair = (a, b, relaxed = false) => {
      if (mergeCooldown > 0 || !a || !b) return false;

      // Snowball + Snowball => 2-tier Snowman
      if (a.kind === "snowball" && b.kind === "snowball") {
        const dx = Math.abs(a.body.position.x - b.body.position.x);
        const lower = a.body.position.y >= b.body.position.y ? a : b;
        const upper = lower === a ? b : a;
        const dy = lower.body.position.y - upper.body.position.y;
        const maxR = Math.max(lower.r, upper.r);
        const fits = relaxed
          ? dx < maxR * 1.15 && dy > maxR * 0.25 && dy < lower.r + upper.r + 16
          : dx < maxR * 0.95 && dy > maxR * 0.45;
        if (fits) {
          const baseR = Math.min(18, Math.max(12, maxR));
          const mx = relaxed ? lower.body.position.x : (a.body.position.x + b.body.position.x) / 2;
          const my = Math.min(groundY - baseR * 1.6, lower.body.position.y - baseR * 0.5);
          World.remove(engine.world, [a.body, b.body]);
          entities = entities.filter((e) => e !== a && e !== b);
          createSnowmanEntity(mx, my, 2, baseR);
          enforceSnowCap();
          mergeCooldown = 25;
          return true;
        }
      }

      // Snowball on top of 2-tier Snowman => 3-tier Snowman with top hat!
      if (
        (a.kind === "snowman" && a.tiers === 2 && b.kind === "snowball") ||
        (b.kind === "snowman" && b.tiers === 2 && a.kind === "snowball")
      ) {
        const man = a.kind === "snowman" ? a : b;
        const ball = man === a ? b : a;
        const dx = Math.abs(man.body.position.x - ball.body.position.x);
        const fits = relaxed
          ? dx < man.baseR * 1.35 &&
            ball.body.position.y < man.body.position.y - man.baseR * 0.2 &&
            ball.body.position.y > man.body.position.y - man.totalH - ball.r - 18
          : dx < man.baseR * 1.2 && ball.body.position.y < man.body.position.y - man.baseR * 0.6;
        if (fits) {
          const mx = man.body.position.x;
          const baseR = man.baseR;
          const my = Math.min(groundY - baseR * 2.2, man.body.position.y - baseR * 0.5);
          World.remove(engine.world, [man.body, ball.body]);
          entities = entities.filter((e) => e !== man && e !== ball);
          createSnowmanEntity(mx, my, 3, baseR);
          enforceSnowCap();
          mergeCooldown = 30;
          return true;
        }
      }

      return false;
    };

    const handleCollision = (event) => {
      for (const pair of event.pairs) {
        const a = entities.find((e) => e.body === pair.bodyA && !e.fading);
        const b = entities.find((e) => e.body === pair.bodyB && !e.fading);
        const va = pair.bodyA.velocity;
        const vb = pair.bodyB.velocity;
        const relSpeed = Math.hypot(va.x - vb.x, va.y - vb.y);

        // Shatter snowball or snowman on strong throw / hard slam!
        const isHoldingA = dragState?.mode === "body" && dragState.entity === a;
        const isHoldingB = dragState?.mode === "body" && dragState.entity === b;
        if (a && !isHoldingA && (a.kind === "snowball" || a.kind === "snowman")) {
          const threshold = a.kind === "snowman" ? 7.8 : 6.8;
          if (relSpeed > threshold) {
            shatterEntity(a, va.x, va.y);
            continue;
          }
        }
        if (b && !isHoldingB && (b.kind === "snowball" || b.kind === "snowman")) {
          const threshold = b.kind === "snowman" ? 7.8 : 6.8;
          if (relSpeed > threshold) {
            shatterEntity(b, vb.x, vb.y);
            continue;
          }
        }

        if (isHoldingA || isHoldingB) continue;
        if (tryMergePair(a, b, false)) return;
      }
    };
    Events.on(engine, "collisionStart", handleCollision);

    // Hit test helper for pointer dragging
    const getPointerPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    const hitTestEntity = (x, y) => {
      for (let i = entities.length - 1; i >= 0; i--) {
        const ent = entities[i];
        if (ent.fading) continue;
        const bx = ent.body.position.x;
        const by = ent.body.position.y;
        const pad = 12; // Generous grab area so gifts/snowballs never feel slippery
        if (ent.kind === "snowball") {
          const dist = Math.hypot(x - bx, y - by);
          if (dist <= ent.r + pad) return ent;
        } else if (ent.kind === "gift") {
          if (Math.abs(x - bx) <= ent.w / 2 + pad && Math.abs(y - by) <= ent.h / 2 + pad) {
            return ent;
          }
        } else if (ent.kind === "snowman") {
          if (Math.abs(x - bx) <= ent.baseR + pad && Math.abs(y - by) <= ent.totalH / 2 + pad) {
            return ent;
          }
        }
      }
      return null;
    };

    const carveSnowAt = (px, amount = 2.4) => {
      const idx = Math.round(px / CELL_W);
      let taken = 0;
      for (let offset = -3; offset <= 3; offset++) {
        const i = idx + offset;
        if (i < 0 || i >= heightMap.length) continue;
        const falloff = 1 - Math.abs(offset) / 4;
        const minH = 2.5;
        const take = Math.min(heightMap[i] - minH, amount * falloff);
        if (take > 0) {
          heightMap[i] -= take;
          taken += take;
        }
      }
      return taken;
    };

    const handlePointerDown = (e) => {
      const { x, y } = getPointerPos(e);
      const hit = hitTestEntity(x, y);
      if (hit) {
        Matter.Sleeping.set(hit.body, false);
        Body.setAngularVelocity(hit.body, 0);
        const now = performance.now();
        dragState = {
          mode: "body",
          pointerId: e.pointerId,
          entity: hit,
          offsetX: hit.body.position.x - x,
          offsetY: hit.body.position.y - y,
          targetX: hit.body.position.x,
          targetY: hit.body.position.y,
          samples: [{ x, y, t: now }],
        };
        canvas.style.cursor = "grabbing";
        e.preventDefault();
        return;
      }

      // Start carving snow if near the bottom snowdrift strip
      if (y >= STAGE_HEIGHT - 38) {
        dragState = {
          mode: "carve",
          pointerId: e.pointerId,
          x,
          y,
          lastX: x,
          pushedDist: 0,
          snowAmount: 0,
          radius: 7,
        };
        canvas.style.cursor = "ew-resize";
        e.preventDefault();
      }
    };

    const handlePointerMove = (e) => {
      const { x, y } = getPointerPos(e);
      if (!dragState) {
        const hit = hitTestEntity(x, y);
        if (hit) {
          canvas.style.cursor = "grab";
        } else if (y >= STAGE_HEIGHT - 38) {
          canvas.style.cursor = "ew-resize";
        } else {
          canvas.style.cursor = "default";
        }
        return;
      }
      if (e.pointerId !== undefined && dragState.pointerId !== e.pointerId) return;

      if (dragState.mode === "body") {
        const ent = dragState.entity;
        const halfW = ent.kind === "gift" ? ent.w / 2 : ent.kind === "snowball" ? ent.r : ent.baseR * 0.88;
        const halfH = ent.kind === "gift" ? ent.h / 2 : ent.kind === "snowball" ? ent.r : ent.totalH / 2;
        const nx = Math.max(halfW + 4, Math.min(width - halfW - 4, x + dragState.offsetX));
        const ny = Math.max(halfH + 4, Math.min(groundY - halfH, y + dragState.offsetY));
        dragState.targetX = nx;
        dragState.targetY = ny;

        // Keep short sliding window of pointer samples for accurate throw velocity
        const now = performance.now();
        dragState.samples.push({ x, y, t: now });
        while (dragState.samples.length > 6 && now - dragState.samples[0].t > 90) {
          dragState.samples.shift();
        }
      } else if (dragState.mode === "carve") {
        const dx = Math.abs(x - dragState.lastX);
        if (dx > 1.5) {
          const taken = carveSnowAt(x, 1.45);
          dragState.pushedDist += dx;
          dragState.snowAmount += taken + dx * 0.14;
          dragState.radius = Math.min(18.5, 6.5 + Math.sqrt(dragState.snowAmount) * 0.95);
          dragState.lastX = x;
          dragState.x = Math.max(18, Math.min(width - 18, x));
          dragState.y = y;
        }
      }
    };

    const tryMergeAt = (target) => {
      if (!target || target.fading) return false;
      for (const other of entities) {
        if (other === target || other.fading) continue;

        // Snowball + Snowball => 2-tier Snowman
        if (tryMergePair(target, other, true)) return true;
      }
      return false;
    };

    const handlePointerUp = () => {
      if (!dragState) return;
      if (dragState.mode === "body") {
        const { entity: released, samples } = dragState;
        dragState = null;
        canvas.style.cursor = "default";
        Matter.Sleeping.set(released.body, false);

        // Compute silky throw velocity from recent pointer sample window
        let vx = 0;
        let vy = 0;
        if (samples && samples.length >= 2) {
          const first = samples[0];
          const last = samples[samples.length - 1];
          const dt = Math.max(12, last.t - first.t);
          vx = ((last.x - first.x) / dt) * 14.5;
          vy = ((last.y - first.y) / dt) * 14.5;
        }

        if (!tryMergeAt(released)) {
          Body.setVelocity(released.body, {
            x: Math.max(-16, Math.min(16, vx)),
            y: Math.max(-16, Math.min(16, vy)),
          });
        }
        return;
      } else if (dragState.mode === "carve") {
        if (dragState.pushedDist > 10) {
          const r = dragState.radius;
          createSnowballEntity(dragState.x, groundY - r - 2, r, 0, -1.2);
          enforceSnowCap();
        }
      }
      dragState = null;
      canvas.style.cursor = "default";
    };

    const handleDoubleClick = (e) => {
      const { x, y } = getPointerPos(e);
      const hit = hitTestEntity(x, y);
      if (hit && (hit.kind === "snowball" || hit.kind === "snowman")) {
        shatterEntity(hit, 0, -2.5);
      }
    };

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("dblclick", handleDoubleClick);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    // Handle container resize cleanly
    const resizeObserver = new ResizeObserver(() => {
      const oldW = width;
      setupCanvas();
      if (Math.abs(width - oldW) < 4) return;
      initHeightMap();
      Composite.remove(engine.world, [ground, leftWall, rightWall]);
      ground = Bodies.rectangle(width / 2, groundY + 20, width + 100, 40, wallOpts);
      leftWall = Bodies.rectangle(-20, STAGE_HEIGHT / 2, 40, STAGE_HEIGHT * 2, wallOpts);
      rightWall = Bodies.rectangle(width + 20, STAGE_HEIGHT / 2, 40, STAGE_HEIGHT * 2, wallOpts);
      World.add(engine.world, [ground, leftWall, rightWall]);
      for (const ent of entities) {
        if (ent.body.position.x > width - 20) {
          Body.setPosition(ent.body, { x: width - 24, y: ent.body.position.y });
        }
      }
    });
    resizeObserver.observe(container);

    // Helper: warm lamp illumination factor (0..1) at position x
    const warmLightAt = (x) => {
      if (!settingsRef.current.isDark) return 0;
      const d1 = Math.abs(x - width * 0.48) / 105;
      const d2 = Math.abs(x - width * 0.85) / 105;
      return Math.max(0, 1 - Math.min(d1, d2));
    };

    // Cache snowdrift & lamp pool gradients instead of allocating every frame
    let cachedSnowKey = "";
    let cachedSnowGrad = null;
    let cachedPool1 = null;
    let cachedPool2 = null;

    const getSnowGradients = (dark) => {
      const key = `${dark ? "d" : "l"}-${width}`;
      if (key === cachedSnowKey && cachedSnowGrad) {
        return { snowGrad: cachedSnowGrad, pool1: cachedPool1, pool2: cachedPool2 };
      }
      cachedSnowKey = key;
      const grad = ctx.createLinearGradient(0, STAGE_HEIGHT - 22, 0, STAGE_HEIGHT);
      if (dark) {
        grad.addColorStop(0, "#dbe5f2");
        grad.addColorStop(1, "#a7b8ce");
      } else {
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(1, "#e6eef7");
      }
      cachedSnowGrad = grad;

      if (dark) {
        const p1 = ctx.createRadialGradient(width * 0.48, STAGE_HEIGHT - 4, 6, width * 0.48, STAGE_HEIGHT - 4, 108);
        p1.addColorStop(0, "rgba(255, 224, 130, 0.45)");
        p1.addColorStop(0.55, "rgba(255, 200, 90, 0.16)");
        p1.addColorStop(1, "rgba(255, 200, 90, 0)");
        cachedPool1 = p1;

        const p2 = ctx.createRadialGradient(width * 0.85, STAGE_HEIGHT - 4, 6, width * 0.85, STAGE_HEIGHT - 4, 108);
        p2.addColorStop(0, "rgba(255, 224, 130, 0.45)");
        p2.addColorStop(0.55, "rgba(255, 200, 90, 0.16)");
        p2.addColorStop(1, "rgba(255, 200, 90, 0)");
        cachedPool2 = p2;
      } else {
        cachedPool1 = null;
        cachedPool2 = null;
      }
      return { snowGrad: cachedSnowGrad, pool1: cachedPool1, pool2: cachedPool2 };
    };

    // Draw helpers
    const drawSnowdrift = (dark) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, STAGE_HEIGHT);
      for (let i = 0; i < heightMap.length; i++) {
        const x = i * CELL_W;
        const y = STAGE_HEIGHT - heightMap[i];
        if (i === 0) {
          ctx.lineTo(x, y);
        } else {
          const prevX = (i - 1) * CELL_W;
          const prevY = STAGE_HEIGHT - heightMap[i - 1];
          const midX = (prevX + x) / 2;
          const midY = (prevY + y) / 2;
          ctx.quadraticCurveTo(prevX, prevY, midX, midY);
        }
      }
      ctx.lineTo(width, STAGE_HEIGHT);
      ctx.closePath();

      const { snowGrad, pool1, pool2 } = getSnowGradients(dark);
      ctx.fillStyle = snowGrad;
      ctx.fill();

      // Warm golden light pools on the snow under both lamps in dark mode
      if (dark && pool1 && pool2) {
        ctx.fillStyle = pool1;
        ctx.fill();
        ctx.fillStyle = pool2;
        ctx.fill();
      }
      ctx.restore();
    };

    const drawGift = (ent, dark) => {
      const { x, y } = ent.body.position;
      const { w, h, palette, alpha } = ent;
      const warm = warmLightAt(x);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(ent.body.angle);

      // Soft shadow
      ctx.fillStyle = dark ? "rgba(0,0,0,0.35)" : "rgba(30,41,59,0.16)";
      ctx.fillRect(-w / 2 + 1.5, -h / 2 + 2, w, h);

      // Main box body
      ctx.fillStyle = palette.box;
      ctx.fillRect(-w / 2, -h / 2, w, h);

      // Lid slight lip
      ctx.fillStyle = palette.dark;
      ctx.fillRect(-w / 2 - 1, -h / 2, w + 2, 4.2);
      ctx.fillStyle = palette.box;
      ctx.fillRect(-w / 2 - 1, -h / 2, w + 2, 3.2);

      // Vertical & horizontal ribbons
      ctx.fillStyle = palette.ribbon;
      ctx.fillRect(-2, -h / 2, 4, h);
      ctx.fillRect(-w / 2, -1.6, w, 3.2);

      // Cute bow loops on top
      ctx.fillStyle = palette.bow;
      ctx.beginPath();
      ctx.ellipse(-3.6, -h / 2 - 2.2, 3.6, 2.2, -0.35, 0, Math.PI * 2);
      ctx.ellipse(3.6, -h / 2 - 2.2, 3.6, 2.2, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = palette.ribbon;
      ctx.beginPath();
      ctx.arc(0, -h / 2 - 1.2, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Warm rim highlight from street lamps
      if (warm > 0.1) {
        ctx.fillStyle = `rgba(255, 226, 140, ${warm * 0.25})`;
        ctx.fillRect(-w / 2, -h / 2, w, h);
      }

      ctx.restore();
    };

    const drawSnowball = (x, y, r, angle = 0, dark = false, alpha = 1) => {
      const warm = warmLightAt(x);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(angle);

      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.15, 0, 0, r);
      if (dark) {
        g.addColorStop(0, warm > 0.2 ? "#fff4d2" : "#edf3fb");
        g.addColorStop(1, warm > 0.2 ? "#c7bca5" : "#9db1ca");
      } else {
        g.addColorStop(0, "#ffffff");
        g.addColorStop(1, "#cfdce9");
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = dark ? "rgba(148,163,184,0.35)" : "rgba(148,163,184,0.5)";
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    };

    const drawSnowman = (ent, dark) => {
      const { x, y } = ent.body.position;
      const { tiers, baseR, totalH, scarf, alpha, popScale } = ent;
      const warm = warmLightAt(x);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.scale(popScale, popScale);

      const bottomY = totalH / 2;
      const r1 = baseR * 0.92;
      const y1 = bottomY - r1;
      const r2 = baseR * 0.68;
      const y2 = y1 - r1 * 0.78 - r2 * 0.55;
      const r3 = baseR * 0.5;
      const y3 = y2 - r2 * 0.78 - r3 * 0.55;

      const ballGrad = (cx, cy, r) => {
        const g = ctx.createRadialGradient(cx - r * 0.28, cy - r * 0.28, r * 0.15, cx, cy, r);
        if (dark) {
          g.addColorStop(0, warm > 0.2 ? "#fff3cf" : "#f0f5fc");
          g.addColorStop(1, warm > 0.2 ? "#c4b9a3" : "#9cb0c9");
        } else {
          g.addColorStop(0, "#ffffff");
          g.addColorStop(1, "#d2dfec");
        }
        return g;
      };

      // Twig arms
      const armY = tiers === 3 ? y2 : y1 - r1 * 0.18;
      const armR = tiers === 3 ? r2 : r1;
      ctx.strokeStyle = "#5c3d2e";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-armR * 0.85, armY);
      ctx.lineTo(-armR - 9, armY - 6);
      ctx.moveTo(-armR - 5, armY - 3.5);
      ctx.lineTo(-armR - 8, armY - 10);
      ctx.moveTo(armR * 0.85, armY);
      ctx.lineTo(armR + 9, armY - 6);
      ctx.moveTo(armR + 5, armY - 3.5);
      ctx.lineTo(armR + 8, armY - 10);
      ctx.stroke();

      // Bottom sphere
      ctx.fillStyle = ballGrad(0, y1, r1);
      ctx.beginPath();
      ctx.arc(0, y1, r1, 0, Math.PI * 2);
      ctx.fill();

      // Middle sphere (if 3 tiers)
      if (tiers === 3) {
        ctx.fillStyle = ballGrad(0, y2, r2);
        ctx.beginPath();
        ctx.arc(0, y2, r2, 0, Math.PI * 2);
        ctx.fill();
        // Coal buttons
        ctx.fillStyle = "#1e242e";
        ctx.beginPath();
        ctx.arc(0, y2 - 2.5, 1.5, 0, Math.PI * 2);
        ctx.arc(0, y2 + 3, 1.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "#1e242e";
        ctx.beginPath();
        ctx.arc(0, y1 - 2, 1.6, 0, Math.PI * 2);
        ctx.arc(0, y1 + 3.5, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Head
      const headR = tiers === 3 ? r3 : r2;
      const headY = tiers === 3 ? y3 : y2;
      ctx.fillStyle = ballGrad(0, headY, headR);
      ctx.beginPath();
      ctx.arc(0, headY, headR, 0, Math.PI * 2);
      ctx.fill();

      // Cozy curved knitted scarf with shadow, stripes, knot & fringe tassels
      const scarfY = headY + headR * 0.68;
      const scarfHalfW = headR * 0.94;
      const scarfH = 4.6;
      const knotX = headR * 0.34;
      const tailW = 4.8;
      const tailLen = 11.5;

      // Soft shadow beneath scarf onto body
      ctx.save();
      ctx.fillStyle = dark ? "rgba(15, 23, 42, 0.28)" : "rgba(71, 85, 105, 0.22)";
      ctx.beginPath();
      ctx.moveTo(-scarfHalfW, scarfY + scarfH - 0.5);
      ctx.quadraticCurveTo(0, scarfY + scarfH + 2.4, scarfHalfW, scarfY + scarfH - 0.5);
      ctx.lineTo(scarfHalfW, scarfY + scarfH + 1.2);
      ctx.quadraticCurveTo(0, scarfY + scarfH + 4, -scarfHalfW, scarfY + scarfH + 1.2);
      ctx.closePath();
      ctx.fill();

      // Draped hanging tail (slightly tilted outward for natural flow)
      ctx.save();
      ctx.translate(knotX + 1.5, scarfY + scarfH * 0.6);
      ctx.rotate(-0.14);
      ctx.fillStyle = scarf;
      ctx.beginPath();
      ctx.roundRect(-tailW / 2, 0, tailW, tailLen, 1.8);
      ctx.fill();
      // Subtle stripe on tail
      ctx.fillStyle = "rgba(255, 255, 255, 0.68)";
      ctx.fillRect(-tailW / 2 + 0.3, tailLen - 4.4, tailW - 0.6, 1.6);
      // Fringe tassels at bottom of tail
      ctx.strokeStyle = scarf;
      ctx.lineWidth = 1.05;
      ctx.lineCap = "round";
      for (const tx of [-1.5, 0, 1.5]) {
        ctx.beginPath();
        ctx.moveTo(tx, tailLen - 0.2);
        ctx.lineTo(tx, tailLen + 2.6);
        ctx.stroke();
      }
      ctx.restore();

      // Main curved neck wrap
      ctx.fillStyle = scarf;
      ctx.beginPath();
      ctx.moveTo(-scarfHalfW, scarfY);
      ctx.quadraticCurveTo(0, scarfY + 2.6, scarfHalfW, scarfY);
      ctx.arc(scarfHalfW, scarfY + scarfH / 2, scarfH / 2, -Math.PI / 2, Math.PI / 2);
      ctx.quadraticCurveTo(0, scarfY + scarfH + 2.6, -scarfHalfW, scarfY + scarfH);
      ctx.arc(-scarfHalfW, scarfY + scarfH / 2, scarfH / 2, Math.PI / 2, -Math.PI / 2);
      ctx.closePath();
      ctx.fill();

      // Subtle light woven stripe on neck wrap
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-scarfHalfW + 1.5, scarfY + scarfH * 0.52);
      ctx.quadraticCurveTo(0, scarfY + scarfH * 0.52 + 2.3, scarfHalfW - 1.5, scarfY + scarfH * 0.52);
      ctx.stroke();

      // Cozy rounded scarf knot
      ctx.fillStyle = scarf;
      ctx.beginPath();
      ctx.roundRect(knotX - 1.4, scarfY - 0.2, 5.4, scarfH + 1.4, 2.2);
      ctx.fill();
      ctx.strokeStyle = "rgba(0, 0, 0, 0.16)";
      ctx.lineWidth = 0.7;
      ctx.stroke();
      ctx.restore();

      // Eyes & carrot nose
      ctx.fillStyle = "#1e242e";
      ctx.beginPath();
      ctx.arc(-headR * 0.32, headY - headR * 0.12, 1.35, 0, Math.PI * 2);
      ctx.arc(headR * 0.32, headY - headR * 0.12, 1.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(0, headY + 0.5);
      ctx.lineTo(headR * 0.85, headY + 2.2);
      ctx.lineTo(0, headY + 3.2);
      ctx.closePath();
      ctx.fill();

      // Top hat on 3-tier snowman!
      if (tiers === 3) {
        ctx.fillStyle = "#1c222d";
        ctx.fillRect(-headR * 1.05, headY - headR * 0.85, headR * 2.1, 3.2);
        ctx.fillRect(-headR * 0.68, headY - headR * 1.85, headR * 1.36, headR * 1.05);
        ctx.fillStyle = scarf;
        ctx.fillRect(-headR * 0.68, headY - headR * 1.05, headR * 1.36, 2.4);
      }

      ctx.restore();
    };

    // Main animation loop — locked 30fps render with 2 fixed 60Hz Matter.js sub-steps!
    // Pauses automatically when tab is hidden or banner is scrolled offscreen.
    let rafId = null;
    let isInView = true;
    let isTabVisible = !document.hidden;
    let running = false;
    let lastTime = 0;
    let accumulator = 0;
    const FIXED_STEP_MS = 1000 / 60;
    let frame = 0;

    const pinDraggedBody = () => {
      if (dragState?.mode === "body" && !dragState.entity.fading) {
        Matter.Sleeping.set(dragState.entity.body, false);
        Body.setPosition(dragState.entity.body, {
          x: dragState.targetX,
          y: dragState.targetY,
        });
        Body.setVelocity(dragState.entity.body, { x: 0, y: 0 });
        Body.setAngularVelocity(dragState.entity.body, 0);
      }
    };

    const tick = (now) => {
      if (!running) return;
      rafId = requestAnimationFrame(tick);

      if (lastTime === 0) lastTime = now;
      const elapsed = Math.min(50, now - lastTime);
      lastTime = now;
      accumulator += elapsed;
      if (accumulator < FIXED_STEP_MS - 0.5) return;

      // Fixed 60Hz physics sub-steps (silky 60fps on 60Hz, real-time on 120/144Hz)
      let steps = 0;
      while (accumulator >= FIXED_STEP_MS - 0.5 && steps < 3) {
        frame += 1;
        if (mergeCooldown > 0) mergeCooldown -= 1;
        pinDraggedBody();
        Engine.update(engine, FIXED_STEP_MS);
        pinDraggedBody();
        accumulator = Math.max(0, accumulator - FIXED_STEP_MS);
        steps += 1;
      }

      // Smooth snow replenishment + gentle settling
      if (settingsRef.current.snowEnabled && frame % 4 === 0) {
        for (let i = 0; i < heightMap.length; i++) {
          const target = baseHeightAt(i, heightMap.length);
          if (heightMap[i] < target) {
            heightMap[i] = Math.min(target, heightMap[i] + 0.08);
          }
          // Light neighbor smoothing
          if (i > 0 && i < heightMap.length - 1) {
            const avg = (heightMap[i - 1] + heightMap[i + 1]) / 2;
            heightMap[i] += (avg - heightMap[i]) * 0.06;
          }
        }
      }

      // Render canvas
      const dark = settingsRef.current.isDark;
      ctx.clearRect(0, 0, width, STAGE_HEIGHT);

      // Draw entities behind front snow lip
      const toRemove = [];
      for (const ent of entities) {
        if (ent.fading) {
          ent.alpha -= 0.03;
          if (ent.alpha <= 0) {
            toRemove.push(ent);
            continue;
          }
        } else if (ent.alpha < 1) {
          ent.alpha = Math.min(1, ent.alpha + 0.07);
        }
        if (ent.popScale && ent.popScale > 1) {
          ent.popScale = Math.max(1, ent.popScale - 0.035);
        }

        if (ent.kind === "gift") {
          drawGift(ent, dark);
        } else if (ent.kind === "snowball") {
          drawSnowball(ent.body.position.x, ent.body.position.y, ent.r, ent.body.angle, dark, ent.alpha);
        } else if (ent.kind === "snowman") {
          drawSnowman(ent, dark);
        }
      }

      if (toRemove.length > 0) {
        for (const rem of toRemove) {
          World.remove(engine.world, rem.body);
        }
        entities = entities.filter((e) => !toRemove.includes(e));
      }

      // Snowball preview while carving
      if (dragState?.mode === "carve" && dragState.pushedDist > 5) {
        drawSnowball(dragState.x, groundY - dragState.radius, dragState.radius, dragState.pushedDist * 0.08, dark, 0.96);
      }

      // Foreground snowdrift bank
      drawSnowdrift(dark);

      // Draw & update shatter particles (snow puffs + carrot/scarf specks)
      if (particles.length > 0) {
        const nextParticles = [];
        for (const p of particles) {
          p.vy += 0.22;
          p.vx *= 0.985;
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 1;

          // If snow chunk hits the drift, settle a tiny bit of snow back onto heightMap!
          if (p.y >= STAGE_HEIGHT - 6 && p.isSnow) {
            const idx = Math.round(p.x / CELL_W);
            if (idx >= 0 && idx < heightMap.length) {
              heightMap[idx] = Math.min(22, heightMap[idx] + 0.35);
            }
            p.life = Math.min(p.life, 12);
            p.vy *= -0.18;
            p.vx *= 0.6;
          }

          if (p.life <= 0) continue;
          const alpha = Math.max(0, Math.min(1, p.life / 24));
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.isSnow && dark ? "#e2ecf8" : p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          nextParticles.push(p);
        }
        particles = nextParticles;
      }

      // No trailing rAF call needed — scheduled at top of tick() while `running === true`
    };

    const syncLoop = () => {
      const shouldRun = isInView && isTabVisible;
      if (shouldRun && !running) {
        running = true;
        lastTime = 0;
        accumulator = 0;
        rafId = requestAnimationFrame(tick);
      } else if (!shouldRun && running) {
        running = false;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };

    const onVisibility = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const viewObserver = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
        syncLoop();
      },
      { threshold: 0 }
    );
    viewObserver.observe(container);

    syncLoop();

    return () => {
      running = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      viewObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      resizeObserver.disconnect();
      Events.off(engine, "collisionStart", handleCollision);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("dblclick", handleDoubleClick);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      World.clear(engine.world, false);
      Engine.clear(engine);
      engineRef.current = null;
      spawnGiftRef.current = null;
    };
  }, []);

  // Sparkle pop helper
  const emitSparkle = useCallback((x, y) => {
    const id = Date.now() + Math.random();
    setSparkles((prev) => [...prev.slice(-4), { id, x, y }]);
    setTimeout(() => {
      setSparkles((prev) => prev.filter((s) => s.id !== id));
    }, 850);
  }, []);

  // Santa Claus Animation Loop (2 random scenarios!)
  const runSantaRef = useRef(null);
  useEffect(() => {
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reducedMotion) return;

    let cancelled = false;
    let timerId;
    let rafId;
    let isRunning = false;

    const runFlyby = (done) => {
      const w = stageWidthRef.current;
      const fromLeft = Math.random() > 0.35;
      const startX = fromLeft ? -250 : w + 40;
      const endX = fromLeft ? w + 50 : -260;
      const dropX = w * 0.24 + (Math.random() - 0.5) * 28;
      const duration = 6800;
      const startTime = performance.now();
      let dropped = false;
      const giftPalette = randomPalette();

      const step = (now) => {
        if (cancelled) return;
        const t = Math.min(1, (now - startTime) / duration);
        const x = startX + (endX - startX) * t;
        const y = 14 + Math.sin(t * Math.PI * 3.5) * 7;

        const sleighCenterX = x + 48;
        if (!dropped && ((fromLeft && sleighCenterX >= dropX) || (!fromLeft && sleighCenterX <= dropX))) {
          dropped = true;
          // Launch parachute gift drop
          const chuteStart = performance.now();
          const chuteStartY = y + 40;
          const chuteEndY = STAGE_HEIGHT - 34;
          const chuteDur = 1900;
          const chuteStep = (cn) => {
            if (cancelled) return;
            const ct = Math.min(1, (cn - chuteStart) / chuteDur);
            const cy = chuteStartY + (chuteEndY - chuteStartY) * ct;
            const cx = dropX + Math.sin(ct * Math.PI * 2.5) * 9;
            setParachuteGift({ x: cx, y: cy, palette: giftPalette });
            if (ct < 1) {
              requestAnimationFrame(chuteStep);
            } else {
              setParachuteGift(null);
              spawnGiftRef.current?.(cx, cy, giftPalette, 1.5);
              emitSparkle(cx, cy + 8);
            }
          };
          requestAnimationFrame(chuteStep);
        }

        setSantaState({
          mode: "flyby",
          x,
          y,
          facing: fromLeft ? 1 : -1,
          withSanta: true,
          hasGift: !dropped,
        });

        if (t < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setSantaState(null);
          done();
        }
      };

      rafId = requestAnimationFrame(step);
    };

    const runLandAndPlace = (done) => {
      const w = stageWidthRef.current;
      if (w < 340) {
        // Too narrow for full landing sequence — fallback to flyby
        runFlyby(done);
        return;
      }

      const landX = Math.max(w * 0.55, Math.min(w - 220, w * 0.62));
      const treeTargetX = w * 0.24 + 26;
      const startX = w + 50;
      const exitX = -260;
      const groundSleighY = STAGE_HEIGHT - 59;
      const giftPalette = randomPalette();
      const phaseStart = { t: performance.now() };
      let phase = "approach";
      let giftPlaced = false;

      const step = (now) => {
        if (cancelled) return;
        const elapsed = now - phaseStart.t;

        if (phase === "approach") {
          const p = Math.min(1, elapsed / 2600);
          const ease = 1 - Math.pow(1 - p, 2);
          const x = startX + (landX - startX) * ease;
          const y = 8 + (groundSleighY - 8) * ease;
          setSantaState({
            mode: "land",
            x,
            y,
            facing: -1,
            withSanta: true,
            hasGift: true,
            walker: null,
          });
          if (p >= 1) {
            phase = "walk-to-tree";
            phaseStart.t = now;
          }
        } else if (phase === "walk-to-tree") {
          const p = Math.min(1, elapsed / 2400);
          const walkerStartX = landX + 185;
          const wx = walkerStartX + (treeTargetX - walkerStartX) * p;
          setSantaState({
            mode: "land",
            x: landX,
            y: groundSleighY,
            facing: -1,
            withSanta: false,
            hasGift: false,
            walker: { x: wx, facing: -1, hasGift: true, waving: false },
          });
          if (p >= 1) {
            phase = "place";
            phaseStart.t = now;
          }
        } else if (phase === "place") {
          if (!giftPlaced) {
            giftPlaced = true;
            spawnGiftRef.current?.(treeTargetX - 18, STAGE_HEIGHT - 28, giftPalette, 0.5);
            emitSparkle(treeTargetX - 18, STAGE_HEIGHT - 26);
          }
          setSantaState({
            mode: "land",
            x: landX,
            y: groundSleighY,
            facing: -1,
            withSanta: false,
            hasGift: false,
            walker: { x: treeTargetX, facing: 1, hasGift: false, waving: true },
          });
          if (elapsed >= 1350) {
            phase = "walk-back";
            phaseStart.t = now;
          }
        } else if (phase === "walk-back") {
          const p = Math.min(1, elapsed / 2300);
          const walkerEndX = landX + 185;
          const wx = treeTargetX + (walkerEndX - treeTargetX) * p;
          setSantaState({
            mode: "land",
            x: landX,
            y: groundSleighY,
            facing: -1,
            withSanta: false,
            hasGift: false,
            walker: { x: wx, facing: 1, hasGift: false, waving: false },
          });
          if (p >= 1) {
            phase = "takeoff";
            phaseStart.t = now;
          }
        } else if (phase === "takeoff") {
          const p = Math.min(1, elapsed / 2500);
          const ease = Math.pow(p, 1.8);
          const x = landX + (exitX - landX) * ease;
          const y = groundSleighY - 125 * ease;
          setSantaState({
            mode: "land",
            x,
            y,
            facing: -1,
            withSanta: true,
            hasGift: false,
            walker: null,
          });
          if (p >= 1) {
            setSantaState(null);
            done();
            return;
          }
        }

        rafId = requestAnimationFrame(step);
      };

      rafId = requestAnimationFrame(step);
    };

    const scheduleNext = (delay) => {
      clearTimeout(timerId);
      timerId = setTimeout(() => {
        if (cancelled || isRunning) return;
        isRunning = true;
        const pick = Math.random() < 0.5 ? runFlyby : runLandAndPlace;
        pick(() => {
          isRunning = false;
          scheduleNext(20000 + Math.random() * 12000);
        });
      }, delay);
    };

    runSantaRef.current = () => {
      if (cancelled || isRunning) return;
      clearTimeout(timerId);
      isRunning = true;
      const pick = Math.random() < 0.5 ? runFlyby : runLandAndPlace;
      pick(() => {
        isRunning = false;
        scheduleNext(22000 + Math.random() * 10000);
      });
    };

    // First Santa appearance shortly after load so visitors see it right away
    scheduleNext(4500);

    return () => {
      cancelled = true;
      clearTimeout(timerId);
      cancelAnimationFrame(rafId);
    };
  }, [emitSparkle]);

  // Allow external trigger button to summon Santa immediately
  useEffect(() => {
    if (summonCount > 0) {
      runSantaRef.current?.();
    }
  }, [summonCount]);

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20"
      style={{ height: STAGE_HEIGHT }}
    >
      <div
        className={`relative h-full max-w-4xl mx-auto px-6 md:px-8 ${
          isMobile ? "" : "sm:pl-[148px] md:pl-[164px]"
        }`}
      >
        <div ref={containerRef} className="relative w-full h-full">
          {/* Clickable Music Box left of the Christmas Tree */}
          <button
            type="button"
            onClick={handleToggleMusic}
            title={isMusicPlaying ? "Pause music box" : "Play music box"}
            aria-label={isMusicPlaying ? "Pause music box" : "Play music box"}
            aria-pressed={isMusicPlaying}
            className="absolute bottom-[6px] -translate-x-1/2 z-[9] pointer-events-auto cursor-pointer bg-transparent border-0 p-0 focus:outline-none hover:scale-105 transition-transform"
            style={{
              left: isMobile ? "9%" : "9%",
              width: isMobile ? "42px" : "52px",
              height: isMobile ? "45px" : "56px",
            }}
          >
            <MusicBox
              isPlaying={isMusicPlaying}
              isDark={isDark}
              className="w-full h-full"
            />
          </button>

          {/* Decorative background props: Christmas Tree & 2 Street Lamps */}
          <ChristmasTree
            isDark={isDark}
            className="absolute bottom-[5px] -translate-x-1/2 z-[1]"
            style={{
              left: "24%",
              width: isMobile ? "74px" : "108px",
              height: isMobile ? "92px" : "132px",
            }}
          />

          <div
            ref={lamp1Ref}
            className="absolute bottom-[4px] -translate-x-1/2 z-[2] pointer-events-none"
            style={{
              left: "48%",
              width: isMobile ? "115px" : "162px",
              height: isMobile ? "112px" : "158px",
            }}
          >
            <StreetLamp isDark={isDark} id="left" className="w-full h-full" />
          </div>

          <div
            ref={lamp2Ref}
            className="absolute bottom-[4px] -translate-x-1/2 z-[2] pointer-events-none"
            style={{
              left: "85%",
              width: isMobile ? "108px" : "152px",
              height: isMobile ? "106px" : "148px",
            }}
          >
            <StreetLamp isDark={isDark} id="right" className="w-full h-full" />
          </div>

          {/* Santa Claus & Reindeer Sleigh */}
          {santaState && (
            <div
              className="absolute z-[4] pointer-events-none"
              style={{
                left: santaState.x,
                top: santaState.y,
                width: 220,
                height: 58,
                transform: `scaleX(${santaState.facing === -1 ? -1 : 1})`,
              }}
            >
              <SantaSleigh
                isDark={isDark}
                withSanta={santaState.withSanta}
                hasGift={santaState.hasGift}
                className={`w-full h-full ${
                  santaState.mode === "flyby" ? "winter-sleigh-bob" : ""
                }`}
              />
            </div>
          )}

          {/* Walking Santa when landing to place gift */}
          {santaState?.walker && (
            <div
              className="absolute z-[6] pointer-events-none"
              style={{
                left: santaState.walker.x - 19,
                bottom: 8,
                width: 38,
                height: 48,
              }}
            >
              <WalkingSanta
                hasGift={santaState.walker.hasGift}
                waving={santaState.walker.waving}
                facing={santaState.walker.facing}
                className="w-full h-full"
              />
            </div>
          )}

          {/* Parachute Gift Drop during fly-by */}
          {parachuteGift && (
            <div
              className="absolute z-[6] pointer-events-none winter-chute-sway"
              style={{
                left: parachuteGift.x - 16,
                top: parachuteGift.y - 34,
                width: 32,
                height: 46,
              }}
            >
              <svg viewBox="0 0 32 46" className="w-full h-full overflow-visible">
                {/* Canopy */}
                <path
                  d="M2 16 Q16 -2 30 16 Q23 13 16 16 Q9 13 2 16 Z"
                  fill="#f8fafc"
                  stroke="#d63b47"
                  strokeWidth="1.2"
                />
                <path d="M9 14.5 Q16 2 23 14.5" fill="none" stroke="#d63b47" strokeWidth="1" />
                {/* Strings */}
                <line x1="4" y1="15" x2="10" y2="30" stroke="#cbd5e1" strokeWidth="0.9" />
                <line x1="28" y1="15" x2="22" y2="30" stroke="#cbd5e1" strokeWidth="0.9" />
                <line x1="16" y1="15" x2="16" y2="30" stroke="#cbd5e1" strokeWidth="0.9" />
                {/* Gift */}
                <rect x="8" y="30" width="16" height="14" rx="1.5" fill={parachuteGift.palette.box} />
                <rect x="14.5" y="30" width="3" height="14" fill={parachuteGift.palette.ribbon} />
                <rect x="8" y="35.5" width="16" height="3" fill={parachuteGift.palette.ribbon} />
              </svg>
            </div>
          )}

          {/* Sparkle pop when gift lands */}
          {sparkles.map((sp) => (
            <div
              key={sp.id}
              className="absolute z-[8] pointer-events-none"
              style={{ left: sp.x - 16, top: sp.y - 16, width: 32, height: 32 }}
            >
              <svg viewBox="0 0 32 32" className="w-full h-full animate-ping">
                <path
                  d="M16 2 L18.5 13.5 L30 16 L18.5 18.5 L16 30 L13.5 18.5 L2 16 L13.5 13.5 Z"
                  fill="#ffd166"
                  opacity="0.9"
                />
              </svg>
            </div>
          ))}

          {/* Interactive Physics + Snowdrift Canvas */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 z-[5] pointer-events-auto touch-none"
            title="Drag snow to roll a snowball, stack snowballs into a snowman, or toss the gifts!"
          />
        </div>
      </div>
    </div>
  );
};

export default WinterLedgeStage;
