import React, { useState, useRef } from 'react';
import { Upload, X, FileText, Trash2, Download, Wand2 } from 'lucide-react';
import { Button, Card, Spinner, Toast } from '../components/UI';
import { FileData, AspectRatio, GeneratedImage } from '../types';
import { fileToGenerativePart, generateImage, getStoredApiKey } from '../services/geminiService';

export default function ImageEditor() {
  const [files, setFiles] = useState<FileData[]>([]);
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.AUTO);
  
  // Seed State Logic
  const [seed, setSeed] = useState<number | null>(null);
  const [seedWasReset, setSeedWasReset] = useState<boolean>(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<GeneratedImage[]>([]);
  const [toast, setToast] = useState<{msg: string, type: 'info'|'error'} | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const txtInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newFiles = Array.from(e.target.files as FileList); 
    
    // Validation
    const validFiles = newFiles.filter(f => ['image/jpeg', 'image/png', 'image/webp'].includes(f.type) && f.size <= 10 * 1024 * 1024);
    if (validFiles.length !== newFiles.length) {
      setToast({ msg: "Some files ignored. Max 10MB, JPG/PNG/WEBP only.", type: 'error' });
    }

    if (files.length + validFiles.length > 3) {
      setToast({ msg: "Max 3 images allowed.", type: 'error' });
      return;
    }

    const processed = validFiles.map(f => ({
      id: Math.random().toString(36).substr(2, 9),
      file: f,
      mimeType: f.type,
      previewUrl: URL.createObjectURL(f)
    }));

    setFiles(prev => [...prev, ...processed]);
    e.target.value = ''; // Reset
  };

  const removeFile = (id: string) => {
    setFiles(files.filter(f => f.id !== id));
  };

  const loadTxtFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setPrompt(ev.target?.result as string || '');
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetSeed = () => {
    setSeed(null);
    setSeedWasReset(true);
  };

  const handleSeedChange = (val: string) => {
    if (!val) {
      setSeed(null);
      // If user clears manually, treat it like a reset
      setSeedWasReset(true); 
    } else {
      setSeed(parseInt(val));
      setSeedWasReset(false); // User manually set a seed, strictly use it
    }
  };

  const handleGenerate = async () => {
    if (!getStoredApiKey()) {
      setToast({ msg: "Please set your API Key first.", type: 'error' });
      return;
    }
    if (files.length === 0) {
        setToast({ msg: "Please upload at least one image.", type: 'error' });
        return;
    }

    setIsGenerating(true);
    setResults([]); 
    
    try {
      // Seed Logic Execution
      let seedToSend: number | undefined;

      if (seedWasReset) {
        // If reset was pressed, we send NO seed (undefined) to let backend randomize.
        seedToSend = undefined;
        // We do NOT update the UI seed state here, keeping it "Random"
      } else if (seed !== null) {
        // If there is an existing seed (either manual or auto-generated previously), use it
        seedToSend = seed;
      } else {
        // First run (seed is null) AND reset not pressed
        // Generate a new seed, lock it, and use it
        seedToSend = Math.floor(Math.random() * 2147483647);
        setSeed(seedToSend);
      }

      // Prepare parts
      const partsPromises = files.map(f => fileToGenerativePart(f.file));
      const imageParts = await Promise.all(partsPromises);

      const b64Image = await generateImage({
        prompt: prompt,
        imageParts: imageParts, 
        aspectRatio,
        seed: seedToSend // If undefined, API handles randomness
      });

      setResults([{
        id: Date.now().toString(),
        url: b64Image,
        prompt: prompt
      }]);

    } catch (err: any) {
      console.error(err);
      setToast({ msg: err.message || "Generation failed", type: 'error' });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN - CONTROLS */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6 space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><Upload size={20} className="text-[#00F0FF]"/> Input Images (Max 3)</h2>
            
            <div className="grid grid-cols-3 gap-2">
              {files.map(f => (
                <div key={f.id} className="relative aspect-square group rounded-lg overflow-hidden border border-[#4a2c5e]">
                  <img src={f.previewUrl} alt="preview" className="w-full h-full object-cover" />
                  <button onClick={() => removeFile(f.id)} className="absolute top-1 right-1 bg-red-500 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <X size={12} color="white" />
                  </button>
                </div>
              ))}
              {files.length < 3 && (
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square border-2 border-dashed border-[#4a2c5e] rounded-lg flex flex-col items-center justify-center text-gray-500 hover:text-[#00F0FF] hover:border-[#00F0FF] transition-colors"
                >
                  <Upload size={24} />
                  <span className="text-xs mt-1">Add Image</span>
                </button>
              )}
            </div>
            <input type="file" multiple ref={fileInputRef} className="hidden" accept="image/png, image/jpeg, image/webp" onChange={handleFileUpload} />
          </Card>

          <Card className="p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Prompt</h2>
              <div className="flex gap-2">
                 <button onClick={() => txtInputRef.current?.click()} className="text-xs bg-[#4a2c5e] px-2 py-1 rounded hover:bg-[#5d3a75] flex items-center gap-1">
                   <FileText size={12}/> Load .txt
                 </button>
                 <button onClick={() => setPrompt('')} className="text-xs bg-red-900/50 text-red-300 px-2 py-1 rounded hover:bg-red-900 flex items-center gap-1">
                   <Trash2 size={12}/> Clear
                 </button>
              </div>
            </div>
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full h-32 bg-[#2B0F3A] border border-[#4a2c5e] rounded-xl p-3 text-sm focus:border-[#00F0FF] focus:outline-none resize-none"
              placeholder="Describe the edits or generation..."
            />
            <input type="file" ref={txtInputRef} className="hidden" accept=".txt" onChange={loadTxtFile} />
          </Card>

          <Card className="p-6 space-y-4">
            <h2 className="text-xl font-bold">Settings</h2>
            
            {/* Aspect Ratio */}
            <div className="space-y-2">
              <label className="text-xs text-gray-400 uppercase font-bold">Aspect Ratio</label>
              <div className="flex flex-wrap gap-2">
                {Object.values(AspectRatio).map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => setAspectRatio(ratio)}
                    className={`px-3 py-1 rounded-lg text-sm border ${
                      aspectRatio === ratio 
                      ? 'bg-[#00F0FF]/20 border-[#00F0FF] text-[#00F0FF]' 
                      : 'border-[#4a2c5e] text-gray-400 hover:border-gray-400'
                    }`}
                  >
                    {ratio === 'auto' ? 'Auto' : ratio}
                  </button>
                ))}
              </div>
            </div>

            {/* Seed */}
            <div className="space-y-2">
              <label className="text-xs text-gray-400 uppercase font-bold">Seed</label>
              <div className="flex gap-2">
                <input 
                  type="number" 
                  value={seed ?? ''}
                  onChange={(e) => handleSeedChange(e.target.value)}
                  placeholder="Random"
                  className="flex-1 bg-[#2B0F3A] border border-[#4a2c5e] rounded-lg px-3 py-2 text-sm focus:border-[#00F0FF] outline-none"
                />
                <button 
                  onClick={handleResetSeed}
                  className="px-3 py-2 bg-[#4a2c5e] rounded-lg text-sm hover:bg-[#5d3a75] text-white"
                >
                  Reset Seed
                </button>
              </div>
            </div>
          </Card>

          <Button 
            className="w-full py-4 text-lg shadow-[0_0_20px_rgba(0,240,255,0.4)]" 
            onClick={handleGenerate}
            disabled={isGenerating}
          >
             {isGenerating ? <div className="flex items-center gap-2"><Spinner /> Generating...</div> : <><Wand2 className="mr-2" /> GENERATE</>}
          </Button>
        </div>

        {/* RIGHT COLUMN - OUTPUT */}
        <div className="lg:col-span-7">
          <Card className="h-full min-h-[500px] p-6 relative flex flex-col">
            <div className="flex justify-between items-center mb-4">
               <h2 className="text-xl font-bold text-[#FFD84D]">Result</h2>
               {results.length > 0 && (
                 <button onClick={() => setResults([])} className="text-sm text-red-400 hover:text-red-300">Clear Output</button>
               )}
            </div>

            <div className="flex-1 bg-[#2B0F3A]/50 rounded-xl border-2 border-dashed border-[#4a2c5e] flex items-center justify-center overflow-hidden relative">
              {isGenerating && (
                <div className="absolute inset-0 z-10 bg-black/50 backdrop-blur-sm flex flex-col items-center justify-center">
                   <Spinner />
                   <p className="mt-4 text-[#00F0FF] font-mono animate-pulse">Synthesizing...</p>
                </div>
              )}

              {results.length === 0 && !isGenerating && (
                 <div className="text-center text-gray-600">
                    <Wand2 size={48} className="mx-auto mb-2 opacity-50" />
                    <p>Generated images will appear here</p>
                 </div>
              )}

              {results.length > 0 && (
                <div className="w-full h-full p-2">
                  <div className="w-full h-full relative group">
                    <img 
                      src={results[0].url} 
                      alt="Generated Result" 
                      className="w-full h-full object-contain"
                    />
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 backdrop-blur-sm">
                       <a 
                         href={results[0].url} 
                         download={`mmk-ai-gen-${Date.now()}.png`}
                         className="bg-[#00F0FF] text-[#2B0F3A] px-4 py-2 rounded-full font-bold flex items-center gap-2 hover:scale-105 transition-transform"
                       >
                         <Download size={18}/> Download
                       </a>
                       <button 
                         onClick={() => setResults([])}
                         className="bg-red-500 text-white px-4 py-2 rounded-full font-bold flex items-center gap-2 hover:scale-105 transition-transform"
                       >
                         <Trash2 size={18}/> Delete
                       </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}