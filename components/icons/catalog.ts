import {
  AlertCircle,
  AlertTriangle,
  Archive,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  AtSign,
  Battery,
  Bell,
  BellOff,
  Bluetooth,
  BookOpen,
  Bookmark,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
  Clipboard,
  Code,
  Columns2,
  Compass,
  Copy,
  Cpu,
  CreditCard,
  Database,
  Download,
  ExternalLink,
  File,
  FileCode,
  FileText,
  Filter,
  Flame,
  Folder,
  FolderOpen,
  FolderPlus,
  Gift,
  Globe,
  HelpCircle,
  Home,
  Image,
  Inbox,
  Info,
  Laptop,
  LayoutGrid,
  LayoutList,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Maximize2,
  Menu,
  MessageCircle,
  MessageSquare,
  Mic,
  MicOff,
  Minimize2,
  Minus,
  Monitor,
  Moon,
  MoreHorizontal,
  MoreVertical,
  Music,
  Package,
  PanelLeft,
  PanelRight,
  Paperclip,
  Pause,
  Pencil,
  Percent,
  Phone,
  Play,
  Plus,
  Receipt,
  Redo2,
  RefreshCw,
  Rows2,
  Search,
  Send,
  Settings,
  Share2,
  Shield,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sidebar,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Square,
  Store,
  Sun,
  Tag,
  Terminal,
  Trash2,
  Truck,
  Undo2,
  Unlock,
  Upload,
  User,
  Users,
  Video,
  Volume2,
  VolumeX,
  Wallet,
  Wifi,
  X,
  XCircle,
  Zap,
  type LucideIcon,
} from "lucide-react";

export type IconCategory =
  | "navigation"
  | "actions"
  | "communication"
  | "media"
  | "files"
  | "layout"
  | "system"
  | "status"
  | "commerce"
  | "development"
  | "users";

export type CategoryFilter = "all" | IconCategory;
export type CopyFormat = "jsx" | "import" | "name";

export interface IconEntry {
  name: string;
  component: LucideIcon;
  category: IconCategory;
  keywords: readonly string[];
}

const SIZE_CLASS_MAP: Record<number, string> = {
  16: "size-4",
  18: "size-4.5",
  20: "size-5",
  22: "size-5.5",
  24: "size-6",
  26: "size-6.5",
  28: "size-7",
  30: "size-7.5",
  32: "size-8",
};

export const ICON_CATEGORY_LIST: readonly {
  id: CategoryFilter;
  en: string;
  zh: string;
}[] = [
  { id: "all", en: "All", zh: "全部" },
  { id: "navigation", en: "Navigation", zh: "导航" },
  { id: "actions", en: "Actions", zh: "操作" },
  { id: "communication", en: "Communication", zh: "通信" },
  { id: "media", en: "Media", zh: "媒体" },
  { id: "files", en: "Files", zh: "文件" },
  { id: "layout", en: "Layout", zh: "布局" },
  { id: "system", en: "System", zh: "系统" },
  { id: "status", en: "Status", zh: "状态" },
  { id: "commerce", en: "Commerce", zh: "商业" },
  { id: "development", en: "Development", zh: "开发" },
  { id: "users", en: "Users", zh: "用户" },
];

