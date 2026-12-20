import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, ArrowUpRight, Github } from "lucide-react";
import { useState } from "react";
import { getProjectById, projects, type Project } from "../data/projects";
import { CONTACT_HREF, GITHUB_URL, SITE } from "../data/site";
import { FadeIn } from "./FadeIn";
import { ReelPlayer } from "./ReelPlayer";

const INFO_EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

function getCover(project: Project) {
  const frames = project.frames;
  const index = Math.min(
    Math.max(project.coverFrame - 1, 0),
    frames.length - 1,
  );
  return frames[index] ?? frames[0];
}

export function ProjectsSection() {
  const [activeId, setActiveId] = useState(projects[0].id);
  // 即使再次点击当前项目，也重新开始播放
  const [playToken, setPlayToken] = useState(0);
  const activeProject = getProjectById(activeId);

  const selectProject = (id: string) => {
    setActiveId(id);
    setPlayToken((token) => token + 1);
  };

  return (
    <section
      id="projects"
      aria-label="项目"
      className="relative z-10 -mt-10 rounded-t-[2.5rem] bg-[#0C0C0C] shadow-[inset_0_1px_0_rgba(215,226,234,0.14)] sm:-mt-14 sm:rounded-t-[3.5rem] lg:-mt-16 lg:rounded-t-[4.5rem]"
    >
      <div className="mx-auto w-full max-w-[1480px] px-4 pb-10 pt-20 sm:px-6 sm:pb-12 sm:pt-24 lg:px-10 lg:pb-14 lg:pt-28">
        <header className="flex flex-col gap-5 sm:gap-7">
          <FadeIn duration={0.7}>
            <p className="flex items-center gap-3 text-[10px] font-normal uppercase tracking-[0.24em] text-[#D7E2EA]/70 sm:text-[11px]">
              <span aria-hidden="true" className="h-px w-8 bg-[#D7E2EA]/40" />
              Selected work — 06
            </p>
          </FadeIn>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
            <FadeIn y={30} duration={0.9}>
              <h2 className="hero-heading whitespace-nowrap text-[clamp(4rem,16vw,13rem)] font-black leading-[0.8] tracking-[-0.06em]">
                Project
              </h2>
            </FadeIn>
            <FadeIn
              delay={0.1}
              y={20}
              duration={0.8}
              className="sm:pb-1 lg:pb-2"
            >
              <p className="max-w-[290px] text-[11px] font-light leading-[1.9] tracking-[0.08em] text-[#D7E2EA]/60 sm:text-right sm:text-xs">
                真实操作，逐帧回放。没有录屏——每一帧都是一次真实点击。
              </p>
            </FadeIn>
          </div>
        </header>

        {/* 胶片条：6 个项目的封面帧 */}
        <FadeIn
          y={24}
          duration={0.85}
          className="no-scrollbar -mx-1 mt-10 flex snap-x gap-2.5 overflow-x-auto px-1 pb-2 sm:mt-12 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0 xl:grid-cols-6"
        >
          {projects.map((project) => {
            const active = project.id === activeProject.id;
            const cover = getCover(project);

            return (
              <button
                key={project.id}
                type="button"
                onClick={() => selectProject(project.id)}
                aria-pressed={active}
                aria-label={`${project.number} ${project.titleZh}，${project.frames.length} 帧`}
                className={`group flex w-[215px] shrink-0 snap-start flex-col overflow-hidden rounded-[1.35rem] border text-left transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0C0C] md:h-full md:w-auto ${
                  active
                    ? "border-[#D7E2EA]/70 bg-white/[0.04] shadow-[0_18px_50px_rgba(0,0,0,0.35)]"
                    : "border-[#D7E2EA]/10 bg-white/[0.015] hover:border-[#D7E2EA]/25"
                }`}
              >
                <span className="relative block aspect-[16/9] w-full overflow-hidden bg-[#141414]">
                  <img
                    src={cover.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className={`h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.03] ${
                      active
                        ? "opacity-100"
                        : "opacity-50 grayscale-[35%] group-hover:opacity-80 group-hover:grayscale-0"
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,12,12,0)_30%,rgba(12,12,12,0.78)_100%)]"
                  />
                  <span
                    className={`absolute left-2.5 top-2.5 flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-[9px] font-semibold leading-none tracking-[0.12em] backdrop-blur-md transition duration-300 ${
                      active
                        ? "bg-[#4D8DFF] text-[#0C0C0C]"
                        : "bg-black/55 text-white/80"
                    }`}
                  >
                    {project.number}
                  </span>
                  <span className="absolute inset-x-2.5 bottom-2.5 flex items-end justify-between gap-2">
                    <span className="truncate text-[11px] font-medium uppercase leading-none tracking-[0.14em] text-white">
                      {project.tabTitle}
                    </span>
                    <span className="shrink-0 text-[9px] uppercase leading-none tracking-[0.16em] text-white/55">
                      {project.frames.length}F
                    </span>
                  </span>
                </span>

                <span className="flex items-center justify-between gap-2 px-3 py-2.5">
                  <span className="truncate text-[9px] uppercase leading-none tracking-[0.16em] text-[#D7E2EA]/40">
                    {project.category}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      active ? "bg-[#4D8DFF]" : "bg-white/15"
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </FadeIn>

        {/* 帧回放器：外层播放器框 */}
        <FadeIn y={30} duration={0.9} className="mt-4">
          <div className="rounded-[2.25rem] border border-[#D7E2EA]/15 bg-[#0F1011] p-2.5 shadow-[0_40px_120px_rgba(0,0,0,0.45)] sm:p-3.5 lg:p-4">
            <div className="rounded-[1.8rem] border border-white/[0.05] bg-[#0C0C0C]/75 p-3 sm:p-4 lg:p-5">
              <ReelPlayer
                key={`${activeProject.id}-${playToken}`}
                frames={activeProject.frames}
              />
            </div>
          </div>
        </FadeIn>

        {/* 当前项目信息 */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeProject.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: INFO_EASE }}
            className="mt-7 grid gap-8 border-t border-[#D7E2EA]/10 pt-7 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-14"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10px] font-normal uppercase tracking-[0.2em] text-[#D7E2EA]/40">
                <span className="text-[#D7E2EA]/70">
                  {activeProject.number}
                </span>
                <span aria-hidden="true" className="h-3 w-px bg-[#D7E2EA]/20" />
                <span>{activeProject.category}</span>
                <span aria-hidden="true" className="text-[#D7E2EA]/20">
                  ·
                </span>
                <span>{activeProject.period}</span>
                <span aria-hidden="true" className="text-[#D7E2EA]/20">
                  ·
                </span>
                <span>{activeProject.role}</span>
              </div>

              <h3 className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1.5 text-[clamp(2.1rem,4.4vw,3.9rem)] font-semibold leading-[0.95] tracking-[-0.04em] text-[#D7E2EA]">
                {activeProject.title}
                <span className="text-[clamp(0.95rem,1.6vw,1.3rem)] font-normal leading-snug tracking-[-0.01em] text-[#D7E2EA]/45">
                  {activeProject.titleZh}
                </span>
              </h3>

              <p className="mt-4 max-w-[760px] text-pretty text-sm leading-[1.9] text-[#D7E2EA]/65 sm:text-[15px]">
                {activeProject.summary}
              </p>
            </div>

            <div className="flex min-w-0 flex-col">
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {activeProject.highlights.map((highlight) => (
                  <div
                    key={highlight.label}
                    className="rounded-2xl border border-[#D7E2EA]/10 bg-white/[0.025] px-3 py-3.5 sm:px-4"
                  >
                    <p className="whitespace-nowrap text-[clamp(1.05rem,2vw,1.55rem)] font-medium leading-none tracking-[-0.03em] text-[#D7E2EA]">
                      {highlight.value}
                    </p>
                    <p className="mt-2 text-[9px] uppercase leading-[1.55] tracking-[0.13em] text-[#D7E2EA]/40">
                      {highlight.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {activeProject.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#D7E2EA]/10 px-2.5 py-1 text-[9px] uppercase leading-none tracking-[0.13em] text-[#D7E2EA]/50"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {activeProject.repo && (
                <a
                  href={activeProject.repo}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex w-fit items-center gap-2 rounded-full border border-[#D7E2EA]/15 bg-white/[0.02] px-4 py-2 text-[10px] uppercase leading-none tracking-[0.16em] text-[#D7E2EA]/60 transition duration-200 hover:border-[#D7E2EA]/40 hover:text-[#D7E2EA]"
                >
                  <Github aria-hidden="true" className="h-3.5 w-3.5" />
                  View source
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* 页脚 */}
        <footer className="mt-20 flex flex-col items-center justify-between gap-4 border-t border-[#D7E2EA]/10 pt-6 text-[10px] font-normal uppercase tracking-[0.18em] text-[#D7E2EA]/35 sm:flex-row">
          <span>
            © 2026 {SITE.name} · {SITE.alias}
          </span>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="transition-colors duration-200 hover:text-[#D7E2EA]"
            >
              GitHub
            </a>
            <a
              href={CONTACT_HREF}
              className="transition-colors duration-200 hover:text-[#D7E2EA]"
            >
              Email
            </a>
            <a
              href="#home"
              className="inline-flex items-center gap-1.5 transition-colors duration-200 hover:text-[#D7E2EA]"
            >
              <ArrowUp aria-hidden="true" className="h-3 w-3" />
              Top
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
