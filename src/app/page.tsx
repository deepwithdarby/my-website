'use client';

import { useState, useTransition, useCallback, DragEvent, useRef, useEffect } from 'react';
import Image from 'next/image';
import imageCompression from 'browser-image-compression';
import { UploadCloud, Loader2, BrainCircuit, RotateCcw, Edit, XCircle, Download, Camera } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { solveSudoku, solveGridAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { SudoSolveIcon } from '@/components/icons';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ManualSudokuGrid } from '@/components/manual-sudoku-grid';
import { SudokuGridDisplay } from '@/components/sudoku-grid';
import { Confetti } from '@/components/confetti';
import { ProcedureSteps } from '@/components/procedure-steps';
import type { SudokuGrid } from '@/app/types';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function Home() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [solvedImage, setSolvedImage] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const [manualInputMode, setManualInputMode] = useState(false);
  const [initialGrid, setInitialGrid] = useState<SudokuGrid>(() => Array(9).fill(Array(9).fill(0)));
  const [solvedGrid, setSolvedGrid] = useState<SudokuGrid | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [arMode, setArMode] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState(false);

  const { toast } = useToast();

    useEffect(() => {
    if (!arMode) return;

    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this feature.',
        });
      }
    };

    getCameraPermission();
    
    // Cleanup function
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    }

  }, [arMode, toast]);

  const handleFileChange = (file: File | null) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        variant: 'destructive',
        title: 'Invalid File Type',
        description: 'Please upload an image file.',
      });
      return;
    }
    
    handleReset(false); // Don't reset everything, just clear previous results

    startTransition(async () => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);

        let processedFile = file;
        if (file.size > 200 * 1024) { // 200KB
            try {
                const options = {
                    maxSizeMB: 0.2,
                    maxWidthOrHeight: 1920,
                    useWebWorker: true,
                }
                processedFile = await imageCompression(file, options);
            } catch (error) {
                console.error('Image compression error:', error);
                toast({
                    variant: 'destructive',
                    title: 'Compression Error',
                    description: 'Could not compress the image.',
                });
                return;
            }
        }

        const formData = new FormData();
        formData.append('file', processedFile);
        
        const result = await solveSudoku(formData);
        if (result.error) {
            if (result.error.toLowerCase().includes("can't extract")) {
            setManualInputMode(true);
            toast({
                title: "Couldn't read puzzle",
                description: "Please enter the Sudoku puzzle manually.",
            });
            } else {
            setError(result.error);
            toast({
                variant: 'destructive',
                title: 'An error occurred',
                description: result.error,
            });
            setImagePreview(null);
            }
        } else if (result.solvedImage) {
            setSolvedImage(result.solvedImage);
            setShowConfetti(true);
        }
    });
  };

  const handleManualSolve = () => {
    startTransition(async () => {
        const result = await solveGridAction(initialGrid);
        if (result.error) {
            setError(result.error);
            toast({
                variant: 'destructive',
                title: 'Solving Error',
                description: result.error,
            });
        } else if (result.solvedGrid) {
            setSolvedGrid(result.solvedGrid);
            setManualInputMode(false);
            setShowConfetti(true);
        }
    });
  };

  const handleDrag = useCallback((e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: DragEvent<HTMLLabelElement>) => {
    handleDrag(e);
    setIsDragging(true);
  }, [handleDrag]);
  
  const handleDragOut = useCallback((e: DragEvent<HTMLLabelElement>) => {
    handleDrag(e);
    setIsDragging(false);
  }, [handleDrag]);

  const handleDrop = useCallback((e: DragEvent<HTMLLabelElement>) => {
    handleDrag(e);
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  }, [handleDrag]);

  const handleReset = (fullReset = true) => {
    setError(null);
    setSolvedImage(null);
    setImagePreview(null);
    setSolvedGrid(null);
    setShowConfetti(false);
    if (fullReset) {
      setManualInputMode(false);
      setArMode(false);
      setInitialGrid(Array(9).fill(Array(9).fill(0)));
    }
  };
  
  const switchToManualMode = () => {
    handleReset(false);
    setManualInputMode(true);
  };
  
  const handleDownload = () => {
    if (!solvedImage) return;
    const link = document.createElement('a');
    link.href = `data:image/jpeg;base64,${solvedImage}`;
    link.download = 'solved-sudoku.jpg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderContent = () => {
    if (isPending) {
      return (
        <div className="flex flex-col items-center justify-center text-center p-8 space-y-6 w-full max-w-2xl">
           <div className="flex items-center gap-4 text-left">
            <Loader2 className="h-12 w-12 animate-spin text-primary flex-shrink-0" />
            <div>
                <h2 className="text-2xl font-semibold text-primary">{manualInputMode ? 'Solving Puzzle...' : 'Analyzing Puzzle...'}</h2>
                <p className="text-muted-foreground">{manualInputMode ? 'Our AI is working its magic.' : 'Our AI is performing the following steps:'}</p>
            </div>
          </div>

          {!manualInputMode && <ProcedureSteps />}
          
          <div className="flex flex-col sm:flex-row gap-2 w-full max-w-lg self-center">
            <Button onClick={() => handleReset(true)} variant="outline" className="w-full">
                <XCircle className="mr-2 h-4 w-4" />
                Cancel
            </Button>
            <Button onClick={switchToManualMode} className="w-full">
                <Edit className="mr-2 h-4 w-4" />
                Enter Manually Instead
            </Button>
          </div>
        </div>
      );
    }

    if (solvedGrid) {
        return (
             <Card className="w-full max-w-lg">
                <CardHeader>
                    <CardTitle>Puzzle Solved!</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-8">
                    <SudokuGridDisplay initialGrid={initialGrid} solvedGrid={solvedGrid} />
                    <Button onClick={() => handleReset(true)} className="w-full sm:w-auto">
                        <RotateCcw className="mr-2 h-4 w-4" />
                        Solve Another Puzzle
                    </Button>
                </CardContent>
            </Card>
        )
    }
    
    if (manualInputMode) {
      return (
        <div className="flex flex-col items-center gap-8 w-full max-w-lg">
            {imagePreview && (
              <div className="relative w-full aspect-video max-h-64 rounded-lg overflow-hidden shadow-lg">
                <Image src={imagePreview} alt="Sudoku puzzle to solve" layout="fill" objectFit="contain" />
              </div>
            )}
            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Manual Puzzle Entry</CardTitle>
                    <CardDescription>The AI couldn't read the puzzle. Please fill in the numbers below and click solve.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-4">
                    <ManualSudokuGrid onGridChange={setInitialGrid} />
                    <div className="flex flex-col sm:flex-row gap-2 w-full">
                        <Button onClick={handleManualSolve} className="w-full">
                            <BrainCircuit className="mr-2 h-4 w-4" />
                            Solve Puzzle
                        </Button>
                        <Button onClick={() => handleReset(true)} variant="outline" className="w-full">
                            <RotateCcw className="mr-2 h-4 w-4" />
                            Start Over
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
      );
    }


    if (solvedImage) {
      return (
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>Puzzle Solved!</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-8">
            <div className="relative w-full aspect-square">
                <Image 
                    src={`data:image/jpeg;base64,${solvedImage}`} 
                    alt="Solved Sudoku puzzle" 
                    layout="fill" 
                    objectFit="contain" 
                    className="rounded-lg"
                />
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full justify-center">
                <Button onClick={handleDownload} variant="outline" className="w-full sm:w-auto">
                    <Download className="mr-2 h-4 w-4" />
                    Download
                </Button>
                <Button onClick={() => handleReset(true)} className="w-full sm:w-auto">
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Solve Another
                </Button>
            </div>
          </CardContent>
        </Card>
      );
    }
    
    return (
      <div className="flex flex-col items-center gap-4 w-full max-w-lg">
        <div className="flex items-center space-x-2 self-start">
          <Switch id="ar-mode" checked={arMode} onCheckedChange={setArMode} />
          <Label htmlFor="ar-mode" className="flex items-center gap-2 cursor-pointer">
            <Camera className="h-5 w-5 text-primary"/> 
            AR Mode 
            <span className="text-sm text-muted-foreground ml-2">(want fastest and most accurate solution try this 🔥)</span>
          </Label>
        </div>
        <label
          onDragEnter={handleDragIn}
          onDragLeave={handleDragOut}
          onDragOver={handleDragIn}
          onDrop={handleDrop}
          className={cn(
            "w-full cursor-pointer rounded-xl border-2 border-dashed bg-card p-8 text-center transition-all duration-300",
            isDragging ? "border-primary bg-primary/10" : "border-border hover:border-primary/50",
            "flex flex-col items-center justify-center space-y-4 h-80"
            )}
        >
          <div className="rounded-full bg-secondary p-4">
            <UploadCloud className="h-10 w-10 text-primary" />
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-semibold tracking-tight">Upload your Sudoku</h3>
            <p className="text-muted-foreground">Drag & drop an image, or click to select a file</p>
          </div>
          <input
            type="file"
            id="file-upload"
            className="hidden"
            accept="image/*"
            onChange={(e) => handleFileChange(e.target.files ? e.target.files[0] : null)}
            disabled={isPending}
          />
        </label>
        <div className="flex items-center gap-2">
            <div className="h-px w-20 bg-border" />
            <span className="text-muted-foreground">OR</span>
            <div className="h-px w-20 bg-border" />
        </div>
        <Button 
            variant="outline" 
            className="w-full"
            onClick={switchToManualMode}
        >
            <Edit className="mr-2 h-4 w-4" />
            Enter Puzzle Manually
        </Button>
      </div>
    );
  };
  
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      {showConfetti && <Confetti />}
      <header className="flex items-center justify-between p-4 border-b shrink-0">
        <div className="flex items-center gap-3 text-primary">
          <SudoSolveIcon className="h-8 w-8" />
          <h1 className="text-3xl font-bold tracking-tight">SudoSolve</h1>
        </div>
        {arMode && (
          <div className="flex items-center space-x-2">
            <Label htmlFor="ar-mode-toggle" className="font-medium flex items-center gap-2">
              <Camera className="h-5 w-5 text-primary" />
              AR Mode
            </Label>
            <Switch id="ar-mode-toggle" checked={arMode} onCheckedChange={setArMode} />
          </div>
        )}
      </header>

      <main className={cn("flex flex-1 flex-col items-center justify-center", !arMode && "p-4 sm:p-8")}>
        {arMode ? (
          <div className="w-full h-full relative flex items-center justify-center bg-black">
              <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
              {!hasCameraPermission && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Card className="max-w-sm m-4">
                        <CardHeader>
                            <CardTitle>Camera Access Required</CardTitle>
                            <CardDescription>
                                Please allow camera access in your browser to use the AR mode. If you've blocked it, you may need to reset permissions in your browser's settings.
                            </CardDescription>
                        </CardHeader>
                    </Card>
                </div>
              )}
          </div>
        ) : (
          <>
            <div className="w-full text-center mb-12">
              <h2 className="font-headline text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground">
                Snap, Upload, Solve.
              </h2>
              <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                Stuck on a Sudoku? Let our AI-powered solver handle it for you in seconds.
              </p>
            </div>
            {renderContent()}
          </>
        )}
      </main>

      {!arMode && (
        <footer className="text-center p-4 text-sm text-muted-foreground border-t">
          Powered by AI magic. Built with Next.js.
        </footer>
      )}
    </div>
  );
}
