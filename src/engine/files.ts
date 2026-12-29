import { emblem, type Recipe } from "../model";
export const blobFor = (data: BlobPart, type = "application/json") =>
  new Blob([data], { type });
export function download(blob: Blob, filename: string) {
  if (!blob?.size) throw Error("empty");
  let u = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = u;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 30000);
}
export const pngOf = (c: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(Error("png"))), "image/png"),
  );
function asImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    let im = new Image();
    im.onload = () => resolve(im);
    im.onerror = reject;
    im.src = src;
  });
}
export const svgImage = (a: Recipe, col: string) =>
  asImage(
    "data:image/svg+xml;charset=utf-8," + encodeURIComponent(emblem(a, col)),
  );
