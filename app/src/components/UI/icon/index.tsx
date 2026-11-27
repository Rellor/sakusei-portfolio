import {
  Award,
  Camera,
  Check,
  Clapperboard,
  Clock,
  Film,
  Handshake,
  Heart,
  Lightbulb,
  Megaphone,
  MessageCircle,
  Palette,
  Rocket,
  Sparkles,
  Star,
  SwitchCamera,
  Target,
  TrendingUp,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import type { IconName } from "@/lib/icons";

const ICONS: Record<IconName, LucideIcon> = {
  handshake: Handshake,
  lightbulb: Lightbulb,
  camera: Camera,
  switchCamera: SwitchCamera,
  check: Check,
  film: Film,
  clapperboard: Clapperboard,
  video: Video,
  star: Star,
  heart: Heart,
  target: Target,
  users: Users,
  sparkles: Sparkles,
  megaphone: Megaphone,
  rocket: Rocket,
  palette: Palette,
  trendingUp: TrendingUp,
  messageCircle: MessageCircle,
  award: Award,
  clock: Clock,
};

/** Renders an editor-picked icon by name; unknown or empty names fall back to a checkmark. */
export default function Icon({
  name,
  className,
}: {
  name?: string;
  className?: string;
}) {
  const Component = ICONS[name as IconName] ?? Check;
  return <Component className={className} />;
}
