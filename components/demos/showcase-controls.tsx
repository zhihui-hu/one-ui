"use client";

import { useState, type ComponentType } from "react";
import { CopyField } from "@/components/ui/copy-field";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Dropzone } from "@/components/ui/dropzone";
import { FilterChips } from "@/components/ui/filter-chips";
import { PullToRefresh } from "@/components/ui/pull-to-refresh";
import { ReorderList } from "@/components/ui/reorder-list";
import { ResizablePanels } from "@/components/ui/resizable-panels";
import { SecretField } from "@/components/ui/secret-field";
import { TagInput } from "@/components/ui/tag-input";
import { TimePicker } from "@/components/ui/time-picker";
import { TreeView } from "@/components/ui/tree-view";

type Props = { isZh?: boolean };
const paths = ["field-guide/intro.md", "field-guide/routes/north.md", "field-guide/routes/east.md", "theme.css"];

function DropDemo({ isZh }: Props) {
  const [files, setFiles] = useState<string[]>([]);
  return (
    <div className="w-full max-w-sm">
      <Dropzone accept="image/*,.pdf" maxSize={5242880} lang={isZh ? "zh" : "en"}
        onFiles={(list) => setFiles(list.map((file) => file.name))} />
      <p role="status" className="mt-2 break-all text-center text-xs text-muted-foreground">
        {files.join(" · ") || (isZh ? "仅在本地选取文件" : "Files stay on your device")}
      </p>
    </div>
  );
}

function PullDemo({ isZh }: Props) {
  const [count, setCount] = useState(0);
  return (
    <PullToRefresh lang={isZh ? "zh" : "en"} className="max-w-sm rounded-3xl border border-border bg-background p-3"
      onRefresh={async () => {
        await new Promise<void>((resolve) => window.setTimeout(resolve, 800));
        setCount((n) => n + 1);
      }}>
      <p className="mt-3 grid min-h-32 place-items-center rounded-2xl bg-muted text-sm tabular-nums" role="status">
        {isZh ? "刷新次数" : "Refreshes"} · {count}
      </p>
    </PullToRefresh>
  );
}

export const demos: Record<string, ComponentType<Props>> = {
  "resizable-panels": ({ isZh }) => (
    <ResizablePanels lang={isZh ? "zh" : "en"} className="w-full max-w-xl rounded-2xl border border-border bg-background" stacked={false} defaultSize={40}>
      <div className="min-h-44 truncate rounded-l-2xl bg-muted p-3 text-sm">{isZh ? "目录" : "Contents"}</div>
      <p className="p-4 text-sm text-muted-foreground">{isZh ? "拖动分隔线，或聚焦后用方向键调整宽度。" : "Drag the divider or focus it and press the arrow keys."}</p>
    </ResizablePanels>
  ),
  "tree-view": ({ isZh }) => <TreeView lang={isZh ? "zh" : "en"} paths={paths} defaultValue={paths[0]}
    className="max-w-xs rounded-2xl border border-border bg-background p-2" />,
  "dropzone": DropDemo,
  "filter-chips": ({ isZh }) => <FilterChips className="justify-center" defaultValue={["photo"]}
    aria-label={isZh ? "资源类型" : "File types"} options={[
      { value: "photo", label: isZh ? "图片" : "Photos" },
      { value: "video", label: isZh ? "视频" : "Video" },
      { value: "sound", label: isZh ? "音频" : "Audio" },
    ]} />,
  "tag-input": ({ isZh }) => <TagInput className="max-w-sm" defaultValue={["React", "One UI"]} limit={6} lang={isZh ? "zh" : "en"} />,
  "date-range-picker": ({ isZh }) => <DateRangePicker lang={isZh ? "zh" : "en"} defaultValue={{ start: "2027-04-12", end: "2027-04-16" }} />,
  "time-picker": ({ isZh }) => <TimePicker lang={isZh ? "zh" : "en"} defaultValue={585} />,
  "reorder-list": ({ isZh }) => <ReorderList lang={isZh ? "zh" : "en"} className="max-w-xs"
    defaultItems={(isZh ? ["旅程概览", "路线地图", "实用信息"] : ["Overview", "Route map", "Visitor tips"]).map((label, index) => ({ id: String(index), label }))} />,
  "pull-to-refresh": PullDemo,
  "copy-field": ({ isZh }) => <CopyField lang={isZh ? "zh" : "en"} className="max-w-sm" value="https://ui.huzhihui.com" />,
  "secret-field": ({ isZh }) => <SecretField lang={isZh ? "zh" : "en"} className="max-w-sm" value="demo_only_preview_7248" />,
};
