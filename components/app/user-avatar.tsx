import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

/** The user's initial on a lime disc (shadcn Avatar; there is no photo). */
export function UserAvatar({ name, className, textClassName }: { name: string; className?: string; textClassName?: string }) {
  return (
    <Avatar className={cn("after:hidden", className)}>
      <AvatarFallback className={cn("bg-lime font-display font-bold text-black uppercase", textClassName)}>
        {name.trim().charAt(0)}
      </AvatarFallback>
    </Avatar>
  );
}
