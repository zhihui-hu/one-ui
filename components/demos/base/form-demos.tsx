"use client";

import * as React from "react";
import {
  ArchiveIcon,
  BoldIcon,
  MailIcon,
  SearchIcon,
  Trash2Icon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "@/components/ui/button-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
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
import { Slider } from "@/components/ui/slider";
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
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
          <Button size="icon" variant="outline" aria-label="Mail">
            <MailIcon />
          </Button>
        </div>
      </Stage>
    );
  },

  "button-group": function ButtonGroupDemo() {
    return (
      <Stage>
        <div className="flex flex-col items-center gap-4">
          <ButtonGroup>
            <Button variant="outline">
              <ArchiveIcon />
              Archive
            </Button>
            <Button variant="outline">
              <BoldIcon />
              Format
            </Button>
            <ButtonGroupSeparator />
            <Button variant="outline">
              <Trash2Icon />
              Delete
            </Button>
          </ButtonGroup>
          <ButtonGroup>
            <ButtonGroupText>https://</ButtonGroupText>
            <Input
              placeholder="ui.huzhihui.com"
              className="w-48 rounded-l-none"
            />
          </ButtonGroup>
        </div>
      </Stage>
    );
  },

  input: function InputDemo() {
    return (
      <Stage>
        <div className="grid w-full max-w-sm gap-3">
          <Input type="email" placeholder="you@example.com" />
          <Input type="text" placeholder="Disabled input" disabled />
        </div>
      </Stage>
    );
  },

  "input-group": function InputGroupDemo() {
    const [query, setQuery] = React.useState("");
    return (
      <Stage>
        <div className="grid w-full max-w-sm gap-3">
          <InputGroup>
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search components..."
            />
            {query ? (
              <InputGroupAddon align="inline-end">
                <InputGroupButton onClick={() => setQuery("")}>
                  Clear
                </InputGroupButton>
              </InputGroupAddon>
            ) : null}
          </InputGroup>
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

  label: function LabelDemo() {
    return (
      <Stage>
        <div className="grid w-full max-w-xs gap-2">
          <Label htmlFor="demo-username">Username</Label>
          <Input id="demo-username" placeholder="@zhihui" />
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
    const [enabled, setEnabled] = React.useState(true);
    return (
      <Stage>
        <div className="flex items-center gap-3">
          <Switch
            id="demo-switch"
            checked={enabled}
            onCheckedChange={setEnabled}
          />
          <Label htmlFor="demo-switch">
            Notifications {enabled ? "On" : "Off"}
          </Label>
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

  "native-select": function NativeSelectDemo() {
    return (
      <Stage>
        <NativeSelect defaultValue="utc">
          <NativeSelectOption value="utc">UTC (GMT+0)</NativeSelectOption>
          <NativeSelectOption value="pst">Pacific (GMT-8)</NativeSelectOption>
          <NativeSelectOption value="cst">China (GMT+8)</NativeSelectOption>
        </NativeSelect>
      </Stage>
    );
  },

  slider: function SliderDemo() {
    const [value, setValue] = React.useState([45]);
    return (
      <Stage>
        <div className="grid w-full max-w-xs gap-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Volume</span>
            <span className="text-muted-foreground tabular-nums">
              {value[0]}%
            </span>
          </div>
          <Slider value={value} onValueChange={setValue} max={100} step={1} />
        </div>
      </Stage>
    );
  },

  field: function FieldDemo() {
    const [email, setEmail] = React.useState("hello@one-ui");
    const invalid = email.length > 0 && !email.includes(".");
    return (
      <Stage>
        <FieldGroup className="max-w-sm">
          <Field data-invalid={invalid || undefined}>
            <FieldLabel htmlFor="demo-field-email">Email</FieldLabel>
            <Input
              id="demo-field-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={invalid || undefined}
            />
            <FieldDescription>
              Used for account notifications only.
            </FieldDescription>
            {invalid ? (
              <FieldError
                errors={[{ message: "Enter a valid domain name." }]}
              />
            ) : null}
          </Field>
        </FieldGroup>
      </Stage>
    );
  },
};
