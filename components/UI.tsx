import React from 'react';
import { Loader2, X, AlertCircle } from 'lucide-react';
import { COLORS } from '../constants';

export const Spinner = () => (
  <Loader2 className="animate-spin text-[#00F0FF]" size={48} />
);

export const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  className = '', 
  disabled = false,
  ...props
}: any) => {
  const baseStyle = "px-6 py-3 rounded-2xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2";
  const variants = {
    primary: `bg-[#00F0FF] text-[#2B0F3A] hover:bg-[#66F5FF] shadow-[0_0_15px_rgba(0,240,255,0.3)]`,
    secondary: `bg-[#4a2c5e] text-white hover:bg-[#5d3a75]`,
    danger: `bg-red-500 text-white hover:bg-red-600`,
    ghost: `bg-transparent text-[#00F0FF] border border-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#2B0F3A]`
  };

  return (
    <button 
      onClick={onClick} 
      className={`${baseStyle} ${variants[variant as keyof typeof variants]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

export const Card = ({ children, className = '', id, ...props }: any) => (
  <div id={id} className={`bg-[#1e0b29] rounded-[16px] shadow-lg border border-[#4a2c5e]/50 overflow-hidden ${className}`} {...props}>
    {children}
  </div>
);

export const Toast = ({ message, type = 'info', onClose }: { message: string, type?: 'error'|'info', onClose: () => void }) => (
  <div className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-xl flex items-center gap-3 animate-in slide-in-from-right fade-in duration-300 ${
    type === 'error' ? 'bg-red-900/90 text-white border border-red-500' : 'bg-[#00F0FF]/90 text-[#2B0F3A] border border-[#00F0FF]'
  }`}>
    {type === 'error' && <AlertCircle size={20} />}
    <span>{message}</span>
    <button onClick={onClose} className="ml-2 hover:opacity-75"><X size={16} /></button>
  </div>
);

export const ApiKeyModal = ({ isOpen, onClose, onSave }: any) => {
  const [key, setKey] = React.useState('');

  React.useEffect(() => {
    if (isOpen) {
      const saved = localStorage.getItem("mmkai:gai_key");
      if (saved) setKey(saved);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
      <Card className="w-full max-w-md p-6 m-4 border-[#00F0FF]">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
             API Key Setup
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X /></button>
        </div>
        
        <p className="text-gray-300 text-sm mb-4">
          Enter your Google AI Studio API Key. It is stored locally in your browser.
          <br/>
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-[#00F0FF] underline">
            Get a key here
          </a>
        </p>

        <input
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="Paste API Key here..."
          className="w-full bg-[#2B0F3A] border border-[#4a2c5e] rounded-xl p-3 text-white mb-6 focus:border-[#00F0FF] focus:outline-none"
        />

        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => {
            localStorage.removeItem("mmkai:gai_key");
            setKey('');
            onSave(''); // Clear
            onClose();
          }}>Clear Key</Button>
          <Button onClick={() => {
            localStorage.setItem("mmkai:gai_key", key);
            onSave(key);
            onClose();
          }}>Save Key</Button>
        </div>
      </Card>
    </div>
  );
};