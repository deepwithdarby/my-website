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
    row.every(cell => typeof cell === 'number' || cell === null)
  );
};

export async function solveSudoku(formData: FormData): Promise<SolveResult> {
  const file = formData.get('image') as File;

  if (!file) {
    return { error: 'No image file provided.' };
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const base64Image = Buffer.from(arrayBuffer).toString('base64');
    const dataUrl = `data:${file.type};base64,${base64Image}`;

    const response = await fetch(
      'https://satyaprakashmohanty13-sudoku-solver-ocr.hf.space/run/predict',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fn_index: 0,
          data: [dataUrl],
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', errorText);
      return { error: `Failed to connect to the solver service. Status: ${response.status}` };
    }

    const result = await response.json();
    
    if (result.error) {
      console.error('API returned an error:', result.error);
      return { error: result.error };
    }

    const responseData = result.data;
    if (!Array.isArray(responseData) || responseData.length < 2) {
       return { error: 'Solver service returned an unexpected response format.' };
    }

    const initialGridData = responseData[0]?.data;
    const solvedGridData = responseData[1]?.data;
    
    if (!isValidSudokuGrid(initialGridData) || !isValidSudokuGrid(solvedGridData)) {
      console.error('Invalid grid data received:', {initialGridData, solvedGridData});
      return { error: 'Could not detect a valid Sudoku puzzle in the image.' };
    }
    
    // Check if the puzzle is empty
    const isPuzzleEmpty = initialGridData.every(row => row.every(cell => cell === 0 || cell === null));
    if (isPuzzleEmpty) {
      return { error: 'No puzzle was detected in the image. Please try a clearer picture.' };
    }


    return { initialGrid: initialGridData, solvedGrid: solvedGridData };
  } catch (error) {
    console.error('Error in solveSudoku action:', error);
    return { error: 'An unexpected error occurred while processing the puzzle.' };
  }
}
