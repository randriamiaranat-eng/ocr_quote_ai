import React, { useCallback } from 'react';
import { UploadCloud, X, AlertCircle } from 'lucide-react';
import { UploadedImage } from '../types';

interface ImageUploaderProps {
  images: UploadedImage[];
  onImagesSelected: (files: File[]) => void;
  onRemoveImage: (id: string) => void;
  maxImages?: number;
}

export function ImageUploader({ images, onImagesSelected, onRemoveImage, maxImages = 10 }: ImageUploaderProps) {
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
      if (files.length > 0) {
        onImagesSelected(files);
      }
    },
    [onImagesSelected]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files).filter(file => file.type.startsWith('image/'));
      if (files.length > 0) {
        onImagesSelected(files);
      }
    }
  };

  const remainingSlots = maxImages - images.length;

  return (
    <div className="space-y-4">
      {images.length < maxImages && (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors cursor-pointer"
          onClick={() => document.getElementById('file-upload')?.click()}
        >
          <UploadCloud className="mx-auto h-12 w-12 text-slate-400 mb-4" />
          <p className="text-slate-600 font-medium">
            Glissez-déposez vos captures d'écran ici, ou cliquez pour sélectionner
          </p>
          <p className="text-sm text-slate-500 mt-2">
            PNG, JPG, JPEG (Max {maxImages} images, {remainingSlots} restantes)
          </p>
          <input
            id="file-upload"
            type="file"
            multiple
            accept="image/png, image/jpeg, image/jpg"
            className="hidden"
            onChange={handleFileInput}
          />
        </div>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {images.map((img) => (
            <div key={img.id} className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white shadow-sm">
              <img
                src={img.previewUrl}
                alt="Preview"
                className="w-full h-32 object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveImage(img.id);
                  }}
                  className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
                  title="Supprimer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {img.status === 'processing' && (
                <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                </div>
              )}
              {img.status === 'error' && (
                <div className="absolute inset-0 bg-red-500/10 flex flex-col items-center justify-center p-2 text-center">
                   <AlertCircle className="w-6 h-6 text-red-500 mb-1" />
                   <span className="text-xs text-red-600 font-medium line-clamp-2">{img.error || "Erreur"}</span>
                </div>
              )}
              {img.status === 'done' && (
                <div className="absolute bottom-2 right-2 bg-emerald-500 text-white text-xs px-2 py-1 rounded-md font-medium shadow-sm">
                  OK
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
