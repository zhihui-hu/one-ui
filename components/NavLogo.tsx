import Image from "next/image";
import stackLogo from "@/public/logos/oneui-stack.svg";
import { cn } from "@/lib/utils";

export default function NavLogo({ className }: { className?: string }) {
  return (
    <Image
      src={stackLogo}
      alt=""
      width={24}
      height={24}
      className={cn("size-6 shrink-0", className)}
      unoptimized
    />
  );
}
