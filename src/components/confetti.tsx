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
      return {
        id: i,
        style: {
          position: 'fixed',
          width: `${size}px`,
          height: `${size}px`,
          backgroundColor: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          top: `${-20}px`,
          left: `${Math.random() * 100}vw`,
          opacity: Math.random() + 0.5,
          transform: `rotate(${Math.random() * 360}deg)`,
          animation: `confetti-fall ${Math.random() * 3 + 4}s linear ${Math.random() * 5}s forwards`,
        },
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
