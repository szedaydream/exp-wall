import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { useContactDialog } from "./ContactDialog";

type ContactButtonProps = {
  className?: string;
  children?: ReactNode;
};

const BUTTON_BACKGROUND =
  "linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)";

const BUTTON_SHADOW =
  "inset 0 1px 0 rgba(255, 255, 255, 0.32), inset 0 -12px 24px rgba(0, 0, 0, 0.32), inset 0 0 22px rgba(255, 255, 255, 0.1)";

/**
 * 药丸形联系按钮：
 * - 点击后打开全站共用的“联系我”弹窗；
 * - 多色渐变背景、内阴影与白色外描边保持原样。
 */
export function ContactButton({
  className = "",
  children = "联系我",
}: ContactButtonProps) {
  const { openContact } = useContactDialog();

  return (
    <button
      type="button"
      data-no-ink
      onClick={openContact}
      className={`group relative inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-3.5 text-xs font-medium uppercase leading-none tracking-[0.14em] text-white transition-transform duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0C0C0C] sm:px-9 sm:py-4 sm:text-sm ${className}`}
      style={{
        backgroundImage: BUTTON_BACKGROUND,
        boxShadow: BUTTON_SHADOW,
      }}
    >
      {/* 白色外描边：2px 边框 + 3px 间距 = 向外偏移 5px */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[5px] rounded-full border-2 border-white"
      />
      <span className="relative z-10">{children}</span>
      <ArrowUpRight
        aria-hidden="true"
        strokeWidth={2}
        className="relative z-10 h-[1.05em] w-[1.05em] transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </button>
  );
}
