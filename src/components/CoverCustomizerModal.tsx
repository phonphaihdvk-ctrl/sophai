import React, { useState, useRef, useEffect } from 'react';
import { 
  Palette, 
  Sparkles, 
  X, 
  Check, 
  Upload, 
  RotateCcw, 
  Sliders, 
  Eye, 
  Layers, 
  Image as ImageIcon,
  Crop,
  ZoomIn,
  Move,
  Trash2
} from 'lucide-react';
import { 
  UserCoverConfig, 
  CoverThemeType, 
  CoverPatternType, 
  CoverBlendMode, 
  CoverTone 
} from '../types';
import { 
  COVER_PATTERNS, 
  COVER_BLEND_MODES, 
  COVER_TONES, 
  DEFAULT_USER_COVER, 
  CoverPatternLayer, 
  CoverWatermarkPi,
  getCoverBackgroundStyle,
  getCoverImageStyle,
  loadUploadedProfileCovers,
  addUploadedProfileCover,
  removeUploadedProfileCover,
  PROFILE_COVER_HISTORY_EVENT,
  compressImageToDataUrl,
  saveProfileCoverToStorage,
  userCoverToSavedCover,
} from '../utils/coverThemeEngine';
import { PRESET_COVER_GRADIENTS, PRESET_COVER_SOLIDS } from './UserProfilePage';
import { DefaultSilhouetteAvatar } from './DefaultSilhouetteAvatar';

interface CoverCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCover?: UserCoverConfig;
  onApplyCover: (newCover: UserCoverConfig) => void;
  isEn?: boolean;
  userName?: string;
  avatarUrl?: string;
}

