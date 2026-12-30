"use client";

import { VoiceNote } from "@/components/ui/voice-note";

export default function VoiceNotePage({ isZh = false }: { isZh?: boolean }) {
  return (
    <div className="flex h-full items-center justify-center p-6">
      <VoiceNote
        className="w-[340px]"
        labels={
          isZh
            ? {
                play: "播放语音消息",
                pause: "暂停语音消息",
                seek: "跳转进度",
                position: (elapsed, total) => `${elapsed} / ${total}`,
                speed: (speed) => `播放速度 ${speed} 倍，按下切换`,
              }
            : undefined
        }
      />
    </div>
  );
}
