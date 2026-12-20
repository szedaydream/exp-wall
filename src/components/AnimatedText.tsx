import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";

type AnimatedTextProps = {
  text: string;
  className?: string;
};

type AnimatedCharProps = {
  char: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
};

function AnimatedChar({ char, index, total, progress }: AnimatedCharProps) {
  const start = index / total;
  const end = (index + 1) / total;
  const opacity = useTransform(progress, [start, end], [0.2, 1]);

  return (
    <motion.span
      aria-hidden="true"
      className="inline-block whitespace-pre"
      style={{ opacity }}
    >
      {char}
    </motion.span>
  );
}

/**
 * 逐字符滚动驱动透明度：0.2 → 1。
 * scroll offset: ["start 0.8", "end 0.2"]。
 */
export function AnimatedText({ text, className }: AnimatedTextProps) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.8", "end 0.2"],
  });
  const chars = Array.from(text);

  return (
    <p ref={containerRef} aria-label={text} className={className}>
      {chars.map((char, index) => (
        <AnimatedChar
          key={`${index}-${char}`}
          char={char}
          index={index}
          total={chars.length}
          progress={scrollYProgress}
        />
      ))}
    </p>
  );
}
