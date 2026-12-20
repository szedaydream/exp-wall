import { publicUrl } from "../lib/publicUrl";
import reelData from "./reels.json";

export type ReelFrame = {
  /** 1440px 宽的 WebP 截图（来自真实操作录屏逐帧） */
  src: string;
  /** 这一帧在做什么，来自图集的逐帧说明 */
  step: string;
};

export type ProjectHighlight = {
  value: string;
  label: string;
};

export type Project = {
  id: string;
  number: string;
  /** 胶片条上的短标题 */
  tabTitle: string;
  /** 主标题（英文） */
  title: string;
  /** 中文副标题 */
  titleZh: string;
  category: string;
  period: string;
  role: string;
  summary: string;
  highlights: ProjectHighlight[];
  tags: string[];
  repo?: string;
  /** 胶片条封面使用第几帧（从 1 开始） */
  coverFrame: number;
  frames: ReelFrame[];
};

const reels = reelData as unknown as Record<string, ReelFrame[]>;

function framesFor(slug: string): ReelFrame[] {
  const frames = reels[slug];
  if (!frames || frames.length === 0) {
    throw new Error(`Missing reel frames for "${slug}"`);
  }
  return frames.map((frame) => ({ ...frame, src: publicUrl(frame.src) }));
}

/**
 * 作品集里的 6 个项目，顺序即页面 / 胶片条顺序。
 * 截图来自 D:\work\作品集图集，文字来自简历与逐帧说明。
 */
