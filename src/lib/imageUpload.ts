export const COVER_IMAGE_PATTERN = /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/;
export const MAX_COVER_IMAGE_CHARS = 195000;
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);

export function isValidCoverImageData(value: string): boolean {
  return (
    value.length >= 30 &&
    value.length <= 200000 &&
    COVER_IMAGE_PATTERN.test(value)
  );
}

async function loadImageSource(file: File): Promise<{
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fall through to HTMLImageElement loader
    }
  }

  const objectUrl = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not decode the selected image.'));
    el.src = objectUrl;
  });

  return {
    width: img.naturalWidth || img.width,
    height: img.naturalHeight || img.height,
    draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
    cleanup: () => URL.revokeObjectURL(objectUrl),
  };
}

/**
 * Validates and compresses an uploaded image file into a compact WebP or JPEG
 * data URL that fits safely within the Firestore submission schema limit.
 */
export async function processCoverImageFile(file: File): Promise<string> {
  if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
    throw new Error('Please choose a JPG, PNG, WebP, GIF, or AVIF image file.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image must be 15 MB or smaller.');
  }

  const source = await loadImageSource(file);
  try {
    if (source.width < 1 || source.height < 1) {
      throw new Error('The selected image has invalid dimensions.');
    }

    const attempts: Array<{ maxW: number; maxH: number; mime: 'image/webp' | 'image/jpeg'; quality: number }> = [
      { maxW: 960, maxH: 640, mime: 'image/webp', quality: 0.8 },
      { maxW: 840, maxH: 560, mime: 'image/webp', quality: 0.68 },
      { maxW: 720, maxH: 480, mime: 'image/webp', quality: 0.56 },
      { maxW: 840, maxH: 560, mime: 'image/jpeg', quality: 0.72 },
      { maxW: 680, maxH: 454, mime: 'image/jpeg', quality: 0.6 },
      { maxW: 560, maxH: 374, mime: 'image/jpeg', quality: 0.5 },
      { maxW: 480, maxH: 320, mime: 'image/jpeg', quality: 0.42 },
    ];

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing is not supported in this browser.');
    }

    for (const attempt of attempts) {
      const scale = Math.min(1, attempt.maxW / source.width, attempt.maxH / source.height);
      const targetW = Math.max(1, Math.round(source.width * scale));
      const targetH = Math.max(1, Math.round(source.height * scale));
      canvas.width = targetW;
      canvas.height = targetH;

      if (attempt.mime === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
      } else {
        ctx.clearRect(0, 0, targetW, targetH);
      }

      source.draw(ctx, targetW, targetH);
      const dataUrl = canvas.toDataURL(attempt.mime, attempt.quality);
      if (dataUrl.length <= MAX_COVER_IMAGE_CHARS && isValidCoverImageData(dataUrl)) {
        return dataUrl;
      }
    }

    throw new Error('Could not compress this image small enough. Please choose a simpler JPG or PNG.');
  } finally {
    source.cleanup();
  }
}

/**
 * Compresses an uploaded gallery screenshot to stay safely under 125 KB
 * so multiple screenshots fit inside a single Firestore document and rules cap.
 */
export async function processGalleryImageFile(file: File): Promise<string> {
  if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
    throw new Error('Please choose a JPG, PNG, WebP, GIF, or AVIF image file.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image must be 15 MB or smaller.');
  }

  const MAX_GALLERY_CHARS = 125000;
  const source = await loadImageSource(file);
  try {
    if (source.width < 1 || source.height < 1) {
      throw new Error('The selected image has invalid dimensions.');
    }

    const attempts: Array<{ maxW: number; maxH: number; mime: 'image/webp' | 'image/jpeg'; quality: number }> = [
      { maxW: 840, maxH: 525, mime: 'image/webp', quality: 0.72 },
      { maxW: 720, maxH: 450, mime: 'image/webp', quality: 0.6 },
      { maxW: 600, maxH: 375, mime: 'image/webp', quality: 0.5 },
      { maxW: 720, maxH: 450, mime: 'image/jpeg', quality: 0.62 },
      { maxW: 560, maxH: 350, mime: 'image/jpeg', quality: 0.5 },
      { maxW: 440, maxH: 275, mime: 'image/jpeg', quality: 0.42 },
    ];

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing is not supported in this browser.');
    }

    for (const attempt of attempts) {
      const scale = Math.min(1, attempt.maxW / source.width, attempt.maxH / source.height);
      const targetW = Math.max(1, Math.round(source.width * scale));
      const targetH = Math.max(1, Math.round(source.height * scale));
      canvas.width = targetW;
      canvas.height = targetH;

      if (attempt.mime === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
      } else {
        ctx.clearRect(0, 0, targetW, targetH);
      }

      source.draw(ctx, targetW, targetH);
      const dataUrl = canvas.toDataURL(attempt.mime, attempt.quality);
      if (dataUrl.length <= MAX_GALLERY_CHARS && COVER_IMAGE_PATTERN.test(dataUrl)) {
        return dataUrl;
      }
    }

    throw new Error('Could not compress this screenshot small enough for gallery storage.');
  } finally {
    source.cleanup();
  }
}
