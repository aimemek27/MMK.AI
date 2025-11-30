import React, { useState, useRef } from 'react';
import { Upload, X, Copy, Download, Archive, ChevronDown, ChevronRight, Eraser } from 'lucide-react';
import { Button, Card, Spinner, Toast } from '../components/UI';
import { FileData, GeneratedText } from '../types';
import { generateTextDescription, getStoredApiKey } from '../services/geminiService';
import { DEFAULT_VISION_INSTRUCTION } from '../constants';
import JSZip from 'jszip'; // Assumption: environment allows importing this or user has it

export default function ImageToText() {
  const [files, setFiles] = useState<FileData[]>([]);
  const [results, setResults] = useState<GeneratedText[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [instruction, setInstruction] = useState(DEFAULT_VISION_INSTRUCTION);
  const [isInstructionOpen, setInstructionOpen] = useState(false);
  const [isCustomInstruction, setIsCustomInstruction] = useState(false);
  const [toast, setToast] = useState<{msg: string, type: 'info'|'error'} | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newFiles = Array.from(e.target.files) as File[];
    
    if (files.length + newFiles.length > 6) {
      setToast({ msg: "Max 6 images allowed.", type: 'error' });
      return;
    }

    const processed = newFiles.map(f => ({
      id: Math.random().toString(36).substr(2, 9),
      file: f,
      mimeType: f.type,
      previewUrl: URL.createObjectURL(f)
    }));

    setFiles(prev => [...prev, ...processed]);
    e.target.value = '';
  };

  const removeFile = (id: string) => {
    setFiles(files.filter(f => f.id !== id));
  };

  const handleGenerate = async () => {
    if (!getStoredApiKey()) {
      setToast({ msg: "Please set your API Key first.", type: 'error' });
      return;
    }
    if (files.length === 0) return;

    setIsProcessing(true);
    // Note: Do NOT clear old results? Spec says "append each result".
    // "Clear History small button removes all".
    // But "Iterate images... produce N independent prompts".
    // I will append new results to the UI list.

    try {
      // Parallel execution is faster, but sequential ensures order if needed.
      // Spec says: "Iterate images in order... send N independent calls and append each result to the UI as it resolves"
      // This implies we should start them and push results as they come in.
      
      const promises = files.map(async (fileData, index) => {
         try {
           const text = await generateTextDescription(fileData.file, instruction);
           const result: GeneratedText = {
             imageId: fileData.id,
             fileName: `img_${index + 1}.txt`,
             content: text
           };
           
           setResults(prev => [...prev, result]);
         } catch (e) {
           console.error(`Failed for image ${index}`, e);
           setToast({ msg: `Failed to process one or more images`, type: 'error' });
         }
      });

      await Promise.all(promises);

    } catch (err: any) {
      setToast({ msg: err.message, type: 'error' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadAll = async () => {
    if (results.length === 0) return;
    const zip = new JSZip();
    results.forEach((res, idx) => {
      // Ensure unique filenames
      zip.file(`output_${idx + 1}.txt`, res.content);
    });
    
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mmk-ai-text-results-${Date.now()}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Upload Grid */}
      <Card className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2"><Upload size={20} className="text-[#FFD84D]"/> Upload Images (Max 6)</h2>
          <button onClick={() => setFiles([])} className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1">
             <Eraser size={12}/> Clear All
          </button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          {files.map((f, i) => (
            <div key={f.id} className="relative aspect-[3/4] bg-black/40 rounded-lg overflow-hidden border border-[#4a2c5e]">
              <img src={f.previewUrl} alt="upload" className="w-full h-full object-cover" />
              <div className="absolute bottom-0 left-0 w-full bg-black/60 p-1 text-[10px] truncate text-center text-gray-300">
                Image {i + 1}
              </div>
              <button onClick={() => removeFile(f.id)} className="absolute top-1 right-1 bg-red-500 p-1 rounded-full text-white hover:bg-red-600">
                <X size={10} />
              </button>
            </div>
          ))}
          {files.length < 6 && (
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="aspect-[3/4] border-2 border-dashed border-[#4a2c5e] rounded-lg flex flex-col items-center justify-center text-gray-500 hover:text-[#FFD84D] hover:border-[#FFD84D] transition-colors"
            >
              <Upload size={24} />
              <span className="text-xs mt-1">Add</span>
            </button>
          )}
        </div>
        <input type="file" multiple ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
      </Card>

      {/* Instruction */}
      <Card className="p-0 overflow-hidden">
        <button 
          onClick={() => setInstructionOpen(!isInstructionOpen)}
          className="w-full p-4 bg-[#2B0F3A] flex justify-between items-center hover:bg-[#36144a] transition-colors"
        >
          <span className="font-bold text-gray-200">Prompt Instruction</span>
          {isInstructionOpen ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
        </button>
        
        {isInstructionOpen && (
          <div className="p-4 border-t border-[#4a2c5e]">
            <div className="flex gap-4 mb-2">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="radio" checked={!isCustomInstruction} onChange={() => { setIsCustomInstruction(false); setInstruction(DEFAULT_VISION_INSTRUCTION); }} />
                Default
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="radio" checked={isCustomInstruction} onChange={() => setIsCustomInstruction(true)} />
                Custom
              </label>
            </div>
            <textarea 
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              disabled={!isCustomInstruction}
              className={`w-full h-64 bg-[#1a0924] border border-[#4a2c5e] rounded-xl p-4 text-sm font-mono leading-relaxed focus:border-[#00F0FF] outline-none ${!isCustomInstruction ? 'opacity-70' : ''}`}
            />
          </div>
        )}
      </Card>

      <Button 
        className="w-full py-4 text-lg shadow-[0_0_20px_rgba(255,216,77,0.4)]" 
        onClick={handleGenerate}
        disabled={isProcessing || files.length === 0}
        variant="primary"
        style={{ backgroundColor: '#FFD84D', color: '#2B0F3A' }} // Custom override for yellow
      >
          {isProcessing ? <div className="flex items-center gap-2"><Spinner /> Processing {results.length}/{files.length}...</div> : "GENERATE TEXT"}
      </Button>

      {/* Results */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Results ({results.length})</h2>
          <div className="flex gap-2">
             <Button variant="ghost" className="py-1 px-3 text-sm h-8" onClick={() => setResults([])} disabled={results.length === 0}>
                Clear History
             </Button>
             <Button variant="primary" className="py-1 px-3 text-sm h-8" onClick={handleDownloadAll} disabled={results.length === 0}>
                <Archive size={14} /> Download All
             </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {results.map((res, i) => (
            <Card key={i} className="p-6 animate-in slide-in-from-bottom duration-500">
               <div className="flex justify-between items-start mb-4 border-b border-[#4a2c5e] pb-2">
                 <h3 className="font-bold text-[#FFD84D] text-lg">Image {res.imageId.slice(0,4)}... Output</h3>
                 <button 
                   onClick={() => {
                     navigator.clipboard.writeText(res.content);
                     setToast({ msg: "Copied to clipboard", type: 'info' });
                   }}
                   className="text-gray-400 hover:text-white flex items-center gap-1 text-sm bg-[#2B0F3A] px-2 py-1 rounded"
                 >
                   <Copy size={14} /> Copy
                 </button>
               </div>
               <pre className="whitespace-pre-wrap font-mono text-sm text-gray-300 leading-relaxed">
                 {res.content}
               </pre>
            </Card>
          ))}
        </div>
      </div>

    </div>
  );
}