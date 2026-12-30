import type { ComponentSource } from "./components";

const REGISTRY_HOMEPAGE = "https://github.com/zhihui-hu/one-ui";

export const baseComponentSources: ComponentSource[] = [
  {
    href: "/components/accordion",
    category: "layout",
    registry: "accordion",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/accordion.tsx`,
    dependencies: [{ name: "lucide-react" }],
    props: [
      { name: "type", type: "\"single\" | \"multiple\"", default: "\"single\"" },
      { name: "collapsible", type: "boolean", default: "false" },
      { name: "defaultValue", type: "string | string[]" },
    ],
    usage: "import {\n  Accordion,\n  AccordionContent,\n  AccordionItem,\n  AccordionTrigger,\n} from \"@/components/ui/accordion\"\n\nexport function Example() {\n  return (\n    <Accordion type=\"single\" collapsible defaultValue=\"item-1\">\n      <AccordionItem value=\"item-1\">\n        <AccordionTrigger>Is it accessible?</AccordionTrigger>\n        <AccordionContent>Yes. It uses native button and region roles.</AccordionContent>\n      </AccordionItem>\n    </Accordion>\n  )\n}",
  },
  {
    href: "/components/alert",
    category: "feedback",
    registry: "alert",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/alert.tsx`,
    dependencies: [{ name: "class-variance-authority" }],
    props: [
      { name: "variant", type: "\"default\" | \"destructive\"", default: "\"default\"" },
      { name: "className", type: "string" },
    ],
    usage: "import { Alert, AlertDescription, AlertTitle } from \"@/components/ui/alert\"\n\nexport function Example() {\n  return (\n    <Alert>\n      <AlertTitle>Heads up</AlertTitle>\n      <AlertDescription>You can add components using the CLI.</AlertDescription>\n    </Alert>\n  )\n}",
  },
  {
    href: "/components/avatar",
    category: "display",
    registry: "avatar",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/avatar.tsx`,
    props: [
      { name: "hint", type: "string" },
      { name: "size", type: "\"sm\" | \"default\" | \"lg\"", default: "\"default\"" },
      { name: "className", type: "string" },
    ],
    usage: "import { Avatar, AvatarFallback, AvatarImage } from \"@/components/ui/avatar\"\n\nexport function Example() {\n  return (\n    <Avatar>\n      <AvatarImage src=\"https://github.com/zhihui-hu.png\" alt=\"User\" />\n      <AvatarFallback>ZH</AvatarFallback>\n    </Avatar>\n  )\n}",
  },
  {
    href: "/components/badge",
    category: "display",
    registry: "badge",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/badge.tsx`,
    dependencies: [{ name: "class-variance-authority" }],
    props: [
      { name: "variant", type: "\"default\" | \"secondary\" | \"destructive\" | \"outline\" | \"ghost\" | \"link\"", default: "\"default\"" },
      { name: "asChild", type: "boolean", default: "false" },
    ],
    usage: "import { Badge } from \"@/components/ui/badge\"\n\nexport function Example() {\n  return <Badge variant=\"secondary\">Beta</Badge>\n}",
  },
  {
    href: "/components/breadcrumb",
    category: "navigation",
    registry: "breadcrumb",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/breadcrumb.tsx`,
    dependencies: [{ name: "lucide-react" }],
    props: [
      { name: "asChild", type: "boolean", default: "false" },
      { name: "className", type: "string" },
    ],
    usage: "import {\n  Breadcrumb,\n  BreadcrumbItem,\n  BreadcrumbLink,\n  BreadcrumbList,\n  BreadcrumbPage,\n  BreadcrumbSeparator,\n} from \"@/components/ui/breadcrumb\"\n\nexport function Example() {\n  return (\n    <Breadcrumb>\n      <BreadcrumbList>\n        <BreadcrumbItem>\n          <BreadcrumbLink href=\"/\">Home</BreadcrumbLink>\n        </BreadcrumbItem>\n        <BreadcrumbSeparator />\n        <BreadcrumbItem>\n          <BreadcrumbPage>Components</BreadcrumbPage>\n        </BreadcrumbItem>\n      </BreadcrumbList>\n    </Breadcrumb>\n  )\n}",
  },
  {
    href: "/components/button",
    category: "general",
    registry: "button",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/button.tsx`,
    dependencies: [{ name: "class-variance-authority" }],
    props: [
      { name: "variant", type: "\"default\" | \"destructive\" | \"outline\" | \"secondary\" | \"ghost\" | \"link\"", default: "\"default\"" },
      { name: "size", type: "\"default\" | \"xs\" | \"sm\" | \"lg\" | \"icon\" | \"icon-xs\" | \"icon-sm\" | \"icon-lg\"", default: "\"default\"" },
      { name: "asChild", type: "boolean", default: "false" },
    ],
    usage: "import { Button } from \"@/components/ui/button\"\n\nexport function Example() {\n  return <Button variant=\"outline\">Click me</Button>\n}",
  },
  {
    href: "/components/card",
    category: "layout",
    registry: "card",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/card.tsx`,
    dependencies: [{ name: "@squircle-js/react" }],
    props: [
      { name: "variant", type: '"default" | "glass"', default: '"default"' },
      { name: "cornerRadius", type: "number", default: "24" },
      { name: "cornerSmoothing", type: "number", default: "1" },
      { name: "className", type: "string" },
    ],
    usage: "import {\n  Card,\n  CardContent,\n  CardDescription,\n  CardFooter,\n  CardHeader,\n  CardMedia,\n  CardTitle,\n} from \"@/components/ui/card\"\n\nexport function Example() {\n  return (\n    <Card variant=\"default\">\n      <CardMedia className=\"h-40\">\n        <img src=\"https://picsum.photos/200/300\" alt=\"Cover\" className=\"size-full object-cover\" />\n      </CardMedia>\n      <CardHeader>\n        <CardTitle>Torres del Paine</CardTitle>\n        <CardDescription>Patagonia, Chile</CardDescription>\n      </CardHeader>\n      <CardContent>Granite towers and turquoise glacial lakes.</CardContent>\n      <CardFooter>Explore Route</CardFooter>\n    </Card>\n  )\n}",
  },
  {
    href: "/components/checkbox",
    category: "inputs",
    registry: "checkbox",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/checkbox.tsx`,
    dependencies: [{ name: "lucide-react" }],
    props: [
      { name: "checked", type: "boolean | \"indeterminate\"" },
      { name: "defaultChecked", type: "boolean | \"indeterminate\"", default: "false" },
      { name: "onCheckedChange", type: "(checked: boolean | \"indeterminate\") => void" },
      { name: "disabled", type: "boolean", default: "false" },
    ],
    usage: "import { Checkbox } from \"@/components/ui/checkbox\"\nimport { Label } from \"@/components/ui/label\"\n\nexport function Example() {\n  return (\n    <div className=\"flex items-center gap-2\">\n      <Checkbox id=\"terms\" />\n      <Label htmlFor=\"terms\">Accept terms</Label>\n    </div>\n  )\n}",
  },
  {
    href: "/components/dialog",
    category: "feedback",
    registry: "dialog",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/dialog.tsx`,
    dependencies: [{ name: "lucide-react" }],
    props: [
      { name: "open", type: "boolean" },
      { name: "defaultOpen", type: "boolean", default: "false" },
      { name: "onOpenChange", type: "(open: boolean) => void" },
      { name: "showCloseButton", type: "boolean", default: "true" },
      { name: "responsive", type: "boolean", default: "true" },
      { name: "variant", type: '"default" | "glass"', default: '"default"' },
    ],
    usage: "import {\n  Dialog,\n  DialogContent,\n  DialogDescription,\n  DialogHeader,\n  DialogTitle,\n  DialogTrigger,\n} from \"@/components/ui/dialog\"\nimport { Button } from \"@/components/ui/button\"\n\nexport function Example() {\n  return (\n    <Dialog>\n      <DialogTrigger asChild>\n        <Button variant=\"outline\">Open dialog</Button>\n      </DialogTrigger>\n      <DialogContent>\n        <DialogHeader>\n          <DialogTitle>Edit profile</DialogTitle>\n          <DialogDescription>Make changes to your account here.</DialogDescription>\n        </DialogHeader>\n      </DialogContent>\n    </Dialog>\n  )\n}",
  },
  {
    href: "/components/drawer",
    category: "feedback",
    registry: "drawer",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/drawer.tsx`,
    dependencies: [{ name: "vaul" }],
    props: [
      { name: "open", type: "boolean" },
      { name: "onOpenChange", type: "(open: boolean) => void" },
      { name: "direction", type: "\"top\" | \"bottom\" | \"left\" | \"right\"", default: "\"bottom\"" },
    ],
    usage: "import {\n  Drawer,\n  DrawerClose,\n  DrawerContent,\n  DrawerDescription,\n  DrawerFooter,\n  DrawerHeader,\n  DrawerTitle,\n  DrawerTrigger,\n} from \"@/components/ui/drawer\"\nimport { Button } from \"@/components/ui/button\"\n\nexport function Example() {\n  return (\n    <Drawer>\n      <DrawerTrigger asChild>\n        <Button variant=\"outline\">Open drawer</Button>\n      </DrawerTrigger>\n      <DrawerContent>\n        <DrawerHeader>\n          <DrawerTitle>Move goal</DrawerTitle>\n          <DrawerDescription>Set your daily activity target.</DrawerDescription>\n        </DrawerHeader>\n        <DrawerFooter>\n          <DrawerClose asChild>\n            <Button variant=\"outline\">Close</Button>\n          </DrawerClose>\n        </DrawerFooter>\n      </DrawerContent>\n    </Drawer>\n  )\n}",
  },
  {
    href: "/components/dropdown-menu",
    category: "feedback",
    registry: "dropdown-menu",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/dropdown-menu.tsx`,
    dependencies: [{ name: "lucide-react" }],
    props: [
      { name: "open", type: "boolean" },
      { name: "onOpenChange", type: "(open: boolean) => void" },
      { name: "align", type: "\"start\" | \"center\" | \"end\"", default: "\"start\"" },
    ],
    usage: "import {\n  DropdownMenu,\n  DropdownMenuContent,\n  DropdownMenuItem,\n  DropdownMenuLabel,\n  DropdownMenuSeparator,\n  DropdownMenuTrigger,\n} from \"@/components/ui/dropdown-menu\"\nimport { Button } from \"@/components/ui/button\"\n\nexport function Example() {\n  return (\n    <DropdownMenu>\n      <DropdownMenuTrigger asChild>\n        <Button variant=\"outline\">Open</Button>\n      </DropdownMenuTrigger>\n      <DropdownMenuContent>\n        <DropdownMenuLabel>My Account</DropdownMenuLabel>\n        <DropdownMenuSeparator />\n        <DropdownMenuItem>Profile</DropdownMenuItem>\n        <DropdownMenuItem>Settings</DropdownMenuItem>\n      </DropdownMenuContent>\n    </DropdownMenu>\n  )\n}",
  },
  {
    href: "/components/empty",
    category: "layout",
    registry: "empty",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/empty.tsx`,
    dependencies: [{ name: "class-variance-authority" }],
    props: [
      { name: "variant", type: "\"default\" | \"icon\"", default: "\"default\"" },
      { name: "className", type: "string" },
    ],
    usage: "import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from \"@/components/ui/empty\"\n\nexport function Example() {\n  return (\n    <Empty>\n      <EmptyHeader>\n        <EmptyTitle>No projects yet</EmptyTitle>\n        <EmptyDescription>Create your first project to get started.</EmptyDescription>\n      </EmptyHeader>\n    </Empty>\n  )\n}",
  },
  {
    href: "/components/field",
    category: "inputs",
    registry: "field",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/field.tsx`,
    dependencies: [
      { name: "react-hook-form" },
      { name: "zod" },
      { name: "@hookform/resolvers" },
      { name: "class-variance-authority" },
    ],
    props: [
      { name: "control", type: "Control<TValues>" },
      { name: "name", type: "FieldPath<TValues>", required: true },
      { name: "label", type: "ReactNode", required: true },
      { name: "description", type: "ReactNode" },
      { name: "render", type: "FormFieldProps<TValues, TName>[\"render\"]", required: true },
      { name: "rules", type: "UseControllerProps<TValues, TName>[\"rules\"]" },
      { name: "id", type: "string" },
      { name: "disabled", type: "boolean" },
      { name: "orientation", type: "\"vertical\" | \"horizontal\" | \"responsive\"", default: "\"vertical\"" },
      { name: "errors", type: "ReadonlyArray<{ message?: string } | undefined>" },
      { name: "type", type: "string", default: "\"text\"" },
      { name: "placeholder", type: "string" },
    ],
    usage: `"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const schema = z.object({
  email: z.string().trim().pipe(z.email("Enter a valid email address.")),
})

