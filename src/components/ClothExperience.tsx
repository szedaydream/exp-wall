import { useEffect, useRef, type ReactNode } from "react";
import {
  CLOTH_FILTER_SCALE,
  ClothField,
  paintClothMap,
  type ClothPointer,
  type ClothPressure,
} from "../lib/clothField";
import { InkOverlay } from "./InkOverlay";

const FILTER_ID = "cloth-displacement";
const MAP_HEIGHT = 48;
const MAX_TILT = (0.55 * Math.PI) / 180;
const PERSPECTIVE = 1800;

function makeMatrix3d(angleX: number, angleY: number): string {
  const perspective = new DOMMatrix([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, -1 / PERSPECTIVE, 1,
  ]);
  const rotateX = new DOMMatrix().rotateAxisAngleSelf(
    1,
    0,
    0,
    (angleX * 180) / Math.PI,
  );
  const rotateY = new DOMMatrix().rotateAxisAngleSelf(
    0,
    1,
    0,
    (angleY * 180) / Math.PI,
  );
  return perspective.multiply(rotateX).multiply(rotateY).toString();
}

/**
 * 全视口布料效果：
 *
 * - 把页面放进一个全高滚动容器，真正的页面 DOM 仍然负责文字、按钮、图片；
 * - 原生 JS 维护一张弹簧阻尼网格，鼠标按压会给节点施加力；
 * - 网格位移被画成位移贴图，通过 SVG feDisplacementMap 作用在滚动容器上，
 *   于是所有可见 DOM 都跟随布料一起弯曲；
 * - 另外用 CSS transform: matrix3d 给整张布施加非常轻微的 3D 倾斜；
 * - 墨水和拖尾由 InkOverlay 负责，独立于页面 DOM。
 */
