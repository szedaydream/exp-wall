import { ContactButton } from "./ContactButton";
import { FadeIn } from "./FadeIn";
import { StarfieldBackground } from "./StarfieldBackground";
import { SITE } from "../data/site";
import { publicUrl } from "../lib/publicUrl";

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
] as const;

export function HeroSection() {
  return (
    <section
      id="home"
      aria-label="szedaydream 首页"
      className="relative flex h-screen min-h-[660px] flex-col overflow-x-clip bg-[#0C0C0C] text-[#D7E2EA]"
    >
      {/* 3D 星云星空背景：Three.js r128，6000 个蓝色粒子 */}
      <StarfieldBackground className="pointer-events-none absolute inset-0 z-0 overflow-hidden" />

      {/* 背景氛围：仅使用标题渐变里的两种色值，保持 #0C0C0C 基色 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
      >
        <div className="hero-grid absolute inset-0" />
        <div className="absolute left-1/2 top-[43%] h-[86vw] w-[86vw] max-h-[980px] max-w-[980px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(187,204,215,0.18)_0%,rgba(100,105,115,0.07)_36%,rgba(12,12,12,0)_68%)]" />
        <div className="absolute -right-[18vw] top-[8vh] h-[42vw] w-[42vw] rounded-full bg-[radial-gradient(circle,rgba(100,105,115,0.16)_0%,rgba(12,12,12,0)_68%)] blur-2xl" />
      </div>

      {/* 导航栏：3 个链接，入场延迟 0 */}
      <FadeIn
        delay={0}
        duration={0.8}
        className="relative z-30 w-full px-5 pt-6 sm:px-8 sm:pt-8 lg:px-12 lg:pt-10"
      >
        <nav
          aria-label="主导航"
          className="flex items-center justify-between gap-4"
        >
          <span
            aria-hidden="true"
            className="select-none text-[11px] font-semibold uppercase leading-none tracking-[0.22em] text-[#D7E2EA] sm:text-xs"
          >
            SZE
            <span className="ml-0.5 align-super text-[0.62em] font-medium">
              ®
            </span>
          </span>

          <ul className="flex items-center gap-5 sm:gap-8 lg:gap-10">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="inline-block py-1 text-[10px] font-normal uppercase leading-none tracking-[0.2em] text-[#D7E2EA] transition-opacity duration-200 ease-out hover:opacity-70 focus-visible:opacity-100 focus-visible:underline focus-visible:underline-offset-4 focus-visible:outline-none sm:text-[11px] lg:text-xs"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </FadeIn>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        {/* 大标题：外层 overflow hidden，入场延迟 0.15s、y 40 */}
        <div className="relative z-20 flex flex-1 items-center px-1 sm:px-2 md:pb-[20vh] lg:pb-[22vh]">
          <FadeIn
            delay={0.15}
            y={40}
            duration={1.05}
            className="flex w-full justify-center overflow-hidden"
          >
            {/*
             * w-max：让渐变背景盒与完整文字等宽，避免 background-clip: text 截断末尾字母。
             * md/lg 用极轻的 scaleX 让 16vw / 17.5vw 的 Kanit Black 完整落在视口内，
             * 字号本身不变。
             */}
            <h1 className="hero-heading w-max shrink-0 origin-center whitespace-nowrap text-center text-[14vw] font-black uppercase leading-[0.8] tracking-[-0.075em] sm:text-[15vw] md:scale-x-[0.96] md:text-[16vw] lg:scale-x-[0.89] lg:text-[17.5vw]">
              szedaydream
            </h1>
          </FadeIn>
        </div>

        {/* 人像：入场延迟 0.6s、y 30 */}
        <FadeIn
          delay={0.6}
          y={30}
          duration={1}
          className="pointer-events-none absolute bottom-3 right-[4%] z-10 h-[27vh] min-h-[190px] max-h-[250px] w-[clamp(138px,36vw,160px)] sm:bottom-4 sm:right-[6%] sm:h-[32vh] sm:max-h-[290px] sm:w-[clamp(155px,25vw,200px)] md:h-[31vh] md:max-h-[310px] md:w-[clamp(175px,22vw,215px)] lg:bottom-8 lg:right-[8%] lg:h-[34vh] lg:max-h-[330px] lg:w-[clamp(200px,20vw,250px)]"
        >
          <div className="relative h-full w-full">
            <div
              aria-hidden="true"
              className="absolute -inset-5 rounded-[2rem] bg-[radial-gradient(ellipse_at_50%_45%,rgba(187,204,215,0.16)_0%,rgba(187,204,215,0)_70%)] blur-2xl"
            />
            <div className="relative h-full w-full overflow-hidden rounded-[1.5rem] border border-[#D7E2EA]/20 bg-[#0C0C0C] shadow-[0_20px_50px_rgba(0,0,0,0.45)] sm:rounded-[1.85rem]">
              {/* 已做 16 色色阶整合的漫画感头像，保留彩色、不做抠图 */}
              <img
                src={publicUrl("images/hero-portrait.webp")}
                alt={SITE.name}
                width={788}
                height={1050}
                loading="eager"
                decoding="async"
                draggable={false}
                className="h-full w-full object-cover object-[50%_18%]"
              />
            </div>
          </div>
        </FadeIn>
      </div>

      {/* 底部：左侧说明（0.35s / y 20） + 右侧按钮（0.5s / y 20） */}
      <div className="relative z-30 flex items-end justify-between gap-5 px-5 pb-7 sm:px-8 sm:pb-9 lg:px-12 lg:pb-10">
        <FadeIn delay={0.35} y={20} duration={0.85} className="min-w-0">
          <p className="max-w-[230px] text-[9px] font-light uppercase leading-[1.9] tracking-[0.2em] text-[#D7E2EA] sm:max-w-none sm:text-[10px] lg:text-[11px]">
            {SITE.tagline}
          </p>
        </FadeIn>
        <FadeIn delay={0.5} y={20} duration={0.85} className="shrink-0">
          <ContactButton />
        </FadeIn>
      </div>
    </section>
  );
}
