import { Camera, Globe, MessageCircle, Music2, Search, Send, ThumbsUp } from "lucide-react";

const ICONS = {
  "message-circle": MessageCircle,
  send: Send,
  instagram: Camera,
  facebook: ThumbsUp,
  music: Music2,
  search: Search,
} as const;

export function ServiceIcon({ name, className }: { name?: string; className?: string }) {
  const Icon = (name && ICONS[name as keyof typeof ICONS]) || Globe;
  return <Icon className={className} />;
}
