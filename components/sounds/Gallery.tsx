"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, AudioLines, Check, Copy, Play, RotateCcw, Search } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import InstallCommand from "@/components/Description/InstallCommand";
import { initialSound, useGallerySettings } from "@/components/galleries/Settings";
import SoundExample from "./SoundExample";
import { useClipboard } from "@/lib/use-clipboard";
import { playSound, SOUND_NAMES, type SoundName } from "@/lib/sounds";
import { cn } from "@/lib/utils";
import Waveform from "./Waveform";
import { groups, library, soundCategories, soundPages, type SoundGroup } from "./catalog";

const controls = [
  ["volume", "Volume", "音量", 0, 1],
  ["pitch", "Pitch", "音高", 0.5, 2],
  ["echo", "Echo", "回声", 0, 1],
] as const;
const pageFor = (name: SoundName) => soundPages.find((item) => item.name === name)!;
const styles = ["softTap", "clack", "glint", "plop"] as const;

export default function Gallery({ group, cue }: { group?: SoundGroup; cue?: SoundName }) {
  const router = useRouter();
  const { lang, m, href } = useI18n();
  const zh = lang === "zh";
  const category = soundCategories.find((item) => item.slug === group);
  const key = group ?? "all";
  const [selected, setSelected] = useState<SoundName>(cue ?? category?.items[0]?.name ?? "glint");
  const { queries, setQueries, single, setSingle, settings, setSettings } = useGallerySettings();
  const query = queries[key] ?? "";
  const [replay, setReplay] = useState(0);
  const { copied, copy } = useClipboard();
  const label = (name: SoundName) => pageFor(name).label[lang];
  const search = query.toLowerCase().replace(/\s/g, "");
  const matches = (category?.items ?? soundPages).filter(({ name, label }) =>
    (name + label.zh).toLowerCase().includes(search),
  );
  const action = single ? "play" + selected[0].toUpperCase() + selected.slice(1) : "playSound";
  const modulePath = single ? "sound-" + pageFor(selected).slug : "sounds";
  const snippet = `import { ${action} } from "@/lib/${modulePath}"

${action}(${single ? "" : '"' + selected + '", '}{ volume: ${settings.volume}, pitch: ${settings.pitch}, echo: ${settings.echo} })`;

  function audition(name: SoundName) {
    setSelected(name);
    setReplay((count) => count + 1);
    playSound(name, { ...settings, force: true });
    if (cue && name !== cue) router.replace(href(pageFor(name).path), { scroll: false });
  }

  return (
    <main className="@container mx-auto w-full max-w-6xl py-5 md:px-7 md:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-runde text-3xl font-semibold tracking-tight">{zh ? "交互音效" : "Sounds"} <sup className="text-sm text-muted-foreground">{SOUND_NAMES.length}</sup></h1>
        <Link href={href(cue ? "/sounds" : pageFor(selected).path)} className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
          {cue ? (zh ? "全部音效" : "All sounds") : label(selected)} <ArrowUpRight className="size-4" />
        </Link>
      </div>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] items-start gap-7 @[50rem]:grid-cols-[minmax(0,1fr)_minmax(20rem,0.85fr)]">
        <aside className="min-w-0 space-y-4 @[50rem]:sticky @[50rem]:top-24 @[50rem]:col-start-2 @[50rem]:row-start-1">
          <div className="overflow-hidden rounded-[28px] bg-neutral-950 p-5 text-white shadow-lg ring-1 ring-white/10">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="mb-1 text-xs text-neutral-400">{groups[library[selected][0]][zh ? 1 : 0]}</p>
                <h2 className="text-xl font-semibold">{label(selected)}</h2>
              </div>
              <button type="button" onClick={() => audition(selected)} aria-label={zh ? "试听" : "Play preview"} className="grid size-12 place-items-center rounded-full bg-white text-black motion-safe:transition-transform active:scale-95">
                <Play className="size-5 fill-current" />
              </button>
            </div>
            <Waveform name={selected} {...settings} replay={replay} />
            <div className="space-y-4">
              {controls.map(([key, en, cnLabel, min, max]) => (
                <label key={key} className="flex items-center gap-3 text-xs">
                  <span className="w-12">{zh ? cnLabel : en}</span>
                  <input type="range" min={min} max={max} step={0.01} value={settings[key]}
                    className="min-w-0 flex-1 accent-orange-500"
                    onChange={(event) => setSettings({ ...settings, [key]: event.target.valueAsNumber })} />
                  <output className="w-9 text-right font-mono text-neutral-300">{settings[key].toFixed(2)}</output>
                </label>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
              <button type="button" className="inline-flex items-center gap-1 text-xs text-neutral-300" onClick={() => setSettings(initialSound)}><RotateCcw className="size-3" />{zh ? "重置" : "Reset"}</button>
              <button type="button" onClick={() => void copy(snippet)} className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-xs">
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}{copied ? m.common.copied : zh ? "复制代码" : "Copy code"}
              </button>
            </div>
          </div>
          <div className="rounded-2xl border p-4">
            <SoundExample key={selected} name={selected} label={label(selected)} zh={zh} play={() => audition(selected)} />
            <div className="mt-4 flex flex-wrap gap-1.5">
              {styles.map((name) => <button type="button" key={name} aria-pressed={name === selected} onClick={() => audition(name)}
                className="rounded-full bg-muted px-3 py-1.5 text-xs aria-pressed:bg-foreground aria-pressed:text-background">{label(name)}</button>)}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">{zh ? "主动试听时会播放声音，不改变全局静音设置。" : "Previews play even when interface sounds are muted."}</p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" className="accent-orange-500" checked={single} onChange={(event) => setSingle(event.target.checked)} />
              {zh ? "只安装当前音效" : "Install only this cue"}
            </label>
            <Link className="ml-auto underline underline-offset-2" href={href("/terms")}>{zh ? "One UI 使用条款" : "One UI terms"}</Link>
          </div>
          <InstallCommand item={{ registry: single ? "sounds/" + selected : "sounds" }} />
        </aside>
        <section className="min-w-0 space-y-4">
          <label className="flex h-11 items-center gap-2 rounded-xl bg-muted px-3 focus-within:ring-2 focus-within:ring-ring">
            <Search className="size-4 text-muted-foreground" />
            <input type="search" className="min-w-0 flex-1 bg-transparent text-sm outline-none" value={query} onChange={(event) => setQueries({ ...queries, [key]: event.target.value })}
              placeholder={zh ? "搜索声音或标识符" : "Find a sound"} aria-label={zh ? "搜索声音" : "Search sounds"} />
          </label>
          <nav aria-label={zh ? "音效分类" : "Sound categories"} className="flex flex-wrap gap-1.5">
            {[{ slug: undefined, path: "/sounds", label: { en: "All", zh: "全部" } }, ...soundCategories].map((item) => (
              <Link key={item.path} href={href(item.path)} prefetch={false} scroll={false}
                aria-current={item.slug === group ? cue ? "location" : "page" : undefined}
                className="rounded-full border px-3 py-1.5 text-xs font-medium hover:bg-muted aria-[current]:border-foreground aria-[current]:bg-foreground aria-[current]:text-background">
                {item.label[lang]}
              </Link>
            ))}
          </nav>
          <div className="grid grid-cols-1 gap-2 @[26rem]:grid-cols-2">
            {matches.map(({ name, path, label: title }) => (
              <div key={name} className={cn("flex min-w-0 items-center rounded-2xl border transition-colors hover:bg-muted", selected === name && "border-orange-500/60 bg-orange-500/5")}>
                <button type="button" aria-pressed={selected === name} onClick={() => audition(name)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-xl p-3 text-left">
                  <AudioLines className={cn("size-5 shrink-0", selected === name ? "text-orange-500" : "text-muted-foreground")} />
                  <span className="min-w-0"><span className="block truncate text-sm font-medium">{title[lang]}</span><span className="block truncate font-mono text-[11px] text-muted-foreground">{name}</span></span>
                </button>
                <Link href={href(path)} prefetch={false} aria-current={cue === name ? "page" : undefined}
                  aria-label={zh ? `打开${title.zh}音效` : `Open ${title.en} sound`}
                  className="mr-1 grid size-10 shrink-0 place-items-center rounded-xl text-muted-foreground hover:bg-background hover:text-foreground aria-[current=page]:text-orange-500">
                  <ArrowUpRight className="size-4" aria-hidden />
                </Link>
              </div>
            ))}
          </div>
          {!matches.length && <p role="status" className="py-6 text-sm text-muted-foreground">{zh ? "没有匹配的声音" : "No sounds found."}</p>}
          <p className="text-xs text-muted-foreground">{zh ? "声音由 Web Audio 在本机合成，无需下载音频文件。" : "Synthesized locally with Web Audio. No audio files are downloaded."}</p>
        </section>
      </div>
    </main>
  );
}
