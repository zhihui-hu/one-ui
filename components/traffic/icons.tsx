import Image from "next/image";
import type { ReactNode } from "react";

// paths from simple-icons (cc0)
const PATHS = {
  cloudflare:
    "M16.5088 16.8447c.1475-.5068.0908-.9707-.1553-1.3154-.2246-.3164-.6045-.499-1.0615-.5205l-8.6592-.1123a.1559.1559 0 0 1-.1333-.0713c-.0283-.042-.0351-.0986-.021-.1553.0278-.084.1123-.1484.2036-.1562l8.7359-.1123c1.0351-.0489 2.1601-.8868 2.5537-1.9136l.499-1.3013c.0215-.0561.0293-.1128.0147-.168-.5625-2.5463-2.835-4.4453-5.5499-4.4453-2.5039 0-4.6284 1.6177-5.3876 3.8614-.4927-.3658-1.1187-.5625-1.794-.499-1.2026.119-2.1665 1.083-2.2861 2.2856-.0283.31-.0069.6128.0635.894C1.5683 13.171 0 14.7754 0 16.752c0 .1748.0142.3515.0352.5273.0141.083.0844.1475.1689.1475h15.9814c.0909 0 .1758-.0645.2032-.1553l.12-.4268zm2.7568-5.5634c-.0771 0-.1611 0-.2383.0112-.0566 0-.1054.0415-.127.0976l-.3378 1.1744c-.1475.5068-.0918.9707.1543 1.3164.2256.3164.6055.498 1.0625.5195l1.8437.1133c.0557 0 .1055.0263.1329.0703.0283.043.0351.1074.0214.1562-.0283.084-.1132.1485-.204.1553l-1.921.1123c-1.041.0488-2.1582.8867-2.5527 1.914l-.1406.3585c-.0283.0713.0215.1416.0986.1416h6.5977c.0771 0 .1474-.0489.169-.126.1122-.4082.1757-.837.1757-1.2803 0-2.6025-2.125-4.727-4.7344-4.727",
  ga: "M22.84 2.9982v17.9987c.0086 1.6473-1.3197 2.9897-2.967 2.9984a2.9808 2.9808 0 01-.3677-.0208c-1.528-.226-2.6477-1.5558-2.6105-3.1V3.1204c-.0369-1.5458 1.0856-2.8762 2.6157-3.1 1.6361-.1915 3.1178.9796 3.3093 2.6158.014.1201.0208.241.0202.3619zM4.1326 18.0548c-1.6417 0-2.9726 1.331-2.9726 2.9726C1.16 22.6691 2.4909 24 4.1326 24s2.9726-1.3309 2.9726-2.9726-1.331-2.9726-2.9726-2.9726zm7.8728-9.0098c-.0171 0-.0342 0-.0513.0003-1.6495.0904-2.9293 1.474-2.891 3.1256v7.9846c0 2.167.9535 3.4825 2.3505 3.763 1.6118.3266 3.1832-.7152 3.5098-2.327.04-.1974.06-.3983.0593-.5998v-8.9585c.003-1.6474-1.33-2.9852-2.9773-2.9882z",
} as const;

const COLORS = {
  cloudflare: "#F38020",
  ga: "#E37400",
} as const;

const PRODUCT_LOGOS = {
  gsc: { src: "/logos/google-search-console.svg", size: 22 },
  bing: { src: "/logos/bing.png", size: 24 },
} as const;

export type BrandName = keyof typeof COLORS | keyof typeof PRODUCT_LOGOS;

function Tile({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-white shadow-xs dark:bg-white/[0.08]"
    >
      {children}
    </span>
  );
}

export function BrandIcon({ name }: { name: BrandName }) {
  if (name === "gsc" || name === "bing") {
    const { src, size } = PRODUCT_LOGOS[name];
    return (
      <Tile>
        <Image src={src} alt="" width={size} height={size} unoptimized />
      </Tile>
    );
  }
  return (
    <Tile>
      <svg viewBox="0 0 24 24" className="size-[18px]" fill={COLORS[name]}>
        <path d={PATHS[name]} />
      </svg>
    </Tile>
  );
}

// svg flags from flag-icons (mit), copied into public/flags
export function Flag({ code }: { code: string }) {
  const known = /^[A-Z]{2}$/.test(code) && code !== "XX" && code !== "T1";
  return (
    <img
      src={`/flags/${known ? code.toLowerCase() : "xx"}.svg`}
      alt=""
      aria-hidden="true"
      loading="lazy"
      className="mr-2 inline-block h-3.5 w-[18px] shrink-0 rounded-[2px] object-cover align-[-2px] ring-1 ring-foreground/10"
    />
  );
}
