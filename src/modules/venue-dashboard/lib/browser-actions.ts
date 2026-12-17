/** Builds a CSV and downloads it, with formula injection neutralised. */
export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const cell = (value: string | number) => {
    const text = String(value);
    const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
    return `"${safe.replaceAll('"', '""')}"`;
  };
  const csv = rows.map((row) => row.map(cell).join(",")).join("\r\n");
  saveBlobUrl(
    URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })),
    filename,
  );
}

function saveBlobUrl(url: string, filename: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  if (url.startsWith("blob:")) URL.revokeObjectURL(url);
}

/** An element as a PNG of that width. Loads the library on demand. */
async function elementPng(element: HTMLElement, width: number) {
  const { domToBlob } = await import("modern-screenshot");
  const box = element.getBoundingClientRect();
  const scale = width / box.width;
  // The library rounds down: a hair more keeps 1920 from becoming 1919, and is
  // too little to leave a see-through line along the edge.
  const exact = (pixels: number) => (Math.round(pixels) + 0.01) / scale;
  return domToBlob(element, {
    scale,
    width: exact(width),
    height: exact(box.height * scale),
  });
}

/** Saves an element as a PNG, at twice its size unless a width is given. */
export async function downloadElementPng(
  element: HTMLElement,
  filename: string,
  width = element.offsetWidth * 2,
) {
  const png = await elementPng(element, width);
  saveBlobUrl(URL.createObjectURL(png), filename);
}

/**
 * Opens the device share sheet with the picture, where Instagram is one of
 * the choices. False where the browser can't share files (most computers).
 */
export async function shareElementPng(
  element: HTMLElement,
  filename: string,
  width: number,
  message: { title: string; text: string },
) {
  const png = await elementPng(element, width);
  const data = {
    ...message,
    files: [new File([png], filename, { type: "image/png" })],
  };
  if (!navigator.canShare?.(data)) return false;
  try {
    await navigator.share(data);
  } catch (error) {
    // Closing the share sheet isn't a failure worth reporting.
    return error instanceof DOMException && error.name === "AbortError";
  }
  return true;
}

/** Opens WhatsApp with the text ready; the person picks who gets it. */
export function openWhatsApp(text: string) {
  window.open(
    `https://wa.me/?text=${encodeURIComponent(text)}`,
    "_blank",
    "noopener,noreferrer",
  );
}

/** True if the text reached the clipboard. */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
