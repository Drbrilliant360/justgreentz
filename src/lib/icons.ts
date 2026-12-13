import {
  BookOpen,
  Droplets,
  GraduationCap,
  HandHeart,
  Handshake,
  Leaf,
  Megaphone,
  Recycle,
  School,
  Sprout,
  Sun,
  Trash2,
  TreePine,
  Users,
  Waves,
  Wind,
  type LucideIcon,
} from "lucide-react";

/** Icons editors can pick by name in the Studio. Unknown names fall back to a leaf. */
const icons: Record<string, LucideIcon> = {
  "book-open": BookOpen,
  droplets: Droplets,
  "graduation-cap": GraduationCap,
  "hand-heart": HandHeart,
  handshake: Handshake,
  leaf: Leaf,
  megaphone: Megaphone,
  recycle: Recycle,
  school: School,
  sprout: Sprout,
  sun: Sun,
  "trash-2": Trash2,
  "tree-pine": TreePine,
  users: Users,
  waves: Waves,
  wind: Wind,
};

export const iconByName = (name: string | null | undefined): LucideIcon =>
  icons[name ?? ""] ?? Leaf;
