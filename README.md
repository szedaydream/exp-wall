# szedaydream — 孙泽恩的个人作品集

深色编辑感作品集：Three.js 星云首屏、逐帧回放的项目“视频”、真实简历信息与项目图集。

## 快速开始

### Windows 双击启动（无需输入命令）

直接双击项目根目录下的 `启动作品集.bat`，浏览器会自动打开 `http://127.0.0.1:5173/`。

- 启动器先切到项目目录，再调用 `npm.cmd`；**不经过 `npm.ps1`，不受 PowerShell 执行策略限制**。
- 首次运行且缺少 `node_modules` 时，会自动执行 `npm.cmd install`。
- 服务器就绪后自动用默认浏览器打开页面；如果没有自动打开，复制黑色窗口里显示的 `http://127.0.0.1:xxxx/` 即可。
- 运行期间保持黑色窗口开启，关闭它就会停止本地服务器。
- 想放到桌面：右键 `.bat` →「发送到」→「桌面快捷方式」。

### 命令行启动

```bash
npm install
npm run dev      # 本地开发：http://localhost:5173/
npm run build    # 类型检查 + 生产构建
npm run preview  # 预览生产构建：http://localhost:4173/exp-wall/
```

技术栈：React 18.3.1 · TypeScript 5.6 · Vite 6 · TailwindCSS 3.4.1 · Framer Motion 12.38.0 · GSAP 3.13.0 · lucide-react 0.344.0 · Three.js r128（0.128.0）。

## 页面结构

`HeroSection → MarqueeSection → AboutSection → ProjectsSection`

| 文件 | 作用 |
| --- | --- |
| `src/App.tsx` | 用 `ContactDialogProvider` 和 `ClothExperience` 包住 `main.app-shell`（`overflow-x: clip`），装配四个章节 |
| `src/components/HeroSection.tsx` | 全屏首屏：3D 星云、导航、`szedaydream` 大标题、真实人像、个人定位与联系按钮 |
| `src/components/StarfieldBackground.tsx` | Three.js r128 星云背景（6000 粒子 / 相机 z=220 / 每帧旋转 / resize 自适应） |
| `src/components/MarqueeSection.tsx` | 两行滚动胶片条：第一行 11 张、第二行 10 张，全部来自真实项目帧 |
| `src/components/AboutSection.tsx` | `About me`、问候语、个人简介、教育背景、竞赛荣誉、语言与联系方式 |
| `src/components/ProjectsSection.tsx` | 项目胶片条、六个项目的介绍/指标/标签/GitHub 链接、页脚 |
| `src/components/ReelPlayer.tsx` | 逐帧回放器：自动播放、预加载、暂停、上一帧/下一帧、分段进度条、离屏暂停 |
| `src/components/ContactButton.tsx` | 可复用渐变药丸按钮；点击打开联系弹窗 |
| `src/components/ContactDialog.tsx` | 联系弹窗：邮箱复制、发邮件、GitHub、焦点与关闭管理；桌面居中 / 手机底部抽屉 |
| `src/components/FadeIn.tsx` | 可复用 `whileInView` 入场组件 |
| `src/components/ClothExperience.tsx` | 全视口布料：内部滚动容器、物理网格、位移贴图、matrix3d 3D 倾斜与锚点衔接 |
| `src/components/InkOverlay.tsx` | 透明墨水层：粒子式点击墨团与拖动轨迹（流场/涡旋驱动、GSAP 调度淡出），不拦截点击/滚动 |
| `src/lib/clothField.ts` | 弹簧阻尼布料网格与位移贴图编码 |
| `src/components/AnimatedText.tsx` | 可复用的逐字符滚动透明度组件（保留；当前问候语未启用） |
| `src/index.css` | 字体 `@font-face`、全局重置、`.hero-heading`、布料 stage/scroller/ink 样式、联系弹窗样式、拖动选区保护与滚动条样式 |
| `src/data/site.ts` | 个人信息、联系方式、教育、奖项、语言、Marquee 选帧 |
| `src/data/projects.ts` | 六个真实项目的文案、指标、技术标签、封面帧与 GitHub 链接 |
| `src/data/reels.json` | 从图集说明生成的逐帧清单（83 帧：src + step） |
| `public/reels/` | 六个项目的 1440px 宽 WebP 帧（共 83 张） |
| `public/images/hero-portrait.webp` | 简历证件照（保留彩色、不做抠图），经美漫式平面色块与深色描边处理的圆角头像 |
| `.github/workflows/deploy-pages.yml` | GitHub Pages 自动构建与部署工作流（push `main` / 手动触发） |
| `src/lib/publicUrl.ts` | 给 public 资源加上 Vite 部署 base 的小工具 |
| `启动作品集.bat` | Windows 双击启动器（内部使用 `npm.cmd`） |

