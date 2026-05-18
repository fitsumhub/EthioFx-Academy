import { Platform } from "react-native";

/**
 * WebView-friendly URI for remote PDFs. Android WebView often won't render PDFs
 * inline; Google's embedded viewer works without leaving the app.
 */
export function pdfViewerUri(pdfUrl: string): string {
  if (Platform.OS === "android") {
    return `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(pdfUrl)}`;
  }
  return pdfUrl;
}
