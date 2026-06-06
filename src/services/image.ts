import sharp from 'sharp';

/**
 * Removes solid white backgrounds from an image buffer using local raw pixel thresholding.
 * Extremely fast, zero network request, and works natively in Node.js.
 */
export async function removeWhiteBackground(imageBuffer: Buffer, threshold: number = 240): Promise<Buffer> {
  try {
    const { data, info } = await sharp(imageBuffer)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const len = data.length;
    for (let i = 0; i < len; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // If the pixel is close to solid white, make it transparent
      if (r >= threshold && g >= threshold && b >= threshold) {
        data[i + 3] = 0; // Alpha channel = transparent
      }
    }

    // Convert raw buffer back to a PNG buffer
    return await sharp(data, {
      raw: {
        width: info.width,
        height: info.height,
        channels: 4,
      },
    })
      .png()
      .toBuffer();
  } catch (error) {
    console.error('Local background removal failed, returning original:', error);
    return imageBuffer;
  }
}

/**
 * Resizes and pads a transparent PNG to fit LINE Sticker specifications:
 * - Maximum dimensions: 370 x 320 px
 * - Height and width must be even numbers
 * - Recommended margin: 10px padding around content
 */
export async function formatToLineSticker(
  inputBuffer: Buffer,
  type: 'sticker' | 'main' | 'tab' = 'sticker'
): Promise<Buffer> {
  try {
    // 1. Trim transparent borders to get the raw bounding box
    let processed = sharp(inputBuffer).trim();

    if (type === 'sticker') {
      // Max bounds: 370x320. With 10px margins, content bounds should be <= 350x300.
      const maxContentW = 350;
      const maxContentH = 300;

      const metadata = await processed.metadata();
      const w = metadata.width || 1000;
      const h = metadata.height || 1000;

      // Scale keeping aspect ratio
      const scale = Math.min(maxContentW / w, maxContentH / h, 1);
      const resizeW = Math.round(w * scale);
      const resizeH = Math.round(h * scale);

      // Ensure resized bounds are even numbers
      const finalW = resizeW % 2 === 0 ? resizeW : resizeW + 1;
      const finalH = resizeH % 2 === 0 ? resizeH : resizeH + 1;

      // Resize and pad to add the 10px margin
      return await processed
        .resize(finalW, finalH, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .extend({
          top: 10,
          bottom: 10,
          left: 10,
          right: 10,
          background: { r: 0, g: 0, b: 0, alpha: 0 }
        })
        .png()
        .toBuffer();
    } else if (type === 'main') {
      // LINE main image size: exactly 240x240 px
      return await processed
        .resize(240, 240, {
          fit: 'contain',
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        })
        .png()
        .toBuffer();
    } else {
      // LINE tab icon size: exactly 96x74 px
      return await processed
        .resize(96, 74, {
          fit: 'contain',
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        })
        .png()
        .toBuffer();
    }
  } catch (error) {
    console.error(`Error formatting image to LINE specifications for ${type}:`, error);
    // Return a default resized version if anything fails
    const size = type === 'main' ? 240 : type === 'tab' ? 96 : 320;
    return await sharp(inputBuffer)
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
  }
}

/**
 * Downloads an image from url and returns its buffer
 */
export async function downloadImageBuffer(url: string): Promise<Buffer> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download image from ${url}: ${response.statusText}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}
