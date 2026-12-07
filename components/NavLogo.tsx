import Image from "next/image";
import stackLogo from "@/public/logos/oneui-stack.svg";

export default function NavLogo() {
  return (
    <Image
      src={stackLogo}
      alt=""
      width={24}
      height={24}
      className="size-6 shrink-0"
      unoptimized
    />
  );
}
