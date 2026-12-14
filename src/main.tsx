import {
  useState,
  useRef,
  useEffect,
  useCallback,
  lazy,
  Suspense,
} from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "@fontsource-variable/inter/index.css";
import "@fontsource/cinzel/latin-600.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "./style.css";
import { base, labels, routes, Link, Modal, Reveal, Site } from "./ui";
import { Home, Characters, Story, World } from "./Pages";
import { Soundtrack, wind } from "./Music";
const Sky = lazy(() => import("./Sky"));
const pages = [Home, Characters, Story, Soundtrack, World];
gsap.registerPlugin(ScrollTrigger);
const routeIndex = () =>
  Math.max(
    0,
    routes.indexOf(location.pathname.slice(base.length).split("/")[0]),
  );
history.scrollRestoration = "manual";

function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (
      !matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)")
        .matches
    )
      return;
    const ring = ref.current!;
    let last = 0;
    function move(e: PointerEvent) {
      const { clientX: x, clientY: y } = e;
      const el = (e.target as Element).closest<HTMLElement>(
        "a,button,input,[data-cursor]",
      );
      ring.style.transform = "translate3d(" + x + "px," + y + "px,0)";
      ring.className = "cursor active " + (el ? "over" : "");
      ring.textContent = el?.dataset.cursor || "";
      if (e.timeStamp - last > 45) {
        last = e.timeStamp;
        const dot = document.createElement("i");
        dot.className = "dust";
        dot.style.left = x + "px";
        dot.style.top = y + "px";
        document.body.append(dot);
        dot.animate(
          [
            { opacity: 0.9 },
            {
              transform:
                "translate(" + (Math.random() * 24 - 12) + "px,25px) scale(.1)",
              opacity: 0,
            },
          ],
          { duration: 630 },
        ).onfinish = () => dot.remove();
      }
    }
    function hide() {
      ring.className = "cursor";
    }
    window.addEventListener("pointermove", move);
    document.addEventListener("mouseleave", hide);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("mouseleave", hide);
    };
  }, []);
  return <div aria-hidden ref={ref} className="cursor" />;
}
function App() {
  const [page, setPage] = useState(routeIndex),
    [menu, setMenu] = useState(false),
    [audio, setAudio] = useState(false);
  const [l, setL] = useState(() => Number(localStorage.language === "en"));
  const [sweeping, setSweeping] = useState(false);
  const close = useCallback(() => setMenu(false), []);
  const scroll = useRef<Lenis | null>(null);
  const stopWind = useRef<(() => void) | null>(null);
  const go = useCallback((i: number, push = true) => {
    setMenu(false);
    if (push && i === routeIndex()) {
      scroll.current?.scrollTo(0);
      if (!scroll.current) window.scrollTo(0, 0);
      return;
    }
    if (push) history.pushState({}, "", base + routes[i]);
    setSweeping(true);
    setPage(i);
  }, []);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = (scroll.current = reduced
      ? null
      : new Lenis({ lerp: 0.095, smoothWheel: true }));
    lenis?.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    const back = () => go(routeIndex(), false);
    window.addEventListener("popstate", back);
    return () => {
      lenis?.destroy();
      gsap.ticker.remove(tick);
      window.removeEventListener("popstate", back);
      stopWind.current?.();
    };
  }, [go]);
  useEffect(() => {
    document.documentElement.lang = localStorage.language = l ? "en" : "uz";
    document.title =
      "Frozen — " + (page ? labels[page][l] : l ? "Arendelle" : "Muz Yurak");
  }, [l, page]);
  useEffect(() => {
    if (page === 3 && audio) {
      stopWind.current?.();
      setAudio(false);
    }
  }, [page, audio]);
  const Page = pages[page];
  return (
    <Site.Provider value={{ l, go }}>
      <MotionConfig reducedMotion="user">
        <header>
          <Link i={0} className="brand">
            <img src={base + "flake.svg"} alt="" />
            Frozen
          </Link>
          <nav>
            {labels.map((name, i) => (
              <Link i={i} key={i} current={page === i}>
                {name[l]}
                {page === i && <motion.i layoutId="current" />}
              </Link>
            ))}
          </nav>
          <div className="tools flex items-center">
            <div className="lang">
              <button aria-pressed={!l} onClick={() => setL(0)}>
                O‘Z
              </button>
              <span>/</span>
              <button aria-pressed={!!l} onClick={() => setL(1)}>
                EN
              </button>
            </div>
            <button
              className="round burger"
              aria-label={l ? "Menu" : "Menyu"}
              aria-expanded={menu}
              onClick={() => setMenu(true)}
            >
              <span />
              <span />
            </button>
          </div>
        </header>
        <Suspense fallback={null}>
          <Sky />
        </Suspense>
        <AnimatePresence
          mode="wait"
          onExitComplete={() => {
            scroll.current?.scrollTo(0, { immediate: true, force: true });
            window.scrollTo(0, 0);
            requestAnimationFrame(() => {
              scroll.current?.resize();
              ScrollTrigger.refresh();
              document.querySelector("main")?.focus({ preventScroll: true });
            });
          }}
        >
          <motion.main
            key={page}
            tabIndex={-1}
            exit={{ opacity: 0.99 }}
            transition={{ duration: 0.31 }}
          >
            <Page />
          </motion.main>
        </AnimatePresence>
        {page !== 3 && (
          <button
            className={"ambient " + (audio ? "playing" : "")}
            aria-pressed={audio}
            data-cursor={l ? "Listen" : "Tinglash"}
            onClick={() => {
              if (audio) stopWind.current?.();
              else stopWind.current = wind();
              setAudio(!audio);
            }}
          >
            <span className="round bars">
              {[7, 14, 21, 11, 17, 8].map((h) => (
                <i
                  key={h}
                  style={{ height: h, animationDelay: -h * 0.13 + "s" }}
                />
              ))}
            </span>
            <span>
              {audio
                ? l
                  ? "Sound on"
                  : "Ovoz yoqilgan"
                : l
                  ? "Sound off"
                  : "Ovoz o‘chiq"}
            </span>
          </button>
        )}
        <AnimatePresence>
          {menu && (
            <Modal close={close} name={l ? "Menu" : "Menyu"} kind="menu">
              <div>
                {labels.map((name, i) => (
                  <Reveal key={i} delay={0.04 * i}>
                    <Link i={i} current={page === i}>
                      <small>0{i + 1}</small>
                      {name[l]}
                    </Link>
                  </Reveal>
                ))}
              </div>
            </Modal>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {sweeping && (
            <motion.div
              key={page}
              className="veil"
              initial={{ x: "-105%" }}
              animate={{ x: ["-105%", "0%", "105%"] }}
              transition={{
                duration: 0.68,
                ease: "easeInOut",
                times: [0, 0.48, 1],
              }}
              onAnimationComplete={() => setSweeping(false)}
            >
              {Array.from({ length: 20 }, (_, i) => (
                <img
                  key={i}
                  src={base + "flake.svg"}
                  alt=""
                  style={{ left: ((i * 27) % 99) + "%", top: i * 5 + "%" }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        <Cursor />
      </MotionConfig>
    </Site.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
