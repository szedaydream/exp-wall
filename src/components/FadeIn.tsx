import { motion } from "framer-motion";
import type { ReactNode } from "react";

type FadeInProps = {
  children: ReactNode;
  /** 入场延迟（秒） */
  delay?: number;
  /** 动画时长（秒） */
  duration?: number;
  /** 初始水平位移（px） */
  x?: number;
  /** 初始垂直位移（px） */
  y?: number;
  className?: string;
};

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

/**
 * whileInView 入场动画：只播放一次，视口提前量 50px。
 */
export function FadeIn({
  children,
  delay = 0,
  duration = 0.8,
  x = 0,
  y = 0,
  className,
}: FadeInProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "50px" }}
      transition={{ delay, duration, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