export function ClothExperience({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<SVGFilterElement>(null);
  const mapRef = useRef<SVGFEImageElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const scroller = scrollerRef.current;
    const filter = filterRef.current;
    const mapElement = mapRef.current;
    if (!stage || !scroller || !filter || !mapElement) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    // 页面滚动容器变成了内部元素；让站内锚点继续正常跳转。
    const handleAnchorClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.length < 2) return;
      const anchorTarget = document.getElementById(rawHref.slice(1));
      if (!anchorTarget || !scroller.contains(anchorTarget)) return;

      event.preventDefault();
      anchorTarget.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    document.addEventListener("click", handleAnchorClick);

    // 直接带 hash 打开页面时，也让目标滚动到内部滚动容器中。
    if (window.location.hash.length > 1) {
      const rawHash = window.location.hash.slice(1);
      let hashId = rawHash;
      try {
        hashId = decodeURIComponent(rawHash);
      } catch {
        hashId = rawHash;
      }
      const initialTarget = document.getElementById(hashId);
      if (initialTarget && scroller.contains(initialTarget)) {
        requestAnimationFrame(() => {
          initialTarget.scrollIntoView({ block: "start" });
        });
      }
    }

    if (prefersReducedMotion.matches) {
      return () => {
        document.removeEventListener("click", handleAnchorClick);
      };
    }

    const field = new ClothField(stage.clientWidth, stage.clientHeight);
    const pointer: ClothPointer = {
      x: stage.clientWidth / 2,
      y: stage.clientHeight / 2,
      inside: false,
      pressed: false,
    };

    let width = stage.clientWidth || window.innerWidth;
    let height = stage.clientHeight || window.innerHeight;
    let filterActive = false;
    let running = false;
    let rafId = 0;
    let lastTime = 0;
    let lastMapTime = 0;
    let quietFrames = 0;

    // 低分辨率位移贴图；由浏览器线性放大，性能比整屏画布小得多。
    const mapCanvas = document.createElement("canvas");
    const mapContext = mapCanvas.getContext("2d");
    let mapImage: ImageData | null = null;

    const configureMap = () => {
      if (!mapContext) return;
      width = Math.max(1, scroller.offsetWidth);
      height = Math.max(1, scroller.offsetHeight);

      const mapWidth = Math.min(
        144,
        Math.max(48, Math.round((MAP_HEIGHT * width) / height)),
      );
      mapCanvas.width = mapWidth;
      mapCanvas.height = MAP_HEIGHT;
      mapImage = mapContext.createImageData(mapWidth, MAP_HEIGHT);

      filter.setAttribute("x", "0");
      filter.setAttribute("y", "0");
      filter.setAttribute("width", String(width));
      filter.setAttribute("height", String(height));
      mapElement.setAttribute("x", "0");
      mapElement.setAttribute("y", "0");
      mapElement.setAttribute("width", String(width));
      mapElement.setAttribute("height", String(height));
    };

    const paintMapToElement = () => {
      if (!mapContext || !mapImage) return;
      paintClothMap(field, mapImage);
      mapContext.putImageData(mapImage, 0, 0);
      mapElement.setAttribute("href", mapCanvas.toDataURL("image/png"));
    };

    const setFilterActive = (active: boolean) => {
      if (filterActive === active) return;
      filterActive = active;
      scroller.style.filter = active ? `url(#${FILTER_ID})` : "";
      if (!active) {
        scroller.style.transform = "";
      }
    };

    const updateTilt = (pressure: ClothPressure) => {
      if (pressure.amount < 0.015) {
        scroller.style.transform = "";
        return;
      }
      const normalX = pointer.x / width - 0.5;
      const normalY = pointer.y / height - 0.5;
      const angleY = -normalX * MAX_TILT * pressure.amount;
      const angleX = normalY * MAX_TILT * pressure.amount;
      scroller.style.transform = makeMatrix3d(angleX, angleY);
    };

    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 1 / 30);
      lastTime = now;

      field.step(dt, pointer);

      // 位移贴图生成 + DOM 滤镜更新是主要开销，限制到约 60Hz。
      if (now - lastMapTime >= 14) {
        lastMapTime = now;
        paintMapToElement();
        updateTilt(field.pressure());
      }

      const speed = field.maxSpeed();
      let keepGoing = true;

      if (pointer.inside) {
        quietFrames = speed < 0.05 ? quietFrames + 1 : 0;
        // 鼠标停在原地时保留当前凹陷和滤镜，但不再空转渲染。
        if (quietFrames > 16) keepGoing = false;
      } else if (field.maxOffset() < 0.7) {
        // 位移已经回到亚像素范围；此时移除滤镜，避免残留的微小速度拖慢复原。
        deactivate();
        keepGoing = false;
      }

      if (keepGoing) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        running = false;
        rafId = 0;
      }
    };

    const ensureLoop = () => {
      if (running) return;
      running = true;
      lastTime = performance.now();
      lastMapTime = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const resize = () => {
      const nextWidth = Math.max(1, scroller.offsetWidth);
      const nextHeight = Math.max(1, scroller.offsetHeight);
      if (nextWidth === width && nextHeight === height) return;

      width = nextWidth;
      height = nextHeight;
      field.resize(width, height);
      pointer.x = Math.min(pointer.x, width);
      pointer.y = Math.min(pointer.y, height);
      quietFrames = 0;
      configureMap();
      if (filterActive) {
        paintMapToElement();
        if (pointer.inside) ensureLoop();
      }
    };

    const deactivate = () => {
      setFilterActive(false);
      field.reset();
      pointer.pressed = false;
      quietFrames = 0;
      lastMapTime = 0;
    };

    const activate = () => {
      if (filterActive) return;
      field.reset();
      configureMap();
      paintMapToElement();
      setFilterActive(true);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;

      const rect = stage.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.inside = true;

      if (!filterActive) activate();
      quietFrames = 0;
      ensureLoop();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      pointer.pressed = true;
      pointer.inside = true;
      if (!filterActive) activate();
      quietFrames = 0;
      ensureLoop();
    };

    const onPointerUp = (event: PointerEvent) => {
      if (event.button !== 0) return;
      pointer.pressed = false;
      quietFrames = 0;
      ensureLoop();
    };

    const onPointerCancel = () => {
      pointer.pressed = false;
      quietFrames = 0;
      ensureLoop();
    };

    const releasePointer = () => {
      if (!pointer.inside && !pointer.pressed) return;
      pointer.inside = false;
      pointer.pressed = false;
      quietFrames = 0;
      ensureLoop();
    };

    const onPointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) releasePointer();
    };

    // 初始化尺寸与位移贴图；真正启用滤镜要等到鼠标第一次进入。
    configureMap();
    field.resize(width, height);
    paintMapToElement();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerCancel, { passive: true });
    window.addEventListener("blur", releasePointer);
    window.addEventListener("resize", resize);
    window.addEventListener("pointerout", onPointerOut);
    document.documentElement.addEventListener("pointerleave", releasePointer);

    return () => {
      document.removeEventListener("click", handleAnchorClick);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("blur", releasePointer);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerout", onPointerOut);
      document.documentElement.removeEventListener("pointerleave", releasePointer);
      running = false;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      scroller.style.filter = "";
      scroller.style.transform = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={stageRef} className="cloth-stage">
      <svg
        className="pointer-events-none absolute h-0 w-0"
        width="0"
        height="0"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <filter
            ref={filterRef}
            id={FILTER_ID}
            x="0"
            y="0"
            width="0"
            height="0"
            colorInterpolationFilters="sRGB"
            filterUnits="userSpaceOnUse"
          >
            <feImage
              ref={mapRef}
              x="0"
              y="0"
              width="0"
              height="0"
              preserveAspectRatio="none"
              result="clothDisplacement"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="clothDisplacement"
              scale={CLOTH_FILTER_SCALE}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div ref={scrollerRef} id="cloth-scroller" className="cloth-scroller">
        {children}
      </div>

      <InkOverlay />
    </div>
  );
}
