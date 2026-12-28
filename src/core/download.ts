export function download(blob: Blob, filename: string) {
  const anchor = document.createElement("a");
  const url = URL.createObjectURL(blob);
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  try {
    anchor.click();
  } finally {
    anchor.remove();
    // A Safari download may still be reading from this URL on return.
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
}
