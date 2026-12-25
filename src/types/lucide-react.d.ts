declare module "lucide-react" {
  import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from "react";

  export interface LucideProps extends SVGProps<SVGSVGElement> {
    size?: string | number;
    absoluteStrokeWidth?: boolean;
    strokeWidth?: string | number;
    color?: string;
  }

  export type LucideIcon = ForwardRefExoticComponent<
    Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>
  >;

  export const AlignCenter: LucideIcon;
  export const AlignJustify: LucideIcon;
  export const AlignLeft: LucideIcon;
  export const AlignRight: LucideIcon;
  export const ArrowLeft: LucideIcon;
  export const Bold: LucideIcon;
  export const BookOpen: LucideIcon;
  export const Code: LucideIcon;
  export const ExternalLink: LucideIcon;
  export const FileCode2: LucideIcon;
  export const Heading1: LucideIcon;
  export const Heading2: LucideIcon;
  export const Heading3: LucideIcon;
  export const Heading4: LucideIcon;
  export const ImagePlus: LucideIcon;
  export const Italic: LucideIcon;
  export const Link2: LucideIcon;
  export const List: LucideIcon;
  export const ListOrdered: LucideIcon;
  export const Loader2: LucideIcon;
  export const LogOut: LucideIcon;
  export const Mail: LucideIcon;
  export const MessageSquareReply: LucideIcon;
  export const MessagesSquare: LucideIcon;
  export const Minus: LucideIcon;
  export const Pencil: LucideIcon;
  export const Pilcrow: LucideIcon;
  export const Plus: LucideIcon;
  export const Quote: LucideIcon;
  export const Redo2: LucideIcon;
  export const RemoveFormatting: LucideIcon;
  export const Strikethrough: LucideIcon;
  export const Tags: LucideIcon;
  export const Trash2: LucideIcon;
  export const Underline: LucideIcon;
  export const Undo2: LucideIcon;
  export const X: LucideIcon;
}
