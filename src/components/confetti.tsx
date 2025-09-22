"use client";

import { useState, useEffect } from 'react';

const CONFETTI_COLORS = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#8b5cf6', '#d946ef'];
const CONFETTI_COUNT = 150;

interface ConfettiPiece {
  id: number;
  style: React.CSSProperties;
}

export function Confetti() {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    const newPieces = Array.from({ length: CONFETTI_COUNT }).map((_, i) => {
      const size = Math.random() * 10 + 5;
      const endX = Math.random() * 200 - 100 + 'px'; // Horizontal movement
      const endRotation = Math.random() * 720 - 360 + 'deg'; // More rotation
      const duration = Math.random() * 3 + 4;
      const delay = Math.random() * 5;
      
      return {
        id: i,
        style: {
          '--confetti-end-x': endX,
          '--confetti-end-rotation': endRotation,
          position: 'fixed',
          width: `${size}px`,
          height: `${size}px`,
          backgroundColor: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          top: '-10vh',
          left: `${Math.random() * 100}vw`,
          opacity: 1,
          transform: `rotate(${Math.random() * 360}deg)`,
          animation: `confetti-fall ${duration}s cubic-bezier(0.25, 0.1, 0.25, 1) ${delay}s forwards`,
        } as React.CSSProperties,
      };
    });
    setPieces(newPieces);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map(piece => (
        <div key={piece.id} style={piece.style} />
      ))}
    </div>
  );
}
