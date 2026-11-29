"use client";

import { useEffect, useRef } from "react";

type TrailPoint = {
  x: number;
  y: number;
  createdAt: number;
};

type MatrixTrailProps = {
  className?: string;

  // Size of each character cell
  cellSize?: number;

  // How far the cursor affects characters
  radius?: number;

  // How long the trail remains visible
  trailLifetime?: number;

  // Base character opacity
  baseOpacity?: number;

  // Maximum highlighted opacity
  highlightOpacity?: number;

  // Character color
  color?: string;

  // Characters used in the matrix
  characters?: string;
};

export default function Example({
  className = "",
  cellSize = 16,
  radius = 70,
  trailLifetime = 350,
  baseOpacity = 0.08,
  highlightOpacity = 1,
  color = "#ffffff",
  characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",
}: MatrixTrailProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const mouseRef = useRef({
    x: -1000,
    y: -1000,
    active: false,
  });

  const trailRef = useRef<TrailPoint[]>([]);

  const animationRef = useRef<number | null>(null);

  const charactersRef = useRef<string[]>([]);

  const dimensionsRef = useRef({
    width: 0,
    height: 0,
    columns: 0,
    rows: 0,
    dpr: 1,
  });

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    // --------------------------------------------------
    // Random character
    // --------------------------------------------------

    const randomCharacter = () => {
      return characters[Math.floor(Math.random() * characters.length)];
    };

    // --------------------------------------------------
    // Create character grid
    // --------------------------------------------------

    const createCharacterGrid = (columns: number, rows: number) => {
      const total = columns * rows;

      charactersRef.current = Array.from({ length: total }, () =>
        randomCharacter(),
      );
    };

    // --------------------------------------------------
    // Resize canvas
    // --------------------------------------------------

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();

      const width = rect.width;
      const height = rect.height;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      /*
       * Scale the drawing system so that:
       *
       * 1 canvas unit = 1 CSS pixel
       */
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const columns = Math.ceil(width / cellSize);
      const rows = Math.ceil(height / cellSize);

      dimensionsRef.current = {
        width,
        height,
        columns,
        rows,
        dpr,
      };

      createCharacterGrid(columns, rows);
    };

    // --------------------------------------------------
    // ResizeObserver
    // --------------------------------------------------

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });

    resizeObserver.observe(canvas);

    resizeCanvas();

    // --------------------------------------------------
    // Mouse movement
    // --------------------------------------------------

    const handlePointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();

      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      mouseRef.current = {
        x,
        y,
        active: true,
      };

      /*
       * Add the current mouse position
       * to the trail.
       */
      trailRef.current.push({
        x,
        y,
        createdAt: performance.now(),
      });

      /*
       * Prevent the trail array from
       * growing unnecessarily.
       */
      if (trailRef.current.length > 100) {
        trailRef.current.shift();
      }
    };

    // --------------------------------------------------
    // Pointer leaves canvas
    // --------------------------------------------------

    const handlePointerLeave = () => {
      mouseRef.current.active = false;
    };

    canvas.addEventListener("pointermove", handlePointerMove);

    canvas.addEventListener("pointerleave", handlePointerLeave);

    // --------------------------------------------------
    // Distance helper
    // --------------------------------------------------

    const distance = (x1: number, y1: number, x2: number, y2: number) => {
      return Math.hypot(x1 - x2, y1 - y2);
    };

    // --------------------------------------------------
    // Calculate cursor influence
    // --------------------------------------------------

    const getCursorInfluence = (x: number, y: number) => {
      const mouse = mouseRef.current;

      if (!mouse.active) {
        return 0;
      }

      const dist = distance(x, y, mouse.x, mouse.y);

      if (dist >= radius) {
        return 0;
      }

      /*
       * 0 distance  -> 1
       * radius      -> 0
       */
      return 1 - dist / radius;
    };

    // --------------------------------------------------
    // Calculate trail influence
    // --------------------------------------------------

    const getTrailInfluence = (x: number, y: number, now: number) => {
      let strongestInfluence = 0;

      for (const point of trailRef.current) {
        const age = now - point.createdAt;

        /*
         * Ignore expired trail points.
         */
        if (age >= trailLifetime) {
          continue;
        }

        const dist = distance(x, y, point.x, point.y);

        if (dist >= radius) {
          continue;
        }

        /*
         * Spatial influence
         *
         * close = strong
         * far   = weak
         */
        const spatialInfluence = 1 - dist / radius;

        /*
         * Temporal influence
         *
         * new = strong
         * old = weak
         */
        const temporalInfluence = 1 - age / trailLifetime;

        const influence = spatialInfluence * temporalInfluence;

        strongestInfluence = Math.max(strongestInfluence, influence);
      }

      return strongestInfluence;
    };

    // --------------------------------------------------
    // Draw
    // --------------------------------------------------

    const draw = () => {
      const now = performance.now();

      const { width, height, columns, rows } = dimensionsRef.current;

      // ----------------------------------------------
      // Clear canvas
      // ----------------------------------------------

      ctx.clearRect(0, 0, width, height);

      // ----------------------------------------------
      // Font
      // ----------------------------------------------

      ctx.font = `${12}px monospace`;

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // ----------------------------------------------
      // Draw every character
      // ----------------------------------------------

      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const index = row * columns + column;

          const character = charactersRef.current[index];

          if (!character) continue;

          const x = column * cellSize + cellSize / 2;

          const y = row * cellSize + cellSize / 2;

          // ----------------------------------------
          // Cursor influence
          // ----------------------------------------

          const cursorInfluence = getCursorInfluence(x, y);

          // ----------------------------------------
          // Trail influence
          // ----------------------------------------

          const trailInfluence = getTrailInfluence(x, y, now);

          // ----------------------------------------
          // Strongest effect
          // ----------------------------------------

          const influence = Math.max(cursorInfluence, trailInfluence);

          // ----------------------------------------
          // Opacity
          // ----------------------------------------

          const opacity =
            baseOpacity + influence * (highlightOpacity - baseOpacity);

          // ----------------------------------------
          // Draw
          // ----------------------------------------

          ctx.fillStyle = color;

          ctx.globalAlpha = opacity;

          ctx.fillText(character, x, y);
        }
      }

      ctx.globalAlpha = 1;

      // ----------------------------------------------
      // Remove expired trail points
      // ----------------------------------------------

      trailRef.current = trailRef.current.filter(
        (point) => now - point.createdAt < trailLifetime,
      );

      // ----------------------------------------------
      // Continue animation
      // ----------------------------------------------

      animationRef.current = requestAnimationFrame(draw);
    };

    // Start animation
    animationRef.current = requestAnimationFrame(draw);

    // --------------------------------------------------
    // Cleanup
    // --------------------------------------------------

    return () => {
      resizeObserver.disconnect();

      canvas.removeEventListener("pointermove", handlePointerMove);

      canvas.removeEventListener("pointerleave", handlePointerLeave);

      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [
    cellSize,
    radius,
    trailLifetime,
    baseOpacity,
    highlightOpacity,
    color,
    characters,
  ]);

  return (
    <canvas ref={canvasRef} className={`block h-full w-full ${className}`} />
  );
}
