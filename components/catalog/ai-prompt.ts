import { installCommand, type ComponentProp } from "@/lib/components";

export type AiPromptInput = {
  name?: string;
  registry: string;
  description?: string;
  interaction?: string;
  usage?: string;
  dependencies?: readonly string[];
  props?: readonly Pick<ComponentProp, "name" | "type" | "description">[];
  lang: "en" | "zh";
};

export function buildAiPrompt({
  name,
  registry,
  description,
  interaction,
  usage,
  dependencies,
  props,
  lang,
}: AiPromptInput): string {
  const zh = lang === "zh";
  const cmd = installCommand({ registry }, "npm") ?? `npx shadcn@latest add @one-ui/${registry}`;
  const title = name ? `${name} (${registry})` : registry;

  const lines: string[] = [];

  if (zh) {
    lines.push(`请在当前项目中安装并集成 One UI 的「${title}」组件：`);
    if (description) lines.push(`\n简介：${description}`);
    if (interaction) lines.push(`交互说明：${interaction}`);
    lines.push(`\n1. 安装命令：\n\`\`\`bash\n${cmd}\n\`\`\``);
    if (dependencies && dependencies.length > 0) {
      lines.push(`\n2. 相关依赖：${dependencies.join(", ")}`);
    }
    if (props && props.length > 0) {
      const topProps = props
        .slice(0, 8)
        .map((p) => `- \`${p.name}\` (${p.type}): ${p.description}`)
        .join("\n");
      lines.push(`\n常用属性：\n${topProps}`);
    }
    if (usage) {
      lines.push(`\n参考用法：\n\`\`\`tsx\n${usage.trim()}\n\`\`\``);
    }
    lines.push(
      `\n要求：优先直接运行安装命令拉取组件源码，保持与当前项目主题色和深浅色模式一致，并确保 TypeScript 类型与无障碍属性完整。`,
    );
  } else {
    lines.push(`Install and integrate the One UI "${title}" component into this project:`);
    if (description) lines.push(`\nSummary: ${description}`);
    if (interaction) lines.push(`Interaction: ${interaction}`);
    lines.push(`\n1. Install via shadcn CLI:\n\`\`\`bash\n${cmd}\n\`\`\``);
    if (dependencies && dependencies.length > 0) {
      lines.push(`\n2. Dependencies: ${dependencies.join(", ")}`);
    }
    if (props && props.length > 0) {
      const topProps = props
        .slice(0, 8)
        .map((p) => `- \`${p.name}\` (${p.type}): ${p.description}`)
        .join("\n");
      lines.push(`\nKey props:\n${topProps}`);
    }
    if (usage) {
      lines.push(`\nUsage example:\n\`\`\`tsx\n${usage.trim()}\n\`\`\``);
    }
    lines.push(
      `\nRequirements: install using the registry command above, match the project's theme tokens (light/dark), and preserve accessibility and TypeScript types.`,
    );
  }

  return lines.join("\n");
}
