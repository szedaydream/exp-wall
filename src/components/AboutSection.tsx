import {
  Award,
  Github,
  GraduationCap,
  MapPin,
  Trophy,
} from "lucide-react";
import { ContactButton } from "./ContactButton";
import { FadeIn } from "./FadeIn";
import {
  awards,
  CONTACT_HREF,
  education,
  GITHUB_URL,
  languages,
  SITE,
} from "../data/site";

export function AboutSection() {
  return (
    <section
      id="about"
      aria-label="关于我"
      className="relative z-0 flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0C0C0C] px-5 py-28 text-[#D7E2EA] sm:px-8 sm:py-32 lg:px-12 lg:py-36"
    >
      {/* 背景：底部柔光用于承接 ProjectsSection 的大圆角叠压 */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 bottom-0 h-[64%] bg-[radial-gradient(ellipse_at_50%_100%,rgba(187,204,215,0.16)_0%,rgba(100,105,115,0.05)_40%,rgba(12,12,12,0)_72%)]" />
        <div className="absolute -right-[14vw] top-[4vh] h-[42vw] w-[42vw] rounded-full bg-[radial-gradient(circle,rgba(77,141,255,0.09)_0%,rgba(12,12,12,0)_68%)] blur-2xl" />
        <div className="hero-grid absolute inset-0 opacity-40" />
      </div>

      <div className="relative z-10 flex w-full max-w-[1240px] flex-col items-center">
        {/* 标题区：保持原本的居中 About me + 逐字滚动问候 */}
        <FadeIn className="flex flex-col items-center">
          <p className="flex items-center gap-3 text-[10px] font-normal uppercase tracking-[0.24em] text-[#D7E2EA]/55 sm:text-[11px]">
            <span aria-hidden="true" className="h-px w-8 bg-[#D7E2EA]/35" />
            About — {SITE.name}
          </p>
          <h2 className="hero-heading mt-4 w-full whitespace-nowrap text-center text-[clamp(4rem,15vw,13rem)] font-black leading-[0.82] tracking-[-0.06em]">
            About me
          </h2>
        </FadeIn>

        <div className="mt-5 flex flex-col items-center gap-6 text-center sm:mt-7 sm:gap-7">
          <FadeIn delay={0.04} y={16} duration={0.8}>
            <p className="max-w-[560px] text-balance text-center text-[clamp(1.9rem,4.6vw,3.35rem)] font-light leading-[1.35] tracking-[0.01em] text-[#D7E2EA]">
              你好，我是孙泽恩
            </p>
          </FadeIn>
          <FadeIn delay={0.12} y={20} duration={0.8}>
            <p className="mx-auto max-w-[640px] text-pretty text-sm leading-[1.9] text-[#D7E2EA]/65 sm:text-[15px]">
              {SITE.bio}
            </p>
          </FadeIn>
        </div>

        {/* 经历与荣誉：两栏 bento */}
        <div className="mt-14 grid w-full gap-4 sm:mt-16 lg:grid-cols-12">
          <FadeIn y={28} duration={0.85} className="lg:col-span-7">
            <div className="flex h-full flex-col rounded-[2rem] border border-[#D7E2EA]/12 bg-white/[0.025] p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4 text-[10px] uppercase tracking-[0.22em] text-[#D7E2EA]/40">
                <span className="flex items-center gap-2">
                  <GraduationCap
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="h-4 w-4"
                  />
                  Education
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="h-3.5 w-3.5"
                  />
                  {SITE.location}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-center py-8 sm:py-10">
                <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                  <div>
                    <p className="text-[clamp(1.9rem,3.3vw,2.9rem)] font-medium leading-[1.05] tracking-[-0.035em] text-[#D7E2EA]">
                      {education.school}
                    </p>
                    <p className="mt-2.5 text-sm leading-6 text-[#D7E2EA]/55">
                      {education.degree} · {education.note}
                    </p>
                  </div>
                  <p className="rounded-full border border-[#D7E2EA]/15 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[#D7E2EA]/55">
                    {education.period}
                  </p>
                </div>
              </div>
            </div>
          </FadeIn>

          <FadeIn
            delay={0.1}
            y={28}
            duration={0.85}
            className="lg:col-span-5"
          >
            <div className="flex h-full flex-col rounded-[2rem] border border-[#D7E2EA]/12 bg-white/[0.025] p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4 text-[10px] uppercase tracking-[0.22em] text-[#D7E2EA]/40">
                <span className="flex items-center gap-2">
                  <Award
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="h-4 w-4"
                  />
                  Honors
                </span>
                <span>MCM / ICM</span>
              </div>

              <ul className="mt-6 flex flex-1 flex-col justify-center divide-y divide-[#D7E2EA]/10">
                {awards.map((award) => (
                  <li
                    key={`${award.year}-${award.title}`}
                    className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D7E2EA]/12 bg-white/[0.03] text-[#D7E2EA]/70"
                    >
                      <Trophy strokeWidth={1.5} className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <p className="text-[15px] font-medium leading-6 tracking-[-0.01em] text-[#D7E2EA]">
                          {award.title}
                        </p>
                        <span className="text-[10px] uppercase tracking-[0.16em] text-[#D7E2EA]/35">
                          {award.year}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-5 text-[#D7E2EA]/45">
                        {award.org}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#D7E2EA]/10 pt-5">
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#D7E2EA]/35">
                  Languages
                </span>
                {languages.map((language) => (
                  <span
                    key={language}
                    className="text-xs leading-6 text-[#D7E2EA]/65"
                  >
                    {language}
                  </span>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>

        {/* 联系按钮 + 真实联系方式 */}
        <FadeIn
          delay={0.12}
          y={20}
          duration={0.8}
          className="mt-10 flex flex-col items-center gap-5 sm:mt-12"
        >
          <div id="contact" className="scroll-mt-28">
            <ContactButton />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] tracking-[0.04em] text-[#D7E2EA]/45">
            <a
              href={CONTACT_HREF}
              className="transition-colors duration-200 hover:text-[#D7E2EA]"
            >
              {SITE.email}
            </a>
            <span
              aria-hidden="true"
              className="hidden h-3 w-px bg-[#D7E2EA]/15 sm:block"
            />
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors duration-200 hover:text-[#D7E2EA]"
            >
              <Github aria-hidden="true" className="h-3.5 w-3.5" />
              {SITE.githubHandle}
            </a>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
