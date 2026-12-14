import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Plus,
  X,
  Maximize2,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  art,
  base,
  labels,
  Link,
  Modal,
  Reveal,
  Site,
  Title,
  ease,
} from "./ui";
import { cast, places, story } from "./data";

const slides = ["hero", "view0", "view1"];
const chapters = [
  ["Arendelle", "Arendelle"],
  ["Abadiy qish", "Eternal Winter"],
  ["Muz saroyi", "The Ice Palace"],
];
const intro = [
  [
    "Fyord bilan tog‘lar orasida kichik bir qirollik bor. Uning qal’asida Elsa va Anna ismli opa-singillar yashaydi.",
    "Between the fjord and the mountains lies a small kingdom. Two sisters, Elsa and Anna, live in its castle.",
  ],
  [
    "Yoz o‘rtasida qor yog‘adi. Elsa tog‘larga g‘oyib bo‘ladi, Anna esa uni qaytarish uchun izidan boradi.",
    "Snow falls in midsummer. Elsa disappears into the mountains and Anna follows, determined to bring her home.",
  ],
  [
    "Shimoliy tog‘ cho‘qqisida muzdan bir saroy qad ko‘taradi. Uning eshiklari ortida Elsa nihoyat o‘zini erkin his qiladi.",
    "A palace of ice rises on the North Mountain. Behind its doors, Elsa finally feels free.",
  ],
];
function Arrows({ change }: { change: (direction: number) => void }) {
  const { l } = useContext(Site);
  return (
    <>
      <button
        className="round"
        aria-label={l ? "Previous" : "Oldingi"}
        onClick={() => change(-1)}
      >
        <ArrowLeft />
      </button>
      <button
        className="round"
        aria-label={l ? "Next" : "Keyingi"}
        onClick={() => change(1)}
      >
        <ArrowRight />
      </button>
    </>
  );
}
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function moveButton(e: PointerEvent<HTMLButtonElement>) {
  if (reduce() || e.pointerType !== "mouse") return;
  const r = e.currentTarget.getBoundingClientRect();
  gsap.to(e.currentTarget, {
    x: (e.clientX - r.left - r.width / 2) * 0.13,
    y: (e.clientY - r.top - r.height / 2) * 0.26,
    duration: 0.4,
    overwrite: true,
  });
}
export function Home() {
  const { l } = useContext(Site);
  const [slide, setSlide] = useState(0);
  const start = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (reduce()) return;
    const ctx = gsap.context(() => {
      const trigger = {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      };
      gsap.to(".mountains", {
        yPercent: 22,
        scrollTrigger: trigger,
        ease: "none",
      });
      gsap.to(".palace", {
        yPercent: 11,
        scrollTrigger: trigger,
        ease: "none",
      });
      gsap.to(".hero-content", {
        yPercent: -35,
        opacity: 0,
        scrollTrigger: { ...trigger, end: "65% top" },
      });
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ".prologue",
          start: "top top",
          pin: true,
          scrub: 0.65,
          end: "+=200%",
          invalidateOnRefresh: true,
        },
      });
      tl.to(".panel:first-child .panorama", { scale: 1.1, duration: 0.6 });
      for (let i = 2; i <= 3; i++) {
        const p = ".panel:nth-child(" + i + ")";
        tl.from(p, {
          clipPath: "inset(0 0 0 100%)",
          duration: 1,
          ease: "power2.inOut",
        })
          .from(p + " article", { opacity: 0, y: 65, duration: 0.55 }, "<0.45")
          .to(p + " .panorama", { scale: 1.12, duration: 1.6 }, "<-.45");
      }
      gsap.fromTo(
        ".preview img",
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: ".explore",
            scrub: true,
            start: "top bottom",
            end: "bottom top",
          },
        },
      );
    }, root);
    return () => ctx.revert();
  }, []);
  const begin = () =>
    start.current?.scrollIntoView({
      behavior: reduce() ? "instant" : "smooth",
    });
  return (
    <div ref={root}>
      <section className="hero">
        {["mountains", "palace"].map((layer) => (
          <div aria-hidden key={layer} className={"scenery " + layer}>
            <AnimatePresence initial={false}>
              <motion.img
                key={slide}
                alt=""
                src={art(slides[slide])}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, ease }}
              />
            </AnimatePresence>
          </div>
        ))}
        <div className="shade" />
        <div className="lockup">
          <div className="hero-content">
            <motion.h1
              initial={{ opacity: 0, scale: 0.94, filter: "blur(8px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 1.25, ease }}
            >
              <img src={art("title")} alt="Frozen" fetchPriority="high" />
            </motion.h1>
            <Reveal delay={0.18}>
              <span className="subtitle">
                <i />
                {l ? "Frozen Heart" : "Muz Yurak"}
                <i />
              </span>
            </Reveal>
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.44, duration: 0.75, ease }}
            >
              <button
                className="magic"
                onClick={begin}
                onPointerMove={moveButton}
                onPointerLeave={(e) =>
                  gsap.to(e.currentTarget, { x: 0, y: 0, overwrite: true })
                }
              >
                <img src={base + "flake.svg"} alt="" />
                {l ? "Begin the Magic" : "Sehrni boshlash"}
                <ArrowRight size={20} />
              </button>
            </motion.div>
          </div>
        </div>
        <button
          className="scrollcue"
          onClick={begin}
          data-cursor={l ? "Scroll" : "Surish"}
        >
          <span>{l ? "Scroll down" : "Pastga suring"}</span>
          <ChevronDown />
          <ChevronDown />
        </button>
        <div className="slider flex items-center">
          <span className="count" aria-live="polite">
            0{slide + 1}
          </span>
          <span className="track">
            <i style={{ transform: "translateX(" + slide * 100 + "%)" }} />
          </span>
          <span className="total">03</span>
          <Arrows change={(d) => setSlide((slide + d + 3) % 3)} />
        </div>
      </section>
      <div ref={start} className="prologue">
        {chapters.map((title, i) => (
          <section className="panel" key={i}>
            <img
              src={art(["view0", "view1", "hero"][i])}
              alt=""
              className="panorama"
              loading="lazy"
            />
            <article>
              <small>0{i + 1} / 03</small>
              <h2>{title[l]}</h2>
              <p>{intro[i][l]}</p>
            </article>
          </section>
        ))}
      </div>
      <section className="explore wrap">
        <h2>
          <Reveal>
            {l ? "Discover Arendelle" : "Arendelleni kashf eting"}
          </Reveal>
        </h2>
        <div className="previews grid grid-cols-2 lg:grid-cols-4 gap-4">
          {["c0", "view0", "view3", "map"].map((pic, i) => (
            <Link key={i} i={i + 1} className="preview glass">
              <img loading="lazy" alt="" src={art(pic)} />
              <span>
                {labels[i + 1][l]}
                <ArrowUpRight />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export function Characters() {
  const { l } = useContext(Site);
  const [selected, select] = useState(-1);
  const close = useCallback(() => select(-1), []);
  const c = cast[selected];
  function tilt(e: PointerEvent<HTMLButtonElement>) {
    if (e.pointerType !== "mouse" || reduce()) return;
    const r = e.currentTarget.getBoundingClientRect();
    gsap.to(e.currentTarget, {
      rotationY: ((e.clientX - r.left) / r.width - 0.5) * 22,
      rotationX: (0.5 - (e.clientY - r.top) / r.height) * 16,
      transformPerspective: 850,
      duration: 0.45,
      overwrite: true,
    });
  }
  return (
    <section className="wrap cast">
      <Title>{labels[1][l]}</Title>
      <div className="cards">
        {cast.map((person, i) => (
          <motion.button
            key={i}
            onPointerMove={tilt}
            onPointerLeave={(e) =>
              gsap.to(e.currentTarget, {
                rotationX: 0,
                rotationY: 0,
                overwrite: true,
              })
            }
            onClick={() => select(i)}
            style={{ "--color": person.color } as CSSProperties}
            className="person glass"
            data-cursor={l ? "View" : "Ko‘rish"}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, duration: 0.7, ease }}
          >
            <motion.img layoutId={"portrait" + i} src={art("c" + i)} alt="" />
            <span className="particles" aria-hidden>
              {Array.from({ length: 10 }, (_, j) => (
                <i
                  key={j}
                  style={{
                    left: j * 10 + "%",
                    animationDelay: -j * 0.77 + "s",
                  }}
                >
                  {i === 0 ? "❄" : i === 2 ? "●" : "✦"}
                </i>
              ))}
            </span>
            <span className="name">
              {person.name} <Plus />
            </span>
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {c && (
          <Modal name={c.name} close={close}>
            <motion.section
              className="bio glass"
              style={{ "--color": c.color } as CSSProperties}
            >
              <motion.img
                layoutId={"portrait" + selected}
                src={art("c" + selected)}
                alt=""
              />
              <motion.article
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.18 }}
              >
                <small>{c.role[l]}</small>
                <h2>{c.name}</h2>
                <p>{c.bio[l]}</p>
                <blockquote>“{c.quote[l]}”</blockquote>
                {c.values.map((v, i) => (
                  <div className="stat" key={v + i}>
                    <div className="flex justify-between">
                      {
                        [
                          ["Jasorat", "Courage"],
                          ["Mehr", "Kindness"],
                          ["Quvnoqlik", "Joy"],
                        ][i][l]
                      }
                      <span>{v}%</span>
                    </div>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: v + "%" }}
                      transition={{ duration: 0.9, delay: 0.18 + i * 0.1 }}
                    />
                  </div>
                ))}
              </motion.article>
            </motion.section>
          </Modal>
        )}
      </AnimatePresence>
    </section>
  );
}
export function Story() {
  const { l } = useContext(Site);
  const [active, set] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".chapter").forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (s) => {
            if (s.isActive) {
              set(i);
              document.body.dataset.snow = String(story[i].snow);
            }
          },
        });
        if (!reduce())
          gsap.fromTo(
            el.querySelector("article"),
            { opacity: 0, y: 75 },
            {
              opacity: 1,
              y: 0,
              scrollTrigger: {
                trigger: el,
                start: "top 90%",
                end: "top 45%",
                scrub: true,
              },
            },
          );
      });
    }, root);
    return () => {
      ctx.revert();
      delete document.body.dataset.snow;
    };
  }, []);
  return (
    <div className="timeline" ref={root}>
      <h1 className="sr-only">
        {l ? "Story and chapters" : "Hikoya va boblar"}
      </h1>
      <div className="backdrop">
        {story.map((s, i) => (
          <div
            key={i}
            style={{
              opacity: active === i ? 1 : 0,
              backgroundImage:
                "linear-gradient(120deg,#030c1cf5 8%, " +
                s.tint +
                "80 110%),url(" +
                art(s.pic) +
                ")",
            }}
          />
        ))}
      </div>
      <div className="rail">
        {story.map((s, i) => (
          <button
            key={i}
            aria-label={s.title[l]}
            aria-current={active === i ? "step" : undefined}
            onClick={() =>
              document
                .getElementById("chapter" + i)
                ?.scrollIntoView({ behavior: reduce() ? "instant" : "smooth" })
            }
          >
            <i />
          </button>
        ))}
      </div>
      {story.map((s, i) => (
        <section className="chapter" id={"chapter" + i} key={i}>
          <article>
            <small>
              {l ? "Chapter 0" + (i + 1) : "0" + (i + 1) + "-bob"} &nbsp; /
              &nbsp; 05
            </small>
            <h2>
              <Reveal>{s.title[l]}</Reveal>
            </h2>
            <p>{s.body[l]}</p>
            {i === 4 ? (
              <Link i={3} className="continue">
                {labels[3][l]} <ArrowRight />
              </Link>
            ) : (
              <button
                className="round mt-8"
                aria-label={story[i + 1].title[l]}
                onClick={() =>
                  document
                    .getElementById("chapter" + (i + 1))
                    ?.scrollIntoView({
                      behavior: reduce() ? "instant" : "smooth",
                    })
                }
              >
                <ChevronDown />
              </button>
            )}
          </article>
        </section>
      ))}
    </div>
  );
}

