import React, { useState, useRef } from 'react';
import { Upload, Trash2, Download, Wand2, RefreshCcw } from 'lucide-react';
import { Button, Card, Spinner, Toast } from '../components/UI';
import { FileData, PoseType, GeneratedImage, AspectRatio } from '../types';
import { fileToGenerativePart, generateImage, getStoredApiKey } from '../services/geminiService';
import { POSE_PROMPTS } from '../constants';

export default function AiPose() {
  const [file, setFile] = useState<FileData | null>(null);
  const [selectedPose, setSelectedPose] = useState<PoseType | null>(null);
  const [extraPrompt, setExtraPrompt] = useState('');
  
  // Seed State Logic
  const [seed, setSeed] = useState<number | null>(null);
  const [seedWasReset, setSeedWasReset] = useState<boolean>(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<GeneratedImage | null>(null);
  const [toast, setToast] = useState<{msg: string, type: 'info'|'error'} | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const f = e.target.files[0];
    setFile({
      id: 'pose_input',
      file: f,
      mimeType: f.type,
      previewUrl: URL.createObjectURL(f)
    });
    e.target.value = '';
  };

  const handleResetSeed = () => {
    setSeed(null);
    setSeedWasReset(true);
  };

  const handleGenerate = async () => {
    if (!getStoredApiKey()) {
      setToast({ msg: "Please set your API Key first.", type: 'error' });
      return;
    }
    if (!file || !selectedPose) {
      setToast({ msg: "Upload an image and select a pose.", type: 'error' });
      return;
    }

    setIsGenerating(true);
    setResult(null); 

    try {
      // Compose prompt
      let finalPrompt = POSE_PROMPTS[selectedPose];
      if (extraPrompt.trim()) {
        finalPrompt += `. ${extraPrompt.trim()}`;
      }

      // Seed Logic Execution
      let seedToSend: number | undefined;

      if (seedWasReset) {
        seedToSend = undefined;
        // Keep UI seed empty/null
      } else if (seed !== null) {
        seedToSend = seed;
      } else {
        // First run (seed is null) AND reset not pressed
        seedToSend = Math.floor(Math.random() * 2147483647);
        setSeed(seedToSend);
      }

      const imagePart = await fileToGenerativePart(file.file);

      const b64 = await generateImage({
        prompt: finalPrompt,
        imageParts: [imagePart], 
        aspectRatio: AspectRatio.AUTO, 
        seed: seedToSend
      });

      setResult({
        id: Date.now().toString(),
        url: b64,
        prompt: finalPrompt
      });

    } catch (err: any) {
      setToast({ msg: err.message, type: 'error' });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* INPUT SIDE */}
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Upload size={20} className="text-pink-400" /> Source Image</h2>
            {file ? (
              <div className="relative rounded-xl overflow-hidden border border-[#4a2c5e] max-h-[400px]">
                <img src={file.previewUrl} alt="source" className="w-full h-full object-contain bg-black/50" />
                <button 
                  onClick={() => setFile(null)}
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:scale-110 transition-transform"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-[300px] border-2 border-dashed border-[#4a2c5e] rounded-xl flex flex-col items-center justify-center text-gray-500 hover:text-pink-400 hover:border-pink-400 transition-all bg-[#2B0F3A]"
              >
                <Upload size={48} className="mb-2" />
                <span>Upload Reference Photo</span>
              </button>
            )}
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
          </Card>

          <Card className="p-6 space-y-4">
             <h2 className="text-xl font-bold">Select Pose</h2>
             <div className="grid grid-cols-2 gap-4">
               {(['CANDID', 'KAWAI', 'PLAYFULL', 'RELAX'] as PoseType[]).map((pose) => (
                 <button
                   key={pose}
                   onClick={() => setSelectedPose(pose)}
                   className={`py-4 rounded-2xl font-bold text-lg tracking-wide transition-all ${
                     selectedPose === pose 
                     ? 'bg-pink-500 text-white shadow-[0_0_15px_rgba(236,72,153,0.4)] scale-105'
                     : 'bg-[#2B0F3A] border border-[#4a2c5e] text-gray-400 hover:border-pink-500 hover:text-pink-500'
                   }`}
                 >
                   {pose}
                 </button>
               ))}
             </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h2 className="text-xl font-bold">Refinement</h2>
            <input 
              type="text" 
              value={extraPrompt}
              onChange={(e) => setExtraPrompt(e.target.value)}
              placeholder="Optional: Add extra details (e.g. 'wearing a hat')"
              className="w-full bg-[#2B0F3A] border border-[#4a2c5e] rounded-xl p-3 focus:border-pink-500 outline-none"
            />
            
            <div className="flex justify-between items-center">
               <span className="text-xs font-bold text-gray-400 uppercase">Seed: {seed ?? 'Random'}</span>
               <button onClick={handleResetSeed} className="text-xs text-pink-400 flex items-center gap-1 hover:text-pink-300">
                 <RefreshCcw size={12} /> Reset Seed
               </button>
            </div>
            
            <Button 
               className="w-full py-4 text-lg mt-4 bg-pink-500 hover:bg-pink-400 text-white shadow-[0_0_20px_rgba(236,72,153,0.3)]"
               onClick={handleGenerate}
               disabled={isGenerating || !file || !selectedPose}
            >
               {isGenerating ? <div className="flex items-center gap-2"><Spinner /> Transforming...</div> : "GENERATE POSE"}
            </Button>
          </Card>
        </div>

        {/* OUTPUT SIDE */}
        <div>
          <Card className="h-full min-h-[600px] p-6 flex flex-col">
            <h2 className="text-xl font-bold mb-4 text-pink-400">Result</h2>
            <div className="flex-1 bg-[#1a0924] rounded-xl border border-[#4a2c5e] flex items-center justify-center relative overflow-hidden">
               {isGenerating && (
                 <div className="absolute inset-0 bg-black/60 z-20 flex flex-col items-center justify-center backdrop-blur-sm">
                   <Spinner />
                   <span className="mt-4 text-pink-400 animate-pulse">AI is imagining...</span>
                 </div>
               )}

               {!result && !isGenerating && (
                 <div className="text-gray-600 flex flex-col items-center">
                    <Wand2 size={48} className="mb-2 opacity-50"/>
                    <p>Select pose & generate</p>
                 </div>
               )}

               {result && (
                 <div className="group relative w-full h-full">
                    <img src={result.url} alt="Result" className="w-full h-full object-contain" />
                    <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 backdrop-blur-md">
                       <a href={result.url} download={`mmk-pose-${Date.now()}.png`} className="bg-pink-500 text-white px-6 py-3 rounded-full font-bold flex items-center gap-2 hover:scale-105 transition-transform">
                          <Download size={20} /> Download
                       </a>
                       <button onClick={() => setResult(null)} className="bg-white/10 text-white px-6 py-3 rounded-full font-bold flex items-center gap-2 hover:bg-white/20 transition-colors">
                          <Trash2 size={20} /> Delete
                       </button>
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