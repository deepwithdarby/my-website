'use server';

export type SudokuGrid = (number | null)[][];

interface SolveResult {
  initialGrid?: SudokuGrid;
  solvedGrid?: SudokuGrid;
  error?: string;
}

// Function to validate if the grid is a 9x9 array of numbers or nulls
const isValidSudokuGrid = (grid: any): grid is SudokuGrid => {
  if (!Array.isArray(grid) || grid.length !== 9) {
    return false;
  }
  return grid.every(row => 
    Array.isArray(row) && 
    row.length === 9 && 
    row.every(cell => (typeof cell === 'number' && !isNaN(cell)) || cell === null)
  );
};

export async function solveSudoku(formData: FormData): Promise<SolveResult> {
  const file = formData.get('image') as File;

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

    if (!response.ok) {
      const errorText = await response.text();
      try {
        const errorJson = JSON.parse(errorText);
        if (errorJson.message) {
          return { error: errorJson.message };
        }
      } catch (e) {
        // Not a json error, return text
      }
      console.error('API Error:', errorText);
      return { error: `Failed to connect to the solver service. Status: ${response.status}` };
    }

    const result = await response.json();
    
    if (result.error) {
      console.error('API returned an error:', result.error);
      return { error: result.error };
    }
    
    const { initial_grid, solved_grid } = result;
    
    if (!isValidSudokuGrid(initial_grid) || !isValidSudokuGrid(solved_grid)) {
      console.error('Invalid grid data received:', {initial_grid, solved_grid});
      return { error: 'Could not detect a valid Sudoku puzzle in the image.' };
    }
    
    // Check if the puzzle is empty
    const isPuzzleEmpty = initial_grid.every(row => row.every(cell => cell === 0 || cell === null));
    if (isPuzzleEmpty) {
      return { error: 'No puzzle was detected in the image. Please try a clearer picture.' };
    }


    return { initialGrid: initial_grid, solvedGrid: solved_grid };
  } catch (error) {
    console.error('Error in solveSudoku action:', error);
    return { error: 'An unexpected error occurred while processing the puzzle.' };
  }
}