export const ICONS: readonly IconEntry[] = [
  // navigation
  { name: "Home", component: Home, category: "navigation", keywords: ["house", "index", "start", "首页", "主页"] },
  { name: "ArrowLeft", component: ArrowLeft, category: "navigation", keywords: ["back", "previous", "左箭头", "返回"] },
  { name: "ArrowRight", component: ArrowRight, category: "navigation", keywords: ["next", "forward", "右箭头", "前进"] },
  { name: "ArrowUp", component: ArrowUp, category: "navigation", keywords: ["top", "upward", "上箭头", "向上"] },
  { name: "ArrowDown", component: ArrowDown, category: "navigation", keywords: ["bottom", "downward", "下箭头", "向下"] },
  { name: "ArrowUpRight", component: ArrowUpRight, category: "navigation", keywords: ["link", "external", "跳转", "外链"] },
  { name: "ChevronLeft", component: ChevronLeft, category: "navigation", keywords: ["back", "prev", "向左", "折叠"] },
  { name: "ChevronRight", component: ChevronRight, category: "navigation", keywords: ["next", "forward", "向右", "展开"] },
  { name: "ChevronDown", component: ChevronDown, category: "navigation", keywords: ["dropdown", "expand", "下拉", "展开"] },
  { name: "ChevronUp", component: ChevronUp, category: "navigation", keywords: ["collapse", "up", "收起", "向上"] },
  { name: "ChevronsUpDown", component: ChevronsUpDown, category: "navigation", keywords: ["sort", "select", "排序", "切换"] },
  { name: "Compass", component: Compass, category: "navigation", keywords: ["explore", "discover", "指南针", "探索"] },
  { name: "MapPin", component: MapPin, category: "navigation", keywords: ["location", "place", "定位", "地址"] },
  { name: "ExternalLink", component: ExternalLink, category: "navigation", keywords: ["open", "new tab", "外部链接", "打开"] },

  // actions
  { name: "Search", component: Search, category: "actions", keywords: ["find", "lookup", "搜索", "查找"] },
  { name: "Plus", component: Plus, category: "actions", keywords: ["add", "create", "new", "添加", "新建"] },
  { name: "Minus", component: Minus, category: "actions", keywords: ["remove", "subtract", "减少", "移除"] },
  { name: "X", component: X, category: "actions", keywords: ["close", "cancel", "clear", "关闭", "取消"] },
  { name: "Check", component: Check, category: "actions", keywords: ["done", "confirm", "tick", "确认", "完成"] },
  { name: "Copy", component: Copy, category: "actions", keywords: ["duplicate", "clone", "复制", "拷贝"] },
  { name: "Clipboard", component: Clipboard, category: "actions", keywords: ["paste", "board", "剪贴板", "粘贴"] },
  { name: "Pencil", component: Pencil, category: "actions", keywords: ["edit", "write", "rename", "编辑", "修改"] },
  { name: "Trash2", component: Trash2, category: "actions", keywords: ["delete", "remove", "bin", "删除", "回收站"] },
  { name: "Download", component: Download, category: "actions", keywords: ["save", "export", "下载", "导出"] },
  { name: "Upload", component: Upload, category: "actions", keywords: ["import", "publish", "上传", "导入"] },
  { name: "Share2", component: Share2, category: "actions", keywords: ["forward", "social", "分享", "转发"] },
  { name: "RefreshCw", component: RefreshCw, category: "actions", keywords: ["reload", "sync", "刷新", "同步"] },
  { name: "Filter", component: Filter, category: "actions", keywords: ["funnel", "refine", "筛选", "过滤"] },
  { name: "Undo2", component: Undo2, category: "actions", keywords: ["revert", "back", "撤销", "回退"] },
  { name: "Redo2", component: Redo2, category: "actions", keywords: ["repeat", "forward", "重做", "恢复"] },

  // media
  { name: "Play", component: Play, category: "media", keywords: ["start", "video", "audio", "播放", "开始"] },
  { name: "Pause", component: Pause, category: "media", keywords: ["hold", "wait", "暂停"] },
  { name: "Square", component: Square, category: "media", keywords: ["stop", "block", "停止", "方块"] },
  { name: "SkipBack", component: SkipBack, category: "media", keywords: ["previous", "track", "上一首", "后退"] },
  { name: "SkipForward", component: SkipForward, category: "media", keywords: ["next", "track", "下一首", "快进"] },
  { name: "Volume2", component: Volume2, category: "media", keywords: ["sound", "speaker", "audio", "音量", "声音"] },
  { name: "VolumeX", component: VolumeX, category: "media", keywords: ["mute", "silent", "静音", "关闭声音"] },
  { name: "Mic", component: Mic, category: "media", keywords: ["microphone", "voice", "record", "麦克风", "语音"] },
  { name: "MicOff", component: MicOff, category: "media", keywords: ["mute", "voice off", "关闭麦克风", "静音"] },
  { name: "Camera", component: Camera, category: "media", keywords: ["photo", "capture", "相机", "拍照"] },
  { name: "Image", component: Image, category: "media", keywords: ["picture", "gallery", "photo", "图片", "相册"] },
  { name: "Video", component: Video, category: "media", keywords: ["movie", "film", "call", "视频", "录像"] },
  { name: "Music", component: Music, category: "media", keywords: ["song", "audio", "melody", "音乐", "歌曲"] },

  // communication
  { name: "Mail", component: Mail, category: "communication", keywords: ["email", "envelope", "邮件", "邮箱"] },
  { name: "Send", component: Send, category: "communication", keywords: ["submit", "paper plane", "发送", "提交"] },
  { name: "MessageSquare", component: MessageSquare, category: "communication", keywords: ["chat", "comment", "消息", "评论"] },
  { name: "MessageCircle", component: MessageCircle, category: "communication", keywords: ["chat", "bubble", "对话", "聊天"] },
  { name: "Phone", component: Phone, category: "communication", keywords: ["call", "contact", "电话", "通话"] },
  { name: "Bell", component: Bell, category: "communication", keywords: ["notification", "alert", "通知", "提醒"] },
  { name: "BellOff", component: BellOff, category: "communication", keywords: ["mute", "silent", "关闭通知", "免打扰"] },
  { name: "Inbox", component: Inbox, category: "communication", keywords: ["messages", "tray", "收件箱"] },
  { name: "AtSign", component: AtSign, category: "communication", keywords: ["mention", "email", "提及", "艾特"] },
  { name: "Globe", component: Globe, category: "communication", keywords: ["web", "world", "language", "地球", "语言", "网络"] },

  // users
  { name: "Users", component: Users, category: "users", keywords: ["team", "group", "people", "团队", "成员"] },
  { name: "User", component: User, category: "users", keywords: ["profile", "account", "person", "用户", "个人"] },

  // files
  { name: "File", component: File, category: "files", keywords: ["document", "page", "文件", "文档"] },
  { name: "FileText", component: FileText, category: "files", keywords: ["article", "notes", "文本", "文档"] },
  { name: "FileCode", component: FileCode, category: "files", keywords: ["source", "script", "代码文件", "源码"] },
  { name: "Folder", component: Folder, category: "files", keywords: ["directory", "group", "文件夹", "目录"] },
  { name: "FolderOpen", component: FolderOpen, category: "files", keywords: ["browse", "directory", "打开文件夹"] },
  { name: "FolderPlus", component: FolderPlus, category: "files", keywords: ["new folder", "create", "新建文件夹"] },
  { name: "Paperclip", component: Paperclip, category: "files", keywords: ["attach", "attachment", "附件", "回形针"] },
  { name: "Bookmark", component: Bookmark, category: "files", keywords: ["save", "favorite", "书签", "收藏"] },
  { name: "Archive", component: Archive, category: "files", keywords: ["box", "store", "归档", "压缩"] },
  { name: "BookOpen", component: BookOpen, category: "files", keywords: ["docs", "read", "guide", "阅读", "文档"] },

  // development
  { name: "Code", component: Code, category: "development", keywords: ["brackets", "dev", "代码", "开发"] },
  { name: "Terminal", component: Terminal, category: "development", keywords: ["cli", "shell", "console", "终端", "命令行"] },
  { name: "Cpu", component: Cpu, category: "development", keywords: ["chip", "processor", "hardware", "处理器", "芯片"] },
  { name: "Database", component: Database, category: "development", keywords: ["storage", "sql", "server", "数据库", "存储"] },

  // system
  { name: "Settings", component: Settings, category: "system", keywords: ["gear", "preferences", "config", "设置", "配置"] },
  { name: "SlidersHorizontal", component: SlidersHorizontal, category: "system", keywords: ["controls", "adjust", "调节", "参数"] },
  { name: "Sun", component: Sun, category: "system", keywords: ["light", "day", "bright", "浅色", "太阳"] },
  { name: "Moon", component: Moon, category: "system", keywords: ["dark", "night", "theme", "深色", "月亮"] },
  { name: "Monitor", component: Monitor, category: "system", keywords: ["desktop", "screen", "display", "显示器", "桌面"] },
  { name: "Smartphone", component: Smartphone, category: "system", keywords: ["mobile", "device", "手机", "移动端"] },
  { name: "Laptop", component: Laptop, category: "system", keywords: ["computer", "notebook", "笔记本", "电脑"] },
  { name: "Wifi", component: Wifi, category: "system", keywords: ["network", "wireless", "无线", "网络"] },
  { name: "Bluetooth", component: Bluetooth, category: "system", keywords: ["wireless", "pair", "蓝牙"] },
  { name: "Battery", component: Battery, category: "system", keywords: ["power", "charge", "电池", "电量"] },
  { name: "Lock", component: Lock, category: "system", keywords: ["security", "private", "password", "锁定", "加密"] },
  { name: "Unlock", component: Unlock, category: "system", keywords: ["open", "access", "解锁", "开放"] },

  // status
  { name: "Info", component: Info, category: "status", keywords: ["details", "about", "信息", "详情"] },
  { name: "AlertCircle", component: AlertCircle, category: "status", keywords: ["error", "notice", "警告", "提示"] },
  { name: "AlertTriangle", component: AlertTriangle, category: "status", keywords: ["warning", "caution", "风险", "注意"] },
  { name: "CheckCircle2", component: CheckCircle2, category: "status", keywords: ["success", "verified", "成功", "通过"] },
  { name: "XCircle", component: XCircle, category: "status", keywords: ["error", "failed", "错误", "失败"] },
  { name: "HelpCircle", component: HelpCircle, category: "status", keywords: ["question", "support", "帮助", "疑问"] },
  { name: "Loader2", component: Loader2, category: "status", keywords: ["loading", "spinner", "加载", "等待"] },
  { name: "Sparkles", component: Sparkles, category: "status", keywords: ["ai", "magic", "new", "智能", "亮点"] },
  { name: "Flame", component: Flame, category: "status", keywords: ["hot", "trending", "fire", "热门", "火焰"] },
  { name: "Zap", component: Zap, category: "status", keywords: ["fast", "energy", "bolt", "闪电", "快速"] },
  { name: "Shield", component: Shield, category: "status", keywords: ["security", "protect", "安全", "防护"] },
  { name: "ShieldCheck", component: ShieldCheck, category: "status", keywords: ["verified", "safe", "安全认证", "已保护"] },

  // commerce
  { name: "ShoppingCart", component: ShoppingCart, category: "commerce", keywords: ["cart", "buy", "checkout", "购物车", "购买"] },
  { name: "ShoppingBag", component: ShoppingBag, category: "commerce", keywords: ["bag", "order", "store", "购物袋", "订单"] },
  { name: "CreditCard", component: CreditCard, category: "commerce", keywords: ["payment", "billing", "信用卡", "支付"] },
  { name: "Wallet", component: Wallet, category: "commerce", keywords: ["money", "balance", "钱包", "余额"] },
  { name: "Tag", component: Tag, category: "commerce", keywords: ["price", "label", "标签", "价格"] },
  { name: "Receipt", component: Receipt, category: "commerce", keywords: ["invoice", "bill", "发票", "账单"] },
  { name: "Package", component: Package, category: "commerce", keywords: ["box", "shipping", "包裹", "快递"] },
  { name: "Truck", component: Truck, category: "commerce", keywords: ["delivery", "shipping", "物流", "配送"] },
  { name: "Gift", component: Gift, category: "commerce", keywords: ["present", "reward", "礼物", "奖励"] },
  { name: "Store", component: Store, category: "commerce", keywords: ["shop", "market", "商店", "店铺"] },
  { name: "Percent", component: Percent, category: "commerce", keywords: ["discount", "sale", "折扣", "百分比"] },

  // layout
  { name: "Menu", component: Menu, category: "layout", keywords: ["hamburger", "nav", "菜单", "导航"] },
  { name: "PanelLeft", component: PanelLeft, category: "layout", keywords: ["sidebar", "drawer", "左侧栏", "面板"] },
  { name: "PanelRight", component: PanelRight, category: "layout", keywords: ["inspector", "drawer", "右侧栏", "面板"] },
  { name: "Sidebar", component: Sidebar, category: "layout", keywords: ["layout", "navigation", "侧边栏"] },
  { name: "LayoutGrid", component: LayoutGrid, category: "layout", keywords: ["grid", "cards", "dashboard", "网格", "卡片"] },
  { name: "LayoutList", component: LayoutList, category: "layout", keywords: ["list", "rows", "列表", "视图"] },
  { name: "Columns2", component: Columns2, category: "layout", keywords: ["split", "two column", "双栏", "分栏"] },
  { name: "Rows2", component: Rows2, category: "layout", keywords: ["stack", "horizontal", "分行", "上下布局"] },
  { name: "Maximize2", component: Maximize2, category: "layout", keywords: ["expand", "fullscreen", "最大化", "全屏"] },
  { name: "Minimize2", component: Minimize2, category: "layout", keywords: ["shrink", "collapse", "最小化", "收起"] },
  { name: "MoreHorizontal", component: MoreHorizontal, category: "layout", keywords: ["ellipsis", "options", "更多", "选项"] },
  { name: "MoreVertical", component: MoreVertical, category: "layout", keywords: ["kebab", "menu", "更多", "菜单"] },
];

export function findIcon(category: string, name: string) {
  return ICONS.find(
    (item) =>
      item.category === category &&
      item.name.toLowerCase() === name.toLowerCase(),
  );
}

export function formatIconSnippet(
  name: string,
  format: CopyFormat,
  size: number,
  strokeWidth: number,
): string {
  if (format === "name") return name;
  if (format === "import") return `import { ${name} } from "lucide-react"`;
  const sizeClass = SIZE_CLASS_MAP[size] ?? `size-[${size}px]`;
  if (strokeWidth !== 2) {
    return `<${name} className="${sizeClass}" strokeWidth={${strokeWidth}} />`;
  }
  return `<${name} className="${sizeClass}" />`;
}