export function Example() {
  const [submitted, setSubmitted] = useState("")
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
    mode: "onTouched",
  })

  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={form.handleSubmit(({ email }) => setSubmitted(email))}
      onChange={() => setSubmitted("")}
    >
      <FormField
        control={form.control}
        name="email"
        label="Email address"
        description="Used for account notifications."
        render={({ field }) => <Input {...field} type="email" required />}
      />
      <Button type="submit">Continue</Button>
      {submitted && <p role="status">Valid email: {submitted}</p>}
    </form>
  )
}`,
  },
  {
    href: "/components/item",
    category: "layout",
    registry: "item",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/item.tsx`,
    dependencies: [{ name: "class-variance-authority" }],
    props: [
      { name: "variant", type: "\"default\" | \"outline\" | \"muted\"", default: "\"default\"" },
      { name: "size", type: "\"default\" | \"sm\"", default: "\"default\"" },
      { name: "asChild", type: "boolean", default: "false" },
    ],
    usage: "import {\n  Item,\n  ItemContent,\n  ItemDescription,\n  ItemTitle,\n} from \"@/components/ui/item\"\n\nexport function Example() {\n  return (\n    <Item variant=\"outline\">\n      <ItemContent>\n        <ItemTitle>Two-factor authentication</ItemTitle>\n        <ItemDescription>Protect your account with an extra step.</ItemDescription>\n      </ItemContent>\n    </Item>\n  )\n}",
  },
  {
    href: "/components/kbd",
    category: "general",
    registry: "kbd",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/kbd.tsx`,
    props: [
      { name: "className", type: "string" },
    ],
    usage: "import { Kbd, KbdGroup } from \"@/components/ui/kbd\"\n\nexport function Example() {\n  return (\n    <KbdGroup>\n      <Kbd>⌘</Kbd>\n      <Kbd>K</Kbd>\n    </KbdGroup>\n  )\n}",
  },
  {
    href: "/components/pagination",
    category: "navigation",
    registry: "pagination",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/pagination.tsx`,
    dependencies: [{ name: "lucide-react" }],
    props: [
      { name: "isActive", type: "boolean", default: "false" },
      { name: "size", type: "\"default\" | \"sm\" | \"lg\" | \"icon\"", default: "\"icon\"" },
    ],
    usage: "import {\n  Pagination,\n  PaginationContent,\n  PaginationItem,\n  PaginationLink,\n  PaginationNext,\n  PaginationPrevious,\n} from \"@/components/ui/pagination\"\n\nexport function Example() {\n  return (\n    <Pagination>\n      <PaginationContent>\n        <PaginationItem>\n          <PaginationPrevious href=\"#\" />\n        </PaginationItem>\n        <PaginationItem>\n          <PaginationLink href=\"#\" isActive>1</PaginationLink>\n        </PaginationItem>\n        <PaginationItem>\n          <PaginationNext href=\"#\" />\n        </PaginationItem>\n      </PaginationContent>\n    </Pagination>\n  )\n}",
  },
  {
    href: "/components/popover",
    category: "feedback",
    registry: "popover",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/popover.tsx`,
    props: [
      { name: "open", type: "boolean" },
      { name: "onOpenChange", type: "(open: boolean) => void" },
      { name: "align", type: "\"start\" | \"center\" | \"end\"", default: "\"center\"" },
      { name: "side", type: "\"top\" | \"bottom\"", default: "\"bottom\"" },
    ],
    usage: "import { Popover, PopoverContent, PopoverTrigger } from \"@/components/ui/popover\"\nimport { Button } from \"@/components/ui/button\"\n\nexport function Example() {\n  return (\n    <Popover>\n      <PopoverTrigger asChild>\n        <Button variant=\"outline\">Open popover</Button>\n      </PopoverTrigger>\n      <PopoverContent>Place content for the popover here.</PopoverContent>\n    </Popover>\n  )\n}",
  },
  {
    href: "/components/progress",
    category: "feedback",
    registry: "progress",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/progress.tsx`,
    props: [
      { name: "value", type: "number | null", default: "0" },
      { name: "max", type: "number", default: "100" },
    ],
    usage: "import { Progress } from \"@/components/ui/progress\"\n\nexport function Example() {\n  return <Progress value={60} />\n}",
  },
  {
    href: "/components/radio-group",
    category: "inputs",
    registry: "radio-group",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/radio-group.tsx`,
    dependencies: [{ name: "lucide-react" }],
    props: [
      { name: "value", type: "string" },
      { name: "defaultValue", type: "string" },
      { name: "onValueChange", type: "(value: string) => void" },
      { name: "disabled", type: "boolean", default: "false" },
    ],
    usage: "import { Label } from \"@/components/ui/label\"\nimport { RadioGroup, RadioGroupItem } from \"@/components/ui/radio-group\"\n\nexport function Example() {\n  return (\n    <RadioGroup defaultValue=\"comfortable\">\n      <div className=\"flex items-center gap-2\">\n        <RadioGroupItem value=\"default\" id=\"r1\" />\n        <Label htmlFor=\"r1\">Default</Label>\n      </div>\n      <div className=\"flex items-center gap-2\">\n        <RadioGroupItem value=\"comfortable\" id=\"r2\" />\n        <Label htmlFor=\"r2\">Comfortable</Label>\n      </div>\n    </RadioGroup>\n  )\n}",
  },
  {
    href: "/components/scroll-area",
    category: "layout",
    registry: "scroll-area",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/scroll-area.tsx`,
    props: [
      { name: "edgeEffect", type: '"none" | "soft" | "hard"', default: '"none"' },
      { name: "className", type: "string" },
    ],
    usage: "import { ScrollArea } from \"@/components/ui/scroll-area\"\n\nexport function Example() {\n  return (\n    <ScrollArea className=\"h-48 w-64 rounded-md border p-4\">\n      Long scrollable content goes here.\n    </ScrollArea>\n  )\n}",
  },
  {
    href: "/components/select",
    category: "inputs",
    registry: "select",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/select.tsx`,
    dependencies: [{ name: "lucide-react" }],
    props: [
      { name: "value", type: "string" },
      { name: "defaultValue", type: "string" },
      { name: "onValueChange", type: "(value: string) => void" },
      { name: "disabled", type: "boolean", default: "false" },
    ],
    usage: "import {\n  Select,\n  SelectContent,\n  SelectItem,\n  SelectTrigger,\n  SelectValue,\n} from \"@/components/ui/select\"\n\nexport function Example() {\n  return (\n    <Select defaultValue=\"apple\">\n      <SelectTrigger className=\"w-44\">\n        <SelectValue placeholder=\"Pick a fruit\" />\n      </SelectTrigger>\n      <SelectContent>\n        <SelectItem value=\"apple\">Apple</SelectItem>\n        <SelectItem value=\"banana\">Banana</SelectItem>\n      </SelectContent>\n    </Select>\n  )\n}",
  },
  {
    href: "/components/separator",
    category: "layout",
    registry: "separator",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/separator.tsx`,
    props: [
      { name: "orientation", type: "\"horizontal\" | \"vertical\"", default: "\"horizontal\"" },
      { name: "decorative", type: "boolean", default: "true" },
    ],
    usage: "import { Separator } from \"@/components/ui/separator\"\n\nexport function Example() {\n  return <Separator className=\"my-4\" />\n}",
  },
  {
    href: "/components/skeleton",
    category: "feedback",
    registry: "skeleton",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/skeleton.tsx`,
    props: [
      { name: "loading", type: "boolean" },
      { name: "fallback", type: "ReactNode" },
      { name: "children", type: "ReactNode" },
      { name: "className", type: "string" },
    ],
    usage: "import { Skeleton } from \"@/components/ui/skeleton\"\n\nexport function Example() {\n  return <Skeleton className=\"h-4 w-48\" />\n}",
  },
  {
    href: "/components/spinner",
    category: "feedback",
    registry: "spinner",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/spinner.tsx`,
    props: [
      { name: "animating", type: "boolean", default: "true" },
      { name: "hidesWhenStopped", type: "boolean", default: "false" },
      { name: "className", type: "string" },
    ],
    usage: "import { Spinner } from \"@/components/ui/spinner\"\n\nexport function Example() {\n  return <Spinner className=\"size-5\" />\n}",
  },
  {
    href: "/components/switch",
    category: "inputs",
    isNew: true,
    registry: "switch",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/switch.tsx`,
    props: [
      { name: "checked", type: "boolean" },
      { name: "defaultChecked", type: "boolean", default: "false" },
      { name: "onCheckedChange", type: "(checked: boolean) => void" },
      { name: "onChange", type: "(checked: boolean) => void" },
      { name: "size", type: '"sm" | "md" | "lg" | "default"', default: '"md"' },
      { name: "label", type: "string" },
      { name: "description", type: "string" },
      { name: "labelSide", type: '"left" | "right"', default: '"right"' },
      { name: "color", type: "string" },
      { name: "theme", type: '"light" | "dark"' },
      { name: "name", type: "string" },
      { name: "value", type: "string", default: '"on"' },
      { name: "disabled", type: "boolean", default: "false" },
      { name: "lensScale", type: "number", default: "1.55" },
      { name: "refraction", type: "number", default: "26" },
      { name: "knobBounce", type: "number", default: "0.3" },
      { name: "sound", type: 'boolean | "mechanical" | "glass" | "bubble"', default: "true" },
    ],
    usage: `import { Switch } from "@/components/ui/switch"

export function Example() {
  return <Switch label="Notifications" description="Banners and sounds" defaultChecked />
}`,
  },
  {
    href: "/components/table",
    category: "display",
    registry: "table",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/table.tsx`,
    props: [
      { name: "className", type: "string" },
    ],
    usage: "import {\n  Table,\n  TableBody,\n  TableCell,\n  TableHead,\n  TableHeader,\n  TableRow,\n} from \"@/components/ui/table\"\n\nexport function Example() {\n  return (\n    <Table>\n      <TableHeader>\n        <TableRow>\n          <TableHead>Invoice</TableHead>\n          <TableHead>Status</TableHead>\n        </TableRow>\n      </TableHeader>\n      <TableBody>\n        <TableRow>\n          <TableCell>INV-001</TableCell>\n          <TableCell>Paid</TableCell>\n        </TableRow>\n      </TableBody>\n    </Table>\n  )\n}",
  },
  {
    href: "/components/textarea",
    category: "inputs",
    registry: "textarea",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/textarea.tsx`,
    props: [
      { name: "placeholder", type: "string" },
      { name: "disabled", type: "boolean", default: "false" },
    ],
    usage: "import { Textarea } from \"@/components/ui/textarea\"\n\nexport function Example() {\n  return <Textarea placeholder=\"Type your message here.\" />\n}",
  },
  {
    href: "/components/toggle",
    category: "general",
    registry: "toggle",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/toggle.tsx`,
    dependencies: [{ name: "class-variance-authority" }],
    props: [
      { name: "pressed", type: "boolean" },
      { name: "defaultPressed", type: "boolean", default: "false" },
      { name: "onPressedChange", type: "(pressed: boolean) => void" },
      { name: "variant", type: "\"default\" | \"outline\"", default: "\"default\"" },
      { name: "size", type: "\"default\" | \"sm\" | \"lg\"", default: "\"default\"" },
    ],
    usage: "import { Toggle } from \"@/components/ui/toggle\"\n\nexport function Example() {\n  return <Toggle aria-label=\"Toggle bold\">B</Toggle>\n}",
  },
  {
    href: "/components/tooltip",
    category: "feedback",
    registry: "tooltip",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/tooltip.tsx`,
    props: [
      { name: "delayDuration", type: "number", default: "150" },
      { name: "skipDelayDuration", type: "number", default: "300" },
      { name: "side", type: "\"top\" | \"bottom\" | \"left\" | \"right\"", default: "\"top\"" },
    ],
    usage: "import {\n  Tooltip,\n  TooltipContent,\n  TooltipProvider,\n  TooltipTrigger,\n} from \"@/components/ui/tooltip\"\nimport { Button } from \"@/components/ui/button\"\n\nexport function Example() {\n  return (\n    <TooltipProvider>\n      <Tooltip>\n        <TooltipTrigger asChild>\n          <Button variant=\"outline\">Hover</Button>\n        </TooltipTrigger>\n        <TooltipContent>Add to library</TooltipContent>\n      </Tooltip>\n    </TooltipProvider>\n  )\n}",
  },
];
