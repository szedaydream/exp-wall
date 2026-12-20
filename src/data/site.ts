import { getProjectFrame } from "./projects";

export type SiteImage = {
  src: string;
  alt: string;
};

export type Award = {
  year: string;
  title: string;
  org: string;
};

export const SITE = {
  name: "孙泽恩",
  alias: "szedaydream",
  email: "3338919733@qq.com",
  github: "https://github.com/szedaydream",
  githubHandle: "github.com/szedaydream",
  location: "大连",
  tagline:
    "Software engineering @ DLUT — AI tooling, evaluation & automation",
  bio: "大连理工大学软件工程 2024 级本科生。喜欢把模糊的问题变成可执行、可验证的系统。",
} as const;

export const CONTACT_EMAIL = SITE.email;
export const CONTACT_HREF = `mailto:${SITE.email}`;
export const GITHUB_URL = SITE.github;

export const education = {
  school: "大连理工大学",
  degree: "软件工程 · 本科",
  period: "2024.06 — 2028.06",
  note: "2024 级本科生",
};

export const awards: Award[] = [
  {
    year: "2026.06",
    title: "Outstanding Winner",
    org: "国际大学生数学建模竞赛",
  },
  {
    year: "2026.06",
    title: "AMS Award",
    org: "国际大学生数学建模竞赛",
  },
  {
    year: "2025.05",
    title: "Meritorious Winner",
    org: "国际大学生数学建模竞赛",
  },
];

export const languages = ["英语 CET-4", "英语 CET-6"];

function frame(projectId: string, frameNumber: number): SiteImage {
  const frameData = getProjectFrame(projectId, frameNumber);
  return { src: frameData.src, alt: frameData.step };
}

/**
 * Marquee 共 21 张真实项目帧。
 * 第 1 行：01–11；第 2 行：12–21。
 * 全部复用 public/reels/ 下的项目截图，不再使用随机占位图。
 */
export const marqueeImages: SiteImage[] = [
  frame("gunsmith", 19),
  frame("eval", 7),
  frame("ai4s", 7),
  frame("dsh", 8),
  frame("fuzzing", 7),
  frame("signup", 2),
  frame("gunsmith", 2),
  frame("ai4s", 9),
  frame("eval", 5),
  frame("dsh", 13),
  frame("gunsmith", 16),
  frame("fuzzing", 2),
  frame("eval", 1),
  frame("ai4s", 6),
  frame("dsh", 4),
  frame("gunsmith", 21),
  frame("signup", 12),
  frame("fuzzing", 5),
  frame("dsh", 16),
  frame("ai4s", 10),
  frame("gunsmith", 20),
];
