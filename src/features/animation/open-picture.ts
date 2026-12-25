import { tr } from "../../i18n";
import { largest } from "./sprite-lessons";
import type { Own } from "./sprite-model";

export const kinds = "image/png,image/webp,image/jpeg";
const most = 10_000_000;

/** What a file really is, from its first bytes. A name can be wrong. */
export function kindOf(bytes: Uint8Array) {
  const text = String.fromCharCode(...bytes.subarray(0, 12));
  if (text.startsWith("\x89PNG\r\n\x1a\n")) return "image/png";
  if (text.startsWith("\xff\xd8\xff")) return "image/jpeg";
  if (text.startsWith("RIFF") && text.endsWith("WEBP")) return "image/webp";
}

/** Opens a picture for this page only. It is never uploaded or stored. */
export async function openPicture(file: File): Promise<Own & { url: string }> {
  if (file.size > most)
    throw Error(tr("This file is too large. The most is 10 MB."));
  const bytes = await file.arrayBuffer();
  const type = kindOf(new Uint8Array(bytes));
  if (!type) throw Error(tr("Choose a PNG, WebP or JPG picture."));
  const picture = new Blob([bytes], { type });
  const bitmap = await createImageBitmap(picture).catch(() => {
    throw Error(tr("This picture is damaged and cannot be opened."));
  });
  const { width, height } = bitmap;
  bitmap.close();
  if (width > largest || height > largest)
    throw Error(
      tr("This picture is too large. The most is {n} × {n} pixels.", {
        n: largest,
      }),
    );
  return {
    name: file.name.slice(0, 255),
    width,
    height,
    url: URL.createObjectURL(picture),
  };
}
