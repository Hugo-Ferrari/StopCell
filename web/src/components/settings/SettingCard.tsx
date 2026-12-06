import type { CSSProperties } from "react";
import type { LucideIcon } from "lucide-react";
import LinhaLink from "@/components/common/LinhaLink";

export interface SettingCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  to: string;
  style?: CSSProperties;
}

export function SettingCard({ title, description, icon: Icon, to, style }: SettingCardProps) {
  return (
    <LinhaLink
      to={to}
      style={style}
      corIcone="bg-primary/12 text-primary"
      icone={<Icon className="size-5" />}
      titulo={title}
      subtitulo={description}
    />
  );
}

export default SettingCard;
