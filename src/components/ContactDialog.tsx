import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Mail,
  MapPin,
  X,
} from "lucide-react";
import {
  CONTACT_EMAIL,
  CONTACT_HREF,
  GITHUB_URL,
  SITE,
} from "../data/site";

const CONTACT_BUTTON_BACKGROUND =
  "linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)";

const CONTACT_BUTTON_SHADOW =
  "inset 0 1px 0 rgba(255, 255, 255, 0.32), inset 0 -12px 24px rgba(0, 0, 0, 0.32), inset 0 0 22px rgba(255, 255, 255, 0.1)";

type ContactDialogContextValue = {
  openContact: () => void;
};

type CopyState = "idle" | "copied" | "failed";

const ContactDialogContext =
  createContext<ContactDialogContextValue | null>(null);

/** 让任意“联系我”按钮打开同一个联系弹窗。 */
export function useContactDialog() {
  const context = useContext(ContactDialogContext);
  if (!context) {
    throw new Error(
      "useContactDialog 必须在 ContactDialogProvider 内使用",
    );
  }
  return context;
}

function ContactDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) dialog.showModal();
      if (cardRef.current) cardRef.current.scrollTop = 0;
      closeButtonRef.current?.focus();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (open) return;
    setCopyState("idle");
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  }, [open]);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    },
    [],
  );

  const copyEmail = async () => {
    let copied = false;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        // 某些上下文（非 HTTPS / 未授权剪贴板）会拒绝 Clipboard API；
        // 把临时 textarea 放在 dialog 内，避免被模态状态设为 inert。
        const textarea = document.createElement("textarea");
        textarea.value = CONTACT_EMAIL;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.top = "0";
        textarea.style.left = "0";
        textarea.style.opacity = "0";
        textarea.style.pointerEvents = "none";
        const host = dialogRef.current ?? document.body;
        host.appendChild(textarea);
        textarea.focus();
        textarea.select();
        copied = document.execCommand("copy");
        textarea.remove();
      } catch {
        copied = false;
      }
    }

    setCopyState(copied ? "copied" : "failed");
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      setCopyState("idle");
    }, 2000);
  };

  const copyLabel =
    copyState === "copied"
      ? "已复制"
      : copyState === "failed"
        ? "复制失败"
        : "复制";

  return createPortal(
    <dialog
      ref={dialogRef}
      className="contact-dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      aria-modal="true"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={cardRef}
        className="contact-card relative max-h-[calc(100dvh-6rem)] w-full max-w-[520px] overflow-y-auto overscroll-contain rounded-[28px] border border-white/10 bg-[#0D0D10] text-[#D7E2EA] shadow-[0_32px_100px_rgba(0,0,0,0.65),0_0_90px_rgba(182,0,168,0.14)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#D24BFF]/70 to-transparent" />
          <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(182,0,168,0.22),transparent_68%)] blur-2xl" />
          <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(0,180,255,0.1),transparent_70%)] blur-2xl" />
        </div>

        <div className="relative px-6 pb-7 pt-3 sm:px-8 sm:pb-8 sm:pt-8">
          <div
            aria-hidden="true"
            className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/15 sm:hidden"
          />

          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.3em] text-[#D7E2EA]/45">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D24BFF] shadow-[0_0_10px_rgba(210,75,255,0.8)]" />
                Contact
              </p>
              <h2
                id={titleId}
                className="mt-3 text-[24px] font-medium leading-[1.12] tracking-[-0.01em] text-[#F2F6FA] sm:text-[30px]"
              >
                有想法？直接聊。
              </h2>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="关闭联系弹窗"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-[#D7E2EA]/70 transition-colors duration-200 hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D10]"
            >
              <X aria-hidden="true" className="h-[18px] w-[18px]" />
            </button>
          </div>

          <p
            id={descriptionId}
            className="mt-3 max-w-[40ch] text-sm leading-6 text-[#D7E2EA]/55 sm:text-[15px]"
          >
            项目合作、实习机会，或者只是想聊聊技术，都欢迎。
          </p>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.035] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.24em] text-[#D7E2EA]/40">
                <Mail aria-hidden="true" className="h-[14px] w-[14px]" />
                Email
              </span>
              <button
                type="button"
                onClick={copyEmail}
                className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[11px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D10] ${
                  copyState === "copied"
                    ? "border-[#D24BFF]/50 bg-[#B600A8]/15 text-[#F2F6FA]"
                    : copyState === "failed"
                      ? "border-[#BE4C00]/50 bg-[#BE4C00]/10 text-[#F2F6FA]"
                      : "border-white/10 bg-white/[0.04] text-[#D7E2EA]/70 hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
                }`}
              >
                {copyState === "copied" ? (
                  <Check aria-hidden="true" className="h-3.5 w-3.5" />
                ) : (
                  <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                )}
                {copyLabel}
              </button>
            </div>

            <a
              href={CONTACT_HREF}
              className="mt-3 block break-all text-[18px] font-medium leading-snug tracking-[0.02em] text-[#F2F6FA] underline-offset-4 transition-colors hover:text-white hover:underline sm:text-[21px]"
            >
              {CONTACT_EMAIL}
            </a>
            <span
              role="status"
              aria-live="polite"
              className="sr-only"
            >
              {copyState === "copied"
                ? "邮箱已复制到剪贴板"
                : copyState === "failed"
                  ? "复制失败，请手动选择邮箱地址"
                  : ""}
            </span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-[1.1fr_0.9fr]">
            <a
              href={CONTACT_HREF}
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium text-white transition-transform duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D10]"
              style={{
                backgroundImage: CONTACT_BUTTON_BACKGROUND,
                boxShadow: CONTACT_BUTTON_SHADOW,
              }}
            >
              <Mail aria-hidden="true" className="h-4 w-4" />
              发邮件
              <ArrowUpRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 text-sm font-medium text-[#D7E2EA]/85 transition-colors duration-200 hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D10]"
            >
              <Github aria-hidden="true" className="h-4 w-4" />
              GitHub
              <ArrowUpRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4 text-[11px] text-[#D7E2EA]/35">
            <span className="inline-flex items-center gap-1.5">
              <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
              {SITE.location} · 中国
            </span>
            <span className="hidden sm:inline">ESC 关闭</span>
          </div>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}

export function ContactDialogProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const openContact = useCallback(() => setOpen(true), []);
  const closeContact = useCallback(() => setOpen(false), []);

  return (
    <ContactDialogContext.Provider value={{ openContact }}>
      {children}
      <ContactDialog open={open} onClose={closeContact} />
    </ContactDialogContext.Provider>
  );
}
