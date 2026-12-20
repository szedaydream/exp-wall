/**
 * 布料物理网格：
 * - 节点以静止位置为中心，各自维护 x / y 偏移与速度；
 * - 鼠标按压给附近节点施加朝向按压点的力；
 * - 弹簧、阻尼和四邻域耦合共同产生局部凹陷与向外传播的波纹。
 *
 * 这里只计算网格物理，不负责 DOM 渲染；渲染由 ClothExperience
 * 把每个节点的偏移编码成 SVG feDisplacementMap 的位移贴图。
 */

export const MAX_CLOTH_OFFSET = 20;
export const CLOTH_FILTER_SCALE = MAX_CLOTH_OFFSET * 2;

const REST_SPRING = 26;
const DAMPING = 3.3;
const NEIGHBOUR_COUPLING = 90;
const POINTER_SPRING = 210;
const HOVER_STRENGTH = 0.55;
const PRESSED_STRENGTH = 0.85;

export type ClothPointer = {
  x: number;
  y: number;
  inside: boolean;
  pressed: boolean;
};

export type ClothPressure = {
  /** 当前形变重心的 x（viewport 坐标） */
  x: number;
  /** 当前形变重心的 y（viewport 坐标） */
  y: number;
  /** 最大位移 / MAX_CLOTH_OFFSET，用于控制整体倾斜力度 */
  amount: number;
  /** 所有节点位移绝对值之和 */
  total: number;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export class ClothField {
  width = 0;
  height = 0;
  cols = 0;
  rows = 0;
  radius = 0;

  restX = new Float32Array(0);
  restY = new Float32Array(0);
  offX = new Float32Array(0);
  offY = new Float32Array(0);
  velX = new Float32Array(0);
  velY = new Float32Array(0);

  constructor(width: number, height: number) {
    this.resize(width, height);
  }

  resize(width: number, height: number): void {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);

    // 约 56px 一格，限制节点数量，保证浏览器端流畅。
    const cols = clamp(Math.round(this.width / 56), 10, 30) + 1;
    const rows = clamp(Math.round(this.height / 56), 7, 20) + 1;
    this.cols = cols;
    this.rows = rows;

    const count = cols * rows;
    this.restX = new Float32Array(count);
    this.restY = new Float32Array(count);
    this.offX = new Float32Array(count);
    this.offY = new Float32Array(count);
    this.velX = new Float32Array(count);
    this.velY = new Float32Array(count);

    for (let j = 0; j < rows; j += 1) {
      for (let i = 0; i < cols; i += 1) {
        const index = j * cols + i;
        this.restX[index] = (i / (cols - 1)) * this.width;
        this.restY[index] = (j / (rows - 1)) * this.height;
      }
    }

    this.radius = clamp(Math.min(this.width, this.height) * 0.19, 140, 210);
    this.reset();
  }

  reset(): void {
    this.offX.fill(0);
    this.offY.fill(0);
    this.velX.fill(0);
    this.velY.fill(0);
  }

  /**
   * 推进一个时间步（秒）。
   * 传入的 pointer 是当前按压位置；inside=false 时没有按压力，网格会自行回弹。
   */
  step(dt: number, pointer: ClothPointer): void {
    const { cols, rows, offX, offY, velX, velY, restX, restY } = this;
    const radius = this.radius;
    const radiusSq = radius * radius;
    const pointerActive = pointer.inside;
    const targetAmp =
      MAX_CLOTH_OFFSET *
      (pointerActive ? (pointer.pressed ? PRESSED_STRENGTH : HOVER_STRENGTH) : 0);

    for (let j = 0; j < rows; j += 1) {
      const row = j * cols;

      for (let i = 0; i < cols; i += 1) {
        const index = row + i;
        const ox = offX[index];
        const oy = offY[index];

        let ax = -REST_SPRING * ox - DAMPING * velX[index];
        let ay = -REST_SPRING * oy - DAMPING * velY[index];

        // 四邻域耦合：每一格的偏移会向相邻节点传递，形成波纹。
        let neighbourX = 0;
        let neighbourY = 0;
        let neighbourCount = 0;

        if (i > 0) {
          neighbourX += offX[index - 1];
          neighbourY += offY[index - 1];
          neighbourCount += 1;
        }
        if (i < cols - 1) {
          neighbourX += offX[index + 1];
          neighbourY += offY[index + 1];
          neighbourCount += 1;
        }
        if (j > 0) {
          neighbourX += offX[index - cols];
          neighbourY += offY[index - cols];
          neighbourCount += 1;
        }
        if (j < rows - 1) {
          neighbourX += offX[index + cols];
          neighbourY += offY[index + cols];
          neighbourCount += 1;
        }

        if (neighbourCount > 0) {
          ax += NEIGHBOUR_COUPLING * (neighbourX / neighbourCount - ox);
          ay += NEIGHBOUR_COUPLING * (neighbourY / neighbourCount - oy);
        }

        if (pointerActive) {
          const dx = restX[index] - pointer.x;
          const dy = restY[index] - pointer.y;
          const distanceSq = dx * dx + dy * dy;

          if (distanceSq < radiusSq) {
            const distance = Math.sqrt(distanceSq);
            // 靠近按压点的位置避免方向奇异；整体仍向鼠标中心收拢，
            // 形成“被手指按下去、周围布料被拉过来”的凹陷。
            const ramp = Math.min(1, distance / (radius * 0.16));
            const edge = Math.max(0, 1 - distance / radius);
            const falloff = ramp * edge * edge;

            if (distance > 0.0001) {
              const magnitude = targetAmp * falloff;
              const targetX = (-dx / distance) * magnitude;
              const targetY = (-dy / distance) * magnitude;
              ax += POINTER_SPRING * (targetX - ox);
              ay += POINTER_SPRING * (targetY - oy);
            }
          }
        }

        let vx = velX[index] + ax * dt;
        let vy = velY[index] + ay * dt;

        // 极端情况下限制速度，避免切后台回来时数值发散。
        const speed = Math.hypot(vx, vy);
        const maxSpeed = 1400;
        if (speed > maxSpeed) {
          vx = (vx / speed) * maxSpeed;
          vy = (vy / speed) * maxSpeed;
        }

        let nextX = ox + vx * dt;
        let nextY = oy + vy * dt;
        const limit = MAX_CLOTH_OFFSET * 1.2;
        if (nextX > limit) {
          nextX = limit;
          vx = 0;
        } else if (nextX < -limit) {
          nextX = -limit;
          vx = 0;
        }
        if (nextY > limit) {
          nextY = limit;
          vy = 0;
        } else if (nextY < -limit) {
          nextY = -limit;
          vy = 0;
        }

        offX[index] = nextX;
        offY[index] = nextY;
        velX[index] = vx;
        velY[index] = vy;
      }
    }
  }

  maxSpeed(): number {
    let max = 0;
    for (let i = 0; i < this.velX.length; i += 1) {
      const speed = Math.hypot(this.velX[i], this.velY[i]);
      if (speed > max) max = speed;
    }
    return max;
  }

  maxOffset(): number {
    let max = 0;
    for (let i = 0; i < this.offX.length; i += 1) {
      const offset = Math.hypot(this.offX[i], this.offY[i]);
      if (offset > max) max = offset;
    }
    return max;
  }

  pressure(): ClothPressure {
    let total = 0;
    let weightedX = 0;
    let weightedY = 0;
    let maxOffset = 0;

    for (let i = 0; i < this.offX.length; i += 1) {
      const magnitude = Math.hypot(this.offX[i], this.offY[i]);
      if (magnitude > 0.01) {
        total += magnitude;
        weightedX += magnitude * this.restX[i];
        weightedY += magnitude * this.restY[i];
        if (magnitude > maxOffset) maxOffset = magnitude;
      }
    }

    if (total <= 0.0001) {
      return {
        x: this.width / 2,
        y: this.height / 2,
        amount: 0,
        total: 0,
      };
    }

    return {
      x: weightedX / total,
      y: weightedY / total,
      amount: Math.min(1, maxOffset / MAX_CLOTH_OFFSET),
      total,
    };
  }
}

