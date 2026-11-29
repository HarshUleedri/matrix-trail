import { useEffect, useRef, useState } from "react";
type TrailPoint = {
  x: number;
  y: number;
  createdAt: number;
};
const BOX_SIZE = 20;
const baseOpacity = 0.08;
const highlightOpacity = 1;
const CURSOR_LIFETIME = 1000;
const baseColor = "#6b7280";
const CHARACTERS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";

//randowm character
function randomCharacter() {
  return CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
}

// get grid
function getRandomGrid(
  rows: number,
  columns: number,
): {
  character: string;
  visible: boolean;
}[] {
  return Array.from({ length: rows * columns }, () => ({
    character: randomCharacter(),
    visible: Math.random() > 0.6,
  }));
}

export default function CanvasMatrixTrail({
  radiusValue = 50,
  fade = 550,
  highlightColorValue = "#4287f5",
}: {
  radiusValue: number;
  fade: number;
  highlightColorValue: string;
}) {
  const radius = useRef<number>(radiusValue);
  const TRAIL_LIFETIME = useRef<number>(fade);
  const highlightColor = useRef<string>(highlightColorValue);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const grid = useRef<
    {
      character: string;
      visible: boolean;
    }[]
  >([]);
  const mouseRef = useRef({
    x: -1000,
    y: -1000,
    active: false,
    lastMovedAt: 0,
  });
  const trailRef = useRef<TrailPoint[]>([]);
  const animationRef = useRef<number | null>(null);

  const dimensions = useRef<{
    rows: number;
    columns: number;
    width: number;
    height: number;
    dpr: number;
  }>({ width: 0, height: 0, columns: 0, rows: 0, dpr: 1 });

  useEffect(() => {
    radius.current = radiusValue;
    TRAIL_LIFETIME.current = fade;
    highlightColor.current = highlightColorValue;
  }, [radiusValue, fade, highlightColorValue]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function resizeCanvas() {
      const rect = canvas!.getBoundingClientRect();

      const width = rect!.width;
      const height = rect!.height;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas!.width = Math.floor(width * dpr);
      canvas!.height = Math.floor(height * dpr);

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      const columns = Math.ceil(width / BOX_SIZE);
      const rows = Math.ceil(height / BOX_SIZE);

      dimensions.current = {
        rows,
        columns,
        dpr,
        width,
        height,
      };
      grid.current = getRandomGrid(rows, columns);
    }

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });

    resizeObserver.observe(canvas);
    resizeCanvas();

    const handlePointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      mouseRef.current = {
        x,
        y,
        active: true,
        lastMovedAt: performance.now(),
      };
      trailRef.current.push({
        x,
        y,
        createdAt: performance.now(),
      });
      if (trailRef.current.length > 100) {
        trailRef.current.shift();
      }
    };

    const handlePointerLeave = () => {
      mouseRef.current.active = false;
    };

    canvas.addEventListener("pointermove", handlePointerMove);

    canvas.addEventListener("pointerleave", handlePointerLeave);

    const distance = (x1: number, y1: number, x2: number, y2: number) => {
      return Math.hypot(x1 - x2, y1 - y2);
    };

    const getCursorInfluence = (x: number, y: number, now: number) => {
      const mouse = mouseRef.current;
      if (!mouse.active) {
        return 0;
      }
      const age = now - mouse.lastMovedAt;

      if (age >= CURSOR_LIFETIME) {
        return 0;
      }

      const dist = distance(x, y, mouse.x, mouse.y);

      if (dist >= radius.current) {
        return 0;
      }
      const spatialInfluence = 1 - dist / radius.current;
      const temporalInfluence = 1 - age / CURSOR_LIFETIME;

      return spatialInfluence * temporalInfluence;
    };

    const getTrailInfluence = (x: number, y: number, now: number) => {
      let strongestInfluence = 0;
      for (const point of trailRef.current) {
        const age = now - point.createdAt;
        if (age >= TRAIL_LIFETIME.current) {
          continue;
        }
        const dist = distance(x, y, point.x, point.y);
        if (dist >= radius.current) {
          continue;
        }
        const spatialInfluence = 1 - dist / radius.current;
        const temporalInfluence = 1 - age / TRAIL_LIFETIME.current;
        const influence = spatialInfluence * temporalInfluence;
        strongestInfluence = Math.max(strongestInfluence, influence);
      }
      return strongestInfluence;
    };
    const draw = () => {
      const now = performance.now();
      const { columns, rows, height, width } = dimensions.current;

      ctx.clearRect(0, 0, width, height);
      ctx.font = `${BOX_SIZE * 0.7}px monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const index = row * columns + column;
          const cell = grid.current[index];

          if (!cell) continue;

          const x = column * BOX_SIZE + BOX_SIZE / 2;
          const y = row * BOX_SIZE + BOX_SIZE / 2;
          const cursorInfluence = getCursorInfluence(x, y, now);
          const trailInfluence = getTrailInfluence(x, y, now);

          const influence = Math.max(cursorInfluence, trailInfluence);

          let opacity;

          if (cell.visible) {
            // Normally gray and faint
            opacity =
              baseOpacity + influence * (highlightOpacity - baseOpacity);
          } else {
            // Normally invisible, revealed by pointer
            opacity = influence * highlightOpacity;
          }

          ctx.fillStyle = influence > 0 ? highlightColor.current : baseColor;

          ctx.globalAlpha = opacity;

          ctx.fillText(cell.character, x, y);
        }
      }
      ctx.globalAlpha = 1;
      trailRef.current = trailRef.current.filter(
        (point) => now - point.createdAt < TRAIL_LIFETIME.current,
      );
      animationRef.current = requestAnimationFrame(draw);
    };
    animationRef.current = requestAnimationFrame(draw);
    return () => {
      resizeObserver.disconnect();
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [
    BOX_SIZE,
    radius.current,
    TRAIL_LIFETIME.current,
    baseOpacity,
    highlightOpacity,
    grid,
  ]);

  return (
    <div className="h-full w-full bg-neutral-950">
      <canvas ref={canvasRef} className={`block h-full w-full `} />
    </div>
  );
}