export const CoverCustomizerModal: React.FC<CoverCustomizerModalProps> = ({
  isOpen,
  onClose,
  currentCover,
  onApplyCover,
  isEn = false,
  userName = 'Learner',
  avatarUrl,
}) => {
  const initial = currentCover || DEFAULT_USER_COVER;

  // Local working state before applying
  const [activeTab, setActiveTab] = useState<CoverThemeType>(initial.type || 'gradient');
  const [themeType, setThemeType] = useState<CoverThemeType>(initial.type || 'gradient');
  const [bgValue, setBgValue] = useState<string>(initial.value || DEFAULT_USER_COVER.value);
  const [title, setTitle] = useState<string>(initial.title || 'Golden Angkor');
  const [pattern, setPattern] = useState<CoverPatternType>(initial.patternOverlay || 'sacred-geometry');
  const [opacity, setOpacity] = useState<number>(
    typeof initial.patternOpacity === 'number' ? initial.patternOpacity : 0.6
  );
  const [blendMode, setBlendMode] = useState<CoverBlendMode>(initial.patternBlendMode || 'overlay');
  const [tone, setTone] = useState<CoverTone>(initial.overlayTone || 'amber');
  const [crop, setCrop] = useState<{ x: number; y: number; scale: number }>(
    initial.imageCrop || { x: 0, y: 0, scale: 1 }
  );
  const [coverOpacity, setCoverOpacity] = useState<number>(
    typeof initial.coverOpacity === 'number' ? initial.coverOpacity : 1
  );
  const [piOpacity, setPiOpacity] = useState<number>(
    typeof initial.piOpacity === 'number' ? initial.piOpacity : 0.13
  );
  const [draftImg, setDraftImg] = useState<string>('');
  const [pendingPersistentImg, setPendingPersistentImg] = useState<string>('');
  const [uploadedHistory, setUploadedHistory] = useState<string[]>(() => loadUploadedProfileCovers());
  const [uploadError, setUploadError] = useState<string>('');
  const [cropOpen, setCropOpen] = useState<boolean>(false);
  const [isDraggingCrop, setIsDraggingCrop] = useState<boolean>(false);
  const dragOriginRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const cropFrameRef = useRef<HTMLDivElement>(null);
  const blobUrlsRef = useRef<Set<string>>(new Set());
  const pendingCompressRef = useRef<Promise<string> | null>(null);
  const [isSavingCover, setIsSavingCover] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const next = currentCover || DEFAULT_USER_COVER;
    const nextType = next.type || 'gradient';
    setActiveTab(nextType);
    setThemeType(nextType);
    setBgValue(next.value || DEFAULT_USER_COVER.value);
    setTitle(next.title || 'Golden Angkor');
    setPattern(next.patternOverlay || 'sacred-geometry');
    setOpacity(typeof next.patternOpacity === 'number' ? next.patternOpacity : 0.6);
    setBlendMode(next.patternBlendMode || 'overlay');
    setTone(next.overlayTone || 'amber');
    setCrop(next.imageCrop || { x: 0, y: 0, scale: 1 });
    setCoverOpacity(typeof next.coverOpacity === 'number' ? next.coverOpacity : 1);
    setPiOpacity(typeof next.piOpacity === 'number' ? next.piOpacity : 0.13);
    setUploadError('');
    setCropOpen(false);

    const saved = loadUploadedProfileCovers();
    const isCurrentCustomImg = nextType === 'image' && Boolean(next.value);
    if (isCurrentCustomImg && next.value && !saved.includes(next.value)) {
      setUploadedHistory([next.value, ...saved]);
    } else {
      setUploadedHistory(saved);
    }
  }, [isOpen, currentCover]);

  useEffect(() => {
    const syncHistory = () => {
      setUploadedHistory((prev) => {
        const stored = loadUploadedProfileCovers();
        const transientBlobs = prev.filter((u) => u.startsWith('blob:'));
        return [...transientBlobs, ...stored.filter((u) => !transientBlobs.includes(u))];
      });
    };
    window.addEventListener(PROFILE_COVER_HISTORY_EVENT, syncHistory);
    window.addEventListener('storage', syncHistory);
    return () => {
      window.removeEventListener(PROFILE_COVER_HISTORY_EVENT, syncHistory);
      window.removeEventListener('storage', syncHistory);
    };
  }, []);

  useEffect(() => {
    const tracked = blobUrlsRef.current;
    return () => {
      tracked.forEach((blobUrl) => {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {
          // ignore
        }
      });
      tracked.clear();
    };
  }, []);

  if (!isOpen) return null;

  // Construct draft cover config
  const draftCover: UserCoverConfig = {
    type: themeType,
    value: bgValue,
    imageCrop: themeType === 'image' ? crop : undefined,
    coverOpacity,
    piOpacity,
    patternOverlay: pattern,
    patternOpacity: opacity,
    patternBlendMode: blendMode,
    overlayTone: tone,
    title,
  };

  const handleApply = async () => {
    setIsSavingCover(true);
    try {
      let resolvedValue = draftCover.value;
      if (draftCover.type === 'image' && resolvedValue && resolvedValue.startsWith('blob:')) {
        if (pendingPersistentImg && !pendingPersistentImg.startsWith('blob:')) {
          resolvedValue = pendingPersistentImg;
        } else if (pendingCompressRef.current) {
          const dataUrl = await pendingCompressRef.current;
          if (dataUrl && !dataUrl.startsWith('blob:')) {
            resolvedValue = dataUrl;
          }
        }
      }

      const finalCover: UserCoverConfig = {
        ...draftCover,
        value: resolvedValue,
      };

      if (finalCover.type === 'image' && finalCover.value && !finalCover.value.startsWith('blob:')) {
        addUploadedProfileCover(finalCover.value);
      }

      saveProfileCoverToStorage(userCoverToSavedCover(finalCover));
      onApplyCover(finalCover);
      onClose();
    } finally {
      setIsSavingCover(false);
    }
  };

  const handleReset = () => {
    setActiveTab(DEFAULT_USER_COVER.type);
    setThemeType(DEFAULT_USER_COVER.type);
    setBgValue(DEFAULT_USER_COVER.value);
    setTitle(DEFAULT_USER_COVER.title || 'Golden Angkor');
    setPattern(DEFAULT_USER_COVER.patternOverlay || 'sacred-geometry');
    setOpacity(0.6);
    setCoverOpacity(1);
    setPiOpacity(0.13);
    setBlendMode('overlay');
    setTone('amber');
    setCrop({ x: 0, y: 0, scale: 1 });
  };

  const onCover = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;

    if (f.size > 8 * 1024 * 1024) {
      setUploadError(isEn ? 'Image must be under 8MB' : 'រូបភាពត្រូវមានទំហំតូចជាង ៨MB');
      return;
    }

    setUploadError('');
    const url = URL.createObjectURL(f);
    blobUrlsRef.current.add(url);
    setUploadedHistory((prev) => [url, ...prev.filter((u) => u !== url)]);
    setDraftImg(url);
    setPendingPersistentImg('');
    setCrop({ x: 0, y: 0, scale: 1 });
    setCropOpen(true);

    const finalizePersistentUrl = (persistentUrl: string) => {
      addUploadedProfileCover(persistentUrl);
      setPendingPersistentImg(persistentUrl);
      setUploadedHistory((prev) => [
        persistentUrl,
        ...prev.filter((u) => u !== url && u !== persistentUrl),
      ]);
      setDraftImg((prev) => (prev === url ? persistentUrl : prev));
      setBgValue((prev) => (prev === url ? persistentUrl : prev));
      if (blobUrlsRef.current.has(url)) {
        blobUrlsRef.current.delete(url);
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      }
      return persistentUrl;
    };

    const compressPromise = compressImageToDataUrl(f, 960)
      .then((compressed) => finalizePersistentUrl(compressed))
      .catch(
        () =>
          new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === 'string') {
                resolve(finalizePersistentUrl(reader.result));
              } else {
                resolve('');
              }
            };
            reader.onerror = () => resolve('');
            reader.readAsDataURL(f);
          })
      );

    pendingCompressRef.current = compressPromise;
  };

  const handleConfirmCrop = async () => {
    let finalSrc = pendingPersistentImg || draftImg;
    if (finalSrc && finalSrc.startsWith('blob:') && pendingCompressRef.current) {
      const converted = await pendingCompressRef.current;
      if (converted && !converted.startsWith('blob:')) {
        finalSrc = converted;
      }
    }
    if (finalSrc) {
      setActiveTab('image');
      setThemeType('image');
      setBgValue(finalSrc);
      if (!finalSrc.startsWith('blob:')) {
        addUploadedProfileCover(finalSrc);
      }
      setUploadedHistory((prev) => [finalSrc, ...prev.filter((u) => u !== finalSrc)]);
      if (!title || title === 'Golden Angkor') {
        setTitle('Custom Uploaded Cover');
      }
    }
    setCropOpen(false);
  };

  const handleCropPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingCrop(true);
    dragOriginRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: crop.x,
      origY: crop.y,
    };
  };

  const handleCropPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragOriginRef.current;
    if (!isDraggingCrop || !d) return;
    const rect = cropFrameRef.current?.getBoundingClientRect();
    const width = rect?.width || 400;
    const height = rect?.height || 160;
    const dx = ((e.clientX - d.startX) / width) * 100;
    const dy = ((e.clientY - d.startY) / height) * 100;
    const nextX = Math.max(-50, Math.min(50, Math.round(d.origX + dx)));
    const nextY = Math.max(-50, Math.min(50, Math.round(d.origY + dy)));
    setCrop((prev) => ({
      ...prev,
      x: nextX,
      y: nextY,
    }));
  };

  const handleCropPointerUp = () => {
    setIsDraggingCrop(false);
    dragOriginRef.current = null;
  };

  return (
    <div 
      id="modal-cover-customizer-overlay"
      className="fixed inset-0 z-[10000] flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto font-cover-ui"
      onClick={onClose}
    >
      <div 
        id="modal-cover-customizer-container"
        className="w-full max-w-2xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col my-auto animate-in zoom-in-95 duration-200 font-cover-ui"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/70 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white shadow-sm flex items-center justify-center shrink-0">
              <Palette className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base leading-snug">
                {isEn ? 'Customize Profile Cover' : 'ប្ដូរគម្របប្រវត្តិរូប'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isEn ? 'Background, pattern overlay, and photo framing' : 'កំណត់ផ្ទៃខាងក្រោយ លំនាំក្រឡា និងទីតាំងរូបភាព'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-200/70 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* =========================================================
              LIVE REAL-TIME PREVIEW BANNER
             ========================================================= */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-indigo-500" />
                <span>{isEn ? 'Live Preview' : 'ទិដ្ឋភាពផ្ទាល់'}</span>
              </span>
            </div>

            <div 
              id="customizer-live-preview-banner"
              className="w-full h-40 sm:h-44 rounded-2xl relative overflow-hidden shadow-inner border border-slate-200 dark:border-slate-700 bg-rose-900 flex items-end p-4 transition-all duration-300"
              style={getCoverBackgroundStyle(draftCover)}
            >
              {/* Dynamic SVG Pattern + Clipped Image Layer */}
              <CoverPatternLayer coverTheme={draftCover} />

              {/* Ambient Pi (π) Symbol Watermark */}
              <CoverWatermarkPi sizeClass="w-24 h-24 sm:w-32 sm:h-32" opacity={piOpacity} />

              {/* Ambient Vignette Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/15 to-transparent pointer-events-none" />

              {/* Live Preview User Header */}
              <div className="relative z-10 flex items-center gap-3 w-full">
                <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-white shadow-md bg-white/20 backdrop-blur-md shrink-0">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <DefaultSilhouetteAvatar className="rounded-full" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-sm font-bold text-white drop-shadow-sm truncate block">
                    {userName}
                  </span>
                  <span className="text-[11px] text-white/80 drop-shadow-xs block truncate">
                    π Angkor English
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* =========================================================
              1. BACKGROUND STYLE (GRADIENTS, SOLIDS, IMAGES)
             ========================================================= */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-indigo-500" />
                <span>{isEn ? '1. Background' : '១. ផ្ទៃខាងក្រោយ'}</span>
              </span>

              {/* Mode switch */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                {[
                  { id: 'gradient', labelKh: 'ពណ៌ Gradient', labelEn: 'Gradient' },
                  { id: 'solid', labelKh: 'ពណ៌រាប', labelEn: 'Solid' },
                  { id: 'image', labelKh: 'រូបភាព', labelEn: 'Photo' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id as CoverThemeType)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      activeTab === t.id
                        ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {isEn ? t.labelEn : t.labelKh}
                  </button>
                ))}
              </div>
            </div>

            {/* Gradients */}
            {activeTab === 'gradient' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {PRESET_COVER_GRADIENTS.map((grad) => {
                  const isSelected = themeType === 'gradient' && bgValue === grad.css;
                  return (
                    <button
                      key={grad.id}
                      type="button"
                      onClick={() => {
                        setThemeType('gradient');
                        setBgValue(grad.css);
                        setTitle(grad.nameEn);
                      }}
                      className={`relative h-18 rounded-xl overflow-hidden p-2 flex flex-col justify-end text-left transition-all cursor-pointer border-2 group hover:scale-102 ${
                        isSelected ? 'border-indigo-600 ring-3 ring-indigo-500/30' : 'border-slate-200 dark:border-slate-700'
                      }`}
                      style={{ background: grad.css }}
                    >
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                      <span className="relative z-10 text-[10.5px] font-bold text-white drop-shadow-xs font-khmer truncate">
                        {isEn ? grad.nameEn : grad.nameKh}
                      </span>
                      {isSelected && (
                        <div className="absolute top-1.5 right-1.5 p-1 rounded-full bg-white text-indigo-600 shadow-sm">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Solids */}
            {activeTab === 'solid' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {PRESET_COVER_SOLIDS.map((solid) => {
                  const isSelected = themeType === 'solid' && bgValue === solid.hex;
                  return (
                    <button
                      key={solid.id}
                      type="button"
                      onClick={() => {
                        setThemeType('solid');
                        setBgValue(solid.hex);
                        setTitle(solid.nameEn);
                      }}
                      className={`relative h-16 rounded-xl overflow-hidden p-2 flex flex-col justify-end text-left transition-all cursor-pointer border-2 group hover:scale-102 ${
                        isSelected ? 'border-indigo-600 ring-3 ring-indigo-500/30' : 'border-slate-200 dark:border-slate-700'
                      }`}
                      style={{ backgroundColor: solid.hex }}
                    >
                      <span className="relative z-10 text-[10.5px] font-bold text-white drop-shadow-xs font-khmer truncate">
                        {isEn ? solid.nameEn : solid.nameKh}
                      </span>
                      {isSelected && (
                        <div className="absolute top-1.5 right-1.5 p-1 rounded-full bg-white text-indigo-600 shadow-sm">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Images (Uploaded Photos Only + Delete Button) */}
            {activeTab === 'image' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={onCover}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm transition cursor-pointer active:scale-95"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Upload Photo' : 'ផ្ទុករូបភាព'}</span>
                  </button>
                  {themeType === 'image' && bgValue && (
                    <button
                      type="button"
                      onClick={() => {
                        setDraftImg(bgValue);
                        setPendingPersistentImg(bgValue);
                        setCropOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs border border-slate-200 dark:border-slate-700 transition cursor-pointer"
                    >
                      <Crop className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Crop / Reposition' : 'កាត់ និងកំណត់ទីតាំង'}</span>
                    </button>
                  )}
                </div>

                {uploadError && (
                  <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {uploadError}
                  </p>
                )}

                {uploadedHistory.length > 0 ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <ImageIcon className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{isEn ? 'Uploaded Covers' : 'រូបភាពគម្របដែលបានផ្ទុក'}</span>
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">{uploadedHistory.length}</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {uploadedHistory.map((imgUrl, idx) => {
                        const isSelected = themeType === 'image' && bgValue === imgUrl;
                        return (
                          <div
                            key={`${imgUrl.slice(0, 48)}-${idx}`}
                            className={`relative h-20 rounded-xl overflow-hidden border-2 group transition-all ${
                              isSelected
                                ? 'border-indigo-600 ring-2 ring-indigo-500/30'
                                : 'border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setThemeType('image');
                                setBgValue(imgUrl);
                                setTitle('Custom Uploaded Cover');
                                setCrop({ x: 0, y: 0, scale: 1 });
                              }}
                              className="w-full h-full block cursor-pointer text-left"
                              aria-label={isEn ? `Select uploaded cover ${idx + 1}` : `ជ្រើសរើសរូបភាពគម្របទី ${idx + 1}`}
                            >
                              <img
                                src={imgUrl}
                                alt={`Uploaded cover ${idx + 1}`}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                              <span className="absolute bottom-1.5 left-2 text-[10px] font-semibold text-white drop-shadow-xs">
                                {isEn ? `Upload #${idx + 1}` : `រូបភាព #${idx + 1}`}
                              </span>
                            </button>

                            {isSelected && (
                              <div className="absolute top-1.5 left-1.5 p-1 rounded-full bg-white text-indigo-600 shadow-sm pointer-events-none">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={(ev) => {
                                ev.stopPropagation();
                                removeUploadedProfileCover(imgUrl);
                                setUploadedHistory((prev) => prev.filter((u) => u !== imgUrl));
                                if (bgValue === imgUrl) {
                                  const fallbackType = initial.value === imgUrl ? DEFAULT_USER_COVER.type : (initial.type || DEFAULT_USER_COVER.type);
                                  const fallbackVal = initial.value === imgUrl ? DEFAULT_USER_COVER.value : (initial.value || DEFAULT_USER_COVER.value);
                                  setThemeType(fallbackType);
                                  setBgValue(fallbackVal);
                                  setTitle(initial.value === imgUrl ? (DEFAULT_USER_COVER.title || 'Golden Angkor') : (initial.title || 'Golden Angkor'));
                                }
                              }}
                              className="absolute top-1.5 right-1.5 p-1 rounded-full bg-rose-600/90 hover:bg-rose-600 text-white shadow-sm transition cursor-pointer"
                              title={isEn ? 'Delete photo' : 'លុបរូបភាព'}
                              aria-label={isEn ? 'Delete uploaded cover' : 'លុបរូបភាពគម្រប'}
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-3 px-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 text-center">
                    {isEn ? 'No uploaded photos yet. Upload a photo above.' : 'មិនទាន់មានរូបភាពដែលបានផ្ទុកទេ។ សូមផ្ទុករូបភាពខាងលើ។'}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* =========================================================
              2. PATTERN OVERLAY
             ========================================================= */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-500" />
                <span>{isEn ? '2. Pattern Overlay' : '២. លំនាំក្រឡា'}</span>
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {COVER_PATTERNS.map((p) => {
                const isSelected = pattern === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPattern(p.id)}
                    className={`p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between gap-1 ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/80 dark:bg-indigo-950/50 text-indigo-950 dark:text-white shadow-xs'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-base select-none">{p.icon}</span>
                      {isSelected ? (
                        <div className="p-0.5 rounded-full bg-indigo-600 text-white">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      ) : (
                        <span className="w-3 h-3" />
                      )}
                    </div>

                    <div>
                      <div className="text-xs font-bold leading-tight">
                        {isEn ? p.nameEn : p.nameKh}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                        {isEn ? p.descriptionEn : p.descriptionKh}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* =========================================================
              3. CLARITY & OPACITY CONTROLS (COVER & π SYMBOL)
             ========================================================= */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3.5">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-indigo-500" />
              <span>{isEn ? '3. Cover & π Clarity' : '៣. កម្រិតច្បាស់គម្រប និងនិមិត្តសញ្ញា π'}</span>
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Cover Image / Theme Clarity Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="slider-cover-clarity" className="font-semibold text-slate-700 dark:text-slate-300">
                    {isEn ? 'Cover Clarity' : 'កម្រិតច្បាស់គម្រប'}
                  </label>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400 font-mono text-xs tabular-nums">
                    {Math.round(coverOpacity * 100)}%
                  </span>
                </div>
                <input
                  id="slider-cover-clarity"
                  type="range"
                  min="0.2"
                  max="1"
                  step="0.05"
                  value={coverOpacity}
                  onChange={(e) => setCoverOpacity(parseFloat(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>

              {/* π Symbol Clarity Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="slider-pi-clarity" className="font-semibold text-slate-700 dark:text-slate-300">
                    {isEn ? 'π Symbol Clarity' : 'កម្រិតច្បាស់និមិត្តសញ្ញា π'}
                  </label>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400 font-mono text-xs tabular-nums">
                    {Math.round(piOpacity * 100)}%
                  </span>
                </div>
                <input
                  id="slider-pi-clarity"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={piOpacity}
                  onChange={(e) => setPiOpacity(parseFloat(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>
            </div>
          </div>

          {/* =========================================================
              4. PATTERN ADJUSTMENTS
             ========================================================= */}
          {pattern !== 'none' && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3.5">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-indigo-500" />
                <span>{isEn ? '4. Pattern Adjustments' : '៤. កែសម្រួលលំនាំ'}</span>
              </span>

              {/* Opacity Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    {isEn ? 'Opacity' : 'កម្រិតច្បាស់'}
                  </label>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400 font-mono text-xs">
                    {Math.round(opacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.85"
                  step="0.05"
                  value={opacity}
                  onChange={(e) => setOpacity(parseFloat(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>

              {/* Tone / Color Tint */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isEn ? 'Tint Color' : 'ពណ៌លំនាំ'}
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {COVER_TONES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTone(t.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                        tone === t.id
                          ? 'border-indigo-600 bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 ring-2 ring-indigo-500/30'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900'
                      }`}
                    >
                      <span className="w-3 h-3 rounded-full border border-black/20" style={{ backgroundColor: t.color }} />
                      <span className="text-[11px]">{isEn ? t.nameEn : t.nameKh}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Blend Mode */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isEn ? 'Blend Mode' : 'របៀបលាយពណ៌'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {COVER_BLEND_MODES.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBlendMode(b.id)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold text-left transition cursor-pointer flex items-center justify-between ${
                        blendMode === b.id
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900'
                      }`}
                    >
                      <span className="text-[11px] truncate">{isEn ? b.labelEn : b.labelKh}</span>
                      {blendMode === b.id && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-800/50 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isEn ? 'Reset' : 'កំណត់ដូចដើម'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              {isEn ? 'Cancel' : 'បោះបង់'}
            </button>

            <button
              id="btn-apply-cover-theme"
              type="button"
              disabled={isSavingCover}
              onClick={handleApply}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-xs shadow-sm transition cursor-pointer active:scale-95"
            >
              <Check className="w-4 h-4" />
              <span>{isEn ? 'Save Cover' : 'រក្សាទុកគម្រប'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Cover Cropper Modal */}
      {cropOpen && draftImg && (
        <div
          id="modal-cover-cropper-overlay"
          className="fixed inset-0 z-[10010] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-150 font-cover-ui"
          onClick={() => setCropOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crop className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {isEn ? 'Crop & Reposition Cover' : 'កាត់ និងកំណត់ទីតាំងគម្រប'}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setCropOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              {/* Interactive Drag Frame */}
              <div
                ref={cropFrameRef}
                onPointerDown={handleCropPointerDown}
                onPointerMove={handleCropPointerMove}
                onPointerUp={handleCropPointerUp}
                onPointerCancel={handleCropPointerUp}
                className="w-full h-36 sm:h-40 rounded-2xl overflow-hidden bg-slate-900 border-2 border-indigo-500/60 relative cursor-grab active:cursor-grabbing select-none touch-none"
              >
                <img
                  src={draftImg}
                  alt="Cover"
                  style={getCoverImageStyle(crop)}
                  className="w-full h-full object-cover pointer-events-none select-none"
                />
                <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-full bg-black/60 text-white text-[10px] font-semibold flex items-center gap-1 pointer-events-none">
                  <Move className="w-3 h-3" />
                  <span>{isEn ? 'Drag to position' : 'អូសដើម្បីកំណត់ទីតាំង'}</span>
                </div>
              </div>

              {/* Zoom Slider */}
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-slate-700 dark:text-slate-300 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <ZoomIn className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{isEn ? 'Zoom' : 'ពង្រីក'}</span>
                  </span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">{crop.scale.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="2.5"
                  step="0.05"
                  value={crop.scale}
                  onChange={(e) => setCrop((prev) => ({ ...prev, scale: parseFloat(e.target.value) }))}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setCrop({ x: 0, y: 0, scale: 1 })}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isEn ? 'Reset' : 'កំណត់ដើម'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCropOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition cursor-pointer"
                >
                  {isEn ? 'Cancel' : 'បោះបង់'}
                </button>
                <button
                  type="button"
                  id="btn-confirm-cover-crop"
                  onClick={handleConfirmCrop}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{isEn ? 'Apply Crop' : 'ប្រើរូបភាពនេះ'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