## 项目“照片轮播 / 逐帧视频”

`ProjectsSection` 不再使用静态卡片，而是把 `D:\work\作品集图集` 里的真实操作截图当成一段可以看的视频：

| 序号 | 项目 | 帧数 | 图集来源 |
| --- | --- | --- | --- |
| 01 | Gunsmith Agent（三角洲行动改枪 Agent） | 23 | `02_改枪台` |
| 02 | Eval Lab（智能体图像修复评测框架） | 9 | `01_评测框架` |
| 03 | Daydream Mentor（dsh 编程辅助插件） | 16 | `03_插件` |
| 04 | AI for Science（具身智能科研 · MimicGen 复现） | 13 | `06_AIforscience` |
| 05 | Signup Copilot（志愿活动报名助手） | 12 | `04_抢课助手` |
| 06 | Differential Fuzzing（Python 库函数差分模糊测试） | 10 | `05_差分模糊测试` |

### 回放行为

- 顶部的 **6 张胶片封面** 可以直接切换项目；再次点击当前项目会从头重播。
- 每一帧都是一张真实的 1440px 宽 WebP 截图，保留原图集里的橙框、底部字幕条与序号，不拼图、不合成。
- 复用 `说明.md` 里的逐帧文案作为帧说明 / Alt 文本；页面按文案长度决定停留时间（1.6s–3.6s），自动循环播放。
- 切换到某个项目时先预加载该项目的全部帧，加载完成后才推进，避免“播到一半空白”；未完成时显示 `Preloading frames`。
- 通过 `IntersectionObserver` 判断回放器是否在视口内：进入视口自动播放，离开视口自动暂停，回到视口继续。
- 控制条支持播放/暂停、上一帧、下一帧；点击任意分段进度条可跳转；点击画面区域也可暂停/继续。
- 暂停时画面中央显示大播放按钮；系统开启“减弱动态效果”时默认暂停，用户可手动播放。
- 宽高比差异较大的终端截图使用 `object-contain` 居中显示，背后用同一帧做模糊铺底，不裁剪掉关键信息，也不产生布局跳动。
- 帧与帧之间使用 0.36s 的轻微淡入 / 缩放过渡，配合进度条形成“看动图 / 视频”的感觉。
- 每个项目下方显示中文/英文标题、简介、3 个关键指标、标签与 GitHub 源码入口（有公开仓库的项目）。

### 更新图集的方法

1. 把新截图放到 `public/reels/<slug>/`，建议统一 1440px 宽、WebP 格式，按 `01.webp`、`02.webp` 编号。
2. 在 `src/data/reels.json` 对应项目下增加 `{ "src": "/reels/<slug>/01.webp", "step": "这一帧在做什么" }`。
3. 在 `src/data/projects.ts` 修改项目文案、`coverFrame`（从 1 开始）、`highlights`、`tags` 与 `repo`；帧数自动来自 `reels.json`。
4. Marquee 的 21 张图在 `src/data/site.ts` 的 `marqueeImages` 里用 `frame(projectId, frameNumber)` 选取。

## 真实内容更新

- **人像**：从简历 PDF 中提取证件照，保留彩色（不做抠图），使用 Lab 色彩空间 K-means 聚成 12 个主色，并对每个色块做 2× 超采样矢量填充、轮廓简化/平滑、内部漏白修复、发际/五官过渡色调暗和干净的剪影描边，输出为美漫式平面色块头像卡，保存为 `public/images/hero-portrait.webp`；右侧眉毛末端另做了平滑补笔，让眉尾自然接进刘海，不再出现断开；不再使用拱形深色块。
- **教育**：大连理工大学 · 软件工程 · 本科 · 2024.06–2028.06。
- **获奖**：2026.06 Outstanding Winner / 2026.06 AMS Award / 2025.05 Meritorious Winner（均为国际大学生数学建模竞赛）。
- **语言**：英语 CET-4、CET-6。
- **联系方式**：邮箱 `3338919733@qq.com`；GitHub `https://github.com/szedaydream`。“联系我”按钮打开联系弹窗，弹窗内可一键复制邮箱、发邮件或打开 GitHub；联系方式区域仍保留直接邮件链接与 GitHub 链接。简历中的手机号没有放到公开网页上，如需展示可在 `src/data/site.ts` 增加字段。
- 六个项目的文字来自简历，关键数字与逐帧说明来自 `D:\work\作品集图集\说明.md`。

