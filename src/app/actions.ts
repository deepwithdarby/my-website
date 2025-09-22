'use server';

import type { SudokuGrid } from '@/app/types';

interface SolveResult {
  solvedImage?: string;
  error?: string;
}

export async function solveSudoku(formData: FormData): Promise<SolveResult> {
  const file = formData.get('file') as File;

  if (!file) {
    return { error: 'No image file provided.' };
  }

  try {
    const response = await fetch(
      'https://satyaprakashmohanty13-sudoku-solver-ocr.hf.space/solve',
      {
        method: 'POST',
        body: formData,
      }
    );

    const result = await response.json();

    if (!response.ok) {
      if (result && result.message) {
        return { error: result.message };
      }
      return { error: `Failed to connect to the solver service. Status: ${response.status}` };
    }

    if (result.error) {
      return { error: result.error };
    }
    
    // Check for specific error messages from the backend
    if (result.message && (result.message.toLowerCase().includes("can't extract") || result.message.toLowerCase().includes("unsolvable"))) {
        return { error: result.message };
    }

    if (!result.image) {
      return { error: 'The solver did not return a valid image.' };
    }
    
    return { solvedImage: result.image };
  } catch (error) {
    console.error('Error in solveSudoku action:', error);
    if (error instanceof Error && error.message.includes('invalid json')) {
        return { error: 'Received an invalid response from the solver service.'};
    }
    return { error: 'An unexpected error occurred while processing the puzzle.' };
  }
}

// --- Backtracking Solver Logic ---

function isValid(board: SudokuGrid, row: number, col: number, k: number): boolean {
  for (let i = 0; i < 9; i++) {
    const m = 3 * Math.floor(row / 3) + Math.floor(i / 3);
    const n = 3 * Math.floor(col / 3) + (i % 3);
    if (board[row][i] === k || board[i][col] === k || board[m][n] === k) {
      return false;
    }
  }
  return true;
}

function solve(board: SudokuGrid): boolean {
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      if (board[i][j] === 0) {
        for (let k = 1; k <= 9; k++) {
          if (isValid(board, i, j, k)) {
            board[i][j] = k;
            if (solve(board)) {
              return true;
            } else {
              board[i][j] = 0;
            }
          }
        }
        return false;
      }
    }
  }
  return true;
}


interface SolveGridResult {
    solvedGrid?: SudokuGrid;
    error?: string;
}

export async function solveGridAction(initialGrid: SudokuGrid): Promise<SolveGridResult> {
    const gridCopy: SudokuGrid = initialGrid.map(row => [...row]);

    if (solve(gridCopy)) {
        return { solvedGrid: gridCopy };
    } else {
        return { error: "This Sudoku puzzle is unsolvable." };
    }
}
