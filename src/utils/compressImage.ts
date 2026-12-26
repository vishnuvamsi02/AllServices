export interface CompressImageOptions {
  /** Maximum width or height in pixels. Aspect ratio is preserved. Default: 1280 */
  maxDimension?: number;
  /** Target maximum output size in bytes. Quality is stepped down automatically. Default: 240_000 */
  maxBytes?: number;
  /** Initial encoding quality between 0.1 and 1.0. Default: 0.82 */
  quality?: number;
  /** Preferred output MIME type. Default: 'image/webp' (with JPEG fallback) */
  preferMimeType?: 'image/webp' | 'image/jpeg';
}

export interface CompressedImageResult {
  dataUrl: string;
  blob: Blob;
  sizeBytes: number;
  originalSizeBytes: number;
  mimeType: string;
}

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image data'));
      }
    };
    reader.onerror = () => reject(reader.error || new Error('FileReader error'));
    reader.readAsDataURL(blob);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image'));
    img.src = src;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function estimateDataUrlBytes(dataUrl: string): number {
  const base64 = dataUrl.split(',')[1] || '';
  return Math.floor((base64.length * 3) / 4);
}

/**
 * Compresses an image File/Blob client-side using HTML5 Canvas.
 * - Preserves aspect ratio while capping the longest edge at `maxDimension`.
 * - Leaves animated GIFs untouched.
 * - Steps quality down (and dimensions if needed) until under `maxBytes`.
 * - Falls back safely to the original image if decoding fails.
 */
export async function compressImageToDataUrl(
  file: File | Blob,
  options: CompressImageOptions = {}
): Promise<CompressedImageResult> {
  const {
    maxDimension = 1280,
    maxBytes = 240_000,
    quality = 0.82,
    preferMimeType = 'image/webp',
  } = options;

  const originalSizeBytes = file.size;

  // Keep GIFs untouched to preserve animation
  if (file.type === 'image/gif') {
    const dataUrl = await readAsDataUrl(file);
    return {
      dataUrl,
      blob: file,
      sizeBytes: file.size,
      originalSizeBytes,
      mimeType: file.type,
    };
  }

  let objectUrl = '';
  try {
    objectUrl = URL.createObjectURL(file);
    const img = await loadImage(objectUrl);

    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;

    if (!width || !height) {
      throw new Error('Invalid image dimensions');
    }

    const scale = Math.min(1, maxDimension / Math.max(width, height));
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable');
    }

    const draw = (w: number, h: number) => {
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
    };

    draw(width, height);

    let mimeType: string = preferMimeType;
    let bestBlob = await canvasToBlob(canvas, mimeType, quality);
    if (!bestBlob || bestBlob.type !== mimeType) {
      mimeType = 'image/jpeg';
      bestBlob = await canvasToBlob(canvas, mimeType, quality);
    }

    // Step down quality if still above maxBytes
    const qualitySteps = [0.72, 0.62, 0.52, 0.42];
    for (const q of qualitySteps) {
      if (!bestBlob || bestBlob.size <= maxBytes) break;
      if (q >= quality) continue;
      const nextBlob = await canvasToBlob(canvas, mimeType, q);
      if (nextBlob) bestBlob = nextBlob;
    }

    // If still above maxBytes, scale dimensions down further
    if (bestBlob && bestBlob.size > maxBytes) {
      const shrinkScale = Math.max(0.45, Math.sqrt(maxBytes / bestBlob.size) * 0.9);
      const smallerW = Math.max(1, Math.round(width * shrinkScale));
      const smallerH = Math.max(1, Math.round(height * shrinkScale));
      draw(smallerW, smallerH);
      const smallerBlob = await canvasToBlob(canvas, mimeType, 0.65);
      if (smallerBlob && smallerBlob.size < bestBlob.size) {
        bestBlob = smallerBlob;
      }
    }

    // If compression didn't shrink an already-tiny image, keep original
    if (!bestBlob || (originalSizeBytes <= maxBytes && bestBlob.size >= originalSizeBytes)) {
      const dataUrl = await readAsDataUrl(file);
      return {
        dataUrl,
        blob: file,
        sizeBytes: originalSizeBytes,
        originalSizeBytes,
        mimeType: file.type || 'image/jpeg',
      };
    }

    const dataUrl = await readAsDataUrl(bestBlob);
    return {
      dataUrl,
      blob: bestBlob,
      sizeBytes: Math.min(bestBlob.size, estimateDataUrlBytes(dataUrl)),
      originalSizeBytes,
      mimeType: bestBlob.type || mimeType,
    };
  } catch {
    const dataUrl = await readAsDataUrl(file);
    return {
      dataUrl,
      blob: file,
      sizeBytes: file.size,
      originalSizeBytes,
      mimeType: file.type || 'image/jpeg',
    };
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}

/**
 * Compresses an image File and returns a new File object suitable for FormData uploads.
 */
export async function compressImageToFile(
  file: File,
  options: CompressImageOptions = {}
): Promise<File> {
  const result = await compressImageToDataUrl(file, options);
  if (result.blob === file) return file;

  const ext = result.mimeType === 'image/webp' ? 'webp' : result.mimeType === 'image/png' ? 'png' : 'jpg';
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
  return new File([result.blob], `${baseName}.${ext}`, { type: result.mimeType });
}