> 旧版的随机 Unsplash 占位图和四个示例项目（Aether / Monolith / Afterhours / Kanso）已全部移除。

## 布料与墨水交互（桌面鼠标）

整个视口现在是一块带弹性阻尼的布料：移动鼠标会对布料施加压力，鼠标周围的页面 DOM（文字、按钮、图片、Three.js 星空）一起产生局部弯曲和波纹。页面内容始终是真实 DOM，不用 Canvas 渲染。

### 交互

- 鼠标在页面内移动：光标位置产生局部凹陷与拉扯，周边形成波纹；按下鼠标时力度更大；鼠标移出窗口后，网格按弹簧/阻尼平滑回弹，回弹到亚像素级后自动撤掉 SVG 滤镜，页面恢复清晰。
- 鼠标点击：从点击位置散开随机霓虹色墨团，约 0.5s 扩散到约 200px 尺度，随后在 2s 内一边随流场缓慢卷动、游走一边淡出。
- 按住拖动：沿指针路径连续注入墨粒，形成一条会随共享流场扭动、逐渐散开的霓虹色轨迹（墨粒寿命约 1.7–2.3s）；拖动期间临时禁用文字选区，避免出现蓝色选区。
- 墨水层是透明的全屏 canvas：`pointer-events: none`、`z-index: 60`、没有背景；按钮、链接、滚轮滚动都不受影响。
- 只有桌面鼠标/触控笔触发布料与墨迹；触屏滚动照常。系统开启“减弱动态效果”时，布料与墨水效果都不启动。

### 实现说明

- `ClothExperience` 把真实页面放进固定的 `.cloth-stage` 和内部滚动容器 `.cloth-scroller`；窗口滚动因此不再存在，站内锚点、带 hash 的初始链接和 Marquee 滚动监听都已改为适配内部滚动容器。
- `ClothField` 维护一张约 56px 一格的网格（最大 31×21 个节点）：节点拥有静止位置、x/y 偏移与速度，并受到恢复弹簧、阻尼和四邻域耦合作用；鼠标在 140–210px 半径内对节点施加随距离衰减的按压力（悬停强度 0.55，按下强度 0.85）。为避免干扰阅读，最大位移尺度已下调到初版约三分之一（实测悬停位移约 8–9px）。
- 每帧把网格偏移编码成一张低分辨率 R/G 位移贴图（高度 48px、宽度最多 144px），通过 SVG `feImage` + `feDisplacementMap` 作用在 `.cloth-scroller` 上，所以所有可见 DOM 一起形变。
- 另外用 `DOMMatrix` 生成 `transform: matrix3d(...)`（透视 1800px、最大约 0.55° 倾斜）施加到滚动容器，让整块布带一点 3D 倾斜；倾斜方向由鼠标位置决定。纯 CSS `matrix3d` 对单个 DOM 子树只能做仿射/投影变换，无法逐网格做非线性弯曲，因此局部逐点弯曲由物理网格驱动的位移贴图完成，`matrix3d` 负责整体景深倾斜。
- DOM 形变的 Canvas 只用于生成一张隐藏的位移贴图，不渲染任何页面内容；墨水 canvas 是独立的透明覆盖层。
- 性能控制：限制网格数量；位移贴图低分辨率；物理与贴图更新限制在约 60Hz；鼠标停住时 rAF 循环自动休眠；只在鼠标存在时启用滤镜；回弹到亚像素范围后立即移除滤镜。Three.js 星空、图片和文字都在同一滤镜下，不需要额外的逐元素处理。
- `InkOverlay`：每次点击生成约 100 个软墨粒，初速度按黄金角扰动分配；约 0.5s 后径向初速度被阻尼吃掉，粒子由共享二维流场与缓慢涡旋继续带着卷动、拉伸。淡出由 GSAP timeline 控制（0.5s 展开 + 2s 淡出）。按住拖动时沿约 7px 的路径插值注入墨粒，墨粒继承少量指针速度，并随流场逐渐散开，1.7–2.3s 内逐渐消散；没有任何墨迹时移除 GSAP ticker。所有 pointer 事件只做记录，不调用 `preventDefault`，所以点击和滚动照常穿透。
- 可调参数：`src/lib/clothField.ts` 的 `MAX_CLOTH_OFFSET`、`DAMPING`、`NEIGHBOUR_COUPLING`、`HOVER_STRENGTH`、`PRESSED_STRENGTH`、`POINTER_SPRING` 与网格/半径；`src/components/ClothExperience.tsx` 的 `MAX_TILT`、`MAP_HEIGHT`；`src/components/InkOverlay.tsx` 的 `BURST_EXPAND_SECONDS`、`BURST_FADE_SECONDS`、`TRAIL_MIN_LIFE_MS`、`TRAIL_MAX_LIFE_MS`、`MAX_BURSTS`、`MAX_TRAILS`、`NEON_HUES` 以及流场/涡旋的力度参数。

