import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Film,
  Link2,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import { ALL_ARTWORK_CATEGORIES } from '../../data/seedData';
import { ArtworkCategory, MediaVideoItem } from '../../types/studio';
import {
  formatFileSize,
  parseMediaUrl,
  processUploadedImage,
  storageAdapter,
  validateImageFile,
  validateVideoFile,
} from '../../services/storageAdapter';
import { VideoEmbedCard } from '../../components/VideoEmbedCard';

interface QueuedUpload {
  id: string;
  file: File;
  previewUrl: string;
  title: string;
  caption: string;
  placement: string;
  category: ArtworkCategory;
  artistId: string;
  galleryIds: string[];
  duplicateWarning: boolean;
  error?: string;
  progress: number;
  status: 'queued' | 'uploading' | 'done' | 'error';
}

export function AdminMediaPage() {
  const { state, addArtwork, addVideo, deleteVideo, addToast } = useStudio();

  // Multi-image upload state
  const [queue, setQueue] = useState<QueuedUpload[]>([]);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [batchCategory, setBatchCategory] = useState<ArtworkCategory>('Black & Grey');
  const [batchArtistId, setBatchArtistId] = useState<string>(state.artists[0]?.id || '');
  const [batchGalleryId, setBatchGalleryId] = useState<string>(state.galleries[0]?.id || '');
  const [isCommitting, setIsCommitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Video & Social URL state
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoCaption, setVideoCaption] = useState('');
  const [videoCategory, setVideoCategory] = useState<ArtworkCategory | 'Studio'>('Studio');
  const [videoGalleryIds, setVideoGalleryIds] = useState<string[]>(
    state.galleries[0] ? [state.galleries[0].id] : []
  );
  const [videoUploadError, setVideoUploadError] = useState<string | null>(null);

  const parsedUrl = videoUrlInput.trim() ? parseMediaUrl(videoUrlInput) : null;

  const enqueueFiles = (files: FileList | File[]) => {
    const existingKeys = new Set(
      state.artworks.map((a) => `${a.fileName.toLowerCase()}::${a.fileSizeBytes ?? ''}`)
    );
    queue.forEach((q) => existingKeys.add(`${q.file.name.toLowerCase()}::${q.file.size}`));

    const additions: QueuedUpload[] = Array.from(files).map((file) => {
      const validationError = validateImageFile(file);
      const dupByName =
        existingKeys.has(`${file.name.toLowerCase()}::${file.size}`) ||
        state.artworks.some((a) => a.fileName.toLowerCase() === file.name.toLowerCase());
      const cleanTitle = file.name
        .replace(/\.[^/.]+$/, '')
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase());

      return {
        id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: validationError ? '' : URL.createObjectURL(file),
        title: cleanTitle,
        caption: '',
        placement: '',
        category: batchCategory,
        artistId: batchArtistId || state.artists[0]?.id || '',
        galleryIds: batchGalleryId ? [batchGalleryId] : [],
        duplicateWarning: dupByName,
        error: validationError || undefined,
        progress: 0,
        status: validationError ? 'error' : 'queued',
      };
    });

    setQueue((prev) => [...prev, ...additions]);
  };

  const removeQueued = (id: string) => {
    setQueue((prev) => {
      const target = prev.find((q) => q.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((q) => q.id !== id);
    });
  };

  const applyBatchDefaultsToQueue = () => {
    setQueue((prev) =>
      prev.map((item) => ({
        ...item,
        category: batchCategory,
        artistId: batchArtistId || item.artistId,
        galleryIds: batchGalleryId ? [batchGalleryId] : item.galleryIds,
      }))
    );
    addToast({ type: 'info', title: 'Batch defaults applied to queued files' });
  };

  const handleUploadAll = async () => {
    const validItems = queue.filter((q) => q.status === 'queued');
    if (validItems.length === 0) return;

    setIsCommitting(true);
    let successCount = 0;

    for (const item of validItems) {
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: 'uploading', progress: 25 } : q))
      );

      try {
        const processed = await processUploadedImage(item.file);
        setQueue((prev) =>
          prev.map((q) => (q.id === item.id ? { ...q, progress: 65 } : q))
        );

        const mediaId = `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const thumbMediaId = `thumb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

        await storageAdapter.saveMediaBlob({
          id: mediaId,
          blob: item.file,
          fileName: item.file.name,
          mimeType: item.file.type,
          size: item.file.size,
          width: processed.width,
          height: processed.height,
          createdAt: new Date().toISOString(),
        });

        await storageAdapter.saveMediaBlob({
          id: thumbMediaId,
          blob: processed.thumbnailBlob,
          fileName: `thumb-${item.file.name}`,
          mimeType: processed.thumbnailBlob.type || 'image/webp',
          size: processed.thumbnailBlob.size,
          createdAt: new Date().toISOString(),
        });

        addArtwork({
          title: item.title.trim() || item.file.name,
          caption: item.caption.trim(),
          category: item.category,
          artistId: item.artistId,
          galleryIds: item.galleryIds,
          placement: item.placement.trim() || undefined,
          imageUrl: '',
          mediaId,
          thumbMediaId,
          width: processed.width,
          height: processed.height,
          aspectHint: processed.aspectHint,
          featured: false,
          status: 'published',
          sortOrder: state.artworks.length + successCount + 1,
          fileName: item.file.name,
          fileSizeBytes: item.file.size,
          sourceAttribution: 'Uploaded to local browser storage (IndexedDB demo)',
          assetStatus: 'studio-uploaded',
        });

        setQueue((prev) =>
          prev.map((q) => (q.id === item.id ? { ...q, status: 'done', progress: 100 } : q))
        );
        successCount += 1;
      } catch (err) {
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? {
                  ...q,
                  status: 'error',
                  error: err instanceof Error ? err.message : 'Failed to process image.',
                }
              : q
          )
        );
      }
    }

    setIsCommitting(false);
    if (successCount > 0) {
      addToast({
        type: 'success',
        title: `Saved ${successCount} ${successCount === 1 ? 'image' : 'images'} to local demo storage`,
        description:
          'Original full-resolution files and optimized thumbnails are now live in the gallery.',
      });
    }
  };

  const handleAddSocialVideo = (e: React.FormEvent) => {
    e.preventDefault();
    const result = parseMediaUrl(videoUrlInput);
    if (!result.valid) {
      setVideoUploadError(result.error || 'Please enter a valid supported URL.');
      return;
    }
    setVideoUploadError(null);
    addVideo({
      title: videoTitle.trim() || `${result.platform.toUpperCase()} Studio Media`,
      caption: videoCaption.trim(),
      platform: result.platform,
      sourceUrl: result.normalizedUrl,
      embedUrl: result.embedUrl,
      category: videoCategory,
      galleryIds: videoGalleryIds,
      status: 'published',
      embedNote: result.note,
    });
    setVideoUrlInput('');
    setVideoTitle('');
    setVideoCaption('');
  };

  const handleDirectVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateVideoFile(file);
    if (err) {
      setVideoUploadError(err);
      e.target.value = '';
      return;
    }
    setVideoUploadError(null);
    try {
      const mediaId = `video-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await storageAdapter.saveMediaBlob({
        id: mediaId,
        blob: file,
        fileName: file.name,
        mimeType: file.type,
        size: file.size,
        createdAt: new Date().toISOString(),
      });
      addVideo({
        title: videoTitle.trim() || file.name.replace(/\.[^/.]+$/, ''),
        caption: videoCaption.trim() || 'Direct video file stored locally in IndexedDB.',
        platform: 'uploaded-file',
        sourceUrl: '',
        mediaId,
        category: videoCategory,
        galleryIds: videoGalleryIds,
        status: 'published',
        embedNote: 'Direct HTML5 video stored in local browser demo storage (IndexedDB).',
      });
      setVideoTitle('');
      setVideoCaption('');
    } catch (error) {
      setVideoUploadError(
        error instanceof Error ? error.message : 'Unable to save video file locally.'
      );
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-12">
      <div className="pb-6 border-b border-[#E2DDD4] dark:border-[#1E1E1E]">
        <p className="text-xs font-medium text-[#8C6A34] dark:text-[#C8A468]">Media Ingestion</p>
        <h1 className="font-serif text-3xl sm:text-5xl mt-1">
          Image Upload &amp; Video / Social Manager
        </h1>
      </div>

      {/* SECTION 1: MULTI-IMAGE UPLOAD MANAGER */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl sm:text-3xl">Multi-Image Artwork Uploader</h2>
          <p className="text-sm text-[#5C564D] dark:text-[#A39C91]">
            Supports JPEG, PNG, WebP, and AVIF (up to 18 MB each). Original full-resolution artwork is preserved untouched in local IndexedDB while an optimized display thumbnail is generated for grids.
          </p>
        </div>

        {/* Batch Defaults */}
        <div className="p-4 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212] grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-medium mb-1">Default Category</label>
            <select
              value={batchCategory}
              onChange={(e) => setBatchCategory(e.target.value as ArtworkCategory)}
              className="w-full px-3 py-2 text-xs bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
            >
              {ALL_ARTWORK_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Default Artist</label>
            <select
              value={batchArtistId}
              onChange={(e) => setBatchArtistId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
            >
              {state.artists.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Default Gallery</label>
            <select
              value={batchGalleryId}
              onChange={(e) => setBatchGalleryId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
            >
              <option value="">No specific gallery</option>
              {state.galleries.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={applyBatchDefaultsToQueue}
            disabled={queue.length === 0}
            className="px-3 py-2 text-xs font-medium border border-[#CFC8BC] dark:border-[#2A2A2A] disabled:opacity-40"
          >
            Apply to Queued Files
          </button>
        </div>

        {/* Drag-and-Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingOver(true);
          }}
          onDragLeave={() => setIsDraggingOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDraggingOver(false);
            if (e.dataTransfer.files?.length) enqueueFiles(e.dataTransfer.files);
          }}
          className={`p-8 sm:p-12 border-2 border-dashed text-center transition-colors ${
            isDraggingOver
              ? 'border-[#8C6A34] bg-[#8C6A34]/5 dark:border-[#C8A468] dark:bg-[#C8A468]/5'
              : 'border-[#CFC8BC] dark:border-[#2B2B2B] bg-white dark:bg-[#121212]'
          }`}
        >
          <UploadCloud
            className="w-8 h-8 mx-auto text-[#8C6A34] dark:text-[#C8A468] mb-3"
            aria-hidden="true"
          />
          <p className="font-serif text-2xl">Drag and drop multiple tattoo photographs here</p>
          <p className="mt-1 text-xs text-[#6E675D] dark:text-[#8E877C]">
            JPEG, PNG, WebP, or AVIF · Max 18 MB per file · Saved to local demo browser storage
          </p>
          <div className="mt-5">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(e) => {
                if (e.target.files?.length) enqueueFiles(e.target.files);
                e.target.value = '';
              }}
              className="sr-only"
              id="admin-multi-upload"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-2.5 text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A]"
            >
              Select Images
            </button>
          </div>
        </div>

        {/* Queued Files Editor */}
        {queue.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium">
                Upload Queue ({queue.length} {queue.length === 1 ? 'file' : 'files'})
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    queue.forEach((q) => {
                      if (q.previewUrl) URL.revokeObjectURL(q.previewUrl);
                    });
                    setQueue([]);
                  }}
                  className="text-xs underline underline-offset-4 text-[#6E675D] dark:text-[#8E877C]"
                >
                  Clear Queue
                </button>
                <button
                  type="button"
                  disabled={isCommitting || !queue.some((q) => q.status === 'queued')}
                  onClick={() => void handleUploadAll()}
                  className="px-5 py-2.5 text-xs sm:text-sm font-medium bg-[#8C6A34] text-white dark:bg-[#C8A468] dark:text-[#0A0A0A] disabled:opacity-40"
                >
                  {isCommitting ? 'Processing & Saving...' : 'Save Valid Files to Gallery'}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {queue.map((item) => (
                <div
                  key={item.id}
                  className="p-4 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212] flex flex-col md:flex-row gap-4"
                >
                  <div className="w-20 h-20 shrink-0 bg-[#EAE5DC] dark:bg-[#1A1A1A] overflow-hidden flex items-center justify-center">
                    {item.previewUrl ? (
                      <img
                        src={item.previewUrl}
                        alt={item.file.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-[#A4243B]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs text-[#6E675D] dark:text-[#8E877C] truncate">
                        <span className="font-mono">{item.file.name}</span> ·{' '}
                        <span className="font-mono tabular-nums">
                          {formatFileSize(item.file.size)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeQueued(item.id)}
                        aria-label={`Remove ${item.file.name}`}
                        className="p-1 text-[#6E675D] hover:text-[#A4243B]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {item.duplicateWarning && (
                      <p className="text-xs text-[#9A6700] dark:text-[#E3B341] flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          A file with the same name already exists in the gallery. Confirm before uploading a duplicate.
                        </span>
                      </p>
                    )}

                    {item.error && (
                      <p className="text-xs text-[#A4243B] dark:text-[#F28482]" role="alert">
                        {item.error}
                      </p>
                    )}

                    {item.status !== 'error' && (
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) =>
                            setQueue((prev) =>
                              prev.map((q) =>
                                q.id === item.id ? { ...q, title: e.target.value } : q
                              )
                            )
                          }
                          placeholder="Artwork title"
                          className="px-2.5 py-1.5 text-xs bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
                        />
                        <select
                          value={item.category}
                          onChange={(e) =>
                            setQueue((prev) =>
                              prev.map((q) =>
                                q.id === item.id
                                  ? { ...q, category: e.target.value as ArtworkCategory }
                                  : q
                              )
                            )
                          }
                          className="px-2.5 py-1.5 text-xs bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
                        >
                          {ALL_ARTWORK_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <select
                          value={item.artistId}
                          onChange={(e) =>
                            setQueue((prev) =>
                              prev.map((q) =>
                                q.id === item.id ? { ...q, artistId: e.target.value } : q
                              )
                            )
                          }
                          className="px-2.5 py-1.5 text-xs bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
                        >
                          {state.artists.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={item.placement}
                          onChange={(e) =>
                            setQueue((prev) =>
                              prev.map((q) =>
                                q.id === item.id ? { ...q, placement: e.target.value } : q
                              )
                            )
                          }
                          placeholder="Placement (optional)"
                          className="px-2.5 py-1.5 text-xs bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
                        />
                      </div>
                    )}

                    {/* Progress Indicator */}
                    {(item.status === 'uploading' || item.status === 'done') && (
                      <div className="space-y-1">
                        <div className="h-1.5 w-full bg-[#EAE5DC] dark:bg-[#222222] overflow-hidden">
                          <div
                            className="h-full bg-[#8C6A34] dark:bg-[#C8A468] transition-all duration-200"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                        {item.status === 'done' && (
                          <p className="text-xs text-[#2D6A4F] dark:text-[#74C69D] inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Saved to gallery
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* SECTION 2: VIDEO & SOCIAL MEDIA EMBED MANAGER */}
      <section className="pt-10 border-t border-[#E2DDD4] dark:border-[#1E1E1E] space-y-6">
        <div className="space-y-1.5">
          <h2 className="font-serif text-2xl sm:text-3xl">Video &amp; Social Media Manager</h2>
          <p className="text-sm text-[#5C564D] dark:text-[#A39C91] max-w-3xl leading-relaxed">
            <strong>Important distinction:</strong> Pasting a YouTube, Instagram, or Facebook URL embeds or links external platform content via official mechanisms—it does not download or host the social video. Uploading a local MP4/WebM file stores an actual video file in this browser&apos;s IndexedDB demo storage.
          </p>
        </div>

        <form
          onSubmit={handleAddSocialVideo}
          className="p-6 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212] space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="social-url" className="block text-xs font-medium mb-1.5">
                YouTube, Instagram, Facebook, or Direct Video URL
              </label>
              <div className="relative">
                <Link2
                  className="w-4 h-4 text-[#7D766B] absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="social-url"
                  type="url"
                  value={videoUrlInput}
                  onChange={(e) => {
                    setVideoUrlInput(e.target.value);
                    setVideoUploadError(null);
                  }}
                  placeholder="https://www.youtube.com/watch?v=... or https://www.instagram.com/reel/..."
                  className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
                />
              </div>

              {parsedUrl && (
                <div className="mt-2 text-xs">
                  {parsedUrl.valid ? (
                    <p className="text-[#2D6A4F] dark:text-[#74C69D]">
                      Platform detected: <strong>{parsedUrl.platform}</strong> — {parsedUrl.note}
                    </p>
                  ) : (
                    <p className="text-[#A4243B] dark:text-[#F28482]">{parsedUrl.error}</p>
                  )}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="vid-title" className="block text-xs font-medium mb-1.5">
                Title
              </label>
              <input
                id="vid-title"
                type="text"
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                placeholder="e.g. Black & Grey Session Process"
                className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
              />
            </div>

            <div>
              <label htmlFor="vid-cat" className="block text-xs font-medium mb-1.5">
                Category
              </label>
              <select
                id="vid-cat"
                value={videoCategory}
                onChange={(e) =>
                  setVideoCategory(e.target.value as ArtworkCategory | 'Studio')
                }
                className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
              >
                <option value="Studio">Studio</option>
                {ALL_ARTWORK_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="vid-caption" className="block text-xs font-medium mb-1.5">
                Caption
              </label>
              <input
                id="vid-caption"
                type="text"
                value={videoCaption}
                onChange={(e) => setVideoCaption(e.target.value)}
                placeholder="Short description shown below the embed..."
                className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
              />
            </div>
          </div>

          {/* Gallery Assignment */}
          <div>
            <p className="text-xs font-medium mb-1.5">Assign to Galleries</p>
            <div className="flex flex-wrap gap-4">
              {state.galleries.map((g) => (
                <label key={g.id} className="inline-flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={videoGalleryIds.includes(g.id)}
                    onChange={(e) =>
                      setVideoGalleryIds((prev) =>
                        e.target.checked ? [...prev, g.id] : prev.filter((id) => id !== g.id)
                      )
                    }
                  />
                  <span>{g.title}</span>
                </label>
              ))}
            </div>
          </div>

          {videoUploadError && (
            <p className="text-xs text-[#A4243B] dark:text-[#F28482]" role="alert">
              {videoUploadError}
            </p>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#ECE7DE] dark:border-[#1E1E1E]">
            <button
              type="submit"
              disabled={!videoUrlInput.trim()}
              className="px-5 py-2.5 text-xs sm:text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A] disabled:opacity-40"
            >
              Add URL Embed / Social Link
            </button>

            <label className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium border border-[#CFC8BC] dark:border-[#2A2A2A] cursor-pointer hover:border-[#8C6A34]">
              <Film className="w-4 h-4" aria-hidden="true" />
              <span>Or Upload Direct Video (MP4 / WebM)</span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={(e) => void handleDirectVideoFile(e)}
                className="sr-only"
              />
            </label>
          </div>
        </form>

        {/* Existing Video & Social Items */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {state.videos.map((vid: MediaVideoItem) => (
            <div key={vid.id} className="space-y-2">
              <VideoEmbedCard item={vid} />
              <div className="flex items-center justify-between px-1 text-xs text-[#6E675D] dark:text-[#8E877C]">
                <span>
                  {vid.platform} · {vid.galleryIds.length} gallery assignment(s)
                </span>
                <div className="flex items-center gap-3">
                  {vid.sourceUrl && (
                    <a
                      href={vid.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#141311] dark:hover:text-[#F3F1EC]"
                    >
                      Source
                      <ArrowUpRight className="w-3 h-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => void deleteVideo(vid.id)}
                    className="inline-flex items-center gap-1 text-[#A4243B] dark:text-[#F28482]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
