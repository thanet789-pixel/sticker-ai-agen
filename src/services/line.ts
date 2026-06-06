const archiver = require('archiver');
import { Readable } from 'stream';
import { downloadImageBuffer, formatToLineSticker } from './image';

interface StickerItem {
  imageUrl: string;
}

/**
 * Generates a LINE Sticker package zip archive containing:
 * - main.png (240x240)
 * - tab.png (96x74)
 * - 01.png to XX.png (max 370x320, even dimensions)
 */
export async function generateStickerZip(stickers: StickerItem[]): Promise<Buffer> {
  return new Promise(async (resolve, reject) => {
    if (!stickers || stickers.length === 0) {
      return reject(new Error('No stickers provided for ZIP export'));
    }

    const archive = archiver('zip', { zlib: { level: 9 } });
    const buffers: Buffer[] = [];

    // Compile zip file in memory
    archive.on('data', (data: Buffer) => buffers.push(data));
    archive.on('end', () => resolve(Buffer.concat(buffers)));
    archive.on('error', (err: any) => reject(err));

    try {
      // 1. Download and process the first image to use for main.png and tab.png
      let baseImageBuffer: Buffer;
      try {
        baseImageBuffer = await downloadImageBuffer(stickers[0].imageUrl);
      } catch (err) {
        console.error('Failed to download base sticker image for main/tab:', err);
        // Create a dummy transparent pixel as fallback if download fails
        baseImageBuffer = Buffer.from(
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
          'base64'
        );
      }

      const mainImage = await formatToLineSticker(baseImageBuffer, 'main');
      archive.append(mainImage, { name: 'main.png' });

      const tabImage = await formatToLineSticker(baseImageBuffer, 'tab');
      archive.append(tabImage, { name: 'tab.png' });

      // 2. Download, process, and add each sticker image
      for (let i = 0; i < stickers.length; i++) {
        const sticker = stickers[i];
        const fileNumber = String(i + 1).padStart(2, '0'); // e.g. 01, 02...
        const fileName = `${fileNumber}.png`;

        try {
          const rawBuffer = await downloadImageBuffer(sticker.imageUrl);
          const formattedBuffer = await formatToLineSticker(rawBuffer, 'sticker');
          archive.append(formattedBuffer, { name: fileName });
        } catch (error) {
          console.error(`Failed to process sticker image for index ${i}:`, error);
          // Append the fallback baseImage to prevent missing file error
          const formattedBuffer = await formatToLineSticker(baseImageBuffer, 'sticker');
          archive.append(formattedBuffer, { name: fileName });
        }
      }

      await archive.finalize();
    } catch (e) {
      reject(e);
    }
  });
}
