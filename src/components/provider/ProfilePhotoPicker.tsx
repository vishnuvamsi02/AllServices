'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Camera, Upload, Trash2, Loader2, User, X, RotateCcw, Check, RefreshCw } from 'lucide-react';
import { compressImageToFile } from '@/utils/compressImage';

interface ProfilePhotoPickerProps {
  avatarUrl: string;
  displayName: string;
  providerId?: string;
  onChange: (nextUrl: string) => void;
  onError?: (msg: string) => void;
}

const MAX_BYTES = 5 * 1024 * 1024;
const IMAGE_EXT_REGEX = /\.(jpe?g|png|webp|gif|bmp|svg|avif|heic|heif|ico|tiff?)$/i;

const isSupportedImageFile = (file: File) =>
  file.type.toLowerCase().startsWith('image/') || IMAGE_EXT_REGEX.test(file.name);

export const ProfilePhotoPicker: React.FC<ProfilePhotoPickerProps> = ({
  avatarUrl,
  displayName,
  providerId,
  onChange,
  onError,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [localError, setLocalError] = useState('');

  // Live Camera Modal State
  const [cameraOpen, setCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [capturedPreviewUrl, setCapturedPreviewUrl] = useState<string>('');
  const [cameraLoading, setCameraLoading] = useState(false);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const closeCameraModal = () => {
    stopCameraStream();
    if (capturedPreviewUrl) {
      URL.revokeObjectURL(capturedPreviewUrl);
    }
    setCapturedBlob(null);
    setCapturedPreviewUrl('');
    setCameraOpen(false);
  };

  const [cameraError, setCameraError] = useState<string>('');

  const startCameraStream = async (mode: 'user' | 'environment') => {
    stopCameraStream();
    setCameraLoading(true);
    setCameraError('');
    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: mode } },
          audio: false,
        });
      } catch {
        // Fallback for desktop webcams that reject facingMode constraints
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      return true;
    } catch (err: any) {
      const name = err?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setCameraError(
          'Camera permission is blocked. Please allow camera access in your browser address bar and click Retry.'
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setCameraError('No camera device was detected on this device.');
      } else {
        setCameraError('Unable to access camera. Check browser permissions or upload a photo instead.');
      }
      return false;
    } finally {
      setCameraLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  const handleOpenCamera = async () => {
    setMenuOpen(false);
    setLocalError('');

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      // Fallback to native mobile camera file input if getUserMedia is unavailable
      cameraInputRef.current?.click();
      return;
    }

    setCapturedBlob(null);
    if (capturedPreviewUrl) {
      URL.revokeObjectURL(capturedPreviewUrl);
      setCapturedPreviewUrl('');
    }
    setCameraOpen(true);
    await startCameraStream(facingMode);
  };

  const handleCaptureFrame = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        stopCameraStream();
        if (capturedPreviewUrl) URL.revokeObjectURL(capturedPreviewUrl);
        setCapturedBlob(blob);
        setCapturedPreviewUrl(URL.createObjectURL(blob));
      },
      'image/jpeg',
      0.92
    );
  };

  const handleRetake = async () => {
    if (capturedPreviewUrl) URL.revokeObjectURL(capturedPreviewUrl);
    setCapturedBlob(null);
    setCapturedPreviewUrl('');
    await startCameraStream(facingMode);
  };

  const handleSwitchCamera = async () => {
    const nextMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextMode);
    if (!capturedBlob) {
      await startCameraStream(nextMode);
    }
  };

  const handleUseCapturedPhoto = async () => {
    if (!capturedBlob) return;
    const file = new File([capturedBlob], `camera-photo-${Date.now()}.jpg`, {
      type: 'image/jpeg',
    });
    closeCameraModal();
    await handleFileSelected(file);
  };

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setMenuOpen(false);
    setLocalError('');

    if (!isSupportedImageFile(file)) {
      const msg = 'Please select a valid image file.';
      setLocalError(msg);
      onError?.(msg);
      return;
    }
    if (file.size > MAX_BYTES) {
      const msg = 'Image size must be 5 MB or smaller.';
      setLocalError(msg);
      onError?.(msg);
      return;
    }

    setBusy(true);
    try {
      const compressedFile = await compressImageToFile(file, {
        maxDimension: 640,
        maxBytes: 180_000,
        quality: 0.82,
      });
      const fd = new FormData();
      fd.append('file', compressedFile);
      if (providerId) fd.append('providerId', providerId);

      const res = await fetch('/api/provider/avatar', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || typeof data.avatarUrl !== 'string') {
        const msg = data.error || 'Failed to upload profile photo.';
        setLocalError(msg);
        onError?.(msg);
        return;
      }
      onChange(data.avatarUrl);
    } catch {
      const msg = 'Network error while uploading photo.';
      setLocalError(msg);
      onError?.(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async () => {
    setMenuOpen(false);
    setBusy(true);
    setLocalError('');
    try {
      const url = providerId
        ? `/api/provider/avatar?providerId=${encodeURIComponent(providerId)}`
        : '/api/provider/avatar';
      const res = await fetch(url, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        onChange('');
      } else {
        const msg = data.error || 'Unable to remove photo.';
        setLocalError(msg);
        onError?.(msg);
      }
    } catch {
      const msg = 'Network error while removing photo.';
      setLocalError(msg);
      onError?.(msg);
    } finally {
      setBusy(false);
    }
  };

  const hasImage = Boolean(
    avatarUrl && (avatarUrl.startsWith('http') || avatarUrl.startsWith('data:image/'))
  );

  return (
    <div
      ref={containerRef}
      className="relative flex items-center gap-4 p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80"
    >
      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handleFileSelected(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="user"
        className="hidden"
        onChange={(e) => {
          void handleFileSelected(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Clickable Avatar with Camera Badge */}
      <button
        type="button"
        disabled={busy}
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-label={hasImage ? 'Edit profile picture' : 'Add profile picture'}
        aria-expanded={menuOpen}
        className="group relative w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#20295B] to-[#3B4C9B] text-white flex items-center justify-center font-black text-2xl shadow-md border-2 border-white shrink-0 focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
      >
        <div className="w-full h-full rounded-[14px] overflow-hidden flex items-center justify-center">
          {hasImage ? (
            <img
              src={avatarUrl}
              alt={displayName || 'Profile'}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
            />
          ) : (
            <User className="w-9 h-9 text-white/85" />
          )}
        </div>

        {busy ? (
          <div className="absolute inset-0 rounded-2xl bg-slate-950/60 flex items-center justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-white" />
          </div>
        ) : (
          <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-[#0F172A] group-hover:bg-primary text-amber-300 border-2 border-white shadow-sm flex items-center justify-center transition-colors">
            <Camera className="w-3.5 h-3.5" />
          </span>
        )}
      </button>

      <div className="flex-1 min-w-0 space-y-1">
        <p className="text-xs font-black uppercase tracking-wider text-slate-700">
          Profile Picture / Business Logo
        </p>
        <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
          Tap the photo to {hasImage ? 'change, take, or remove' : 'upload or take'} your picture (all image formats up to 5 MB).
        </p>
        {localError && <p className="text-xs font-bold text-rose-600">{localError}</p>}
      </div>

      {/* Action Menu Popover */}
      {menuOpen && !busy && (
        <div
          role="menu"
          className="absolute left-4 top-[calc(100%-6px)] z-40 w-56 rounded-2xl bg-white border border-slate-200 shadow-xl p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="flex items-center justify-between px-2.5 py-1 border-b border-slate-100">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Profile Photo
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="p-0.5 rounded-lg text-slate-400 hover:text-slate-700"
              aria-label="Close menu"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              uploadInputRef.current?.click();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors text-left"
          >
            <Upload className="w-4 h-4 text-primary shrink-0" />
            <span>{hasImage ? 'Change Photo' : 'Upload Photo'}</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => void handleOpenCamera()}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-800 hover:bg-amber-50 transition-colors text-left"
          >
            <Camera className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Take Photo</span>
          </button>

          {hasImage && (
            <button
              type="button"
              role="menuitem"
              onClick={handleRemove}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors text-left"
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              <span>Remove Photo</span>
            </button>
          )}
        </div>
      )}

      {/* Live Camera Capture Modal */}
      {cameraOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Take profile photo"
        >
          <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
              <span className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Camera className="w-4 h-4 text-primary" />
                Take Profile Photo
              </span>
              <div className="flex items-center gap-1.5">
                {!capturedBlob && (
                  <button
                    type="button"
                    onClick={() => void handleSwitchCamera()}
                    className="p-1.5 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
                    title="Switch camera"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeCameraModal}
                  className="p-1.5 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
                  aria-label="Cancel camera"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="relative bg-slate-950 aspect-[4/3] w-full flex items-center justify-center overflow-hidden">
              {capturedPreviewUrl ? (
                <img
                  src={capturedPreviewUrl}
                  alt="Captured preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
                  />
                  {cameraLoading && (
                    <div className="absolute inset-0 bg-slate-950/70 flex flex-col items-center justify-center gap-2 text-white">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span className="text-xs font-bold">Starting camera...</span>
                    </div>
                  )}
                  {!cameraLoading && cameraError && (
                    <div className="absolute inset-0 bg-slate-950/85 p-5 flex flex-col items-center justify-center text-center gap-3 text-white">
                      <Camera className="w-8 h-8 text-amber-300" />
                      <p className="text-xs font-bold leading-relaxed max-w-xs">{cameraError}</p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void startCameraStream(facingMode)}
                          className="px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-black"
                        >
                          Retry Camera
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            closeCameraModal();
                            uploadInputRef.current?.click();
                          }}
                          className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold"
                        >
                          Upload Photo
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="p-4 flex items-center justify-center gap-3 bg-slate-50">
              {capturedBlob ? (
                <>
                  <button
                    type="button"
                    onClick={() => void handleRetake()}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-800 text-xs font-black transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Retake</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleUseCapturedPhoto()}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-black shadow-sm transition-colors"
                  >
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Use Photo</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={cameraLoading}
                  onClick={handleCaptureFrame}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-black shadow-md disabled:opacity-60 transition-colors"
                >
                  <Camera className="w-4 h-4 text-amber-300" />
                  <span>Capture Photo</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
