"use client";

import { useRef, useEffect } from 'react';

export function Confetti() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;

    const handleResize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const colors = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#8b5cf6', '#d946ef'];

    class ConfettiPiece {
      x: number;
      y: number;
      size: number;
      color: string;
      speedY: number;
      speedX: number;
      rotation: number;
      omega: number;

      constructor() {
        this.x = Math.random() * W;
        this.y = Math.random() * -H;
        this.size = 6 + Math.random() * 6;
        this.color = colors[(Math.random() * colors.length) | 0];
        this.speedY = 2 + Math.random() * 3;
        this.speedX = -1 + Math.random() * 2;
        this.rotation = Math.random() * Math.PI * 2;
        this.omega = -0.05 + Math.random() * 0.1;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.rotation += this.omega;
        if (this.y > H) {
          // Reset particle that goes off-screen
          this.y = -10;
          this.x = Math.random() * W;
        }
      }

      draw() {
        if (!ctx) return;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size * 0.8);
        ctx.restore();
      }
    }

    const confettis = Array.from({ length: 150 }).map(() => new ConfettiPiece());
    let animationFrameId: number;
    let animationTimeout: NodeJS.Timeout;

    const loop = () => {
      ctx.clearRect(0, 0, W, H);
      for (const c of confettis) {
        c.update();
        c.draw();
      }
      animationFrameId = requestAnimationFrame(loop);
    };

    loop();

    // Stop the animation after 3 seconds
    animationTimeout = setTimeout(() => {
        cancelAnimationFrame(animationFrameId);
        if (ctx) {
            ctx.clearRect(0, 0, W, H);
        }
    }, 3000);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      clearTimeout(animationTimeout);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}
