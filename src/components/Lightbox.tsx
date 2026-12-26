import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, Compass, X } from 'lucide-react';
import type { CameraPresetId, GalleryPhoto } from '../data/stallData';

interface LightboxProps {
  photos: GalleryPhoto[];
  index: number;
  onClose: () => void;
  onChangeIndex: (next: number) => void;
  onInspectIn3D: (preset: CameraPresetId) => void;
}

export const Lightbox: React.FC<LightboxProps> = ({
  photos,
  index,
  onClose,
  onChangeIndex,
  onInspectIn3D,
}) => {
  const photo = photos[index];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((index + 1) % photos.length);
      if (e.key === 'ArrowLeft') onChangeIndex((index - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [index, photos.length, onClose, onChangeIndex]);

  if (!photo) return null;

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      onClick={onClose}
    >
      <div className="lightbox-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="lightbox-img-wrap">
          <span className="lightbox-counter">
            {index + 1} / {photos.length}
          </span>
          <img src={photo.src} alt={photo.title} />
        </div>
        <div className="lightbox-footer">
          <div>
            <h3>{photo.title}</h3>
            <p>{photo.caption}</p>
          </div>
          <div className="lightbox-controls">
            <button
              type="button"
              className="btn-secondary lightbox-3d-btn"
              onClick={() => {
                onClose();
                onInspectIn3D(photo.cameraPreset);
              }}
            >
              <Compass size={15} />
              <span>View in 3D</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Previous photograph"
              onClick={() => onChangeIndex((index - 1 + photos.length) % photos.length)}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Next photograph"
              onClick={() => onChangeIndex((index + 1) % photos.length)}
            >
              <ChevronRight size={18} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Close gallery viewer"
              onClick={onClose}
            >
              <X size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
