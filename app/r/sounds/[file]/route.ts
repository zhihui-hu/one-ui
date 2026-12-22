import { registryItemUrl } from "@/lib/site";
import { SOUND_NAMES, SOUNDS } from "@/lib/sound-presets";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return SOUND_NAMES.map((name) => ({ file: `${name}.json` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const name = SOUND_NAMES.find((key) => file === `${key}.json`);
  if (!name) return new Response(null, { status: 404 });
  const slug = "sound-" + name.replace(/[A-Z]/g, (letter) => "-" + letter.toLowerCase());
  const play = "play" + name[0].toUpperCase() + name.slice(1);
  const content = `import { playNotes, type PlaySoundOptions } from "@/lib/sound-player";
import type { SoundNote } from "@/lib/sound-engine";

const notes: SoundNote[] = ${JSON.stringify(SOUNDS[name], null, 2)};

export function ${play}(options: PlaySoundOptions = {}) {
  playNotes(notes, options);
}
`;
  return Response.json({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: slug,
    type: "registry:lib",
    title: name,
    description: "One UI Web Audio cue.",
    registryDependencies: [registryItemUrl("sound-player")],
    files: [{ path: `lib/${slug}.ts`, type: "registry:lib", content }],
  });
}