/**
 * 把布料网格的节点偏移双线性采样成一张位移贴图。
 * R/G 通道分别表示 x/y 方向的位移，B 通道保持中性，A 始终不透明。
 */
export function paintClothMap(field: ClothField, imageData: ImageData): void {
  const { data, width, height } = imageData;
  const { cols, rows, offX, offY } = field;
  const colMax = cols - 1;
  const rowMax = rows - 1;
  const encode = 255 / CLOTH_FILTER_SCALE;

  for (let py = 0; py < height; py += 1) {
    const v = ((py + 0.5) / height) * rowMax;
    const j0 = Math.min(rowMax - 1, Math.floor(v));
    const fy = v - j0;
    const row0 = j0 * cols;
    const row1 = (j0 + 1) * cols;

    for (let px = 0; px < width; px += 1) {
      const u = ((px + 0.5) / width) * colMax;
      const i0 = Math.min(colMax - 1, Math.floor(u));
      const fx = u - i0;
      const i1 = i0 + 1;

      const topX =
        offX[row0 + i0] + (offX[row0 + i1] - offX[row0 + i0]) * fx;
      const bottomX =
        offX[row1 + i0] + (offX[row1 + i1] - offX[row1 + i0]) * fx;
      const dx = topX + (bottomX - topX) * fy;

      const topY =
        offY[row0 + i0] + (offY[row0 + i1] - offY[row0 + i0]) * fx;
      const bottomY =
        offY[row1 + i0] + (offY[row1 + i1] - offY[row1 + i0]) * fx;
      const dy = topY + (bottomY - topY) * fy;

      const byteIndex = (py * width + px) * 4;
      data[byteIndex] = clamp(127.5 + dx * encode, 0, 255);
      data[byteIndex + 1] = clamp(127.5 + dy * encode, 0, 255);
      data[byteIndex + 2] = 128;
      data[byteIndex + 3] = 255;
    }
  }
}