export const projects: Project[] = [
  {
    id: "gunsmith",
    number: "01",
    tabTitle: "Gunsmith",
    title: "Gunsmith Agent",
    titleZh: "三角洲行动改枪 Agent",
    category: "Agent / Tooling",
    period: "2026.08 — 2026.12",
    role: "设计、开发",
    summary:
      "从问答式建议升级为可试算、可对比的交互式改枪台。配件数值全部取自游戏官方接口并与缓存交叉验证，覆盖 68 把枪、576 个配件；配置方案标注来源，AI 顾问给出可追溯回答，反解误差也直接标在界面上。",
    highlights: [
      { value: "68", label: "枪械 / Guns" },
      { value: "576", label: "配件 / Parts" },
      { value: "API", label: "官方数值 · 交叉验证" },
    ],
    tags: ["Agent", "交互式改枪台", "官方 API", "可追溯 AI"],
    repo: "https://github.com/szedaydream/df-gunsmith-agent",
    coverFrame: 19,
    frames: framesFor("gunsmith"),
  },
  {
    id: "eval",
    number: "02",
    tabTitle: "Eval Lab",
    title: "Eval Lab",
    titleZh: "智能体图像修复评测框架",
    category: "AI Evaluation",
    period: "2026.09 — 2026.12",
    role: "设计、开发",
    summary:
      "面向 17 个图像修复系统的统一评测框架：用画质、净增益、成本、一致性四个维度取代单一 PSNR。同一个系统跑 3 次，24 个任务里只有 9 个至少成功一次——只看一次结果会高估稳定性。入口是网页点选，报告带哈希凭证；换过算子后凭证失效，两批数字自动判为不可比。",
    highlights: [
      { value: "17", label: "已有系统" },
      { value: "4D", label: "评测维度" },
      { value: "1.83 dB", label: "参数敏感度" },
    ],
    tags: ["AI Evaluation", "指标设计", "哈希凭证", "Web UI"],
    coverFrame: 7,
    frames: framesFor("eval"),
  },
  {
    id: "dsh",
    number: "03",
    tabTitle: "Daydream Mentor",
    title: "Daydream Mentor",
    titleZh: "dsh 编程辅助插件",
    category: "Developer Tooling / SDD",
    period: "2026.12",
    role: "设计、开发",
    summary:
      "给 DeepSeek Harness 写的编程辅助插件，把口头约定变成可执行检查：七份规格、限定改动范围的施工单、四档提交前门禁，全部留痕。项目业务逻辑、数据与前端界面被做成可编辑导图，可一键发给 AI 修改项目。",
    highlights: [
      { value: "7", label: "规格文档" },
      { value: "4", label: "档提交前门禁" },
      { value: "1", label: "可编辑项目导图" },
    ],
    tags: ["DeepSeek Harness", "SDD", "门禁", "可视化导图"],
    repo: "https://github.com/szedaydream/dsh-daydream-mentor",
    coverFrame: 8,
    frames: framesFor("dsh"),
  },
  {
    id: "ai4s",
    number: "04",
    tabTitle: "AI for Science",
    title: "AI for Science",
    titleZh: "具身智能科研 · MimicGen 复现",
    category: "Embodied AI / Research",
    period: "2026.06 — 2026.09",
    role: "成员",
    summary:
      "暑期在博士后学姐与研究生学长带领下参与具身智能方向科研：阅读汇报论文，参与可动关节 3D 模型库制作，并复现 MimicGen 方法。20 次 Square 任务中 14 次成功，平均 154.36 步；同时对照 USD 关节结构，分析三种 Burette 变体。",
    highlights: [
      { value: "20", label: "次生成试验" },
      { value: "70%", label: "成功率" },
      { value: "154.36", label: "平均步数" },
    ],
    tags: ["MimicGen", "Blender", "USD", "具身智能"],
    coverFrame: 7,
    frames: framesFor("ai4s"),
  },
  {
    id: "signup",
    number: "05",
    tabTitle: "Signup Copilot",
    title: "Signup Copilot",
    titleZh: "志愿活动报名助手",
    category: "Automation / LLM",
    period: "2026.07",
    role: "设计、开发",
    summary:
      "QQ 群招募消息经 NapCat webhook 进入 FastAPI 监听，抽出问卷星链接后用 Playwright 预填。填表走「本地规则优先、模型兜底」：姓名、学号、是非题直接映射，只有语义判断与开放题才调用模型。自用报名成功 3 次，此前本学期为 0 次。",
    highlights: [
      { value: "0 → 3", label: "本学期成功报名" },
      { value: "全自动", label: "QQ 消息 → 提交" },
      { value: "2 层", label: "规则 + 模型兜底" },
    ],
    tags: ["NapCat", "FastAPI", "Playwright", "LLM 兜底"],
    coverFrame: 2,
    frames: framesFor("signup"),
  },
  {
    id: "fuzzing",
    number: "06",
    tabTitle: "Differential Fuzzing",
    title: "Differential Fuzzing",
    titleZh: "Python 库函数差分模糊测试",
    category: "Testing / Research",
    period: "2025.01 — 2026.03",
    role: "项目负责人",
    summary:
      "让两个功能相似的库吃同一批输入，比较行为差异：11 类自动归类、MD5 指纹去重、差异语料回注。一次运行 6105 条差异记录收敛为 2147 个唯一输入，最终留下 10 个真实问题；math 与 numpy 对比中 2155 条记录收敛为 3 个边界差异。在任志磊教授指导下结题，撰写专利交底书，代码已开源。",
    highlights: [
      { value: "6105", label: "差异记录" },
      { value: "2147", label: "唯一输入" },
      { value: "10", label: "真实问题" },
    ],
    tags: ["Python", "libFuzzer", "差分测试", "MD5"],
    repo: "https://github.com/szedaydream/py_fuzz_diff_project1",
    coverFrame: 7,
    frames: framesFor("fuzzing"),
  },
];

export function getProjectById(id: string): Project {
  return projects.find((project) => project.id === id) ?? projects[0];
}

export function getProjectFrame(projectId: string, frameNumber: number): ReelFrame {
  const project = getProjectById(projectId);
  const index = Math.min(Math.max(frameNumber - 1, 0), project.frames.length - 1);
  return project.frames[index];
}
