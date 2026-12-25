'use client';

import React, { useRef, useState } from 'react';
import { Camera, Upload, Trash2, Loader2, User } from 'lucide-react';

interface ProfilePhotoPickerProps {
  avatarUrl: string;
  displayName: string;
  providerId?: string;
  onChange: (nextUrl: string) => void;
  onError?: (msg: string) => void;
}

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png']);

export const ProfilePhotoPicker: React.FC<ProfilePhotoPickerProps> = ({
  avatarUrl,
  displayName,
  providerId,
  onChange,
  onError,
}) => {
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setLocalError('');

    if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
      const msg = 'Only JPG, JPEG, and PNG images are allowed.';
      setLocalError(msg);
      onError?.(msg);
      return;
    }
    if (file.size > MAX_BYTES) {
      const msg = 'Image size must be 2 MB or smaller.';
      setLocalError(msg);
      onError?.(msg);
      return;
    }

    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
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
    setBusy(true);
    setLocalError('');
    try {
      const url = providerId
        ? `/api/provider/avatar?providerId=${encodeURIComponent(providerId)}`
        : '/api/provider/avatar';
      const res = await fetch(url, { method: 'DELETE' });
      if (res.ok) {
        onChange('');
      } else {
        const msg = 'Unable to remove photo.';
        setLocalError(msg);
        onError?.(msg);
      }
    } catch {
      setLocalError('Network error while removing photo.');
    } finally {
      setBusy(false);
    }
  };

  const hasImage = Boolean(
    avatarUrl && (avatarUrl.startsWith('http') || avatarUrl.startsWith('data:image/'))
  );

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80">
      <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#20295B] to-[#3B4C9B] text-white flex items-center justify-center font-black text-2xl shadow-md border-2 border-white overflow-hidden shrink-0">
        {hasImage ? (
          <img src={avatarUrl} alt={displayName || 'Profile'} className="w-full h-full object-cover" />
        ) : (
          <User className="w-9 h-9 text-white/85" />
        )}
        {busy && (
          <div className="absolute inset-0 bg-slate-950/55 flex items-center justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-white" />
          </div>
        )}
      </div>

      <div className="flex-1 space-y-2">
        <div>
          <p className="text-xs font-black uppercase tracking-wider text-slate-700">
            Profile Picture / Business Logo
          </p>
          <p className="text-[11px] text-slate-500 font-medium">
            JPG, JPEG, or PNG up to 2 MB. Shown on customer listings and your public profile.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={uploadInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png"
            className="hidden"
            onChange={(e) => {
              void handleFileSelected(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png"
            capture="user"
            className="hidden"
            onChange={(e) => {
              void handleFileSelected(e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          <button
            type="button"
            disabled={busy}
            onClick={() => uploadInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-black shadow-xs disabled:opacity-60 transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-amber-300" />
            <span>{hasImage ? 'Change Photo' : 'Upload Photo'}</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => cameraInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 border border-amber-200 text-slate-800 text-xs font-black shadow-2xs disabled:opacity-60 transition-colors"
          >
            <Camera className="w-3.5 h-3.5 text-amber-600" />
            <span>Take Photo</span>
          </button>

          {hasImage && (
            <button
              type="button"
              disabled={busy}
              onClick={handleRemove}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold disabled:opacity-60 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove</span>
            </button>
          )}
        </div>

        {localError && <p className="text-xs font-bold text-rose-600">{localError}</p>}
      </div>
    </div>
  );
};
