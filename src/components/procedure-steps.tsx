"use client";

import { CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

const steps = [
  "Image preprocessing (Thresholding)",
  "Find the largest contour (sudoku square)",
  "Get the coordinates of largest contour",
  "Crop the image",
  "Perform Warp perspective on image",
  "Extract each cell from the image",
  "Extract the largest component in each cell (number)",
  "Remove noise from the number image",
  "Send number to pre-trained Digit Recognition model",
  "Send grid to Sudoku Solver",
];

export function ProcedureSteps() {
  const [visibleSteps, setVisibleSteps] = useState(0);

  useEffect(() => {
    setVisibleSteps(0); // Reset on component mount
    const interval = setInterval(() => {
      setVisibleSteps((prev) => {
        if (prev < steps.length) {
          return prev + 1;
        }
        clearInterval(interval);
        return prev;
      });
    }, 700); 

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-md text-left bg-card p-4 rounded-lg border">
      <ul className="space-y-2">
        {steps.map((step, index) => (
          <li
            key={index}
            className={cn(
                "flex items-center gap-3 text-sm text-muted-foreground transition-all duration-500",
                index < visibleSteps && "animate-step-fade-in"
            )}
            style={{ 
              opacity: index < visibleSteps ? 1 : 0,
              animationDelay: `${index * 100}ms`
            }}
          >
            <CheckCircle2 className={`h-4 w-4 flex-shrink-0 ${index < visibleSteps -1 ? 'text-green-500' : 'text-primary'}`} />
            <span>{step}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
