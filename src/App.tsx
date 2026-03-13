import React, { useState, useCallback } from 'react';
import { UploadedImage, MatchData } from './types';
import { ImageUploader } from './components/ImageUploader';
import { MatchTable } from './components/MatchTable';
import { ExportPanel } from './components/ExportPanel';
import { extractMatchesFromImage, fileToBase64 } from './services/ocrService';
import { ScanSearch, Settings, Loader2 } from 'lucide-react';

export default function App() {
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [matches, setMatches] = useState<MatchData[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.60);

  const handleImagesSelected = useCallback((files: File[]) => {
    const newImages: UploadedImage[] = files.map(file => ({
      id: crypto.randomUUID(),
      file,
      previewUrl: URL.createObjectURL(file),
      status: 'pending'
    }));
    
    setImages(prev => [...prev, ...newImages].slice(0, 10)); // Max 10 images
  }, []);

  const handleRemoveImage = useCallback((id: string) => {
    setImages(prev => {
      const filtered = prev.filter(img => img.id !== id);
      // Revoke object URL to prevent memory leaks
      const removed = prev.find(img => img.id === id);
      if (removed) URL.revokeObjectURL(removed.previewUrl);
      return filtered;
    });
    setMatches(prev => prev.filter(match => match.sourceImageId !== id));
  }, []);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    
    const pendingImages = images.filter(img => img.status === 'pending' || img.status === 'error');
    
    if (pendingImages.length === 0) {
      setIsAnalyzing(false);
      return;
    }

    // Update status to processing
    setImages(prev => prev.map(img => 
      pendingImages.some(p => p.id === img.id) ? { ...img, status: 'processing' } : img
    ));

    let currentMatchIndex = matches.length > 0 ? Math.max(...matches.map(m => m.match_)) + 1 : 1;
    let newMatches: MatchData[] = [];

    for (const img of pendingImages) {
      try {
        const base64 = await fileToBase64(img.file);
        const extracted = await extractMatchesFromImage(base64, img.file.type, img.id, currentMatchIndex);
        
        newMatches = [...newMatches, ...extracted];
        currentMatchIndex += extracted.length;

        setImages(prev => prev.map(p => p.id === img.id ? { ...p, status: 'done' } : p));
      } catch (error) {
        console.error(`Failed to process image ${img.id}:`, error);
        setImages(prev => prev.map(p => p.id === img.id ? { ...p, status: 'error', error: 'Échec OCR' } : p));
      }
    }

    setMatches(prev => [...prev, ...newMatches]);
    setIsAnalyzing(false);
  };

  const handleUpdateMatch = useCallback((id: string, field: keyof MatchData, value: string) => {
    setMatches(prev => prev.map(match => 
      match.id === id ? { ...match, [field]: value } : match
    ));
  }, []);

  const handleClearAll = useCallback(() => {
    images.forEach(img => URL.revokeObjectURL(img.previewUrl));
    setImages([]);
    setMatches([]);
  }, [images]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <ScanSearch className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
              Betting OCR
            </h1>
          </div>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
              <Settings className="w-4 h-4 text-slate-500" />
              <span className="text-slate-600 font-medium">Seuil Confiance:</span>
              <input 
                type="number" 
                min="0" max="1" step="0.05"
                value={confidenceThreshold}
                onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                className="w-16 bg-transparent border-none p-0 text-indigo-600 font-semibold focus:ring-0"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Section Upload */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Captures d'écran</h2>
              <p className="text-slate-500 text-sm mt-1">Ajoutez jusqu'à 10 images contenant des cotes de matchs.</p>
            </div>
            {images.length > 0 && (
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || images.every(i => i.status === 'done')}
                className="flex items-center space-x-2 bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Analyse en cours...</span>
                  </>
                ) : (
                  <>
                    <ScanSearch className="w-5 h-5" />
                    <span>Analyser les images</span>
                  </>
                )}
              </button>
            )}
          </div>
          
          <ImageUploader 
            images={images} 
            onImagesSelected={handleImagesSelected} 
            onRemoveImage={handleRemoveImage}
            maxImages={10}
          />
        </section>

        {/* Section Résultats */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">Résultats de l'extraction</h2>
            {matches.length > 0 && (
              <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-2.5 py-1 rounded-full">
                {matches.length} matchs trouvés
              </span>
            )}
          </div>
          
          <MatchTable 
            matches={matches} 
            onUpdateMatch={handleUpdateMatch} 
            confidenceThreshold={confidenceThreshold}
          />

          <ExportPanel 
            matches={matches} 
            onClear={handleClearAll}
          />
        </section>

      </main>
    </div>
  );
}