export function World() {
  const { l } = useContext(Site);
  const [spot, set] = useState(-1),
    [light, show] = useState(-1);
  const p = places[spot],
    photo = places[light];
  const close = useCallback(() => show(-1), []);
  const change = useCallback((d: number) => show((i) => (i + d + 5) % 5), []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (light >= 0) {
        if (e.key === "ArrowLeft") change(-1);
        if (e.key === "ArrowRight") change(1);
      } else if (e.key === "Escape") set(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [light, change]);
  return (
    <section className="wrap world">
      <Title>{l ? "World of Arendelle" : "Arendelle dunyosi"}</Title>
      <div className="atlas glass">
        <motion.div
          className="terrain"
          animate={{
            scale: p ? 1.52 : 1,
            x: p ? (50 - p.x) * 0.52 + "%" : "0%",
            y: p ? (50 - p.y) * 0.52 + "%" : "0%",
          }}
          transition={{ ease, duration: 0.86 }}
        >
          <img
            src={art("map")}
            alt={l ? "Arendelle map" : "Arendelle xaritasi"}
            onClick={() => set(-1)}
          />
          {places.map((place, i) => (
            <button
              key={i}
              aria-label={place.title[l]}
              title={place.title[l]}
              aria-pressed={i === spot}
              className="pin"
              style={{ left: place.x + "%", top: place.y + "%" }}
              onClick={() => set(i === spot ? -1 : i)}
            >
              <i />
              <span>{place.title[l]}</span>
            </button>
          ))}
        </motion.div>
        <AnimatePresence>
          {p && (
            <motion.aside
              className={"glass " + (p.x > 50 ? "west" : "")}
              initial={{ opacity: 0, y: 35 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              key={spot}
            >
              <button
                className="round"
                aria-label={l ? "Close" : "Yopish"}
                onClick={() => set(-1)}
              >
                <X />
              </button>
              <small>0{spot + 1} / 05</small>
              <h3>{p.title[l]}</h3>
              <p>{p.body[l]}</p>
              <button className="continue" onClick={() => show(spot)}>
                {l ? "View image" : "Rasmni ko‘rish"} <Maximize2 size={16} />
              </button>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
      <div className="places flex flex-wrap justify-center gap-3">
        {places.map((place, i) => (
          <button
            aria-pressed={spot === i}
            key={i}
            onClick={() => set(i === spot ? -1 : i)}
          >
            {place.title[l]}
          </button>
        ))}
      </div>
      <h2>{l ? "Gallery" : "Galereya"}</h2>
      <div className="gallery">
        {places.map((item, i) => (
          <button
            className="glass"
            key={i}
            onClick={() => show(i)}
            data-cursor={l ? "View" : "Ko‘rish"}
          >
            <img alt={item.title[l]} loading="lazy" src={art(item.pic)} />
          </button>
        ))}
      </div>
      <AnimatePresence>
        {photo && (
          <Modal name={photo.title[l]} close={close} kind="lightbox">
            <figure>
              <motion.img
                key={light}
                initial={{ opacity: 0, scale: 0.93 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.55, ease }}
                src={art(photo.pic)}
                alt={photo.title[l]}
              />
              <figcaption>
                {photo.title[l]}
                <Arrows change={change} />
              </figcaption>
            </figure>
          </Modal>
        )}
      </AnimatePresence>
    </section>
  );
}
