import { useEffect, useRef, useState } from "react";
import { marqueeImages, type SiteImage } from "../data/site";

/** 卡片 420 × 270px，行内/行间 gap 均为 3（12px） */
const CARD_WIDTH = 420;
const CARD_HEIGHT = 270;
const GAP = 12;
const SCROLL_FACTOR = 0.3;
const BASE_OFFSET = 200;

const FIRST_ROW_COUNT = 11;

const firstRowImages = marqueeImages.slice(0, FIRST_ROW_COUNT);
const secondRowImages = marqueeImages.slice(FIRST_ROW_COUNT);

/** 数组三倍复制，配合负起始位移实现无缝循环 */
const firstRowTripled = [
  ...firstRowImages,
  ...firstRowImages,
  ...firstRowImages,
];
const secondRowTripled = [
  ...secondRowImages,
  ...secondRowImages,
  ...secondRowImages,
];

/** 单份数组的平移周期（含尾部 gap），同时用作三份数组的起始负偏移 */
const firstCopyWidth = firstRowImages.length * (CARD_WIDTH + GAP);
const secondCopyWidth = secondRowImages.length * (CARD_WIDTH + GAP);

type MarqueeCardProps = {
  image: SiteImage;
  duplicate: boolean;
};

function MarqueeCard({ image, duplicate }: MarqueeCardProps) {
  return (
    <div
      aria-hidden={duplicate || undefined}
      className="h-[270px] w-[420px] shrink-0 overflow-hidden rounded-2xl bg-[#141414]"
    >
      <img
        src={image.src}
        alt={duplicate ? "" : image.alt}
        width={CARD_WIDTH}
        height={CARD_HEIGHT}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

export function MarqueeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    let frameId = 0;
    const section = sectionRef.current;
    if (!section) return;

    const scroller = section.closest<HTMLElement>(".cloth-scroller");
    const scrollHost: HTMLElement | Window = scroller ?? window;

    const updateOffset = () => {
      frameId = 0;
      const current = sectionRef.current;
      if (!current) return;

      const container = current.closest<HTMLElement>(".cloth-scroller");
      const scrollTop = container ? container.scrollTop : window.scrollY;
      const viewportHeight = container
        ? container.clientHeight
        : window.innerHeight;
      const containerTop = container
        ? container.getBoundingClientRect().top
        : 0;
      const sectionTop =
        current.getBoundingClientRect().top - containerTop + scrollTop;

      // (scrollTop - sectionTop + viewportHeight) * 0.3
      setOffset((scrollTop - sectionTop + viewportHeight) * SCROLL_FACTOR);
    };

    const handleScroll = () => {
      if (frameId !== 0) return;
      frameId = window.requestAnimationFrame(updateOffset);
    };

    handleScroll();
    scrollHost.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      if (frameId !== 0) window.cancelAnimationFrame(frameId);
      scrollHost.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const travel = offset - BASE_OFFSET;

  return (
    <section
      ref={sectionRef}
      aria-label="视觉精选"
      className="relative overflow-hidden bg-[#0C0C0C] py-14 sm:py-16 lg:py-20"
    >
      <div className="flex flex-col gap-3">
        {/* 第 1 行：11 张 × 3，随滚动向右平移 translateX(offset - 200) */}
        <div className="relative w-full overflow-hidden">
          <div className="w-max" style={{ marginLeft: -firstCopyWidth }}>
            <div
              className="flex w-max gap-3"
              style={{
                transform: `translateX(${travel}px)`,
                willChange: "transform",
              }}
            >
              {firstRowTripled.map((image, index) => (
                <MarqueeCard
                  key={`first-${index}`}
                  image={image}
                  duplicate={index >= firstRowImages.length}
                />
              ))}
            </div>
          </div>
        </div>

        {/* 第 2 行：10 张 × 3，随滚动向左平移 translateX(-(offset - 200)) */}
        <div className="relative w-full overflow-hidden">
          <div className="w-max" style={{ marginLeft: -secondCopyWidth }}>
            <div
              className="flex w-max gap-3"
              style={{
                transform: `translateX(${-travel}px)`,
                willChange: "transform",
              }}
            >
              {secondRowTripled.map((image, index) => (
                <MarqueeCard
                  key={`second-${index}`}
                  image={image}
                  duplicate={index >= secondRowImages.length}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
