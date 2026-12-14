import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
export const base = import.meta.env.BASE_URL;
export const art = (key: string) => base + "art/" + key + ".webp";
export const routes = ["", "characters", "story", "soundtrack", "world"];
export const labels = [
  ["Bosh sahifa", "Home"],
  ["Qahramonlar", "Characters"],
  ["Hikoya", "Story"],
  ["Musiqa", "Music"],
  ["Dunyo", "World"],
];
export const ease = [0.22, 1, 0.36, 1] as const;
export const Site = createContext({
  l: 0,
  go: (_i: number) => {
    void _i;
  },
});
export function Link({
  i,
  children,
  className = "",
  current = false,
}: {
  i: number;
  children: ReactNode;
  className?: string;
  current?: boolean;
}) {
  const { go } = useContext(Site);
  return (
    <a
      className={className}
      href={base + routes[i]}
      aria-current={current ? "page" : undefined}
      onClick={(e) => {
        if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
          e.preventDefault();
          go(i);
        }
      }}
    >
      {children}
    </a>
  );
}
export function Reveal({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  return (
    <motion.span
      className="block overflow-hidden"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
    >
      <motion.span
        className="block"
        variants={{ hidden: { y: "105%" }, visible: { y: 0 } }}
        transition={{ duration: 0.88, delay, ease }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}
export function Title({ children }: { children: ReactNode }) {
  return (
    <h1 className="heading">
      <Reveal>{children}</Reveal>
    </h1>
  );
}
export function Modal({
  children,
  close,
  name,
  kind = "",
}: {
  children: ReactNode;
  close: () => void;
  name: string;
  kind?: string;
}) {
  const { l } = useContext(Site);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const old = document.activeElement as HTMLElement;
    const box = ref.current!;
    box.querySelector("button")?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        const items = box.querySelectorAll<HTMLElement>("button,a[href]");
        const first = items[0],
          last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      old?.focus({ preventScroll: true });
    };
  }, [close]);
  return (
    <motion.div
      className={"modal " + kind}
      role="dialog"
      aria-modal
      aria-label={name}
      ref={ref}
      data-lenis-prevent
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <button
        className="round close"
        aria-label={l ? "Close" : "Yopish"}
        onClick={close}
      >
        <X />
      </button>
      {children}
    </motion.div>
  );
}
