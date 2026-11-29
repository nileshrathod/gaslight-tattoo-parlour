import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
  Info,
} from 'lucide-react';
import { ArtistProfile, ArtworkItem } from '../types/studio';
import { useResolvedMediaUrl } from '../hooks/useResolvedMediaUrl';

interface ArtworkLightboxProps {
  artworks: ArtworkItem[];
  currentIndex: number | null;
  artists: ArtistProfile[];
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;

export function ArtworkLightbox({
  artworks,
  currentIndex,
  artists,
  onClose,
  onChangeIndex,
  triggerRef,
}: ArtworkLightboxProps) {
  const isOpen = currentIndex !== null && currentIndex >= 0 && currentIndex < artworks.length;
  const current = isOpen ? artworks[currentIndex] : null;
  const artist = current ? artists.find((a) => a.id === current.artistId) : undefined;

  // Always resolve the original high-res image (mediaId), never the downscaled thumbnail
  const { src: fullResSrc, loading: blobLoading } = useResolvedMediaUrl(
    current?.imageUrl,
    current?.mediaId
  );

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [showInfo, setShowInfo] = useState(true);
  const [imgLoaded, setImgLoaded] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastTapRef = useRef<number>(0);

  const resetTransform = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    resetTransform();
    setImgLoaded(false);
  }, [currentIndex, resetTransform]);

  const goPrev = useCallback(() => {
    if (!isOpen || artworks.length <= 1) return;
    onChangeIndex((currentIndex! - 1 + artworks.length) % artworks.length);
  }, [isOpen, artworks.length, currentIndex, onChangeIndex]);

  const goNext = useCallback(() => {
    if (!isOpen || artworks.length <= 1) return;
    onChangeIndex((currentIndex! + 1) % artworks.length);
  }, [isOpen, artworks.length, currentIndex, onChangeIndex]);

  const adjustZoom = useCallback((delta: number) => {
    setZoom((prev) => {
      const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number((prev + delta).toFixed(2))));
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  }, []);

  // Lock background scroll & restore focus on close
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    const prevActive = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';

    // Focus close button for immediate keyboard accessibility
    window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        adjustZoom(0.5);
      } else if (e.key === '-') {
        e.preventDefault();
        adjustZoom(-0.5);
      } else if (e.key === '0') {
        e.preventDefault();
        resetTransform();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      const restoreTarget = triggerRef?.current || prevActive;
      if (restoreTarget && typeof restoreTarget.focus === 'function') {
        restoreTarget.focus();
      }
    };
  }, [isOpen, onClose, goPrev, goNext, adjustZoom, resetTransform, triggerRef]);

  if (!isOpen || !current) return null;

  const handleWheel: React.WheelEventHandler<HTMLDivElement> = (e) => {
    e.preventDefault();
    const step = e.deltaY < 0 ? 0.3 : -0.3;
    adjustZoom(step);
  };

  const handlePointerDown: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (e.pointerType === 'touch') return; // Handled by dedicated touch listeners for pinch + swipe
    if (zoom > 1) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsDragging(true);
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: pan.x,
        panY: pan.y,
      };
    }
  };

  const handlePointerMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({
      x: dragStartRef.current.panX + dx,
      y: dragStartRef.current.panY + dy,
    });
  };

  const handlePointerUp: React.PointerEventHandler<HTMLDivElement> = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleDoubleClick = () => {
    if (zoom > 1) {
      resetTransform();
    } else {
      setZoom(2.25);
    }
  };

  const getTouchDistance = (touches: React.TouchList) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  };

  const handleTouchStart: React.TouchEventHandler<HTMLDivElement> = (e) => {
    if (e.touches.length === 2) {
      pinchStartRef.current = {
        dist: getTouchDistance(e.touches),
        zoom,
      };
      swipeStartRef.current = null;
      return;
    }

    if (e.touches.length === 1) {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        handleDoubleClick();
        lastTapRef.current = 0;
        return;
      }
      lastTapRef.current = now;

      const t = e.touches[0];
      if (zoom > 1) {
        setIsDragging(true);
        dragStartRef.current = { x: t.clientX, y: t.clientY, panX: pan.x, panY: pan.y };
      } else {
        swipeStartRef.current = { x: t.clientX, y: t.clientY };
      }
    }
  };

  const handleTouchMove: React.TouchEventHandler<HTMLDivElement> = (e) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      const currentDist = getTouchDistance(e.touches);
      const ratio = currentDist / pinchStartRef.current.dist;
      const nextZoom = Math.min(
        MAX_ZOOM,
        Math.max(MIN_ZOOM, Number((pinchStartRef.current.zoom * ratio).toFixed(2)))
      );
      setZoom(nextZoom);
      if (nextZoom <= 1) setPan({ x: 0, y: 0 });
      return;
    }

    if (e.touches.length === 1 && isDragging && dragStartRef.current && zoom > 1) {
      const t = e.touches[0];
      setPan({
        x: dragStartRef.current.panX + (t.clientX - dragStartRef.current.x),
        y: dragStartRef.current.panY + (t.clientY - dragStartRef.current.y),
      });
    }
  };

  const handleTouchEnd: React.TouchEventHandler<HTMLDivElement> = (e) => {
    if (e.touches.length < 2) {
      pinchStartRef.current = null;
    }
    if (swipeStartRef.current && e.changedTouches.length === 1 && zoom <= 1) {
      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      const dx = endX - swipeStartRef.current.x;
      const dy = endY - swipeStartRef.current.y;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) goNext();
        else goPrev();
      }
    }
    swipeStartRef.current = null;
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const paddedIndex = String(currentIndex! + 1).padStart(2, '0');
  const paddedTotal = String(artworks.length).padStart(2, '0');

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Artwork viewer: ${current.title}`}
      className="fixed inset-0 z-[80] flex flex-col bg-[#080808]/97 text-[#F3F1EC] backdrop-blur-md select-none"
    >
      {/* Top Toolbar */}
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 h-16 border-b border-white/10 shrink-0 safe-top">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-mono text-xs text-[#A39C91] tabular-nums shrink-0">
            {paddedIndex} / {paddedTotal}
          </span>
          <span className="text-white/20" aria-hidden="true">
            ·
          </span>
          <h2 className="font-serif text-lg sm:text-xl text-[#F3F1EC] truncate">
            {current.title}
          </h2>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => adjustZoom(-0.5)}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out"
            title="Zoom out (-)"
            className="w-10 h-10 inline-flex items-center justify-center text-[#D8D3C8] hover:text-white hover:bg-white/10 disabled:opacity-35 transition-colors"
          >
            <ZoomOut className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>

          <span
            className="hidden sm:inline-block min-w-[50px] text-center font-mono text-xs text-[#C8C1B5] tabular-nums"
            aria-live="polite"
          >
            {Math.round(zoom * 100)}%
          </span>

          <button
            type="button"
            onClick={() => adjustZoom(0.5)}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            title="Zoom in (+)"
            className="w-10 h-10 inline-flex items-center justify-center text-[#D8D3C8] hover:text-white hover:bg-white/10 disabled:opacity-35 transition-colors"
          >
            <ZoomIn className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={resetTransform}
            disabled={zoom === 1 && pan.x === 0 && pan.y === 0}
            aria-label="Fit image to screen"
            title="Fit image (0)"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 h-10 text-xs font-medium text-[#D8D3C8] hover:text-white hover:bg-white/10 disabled:opacity-35 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Fit
          </button>

          <button
            type="button"
            onClick={() => setZoom(zoom > 1 ? 1 : 2)}
            aria-label={zoom > 1 ? 'Reset zoom to fit screen' : 'Inspect at 200% magnification'}
            title="Toggle magnification"
            className="hidden md:inline-flex w-10 h-10 items-center justify-center text-[#D8D3C8] hover:text-white hover:bg-white/10 transition-colors"
          >
            <Maximize2 className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setShowInfo((s) => !s)}
            aria-label={showInfo ? 'Hide artwork details' : 'Show artwork details'}
            aria-pressed={showInfo}
            title="Toggle artwork details"
            className={`w-10 h-10 inline-flex items-center justify-center transition-colors ${
              showInfo ? 'text-[#C8A468] bg-white/10' : 'text-[#D8D3C8] hover:bg-white/10'
            }`}
          >
            <Info className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>

          <div className="w-px h-5 bg-white/15 mx-1" aria-hidden="true" />

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close artwork viewer"
            title="Close (Esc)"
            className="w-10 h-10 inline-flex items-center justify-center text-[#F3F1EC] hover:bg-white/15 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div
        className={`relative flex-1 overflow-hidden flex items-center justify-center touch-none ${
          zoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
        }`}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={handleDoubleClick}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Previous / Next Buttons */}
        {artworks.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous artwork"
              className="absolute left-3 sm:left-5 z-20 w-11 h-11 sm:w-12 sm:h-12 inline-flex items-center justify-center bg-black/55 hover:bg-black/85 border border-white/15 text-[#F3F1EC] transition-colors"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next artwork"
              className="absolute right-3 sm:right-5 z-20 w-11 h-11 sm:w-12 sm:h-12 inline-flex items-center justify-center bg-black/55 hover:bg-black/85 border border-white/15 text-[#F3F1EC] transition-colors"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Artwork Image */}
        <div
          className="relative flex items-center justify-center w-full h-full p-4 sm:p-8 md:p-12"
          onClick={(e) => {
            if (e.target === e.currentTarget && zoom === 1) {
              onClose();
            }
          }}
        >
          {blobLoading ? (
            <div className="w-72 h-72 bg-white/5 animate-pulse" aria-busy="true" />
          ) : fullResSrc ? (
            <img
              src={fullResSrc}
              alt={`${current.title} — ${current.category}`}
              referrerPolicy="no-referrer"
              draggable={false}
              onLoad={() => setImgLoaded(true)}
              onClick={(e) => {
                e.stopPropagation();
                if (zoom === 1) setZoom(2);
              }}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transition: isDragging ? 'none' : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className={`max-w-full max-h-full object-contain will-change-transform select-none ${
                imgLoaded ? 'opacity-100' : 'opacity-0'
              } transition-opacity duration-200`}
            />
          ) : (
            <div className="p-8 border border-white/15 text-center text-sm text-[#A39C91]">
              Full-resolution artwork could not be loaded.
            </div>
          )}
        </div>

        {/* Zoom Hint */}
        {zoom === 1 && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 hidden md:block text-[11px] font-mono text-white/45 bg-black/45 px-3 py-1">
            Click or scroll to zoom · Drag to pan · Arrow keys to navigate
          </div>
        )}
      </div>

      {/* Bottom Metadata Panel */}
      {showInfo && (
        <div className="border-t border-white/10 bg-[#0D0D0D]/95 px-4 sm:px-6 lg:px-10 py-4 shrink-0 safe-bottom">
          <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#A39C91]">
                <span className="text-[#C8A468] font-medium">{current.category}</span>
                {artist && (
                  <>
                    <span aria-hidden="true">·</span>
                    <Link
                      to={`/artists/${artist.slug}`}
                      onClick={onClose}
                      className="text-[#E5E0D6] hover:text-[#C8A468] underline underline-offset-4 transition-colors"
                    >
                      {artist.name}
                    </Link>
                  </>
                )}
                {current.placement && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{current.placement}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {current.width} × {current.height}px
                </span>
              </div>
              {current.caption && (
                <p className="text-sm text-[#D6D0C5] leading-relaxed max-w-3xl">
                  {current.caption}
                </p>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                to={`/contact?artist=${encodeURIComponent(
                  artist?.name || ''
                )}&ref=${encodeURIComponent(current.title)}`}
                onClick={onClose}
                className="px-4 py-2 text-xs sm:text-sm font-medium bg-[#F3F1EC] text-[#0A0A0A] hover:bg-[#C8A468] transition-colors whitespace-nowrap"
              >
                Enquire About Similar Work
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
