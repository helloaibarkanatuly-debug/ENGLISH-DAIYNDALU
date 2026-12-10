import {
  AudioLines,
  BookOpen,
  GraduationCap,
  Home,
  Layers,
  Mic,
  PenLine,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

export type NavKey =
  | "home"
  | "course"
  | "sounds"
  | "shadowing"
  | "dictation"
  | "flashcards"
  | "reading"
  | "progress";

export const NAV_ITEMS: { key: NavKey; href: string; icon: LucideIcon }[] = [
  { key: "home", href: "/", icon: Home },
  { key: "course", href: "/course", icon: GraduationCap },
  { key: "sounds", href: "/sounds", icon: AudioLines },
  { key: "shadowing", href: "/shadowing", icon: BookOpen },
  { key: "dictation", href: "/dictation", icon: PenLine },
  { key: "flashcards", href: "/flashcards", icon: Layers },
  { key: "reading", href: "/reading", icon: Mic },
  { key: "progress", href: "/progress", icon: TrendingUp },
];
