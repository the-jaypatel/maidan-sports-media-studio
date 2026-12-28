import sharp from "sharp";

export interface ProcessedImageResult {
  width?: number;
  height?: number;
  thumbnailDataUrl: string;
  previewDataUrl: string;
}

export async function processImageWithSharp(
  buffer: Buffer,
  mimeType: string
): Promise<ProcessedImageResult> {
  try {
    const image = sharp(buffer, { failOn: "none" });
    const metadata = await image.metadata();

    const thumbBuffer = await sharp(buffer, { failOn: "none" })
      .rotate()
      .resize({ width: 520, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toBuffer();

    const previewBuffer = await sharp(buffer, { failOn: "none" })
      .rotate()
      .resize({ width: 1440, withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();

    return {
      width: metadata.width,
      height: metadata.height,
      thumbnailDataUrl: `data:image/webp;base64,${thumbBuffer.toString("base64")}`,
      previewDataUrl: `data:image/webp;base64,${previewBuffer.toString("base64")}`,
    };
  } catch {
    // Fallback if non-raster or unsupported image format
    const base64 = buffer.toString("base64");
    const dataUrl = `data:${mimeType};base64,${base64}`;
    return {
      thumbnailDataUrl: dataUrl,
      previewDataUrl: dataUrl,
    };
  }
}
