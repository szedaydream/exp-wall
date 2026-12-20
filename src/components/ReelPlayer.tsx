import { AnimatePresence, motion, useMotionValue } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pause,
  Play,
  Repeat2,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import type { ReelFrame } from "../data/projects";

type ReelPlayerProps = {
  frames: ReelFrame[];
};

const MIN_FRAME_MS = 1600;
const MAX_FRAME_MS = 3600;
const BASE_FRAME_MS = 1200;
const MS_PER_CHAR = 55;
const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

/** 按这一帧说明文字长度决定停留时长，读得完又不会拖沓 */
function getFrameDuration(frame: ReelFrame | undefined): number {
  if (!frame) return MIN_FRAME_MS;
  return Math.min(
    MAX_FRAME_MS,
    Math.max(MIN_FRAME_MS, BASE_FRAME_MS + frame.step.length * MS_PER_CHAR),
  );
}

function padFrameNumber(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * 逐帧回放器：把真实操作的截图序列当成一段视频播放。
 * - 进入视口自动播放，离开视口暂停
 * - 所有帧预加载完成后才开始推进，避免跳帧闪烁
 * - 支持播放 / 暂停、上一帧 / 下一帧、点击进度条跳转
 */
export function ReelPlayer({ frames }: ReelPlayerProps) {
  const [frameIndex, setFrameIndex] = useState(0);
  const [framesReady, setFramesReady] = useState(false);
  const [inView, setInView] = useState(false);
  const [isPlaying, setIsPlaying] = useState(() => {
    if (typeof window === "undefined") return true;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  const progress = useMotionValue(0);
  const currentFrame = frames[frameIndex] ?? frames[0];

  const frameCount = frames.length;
  const frameLabel = useMemo(
    () => `${padFrameNumber(frameIndex + 1)} / ${padFrameNumber(frameCount)}`,
    [frameIndex, frameCount],
  );

  // 切换项目时重置并预加载全部帧
  useEffect(() => {
    let cancelled = false;
    setFramesReady(false);
    setFrameIndex(0);
    frameRef.current = 0;
    progress.set(0);

    if (frames.length === 0) {
      setFramesReady(true);
      return;
    }

    let remaining = frames.length;
    const markLoaded = () => {
      remaining -= 1;
      if (!cancelled && remaining <= 0) setFramesReady(true);
    };

    frames.forEach((frame) => {
      const image = new Image();
      image.onload = markLoaded;
      image.onerror = markLoaded;
      image.src = frame.src;
    });

    return () => {
      cancelled = true;
    };
  }, [frames, progress]);

  // 进入视口才播放，离开视口自动暂停
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.25 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // 帧推进循环：直接驱动 MotionValue，不产生每帧 React 重渲染
  useEffect(() => {
    if (!isPlaying || !inView || !framesReady || frames.length === 0) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const delta = Math.min(now - lastTime, 120);
      lastTime = now;

      const index = frameRef.current;
      const duration = getFrameDuration(frames[index]);
      let nextProgress = progress.get() + delta / duration;

      if (nextProgress >= 1) {
        const nextIndex = (index + 1) % frames.length;
        frameRef.current = nextIndex;
        setFrameIndex(nextIndex);
        nextProgress = 0;
      }

      progress.set(nextProgress);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [frames, framesReady, inView, isPlaying, progress]);

  const seek = useCallback(
    (nextIndex: number) => {
      if (frames.length === 0) return;
      const normalized = ((nextIndex % frames.length) + frames.length) % frames.length;
      frameRef.current = normalized;
      setFrameIndex(normalized);
      progress.set(0);
    },
    [frames.length, progress],
  );

  const stepFrame = useCallback(
    (delta: number) => {
      seek(frameRef.current + delta);
    },
    [seek],
  );

  const togglePlayback = useCallback(() => {
    setIsPlaying((playing) => !playing);
  }, []);

  const handleStageClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      // 只有点击画面空白处才切换；进度条与按钮在外层
      if (event.target === event.currentTarget) togglePlayback();
    },
    [togglePlayback],
  );

  if (!currentFrame) return null;

  const isActivelyPlaying = framesReady && isPlaying && inView;
  const showPausedOverlay = framesReady && !isPlaying;

  return (
    <div className="reel-player">
      {/* 顶部状态栏 */}
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <div className="flex min-w-0 items-center gap-2 text-[10px] font-normal uppercase tracking-[0.2em] text-[#D7E2EA]/45">
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-300 ${
              isActivelyPlaying
                ? "animate-pulse bg-[#4D8DFF]"
                : "bg-[#D7E2EA]/25"
            }`}
          />
          <span className="truncate">
            {framesReady ? "Real run · frame by frame" : "Preloading frames"}
          </span>
        </div>
        <span className="shrink-0 text-[10px] font-normal uppercase tracking-[0.2em] text-[#D7E2EA]/35">
          {frameLabel}
        </span>
      </div>

      {/* 画面 */}
      <div
        ref={stageRef}
        onClick={handleStageClick}
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-[1.35rem] border border-[#D7E2EA]/10 bg-[#08090a] sm:aspect-[16/10] sm:rounded-[1.75rem]"
      >
        <AnimatePresence initial={false}>
          <motion.img
            key={`backdrop-${currentFrame.src}`}
            src={currentFrame.src}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.32 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          />
        </AnimatePresence>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#0C0C0C]/65"
        />

        <AnimatePresence initial={false} mode="sync">
          <motion.img
            key={currentFrame.src}
            src={currentFrame.src}
            alt={currentFrame.step}
            draggable={false}
            decoding="async"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full select-none object-contain"
            initial={{ opacity: 0, scale: 1.012 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.36, ease: EASE }}
          />
        </AnimatePresence>

        {/* 暂停时的大播放键 */}
        {showPausedOverlay && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              togglePlayback();
            }}
            aria-label="播放帧序列"
            className="absolute inset-0 z-20 m-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/25 bg-[#0C0C0C]/70 text-[#D7E2EA] backdrop-blur-md transition duration-300 hover:scale-105 hover:bg-[#0C0C0C]/85 sm:h-20 sm:w-20"
          >
            <Play
              aria-hidden="true"
              fill="currentColor"
              strokeWidth={0}
              className="ml-1 h-6 w-6 sm:h-7 sm:w-7"
            />
          </button>
        )}

        {!framesReady && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0C0C0C]/45 backdrop-blur-[2px]">
            <span className="flex items-center gap-2 rounded-full border border-white/10 bg-[#0C0C0C]/80 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[#D7E2EA]/65">
              <Loader2
                aria-hidden="true"
                className="h-3.5 w-3.5 animate-spin"
              />
              Loading frames
            </span>
          </div>
        )}
      </div>

      {/* 分段进度条 */}
      <div
        className="mt-4 flex h-6 w-full items-center gap-[3px]"
        role="group"
        aria-label="帧时间线，点击跳转"
      >
        {frames.map((frame, index) => {
          const state =
            index < frameIndex
              ? "done"
              : index === frameIndex
                ? "active"
                : "upcoming";
          return (
            <button
              key={frame.src}
              type="button"
              onClick={() => seek(index)}
              aria-label={`第 ${index + 1} 帧：${frame.step}`}
              title={`${padFrameNumber(index + 1)} · ${frame.step}`}
              className="group relative h-6 min-w-0 flex-1 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0C0C]"
            >
              <span
                className={`absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full transition-colors duration-200 ${
                  state === "upcoming"
                    ? "bg-white/10 group-hover:bg-white/25"
                    : "bg-white/15"
                }`}
              >
                {state === "done" && (
                  <span className="absolute inset-0 bg-[#D7E2EA]" />
                )}
                {state === "active" && (
                  <motion.span
                    className="absolute inset-0 origin-left bg-[#D7E2EA]"
                    style={{ scaleX: progress }}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* 控制栏 */}
      <div className="mt-3 flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={togglePlayback}
          disabled={!framesReady}
          aria-label={isPlaying ? "暂停" : "播放"}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D7E2EA] text-[#0C0C0C] transition duration-200 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isPlaying ? (
            <Pause
              aria-hidden="true"
              fill="currentColor"
              strokeWidth={0}
              className="h-4 w-4"
            />
          ) : (
            <Play
              aria-hidden="true"
              fill="currentColor"
              strokeWidth={0}
              className="ml-0.5 h-4 w-4"
            />
          )}
        </button>

        <button
          type="button"
          onClick={() => stepFrame(-1)}
          aria-label="上一帧"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D7E2EA]/15 text-[#D7E2EA]/70 transition duration-200 hover:border-[#D7E2EA]/40 hover:text-[#D7E2EA]"
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => stepFrame(1)}
          aria-label="下一帧"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D7E2EA]/15 text-[#D7E2EA]/70 transition duration-200 hover:border-[#D7E2EA]/40 hover:text-[#D7E2EA]"
        >
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </button>

        <div className="ml-1 min-w-0 flex-1">
          <p
            title={currentFrame.step}
            className="truncate text-[11px] leading-5 text-[#D7E2EA]/70 sm:text-xs"
          >
            {currentFrame.step}
          </p>
          <p className="mt-0.5 hidden text-[9px] font-normal uppercase tracking-[0.18em] text-[#D7E2EA]/35 sm:block">
            Frame {frameIndex + 1} of {frameCount} · auto loop
          </p>
        </div>

        <span className="hidden shrink-0 items-center gap-2 rounded-full border border-[#D7E2EA]/10 px-3 py-1.5 text-[9px] font-normal uppercase tracking-[0.18em] text-[#D7E2EA]/40 lg:flex">
          <Repeat2 aria-hidden="true" className="h-3.5 w-3.5" />
          Loop
        </span>
      </div>
    </div>
  );
}
