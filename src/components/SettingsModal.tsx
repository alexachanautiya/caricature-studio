import React, { useState, useEffect } from 'react';
import { X, Save, Key, AlertCircle, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

export function SettingsModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const [openAIKey, setOpenAIKey] = useState('');
  const [openAIModel, setOpenAIModel] = useState('dall-e-3');
  const [geminiKey, setGeminiKey] = useState('');

  useEffect(() => {
    if (isOpen) {
      setOpenAIKey(localStorage.getItem('openai_key') || '');
      setOpenAIModel(localStorage.getItem('openai_model') || 'dall-e-3');
      setGeminiKey(localStorage.getItem('gemini_key') || '');
    }
  }, [isOpen]);

  const handleSave = () => {
    localStorage.setItem('openai_key', openAIKey);
    localStorage.setItem('openai_model', openAIModel);
    localStorage.setItem('gemini_key', geminiKey);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-white flex items-center">
            <Key className="w-5 h-5 mr-2 text-indigo-400" />
            Settings
          </h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Free providers banner */}
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 mb-6 flex items-start">
          <Sparkles className="w-5 h-5 text-emerald-400 mr-3 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-emerald-300 mb-1">Free Providers — No Key Needed!</p>
            <p className="text-xs text-emerald-200/80">
              <strong>Pollinations</strong> and <strong>Puter</strong> are completely free. Just select them from the provider dropdown and generate — no account or credit card required.
            </p>
          </div>
        </div>

        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-6 flex items-start">
          <AlertCircle className="w-5 h-5 text-blue-400 mr-3 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-blue-200">
            <strong>Optional:</strong> API keys below are only needed for Gemini or OpenAI providers. Keys are stored locally in your browser only.
          </p>
        </div>

        <div className="space-y-5">
          {/* Gemini */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Gemini API Key <span className="text-zinc-500 font-normal">(optional)</span></label>
            <input
              type="password"
              value={geminiKey}
              onChange={e => setGeminiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
            />
            <p className="text-xs text-zinc-500 mt-1">Required only if using the Gemini provider.</p>
          </div>

          <hr className="border-zinc-800" />

          {/* OpenAI */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">OpenAI API Key <span className="text-zinc-500 font-normal">(optional)</span></label>
            <input
              type="password"
              value={openAIKey}
              onChange={e => setOpenAIKey(e.target.value)}
              placeholder="sk-..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">OpenAI Image Model</label>
            <select
              value={openAIModel}
              onChange={e => setOpenAIModel(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all appearance-none"
            >
              <option value="dall-e-3">DALL-E 3 (High Quality)</option>
              <option value="dall-e-2">DALL-E 2 (Cheaper)</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="w-full mt-8 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-4 rounded-xl transition-colors flex items-center justify-center"
        >
          <Save className="w-5 h-5 mr-2" />
          Save Settings
        </button>
      </motion.div>
    </div>
  );
}
