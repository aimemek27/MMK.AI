import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Key, Menu, X } from 'lucide-react';
import ImageEditor from './pages/ImageEditor';
import ImageToText from './pages/ImageToText';
import AiPose from './pages/AiPose';
import { ApiKeyModal } from './components/UI';
import { getStoredApiKey } from './services/geminiService';

// Logo Component
const Logo = () => (
  <div className="flex items-center gap-2 font-black text-2xl tracking-tighter">
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
       <path d="M18.75 3C18.75 3 13.5 15.75 6.75 19.5C6.75 19.5 3.75 20.25 2.25 18.75" stroke="#FFD84D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
       <path d="M17.25 3C17.25 3 10.5 12.75 4.5 15" stroke="#FFD84D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
    <span className="text-white">MMK<span className="text-[#FFD84D]">.AI</span></span>
  </div>
);

const NavLink = ({ to, children }: { to: string, children?: React.ReactNode }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link 
      to={to} 
      className={`relative px-4 py-2 font-bold transition-colors ${
        isActive ? 'text-white' : 'text-gray-400 hover:text-white'
      }`}
    >
      {children}
      {isActive && (
        <span className="absolute bottom-0 left-0 w-full h-[3px] bg-[#00F0FF] shadow-[0_0_10px_#00F0FF] rounded-t-full"></span>
      )}
    </Link>
  );
};

const Layout = ({ children }: { children?: React.ReactNode }) => {
  const [isKeyModalOpen, setKeyModalOpen] = useState(false);
  const [hasKey, setHasKey] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setHasKey(!!getStoredApiKey());
  }, []);

  return (
    <div className="min-h-screen bg-[#2B0F3A] flex flex-col">
      <ApiKeyModal 
        isOpen={isKeyModalOpen} 
        onClose={() => setKeyModalOpen(false)} 
        onSave={(k: string) => setHasKey(!!k)}
      />

      <nav className="sticky top-0 z-40 bg-[#2B0F3A]/90 backdrop-blur-md border-b border-[#4a2c5e]">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to="/"><Logo /></Link>
            <div className="hidden md:flex gap-2">
              <NavLink to="/">IMG EDITOR</NavLink>
              <NavLink to="/b-img-to-text">IMG TO TXT</NavLink>
              <NavLink to="/c-ai-pose">AI POSE</NavLink>
            </div>
          </div>

          <div className="flex items-center gap-4">
             <button 
                onClick={() => setKeyModalOpen(true)}
                className={`p-2 rounded-xl border flex items-center gap-2 font-bold text-sm transition-all ${
                  hasKey 
                  ? 'border-[#00F0FF] text-[#00F0FF] bg-[#00F0FF]/10' 
                  : 'border-red-500 text-red-500 bg-red-500/10 animate-pulse'
                }`}
             >
                <Key size={16} />
                {hasKey ? 'API KEY SET' : 'SET API KEY'}
             </button>
             
             <button className="md:hidden text-white" onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}>
                {isMobileMenuOpen ? <X /> : <Menu />}
             </button>
          </div>
        </div>
        
        {/* Mobile Nav */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-[#4a2c5e] bg-[#1e0b29] p-4 flex flex-col gap-4">
            <Link to="/" className="text-white font-bold" onClick={() => setMobileMenuOpen(false)}>IMG EDITOR</Link>
            <Link to="/b-img-to-text" className="text-white font-bold" onClick={() => setMobileMenuOpen(false)}>IMG TO TXT</Link>
            <Link to="/c-ai-pose" className="text-white font-bold" onClick={() => setMobileMenuOpen(false)}>AI POSE</Link>
          </div>
        )}
      </nav>

      <main className="flex-1 w-full max-w-[1200px] mx-auto p-4 md:p-8">
        {children}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<ImageEditor />} />
          <Route path="/b-img-to-text" element={<ImageToText />} />
          <Route path="/c-ai-pose" element={<AiPose />} />
          {/* Legacy route redirects if needed, but for now simple mapping */}
          <Route path="/a-img-editor" element={<ImageEditor />} />
        </Routes>
      </Layout>
    </Router>
  );
}