
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Key, Menu, X, Mail, MessageCircle, Send } from 'lucide-react';
import ImageEditor from './pages/ImageEditor';
import ImageToText from './pages/ImageToText';
import AiPose from './pages/AiPose';
import { PrivacyPolicy, Terms, Disclaimer, CookiePolicy } from './pages/Legal';
import { ApiKeyModal } from './components/UI';
import { getStoredApiKey } from './services/geminiService';

// Logo Component - Text & Emoji Version
const Logo = () => (
  <div className="flex items-center select-none">
    <span className="text-[32px] mr-1.5 leading-none">🍌</span>
    <span className="text-white font-bold text-2xl mmk-header-text tracking-wide">MMK.Ai</span>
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

const Footer = () => (
  <footer className="bg-[#2B0F3A] border-t border-[#4a2c5e] mt-20 pt-12 pb-8">
    <div className="max-w-7xl mx-auto px-6">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
        
        {/* Col 1: Branding */}
        <div className="flex flex-col gap-4">
          <Logo />
          <p className="text-[#EDEDED] text-sm leading-relaxed">
            AI Tools for Editing, Prompting & Pose Generation.
          </p>
        </div>

        {/* Col 2: Menu */}
        <div className="flex flex-col gap-3">
          <h4 className="font-bold text-white mb-1">Menu</h4>
          <Link to="/" className="text-[#EDEDED] hover:text-[#00F0FF] hover:underline text-sm transition-colors">IMG Editor</Link>
          <Link to="/b-img-to-text" className="text-[#EDEDED] hover:text-[#00F0FF] hover:underline text-sm transition-colors">IMG to TXT</Link>
          <Link to="/c-ai-pose" className="text-[#EDEDED] hover:text-[#00F0FF] hover:underline text-sm transition-colors">AI Pose</Link>
        </div>

        {/* Col 3: Legal */}
        <div className="flex flex-col gap-3">
          <h4 className="font-bold text-white mb-1">Legal</h4>
          <Link to="/privacy" className="text-[#EDEDED] hover:text-[#00F0FF] hover:underline text-sm transition-colors">Privacy Policy</Link>
          <Link to="/terms" className="text-[#EDEDED] hover:text-[#00F0FF] hover:underline text-sm transition-colors">Terms & Conditions</Link>
          <Link to="/disclaimer" className="text-[#EDEDED] hover:text-[#00F0FF] hover:underline text-sm transition-colors">Disclaimer</Link>
          <Link to="/cookies" className="text-[#EDEDED] hover:text-[#00F0FF] hover:underline text-sm transition-colors">Cookie Policy</Link>
        </div>

        {/* Col 4: Contacts */}
        <div className="flex flex-col gap-3">
          <h4 className="font-bold text-white mb-1">Contacts</h4>
          <a href="mailto:aimemek27@gmail.com" className="flex items-center gap-2 text-[#EDEDED] hover:text-[#00F0FF] hover:underline text-sm transition-colors">
            <Mail size={16} /> aimemek27@gmail.com
          </a>
        </div>

        {/* Col 5: Social Media */}
        <div className="flex flex-col gap-3">
          <h4 className="font-bold text-white mb-1">Social Media</h4>
          <a href="https://whatsapp.com/channel/0029VbBWdG3EFeXoCJJozq2M" target="_blank" rel="noreferrer" className="flex items-start gap-2 text-[#EDEDED] hover:text-[#00F0FF] group text-sm transition-colors">
            <MessageCircle size={18} className="mt-0.5 shrink-0" />
            <div className="flex flex-col">
              <span className="font-semibold group-hover:underline">Gemini Prompt Gratis</span>
            </div>
          </a>
          <a href="https://t.me/promptaiid" target="_blank" rel="noreferrer" className="flex items-start gap-2 text-[#EDEDED] hover:text-[#00F0FF] group text-sm transition-colors">
            <Send size={18} className="mt-0.5 shrink-0" />
             <div className="flex flex-col">
              <span className="font-semibold group-hover:underline">Gemini Prompt AI</span>
            </div>
          </a>
        </div>
      </div>

      <div className="border-t border-[#4a2c5e] pt-8 text-center">
        <p className="text-[#BFBFBF] text-xs">
          © 2025 MMK.AI. All rights reserved.
        </p>
      </div>
    </div>
  </footer>
);

const Layout = ({ children }: { children?: React.ReactNode }) => {
  const [isKeyModalOpen, setKeyModalOpen] = useState(false);
  const [hasKey, setHasKey] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setHasKey(!!getStoredApiKey());
  }, []);

  return (
    <div className="min-h-screen bg-[#2B0F3A] flex flex-col font-sans">
      <ApiKeyModal 
        isOpen={isKeyModalOpen} 
        onClose={() => setKeyModalOpen(false)} 
        onSave={(k: string) => setHasKey(!!k)}
      />

      <nav className="sticky top-0 z-40 bg-[#2B0F3A]/90 backdrop-blur-md border-b border-[#4a2c5e]">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center hover:opacity-90 transition-opacity">
              <Logo />
            </Link>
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

      <Footer />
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
          
          {/* Legal Pages */}
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/disclaimer" element={<Disclaimer />} />
          <Route path="/cookies" element={<CookiePolicy />} />

          {/* Legacy route redirects if needed */}
          <Route path="/a-img-editor" element={<ImageEditor />} />
        </Routes>
      </Layout>
    </Router>
  );
}
