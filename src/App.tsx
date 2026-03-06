import React, { useState } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { fileToBase64 } from './utils/fileToBase64';
import { generateArtwork } from './services/providers';
import { SettingsModal } from './components/SettingsModal';
import { AuthButton } from './components/AuthButton';
import { HistoryPanel } from './components/HistoryPanel';
import { saveGeneration, uploadGeneratedImage } from './firebase/history';
import { useAuth } from './hooks/useAuth';
import {
  Sparkles, Download, Loader2, Image as ImageIcon,
  Palette, User, Calendar, Settings, Clock,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function MainApp() {
  const { user } = useAuth();

  const [individualImages, setIndividualImages] = useState<{url: string, file: File}[]>([]);
  const [referenceImages, setReferenceImages]   = useState<{url: string, file: File}[]>([]);

  const [provider, setProvider]     = useState('Pollinations');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen]   = useState(false);

  const [style, setStyle]           = useState('Caricature');
  const [customStyle, setCustomStyle] = useState('');
  const [eventType, setEventType]   = useState('Work Anniversary');
  const [customEvent, setCustomEvent] = useState('');
  const [name, setName]             = useState('');
  const [role, setRole]             = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError]           = useState<string | null>(null);
  const [isSaving, setIsSaving]     = useState(false);

  const handleGenerate = async () => {
    if (individualImages.length === 0) {
      setError('Please upload at least one image of the individual.');
      return;
    }
    if (!name || !role) {
      setError("Please provide the person's name and role.");
      return;
    }

    setError(null);
    setIsGenerating(true);
    setGeneratedImage(null);

    try {
      const individualBase64 = await Promise.all(individualImages.map(img => fileToBase64(img.file)));
      const referenceBase64  = await Promise.all(referenceImages.map(img => fileToBase64(img.file)));

      const finalStyle = style === 'Custom' ? customStyle : style;
      const finalEvent = eventType === 'Custom' ? customEvent : eventType;

      const result = await generateArtwork({
        individualImages: individualBase64,
        referenceImages: referenceBase64,
        style: finalStyle,
        eventType: finalEvent,
        name,
        role,
        aspectRatio,
        provider,
      });

      setGeneratedImage(result);

      // Auto-save to Firebase if user is signed in
      if (user) {
        setIsSaving(true);
        try {
          const permanentUrl = await uploadGeneratedImage(user.uid, result, `${name}_${finalStyle}`);
          await saveGeneration({
            userId: user.uid,
            name,
            role,
            style: finalStyle,
            eventType: finalEvent,
            provider,
            imageUrl: permanentUrl,
          });
        } catch (saveErr) {
          console.warn('Could not save to history:', saveErr);
        } finally {
          setIsSaving(false);
        }
      }
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes('403') || err.status === 'PERMISSION_DENIED') {
        setError(
          'Permission Denied (403). The API key does not have access to this model. ' +
          'Try switching to Pollinations or Puter — both are completely free with no API key needed.'
        );
      } else {
        setError(err.message || 'Failed to generate image. Please try again.');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-indigo-500/30 pb-20">
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <HistoryPanel
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onSelect={setGeneratedImage}
      />

      <div className="max-w-6xl mx-auto px-4 py-12">
        <header className="mb-12 text-center relative">
          {/* Right controls */}
          <div className="absolute right-0 top-0 flex items-center gap-2">
            {user && (
              <button
                onClick={() => setIsHistoryOpen(true)}
                className="p-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-2xl transition-colors text-zinc-400 hover:text-white"
                title="Generation History"
              >
                <Clock className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-2xl transition-colors text-zinc-400 hover:text-white"
              title="API Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
            <AuthButton />
          </div>

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center justify-center p-3 bg-indigo-500/10 rounded-2xl mb-6 border border-indigo-500/20"
          >
            <Sparkles className="w-8 h-8 text-indigo-400" />
          </motion.div>
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold tracking-tight mb-4"
          >
            Event <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Caricature</span> Studio
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-zinc-400 max-w-2xl mx-auto text-lg"
          >
            Transform photos into personalized artwork for birthdays, work anniversaries, and special events.
          </motion.p>
          {user && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-emerald-400 text-sm mt-2"
            >
              ✦ Signed in — generations are saved automatically
            </motion.p>
          )}
        </header>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Form Section */}
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-3xl p-6 shadow-xl">
              <h2 className="text-lg font-semibold mb-6 flex items-center text-zinc-100">
                <div className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center mr-3 border border-indigo-500/20">
                  <User className="w-4 h-4" />
                </div>
                Subject Photos
              </h2>
              <ImageUploader
                label="Individual's Photos *"
                description="Upload 1-5 clear photos of the person's face."
                images={individualImages}
                onChange={setIndividualImages}
                maxImages={5}
              />
            </div>

            <div className="bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-3xl p-6 shadow-xl">
              <h2 className="text-lg font-semibold mb-6 flex items-center text-zinc-100">
                <div className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center mr-3 border border-purple-500/20">
                  <Palette className="w-4 h-4" />
                </div>
                Style & Theme
              </h2>
              <div className="space-y-6">
                <ImageUploader
                  label="Reference Style (Optional)"
                  description="Upload an image to guide the artistic style or theme."
                  images={referenceImages}
                  onChange={setReferenceImages}
                  maxImages={2}
                />

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">AI Provider</label>
                    <select
                      value={provider}
                      onChange={e => setProvider(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all appearance-none"
                    >
                      <option value="Pollinations">Pollinations ✦ FREE</option>
                      <option value="Puter">Puter ✦ FREE</option>
                      <option value="Gemini">Gemini (API Key)</option>
                      <option value="OpenAI">OpenAI (API Key)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">Art Style</label>
                    <select
                      value={style}
                      onChange={e => setStyle(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all appearance-none"
                    >
                      <option>Caricature</option>
                      <option>Anime</option>
                      <option>Realistic</option>
                      <option>3D Render</option>
                      <option>Watercolor</option>
                      <option>Comic Book</option>
                      <option>Custom</option>
                    </select>
                  </div>
                </div>

                {style === 'Custom' && (
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">Custom Style</label>
                    <input
                      type="text"
                      value={customStyle}
                      onChange={e => setCustomStyle(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                      placeholder="e.g. Cyberpunk"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-3xl p-6 shadow-xl">
              <h2 className="text-lg font-semibold mb-6 flex items-center text-zinc-100">
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mr-3 border border-emerald-500/20">
                  <Calendar className="w-4 h-4" />
                </div>
                Event Details
              </h2>
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">Name *</label>
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                      placeholder="Jane Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">Role *</label>
                    <input
                      type="text"
                      value={role}
                      onChange={e => setRole(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                      placeholder="Senior Engineer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">Event Type</label>
                    <select
                      value={eventType}
                      onChange={e => setEventType(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all appearance-none"
                    >
                      <option>Work Anniversary</option>
                      <option>Birthday</option>
                      <option>Farewell</option>
                      <option>Promotion</option>
                      <option>Custom</option>
                    </select>
                  </div>
                  {eventType === 'Custom' && (
                    <div>
                      <label className="block text-sm font-medium text-zinc-300 mb-1.5">Custom Event</label>
                      <input
                        type="text"
                        value={customEvent}
                        onChange={e => setCustomEvent(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                        placeholder="e.g. Retirement"
                      />
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  <label className="block text-sm font-medium text-zinc-300 mb-2">Aspect Ratio</label>
                  <div className="flex flex-wrap gap-2">
                    {['1:1', '2:3', '3:2', '3:4', '4:3', '9:16', '16:9', '21:9'].map(ratio => (
                      <button
                        key={ratio}
                        onClick={() => setAspectRatio(ratio)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                          aspectRatio === ratio
                            ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 ring-1 ring-indigo-400'
                            : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:bg-zinc-800 hover:text-white'
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm flex items-center"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 mr-2 flex-shrink-0"></div>
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 text-white font-semibold py-4 px-6 rounded-2xl shadow-xl shadow-indigo-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-lg group"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-6 h-6 mr-2 animate-spin" />
                  Generating Masterpiece...
                </>
              ) : (
                <>
                  <Sparkles className="w-6 h-6 mr-2 group-hover:scale-110 transition-transform" />
                  Generate Artwork
                </>
              )}
            </button>
          </motion.div>

          {/* Output Section */}
          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-7"
          >
            <div className="bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-3xl p-6 shadow-xl h-full min-h-[600px] flex flex-col sticky top-6">
              <h2 className="text-lg font-semibold mb-6 flex items-center text-zinc-100">
                <div className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center mr-3 border border-blue-500/20">
                  <ImageIcon className="w-4 h-4" />
                </div>
                Result
                {isSaving && (
                  <span className="ml-auto text-xs text-emerald-400 flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin" /> Saving to history...
                  </span>
                )}
              </h2>

              <div className="flex-1 bg-zinc-950 rounded-2xl border border-zinc-800/50 overflow-hidden relative flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {isGenerating ? (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-sm z-10"
                    >
                      <div className="relative w-20 h-20 mb-6">
                        <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
                        <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-indigo-400 animate-pulse" />
                      </div>
                      <p className="text-indigo-400 font-medium text-lg animate-pulse">Painting your vision...</p>
                      <p className="text-zinc-500 text-sm mt-2">This usually takes 10–30 seconds</p>
                    </motion.div>
                  ) : generatedImage ? (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="w-full h-full flex items-center justify-center p-4"
                    >
                      <img
                        src={generatedImage}
                        alt="Generated Artwork"
                        className="max-w-full max-h-full object-contain rounded-xl shadow-2xl ring-1 ring-white/10"
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center p-8"
                    >
                      <div className="w-24 h-24 bg-zinc-900/50 rounded-full flex items-center justify-center mx-auto mb-6 border border-zinc-800 border-dashed">
                        <ImageIcon className="w-10 h-10 text-zinc-700" />
                      </div>
                      <p className="text-zinc-400 font-medium mb-2">Your generated artwork will appear here</p>
                      <p className="text-zinc-600 text-sm max-w-sm mx-auto">
                        Upload photos, fill in the details, and click generate to create a unique piece of art.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {generatedImage && !isGenerating && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 flex justify-end"
                >
                  <a
                    href={generatedImage}
                    download={`${name.replace(/\s+/g, '_')}_${eventType.replace(/\s+/g, '_')}.png`}
                    className="bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3 px-6 rounded-xl transition-colors flex items-center shadow-lg"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Download High-Res
                  </a>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return <MainApp />;
}
