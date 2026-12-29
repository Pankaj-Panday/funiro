import sharp from "sharp";

const blurWidth = 16;

// A few hundred bytes of the photo, small enough to store in the row and send with the page.
export async function blurDataUrl(input: Buffer): Promise<string> {
  const data = await sharp(input)
    .rotate()
    .resize({ width: blurWidth })
    .webp({ quality: 30 })
    .toBuffer();
  return `data:image/webp;base64,${data.toString("base64")}`;
}
