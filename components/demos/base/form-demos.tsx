"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import {
  ArchiveIcon,
  BoldIcon,
  MailIcon,
  Trash2Icon,
} from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import {
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
} from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

function Stage({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid h-full w-full place-items-center p-6">{children}</div>
  );
}

export const formDemos: Record<string, React.ComponentType> = {
  button: function ButtonDemo() {
    return (
      <Stage>
        <div className="flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Button>Default</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="destructive">Destructive</Button>
            <Button size="icon" variant="outline" aria-label="Mail">
              <MailIcon />
            </Button>
          </div>
          <ButtonGroup>
            <Button variant="outline" size="sm">
              <ArchiveIcon />
              Archive
            </Button>
            <Button variant="outline" size="sm">
              <BoldIcon />
              Format
            </Button>
            <ButtonGroupSeparator />
            <Button variant="outline" size="sm">
              <Trash2Icon />
              Delete
            </Button>
          </ButtonGroup>
        </div>
      </Stage>
    );
  },

  textarea: function TextareaDemo() {
    return (
      <Stage>
        <div className="grid w-full max-w-sm gap-2">
          <Label htmlFor="demo-bio">Bio</Label>
          <Textarea
            id="demo-bio"
            placeholder="Write a short note about yourself..."
          />
        </div>
      </Stage>
    );
  },

  checkbox: function CheckboxDemo() {
    const [checked, setChecked] = React.useState<boolean | "indeterminate">(
      true,
    );
    return (
      <Stage>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <Checkbox
              id="demo-terms"
              checked={checked}
              onCheckedChange={setChecked}
            />
            <Label htmlFor="demo-terms">Accept terms and conditions</Label>
          </div>
          <div className="flex items-center gap-2.5">
            <Checkbox id="demo-indeterminate" defaultChecked="indeterminate" />
            <Label htmlFor="demo-indeterminate">Indeterminate state</Label>
          </div>
        </div>
      </Stage>
    );
  },

  "radio-group": function RadioGroupDemo() {
    const [density, setDensity] = React.useState("comfortable");
    return (
      <Stage>
        <RadioGroup value={density} onValueChange={setDensity}>
          <div className="flex items-center gap-2.5">
            <RadioGroupItem value="compact" id="rg-compact" />
            <Label htmlFor="rg-compact">Compact</Label>
          </div>
          <div className="flex items-center gap-2.5">
            <RadioGroupItem value="comfortable" id="rg-comfortable" />
            <Label htmlFor="rg-comfortable">Comfortable</Label>
          </div>
          <div className="flex items-center gap-2.5">
            <RadioGroupItem value="spacious" id="rg-spacious" />
            <Label htmlFor="rg-spacious">Spacious</Label>
          </div>
        </RadioGroup>
      </Stage>
    );
  },

  switch: function SwitchDemo() {
    const { lang } = useI18n();
    const [enabled, setEnabled] = React.useState(true);
    const [tone, setTone] = React.useState("default");
    const options = [
      ["default", "Default", "默认"], ["mechanical", "Mechanical", "机械"], ["glass", "Glass", "玻璃"],
      ["bubble", "Bubble", "气泡"], ["off", "Silent", "静音"],
    ];
    return (
      <Stage>
        <div className="flex max-w-full flex-col items-center gap-6">
          <Switch
            label={lang === "zh" ? "通知" : "Notifications"}
            description={lang === "zh" ? "横幅与声音" : "Banners and sounds"}
            checked={enabled}
            sound={tone === "mechanical" || tone === "glass" || tone === "bubble" ? tone : tone !== "off"}
            onCheckedChange={setEnabled}
          />
          <div role="group" aria-label={lang === "zh" ? "开关音色" : "Switch sound"} className="flex flex-wrap justify-center gap-1">
            {options.map(([id, en, zh]) => (
              <button key={id} type="button" onClick={() => setTone(id)} aria-pressed={id === tone}
                className="cursor-pointer rounded-full bg-muted px-2.5 py-1.5 text-xs aria-pressed:bg-foreground aria-pressed:text-background">
                {lang === "zh" ? zh : en}
              </button>
            ))}
          </div>
        </div>
      </Stage>
    );
  },

  select: function SelectDemo() {
    const [value, setValue] = React.useState("system");
    return (
      <Stage>
        <Select value={value} onValueChange={setValue}>
          <SelectTrigger className="w-52">
            <SelectValue placeholder="Choose a theme" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Appearance</SelectLabel>
              <SelectItem value="light">Light</SelectItem>
              <SelectItem value="dark">Dark</SelectItem>
              <SelectItem value="system">System</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Stage>
    );
  },

  field: dynamic(() => import("./field-demo")),
};
