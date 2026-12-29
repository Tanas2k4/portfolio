import { useEffect, useRef } from "react";

/**
 * Full-screen parallax snowfall canvas (pointer-events-none).
 * In Dark mode, snowflakes passing through the street lamp light cones
 * softly catch warm golden illumination!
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
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const count = Math.min(110, Math.max(48, Math.floor(width / 15)));
    const flakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.1 + Math.random() * 2.6,
      speedY: 0.42 + Math.random() * 1.15,
      drift: (Math.random() - 0.5) * 0.35,
      swayAmp: 0.35 + Math.random() * 0.75,
      swayFreq: 0.008 + Math.random() * 0.016,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.38 + Math.random() * 0.52,
    }));

    let rafId;
    let tick = 0;

    const getLampCones = () => {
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
      return cones;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      if (!stateRef.current.enabled) {
        rafId = requestAnimationFrame(draw);
        return;
      }

      const dark = stateRef.current.isDark;
      const cones = dark ? getLampCones() : [];
      tick += 1;

      for (const f of flakes) {
        if (!reducedMotion) {
          f.y += f.speedY;
          f.x += f.drift + Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp;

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

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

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
