import { useEffect, useRef } from "react";
import * as THREE from "three";

type StarfieldBackgroundProps = {
  className?: string;
};

const STAR_COUNT = 6000;
const CLOUD_SIZE = 1200;
const CAMERA_Z = 220;
const CAMERA_FOV = 75;
const ROTATION_SPEED_Y = 0.0012;
const ROTATION_SPEED_X = 0.0004;
const PARTICLE_COLOR = 0x4d8dff;
const PARTICLE_SIZE = 1.4;
const PARTICLE_OPACITY = 0.85;
const BACKGROUND_COLOR = 0x0c0c0c;

/**
 * Three.js r128 星云星空背景。
 *
 * - 在 1200 × 1200 × 1200 的立方体空间内随机分布 6000 个蓝色点粒子
 * - THREE.Points + PointsMaterial（半透明、size ≈ 1.4）
 * - 相机位于 z = 220
 * - 每帧整团粒子云绕 Y 轴 += 0.0012、绕 X 轴 += 0.0004
 * - 窗口 resize 时同步相机宽高比与渲染尺寸
 *
 * 用法：给组件传入定位 class，例如 `absolute inset-0` 或 `fixed inset-0`。
 */
export function StarfieldBackground({
  className = "pointer-events-none absolute inset-0 overflow-hidden",
}: StarfieldBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let frameId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let geometry: THREE.BufferGeometry | null = null;
    let material: THREE.PointsMaterial | null = null;

    try {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        CAMERA_FOV,
        width / Math.max(height, 1),
        0.1,
        2000,
      );
      camera.position.set(0, 0, CAMERA_Z);
      camera.lookAt(0, 0, 0);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
      });
      const initialPixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(initialPixelRatio);
      renderer.setSize(width, height, false);
      renderer.setClearColor(BACKGROUND_COLOR, 1);

      const canvas = renderer.domElement;
      canvas.style.display = "block";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.setAttribute("aria-hidden", "true");
      container.appendChild(canvas);

      // 1200 × 1200 × 1200 立方体空间，以原点为中心随机分布
      const positions = new Float32Array(STAR_COUNT * 3);
      for (let i = 0; i < positions.length; i += 1) {
        positions[i] = (Math.random() - 0.5) * CLOUD_SIZE;
      }

      geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3),
      );

      material = new THREE.PointsMaterial({
        color: PARTICLE_COLOR,
        // 视觉上固定为约 1.4 CSS 像素；乘以 DPR 让高分屏保持同样大小
        size: PARTICLE_SIZE * initialPixelRatio,
        // 固定屏幕像素大小：让相机附近的粒子不会膨胀成巨大的方块，
        // 整片星空保持均匀、细腻的蓝点。
        sizeAttenuation: false,
        transparent: true,
        opacity: PARTICLE_OPACITY,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const points = new THREE.Points(geometry, material);
      scene.add(points);

      const renderFrame = () => {
        if (!renderer) return;
        points.rotation.y += ROTATION_SPEED_Y;
        points.rotation.x += ROTATION_SPEED_X;
        renderer.render(scene, camera);
        frameId = window.requestAnimationFrame(renderFrame);
      };

      // 先同步渲染一帧，避免首屏出现一帧空白
      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(renderFrame);

      const handleResize = () => {
        if (!renderer) return;
        const nextWidth = container.clientWidth || window.innerWidth;
        const nextHeight = container.clientHeight || window.innerHeight;
        if (nextWidth === 0 || nextHeight === 0) return;

        camera.aspect = nextWidth / nextHeight;
        camera.updateProjectionMatrix();
        const nextPixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(nextPixelRatio);
        renderer.setSize(nextWidth, nextHeight, false);
        if (material) material.size = PARTICLE_SIZE * nextPixelRatio;
      };

      window.addEventListener("resize", handleResize);

      return () => {
        window.removeEventListener("resize", handleResize);
        window.cancelAnimationFrame(frameId);
        scene.remove(points);
        geometry?.dispose();
        material?.dispose();
        renderer?.dispose();
        if (renderer && renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch (error) {
      window.cancelAnimationFrame(frameId);
      geometry?.dispose();
      material?.dispose();
      renderer?.dispose();
      if (renderer && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      console.warn(
        "StarfieldBackground: WebGL is unavailable, keeping the CSS background.",
        error,
      );
      return;
    }
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`starfield-background ${className}`}
    />
  );
}
