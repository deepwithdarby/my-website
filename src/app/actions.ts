'use server';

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
        if (result.message) {
          return { error: result.message };
        }
        return { error: `Failed to connect to the solver service. Status: ${response.status}` };
    }

    if (result.error) {
      return { error: result.error };
    }
    
    if (result.message && result.message.toLowerCase().includes("can't extract") || result.message.toLowerCase().includes("unsolvable")) {
        return { error: result.message };
    }

    if (!result.image) {
      return { error: 'The solver did not return a valid image.' };
    }
    
    return { solvedImage: result.image };
  } catch (error) {
    console.error('Error in solveSudoku action:', error);
    return { error: 'An unexpected error occurred while processing the puzzle.' };
  }
}
