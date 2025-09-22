'use client';

import { useState, ChangeEvent } from 'react';
import { cn } from '@/lib/utils';
import type { SudokuGrid } from '@/app/types';

interface ManualSudokuGridProps {
  onGridChange: (grid: SudokuGrid) => void;
}

export function ManualSudokuGrid({ onGridChange }: ManualSudokuGridProps) {
  const [grid, setGrid] = useState<SudokuGrid>(() => Array(9).fill(0).map(() => Array(9).fill(0)));

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>, row: number, col: number) => {
    const value = e.target.value;
    // Allow only single digits from 1-9, or empty string
    if (/^[1-9]?$/.test(value)) {
      const newGrid = grid.map(r => [...r]);
      newGrid[row][col] = value === '' ? 0 : parseInt(value, 10);
      setGrid(newGrid);
      onGridChange(newGrid);
    }
  };

  return (
    <div className="grid grid-cols-9 rounded-lg border-2 border-foreground/50 bg-card shadow-lg aspect-square w-full max-w-md">
      {grid.map((row, rowIndex) =>
        row.map((cell, colIndex) => {
          const cellClasses = cn(
            "flex items-center justify-center aspect-square",
            (rowIndex + colIndex) % 2 === 0 ? "bg-card" : "bg-muted/50",
            // Thicker borders for 3x3 sub-grids
            (colIndex === 2 || colIndex === 5) && "border-r-2 border-r-foreground/30",
            (rowIndex === 2 || rowIndex === 5) && "border-b-2 border-b-foreground/30",
            // Thinner borders for inner cells
            colIndex % 3 !== 2 && colIndex !== 8 && "border-r border-r-foreground/10",
            rowIndex % 3 !== 2 && rowIndex !== 8 && "border-b border-b-foreground/10"
          );

          return (
            <div key={`${rowIndex}-${colIndex}`} className={cellClasses}>
              <input
                type="text"
                inputMode="numeric"
                pattern="[1-9]*"
                maxLength={1}
                value={cell === 0 ? '' : cell}
                onChange={(e) => handleInputChange(e, rowIndex, colIndex)}
                className="w-full h-full bg-transparent text-center text-2xl sm:text-3xl font-bold font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary rounded-sm"
              />
            </div>
          );
        })
      )}
    </div>
  );
}