## 其他实现细节

- 全局背景 `#0C0C0C`，正文色 `#D7E2EA`；`html / body / #root / main` 全部为 `#0C0C0C`。页面现在由固定的 `.cloth-stage` 与内部 `.cloth-scroller` 滚动，`body` 为 `overflow: hidden`；`main / hero` 仍使用 `overflow-x: clip`。
- `.hero-heading`：`linear-gradient(180deg, #646973 0%, #BBCCD7 100%)` + `background-clip: text` + 透明文字填充。
- `ContactButton`：`linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)`、内阴影、白色 2px 外描边向外偏移 3px（`-inset-[5px]` + `border-2`）。点击后通过 `ContactDialogProvider` 打开全站共用的联系弹窗。
- `FadeIn`：`whileInView`、`once: true`、`margin: "50px"`、缓动 `[0.25, 0.1, 0.25, 1]`，支持 `delay / duration / x / y`。
- `AnimatedText`：`useScroll({ target, offset: ["start 0.8", "end 0.2"] })`，逐字符透明度 `0.2 → 1`（组件保留；当前问候语改为 `FadeIn` 整行常亮显示，避免文字出现明暗差）。
- Hero 入场延迟：导航 `0`、标题 `0.15`（y 40）、左侧文字 `0.35`（y 20）、按钮 `0.5`（y 20）、人像 `0.6`（y 30）。
- Marquee：卡片固定 `420 × 270px`、`rounded-2xl`、`object-cover`、`loading="lazy"`；行内/行间 `gap: 12px`；`scroll` 监听 `{ passive: true }`，监听对象是最近的 `.cloth-scroller`；`offset = (scroller.scrollTop - sectionTop + scroller.clientHeight) * 0.3`，第一行 `translateX(offset - 200)`，第二行 `translateX(-(offset - 200))`。
- 外层 `main` 使用 `overflow-x: clip` 而不是 `hidden`。

### 3D 星云星空（Three.js r128）

- **首屏背景**：`StarfieldBackground` 直接集成在 `HeroSection`，铺满 `h-screen` 首屏，位于标题、人像、导航之下。
- **粒子**：`THREE.Points` + `BufferGeometry` + `PointsMaterial`，在 `1200 × 1200 × 1200` 立方体（每轴 `-600 ~ 600`）内均匀随机分布 `6000` 个点，颜色 `#4D8DFF`、`transparent: true`、`opacity: 0.85`、`size ≈ 1.4`、`AdditiveBlending`、`depthWrite: false`。
- **相机**：`PerspectiveCamera(75, aspect, 0.1, 2000)`，位于 `z = 220`。
- **动画**：每帧 `points.rotation.y += 0.0012`、`points.rotation.x += 0.0004`。
- **Resize / 清理**：监听 `window.resize` 更新相机宽高比与 buffer 尺寸；卸载时取消动画帧、移除监听、dispose 几何体/材质/渲染器。
- **尺寸**：`sizeAttenuation: false`，星点保持约 1.4 CSS 像素，并按 DPR（上限 2）补偿。
- **降级**：WebGL 不可用时保留 `#0C0C0C` 底色。

### 关于 Hero 大标题

Kanit Black 的字宽比常见展示字体更宽：在 `lg:text-[17.5vw]` 下完整单词会超出 100vw。标题用 `w-max`（让渐变背景盒包住全部字母，避免 `background-clip: text` 吃掉末尾的 `m`），并在 `md / lg` 上加极轻的水平缩放（`scaleX(0.96)` / `scaleX(0.89)`）把完整单词收回视口内。

### 联系弹窗

