import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from './firebase';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_RAW_BYTES = 8 * 1024 * 1024; // 8 MB
const MAX_DIMENSION = 1400;

async function optimizeImageToBlob(file: File): Promise<{ blob: Blob; ext: string; mime: string }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    throw new Error('Não foi possível processar a imagem neste navegador.');
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const tryWebp = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/webp', 0.82)
  );
  if (tryWebp && tryWebp.size > 0) {
    return { blob: tryWebp, ext: 'webp', mime: 'image/webp' };
  }

  const fallbackJpeg = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.84)
  );
  if (fallbackJpeg && fallbackJpeg.size > 0) {
    return { blob: fallbackJpeg, ext: 'jpg', mime: 'image/jpeg' };
  }

  throw new Error('Falha ao otimizar a imagem.');
}

export async function validateOptimizeAndUploadImage(file: File, uid: string): Promise<string> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Formato não suportado. Envie apenas arquivos JPG, PNG ou WebP.');
  }
  if (file.size > MAX_RAW_BYTES) {
    throw new Error('A imagem excede o limite de 8 MB.');
  }
  if (!uid) {
    throw new Error('Faça login como administrador para enviar imagens.');
  }

  const { blob, ext, mime } = await optimizeImageToBlob(file);
  const safeBaseName = file.name
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 40) || 'imagem';

  const objectPath = `site-media/${uid}/${Date.now()}-${safeBaseName}.${ext}`;
  const storageRef = ref(storage, objectPath);

  try {
    await uploadBytes(storageRef, blob, {
      contentType: mime,
      cacheControl: 'public, max-age=31536000',
    });
    return await getDownloadURL(storageRef);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('storage/unauthorized') || msg.includes('permission') || msg.includes('403')) {
      throw new Error(
        'O Firebase Storage ainda não liberou uploads neste projeto. Você pode colar a URL de uma imagem hospedada ou ativar o Storage no Console do Firebase.'
      );
    }
    throw new Error(`Erro ao enviar imagem: ${msg}`);
  }
}
