import React, { useCallback } from 'react';
import { Upload, X } from 'lucide-react';

interface ImageUploaderProps {
  images: { url: string; file: File }[];
  onChange: (images: { url: string; file: File }[]) => void;
  maxImages?: number;
  label: string;
  description?: string;
}

export function ImageUploader({ images, onChange, maxImages = 5, label, description }: ImageUploaderProps) {
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    addFiles(files);
  }, [images]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files).filter(f => f.type.startsWith('image/'));
      addFiles(files);
    }
  };

  const addFiles = (files: File[]) => {
    const newImages = files.map(file => ({
      url: URL.createObjectURL(file),
      file
    }));
    onChange([...images, ...newImages].slice(0, maxImages));
  };

  const removeImage = (index: number) => {
    const newImages = [...images];
    URL.revokeObjectURL(newImages[index].url);
    newImages.splice(index, 1);
    onChange(newImages);
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-zinc-200">{label}</label>
      {description && <p className="text-xs text-zinc-400">{description}</p>}
      
      <div 
        className="border-2 border-dashed border-zinc-700 rounded-2xl p-4 hover:border-indigo-500/50 transition-colors bg-zinc-900/50"
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        {images.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-2">
            {images.map((img, idx) => (
              <div key={idx} className="relative aspect-square rounded-xl overflow-hidden group border border-zinc-800">
                <img src={img.url} alt={`Upload ${idx}`} className="w-full h-full object-cover" />
                <button 
                  onClick={() => removeImage(idx)}
                  className="absolute top-1.5 right-1.5 bg-black/70 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            {images.length < maxImages && (
              <label className="aspect-square rounded-xl border-2 border-dashed border-zinc-700 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500/50 hover:bg-zinc-800/50 transition-colors">
                <Upload className="w-5 h-5 text-zinc-500 mb-1.5" />
                <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider">Add</span>
                <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
              </label>
            )}
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center py-8 cursor-pointer group">
            <div className="w-12 h-12 bg-zinc-800 group-hover:bg-zinc-700 rounded-full flex items-center justify-center mb-3 transition-colors">
              <Upload className="w-5 h-5 text-indigo-400" />
            </div>
            <span className="text-sm font-medium text-zinc-300">Click or drag images here</span>
            <span className="text-xs text-zinc-500 mt-1">Supports JPG, PNG (Max {maxImages})</span>
            <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
          </label>
        )}
      </div>
    </div>
  );
}
