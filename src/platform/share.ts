export type ShareResult = 'shared' | 'downloaded' | 'cancelled';

/**
 * Opens the phone's share menu with the file (WhatsApp, e-mail...). Where the browser
 * cannot share files (most computers), the file is downloaded instead.
 */
export async function shareOrDownload(file: File, title: string): Promise<ShareResult> {
  if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled';
      // Some Android versions refuse certain file types: fall back to download.
    }
  }
  download(file);
  return 'downloaded';
}

export function download(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function readFileText(file: File): Promise<string> {
  return file.text();
}
