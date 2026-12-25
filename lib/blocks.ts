type Localized = { en: string; zh: string };

type BlockDefinition = {
  id: string;
  category: string;
  label: Localized;
  title?: Localized;
  description: Localized;
};

const definitions = [
  {
    id: "ai-chat-02",
    category: "ai",
    label: { en: "Chat workspace", zh: "对话工作区" },
    description: {
      en: "Switch chats and models, draft a launch note and stop the reply as it streams.",
      zh: "切换会话和模型，输入功能名生成发布文案，随时停止流式回复。",
    },
  },
  {
    id: "ai-agent-01",
    category: "ai",
    label: { en: "Agent console", zh: "Agent 执行工作台" },
    description: {
      en: "Run a podcast production plan, inspect tool calls and approve the final handoff.",
      zh: "执行播客制作计划，查看工具日志，确认是否分享节目笔记。",
    },
  },
  {
    id: "dashboard-02",
    category: "dashboard",
    label: { en: "Operations dashboard", zh: "运营工作台" },
    description: {
      en: "Change the reporting period, explore the chart and filter recent records.",
      zh: "切换统计周期，查看指标趋势并筛选近期记录。",
    },
  },
  {
    id: "ai-code-01",
    category: "ai",
    label: { en: "Code review", zh: "代码变更审阅" },
    description: {
      en: "Inspect proposed changes by file and choose which edits to apply.",
      zh: "切换文件查看修改前后的差异，选择要采纳的变更。",
    },
  },
  {
    id: "ai-research-01",
    category: "ai",
    label: { en: "Research brief", zh: "深度研究" },
    description: {
      en: "Explore a research summary, inspect its sources and ask a follow-up.",
      zh: "阅读研究摘要，查看引用来源并继续追问。",
    },
  },
  {
    id: "sidebar-07",
    category: "workspace",
    label: { en: "Collapsible workspace", zh: "可收缩工作区" },
    description: {
      en: "Switch teams and collapse the navigation to an icon rail.",
      zh: "切换团队，将工作区导航收起为图标栏。",
    },
  },
  {
    id: "ai-chat-03",
    category: "ai",
    label: { en: "Model comparison", zh: "多模型对比" },
    description: {
      en: "Name a journal app, compare two model responses and pick the better introduction.",
      zh: "给日记应用起名，切换两侧模型并选择更合适的介绍文案。",
    },
  },
  {
    id: "ai-knowledge-01",
    category: "ai",
    label: { en: "Knowledge base", zh: "知识库问答" },
    description: {
      en: "Ask about a document and inspect the passages behind the answer.",
      zh: "围绕文档提问，查看回答对应的原文片段。",
    },
  },
  {
    id: "ai-agent-02",
    category: "ai",
    label: { en: "Approval inbox", zh: "操作审批中心" },
    description: {
      en: "Review pending actions, check their scope and approve or decline each request.",
      zh: "检查待执行操作的范围，逐项批准或拒绝请求。",
    },
  },
  {
    id: "ai-editor-01",
    category: "ai",
    label: { en: "Writing assistant", zh: "划词写作助手" },
    description: {
      en: "Select a passage, preview a rewrite and apply the change to your draft.",
      zh: "选中一段文字，预览改写结果并应用到草稿。",
    },
  },
  {
    id: "sidebar-09",
    category: "workspace",
    label: { en: "Inbox and detail", zh: "双栏收件箱" },
    description: {
      en: "Browse folders and open a conversation from a nested inbox.",
      zh: "按文件夹浏览消息，从列表打开会话详情。",
    },
  },
  {
    id: "sidebar-11",
    category: "workspace",
    label: { en: "File explorer", zh: "文件浏览器" },
    description: {
      en: "Expand folders, edit a file and restore its original contents.",
      zh: "展开目录树，编辑文件并按需恢复原文。",
    },
  },
  {
    id: "sidebar-13",
    category: "workspace",
    label: { en: "Settings dialog", zh: "弹窗设置中心" },
    description: {
      en: "Open workspace preferences and switch sections inside a dialog.",
      zh: "打开设置窗口，切换分组并调整工作区偏好。",
    },
  },
  {
    id: "login-02",
    category: "auth",
    label: { en: "Split sign-in", zh: "双栏品牌登录" },
    description: {
      en: "A branded sign-in screen with an adaptive two-column layout.",
      zh: "带有品牌展示区的双栏登录页，窄屏自动调整布局。",
    },
  },
  {
    id: "login-05",
    category: "auth",
    label: { en: "Email sign-in", zh: "邮箱免密登录" },
    description: {
      en: "Sign in with an email address and a one-time code.",
      zh: "使用邮箱地址和一次性验证码完成免密登录。",
    },
  },
  {
    id: "signup-01",
    category: "auth",
    label: { en: "Sign Up & Verify", zh: "注册与验证" },
    title: { en: "Sign Up & Verification", zh: "注册与验证码校验" },
    description: {
      en: "Two-step account creation card with an interactive 6-digit OtpInput verification step.",
      zh: "两步式注册卡片，包含基本信息填写与 6 位 OtpInput 邮箱验证码校验。",
    },
  },
  {
    id: "billing-01",
    category: "workspace",
    label: { en: "Usage & Billing", zh: "用量与账单" },
    title: { en: "Billing & Usage", zh: "账单与用量" },
    description: {
      en: "Quota progress meters for API requests, storage, and seats with an upgrade action.",
      zh: "展示 API 请求、存储与席位使用进度的用量卡片与升级操作。",
    },
  },
  {
    id: "team-01",
    category: "workspace",
    label: { en: "Team & Roles", zh: "团队与角色" },
    title: { en: "Team Members & Roles", zh: "团队成员与角色" },
    description: {
      en: "Member list with Avatar badges, click-to-toggle roles, and an inline email invite bar.",
      zh: "包含 Avatar 头像、可点击切换的角色标签与邮箱邀请表单。",
    },
  },
  {
    id: "hero-01",
    category: "marketing",
    label: { en: "Product Hero", zh: "产品主视觉" },
    title: { en: "Product Hero Banner", zh: "产品主视觉横幅" },
    description: {
      en: "Glass Card feature highlight over a subtle gradient with CTA buttons and quick stats.",
      zh: "渐变背景上的液态玻璃卡片，包含徽章、行动按钮与核心数据展示。",
    },
  },
  {
    id: "pricing-01",
    category: "marketing",
    label: { en: "Pricing Plans", zh: "定价方案" },
    description: {
      en: "Monthly and yearly billing switch paired with two squircle plan cards.",
      zh: "支持月付/年付切换的双栏超椭圆方案卡片与特性清单。",
    },
  },
  {
    id: "faq-01",
    category: "marketing",
    label: { en: "Interactive FAQ", zh: "常见问题" },
    title: { en: "Interactive FAQ", zh: "常见问题解答" },
    description: {
      en: "Collapsible Accordion with four common product questions and a support footer.",
      zh: "基于 Accordion 的可折叠问答列表，附带底部支持联系入口。",
    },
  },
  {
    id: "appearance-01",
    category: "workspace",
    label: { en: "Appearance Controls", zh: "外观与显示" },
    title: { en: "Appearance & Display", zh: "外观与显示控制" },
    description: {
      en: "GlassSlider scale and radius controls, density GlassTabs, reduced motion switch, and live preview.",
      zh: "包含 GlassSlider 字号与圆角调节、密度切换、减弱动态开关与实时预览。",
    },
  },
  {
    id: "budget-donut-01",
    category: "dashboard",
    label: { en: "Budget Donut", zh: "预算环形图" },
    description: {
      en: "Isometric 3D and flat donut chart with category isolation and rolling digit counter.",
      zh: "支持 3D 立体与平面切换的预算环形图，点击分类聚焦并滚动更新金额。",
    },
  },
  {
    id: "stacked-bars-01",
    category: "dashboard",
    label: { en: "Stacked Traffic Bars", zh: "分段流量柱图" },
    description: {
      en: "Day and week traffic switch paired with multi-segment pill bars and a rolling counter.",
      zh: "支持日/周切换的分段胶囊柱状图，搭配滚动数字计数与跳出率刻度。",
    },
  },
  {
    id: "asset-swap-01",
    category: "controls",
    label: { en: "Asset Swap", zh: "资产兑换卡片" },
    description: {
      en: "Dual pay and receive cards with a spinning reverse button and inline token picker.",
      zh: "双栏支付与接收兑换卡片，支持翻转动画、内联币种选择与实时换算。",
    },
  },
  {
    id: "card-swap-01",
    category: "visual",
    label: { en: "Card Swap", zh: "扇形卡片轮换" },
    description: {
      en: "Fanned stack of tilted visual cards that cycle front to back on click or drag.",
      zh: "扇形叠放的倾斜视觉卡片，支持点击或左右拖拽流畅轮换。",
    },
  },
  {
    id: "wake-slider-01",
    category: "controls",
    label: { en: "Wake Slider", zh: "指针拖尾滑块" },
    description: {
      en: "Thumbless vertical-tick scrubber whose bars spring upward in a wake behind the pointer.",
      zh: "无滑块竖线刻度条，拖拽或划过时附近刻度如波浪般弹起并反馈音效。",
    },
  },
  {
    id: "image-compare-01",
    category: "media",
    label: { en: "Image Compare", zh: "前后对比滑块" },
    description: {
      en: "Interactive before and after split canvas with a draggable handle and keyboard support.",
      zh: "可拖拽的前后对比画布，支持方向键微调与毛玻璃状态标签。",
    },
  },
  {
    id: "huddle-01",
    category: "collaboration",
    label: { en: "Huddle", zh: "语音协作条" },
    description: {
      en: "Overlapping avatars with an active waveform and an in-place morphing join control.",
      zh: "叠放头像与实时声波指示，点击加入后原地变形为静音与离开控制条。",
    },
  },
  {
    id: "signature-pad-01",
    category: "controls",
    label: { en: "Signature Pad", zh: "手写签名板" },
    description: {
      en: "A pressure-sensitive drawing surface with undo, ink colors and transparent PNG export.",
      zh: "手写签名画布支持压力感应、切换墨色、撤销、清空和透明 PNG 导出。",
    },
  },
  {
    id: "metallic-card-01",
    category: "visual",
    label: { en: "Metallic 3D Card", zh: "金属光泽 3D 卡" },
    description: {
      en: "Brushed metallic foil card with pointer-reactive 3D tilt, specular sheen, and flip.",
      zh: "拉丝金属质感卡片，随指针产生 3D 倾斜与高光反射，点击可翻转背面。",
    },
  },
  {
    id: "dot-cube-01",
    category: "visual",
    label: { en: "Dot Matrix Wake", zh: "点阵光标涟漪" },
    description: {
      en: "3D projected dot field that morphs between cube and sphere with pointer ripple physics.",
      zh: "3D 投影点阵画布，支持立方体与球体平滑形变及光标弹性涟漪推动。",
    },
  },
  {
    id: "uptime-bars-01",
    category: "dashboard",
    label: { en: "Service uptime", zh: "服务状态监控" },
    description: {
      en: "Explore daily availability and inspect incidents by date.",
      zh: "按日期查看可用率和故障详情。",
    },
  },
  {
    id: "composed-chart-01",
    category: "dashboard",
    label: { en: "Linked metrics", zh: "多指标趋势" },
    description: {
      en: "Compare trend lines and bars at the same point in time.",
      zh: "在同一时间点对照折线和柱图。",
    },
  },
  {
    id: "task-board-01",
    category: "collaboration",
    label: { en: "Task board", zh: "任务看板" },
    description: {
      en: "Move tasks between columns and see when a lane reaches capacity.",
      zh: "拖动任务跨列移动，查看容量限制。",
    },
  },
  {
    id: "upload-center-01",
    category: "collaboration",
    label: { en: "Upload center", zh: "文件上传中心" },
    description: {
      en: "Drop local files into a simulated queue, cancel a transfer or try again.",
      zh: "拖入本机文件，体验模拟队列中的取消与重试。",
    },
  },
  {
    id: "roadmap-01",
    category: "collaboration",
    label: { en: "Project roadmap", zh: "项目时间线" },
    description: {
      en: "Drag or resize a task to adjust its schedule.",
      zh: "拖动任务或调整长度来安排项目进度。",
    },
  },
  {
    id: "progress-tracker-01",
    category: "auth",
    label: { en: "Setup checklist", zh: "引导进度" },
    description: {
      en: "Track setup progress as you complete each task.",
      zh: "逐项完成配置，查看进度变化。",
    },
  },
  {
    id: "date-range-01",
    category: "controls",
    label: { en: "Date range", zh: "日期区间" },
    description: {
      en: "Pick two dates and preview the days in between.",
      zh: "选择起止日期，预览覆盖的天数。",
    },
  },
  {
    id: "time-scrubber-01",
    category: "controls",
    label: { en: "Time ruler", zh: "时间刻度尺" },
    description: {
      en: "Scrub to a time and let the ruler snap to the nearest interval.",
      zh: "滑动刻度尺选择时刻，松手自动对齐。",
    },
  },
  {
    id: "pull-refresh-01",
    category: "controls",
    label: { en: "Pull to refresh", zh: "下拉刷新" },
    description: {
      en: "Pull down or use the refresh control to update a local feed.",
      zh: "下拉或使用刷新按钮更新本地动态。",
    },
  },
  {
    id: "key-reveal-01",
    category: "auth",
    label: { en: "Secret preview", zh: "按住查看密钥" },
    description: {
      en: "Hold to reveal a sample key, release to mask it or copy the value.",
      zh: "按住查看示例密钥，松开隐藏，也可复制。",
    },
  },
  {
    id: "automation-flow-01",
    category: "ai",
    label: { en: "Automation workflow", zh: "自动化工作流" },
    description: {
      en: "Compose an automation, inspect its steps and review a simulated run.",
      zh: "编排自动化规则，预览执行步骤并审阅模拟运行。",
    },
  },
  {
    id: "access-request-01",
    category: "workspace",
    label: { en: "Access requests", zh: "协作审批" },
    description: {
      en: "Expand a queue and decide who can join a shared workspace.",
      zh: "展开申请队列，逐一处理工作区加入请求。",
    },
  },
  {
    id: "image-generation-01",
    category: "ai",
    label: { en: "Image generation", zh: "AI 图片生成" },
    description: {
      en: "Preview local variations and inspect the simulated generation steps.",
      zh: "查看本地模拟生成进度，放大预览不同版本。",
    },
  },
  {
    id: "voice-record-01",
    category: "media",
    label: { en: "Voice recorder", zh: "语音消息录制" },
    description: {
      en: "Record a local voice note, cancel it or preview the recording.",
      zh: "本地录制语音消息，取消或试听录音。",
    },
  },
  {
    id: "audio-trim-01",
    category: "media",
    label: { en: "Audio trim", zh: "音频裁剪" },
    description: {
      en: "Adjust the start and end of a waveform to audition a selection.",
      zh: "拖动波形两端，试听选中的片段。",
    },
  },
  {
    id: "chapter-scrubber-01",
    category: "media",
    label: { en: "Chapter timeline", zh: "章节定位" },
    description: {
      en: "Move along the timeline to find a chapter and its timestamp.",
      zh: "拖动时间轴查看章节和时间戳。",
    },
  },
  {
    id: "status-picker-01",
    category: "collaboration",
    label: { en: "Presence picker", zh: "在线状态" },
    description: {
      en: "Choose a presence badge for your avatar.",
      zh: "为头像选择在线状态标记。",
    },
  },
  {
    id: "dynamic-island-01",
    category: "media",
    label: { en: "Live activity", zh: "实时任务胶囊" },
    description: {
      en: "Expand the compact indicator to see live activity controls.",
      zh: "展开胶囊查看实时活动和操作。",
    },
  },
  {
    id: "prompt-library-01",
    category: "ai",
    label: { en: "Prompt library", zh: "提示词库" },
    description: {
      en: "Filter AI prompt templates by category or search, fill live variables, copy the compiled text, and preview it in chat.",
      zh: "按分类或关键词筛选 AI 提示词模板，实时填充变量，一键复制或载入对话草稿预览。",
    },
  },
  {
    id: "feature-voting-01",
    category: "collaboration",
    label: { en: "Feature voting", zh: "功能路线图投票" },
    description: {
      en: "Upvote roadmap ideas with animated counters, filter by status, sort by top or newest, and submit new feature requests inline.",
      zh: "为路线图功能点赞投票，按状态筛选或按票数与时间排序，并内联提交新功能建议。",
    },
  },
  {
    id: "collab-toolbar-01",
    category: "collaboration",
    label: { en: "Collaboration toolbar", zh: "实时协同工具栏" },
    description: {
      en: "Follow live collaborator cursors, drop and reply to canvas comment pins, and trigger reactions, audio huddles, or share links from a floating toolbar.",
      zh: "跟随协作者实时光标，在画布上放置并回复评论标注，通过悬浮工具栏发起互动表情、语音或分享链接。",
    },
  },
  {
    id: "feature-sticky-01",
    category: "marketing",
    label: { en: "Sticky feature showcase", zh: "吸顶功能展示" },
    description: {
      en: "Click or scroll through four platform capabilities while a sticky preview stage transitions between live interactive panels.",
      zh: "点击或滚动切换四项核心能力，右侧吸顶舞台平滑过渡展示对应的交互式实时预览。",
    },
  },
  {
    id: "web-search-01",
    category: "ai",
    label: { en: "AI Web Search", zh: "AI 网页搜索" },
    description: {
      en: "Search pill, source cards, streamed answer, and inline citations behind an AI response.",
      zh: "AI 回答背后的搜索胶囊、来源卡片、流式回答与行内引用完整区块。",
    },
  },
  {
    id: "prompt-box-01",
    category: "ai",
    label: { en: "AI Prompt Box", zh: "AI 输入框" },
    description: {
      en: "Chat prompt composer where holding the send button sets the AI reasoning depth.",
      zh: "聊天输入框区块，按住发送键的时长决定 AI 思考深度。",
    },
  },
  {
    id: "onboarding-01",
    category: "auth",
    label: { en: "Onboarding Flow", zh: "多步引导卡片" },
    description: {
      en: "Multi-step onboarding card with progress pills, directional transitions, and step controls.",
      zh: "带有进度胶囊、方向切换动画与步骤操作的多步引导卡片。",
    },
  },
  {
    id: "github-activity-01",
    category: "dashboard",
    label: { en: "GitHub Activity", zh: "GitHub 活动热力图" },
    description: {
      en: "Contribution heatmap with an expandable bottom drawer ranking top repositories.",
      zh: "贡献热力图与可展开底部热门仓库排名面板。",
    },
  },
  {
    id: "voice-note-01",
    category: "media",
    label: { en: "Voice Note Player", zh: "语音消息播放器" },
    description: {
      en: "Voice message bar with a scrubbable waveform and playback controls.",
      zh: "带有可拖动定位波形和播放控件的语音消息条。",
    },
  },
  {
    id: "terminal-01",
    category: "visual",
    label: { en: "Terminal Animation", zh: "动画终端窗口" },
    description: {
      en: "Animated terminal window with typed commands and staged log output.",
      zh: "支持逐字输入命令与分阶段输出日志的动画终端窗口。",
    },
  },
  {
    id: "folder-01",
    category: "visual",
    label: { en: "Interactive Folder", zh: "3D 交互文件夹" },
    description: {
      en: "Animated folder whose cards fan out on hover and lift open with 3D flap tilt.",
      zh: "悬停时卡片呈扇形展开、点击时 3D 掀开的交互式文件夹。",
    },
  },
  {
    id: "fluid-orb-01",
    category: "visual",
    label: { en: "Fluid Orb", zh: "流体光球" },
    description: {
      en: "WebGL fluid shader orb inspired by voice assistant visualizers.",
      zh: "带有流动流体着色的 WebGL 动画光球。",
    },
  },
  {
    id: "matrix-orb-01",
    category: "visual",
    label: { en: "Matrix Orb", zh: "点阵光球" },
    description: {
      en: "Dot-matrix orb that transitions across idle, listening, and thinking states.",
      zh: "可在空闲、聆听和思考状态之间动画切换的点阵光球。",
    },
  },
  {
    id: "gravity-letters-01",
    category: "visual",
    label: { en: "Gravity Letters", zh: "重力字母" },
    description: {
      en: "Physics gravity canvas where letters, emoji, or elements fall and stack.",
      zh: "字母、数字、emoji 像真实物体一样落下并堆积的物理重力画布。",
    },
  },
  {
    id: "lightboard-01",
    category: "visual",
    label: { en: "LED Lightboard", zh: "LED 点阵屏" },
    description: {
      en: "Pixel-grid LED marquee displaying scrolling or static dot-matrix text.",
      zh: "在网格上展示滚动或静止像素文字的 LED 点阵看板。",
    },
  },
  {
    id: "error-400-01",
    category: "errors",
    label: { en: "400 Bad request", zh: "400 请求无效" },
    description: {
      en: "Show how to fix a malformed link or an incomplete form.",
      zh: "展开排查建议，检查链接格式或表单中遗漏的内容。",
    },
  },
  {
    id: "error-401-01",
    category: "errors",
    label: { en: "401 Sign-in required", zh: "401 需要登录" },
    description: {
      en: "Prompt visitors to sign in when their session expires.",
      zh: "登录状态失效时，引导用户重新登录。",
    },
  },
  {
    id: "error-403-01",
    category: "errors",
    label: { en: "403 Access denied", zh: "403 无权访问" },
    description: {
      en: "Explain why access is restricted and offer to switch accounts.",
      zh: "说明当前账号没有访问权限，并提供切换账号入口。",
    },
  },
  {
    id: "error-404-01",
    category: "errors",
    label: { en: "404 Page not found", zh: "404 页面不存在" },
    description: {
      en: "Move the pointer near the digits or click them to switch between solid and outlined numbers.",
      zh: "移动指针让数字避开光标，点击数字切换实心与描边样式。",
    },
  },
  {
    id: "error-429-01",
    category: "errors",
    label: { en: "429 Too many requests", zh: "429 请求过于频繁" },
    description: {
      en: "Count down the wait time before allowing another attempt.",
      zh: "显示剩余等待时间，倒计时结束后开放重试。",
    },
  },
  {
    id: "error-500-01",
    category: "errors",
    label: { en: "500 Internal server error", zh: "500 服务器内部错误" },
    description: {
      en: "Offer to reload a page that failed on the server.",
      zh: "服务器处理出错时，提供重新加载页面的操作。",
    },
  },
  {
    id: "error-502-01",
    category: "errors",
    label: { en: "502 Bad gateway", zh: "502 网关错误" },
    description: {
      en: "Let visitors reconnect after an invalid upstream response.",
      zh: "上游服务返回异常响应时，提示用户重新连接。",
    },
  },
  {
    id: "error-503-01",
    category: "errors",
    label: { en: "503 Service unavailable", zh: "503 服务暂不可用" },
    description: {
      en: "Direct visitors to the service status page during an outage.",
      zh: "服务暂时中断时，引导用户查看运行状态。",
    },
  },
  {
    id: "error-504-01",
    category: "errors",
    label: { en: "504 Gateway timeout", zh: "504 网关超时" },
    description: {
      en: "Offer another attempt when an upstream service takes too long to respond.",
      zh: "上游服务未及时响应时，提供重试入口。",
    },
  },
] as const satisfies readonly BlockDefinition[];

export type BlockId = (typeof definitions)[number]["id"];
export type BlockCategorySlug = (typeof definitions)[number]["category"];

export const BLOCKS = definitions.map((item) => ({
  ...item,
  title: "title" in item ? item.title : item.label,
  href: `/blocks/${item.category}/${item.id}`,
}));

export type Block = (typeof BLOCKS)[number];
