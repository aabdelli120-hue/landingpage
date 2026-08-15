import { Star } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatStars } from "@/lib/utils";

export function AppHeader({
  storeName,
  stars,
  name,
}: {
  storeName: string;
  stars: number;
  name: string;
}) {
  return (
    <header className="hidden items-center justify-between border-b border-[#E2E8F0] bg-white px-6 py-3 lg:flex">
      <p className="font-semibold text-[#0F172A]">{storeName}</p>
      <div className="flex items-center gap-4">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#2563EB]/10 px-3 py-1 text-sm font-semibold text-[#2563EB]">
          <Star className="size-4" />
          {formatStars(stars)}
        </span>
        <Avatar>
          <AvatarFallback>{name.slice(0, 1)}</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
