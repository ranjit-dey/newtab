import { StorageService } from '../../../services/storage';
import type { ChatMessage } from '../../../types/app';

export interface PendingChatImage {
  dataUrl: string;
  name: string;
  sizeStr: string;
}

export function persistPulseMessages(list: ChatMessage[]): void {
  let imgCount = 0;
  const safe = list
    .slice(-50)
    .reverse()
    .map((m) => {
      if (m.image) {
        imgCount++;
        if (imgCount > 10) return { ...m, image: null, text: m.text || '[Photo expired from local cache]' };
      }
      return m;
    })
    .reverse();
  StorageService.set({ localFriend_messages: safe });
}

export async function compressChatImage(file: File): Promise<PendingChatImage | null> {
  if (!file.type.startsWith('image/')) return null;
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 800;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d')?.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        const kb = Math.round((dataUrl.length * 0.75) / 1024);
        resolve({ dataUrl, name: file.name || 'photo.jpg', sizeStr: `${kb} KB` });
      };
      img.onerror = () => resolve(null);
      img.src = String(ev.target?.result || '');
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}
