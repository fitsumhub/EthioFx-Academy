import type { LibraryItem } from "@/constants/data";
import type { Ionicons } from "@expo/vector-icons";


export const LIBRARY_TYPE_META: Record<
  LibraryItem["type"],
  { icon: keyof typeof Ionicons.glyphMap; color: string }
> = {
  PDF: { icon: "document-text", color: "#EF4444" },
  Video: { icon: "play-circle", color: "#0EA5E9" },
  Note: { icon: "create", color: "#10B981" },
};

export function matchesLibraryQuery(item: LibraryItem, query: string): boolean {
  if (!query.trim()) return true;
  const q = query.toLowerCase();
  return item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
}
