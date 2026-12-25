"use client";

import * as React from "react";
import { ArrowDown, Check, X } from "lucide-react";
import { Squircle } from "@squircle-js/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { playSound } from "@/lib/sounds";

const W = 340;
const CARD = 122;
const GAP = 4;
const PITCH = CARD + GAP;
const H = CARD * 2 + GAP;
const FEE = 0.003;

type Coin = {
  sym: string;
  name: string;
  price: number;
  dp: number;
  lot: number;
  logo: React.ReactNode;
};

const COINS: Coin[] = [
  {
    sym: "BTC",
    name: "Bitcoin",
    price: 97700,
    dp: 5,
    lot: 0.05,
    logo: (
      <>
        <circle cx="16" cy="16" r="16" fill="#F7931A" />
        <path
          fill="#FFF"
          transform="rotate(-14 16 16)"
          d="M23.189 14.02c.314-2.096-1.283-3.223-3.465-3.975l.708-2.84-1.728-.43-.69 2.765c-.454-.114-.92-.22-1.385-.326l.695-2.783L15.596 6l-.708 2.839c-.376-.086-.746-.17-1.104-.26l.002-.009-2.384-.595-.46 1.846s1.283.294 1.256.312c.7.175.826.638.805 1.006l-.806 3.235c.048.012.11.03.18.057l-.183-.045-1.13 4.532c-.086.212-.303.531-.793.41.018.025-1.256-.313-1.256-.313l-.858 1.978 2.25.561c.418.105.828.215 1.231.318l-.715 2.872 1.727.43.708-2.84c.472.127.93.245 1.378.357l-.706 2.828 1.728.43.715-2.866c2.948.558 5.164.333 6.097-2.333.752-2.146-.037-3.385-1.588-4.192 1.13-.26 1.98-1.003 2.207-2.538zm-3.95 5.538c-.533 2.147-4.148.986-5.32.695l.95-3.805c1.172.293 4.929.872 4.37 3.11zm.535-5.569c-.487 1.953-3.495.96-4.47.717l.86-3.45c.975.243 4.118.696 3.61 2.733z"
        />
      </>
    ),
  },
  {
    sym: "ETH",
    name: "Ethereum",
    price: 3368.64,
    dp: 4,
    lot: 1.5,
    logo: (
      <>
        <circle cx="16" cy="16" r="16" fill="#1B1F4D" />
        <g fill="#B8C2FF">
          <path d="M16 6 10 16.2l6 3.6 6-3.6z" />
          <path d="M16 21.4l-6-3.6 6 8.2 6-8.2z" />
        </g>
      </>
    ),
  },
  {
    sym: "HYPE",
    name: "Hyperliquid",
    price: 38.2,
    dp: 3,
    lot: 100,
    logo: (
      <>
        <circle cx="16" cy="16" r="16" fill="#072723" />
        <path
          fill="#97FCE4"
          d="M7.5 16c0-4.4 2.6-6 5-6 1.9 0 2.6 1.7 3.5 1.7s1.6-1.7 3.5-1.7c2.4 0 5 1.6 5 6s-2.6 6-5 6c-1.9 0-2.6-1.7-3.5-1.7s-1.6 1.7-3.5 1.7c-2.4 0-5-1.6-5-6z"
        />
      </>
    ),
  },
  {
    sym: "ZEC",
    name: "Zcash",
    price: 52.4,
    dp: 3,
    lot: 40,
    logo: (
      <>
        <circle cx="16" cy="16" r="16" fill="#F4B728" />
        <g fill="#1A1A1A">
          <path d="M11 10h10v2.5l-6.4 7h6.4V22H11v-2.5l6.4-7H11z" />
          <rect x="15" y="7" width="2" height="3.5" rx="1" />
          <rect x="15" y="21.5" width="2" height="3.5" rx="1" />
        </g>
      </>
    ),
  },
  {
    sym: "QNT",
    name: "Quant",
    price: 104.5,
    dp: 3,
    lot: 20,
    logo: (
      <>
        <circle cx="16" cy="16" r="16" fill="#000" />
        <g fill="#FFF">
          <path d="M10.556 6.744l5.226 6.251 3.506-2.106S15.054 5.113 13.93 5.52a186.291 186.291 0 01-3.374 1.223zm8.864 4.145s.795-1.427 1.192-3.33c0 0 3.969 1.63 2.447 5.708l-3.638-2.378z" />
          <path d="M23.06 13.267l.33 4.28 1.522-.203s.397-.136.33-.883c-.066-.816-.198-2.515-.198-2.515s.066-.407-.86-.543c-1.125-.204-1.125-.136-1.125-.136zm.33 4.281l-3.043 2.514 1.39 2.786s.33 1.087 1.323-.136c.926-1.223 1.323-1.427 1.256-2.174-.066-.748-.264-2.515-.926-2.99zm-3.11 2.514l-4.167-1.903-3.639 7.543s-.264.543.662.611c.926.136 2.448.476 3.242-.34.794-.747 3.903-5.911 3.903-5.911zm-4.167-1.971l-.397-5.028-8.997.612s-.53.068-.463 1.087c.066 1.359.198 2.854.198 2.854s-.066.611 1.125.68c1.19.067 8.402.067 8.534-.205z" />
        </g>
      </>
    ),
  },
];