- Hero 和 About 联系区的“联系我”按钮都打开同一个原生 `<dialog>`（`ContactDialogProvider` + `useContactDialog`），不再直接走 `mailto:`；“Contact”导航锚点仍滚动到 `#contact` 区域。
- 弹窗通过 React portal 挂到 `document.body`，不参与布料滤镜与 3D 倾斜；`showModal()` 提供焦点陷阱、Esc 关闭与关闭后的焦点归还，打开期间背景滚动被阻止。桌面居中，≤639px 改为底部抽屉。
- 联系方式来自 `src/data/site.ts`：邮箱可一键复制，复制优先用 Clipboard API，失败时降级为临时 textarea + `execCommand("copy")`；另有 `mailto:` 发邮件按钮与 GitHub 新标签页链接。复制结果通过 `role="status"` 暴露给屏幕阅读器。
- 弹窗可通过关闭按钮、Esc 或点击遮罩关闭；按钮带 `data-no-ink`，墨迹引擎也会忽略 dialog 内的指针事件，避免打开弹窗时在背后留下墨团。

## 字体

Google Font Kanit（300–900）按 Latin 子集下载到 `public/fonts/kanit-*.woff2`，在 `src/index.css` 通过 `@font-face` 引入，不依赖 Google Fonts 网络。中文回退到系统字体（PingFang SC / Microsoft YaHei / Noto Sans SC）。OFL 授权文件见 `public/fonts/OFL.txt`。

## 资源体积

- `public/reels/`：83 张 WebP，共约 4.8 MB（源 PNG 约 9.9 MB）。
- `public/images/hero-portrait.webp`：约 36 KB（12 色矢量色块 + 深色描边的美漫风版本，无抠图）。
- 字体：约 136 KB。

## 预览截图

`docs/screens/` 目录包含桌面与移动端的验证截图（由本机 Chrome / Playwright 在本地预览服务上生成）。其中 `desktop-cloth-hover.png`、`desktop-ink-burst.png`、`desktop-ink-trail.png` 是布料与墨水效果图；`desktop-contact-dialog.png`、`mobile-contact-dialog.png` 是联系弹窗截图。

## 部署（GitHub Pages）

- 仓库：`https://github.com/szedaydream/exp-wall`
- 线上地址：`https://szedaydream.github.io/exp-wall/`
- 自动部署：把改动推到 `main`，或在 GitHub 的 Actions 页面手动运行 `Deploy to GitHub Pages`。工作流 `.github/workflows/deploy-pages.yml` 会执行 `npm ci`、`npm run build`，再通过官方 Pages Actions 部署 `dist/`。
- Pages 设置：仓库 `Settings → Pages → Build and deployment` 的 Source 设为 **GitHub Actions**（工作流已包含 `pages: write` 与 `id-token: write` 权限）。
- 路径规则：`vite.config.ts` 在构建/预览时使用 `base: "/exp-wall/"`，本地开发服务器仍保持在 `/`；`public/` 下的资源在运行时统一通过 `src/lib/publicUrl.ts` 的 `publicUrl()` 拼接部署路径（项目帧、头像等）。`index.html` 与 CSS 里的字体路径由 Vite 按 base 重写。
- 以后若绑定自定义域名或改成用户主页根路径，只需要调整 `vite.config.ts` 的 `GITHUB_PAGES_BASE`；如果是根路径部署，把它改为 `"/"` 即可。

### 本地 Git / TortoiseGit

- Git for Windows `2.51.1` 已安装于 `C:\Program Files\Git`；TortoiseGit `2.19.1.0 (64 bit)` 已安装于 `C:\Program Files\TortoiseGit`，TortoiseGit 的 Git.exe 路径已设置为 `C:\Program Files\Git\bin`。
- 全局身份为 `szedaydream <3338919733@qq.com>`；HTTPS 凭据使用 Git Credential Manager（`credential.helper=manager`，已保存 GitHub 账号 `szedaydream`），Git 与 TortoiseGit 共用。
- 项目根目录 `D:\个人主页` 已初始化为 Git 仓库，默认分支 `main`，远端 `origin` 指向 `https://github.com/szedaydream/exp-wall.git`。当前仓库为公开仓库。
- 常用流程：在资源管理器里右键项目目录 → TortoiseGit → Commit 提交；再 Sync/Push 推送到 `main`，GitHub Actions 会自动部署。也可以直接使用 `git status`、`git add .`、`git commit -m "..."`、`git push`。
- 如果安装后右键菜单或文件状态图标没有立即出现，重新打开一个资源管理器窗口或重启资源管理器/注销重新登录即可。
