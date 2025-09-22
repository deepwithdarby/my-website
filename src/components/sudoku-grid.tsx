import { type SudokuGrid } from "@/app/types";
import { cn } from "@/lib/utils";

interface SudokuGridProps {
  initialGrid: SudokuGrid;
  solvedGrid: SudokuGrid;
}

export function SudokuGridDisplay({ initialGrid, solvedGrid }: SudokuGridProps) {
  return (
    <div className="grid grid-cols-9 rounded-lg border-2 border-foreground/50 bg-card shadow-lg aspect-square w-full max-w-md">
      {solvedGrid.map((row, rowIndex) =>
        row.map((cell, colIndex) => {
          const isOriginal = initialGrid[rowIndex]?.[colIndex] !== 0;
          const value = cell === 0 ? '' : cell;
          
          const cellClasses = cn(
            "flex items-center justify-center aspect-square text-2xl sm:text-3xl font-bold font-mono",
            (rowIndex + colIndex) % 2 === 0 ? "bg-card" : "bg-muted/50",
            // Thicker borders for 3x3 sub-grids
            (colIndex === 2 || colIndex === 5) && "border-r-2 border-r-foreground/30",
            (rowIndex === 2 || rowIndex === 5) && "border-b-2 border-b-foreground/30",
            // Thinner borders for inner cells
            colIndex % 3 !== 2 && colIndex !== 8 && "border-r border-r-foreground/10",
            rowIndex % 3 !== 2 && rowIndex !== 8 && "border-b border-b-foreground/10",
            isOriginal ? "text-foreground" : "text-accent animate-cell-enter"
          );

          return (
            <div
              key={`${rowIndex}-${colIndex}`}
              className={cellClasses}
              style={{ animationDelay: `${rowIndex * 90 + colIndex * 20}ms` }}
            >
              {value}
            </div>
          );
        })
      )}
    </div>
  );
}