const BY = Object.fromEntries(COINS.map((c) => [c.sym, c])) as Record<string, Coin>;

const formatUnits = (n: number, c: Coin) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: c.dp });

const formatUsd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

function Logo({ coin, size }: { coin: Coin; size: number }) {
  return (
    <svg className="block shrink-0" viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      {coin.logo}
    </svg>
  );
}

export default function AssetSwapBlock({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const [coins, setCoins] = React.useState<[string, string]>(["BTC", "ETH"]);
  const [turns, setTurns] = React.useState(0);
  const [pick, setPick] = React.useState<number | null>(null);
  const [lifted, setLifted] = React.useState<number | null>(null);
  const [entered, setEntered] = React.useState(false);

  React.useEffect(() => {
    const timer = window.setTimeout(() => setEntered(true), 450);
    return () => window.clearTimeout(timer);
  }, []);

  const up = turns % 2 === 1;
  const payer = up ? 1 : 0;
  const paid = BY[coins[payer]];
  const value = paid.lot * paid.price;

  const shown = (i: number) => {
    const c = BY[coins[i]];
    const v = i === payer ? value : value * (1 - FEE);
    return {
      amount: formatUnits(i === payer ? c.lot : v / c.price, c),
      fiat: formatUsd(v),
    };
  };

  const open = (slot: number) => {
    playSound("pop", { volume: 0.6 });
    setPick(slot);
    setLifted(slot);
  };

  const close = () => {
    playSound("close", { volume: 0.55 });
    setPick(null);
  };

  const choose = (sym: string) => {
    if (pick === null) return;
    playSound("softTap", { volume: 0.6 });
    const slot = pick;
    const other = 1 - pick;
    setCoins((prev) => {
      const next: [string, string] = [prev[0], prev[1]];
      if (prev[other] === sym) next[other] = prev[slot];
      next[slot] = sym;
      return next;
    });
    setPick(null);
  };

  React.useEffect(() => {
    if (pick === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPick(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pick]);

  const arrowSpring = reduced
    ? { duration: 0 }
    : { type: "spring" as const, duration: 0.6, bounce: 0.15 };
  const growSpring = reduced
    ? { duration: 0 }
    : { type: "spring" as const, duration: 0.6, bounce: 0.12 };

  return (
    <div
      className="relative mx-auto overflow-hidden select-none"
      style={{ width: W, height: H, borderRadius: 24 }}
    >
      {coins.map((sym, i) => {
        const coin = BY[sym];
        const on = pick === i;
        const squeezed = pick !== null && !on;
        const role =
          i === payer
            ? isZh
              ? "你支付"
              : "You pay"
            : isZh
              ? "你将获得"
              : "You receive";
        const { amount, fiat } = shown(i);

        return (
          <motion.div
            key={i}
            initial={
              reduced
                ? false
                : {
                    top: i * PITCH,
                    height: CARD,
                    y: 14 + i * 6,
                    scale: 0.96,
                    scaleY: 1,
                    opacity: 0,
                  }
            }
            animate={{
              top: on ? 0 : i * PITCH,
              height: on ? H : CARD,
              y: 0,
              scale: 1,
              scaleY: squeezed ? 0.02 : 1,
              opacity: squeezed ? 0 : 1,
            }}
            style={{
              transformOrigin: i === 0 ? "50% 0%" : "50% 100%",
              zIndex: lifted === i ? 3 : 1,
            }}
            transition={{
              default: entered ? growSpring : { ...growSpring, delay: i * 0.09 },
              scaleY: reduced ? { duration: 0 } : { type: "spring", duration: 0.6, bounce: 0 },
              opacity: reduced
                ? { duration: 0 }
                : !entered
                  ? { delay: i * 0.09, duration: 0.28 }
                  : squeezed
                    ? { delay: 0.1, duration: 0.16 }
                    : { delay: 0.06, duration: 0.22 },
            }}
            onAnimationComplete={(def) => {
              if ((def as { height?: number }).height === CARD && pick === null) {
                setLifted((curr) => (curr === i ? null : curr));
              }
            }}
            role={on ? "dialog" : undefined}
            aria-label={on ? `${role}: choose a coin` : undefined}
            className="absolute inset-x-0"
          >
            <Squircle asChild cornerRadius={24} cornerSmoothing={1}>
              <div className="relative size-full overflow-hidden bg-white shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] dark:bg-[#1C1C1E] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09)]">
                {/* resting face pinned to anchor edge so it stays still while slab grows */}
                <motion.div
                  style={i === 0 ? { top: 0, height: CARD } : { bottom: 0, height: CARD }}
                  initial={false}
                  animate={{ opacity: on ? 0 : 1 }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : on
                        ? { duration: 0.16 }
                        : { delay: 0.14, duration: 0.22 }
                  }
                  aria-hidden={on || undefined}
                  className="absolute inset-x-0 flex flex-col justify-end px-[18px] pb-[18px]"
                >
                  <span className="absolute top-[18px] left-[18px] text-[13px] text-muted-foreground">
                    {role}
                  </span>
                  <span className="mb-0.5 text-[28px] leading-[32px] font-medium tracking-normal whitespace-nowrap text-foreground">
                    {amount}
                  </span>
                  <span className="text-[13px] tabular-nums text-muted-foreground">
                    {fiat}
                  </span>
                  <button
                    type="button"
                    onClick={() => open(i)}
                    tabIndex={pick === null ? 0 : -1}
                    aria-label={`${coin.name}. Choose another coin`}
                    className="absolute right-[18px] bottom-[18px] inline-flex h-[32px] cursor-pointer items-center gap-2 rounded-full bg-black/[0.06] pr-3 pl-1 text-[13px] font-medium text-foreground transition-all hover:bg-black/[0.11] active:scale-[0.96] dark:bg-white/[0.12] dark:hover:bg-white/[0.2]"
                  >
                    <Logo coin={coin} size={24} />
                    <span>{coin.sym}</span>
                  </button>
                </motion.div>

                <AnimatePresence>
                  {on && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{
                        opacity: 1,
                        transition: reduced ? { duration: 0 } : { delay: 0.1, duration: 0.22 },
                      }}
                      exit={{
                        opacity: 0,
                        transition: reduced ? { duration: 0 } : { duration: 0.16 },
                      }}
                      className="absolute inset-0 flex h-full flex-col gap-0.5 px-3 pt-2.5 pb-3"
                    >
                      <div className="mb-0.5 flex h-8 items-center justify-between pl-2.5 text-[12px] text-muted-foreground">
                        <span>{role}</span>
                        <button
                          type="button"
                          onClick={close}
                          aria-label={isZh ? "关闭" : "Close"}
                          className="grid size-[30px] cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.08]"
                        >
                          <X size={16} strokeWidth={2} />
                        </button>
                      </div>

                      {COINS.map((c) => (
                        <button
                          key={c.sym}
                          type="button"
                          onClick={() => choose(c.sym)}
                          className="flex min-h-0 flex-1 cursor-pointer items-center gap-3 rounded-[10px] px-2.5 text-left transition-colors hover:bg-black/[0.05] dark:hover:bg-white/[0.07]"
                        >
                          <Logo coin={c} size={24} />
                          <span className="text-[14px] font-medium tracking-[-0.01em] text-foreground">
                            {c.sym}
                          </span>
                          <span className="text-[13px] text-muted-foreground">{c.name}</span>
                          {coins[i] === c.sym && (
                            <Check className="ml-auto text-foreground" size={16} strokeWidth={2} />
                          )}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Squircle>
          </motion.div>
        );
      })}

      <motion.button
        type="button"
        initial={reduced ? false : { rotate: -90, scale: 0.5, opacity: 0 }}
        animate={{
          rotate: turns * 180,
          scale: lifted === null ? 1 : 0.5,
          opacity: lifted === null ? 1 : 0,
        }}
        transition={{
          default: entered ? arrowSpring : { ...arrowSpring, delay: 0.14 },
          scale: reduced
            ? { duration: 0 }
            : !entered
              ? { type: "spring", duration: 0.45, bounce: 0.35, delay: 0.14 }
              : lifted === null
                ? { type: "spring", duration: 0.42, bounce: 0.35 }
                : { duration: 0.16 },
          opacity: reduced
            ? { duration: 0 }
            : !entered
              ? { duration: 0.22, delay: 0.14 }
              : { duration: lifted === null ? 0.18 : 0.1 },
        }}
        whileTap={reduced ? undefined : { scale: 0.9 }}
        onClick={() => {
          playSound("pop", { volume: 0.65 });
          setTurns((n) => n + 1);
        }}
        tabIndex={pick === null ? 0 : -1}
        aria-label={isZh ? "反转兑换方向" : `Paying ${coins[payer]} for ${coins[1 - payer]}. Reverse`}
        style={{ top: CARD + GAP / 2 }}
        className="absolute left-1/2 z-[2] -mt-5 -ml-5 grid size-10 cursor-pointer place-items-center rounded-full bg-[#EFEFF1] text-foreground transition-colors hover:bg-[#E5E5E8] dark:bg-[#2C2C30] dark:hover:bg-[#36363B]"
      >
        <ArrowDown size={18} strokeWidth={2} />
      </motion.button>
    </div>
  );
}
