import { useEffect, useRef } from "react";

/**
 * Optimized full-screen parallax snowfall canvas (pointer-events-none).
 * - Uses dpr = 1 (4x fewer pixels on HiDPI screens with indistinguishable soft snow!)
 * - Caches lamp cone bounding rects on scroll/resize instead of forcing reflow every frame
 * - Completely halts rAF when snow is disabled or tab is hidden (`visibilitychange`)
 * - Renders at silky 60fps with a fixed 60Hz step so 120/144Hz monitors stay real-time
 */
const SnowfallOverlay = ({ enabled = true, isDark = false, lampRefs = [] }) => {
  const canvasRef = useRef(null);
  const stateRef = useRef({ enabled, isDark, lampRefs });

  useEffect(() => {
    stateRef.current = { enabled, isDark, lampRefs };
  }, [enabled, isDark, lampRefs]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let cachedCones = [];
    let rafId = null;
    let isRunning = false;
    let lastTime = 0;
    let accumulator = 0;
    let tick = 0;
    const FIXED_STEP_MS = 1000 / 60; // Smooth 60fps render with fixed 60Hz motion step

    const updateLampCones = () => {
      const refs = stateRef.current.lampRefs || [];
      const cones = [];
      for (const ref of refs) {
        if (!ref?.current) continue;
        const rect = ref.current.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (rect.bottom < 0 || rect.top > height) continue;
        cones.push({
          topX: rect.left + rect.width * 0.5,
          topY: rect.top + rect.height * 0.21,
          bottomY: rect.top + rect.height * 0.99,
          halfSpread: rect.width * 0.46,
        });
      }
      cachedCones = cones;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      // Keep dpr = 1 for soft snow particles (massive GPU savings on Retina/2K screens)
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      updateLampCones();
    };

    resize();

    const count = Math.min(60, Math.max(32, Math.floor(width / 26)));
    const flakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.1 + Math.random() * 2.5,
      speedY: 0.65 + Math.random() * 1.45,
      drift: (Math.random() - 0.5) * 0.4,
      swayAmp: 0.45 + Math.random() * 0.85,
      swayFreq: 0.012 + Math.random() * 0.02,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.4 + Math.random() * 0.5,
    }));

    const drawFrame = (now) => {
      if (!isRunning) return;
      rafId = requestAnimationFrame(drawFrame);

      if (lastTime === 0) lastTime = now;
      const elapsed = Math.min(50, now - lastTime);
      lastTime = now;
      accumulator += elapsed;
      if (accumulator < FIXED_STEP_MS - 0.5) return;

      let steps = 0;
      while (accumulator >= FIXED_STEP_MS - 0.5 && steps < 3) {
        accumulator = Math.max(0, accumulator - FIXED_STEP_MS);
        steps += 1;
      }

      if (!stateRef.current.enabled) {
        ctx.clearRect(0, 0, width, height);
        stopLoop();
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const dark = stateRef.current.isDark;
      const cones = dark ? cachedCones : [];
      if (!reducedMotion) tick += steps;

      for (const f of flakes) {
        if (!reducedMotion) {
          for (let s = 0; s < steps; s++) {
            const sampleTick = tick - (steps - 1 - s);
            f.y += f.speedY;
            f.x += f.drift + Math.sin(sampleTick * f.swayFreq + f.phase) * f.swayAmp;
          }

          if (f.y > height + 8) {
            f.y = -8;
            f.x = Math.random() * width;
          }
          if (f.x > width + 10) f.x = -10;
          if (f.x < -10) f.x = width + 10;
        }

        let warmMix = 0;
        if (dark && cones.length > 0) {
          for (const c of cones) {
            if (f.y >= c.topY && f.y <= c.bottomY) {
              const t = (f.y - c.topY) / Math.max(1, c.bottomY - c.topY);
              const maxDist = 8 + t * c.halfSpread;
              const dx = Math.abs(f.x - c.topX);
              if (dx < maxDist) {
                const strength = (1 - dx / maxDist) * (1 - t * 0.45);
                if (strength > warmMix) warmMix = strength;
              }
            }
          }
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        if (warmMix > 0.08) {
          ctx.fillStyle = `rgba(255, 232, 163, ${Math.min(1, f.alpha + warmMix * 0.45)})`;
        } else if (dark) {
          ctx.fillStyle = `rgba(226, 236, 250, ${f.alpha})`;
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.95, f.alpha + 0.15)})`;
        }
        ctx.fill();
      }
    };

    const startLoop = () => {
      if (isRunning || document.hidden || !stateRef.current.enabled) return;
      isRunning = true;
      lastTime = 0;
      accumulator = 0;
      updateLampCones();
      rafId = requestAnimationFrame(drawFrame);
    };

    const stopLoop = () => {
      isRunning = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    const handleScroll = () => {
      if (stateRef.current.isDark) updateLampCones();
    };

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    // Expose wake trigger when `enabled` toggles back on
    canvas.__wakeSnow = () => {
      if (stateRef.current.enabled) startLoop();
      else {
        ctx.clearRect(0, 0, width, height);
        stopLoop();
      }
    };

    if (reducedMotion) {
      // Draw a single serene static frame for reduced-motion users
      isRunning = true;
      lastTime = -FIXED_STEP_MS;
      accumulator = FIXED_STEP_MS;
      drawFrame(0);
      stopLoop();
    } else {
      startLoop();
    }

    return () => {
      stopLoop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibility);
      delete canvas.__wakeSnow;
    };
  }, []);

  // Restart/stop loop cleanly whenever `enabled` or `isDark` changes
  useEffect(() => {
    canvasRef.current?.__wakeSnow?.();
  }, [enabled, isDark, lampRefs]);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 z-40 pointer-events-none transition-opacity duration-500 ${
        enabled ? "opacity-100" : "opacity-0"
      }`}
      aria-hidden="true"
    />
  );
};

export default SnowfallOverlay;
