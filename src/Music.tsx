import { useContext, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Play, Pause, SkipBack, SkipForward, AudioLines } from "lucide-react";
import { base, Site, Title } from "./ui";

let context: AudioContext;
function sound() {
  context ??= new AudioContext();
  void context.resume();
  return context;
}
// Each note has a soft fundamental, an octave and a short glassy overtone.
function note(out: AudioNode, midi: number, time: number, level: number) {
  const hz = 440 * 2 ** ((midi - 69) / 12);
  for (const [ratio, volume, release] of [
    [1, 1, 2.3],
    [2.002, 0.24, 1.2],
    [4.01, 0.09, 0.55],
  ]) {
    const osc = context.createOscillator(),
      env = context.createGain();
    osc.frequency.value = hz * ratio;
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(level * volume, time + 0.014);
    env.gain.exponentialRampToValueAtTime(0.00001, time + release);
    osc.connect(env).connect(out);
    osc.start(time);
    osc.stop(time + release + 0.01);
  }
}
export function wind() {
  const ctx = sound(),
    gain = ctx.createGain(),
    filter = ctx.createBiquadFilter(),
    src = ctx.createBufferSource();
  const noise = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  src.buffer = noise;
  src.loop = true;
  filter.type = "bandpass";
  filter.frequency.value = 430;
  filter.Q.value = 0.72;
  const lfo = ctx.createOscillator(),
    mod = ctx.createGain();
  lfo.frequency.value = 0.105;
  mod.gain.value = 180;
  lfo.connect(mod).connect(filter.frequency);
  lfo.start();
  gain.gain.value = 0;
  gain.gain.linearRampToValueAtTime(0.24, ctx.currentTime + 1);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
  let n = 0;
  const chime = () =>
    note(gain, [81, 88, 86, 93, 83, 78][n++ % 6], ctx.currentTime, 0.12);
  chime();
  const id = setInterval(chime, 3100);
  return () => {
    clearInterval(id);
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setTargetAtTime(0, ctx.currentTime, 0.09);
    src.stop(ctx.currentTime + 0.5);
    lfo.stop(ctx.currentTime + 0.5);
    src.onended = () => gain.disconnect();
  };
}
const tracks = [
  {
    name: "Let It Go",
    by: "Elsa",
    lyric: ["Qo‘yib yubor, qo‘yib yubor", "Let it go, let it go"],
    step: 0.29,
    chords: [48, 43, 45, 41],
    notes: [
      64, 65, 67, 0, 0, 0, 62, 64, 65, 0, 0, 0, 60, 60, 67, 0, 65, 64, 64, 0,
      62, 60, 62, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    ],
  },
  {
    name: "Do You Want to Build a Snowman?",
    by: "Anna",
    lyric: ["Qor odam yasaymizmi?", "Do you want to build a snowman?"],
    step: 0.32,
    chords: [48, 47, 45, 41],
    notes: [
      67, 67, 67, 60, 67, 64, 67, 0, 65, 0, 64, 0, 0, 0, 0, 0, 64, 64, 62, 60,
      59, 62, 60, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    ],
  },
  {
    name: "For the First Time in Forever",
    by: "Anna & Elsa",
    lyric: ["Shuncha yildan so‘ng ilk bor", "For the first time in forever"],
    step: 0.235,
    chords: [53, 48, 50, 46],
    notes: [
      60, 62, 64, 0, 65, 0, 69, 0, 67, 65, 64, 0, 62, 0, 0, 0, 60, 62, 64, 0,
      65, 0, 72, 0, 70, 69, 67, 0, 65, 0, 0, 0,
    ],
  },
  {
    name: "Love Is an Open Door",
    by: "Anna & Hans",
    lyric: ["Sevgi — ochiq eshik", "Love is an open door"],
    step: 0.26,
    chords: [50, 54, 55, 57],
    notes: [
      66, 0, 66, 67, 69, 0, 74, 0, 73, 0, 0, 0, 69, 0, 0, 0, 67, 0, 67, 69, 71,
      0, 74, 0, 73, 0, 0, 0, 69, 67, 66, 0,
    ],
  },
];
const duration = (i: number) => tracks[i].step * 96;
const stamp = (t: number) => "0:" + String(Math.floor(t)).padStart(2, "0");
export function Soundtrack() {
  const { l } = useContext(Site);
  const [id, set] = useState(0),
    [playing, play] = useState(false),
    [offset, seek] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null),
    analyser = useRef<AnalyserNode | null>(null);
  const bar = useRef<HTMLInputElement>(null),
    timer = useRef<HTMLSpanElement>(null);
  const track = tracks[id];
  const select = (i: number) => {
    sound();
    seek(0);
    set((i + 4) % 4);
    play(true);
  };
  useEffect(() => {
    if (!playing) return;
    const ctx = sound(),
      out = ctx.createGain(),
      fft = ctx.createAnalyser();
    fft.fftSize = 2048;
    fft.smoothingTimeConstant = 0.8;
    analyser.current = fft;
    out.connect(fft).connect(ctx.destination);
    const start = ctx.currentTime - offset;
    let index = Math.ceil(offset / track.step);
    function schedule() {
      const elapsed = ctx.currentTime - start;
      while (index < 96 && index * track.step < elapsed + 0.3) {
        const beat = index % 32,
          time = start + index * track.step;
        const bass = track.chords[Math.floor(beat / 8)],
          melody = track.notes[beat];
        if (melody) note(out, melody + (index >= 64 ? 12 : 0), time, 0.142);
        if (index % 2 === 0)
          note(out, bass + [0, 7, 12, 7][(index % 8) / 2], time, 0.062);
        if (index >= 32 && index % 4 === 1) note(out, bass + 19, time, 0.031);
        index++;
      }
      if (bar.current) bar.current.value = String(elapsed);
      if (timer.current) timer.current.textContent = stamp(elapsed);
      if (elapsed >= duration(id)) {
        seek(0);
        set((i) => (i + 1) % 4);
      }
    }
    schedule();
    const timerId = setInterval(schedule, 40);
    return () => {
      clearInterval(timerId);
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.018);
      setTimeout(() => {
        out.disconnect();
        fft.disconnect();
      }, 160);
      analyser.current = null;
    };
  }, [id, track, playing, offset]);
  useEffect(() => {
    const surface = canvas.current!,
      ctx = surface.getContext("2d")!,
      values = new Uint8Array(1024);
    let frame = 0;
    function draw(time: number) {
      const fft = analyser.current;
      if (fft) fft.getByteFrequencyData(values);
      ctx.clearRect(0, 0, 560, 560);
      ctx.save();
      ctx.translate(280, 280);
      ctx.lineWidth = 3;
      ctx.shadowColor = "#4ad4fc";
      ctx.shadowBlur = 12;
      for (let i = 0; i < 156; i++) {
        ctx.rotate(Math.PI / 78);
        const power = fft
          ? values[Math.floor(4 + Math.abs(78 - i) * 1.24)] / 255
          : 0;
        const r =
          145 +
          power * 92 +
          9 * Math.sin(i * 0.24 + time * 0.002) +
          5 * Math.sin(i * 0.65);
        ctx.strokeStyle = "rgba(156,229,255," + (0.43 + power * 0.57) + ")";
        ctx.beginPath();
        ctx.moveTo(125, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
      }
      ctx.restore();
      if (playing) frame = requestAnimationFrame(draw);
    }
    draw(0);
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  const toggle = () => {
    sound();
    if (playing) seek(Number(bar.current?.value));
    play(!playing);
  };
  return (
    <section className="wrap music">
      <Title>{l ? "Music & sound" : "Musiqa va ovoz"}</Title>
      <div className="player glass">
        <section>
          <div className="visual">
            <canvas width="560" height="560" ref={canvas} />
            <img src={base + "flake.svg"} alt="" />
          </div>
          <motion.div
            key={id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3>{track.name}</h3>
            <blockquote>“{track.lyric[l]}”</blockquote>
          </motion.div>
          <div className="seek">
            <span ref={timer}>{stamp(offset)}</span>
            <input
              type="range"
              min="0"
              step=".01"
              max={duration(id)}
              defaultValue="0"
              ref={bar}
              aria-label={l ? "Position" : "Ijro vaqti"}
              onChange={(e) => seek(+e.currentTarget.value)}
            />
            <span>{stamp(duration(id))}</span>
          </div>
          <div className="controls flex items-center justify-center gap-7">
            <button
              aria-label={l ? "Previous" : "Oldingi"}
              onClick={() => select(id - 1)}
            >
              <SkipBack />
            </button>
            <button
              data-cursor={l ? "Listen" : "Tinglash"}
              aria-label={
                playing ? (l ? "Pause" : "Pauza") : l ? "Play" : "Tinglash"
              }
              onClick={toggle}
              className="round"
            >
              {playing ? <Pause /> : <Play />}
            </button>
            <button
              aria-label={l ? "Next" : "Keyingi"}
              onClick={() => select(id + 1)}
            >
              <SkipForward />
            </button>
          </div>
        </section>
        <div className="playlist">
          <small>
            {l ? "Crystal piano · 4 themes" : "Billur pianino · 4 kuy"}
          </small>
          {tracks.map((t, i) => (
            <button
              key={i}
              aria-pressed={id === i}
              onClick={() => (i === id ? toggle() : select(i))}
            >
              {playing && i === id ? (
                <AudioLines size={19} />
              ) : (
                <span>0{i + 1}</span>
              )}
              <div>
                {t.name}
                <em>{t.by}</em>
              </div>
              <span>{stamp(duration(i))}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
