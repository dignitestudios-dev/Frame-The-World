// Turn any photo URL into a data URL so it can be rendered into exported files.

const PROXY_HOSTS = [
  "frame-the-world-bucket.s3.us-east-2.amazonaws.com",
  "t4.ftcdn.net",
];

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

export async function toDataUrl(url: string): Promise<string> {
  if (url.startsWith("data:")) return url;
  let fetchUrl = url;
  try {
    const u = new URL(url, window.location.origin);
    if (PROXY_HOSTS.includes(u.hostname)) {
      fetchUrl = `/api/image-proxy?url=${encodeURIComponent(u.toString())}`;
    }
  } catch {
    /* relative URL, fetch as-is */
  }
  const res = await fetch(fetchUrl);
  if (!res.ok) throw new Error("Could not load image");
  return blobToDataUrl(await res.blob());
}

export function fileToDataUrl(file: File): Promise<string> {
  return blobToDataUrl(file);
}

/** Resize large uploads so logos / photos stay light in localStorage and exports. */
export async function downscaleDataUrl(dataUrl: string, maxSide: number): Promise<string> {
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  if (scale === 1) return dataUrl;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  downloadDataUrl(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
