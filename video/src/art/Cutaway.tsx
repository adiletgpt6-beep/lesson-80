import React from "react";
import { easeInOut, easeOut, noise, smoothNoise } from "../anim";
import type { CutawayId } from "./scenePlan";

// Full-frame illustrated inserts (1920×1080). `t` is 0..1 progress through the insert, `frame` the absolute
// frame for ambient motion. Flat 2D shapes only — fast to render. People appear only as simple faceless figures
// or as Bektur/Aizada style figures; no depiction of Allah or prophets.
type P = { t: number; frame: number };

const SKY = "#bfe3f7", SKY_DEEP = "#8cc9ee", NIGHT = "#0f1b3d", GRASS = "#7fbf6a", GRASS_DARK = "#5e9e4c", MOUNT = "#7d8fa3", MOUNT_DARK = "#5f7085", SNOW = "#f7fbff", WATER = "#4f9fd8", TRUNK = "#7a4f2a", LEAF = "#4e9a46", WALL = "#f3e7d3", ROOF = "#b6563c";

const Sun: React.FC<{ x: number; y: number; r?: number; frame: number }> = ({ x, y, r = 70, frame }) => (
  <g>
    <circle cx={x} cy={y} r={r * 1.35} fill="#ffe08a" opacity={0.35 + Math.sin(frame / 20) * 0.05} />
    <circle cx={x} cy={y} r={r} fill="#ffd34d" />
  </g>
);
const Cloud: React.FC<{ x: number; y: number; s?: number; frame: number; speed?: number }> = ({ x, y, s = 1, frame, speed = 0.4 }) => (
  <g transform={`translate(${((x + frame * speed) % 2200) - 150} ${y}) scale(${s})`} fill="#ffffff" opacity={0.95}>
    <ellipse cx={0} cy={0} rx={90} ry={40} /><ellipse cx={-60} cy={10} rx={60} ry={32} /><ellipse cx={60} cy={10} rx={70} ry={34} /><ellipse cx={10} cy={-24} rx={55} ry={36} />
  </g>
);
const Mountains: React.FC<{ y?: number }> = ({ y = 560 }) => (
  <g>
    <path d={`M0 ${y + 160} L220 ${y - 120} L420 ${y + 40} L640 ${y - 200} L900 ${y + 60} L1120 ${y - 150} L1400 ${y + 80} L1620 ${y - 90} L1920 ${y + 120} L1920 ${y + 300} L0 ${y + 300} Z`} fill={MOUNT} />
    <path d={`M560 ${y - 120} L640 ${y - 200} L720 ${y - 110} L690 ${y - 100} L660 ${y - 130} L620 ${y - 100} L590 ${y - 120} Z`} fill={SNOW} />
    <path d={`M1050 ${y - 80} L1120 ${y - 150} L1190 ${y - 70} L1160 ${y - 70} L1130 ${y - 100} L1090 ${y - 60} Z`} fill={SNOW} />
    <path d={`M0 ${y + 200} L300 ${y + 40} L620 ${y + 180} L980 ${y + 20} L1300 ${y + 170} L1640 ${y + 40} L1920 ${y + 180} L1920 ${y + 300} L0 ${y + 300} Z`} fill={MOUNT_DARK} />
  </g>
);
const Hills: React.FC<{ y?: number; color?: string }> = ({ y = 760, color = GRASS }) => (
  <path d={`M0 ${y + 80} Q300 ${y - 80} 700 ${y + 20} T1300 ${y - 20} T1920 ${y + 60} L1920 1080 L0 1080 Z`} fill={color} />
);
const Tree: React.FC<{ x: number; y: number; s?: number; frame: number; leaf?: string; fruit?: string }> = ({ x, y, s = 1, frame, leaf = LEAF, fruit }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-14} y={-120} width={28} height={130} rx={10} fill={TRUNK} />
    <g transform={`rotate(${Math.sin(frame / 40 + x) * 1.5} 0 -140)`}>
      <circle cx={0} cy={-170} r={70} fill={leaf} /><circle cx={-55} cy={-130} r={55} fill={leaf} /><circle cx={55} cy={-130} r={55} fill={leaf} /><circle cx={0} cy={-110} r={60} fill={leaf} />
      {fruit ? [[-30, -150], [20, -175], [45, -120], [-50, -105], [10, -115]].map(([fx, fy], i) => <circle key={i} cx={fx} cy={fy} r={10} fill={fruit} />) : null}
    </g>
  </g>
);
const River: React.FC<{ frame: number; y?: number }> = ({ frame, y = 880 }) => (
  <g>
    <path d={`M0 ${y} C400 ${y - 60} 700 ${y + 90} 1100 ${y - 20} S1700 ${y + 60} 1920 ${y - 10} L1920 1080 L0 1080 Z`} fill={WATER} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path key={i} d={`M${((i * 380 + frame * 2.2) % 2100) - 100} ${y + 60 + (i % 3) * 40} q30 -10 60 0 q30 10 60 0`} stroke="#ffffff" strokeWidth={4} fill="none" opacity={0.6} />
    ))}
  </g>
);
const Bird: React.FC<{ x: number; y: number; frame: number; s?: number }> = ({ x, y, frame, s = 1 }) => {
  const flap = Math.sin(frame / 4) * 12;
  return <path d={`M${x} ${y} q-20 ${-flap} -40 ${-flap / 2} M${x} ${y} q20 ${-flap} 40 ${-flap / 2}`} stroke="#2b3a4a" strokeWidth={4 * s} fill="none" strokeLinecap="round" />;
};
// Simple faceless figure (adult/child): used for background people only.
const Figure: React.FC<{ x: number; y: number; h?: number; color?: string; skin?: string; headwear?: "none" | "scarf" | "cap"; flip?: boolean; walk?: number }> =
  ({ x, y, h = 220, color = "#5b7fa6", skin = "#e9b98f", headwear = "none", flip, walk = 0 }) => (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d={`M${-h * 0.09} ${-h * 0.42} l${-h * 0.05} ${h * 0.42} h${h * 0.08} l${h * 0.03} ${-h * 0.3} l${h * 0.03} ${h * 0.3} h${h * 0.08} l${-h * 0.05} ${-h * 0.42} z`} fill="#3b4a5c" transform={`skewX(${walk * 6})`} />
      <path d={`M${-h * 0.14} ${-h * 0.75} q${h * 0.14} ${-h * 0.08} ${h * 0.28} 0 l${h * 0.04} ${h * 0.35} h${-h * 0.36} z`} fill={color} />
      <circle cx={0} cy={-h * 0.85} r={h * 0.11} fill={skin} />
      {headwear === "scarf" ? <path d={`M${-h * 0.13} ${-h * 0.86} q${h * 0.13} ${-h * 0.2} ${h * 0.26} 0 q0 ${h * 0.14} ${-h * 0.05} ${h * 0.24} h${-h * 0.16} q${-h * 0.05} ${-h * 0.1} ${-h * 0.05} ${-h * 0.24} z`} fill="#f7efe0" /> : null}
      {headwear === "cap" ? <path d={`M${-h * 0.11} ${-h * 0.9} q${h * 0.11} ${-h * 0.1} ${h * 0.22} 0 z`} fill="#fff" /> : null}
    </g>
  );
const Kaz = (t: number, a: number, b: number) => a + (b - a) * easeInOut(t); // tween

const Window: React.FC<P> = ({ frame }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} />
    <Sun x={1560} y={190} frame={frame} />
    <Cloud x={200} y={170} frame={frame} /><Cloud x={900} y={120} s={0.8} frame={frame} speed={0.3} /><Cloud x={1400} y={260} s={0.6} frame={frame} speed={0.5} />
    <Mountains />
    <Hills y={780} />
    {[200, 480, 760, 1500, 1750].map((x, i) => <Tree key={i} x={x} y={900 + (i % 2) * 40} s={0.9 + (i % 3) * 0.15} frame={frame} />)}
    <River frame={frame} y={960} />
    <Bird x={700} y={300} frame={frame} /><Bird x={820} y={340} frame={frame + 5} s={0.8} />
  </g>
);

const Nature: React.FC<P> = ({ frame, t }) => (
  <g>
    <Window t={t} frame={frame} />
    {/* deer grazing by the river */}
    <g transform={`translate(${1180 + Math.sin(frame / 60) * 4} 905) scale(1.1)`} fill="#8b5a2b">
      <rect x={-50} y={-60} width={100} height={46} rx={20} />
      <rect x={-44} y={-20} width={12} height={40} rx={5} /><rect x={-20} y={-20} width={12} height={40} rx={5} /><rect x={12} y={-20} width={12} height={40} rx={5} /><rect x={34} y={-20} width={12} height={40} rx={5} />
      <g transform={`rotate(${Math.sin(frame / 25) * 6} 50 -60)`}>
        <rect x={44} y={-110} width={22} height={60} rx={10} /><ellipse cx={62} cy={-110} rx={22} ry={14} />
        <path d="M58 -120 l-6 -30 l-12 -8 M58 -120 l10 -28 l14 -6" stroke="#6b421b" strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
    </g>
  </g>
);

const Doors: React.FC<P> = ({ frame, t }) => {
  const inX = Kaz(Math.min(1, t * 1.6), 330, 560);
  const outX = Kaz(Math.max(0, (t - 0.3) * 1.5), 1360, 1600);
  return (
    <g>
      <rect width={1920} height={1080} fill="#efe6d4" />
      <rect y={780} width={1920} height={300} fill="#cfae84" />
      <rect x={420} y={240} width={300} height={560} rx={16} fill="#8a6240" /><rect x={450} y={270} width={240} height={530} rx={8} fill="#5c3b1e" />
      <rect x={1200} y={240} width={300} height={560} rx={16} fill="#8a6240" /><rect x={1230} y={270} width={240} height={530} rx={8} fill="#5c3b1e" />
      <text x={570} y={200} textAnchor="middle" fontSize={54} fontWeight={700} fill="#2a7f5a">КИРЕТ →</text>
      <text x={1350} y={200} textAnchor="middle" fontSize={54} fontWeight={700} fill="#1f3b57">← ЧЫГАТ</text>
      {/* a mother carrying a baby comes in */}
      <Figure x={inX} y={800} h={260} color="#c9516f" headwear="scarf" walk={Math.sin(frame / 6)} />
      <g transform={`translate(${inX + 40} 630)`}><circle r={26} fill="#f0c9a8" /><path d="M-26 0 q26 -34 52 0 z" fill="#fff" /><path d="M-10 8 q10 8 20 0" stroke="#8a3b3b" strokeWidth={3} fill="none" /></g>
      {/* a smiling grandfather with a cane goes out */}
      <Figure x={outX} y={800} h={250} color="#5b7fa6" headwear="cap" walk={Math.sin(frame / 6 + 2)} />
      <g transform={`translate(${outX} 587)`}><path d="M-22 10 q22 -34 44 0 z" fill="#e8e8e8" /><path d="M-10 18 q10 10 20 0" stroke="#8a3b3b" strokeWidth={3} fill="none" /><path d="M-26 -4 q0 22 26 26 q26 -4 26 -26 q-10 20 -26 18 q-16 2 -26 -18 z" fill="#dcdcdc" /></g>
      <line x1={outX + 44} y1={640} x2={outX + 54} y2={800} stroke="#7a4f2a" strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

const Space: React.FC<P & { back?: boolean }> = ({ frame, t, back }) => {
  const p = back ? 1 - easeInOut(t) : easeInOut(t);
  const rocketY = 880 - p * 760, rocketX = 420 + p * 1100;
  return (
    <g>
      <rect width={1920} height={1080} fill={NIGHT} />
      {Array.from({ length: 90 }).map((_, i) => <circle key={i} cx={noise(i) * 1920} cy={noise(i + 50) * 1080} r={1 + noise(i + 99) * 2.5} fill="#fff" opacity={0.5 + 0.5 * Math.sin(frame / 10 + i)} />)}
      {/* grey lifeless planets */}
      <circle cx={1500} cy={260} r={110} fill="#8d8d95" /><circle cx={1460} cy={230} r={22} fill="#73737c" /><circle cx={1540} cy={300} r={16} fill="#73737c" />
      <circle cx={300} cy={220} r={70} fill="#9a8f84" /><ellipse cx={300} cy={220} rx={120} ry={16} fill="none" stroke="#c9bdb0" strokeWidth={6} />
      <circle cx={1150} cy={760} r={56} fill="#b0a9a0" />
      {/* Earth, blue-green and alive */}
      <g transform="translate(260 900)">
        <circle r={260} fill="#3d8fd6" />
        <path d="M-200 -80 q80 -90 170 -40 q60 40 20 110 q-70 60 -150 20 q-70 -40 -40 -90 z" fill="#5fb55a" />
        <path d="M60 -200 q90 10 110 90 q10 70 -60 60 q-50 -30 -50 -150 z" fill="#5fb55a" />
        <circle r={260} fill="none" stroke="#bfe3f7" strokeWidth={10} opacity={0.5} />
      </g>
      {/* rocket */}
      <g transform={`translate(${rocketX} ${rocketY}) rotate(${back ? 135 : 35})`}>
        <path d="M0 -90 C40 -50 40 40 24 70 L-24 70 C-40 40 -40 -50 0 -90 Z" fill="#e8ecef" />
        <path d="M-24 40 L-56 80 L-26 70 M24 40 L56 80 L26 70" fill="#c8443a" />
        <circle cy={-10} r={14} fill="#4aa3df" />
        <path d={`M-16 72 L0 ${110 + Math.sin(frame) * 14} L16 72 Z`} fill="#ffb13b" />
      </g>
    </g>
  );
};

const Glacier: React.FC<P> = ({ frame, t }) => {
  const dropY = 330 + ((frame * 6) % 180);
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY_DEEP} />
      <Sun x={300} y={160} frame={frame} />
      <path d="M0 700 L420 160 L760 560 L1040 240 L1400 620 L1700 300 L1920 640 L1920 1080 L0 1080 Z" fill={MOUNT} />
      <path d="M300 320 L420 160 L540 320 Q420 280 300 320 Z M940 360 L1040 240 L1140 360 Q1040 320 940 360 Z M1600 420 L1700 300 L1800 420 Q1700 380 1600 420 Z" fill={SNOW} />
      <path d="M600 500 Q700 420 820 520 L800 620 L620 600 Z" fill="#e6f4ff" />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={700 + i * 40} cy={dropY + i * 50} rx={8} ry={12} fill={WATER} />)}
      <path d={`M760 ${680} q40 60 ${easeOut(t) * 600} ${easeOut(t) * 280}`} stroke={WATER} strokeWidth={30} fill="none" strokeLinecap="round" />
      <Hills y={860} color={GRASS_DARK} />
      <path d={`M1300 1080 C1360 960 1500 1000 1700 900 L1920 860 L1920 1080 Z`} fill={WATER} opacity={t > 0.6 ? 1 : 0} />
      <Tree x={1500} y={1000} frame={frame} s={0.8} /><Tree x={1750} y={1040} frame={frame} s={0.7} />
    </g>
  );
};

const House: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-50} y={-70} width={100} height={70} fill={WALL} /><path d="M-60 -70 L0 -130 L60 -70 Z" fill={ROOF} /><rect x={-12} y={-40} width={24} height={40} fill="#6b4a2e" /><rect x={20} y={-56} width={18} height={18} fill="#9ad1f0" />
  </g>
);
const Villages: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} />
    <Sun x={1620} y={170} frame={frame} />
    <Mountains y={480} />
    <Hills y={700} />
    <path d="M0 980 C400 900 700 1000 1100 920 S1700 960 1920 900 L1920 1080 L0 1080 Z" fill={WATER} />
    {Array.from({ length: 14 }).map((_, i) => {
      const appear = easeOut(t * 14 - i);
      const x = 120 + i * 130, y = 880 - (i % 3) * 20;
      return appear > 0 ? <g key={i} opacity={appear} transform={`translate(0 ${(1 - appear) * 40})`}><House x={x} y={y} s={i > 8 ? 1.3 : 1} /></g> : null;
    })}
    {t > 0.75 ? <g opacity={easeOut((t - 0.75) * 4)}><rect x={1500} y={620} width={90} height={240} fill="#d9d2c3" /><rect x={1610} y={560} width={110} height={300} fill="#cfc6b3" /><rect x={1740} y={660} width={80} height={200} fill="#d9d2c3" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={1630} y={590 + i * 50} width={70} height={24} fill="#9ad1f0" />)}</g> : null}
    <text x={960} y={1050} textAnchor="middle" fontSize={40} fontWeight={700} fill="#fff">айыл → айыл → шаар</text>
  </g>
);

const Growth: React.FC<P> = ({ frame, t }) => {
  const stage = t * 5; // seed, sprout, tree, flower, apple
  const trunkH = Math.min(1, Math.max(0, stage - 1)) * 300;
  const crown = easeOut(stage - 2);
  const flowers = easeOut(stage - 3);
  const apples = easeOut(stage - 4);
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} />
      <Sun x={1600} y={180} frame={frame} />
      <Cloud x={300} y={160} frame={frame} />
      <Hills y={760} />
      <rect y={900} width={1920} height={180} fill="#8b5a2b" />
      <ellipse cx={960} cy={900} rx={60} ry={20} fill="#6b421b" />
      {stage < 1.2 ? <ellipse cx={960} cy={880} rx={16} ry={24} fill="#d9a21b" opacity={1 - Math.max(0, stage - 0.8) * 2.5} /> : null}
      <rect x={945} y={900 - trunkH} width={30} height={trunkH} rx={10} fill={TRUNK} />
      {stage > 1 && stage < 2.5 ? <path d={`M960 ${900 - trunkH * 0.6} q-60 -20 -70 -80 q60 10 70 80 M960 ${900 - trunkH * 0.8} q60 -20 70 -80 q-60 10 -70 80`} fill={LEAF} opacity={Math.min(1, stage - 1) * (1 - Math.max(0, stage - 2) * 2)} /> : null}
      <g transform={`translate(960 ${900 - trunkH}) scale(${crown})`}>
        <circle r={150} fill={LEAF} /><circle cx={-120} cy={60} r={100} fill={LEAF} /><circle cx={120} cy={60} r={100} fill={LEAF} /><circle cy={100} r={110} fill="#5aa652" />
        {[[-80, -60], [40, -100], [110, 20], [-130, 80], [0, 60], [150, 110], [-40, 140], [80, 150]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g opacity={flowers * (1 - apples)} transform={`scale(${flowers})`}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos(a / 57.3) * 14} cy={Math.sin(a / 57.3) * 14} r={9} fill="#fff" />)}<circle r={7} fill="#ffd34d" /></g>
            <circle r={18 * apples} fill="#d9342b" /><path d={`M0 ${-18 * apples} q6 -10 12 -14`} stroke={TRUNK} strokeWidth={4 * apples} fill="none" />
          </g>
        ))}
      </g>
      {[["урук", 0], ["көчөт", 1], ["дарак", 2], ["гүл", 3], ["алма", 4]].map(([label, i]) => (
        <text key={label as string} x={300 + (i as number) * 330} y={1040} textAnchor="middle" fontSize={44} fontWeight={700} fill={stage >= (i as number) ? "#1f3b57" : "rgba(31,59,87,0.3)"}>{label as string}</text>
      ))}
    </g>
  );
};

const SnakeRopes: React.FC<P> = ({ frame, t }) => {
  const eat = Math.min(1, t * 1.6); // snake moves across ropes
  const back = easeOut((t - 0.7) * 3.3); // becomes a staff
  const sx = 400 + eat * 1000;
  return (
    <g>
      <rect width={1920} height={1080} fill="#f3e1b9" />
      <rect y={820} width={1920} height={260} fill="#d8b98a" />
      {/* pyramids far away, symbol of Egypt */}
      <path d="M100 820 L300 560 L500 820 Z M460 820 L640 640 L820 820 Z" fill="#c9a46a" />
      {/* ropes that only looked like snakes */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 520 + i * 180;
        const eaten = sx > x + 60;
        return eaten ? null : <path key={i} d={`M${x} 860 q30 -40 60 0 q30 40 60 0`} stroke="#6b4a2e" strokeWidth={14} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(frame / 6 + i) * 4} ${x + 60} 860)`} />;
      })}
      {back < 1 ? (
        <g opacity={1 - back} transform={`translate(${sx} 840)`}>
          <path d={`M-220 0 C-160 -60 -100 60 -40 0 C0 -40 40 -30 70 -20`} stroke="#3f9a52" strokeWidth={44} fill="none" strokeLinecap="round" />
          <ellipse cx={90} cy={-24} rx={56} ry={34} fill="#3f9a52" />
          <circle cx={110} cy={-34} r={7} fill="#fff" /><circle cx={112} cy={-34} r={3} fill="#111" />
          <path d={`M140 -16 q20 ${Math.sin(frame / 3) * 10} 36 0`} stroke="#c8443a" strokeWidth={5} fill="none" />
        </g>
      ) : null}
      {/* plain staff again */}
      <g opacity={back} transform={`translate(${sx} 840) rotate(-12)`}>
        <rect x={-180} y={-14} width={360} height={28} rx={14} fill="#8a6240" />
        <path d="M170 -14 q30 -30 10 -50" stroke="#8a6240" strokeWidth={22} fill="none" strokeLinecap="round" />
      </g>
      <text x={960} y={160} textAnchor="middle" fontSize={56} fontWeight={700} fill="#1f3b57">Чыныгы керемет — Аллахтан</text>
    </g>
  );
};

const SeaCrown: React.FC<P> = ({ frame, t }) => {
  const sink = easeInOut(t) * 360;
  return (
    <g>
      <rect width={1920} height={1080} fill="#a9d7f0" />
      <Sun x={1600} y={200} frame={frame} />
      <Cloud x={400} y={200} frame={frame} />
      <g transform={`translate(960 ${640 + sink}) rotate(${Math.sin(frame / 15) * 6})`}>
        <path d="M-110 60 L-120 -70 L-55 -10 L0 -90 L55 -10 L120 -70 L110 60 Z" fill="#e3b53a" /><rect x={-110} y={60} width={220} height={36} fill="#c9981f" />
      </g>
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M-200 ${660 + i * 110} ${Array.from({ length: 12 }).map((_, k) => `q90 ${-50 + Math.sin(frame / 10 + k + i) * 14} 180 0`).join(" ")} L2200 1080 L-200 1080 Z`} fill={["#4f9fd8", "#3f8fc8", "#2f7fb8", "#1f6fa8"][i]} />
      ))}
    </g>
  );
};

const Room: React.FC<{ frame: number; night?: boolean; dawn?: number; shelfDy?: number; children?: React.ReactNode }> = ({ frame, night, dawn = 0, shelfDy = 0, children }) => (
  <g>
    <rect width={1920} height={1080} fill={night ? "#2a2f45" : "#f5ead7"} />
    <rect y={800} width={1920} height={280} fill={night ? "#3b3550" : "#c99c6e"} />
    {/* window */}
    <rect x={1240} y={160} width={460} height={420} rx={14} fill="#8a6240" />
    <rect x={1262} y={182} width={416} height={376} fill={night ? "#0f1b3d" : dawn ? `rgb(${255}, ${160 + dawn * 60}, ${90 + dawn * 120})` : SKY} />
    {night ? Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={1280 + noise(i) * 380} cy={200 + noise(i + 9) * 340} r={2} fill="#fff" />) : <circle cx={1360} cy={400 - dawn * 160} r={54} fill="#ffd34d" />}
    <rect x={1465} y={182} width={10} height={376} fill="#8a6240" /><rect x={1262} y={365} width={416} height={10} fill="#8a6240" />
    {/* shelf with books */}
    <g transform={`translate(0 ${shelfDy})`}><rect x={200} y={240} width={520} height={22} fill="#8a6240" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={220 + i * 68} y={150 + (i % 2) * 10} width={54} height={90 - (i % 2) * 10} rx={4} fill={["#c8443a", "#2a7f5a", "#1f3b57", "#d9a21b", "#8a4fa3", "#2a7f5a", "#c8443a"][i]} />)}</g>
    <rect x={120} y={700} width={1680} height={16} fill={night ? "#4a4463" : "#e0cfb5"} />
    {children}
  </g>
);
const KidFigure: React.FC<{ x: number; y: number; girl?: boolean; s?: number; frame: number; arm?: number; happy?: boolean; lying?: boolean }> = ({ x, y, girl, s = 1, frame, arm = 0, happy = true, lying }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) ${lying ? "rotate(-90)" : ""}`}>
    <path d="M-60 0 q60 -40 120 0 l10 130 h-140 z" fill={girl ? "#e46a8a" : "#3a7bd5"} />
    <g transform={`translate(-58 10) rotate(${arm})`}><rect x={-12} y={-6} width={24} height={100} rx={12} fill={girl ? "#e46a8a" : "#3a7bd5"} /><circle cy={98} r={13} fill="#f0c9a8" /></g>
    <g transform={`translate(58 10) rotate(${-arm})`}><rect x={-12} y={-6} width={24} height={100} rx={12} fill={girl ? "#e46a8a" : "#3a7bd5"} /><circle cy={98} r={13} fill="#f0c9a8" /></g>
    {girl ? <path d="M-60 -70 q60 -90 120 0 q10 80 -60 90 q-70 -10 -60 -90 z" fill="#fdf6e3" /> : <path d="M-52 -70 q52 -80 104 0 z" fill="#2b1d14" />}
    <ellipse cy={-60} rx={50} ry={56} fill={girl ? "#f0c9a8" : "#e4b48c"} />
    {girl ? <path d="M-48 -64 q48 -60 96 0 q-10 -28 -48 -30 q-38 2 -48 30 z" fill="#fdf6e3" /> : <path d="M-48 -72 q20 -46 56 -44 q34 2 44 36 q-20 -18 -52 -12 q-30 4 -48 20 z" fill="#2b1d14" />}
    <ellipse cx={-18} cy={-62} rx={8} ry={7 * (1 - (Math.floor(frame / 90) % 3 === 0 && frame % 90 < 5 ? 1 : 0))} fill="#fff" /><ellipse cx={18} cy={-62} rx={8} ry={7} fill="#fff" />
    <circle cx={-17} cy={-61} r={4} fill="#2b1d14" /><circle cx={19} cy={-61} r={4} fill="#2b1d14" />
    <path d={happy ? "M-14 -36 q14 14 28 0" : "M-14 -30 q14 -10 28 0"} stroke="#8a3b3b" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);

const BekturRoom: React.FC<P> = ({ frame }) => (
  <Room frame={frame} night>
    <rect x={300} y={600} width={700} height={110} rx={12} fill="#6b4a2e" />
    <KidFigure x={600} y={580} frame={frame} arm={-70} happy={false} />
    <g transform={`translate(600 560) rotate(${Math.sin(frame / 20) * 2})`}><rect x={-40} y={-10} width={80} height={120} rx={10} fill="#222" /><rect x={-32} y={0} width={64} height={100} rx={6} fill="#6fd0ff" opacity={0.9} /></g>
    <rect x={800} y={560} width={120} height={40} rx={4} fill="#c8443a" /><rect x={810} y={520} width={110} height={40} rx={4} fill="#2a7f5a" />
    <text x={860} y={500} textAnchor="middle" fontSize={30} fontWeight={700} fill="#fff">китептер жабык</text>
  </Room>
);
const AizadaBed: React.FC<P> = ({ frame }) => (
  <Room frame={frame}>
    <rect x={260} y={560} width={1000} height={200} rx={24} fill="#fff" /><rect x={260} y={700} width={1000} height={90} rx={12} fill="#8a6240" />
    <rect x={320} y={520} width={880} height={160} rx={30} fill="#c6e0f5" />
    <KidFigure x={560} y={560} girl frame={frame} arm={-40} s={1.1} />
    {/* steaming cup */}
    <g transform="translate(900 560)"><path d="M-40 0 h80 l-10 70 h-60 z" fill="#f2f2f2" /><path d="M40 10 q40 0 30 40 q-10 20 -36 16" stroke="#f2f2f2" strokeWidth={10} fill="none" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${-20 + i * 20} -10 q8 -20 0 -40`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.6 + 0.4 * Math.sin(frame / 8 + i)} transform={`translate(0 ${-((frame * 1.5 + i * 20) % 40)})`} />)}</g>
    <Figure x={1420} y={800} h={320} color="#8a4fa3" headwear="scarf" />
    <text x={700} y={300} textAnchor="middle" fontSize={44} fontWeight={700} fill="#2a7f5a">«Алхамдулиллах»</text>
  </Room>
);
const HomeKitchen: React.FC<P> = ({ frame, t }) => {
  const x = 500 + easeInOut(Math.min(1, t * 1.3)) * 760;
  return (
    <Room frame={frame}>
      <rect x={120} y={560} width={700} height={240} fill="#d9c7a8" /><rect x={120} y={540} width={700} height={30} fill="#8a6240" />
      <rect x={200} y={420} width={160} height={120} rx={8} fill="#e8e8e8" /><rect x={400} y={440} width={240} height={100} rx={10} fill="#c9c9c9" />
      <KidFigure x={x} y={640} girl frame={frame} s={0.9} arm={-80 + Math.sin(frame / 5) * 8} />
      <g transform={`translate(${x} 560)`}><rect x={-26} y={-20} width={52} height={60} rx={6} fill="#bfe3f7" /><rect x={-26} y={-20} width={52} height={14} fill="#4f9fd8" /></g>
      <Figure x={1500} y={800} h={340} color="#7a5a9a" headwear="scarf" flip />
      <text x={960} y={200} textAnchor="middle" fontSize={48} fontWeight={700} fill="#1f3b57">Апага суу алып берүү — ибадат</text>
    </Room>
  );
};
const StreetBread: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} />
    <Sun x={300} y={180} frame={frame} />
    <Cloud x={1100} y={150} frame={frame} />
    <rect y={760} width={1920} height={320} fill="#b9b2a4" />
    {[0, 1, 2, 3].map((i) => <House key={i} x={300 + i * 440} y={760} s={2.2} />)}
    <KidFigure x={760} y={840} frame={frame} s={1.1} arm={-60} />
    <Figure x={1120} y={1000} h={300} color="#7d7d7d" skin="#d8b08a" flip />
    {/* bread passes from Bektur to the man */}
    <g transform={`translate(${840 + easeInOut(t) * 200} ${830})`}><path d="M-50 0 q50 -50 100 0 l0 20 h-100 z" fill="#e2a85c" /></g>
    <g opacity={easeOut((t - 0.6) * 3)}><path d="M960 560 C920 500 860 520 880 580 C900 620 960 660 960 660 C960 660 1020 620 1040 580 C1060 520 1000 500 960 560 Z" fill="#e46a8a" /></g>
  </g>
);
const Orchard: React.FC<P> = ({ frame, t }) => {
  const season = t; // spring → autumn
  const leaf = season < 0.5 ? LEAF : `rgb(${80 + (season - 0.5) * 300}, ${154 - (season - 0.5) * 120}, 70)`;
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} />
      <Sun x={1600} y={170} frame={frame} />
      <Cloud x={200} y={200} frame={frame} /><Cloud x={1000} y={120} frame={frame} s={0.7} speed={0.3} />
      <Hills y={720} color={season < 0.5 ? GRASS : "#b8b25a"} />
      {[["алмурут", "#d9c74d"], ["шабдаалы", "#f0a35c"], ["өрүк", "#f6b24a"], ["гилас", "#c8273a"], ["алма", "#d9342b"]].map(([name, fruit], i) => (
        <g key={name}>
          <Tree x={240 + i * 360} y={880} s={1.3} frame={frame} leaf={leaf} fruit={season > 0.4 ? fruit : undefined} />
          <text x={240 + i * 360} y={1000} textAnchor="middle" fontSize={40} fontWeight={700} fill="#1f3b57">{name}</text>
        </g>
      ))}
      <text x={960} y={120} textAnchor="middle" fontSize={50} fontWeight={700} fill="#1f3b57">{season < 0.5 ? "ЖАЗ" : "КҮЗ"}</text>
    </g>
  );
};
const Race: React.FC<P> = ({ frame, t }) => {
  const p = easeInOut(Math.min(1, t * 1.4));
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} />
      <Sun x={1650} y={160} frame={frame} />
      <rect x={200} y={300} width={1500} height={340} rx={10} fill="#e8dcc6" /><path d="M200 300 L950 180 L1700 300 Z" fill={ROOF} />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={300 + i * 290} y={380} width={120} height={120} fill="#9ad1f0" />)}
      <Hills y={760} />
      <rect y={880} width={1920} height={60} fill="#c47a4b" /><rect y={940} width={1920} height={10} fill="#fff" />
      <KidFigure x={300 + p * 1200} y={870} frame={frame} s={0.9} arm={Math.sin(frame / 3) * 40} />
      <Figure x={200 + p * 1000} y={960} h={240} color="#2a7f5a" walk={Math.sin(frame / 3)} />
      <Figure x={120 + p * 900} y={960} h={230} color="#d9a21b" walk={Math.sin(frame / 3 + 1)} />
      <g transform="translate(1660 800)"><rect x={-6} y={0} width={12} height={160} fill="#8a6240" /><path d="M6 0 L80 20 L6 40 Z" fill="#c8443a" /></g>
      {t > 0.75 ? <g transform={`translate(${1500} 700) scale(${easeOut((t - 0.75) * 4)})`}><circle r={46} fill="#f2b32a" /><path d="M-30 -40 L-18 -90 L18 -90 L30 -40" fill="#c8443a" /><text y={16} textAnchor="middle" fontSize={44} fontWeight={700} fill="#fff">1</text></g> : null}
    </g>
  );
};
const DawnRoom: React.FC<P> = ({ frame, t }) => (
  <Room frame={frame} dawn={easeInOut(t)}>
    <rect x={260} y={560} width={900} height={200} rx={24} fill="#fff" /><rect x={260} y={700} width={900} height={90} rx={12} fill="#8a6240" />
    <KidFigure x={620} y={560} frame={frame} arm={-150 + Math.sin(frame / 10) * 10} s={1.1} />
    <text x={960} y={140} textAnchor="middle" fontSize={46} fontWeight={700} fill="#1f3b57">«Бүгүн кандай жакшылык кылам?»</text>
  </Room>
);
const Neighbor: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} />
    <Sun x={1600} y={160} frame={frame} />
    <Hills y={740} />
    <House x={1300} y={820} s={3.2} />
    <rect y={900} width={1920} height={180} fill="#c9b79a" />
    <KidFigure x={620} y={840} girl frame={frame} s={1.1} arm={-30} />
    <Figure x={1050} y={1000} h={320} color="#8a4fa3" headwear="scarf" flip />
    <g transform="translate(1050 700)"><path d="M-20 10 q20 16 40 0" stroke="#8a3b3b" strokeWidth={5} fill="none" strokeLinecap="round" /></g>
    {Array.from({ length: 6 }).map((_, i) => {
      const p = (t * 2 + i / 6) % 1;
      return <path key={i} d="M0 -14 L4 -4 L14 -4 L6 3 L9 13 L0 7 L-9 13 L-6 3 L-14 -4 L-4 -4 Z" fill="#f2b32a" transform={`translate(${660 + p * 330} ${760 - Math.sin(p * Math.PI) * 220}) scale(${1.4 - p})`} />;
    })}
  </g>
);
const Electrician: React.FC<P> = ({ frame, t }) => {
  const on = t > 0.7;
  return (
    <g>
      <rect width={1920} height={1080} fill={on ? "#fff4d6" : "#3a3f55"} />
      <rect y={820} width={1920} height={260} fill={on ? "#c99c6e" : "#2a2d3d"} />
      <rect x={300} y={120} width={360} height={300} rx={10} fill={on ? SKY : "#141a33"} />
      {/* ladder */}
      <path d="M1180 820 L1240 300 M1340 820 L1280 300 M1192 740 L1332 740 M1204 640 L1322 640 M1216 540 L1312 540 M1228 440 L1300 440" stroke="#8a6240" strokeWidth={14} strokeLinecap="round" />
      <Figure x={1260} y={560} h={300} color="#e7a33b" skin="#444" />
      <path d={`M1300 300 q60 -40 ${120 + Math.sin(frame / 7) * 10} 10`} stroke="#333" strokeWidth={8} fill="none" />
      <g transform="translate(960 180)">
        <path d="M0 -40 C-70 -40 -90 20 -60 60 C-40 90 -30 110 -28 140 L28 140 C30 110 40 90 60 60 C90 20 70 -40 0 -40 Z" fill={on ? "#ffd34d" : "#cfd3dd"} />
        <rect x={-26} y={140} width={52} height={40} fill="#999" />
        {on ? <circle r={140} fill="#ffd34d" opacity={0.25} /> : null}
      </g>
      <text x={960} y={1000} textAnchor="middle" fontSize={48} fontWeight={700} fill={on ? "#1f3b57" : "#fff"}>{on ? "Жарык жанды!" : "Жарык өчүп калды…"}</text>
    </g>
  );
};
const WheatField: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} />
    <Sun x={300} y={170} frame={frame} />
    <Cloud x={1200} y={160} frame={frame} />
    <Hills y={700} color="#c9b24d" />
    {Array.from({ length: 7 }).map((_, i) => {
      const g = easeOut(t * 3 - i * 0.25);
      const x = 300 + i * 220;
      return (
        <g key={i} transform={`translate(${x} 980) rotate(${Math.sin(frame / 20 + i) * 3} 0 0)`}>
          <rect x={-6} y={-g * 420} width={12} height={g * 420} fill="#8a9a2a" />
          {[0, 1, 2, 3, 4, 5].map((k) => <ellipse key={k} cx={(k % 2 ? 16 : -16)} cy={-g * 420 + k * 28} rx={14} ry={22} fill="#e2b93a" opacity={g} />)}
        </g>
      );
    })}
    <ellipse cx={960} cy={990} rx={26} ry={40} fill="#d9a21b" opacity={1 - t * 3} />
    <text x={960} y={140} textAnchor="middle" fontSize={50} fontWeight={700} fill="#1f3b57">бир дан → жети машак → жүз дан</text>
  </g>
);
const Kettle: React.FC<P> = ({ frame }) => (
  <Room frame={frame}>
    <rect x={200} y={560} width={1100} height={240} fill="#d9c7a8" /><rect x={200} y={540} width={1100} height={30} fill="#8a6240" />
    <rect x={700} y={420} width={300} height={120} rx={10} fill="#555" /><circle cx={760} cy={480} r={20} fill="#333" /><circle cx={940} cy={480} r={20} fill="#333" />
    <g transform="translate(850 420)">
      <path d="M-80 0 q0 -90 160 0 l-10 90 h-140 z" fill="#c8443a" /><path d="M80 10 q50 -30 40 40" stroke="#c8443a" strokeWidth={14} fill="none" /><rect x={-20} y={-100} width={40} height={16} fill="#333" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${-30 + i * 30} -100 q10 -24 0 -48`} stroke="#eee" strokeWidth={6} fill="none" opacity={0.7} transform={`translate(0 ${-((frame * 2 + i * 15) % 45)})`} />)}
    </g>
    <text x={960} y={1000} textAnchor="middle" fontSize={52} fontWeight={700} fill="#c8443a">«Ысык чайнекке тийбе!»</text>
  </Room>
);
const WinterBirds: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#dfe9f3" />
    <Hills y={760} color="#f7fbff" />
    <House x={1400} y={760} s={3} />
    <Tree x={300} y={900} frame={frame} s={1.2} leaf="#eef4f8" />
    {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={noise(i) * 1920} cy={(noise(i + 3) * 1080 + frame * (1 + noise(i + 7))) % 1080} r={4} fill="#fff" />)}
    <KidFigure x={760} y={840} girl frame={frame} s={1.1} arm={-50} />
    {[0, 1, 2, 3, 4].map((i) => {
      const p = Math.min(1, t * 2 - i * 0.15);
      if (p <= 0) return null;
      const x = 1200 - easeInOut(p) * (300 + i * 40), y = 500 + easeInOut(p) * (420 - (i % 2) * 20) - Math.sin(p * Math.PI) * 120;
      return <g key={i} transform={`translate(${x} ${y})`}><ellipse rx={22} ry={16} fill="#7a5a3a" /><circle cx={16} cy={-10} r={10} fill="#7a5a3a" /><path d="M26 -10 l10 2 l-10 4z" fill="#e7a33b" /><path d={`M-10 -8 q-10 ${-10 + Math.sin(frame / 3 + i) * 10} -20 0`} stroke="#7a5a3a" strokeWidth={5} fill="none" /></g>;
    })}
    {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={820 + noise(i + 20) * 160} cy={950 + noise(i + 30) * 30} r={4} fill="#d9a21b" />)}
  </g>
);
const Garage: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#e9e4da" />
    <rect y={760} width={1920} height={320} fill="#9c9c9c" />
    <path d="M0 760 L0 200 L1920 200 L1920 760" fill="#cfc8ba" />
    {Array.from({ length: 12 }).map((_, i) => {
      const x = 200 + ((i * 200 + t * 400) % 2400) - 300, s = 1 - i * 0.02;
      return <g key={i} transform={`translate(${x} 700) scale(${s})`}><path d="M-100 0 L-90 -40 L-50 -70 L50 -70 L90 -40 L100 0 Z" fill={["#c8443a", "#1f3b57", "#2a7f5a", "#d9a21b"][i % 4]} /><circle cx={-55} cy={0} r={18} fill="#222" /><circle cx={55} cy={0} r={18} fill="#222" /></g>;
    })}
    <text x={960} y={140} textAnchor="middle" fontSize={54} fontWeight={700} fill="#1f3b57">Машиналардын аягы жок… «Бул меники!»</text>
  </g>
);
const BrightPath: React.FC<P> = ({ frame, t }) => {
  const p = easeInOut(t);
  return (
    <g>
      <rect width={1920} height={1080} fill="#fff6dc" />
      <Sun x={1500} y={240} r={90} frame={frame} />
      <path d="M0 720 Q400 540 800 700 T1920 620 L1920 1080 L0 1080 Z" fill="#9bcf8a" />
      <path d="M0 1080 C400 900 500 760 1000 720 S1500 640 1920 560 L1920 700 C1500 760 1300 820 1000 880 S500 1000 0 1080 Z" fill="#ffe9a8" />
      {[1500, 1650, 1800].map((x, i) => <Tree key={i} x={x} y={620 + i * 10} s={1} frame={frame} fruit="#d9342b" />)}
      <Figure x={200 + p * 1300} y={1020 - p * 420} h={260 - p * 80} color="#2a7f5a" headwear="cap" walk={Math.sin(frame / 5)} />
    </g>
  );
};
const Oven: React.FC<P> = ({ frame, t }) => {
  const inOven = t > 0.3 && t < 0.7;
  const baked = t >= 0.7;
  return (
    <Room frame={frame}>
      <rect x={560} y={360} width={800} height={440} rx={16} fill="#555" />
      <rect x={640} y={440} width={640} height={280} rx={10} fill={inOven ? "#ff9f3b" : "#222"} />
      {inOven ? [0, 1, 2, 3].map((i) => <path key={i} d={`M${700 + i * 150} 720 q30 -${60 + Math.sin(frame / 3 + i) * 30} 60 0 z`} fill="#ffcd3b" />) : null}
      <g transform={`translate(${t < 0.3 ? 400 + t * 1800 : baked ? 960 + (t - 0.7) * 1400 : 960} ${t < 0.3 || baked ? 760 : 620})`}>
        <path d="M-90 0 q90 -90 180 0 l0 30 h-180 z" fill={baked ? "#d9892f" : "#f6e9d2"} />
        {baked ? [0, 1, 2].map((i) => <path key={i} d={`M${-50 + i * 50} -40 q10 -20 0 -40`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.6} transform={`translate(0 ${-((frame * 1.5 + i * 15) % 40)})`} />) : null}
      </g>
      <text x={960} y={200} textAnchor="middle" fontSize={50} fontWeight={700} fill="#1f3b57">{t < 0.3 ? "камыр" : baked ? "бышкан нан!" : "мештин ичинде…"}</text>
    </Room>
  );
};

// ---- lessons 006 / 007 (Studio VID-003) -------------------------------------------------------------------------
// Hot summer road: the air above the asphalt shimmers (the ustaz's image for things our eyes cannot catch).
const Mirage: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#ffe7b0" />
    <Sun x={1600} y={170} r={95} frame={frame} />
    <Hills y={560} color="#c9b46a" />
    <path d="M760 560 L1160 560 L1920 1080 L0 1080 Z" fill="#5d5f66" />
    {[0, 1, 2, 3, 4].map((i) => { const y = 600 + ((i * 110 + frame * 3) % 520); const w = 8 + (y - 560) * 0.05; return <rect key={i} x={960 - w / 2} y={y} width={w} height={36 + (y - 560) * 0.08} fill="#f2f2f2" />; })}
    {Array.from({ length: 9 }).map((_, i) => (
      <path key={i} d={`M${700 - i * 40} ${600 + i * 14} q 60 ${-10 - 8 * Math.sin(frame / 6 + i)} 120 0 t 120 0 t 120 0 t 120 0 t 120 0`}
        stroke="#dff3ff" strokeWidth={6} fill="none" opacity={0.25 + 0.25 * Math.sin(frame / 7 + i)} />
    ))}
    <rect x={720} y={590} width={480} height={60} fill="#bfe3f7" opacity={0.25 + 0.15 * Math.sin(frame / 9)} />
    <text x={960} y={110} textAnchor="middle" fontSize={50} fontWeight={700} fill="#8a6240" opacity={easeOut(t * 3)}>көзгө илинбеген нерселер да бар</text>
  </g>
);
// Small class of 15 vs a hall of 1500 — every head raises a question mark.
const Hall: React.FC<P> = ({ frame, t }) => {
  const big = easeInOut(Math.max(0, Math.min(1, (t - 0.35) * 2.5)));
  const n = big > 0 ? 300 : 15;
  return (
    <g>
      <rect width={1920} height={1080} fill={big > 0 ? "#e9dcc2" : "#f5ead7"} />
      <rect x={160} y={80} width={1600} height={170} rx={14} fill="#8a6240" opacity={0.25} />
      <text x={960} y={190} textAnchor="middle" fontSize={64} fontWeight={700} fill="#1f3b57">{big > 0 ? "1500 адам → көп суроо" : "15 адам → 10 суроо"}</text>
      {Array.from({ length: n }).map((_, i) => {
        const cols = big > 0 ? 30 : 5, sx = big > 0 ? 58 : 230, sy = big > 0 ? 70 : 170;
        const x = 960 - ((cols - 1) * sx) / 2 + (i % cols) * sx, y = (big > 0 ? 330 : 420) + Math.floor(i / cols) * sy;
        const s = big > 0 ? 0.32 : 1;
        const q = (Math.sin(frame / 10 + i * 1.7) + 1) / 2;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`} opacity={big > 0 ? big : 1 - Math.min(1, (t - 0.3) * 6)}>
            <circle cy={-40} r={34} fill={["#e4b48c", "#f0c9a8", "#d8a57c"][i % 3]} /><path d="M-50 40 q50 -60 100 0 v40 h-100 z" fill={["#3a7bd5", "#e46a8a", "#2a7f5a", "#d9a21b"][i % 4]} />
            <text y={-90 - q * 14} textAnchor="middle" fontSize={56} fontWeight={700} fill="#c8443a" opacity={0.4 + q * 0.6}>?</text>
          </g>
        );
      })}
    </g>
  );
};
// Sun, moon and planets, each swimming in its own orbit (Анбия, 33).
const Orbits: React.FC<P> = ({ frame }) => (
  <g>
    <rect width={1920} height={1080} fill={NIGHT} />
    {Array.from({ length: 90 }).map((_, i) => <circle key={i} cx={noise(i) * 1920} cy={noise(i + 50) * 1080} r={1 + noise(i + 7) * 2} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(frame / 30 + i))} />)}
    <g transform="translate(960 520)">
      {[170, 260, 360, 470].map((r, i) => <ellipse key={r} rx={r} ry={r * 0.42} fill="none" stroke="#5f7fb8" strokeWidth={2} strokeDasharray="6 10" />)}
      <circle r={78} fill="#ffd34d" /><circle r={110} fill="#ffe08a" opacity={0.25} />
      {[170, 260, 360, 470].map((r, i) => { const a = frame / (40 + i * 25) + i * 1.3; return <circle key={r} cx={Math.cos(a) * r} cy={Math.sin(a) * r * 0.42} r={[16, 22, 26, 34][i]} fill={["#c97b4a", "#e3b26c", "#4f9fd8", "#d9a25b"][i]} />; })}
      {(() => { const a = frame / 40 + 1.3, ex = Math.cos(a) * 360, ey = Math.sin(a) * 360 * 0.42, b = frame / 9; return <circle cx={ex + Math.cos(b) * 52} cy={ey + Math.sin(b) * 22} r={9} fill="#eeeeee" />; })()}
    </g>
    <text x={960} y={90} textAnchor="middle" fontSize={48} fontWeight={700} fill="#ffe08a">«Ай да, күн да өз орбитасында сүзүп жүрөт»</text>
  </g>
);
// Taif: a small town between two mountains; a soft light in the sky (no angel is depicted).
const Taif: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#f6d9a8" />
    <circle cx={960} cy={220} r={160 + 20 * Math.sin(frame / 25)} fill="#fff7de" opacity={0.6 * easeOut(t * 2)} />
    <path d="M0 1080 L0 420 L520 140 L860 700 L860 1080 Z" fill="#a9876a" /><path d="M1920 1080 L1920 420 L1400 140 L1060 700 L1060 1080 Z" fill="#a9876a" />
    <path d="M0 1080 L0 560 L420 300 L780 760 L780 1080 Z" fill="#8f6f55" /><path d="M1920 1080 L1920 560 L1500 300 L1140 760 L1140 1080 Z" fill="#8f6f55" />
    {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`translate(${820 + (i % 3) * 120} ${840 + Math.floor(i / 3) * 90})`}><rect x={-45} y={-60} width={90} height={60} fill="#efe0c4" /><rect x={-12} y={-34} width={24} height={34} fill="#8a6240" /></g>)}
    {[0, 1, 2].map((i) => <path key={i} d={`M${860 + i * 90} 760 q10 -40 0 -80`} stroke="#5f8f4a" strokeWidth={10} fill="none" />)}
    <path d="M760 1080 C820 980 900 960 960 940" stroke="#d9c7a8" strokeWidth={30} fill="none" />
    <text x={960} y={120} textAnchor="middle" fontSize={50} fontWeight={700} fill="#1f3b57">Таиф</text>
  </g>
);
// Mecca: a town in the valley, then a big heart — forgiveness (no people).
const Mecca: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#fbe8c8" />
    <Sun x={1650} y={180} frame={frame} />
    <path d="M0 760 L300 420 L640 760 L980 380 L1360 760 L1700 460 L1920 700 L1920 1080 L0 1080 Z" fill="#b98f6a" />
    <rect y={820} width={1920} height={260} fill="#e9d3ad" />
    {Array.from({ length: 12 }).map((_, i) => <g key={i} transform={`translate(${180 + i * 140} ${860 + (i % 2) * 30})`}><rect x={-50} y={-70} width={100} height={70} fill="#f6ead2" /><rect x={-14} y={-40} width={28} height={40} fill="#8a6240" /></g>)}
    <g transform={`translate(960 ${520 - easeOut(t * 2) * 60}) scale(${easeOut((t - 0.25) * 2.5) * (1 + 0.04 * Math.sin(frame / 8))})`}>
      <path d="M0 60 C-110 -20 -150 -110 -80 -150 C-40 -170 -10 -150 0 -120 C10 -150 40 -170 80 -150 C150 -110 110 -20 0 60 Z" fill="#e46a8a" />
    </g>
    <text x={960} y={760} textAnchor="middle" fontSize={56} fontWeight={700} fill="#1f3b57" opacity={easeOut((t - 0.35) * 3)}>КЕЧИРИМ</text>
  </g>
);
// Sadaqa jariya: a school, a mosque, a bridge and a tree appear; little figures use them.
const Sadaqa: React.FC<P> = ({ frame, t }) => {
  const a = (i: number) => easeOut(t * 5 - i * 0.9);
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} />
      <Sun x={1700} y={150} frame={frame} /><Cloud x={400} y={140} frame={frame} />
      <Hills y={700} />
      <path d="M0 960 C500 900 1200 1000 1920 930 L1920 1080 L0 1080 Z" fill={WATER} />
      <g opacity={a(0)} transform={`translate(330 ${760 + (1 - a(0)) * 40})`}><rect x={-160} y={-170} width={320} height={170} fill="#f3e7d3" /><path d="M-180 -170 L0 -260 L180 -170 Z" fill={ROOF} />{[-100, 0, 100].map((x) => <rect key={x} x={x - 25} y={-130} width={50} height={50} fill="#9ad1f0" />)}<text y={-200} textAnchor="middle" fontSize={34} fontWeight={700} fill="#fff">мектеп</text></g>
      <g opacity={a(1)} transform={`translate(780 ${760 + (1 - a(1)) * 40})`}><rect x={-120} y={-160} width={240} height={160} fill="#fdfaf2" /><path d="M-90 -160 Q0 -290 90 -160 Z" fill="#2a7f5a" /><rect x={140} y={-300} width={34} height={300} fill="#fdfaf2" /><path d="M140 -300 L157 -340 L174 -300 Z" fill="#2a7f5a" /><path d="M-24 0 v-70 q24 -30 48 0 v70 z" fill="#8a6240" /></g>
      <g opacity={a(2)}><path d="M1050 940 Q1290 820 1530 940" stroke="#8a6240" strokeWidth={26} fill="none" />{[1110, 1200, 1290, 1380, 1470].map((x) => <rect key={x} x={x - 6} y={870 - Math.abs(x - 1290) * 0.35} width={12} height={70} fill="#8a6240" />)}</g>
      <g opacity={a(3)}><Tree x={1700} y={820} s={1.4} frame={frame} fruit="#d9342b" /></g>
      {t > 0.7 ? [0, 1, 2].map((i) => <Figure key={i} x={((frame * 2 + i * 300) % 1700) + 100} y={1000} h={150} color={["#3a7bd5", "#e46a8a", "#2a7f5a"][i]} walk={Math.sin(frame / 5 + i)} />) : null}
      <text x={960} y={120} textAnchor="middle" fontSize={56} fontWeight={700} fill="#1f3b57">САДАКА ЖАРИЯ — сообу токтобойт</text>
    </g>
  );
};
// Phone battery draining to 5 %, then the charger plugs in and it fills to 100 %.
const Battery: React.FC<P> = ({ frame, t }) => {
  const charge = t < 0.45 ? 1 - easeInOut(t / 0.45) * 0.95 : 0.05 + easeInOut((t - 0.55) / 0.45) * 0.95;
  const plugged = t >= 0.5;
  const col = charge < 0.2 ? "#c8443a" : charge < 0.5 ? "#d9a21b" : "#2a7f5a";
  return (
    <g>
      <rect width={1920} height={1080} fill="#eef4f8" />
      <rect x={760} y={170} width={400} height={740} rx={60} fill="#222" /><rect x={790} y={220} width={340} height={640} rx={26} fill="#0f1b3d" />
      <rect x={860} y={330} width={200} height={400} rx={18} fill="none" stroke="#fff" strokeWidth={10} /><rect x={920} y={300} width={80} height={30} rx={6} fill="#fff" />
      <rect x={872} y={342 + 376 * (1 - charge)} width={176} height={376 * charge} rx={10} fill={col} />
      <text x={960} y={810} textAnchor="middle" fontSize={64} fontWeight={700} fill="#fff">{Math.round(charge * 100)}%</text>
      {plugged ? <g opacity={easeOut((t - 0.5) * 6)}><path d={`M960 1080 L960 ${930 + 10 * Math.sin(frame / 6)}`} stroke="#555" strokeWidth={18} /><rect x={930} y={900} width={60} height={50} rx={8} fill="#777" />
        <path d="M990 480 L940 560 L975 560 L930 640 L1010 540 L970 540 Z" fill="#ffd34d" opacity={0.6 + 0.4 * Math.sin(frame / 4)} /></g> : null}
      <text x={420} y={540} textAnchor="middle" fontSize={50} fontWeight={700} fill="#1f3b57">ЫЙМАН</text>
      {plugged ? ["илим", "намаз", "зикир", "Куран"].map((w, i) => <text key={w} x={1480} y={380 + i * 110} textAnchor="middle" fontSize={50} fontWeight={700} fill="#2a7f5a" opacity={easeOut((t - 0.55) * 8 - i)}>{w} ⚡</text>) : null}
    </g>
  );
};
// A chess board whose pieces move by themselves — grandmasters see many moves ahead.
const Chess: React.FC<P> = ({ frame, t }) => {
  const sq = 96, ox = 576, oy = 150;
  const knight = { x: 1 + Math.min(2, Math.floor(t * 6)) , y: 7 - Math.min(2, Math.floor(t * 6)) * 2 };
  return (
    <g>
      <rect width={1920} height={1080} fill="#3c2f26" />
      {Array.from({ length: 64 }).map((_, i) => <rect key={i} x={ox + (i % 8) * sq} y={oy + Math.floor(i / 8) * sq} width={sq} height={sq} fill={(i + Math.floor(i / 8)) % 2 ? "#a57a52" : "#f0d9b5"} />)}
      {[[0, 0], [7, 0], [3, 0], [4, 0]].map(([x, y], i) => <circle key={i} cx={ox + x * sq + 50} cy={oy + y * sq + 50} r={32} fill="#222" />)}
      {[[0, 7], [7, 7], [4, 7]].map(([x, y], i) => <circle key={i} cx={ox + x * sq + 50} cy={oy + y * sq + 50} r={32} fill="#fafafa" stroke="#999" strokeWidth={3} />)}
      <g transform={`translate(${ox + knight.x * sq + 50} ${oy + knight.y * sq + 50})`}><path d="M-26 34 h52 v-12 h-8 c4 -30 -6 -54 -30 -60 l-14 10 l4 10 l-14 12 l8 10 l14 -8 c-4 10 -10 20 -12 28 h-8 z" fill="#fafafa" stroke="#555" strokeWidth={3} /></g>
      {[0, 1, 2].map((i) => <path key={i} d={`M${ox + 150 + i * 200} ${oy + 650 - i * 200} q 80 -60 ${120} -${160}`} stroke="#ffd34d" strokeWidth={5} strokeDasharray="10 10" fill="none" opacity={0.5 + 0.5 * Math.sin(frame / 6 + i)} />)}
      <text x={960} y={95} textAnchor="middle" fontSize={46} fontWeight={700} fill="#ffe08a">гроссмейстер көп жүрүштү алдын ала көрөт</text>
    </g>
  );
};
// A baby on a rug examines a toy by tasting it — learning starts from the first days.
const Baby: React.FC<P> = ({ frame }) => (
  <Room frame={frame}>
    <ellipse cx={760} cy={840} rx={420} ry={90} fill="#c8443a" opacity={0.85} /><ellipse cx={760} cy={840} rx={360} ry={70} fill="none" stroke="#f2b32a" strokeWidth={8} />
    <g transform="translate(760 720)">
      <ellipse cy={80} rx={110} ry={80} fill="#fdf6e3" />
      <circle cy={-40} r={78} fill="#f0c9a8" /><path d="M-60 -80 q60 -50 120 0" fill="#7a4f2a" />
      <circle cx={-26} cy={-46} r={7} fill="#2b1d14" /><circle cx={26} cy={-46} r={7} fill="#2b1d14" />
      <g transform={`translate(0 ${-10 + Math.sin(frame / 6) * 6})`}><rect x={-36} y={-20} width={72} height={40} rx={20} fill="#3a7bd5" /><circle cx={-36} r={22} fill="#d9a21b" /><circle cx={36} r={22} fill="#2a7f5a" /></g>
      <path d="M-90 40 q-40 -40 -30 -80" stroke="#f0c9a8" strokeWidth={30} fill="none" strokeLinecap="round" /><path d="M90 40 q40 -40 30 -80" stroke="#f0c9a8" strokeWidth={30} fill="none" strokeLinecap="round" />
    </g>
    <text x={760} y={480} textAnchor="middle" fontSize={64} fontWeight={700} fill="#c8443a">«Бул эмне экен?»</text>
  </Room>
);
// Four holy books on a shelf light up one by one (no people).
const Books: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#f5ead7" />
    <rect x={260} y={700} width={1400} height={34} fill="#8a6240" /><rect x={260} y={734} width={1400} height={20} fill="#6b4a2e" />
    {["Тоорат", "Забур", "Инжил", "Куран"].map((name, i) => {
      const on = easeOut(t * 5 - i);
      return (
        <g key={name} transform={`translate(${420 + i * 360} 700)`}>
          <circle cy={-200} r={170} fill="#ffe08a" opacity={0.35 * on * (0.8 + 0.2 * Math.sin(frame / 9 + i))} />
          <rect x={-90} y={-380} width={180} height={380} rx={14} fill={["#8a4fa3", "#1f3b57", "#c8443a", "#2a7f5a"][i]} />
          <rect x={-70} y={-340} width={140} height={10} fill="#f2b32a" /><rect x={-70} y={-40} width={140} height={10} fill="#f2b32a" />
          <text y={70} textAnchor="middle" fontSize={50} fontWeight={700} fill="#1f3b57" opacity={0.3 + 0.7 * on}>{name}</text>
        </g>
      );
    })}
    <text x={960} y={180} textAnchor="middle" fontSize={56} fontWeight={700} fill="#1f3b57">Төрт ыйык китеп</text>
  </g>
);
// Bektur pats his old bicycle and smiles — contentment (канаат).
const Bike: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} />
    <Sun x={1650} y={170} frame={frame} /><Cloud x={300} y={150} frame={frame} />
    <rect y={760} width={1920} height={320} fill={GRASS} />
    <g transform="translate(1060 780)">
      {[-170, 170].map((x) => <g key={x} transform={`translate(${x} 0) rotate(${frame * 0.5})`}><circle r={110} fill="none" stroke="#333" strokeWidth={14} />{[0, 60, 120].map((a) => <line key={a} x1={-100} x2={100} transform={`rotate(${a})`} stroke="#999" strokeWidth={4} />)}</g>)}
      <path d="M-170 0 L-40 -150 L130 -150 L170 0 M-40 -150 L20 0 L130 -150 M120 -180 L150 -230 M-60 -170 h60" stroke="#2a7f5a" strokeWidth={14} fill="none" strokeLinecap="round" />
    </g>
    <KidFigure x={700} y={700} frame={frame} arm={-60 + Math.sin(frame / 8) * 15} />
    <text x={960} y={260} textAnchor="middle" fontSize={60} fontWeight={700} fill="#2a7f5a" opacity={easeOut(t * 3)}>«Меники да жакшы! Алхамдулиллах!»</text>
  </g>
);
// Birds beat both wings and climb into the sky — two kinds of knowledge (захир + батын).
const Wings: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY_DEEP} />
    <Sun x={1600} y={180} frame={frame} /><Cloud x={500} y={260} frame={frame} speed={0.8} /><Cloud x={1300} y={420} s={0.8} frame={frame} speed={0.6} />
    <Mountains y={760} />
    {[0, 1, 2].map((i) => {
      const x = 300 + i * 420 + t * 500, y = 760 - t * 420 - i * 60, w = Math.sin(frame / 4 + i) * 40;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${1.6 - i * 0.3})`}>
          <path d={`M0 0 C-40 ${-30 - w} -90 ${-20 - w} -120 ${10 - w * 0.6} C-80 0 -40 10 0 10 Z`} fill="#fff" />
          <path d={`M0 0 C40 ${-30 - w} 90 ${-20 - w} 120 ${10 - w * 0.6} C80 0 40 10 0 10 Z`} fill="#fff" />
          <ellipse cx={0} cy={6} rx={22} ry={14} fill="#f2f2f2" /><path d="M20 4 l14 4 l-14 4 z" fill="#f2b32a" />
        </g>
      );
    })}
    <text x={480} y={110} textAnchor="middle" fontSize={54} fontWeight={700} fill="#fff">захир илим</text>
    <text x={1440} y={110} textAnchor="middle" fontSize={54} fontWeight={700} fill="#fff">батын илим</text>
  </g>
);
// A child reflects on a hill under the open sky (тафаккур).
const HillThink: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={t < 0.5 ? SKY : "#253a6b"} />
    {t >= 0.5 ? Array.from({ length: 70 }).map((_, i) => <circle key={i} cx={noise(i) * 1920} cy={noise(i + 30) * 620} r={1.5 + noise(i + 3) * 2} fill="#fff" opacity={easeOut((t - 0.5) * 4) * (0.5 + 0.5 * Math.sin(frame / 20 + i))} />) : <Sun x={1500} y={200} frame={frame} />}
    <Mountains y={600} />
    <path d="M0 1080 L0 860 Q600 700 1200 860 T1920 900 L1920 1080 Z" fill={t < 0.5 ? GRASS : "#2f5a3a"} />
    <KidFigure x={760} y={790} frame={frame} s={0.9} />
    <text x={760} y={600} textAnchor="middle" fontSize={64} fontWeight={700} fill={t < 0.5 ? "#1f3b57" : "#ffe08a"}>{t < 0.5 ? "ойлонуу…" : "Субханаллах!"}</text>
  </g>
);

// ---- lessons 008 / 009 (Studio VID-004) ----
const Stars: React.FC<{ frame: number; n?: number; h?: number }> = ({ frame, n = 90, h = 1080 }) => (
  <g>{Array.from({ length: n }).map((_, i) => <circle key={i} cx={noise(i + 11) * 1920} cy={noise(i + 61) * h} r={1 + noise(i + 7) * 2.4} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(frame / 25 + i))} />)}</g>
);
const Caption89: React.FC<{ y?: number; text: string; color?: string; o?: number; size?: number }> = ({ y = 130, text, color = "#1f3b57", o = 1, size = 58 }) => (
  <text x={960} y={y} textAnchor="middle" fontSize={size} fontWeight={700} fill={color} opacity={o} stroke="rgba(255,255,255,0.55)" strokeWidth={color === "#fff" || color === "#ffe08a" ? 0 : 6} paintOrder="stroke">{text}</text>
);
// A junkyard in a storm: scrap flies up and falls back as scrap — no aeroplane appears by itself.
const JunkStorm: React.FC<P> = ({ frame, t }) => {
  const storm = Math.sin(Math.min(1, t * 1.25) * Math.PI);
  return (
    <g>
      <rect width={1920} height={1080} fill={Kaz(storm, 0, 1) > 0.5 ? "#8e9aa8" : SKY} />
      <rect width={1920} height={1080} fill="#5d6b7a" opacity={storm * 0.6} />
      <Cloud x={300} y={160} frame={frame} speed={1 + storm * 6} /><Cloud x={1300} y={240} s={1.2} frame={frame} speed={1 + storm * 5} />
      <path d="M0 860 Q500 800 960 840 T1920 830 L1920 1080 L0 1080 Z" fill="#a08f78" />
      <path d="M520 860 Q760 700 1000 760 Q1240 690 1420 860 Z" fill="#7c6f60" />
      {Array.from({ length: 26 }).map((_, i) => {
        const a = frame / (12 + (i % 5)) + i;
        const lift = storm * (120 + noise(i + 3) * 360);
        const x = 560 + noise(i) * 820 + Math.cos(a) * storm * 160, y = 800 - lift + Math.sin(a) * storm * 60;
        const kind = i % 4;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a * 40 * storm + i * 30})`}>
            {kind === 0 ? <rect x={-30} y={-10} width={60} height={20} fill="#6b6f75" /> : kind === 1 ? <circle r={22} fill="none" stroke="#5a4b3a" strokeWidth={8} />
              : kind === 2 ? <path d="M-40 0 q20 -30 40 0 t40 0" stroke="#b46a2e" strokeWidth={6} fill="none" /> : <rect x={-18} y={-26} width={36} height={52} rx={6} fill="#9aa3ad" />}
          </g>
        );
      })}
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${((frame * 18 + i * 500) % 2400) - 300} ${300 + i * 120} q120 -40 240 0`} stroke="#fff" strokeWidth={6} fill="none" opacity={storm * 0.7} />)}
      <Caption89 text={t < 0.75 ? "бороон…" : "самолет пайда болдубу? ЖОК!"} o={t < 0.75 ? storm : easeOut((t - 0.75) * 6)} color={t < 0.75 ? "#fff" : "#c8443a"} />
    </g>
  );
};
// The heart keeps beating while the child sleeps; cells glow.
const HeartBody: React.FC<P> = ({ frame, t }) => {
  const beat = 1 + 0.08 * Math.max(0, Math.sin(frame / 4.5)) ** 8 * 4;
  return (
    <g>
      <rect width={1920} height={1080} fill="#1f2d4d" />
      <Stars frame={frame} n={40} h={500} />
      <rect x={260} y={640} width={720} height={70} rx={20} fill="#8a6240" /><rect x={260} y={600} width={700} height={60} rx={24} fill="#e9eef6" />
      <ellipse cx={330} cy={590} rx={80} ry={40} fill="#fff" />
      <g transform="translate(520 560)"><path d="M-160 20 q160 -60 420 0 l0 40 h-420 z" fill="#3a7bd5" /><ellipse cx={-200} cy={10} rx={58} ry={52} fill="#e4b48c" /><path d="M-250 -10 q50 -60 100 0 z" fill="#2b1d14" /><text x={-130} y={-80} fontSize={44} fill="#cfe0ff">z z z</text></g>
      <g transform={`translate(1380 520) scale(${beat * 2.2})`}><path d="M0 60 C-110 -20 -150 -110 -80 -150 C-40 -170 -10 -150 0 -120 C10 -150 40 -170 80 -150 C150 -110 110 -20 0 60 Z" fill="#e0475b" /></g>
      <path d={`M1080 860 h120 l30 -60 l40 120 l30 -60 h${Math.min(1, t * 2) * 300}`} stroke="#6fe08a" strokeWidth={8} fill="none" />
      {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={1180 + noise(i) * 400} cy={280 + noise(i + 5) * 480} r={14 + noise(i + 9) * 12} fill="#ffb3c1" opacity={0.35 + 0.3 * Math.sin(frame / 9 + i)} />)}
      <Caption89 y={120} text="жүрөк — тыным албайт" color="#ffe08a" />
    </g>
  );
};
// A phone whose programs appear one by one.
const PhoneApps: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#eef4f8" />
    <rect x={720} y={110} width={480} height={880} rx={60} fill="#222" /><rect x={750} y={170} width={420} height={760} rx={24} fill="#0f1b3d" />
    {Array.from({ length: 16 }).map((_, i) => {
      const a = easeOut(t * 5 - i * 0.22);
      const cols = ["#e46a8a", "#3a7bd5", "#2a7f5a", "#d9a21b", "#8a4fa3", "#c8443a", "#4aa3df", "#f08a3c"];
      return <rect key={i} x={785 + (i % 4) * 98} y={220 + Math.floor(i / 4) * 140} width={74} height={74} rx={18} fill={cols[i % 8]} opacity={a} transform={`translate(0 ${(1 - a) * 30})`} />;
    })}
    <text x={360} y={470} textAnchor="middle" fontSize={54} fontWeight={700} fill="#1f3b57">программалар</text>
    <text x={360} y={550} textAnchor="middle" fontSize={44} fill="#1f3b57">ким жазган?</text>
    <text x={1560} y={500} textAnchor="middle" fontSize={64} fontWeight={700} fill="#2a7f5a" opacity={easeOut((t - 0.6) * 4)}>уста бар!</text>
  </g>
);
// Earth near the Sun burns, far away freezes, in its place — life.
const EarthSun: React.FC<P> = ({ frame, t }) => {
  const d = t < 0.3 ? Kaz(t / 0.3, 0, -1) : t < 0.6 ? Kaz((t - 0.3) / 0.3, -1, 1) : Kaz((t - 0.6) / 0.25, 1, 0);
  const x = 1100 + d * 380;
  const hot = Math.max(0, -d), cold = Math.max(0, d);
  return (
    <g>
      <rect width={1920} height={1080} fill={NIGHT} />
      <Stars frame={frame} />
      <circle cx={180} cy={540} r={330} fill="#ffb13b" opacity={0.3} /><circle cx={180} cy={540} r={270} fill="#ffd34d" />
      <ellipse cx={180} cy={540} rx={1300} ry={300} fill="none" stroke="#5f7fb8" strokeWidth={2} strokeDasharray="8 12" />
      <g transform={`translate(${x} 540)`}>
        <circle r={120} fill="#3d8fd6" />
        <path d="M-90 -30 q40 -50 90 -20 q30 30 0 70 q-50 30 -90 -10 z" fill="#5fb55a" /><path d="M30 -100 q50 10 60 50 q-20 30 -50 10 z" fill="#5fb55a" />
        <circle r={120} fill="#e0472b" opacity={hot * 0.75} /><circle r={120} fill="#eaf6ff" opacity={cold * 0.85} />
      </g>
      <Caption89 y={150} color="#fff" text={hot > 0.5 ? "жакын — күйүп кетет" : cold > 0.5 ? "алыс — тоңуп калат" : "дал ушул жерде — жашоо бар ✓"} />
    </g>
  );
};
// Mecca at night: the Kaaba under the stars (no idols, no people's faces).
const KaabaNight: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#14234a" />
    <Stars frame={frame} n={110} h={620} />
    <circle cx={1580} cy={180} r={60} fill="#fff6d0" /><circle cx={1605} cy={165} r={56} fill="#14234a" />
    <path d="M0 720 L260 460 L520 720 L860 420 L1200 720 L1520 480 L1920 700 L1920 1080 L0 1080 Z" fill="#2b3557" />
    <rect y={800} width={1920} height={280} fill="#3a3f5a" />
    <ellipse cx={960} cy={900} rx={700} ry={110} fill="#c9c3b5" />
    <g transform={`translate(960 ${880 - easeOut(t * 3) * 10})`}>
      <path d="M-170 0 L-170 -300 L150 -320 L210 -290 L210 20 L150 30 Z" fill="#111" />
      <path d="M150 -320 L210 -290 L210 20 L150 30 Z" fill="#000" />
      <path d="M-170 -230 L150 -248 L210 -222 L210 -200 L150 -226 L-170 -208 Z" fill="#d4a93a" />
      <rect x={-40} y={-120} width={70} height={110} fill="#c9981f" />
    </g>
    {Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={260 + i * 200} cy={760} r={6} fill="#ffe08a" opacity={0.5 + 0.5 * Math.sin(frame / 12 + i)} />)}
    <Caption89 y={130} color="#ffe08a" text="Мекке · Кааба" o={easeOut(t * 4)} />
  </g>
);
// Hot desert, a heavy stone on the sand; the words «Ахад! Ахад!» rise (Bilal himself is not drawn).
const DesertStone: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#ffe2a8" />
    <circle cx={1500} cy={200} r={170} fill="#ffcf4d" opacity={0.5 + 0.1 * Math.sin(frame / 6)} /><circle cx={1500} cy={200} r={120} fill="#ffb92e" />
    {[0, 1, 2].map((i) => <path key={i} d={`M0 ${560 + i * 30} ${Array.from({ length: 12 }).map((_, k) => `q80 ${Math.sin(frame / 8 + k + i) * 8} 160 0`).join(" ")}`} stroke="#fff3d6" strokeWidth={4} fill="none" opacity={0.6} />)}
    <path d="M0 700 Q480 620 960 690 T1920 670 L1920 1080 L0 1080 Z" fill="#e8b96a" />
    <path d="M0 820 Q600 760 1200 830 T1920 800 L1920 1080 L0 1080 Z" fill="#d9a554" />
    <g transform="translate(860 860)"><path d="M-230 30 Q-260 -110 -120 -170 Q40 -220 170 -150 Q260 -80 220 30 Z" fill="#8c8478" /><path d="M-150 -120 q60 -40 140 -20" stroke="#a89f92" strokeWidth={12} fill="none" /><ellipse cy={36} rx={260} ry={26} fill="#b98a46" /></g>
    {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={((noise(i) * 2200 + frame * (4 + noise(i + 2) * 5)) % 2100) - 100} cy={760 + noise(i + 4) * 280} r={3} fill="#f6d79a" />)}
    {["АХАД!", "АХАД!"].map((w, i) => <text key={i} x={760 + i * 300} y={480 - easeOut((t - 0.68) * 4 - i * 0.6) * 120} textAnchor="middle" fontSize={92} fontWeight={800} fill="#2a7f5a" opacity={easeOut((t - 0.68) * 6 - i * 0.6)}>{w}</text>)}
    <Caption89 y={130} text="ыйман — таштан да бекем" o={easeOut((t - 0.85) * 7)} />
  </g>
);
// The rock mountain splits and a big grey she-camel comes out; faceless people watch.
const CamelRock: React.FC<P> = ({ frame, t }) => {
  const crack = easeOut((t - 0.42) * 5), out = easeInOut((t - 0.52) * 2.4);
  return (
    <g>
      <rect width={1920} height={1080} fill="#cfe6f5" />
      <Sun x={300} y={160} frame={frame} r={60} />
      <rect y={860} width={1920} height={220} fill="#d9b98a" />
      <g transform={`translate(${-crack * 60} 0)`}><path d="M560 860 L760 360 L960 300 L960 860 Z" fill="#8a7a6a" /></g>
      <g transform={`translate(${crack * 60} 0)`}><path d="M960 300 L1160 380 L1380 860 L960 860 Z" fill="#7a6a5a" /></g>
      {crack > 0 ? <path d={`M960 300 l-20 140 l30 120 l-25 160 l15 140`} stroke="#fff4c2" strokeWidth={10 * crack} fill="none" opacity={1 - out * 0.7} /> : null}
      {crack > 0 ? <circle cx={960} cy={620} r={200 * crack} fill="#fff4c2" opacity={0.35 * (1 - out)} /> : null}
      <g transform={`translate(${960 + out * 140} ${850 + Math.sin(frame / 6) * 2 * out}) scale(${0.45 + out * 0.75})`} opacity={out}>
        {/* she-camel, side view facing right: legs, body with one hump, long neck, head */}
        {[-150, -95, 70, 125].map((x, i) => <path key={i} d={`M${x} -150 L${x + 6} -20 L${x - 4} 0 h22 l-6 -20 L${x + 22} -150 Z`} fill="#cfc6b3" transform={`rotate(${Math.sin(frame / 7 + i) * 4 * out} ${x + 10} -150)`} />)}
        <path d="M-190 -170 Q-200 -250 -120 -265 Q-70 -350 0 -280 Q60 -250 150 -250 Q200 -240 190 -160 Q150 -120 -150 -130 Q-195 -135 -190 -170 Z" fill="#e2dccd" />
        <path d="M150 -240 Q200 -300 205 -380 Q210 -430 250 -440 L300 -430 Q320 -415 300 -395 L260 -392 Q250 -330 200 -200 Z" fill="#e2dccd" />
        <circle cx={268} cy={-424} r={5} fill="#333" /><path d="M240 -446 l-6 -18 l14 8 z" fill="#cfc6b3" />
        <path d="M-188 -175 q-30 30 -20 80" stroke="#cfc6b3" strokeWidth={10} fill="none" strokeLinecap="round" />
      </g>
      {[0, 1, 2, 3, 4].map((i) => <Figure key={i} x={180 + i * 90} y={1000} h={190} color={["#7a5c8a", "#5b7fa6", "#8a6240", "#2a7f5a", "#a65b5b"][i]} headwear={i % 2 ? "cap" : "none"} />)}
      {[0, 1, 2, 3].map((i) => <Figure key={`r${i}`} x={1500 + i * 100} y={1000} h={190} color={["#5b7fa6", "#8a6240", "#7a5c8a", "#2a7f5a"][i]} flip />)}
      <Caption89 y={120} text={out > 0.5 ? "Аллахтын белгиси — боз төө" : "«Таштан төө чыгарсаң…»"} />
    </g>
  );
};
// One boat, two rudders pulling two ways -> spins; one rudder -> sails straight.
const BoatRudders: React.FC<P> = ({ frame, t }) => {
  const two = t < 0.55;
  const spin = two ? Math.sin(frame / 10) * 35 : 0;
  const x = two ? 960 : 600 + easeInOut((t - 0.55) / 0.45) * 800;
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} />
      <Sun x={1650} y={170} frame={frame} /><Cloud x={500} y={200} frame={frame} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M-200 ${600 + i * 120} ${Array.from({ length: 12 }).map((_, k) => `q90 ${-30 + Math.sin(frame / 10 + k + i) * 10} 180 0`).join(" ")} L2200 1080 L-200 1080 Z`} fill={["#5aa9e0", "#4a99d0", "#3a89c0", "#2a79b0"][i]} />)}
      <g transform={`translate(${x} 640) rotate(${spin})`}>
        <path d="M-200 0 L200 0 L150 80 L-150 80 Z" fill="#a0522d" /><rect x={-8} y={-260} width={16} height={260} fill="#6b4a2e" />
        <path d="M8 -250 L170 -40 L8 -40 Z" fill="#fff" />
        <g transform={`rotate(${two ? 35 : 0} -190 50)`}><rect x={-260} y={40} width={80} height={14} fill="#6b4a2e" /></g>
        {two ? <g transform="rotate(-35 190 50)"><rect x={180} y={40} width={80} height={14} fill="#6b4a2e" /></g> : null}
      </g>
      <Caption89 y={130} text={two ? "эки руль — кайык айланып калды ✗" : "бир руль — түз жол ✓"} color={two ? "#c8443a" : "#2a7f5a"} />
    </g>
  );
};
// Light races towards the nearest star; the fastest rocket stays far behind.
const LightSpeed: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={NIGHT} />
    <Stars frame={frame} n={140} />
    <circle cx={1720} cy={520} r={70} fill="#fff1b0" opacity={0.4} /><circle cx={1720} cy={520} r={38} fill="#fff8d8" />
    <circle cx={180} cy={540} r={60} fill="#3d8fd6" /><path d="M140 520 q30 -30 60 -10 q20 30 -10 50 z" fill="#5fb55a" />
    <line x1={240} y1={540} x2={240 + easeInOut(t) * 1420} y2={540} stroke="#fff6b0" strokeWidth={10} strokeLinecap="round" />
    <circle cx={240 + easeInOut(t) * 1420} cy={540} r={18} fill="#fff" />
    <g transform={`translate(${260 + t * 60} 700) rotate(90)`}><path d="M0 -40 C18 -22 18 18 10 30 L-10 30 C-18 18 -18 -22 0 -40 Z" fill="#e8ecef" /><path d={`M-7 31 L0 ${48 + Math.sin(frame) * 6} L7 31 Z`} fill="#ffb13b" /></g>
    <text x={960} y={460} textAnchor="middle" fontSize={50} fontWeight={700} fill="#fff6b0">жарык: 300 000 км / секунд</text>
    <text x={960} y={800} textAnchor="middle" fontSize={44} fill="#cfe0ff">эң жакын жылдызга — 4 жылдан ашык</text>
    <text x={400} y={780} textAnchor="middle" fontSize={34} fill="#ffb13b">ракета — жай</text>
  </g>
);
// World map: dots light one by one (prophets sent to every nation), Mecca glows gold.
const WorldMap: React.FC<P & { caption?: string; noMecca?: boolean }> = ({ frame, t, caption = "ар бир элге — пайгамбар", noMecca }) => {
  const dots = [[300, 360], [420, 300], [520, 560], [700, 720], [880, 300], [950, 380], [1020, 470], [1080, 540], [1180, 320], [1300, 400], [1420, 330], [1500, 520], [1600, 640], [1000, 650], [1150, 760], [380, 460]];
  return (
    <g>
      <rect width={1920} height={1080} fill="#bfe3f7" />
      <path d="M180 260 q150 -80 330 -10 q60 120 -40 220 q-70 70 -40 150 q-80 30 -120 -60 q-120 -60 -130 -300 z" fill="#8cc07a" />
      <path d="M460 560 q90 10 120 120 q-10 160 -90 240 q-60 -100 -70 -220 z" fill="#8cc07a" />
      <path d="M820 240 q200 -60 420 -10 q300 -20 480 120 q40 150 -120 200 q-120 -20 -170 90 q-150 30 -240 -60 q-80 40 -100 180 q-110 40 -150 -100 q-60 -110 -120 -160 q-90 -60 0 -260 z" fill="#8cc07a" />
      <path d="M1560 760 q110 -20 160 60 q-40 70 -150 40 z" fill="#8cc07a" />
      {dots.map(([x, y], i) => { const a = easeOut(t * 3 - i * 0.12); return <g key={i} opacity={a}><circle cx={x} cy={y} r={22 * a} fill="#ffd34d" opacity={0.4} /><circle cx={x} cy={y} r={10} fill="#e8a21b" /></g>; })}
      <g transform="translate(1080 540)" opacity={noMecca ? 0 : easeOut((t - 0.5) * 4)}><circle r={46 + 6 * Math.sin(frame / 6)} fill="#ffd34d" opacity={0.5} /><rect x={-18} y={-18} width={36} height={36} fill="#111" /><rect x={-18} y={-10} width={36} height={6} fill="#d4a93a" />
        <text y={-60} textAnchor="middle" fontSize={40} fontWeight={700} fill="#1f3b57">Мекке</text></g>
      <Caption89 y={110} text={caption} />
    </g>
  );
};
// Mountain with rag-tied tree fades; a family raises their hands in dua under the open sky.
const MountainAsk: React.FC<P> = ({ frame, t }) => {
  const b = easeInOut((t - 0.4) * 2.5);
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} />
      <rect width={1920} height={1080} fill="#ffe7b0" opacity={b * 0.6} />
      <Sun x={1600} y={180} frame={frame} />
      <Mountains y={620} />
      <Hills y={820} />
      <g opacity={1 - b}>
        <Tree x={600} y={880} frame={frame} />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={540 + i * 26} y={760 + (i % 2) * 30} width={14} height={40 + Math.sin(frame / 8 + i) * 6} fill={["#c8443a", "#fff", "#3a7bd5", "#d9a21b", "#2a7f5a"][i]} />)}
        <text x={600} y={620} textAnchor="middle" fontSize={120} fontWeight={800} fill="#c8443a">✗</text>
      </g>
      <g opacity={b}>
        {[[1180, "#5b7fa6", "cap"], [1320, "#e46a8a", "scarf"], [1450, "#3a7bd5", "none"]].map(([x, c, h], i) => (
          <g key={i}><Figure x={x as number} y={980} h={i === 2 ? 170 : 240} color={c as string} headwear={h as "cap"} />
            <path d={`M${(x as number) - 30} ${980 - (i === 2 ? 130 : 180)} l-20 -50 M${(x as number) + 30} ${980 - (i === 2 ? 130 : 180)} l20 -50`} stroke={c as string} strokeWidth={14} strokeLinecap="round" /></g>
        ))}
        {Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={1320 + Math.cos(i) * 200} cy={500 - ((frame * 1.5 + i * 40) % 240)} r={6} fill="#fff" opacity={0.7} />)}
      </g>
      <Caption89 y={120} text={b > 0.5 ? "Сураганыбызды Аллахтан сурайбыз" : "тоо, таш жардам бере албайт"} />
    </g>
  );
};
// A balance: a mountain of gold vs a small glowing heart — the heart is heavier.
const ScaleHeart: React.FC<P> = ({ frame, t }) => {
  const tilt = easeInOut((t - 0.2) * 1.6) * 14;
  return (
    <g>
      <rect width={1920} height={1080} fill="#f6efe2" />
      <rect x={940} y={300} width={40} height={600} fill="#8a6240" /><rect x={760} y={880} width={400} height={50} rx={12} fill="#6b4a2e" />
      <g transform={`rotate(${tilt} 960 300)`}>
        <rect x={420} y={290} width={1080} height={20} rx={10} fill="#8a6240" />
        <g transform={`rotate(${-tilt} 480 300)`}><path d="M480 300 L340 560 M480 300 L620 560" stroke="#555" strokeWidth={4} /><path d="M310 560 h340 q-20 60 -170 60 q-150 0 -170 -60 z" fill="#c9981f" />
          {Array.from({ length: 12 }).map((_, i) => <ellipse key={i} cx={360 + (i % 6) * 48} cy={540 - Math.floor(i / 6) * 26} rx={26} ry={12} fill="#f2c84b" stroke="#c9981f" />)}</g>
        <g transform={`rotate(${-tilt} 1440 300)`}><path d="M1440 300 L1300 560 M1440 300 L1580 560" stroke="#555" strokeWidth={4} /><path d="M1270 560 h340 q-20 60 -170 60 q-150 0 -170 -60 z" fill="#c9981f" />
          <g transform={`translate(1440 520) scale(${0.5 + 0.03 * Math.sin(frame / 6)})`}><circle r={120} fill="#fff6b0" opacity={0.5} /><path d="M0 60 C-110 -20 -150 -110 -80 -150 C-40 -170 -10 -150 0 -120 C10 -150 40 -170 80 -150 C150 -110 110 -20 0 60 Z" fill="#e0475b" /></g></g>
      </g>
      <text x={480} y={760} textAnchor="middle" fontSize={48} fontWeight={700} fill="#8a6240">дүйнөнүн байлыгы × 2</text>
      <text x={1440} y={780} textAnchor="middle" fontSize={56} fontWeight={800} fill="#c8443a">ЫЙМАН</text>
    </g>
  );
};
// Days pass: the sun sets, the moon rises, the clock hands spin.
const DayCycle: React.FC<P> = ({ frame, t }) => {
  const ph = (t * 3) % 1, night = Math.sin(ph * Math.PI);
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><rect width={1920} height={1080} fill={NIGHT} opacity={night * 0.9} />
      <g opacity={night}><Stars frame={frame} n={60} h={600} /></g>
      <circle cx={200 + ph * 1520} cy={700 - Math.sin(ph * Math.PI) * 520} r={70} fill={night > 0.5 ? "#fff6d0" : "#ffd34d"} />
      <rect y={760} width={1920} height={320} fill="#9aa8b8" /><rect y={760} width={1920} height={320} fill="#1b2440" opacity={night * 0.6} />
      {[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><rect x={120 + i * 300} y={560 - (i % 3) * 60} width={200} height={260 + (i % 3) * 60} fill="#cdd6e0" />{[0, 1, 2].map((k) => <rect key={k} x={150 + i * 300 + k * 50} y={600 - (i % 3) * 60} width={30} height={40} fill={night > 0.5 ? "#ffe08a" : "#9ad1f0"} />)}</g>)}
      <g transform="translate(960 380)"><circle r={150} fill="#fff" stroke="#1f3b57" strokeWidth={12} />
        <line y2={-110} stroke="#1f3b57" strokeWidth={10} strokeLinecap="round" transform={`rotate(${t * 1080})`} />
        <line y2={-70} stroke="#c8443a" strokeWidth={14} strokeLinecap="round" transform={`rotate(${t * 90})`} /></g>
      <Caption89 y={110} text={["кечээ", "бүгүн", "эртең"][Math.min(2, Math.floor(t * 3))]} color={night > 0.5 ? "#fff" : "#1f3b57"} />
    </g>
  );
};
// A sand castle on the shore is washed away by a wave.
const SandCastle: React.FC<P> = ({ frame, t }) => {
  const wave = easeInOut((t - 0.35) * 2), gone = easeOut((t - 0.55) * 2.5);
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Sun x={1600} y={170} frame={frame} /><Cloud x={400} y={180} frame={frame} />
      <rect y={480} width={1920} height={200} fill="#3a89c0" />
      <rect y={660} width={1920} height={420} fill="#f0d9a0" />
      <g transform="translate(960 900)" opacity={1 - gone}>
        <g transform={`scale(1 ${1 - gone * 0.8})`}>
          <rect x={-220} y={-160} width={440} height={160} fill="#e2c07a" /><rect x={-260} y={-260} width={110} height={260} fill="#d9b66a" /><rect x={150} y={-260} width={110} height={260} fill="#d9b66a" />
          <rect x={-70} y={-300} width={140} height={140} fill="#d9b66a" />{[-260, -205, 150, 205, -70, -15, 40].map((x, i) => <rect key={i} x={x} y={i < 4 ? -290 : -330} width={40} height={32} fill="#d9b66a" />)}
          <rect x={-35} y={-90} width={70} height={90} rx={30} fill="#b9954f" /><path d="M0 -300 v-80 l60 20 l-60 20" stroke="#8a6240" strokeWidth={6} fill="#c8443a" />
        </g>
      </g>
      <path d={`M${-400 + wave * 2600} 680 q-200 -60 -400 0 q-300 120 -1400 120 L${-2200 + wave * 2600} 1080 L${-400 + wave * 2600} 1080 Z`} fill="#5aa9e0" opacity={0.92 * (1 - easeOut((t - 0.85) * 6))} />
      <Caption89 y={130} text={gone > 0.5 ? "бекер өткөн күн — жоголду" : "кумдан сепил…"} color={gone > 0.5 ? "#c8443a" : "#1f3b57"} />
    </g>
  );
};
// A family car drives through the mountains to a lake.
const FamilyCar: React.FC<P> = ({ frame, t }) => {
  const x = -300 + easeInOut(t) * 2400;
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Sun x={1650} y={160} frame={frame} /><Cloud x={300} y={160} frame={frame} />
      <Mountains y={600} />
      <ellipse cx={1400} cy={790} rx={420} ry={60} fill={WATER} />
      <rect y={860} width={1920} height={220} fill={GRASS} /><rect y={900} width={1920} height={70} fill="#5d6670" />
      {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={((i * 220 - frame * 3) % 2200 + 2200) % 2200 - 100} y={930} width={100} height={10} fill="#fff" />)}
      <g transform={`translate(${x} 900)`}>
        <path d="M-160 -20 L-150 -80 Q-120 -140 -40 -140 L70 -140 Q120 -140 150 -80 L190 -70 Q210 -60 210 -20 Z" fill="#c8443a" />
        <path d="M-120 -82 Q-100 -124 -40 -124 L-10 -124 L-10 -82 Z M10 -124 L60 -124 Q100 -124 125 -82 L10 -82 Z" fill="#bfe3f7" />
        <circle cx={-60 + 0} cy={-104} r={14} fill="#e9b98f" /><circle cx={40} cy={-104} r={14} fill="#f0c9a8" /><circle cx={90} cy={-98} r={10} fill="#e4b48c" />
        {[-90, 120].map((cx) => <g key={cx} transform={`translate(${cx} -12) rotate(${frame * 12})`}><circle r={34} fill="#222" /><rect x={-4} y={-26} width={8} height={52} fill="#888" /></g>)}
      </g>
      <Caption89 y={120} text="жакшы ниет менен — ар бир иш сооп" />
    </g>
  );
};
// Evening room: the grandfather tells his grandson his most important words; the boy listens closely.
const GrandpaWill: React.FC<P & { chest?: boolean }> = ({ frame, t, chest }) => (
  <g>
    <rect width={1920} height={1080} fill="#3b3550" />
    <rect x={1300} y={160} width={380} height={300} fill="#1c2540" stroke="#8a6240" strokeWidth={16} /><Stars frame={frame} n={14} h={0} />
    <circle cx={1560} cy={240} r={36} fill="#fff6d0" />
    <rect y={820} width={1920} height={260} fill="#6b4f3a" />
    <circle cx={1700} cy={620} r={160} fill="#ffcf7a" opacity={0.18 + 0.04 * Math.sin(frame / 5)} /><rect x={1680} y={640} width={40} height={180} fill="#8a6240" /><path d="M1640 560 h120 l-30 80 h-60 z" fill="#ffe2a0" />
    <rect x={200} y={640} width={820} height={70} rx={20} fill="#8a6240" /><rect x={200} y={590} width={820} height={70} rx={24} fill="#e9eef6" />
    <ellipse cx={290} cy={580} rx={90} ry={44} fill="#fff" />
    <g transform="translate(330 560)"><ellipse rx={58} ry={52} fill="#e4b48c" /><path d="M-40 20 q40 50 80 0 q-10 40 -40 46 q-30 -6 -40 -46 z" fill="#f2f2f2" /><path d="M-56 -20 q56 -60 112 0 z" fill="#fff" /></g>
    <path d="M400 560 q300 -40 600 20 l0 40 h-600 z" fill="#5b7fa6" />
    <g transform={`translate(1080 ${640 + Math.sin(frame / 20) * 3})`}><KidFigure x={0} y={0} s={1.1} frame={frame} /></g>
    {[0, 1, 2].map((i) => <path key={i} d={`M${460 + i * 40} 480 q30 -20 60 0`} stroke="#ffe08a" strokeWidth={5} fill="none" opacity={0.3 + 0.7 * Math.abs(Math.sin(frame / 10 + i))} />)}
    <g opacity={chest ? easeOut((t - 0.5) * 5) : 0} transform="translate(700 300)"><path d="M-90 40 q-10 -90 90 -100 q100 10 90 100 z" fill="#8c8478" /><rect x={-60} y={10} width={120} height={70} rx={8} fill="#a0522d" /><rect x={-60} y={10} width={120} height={20} fill="#d4a93a" /><circle r={20} cy={50} fill="#ffd34d" /></g>
    <Caption89 y={120} color="#ffe08a" text="«Балам, кулак сал…»" />
  </g>
);
// A girl prepares her lesson late, is tired but finishes; next day — «5».
const StudyNight: React.FC<P> = ({ frame, t }) => {
  const day = t > 0.62;
  return (
    <g>
      <rect width={1920} height={1080} fill={day ? "#fdf3df" : "#2f3555"} />
      <rect x={1300} y={150} width={420} height={320} fill={day ? "#bfe3f7" : "#1c2540"} stroke="#8a6240" strokeWidth={16} />
      {day ? <Sun x={1510} y={300} frame={frame} r={60} /> : <circle cx={1510} cy={280} r={40} fill="#fff6d0" />}
      <rect x={300} y={720} width={900} height={40} fill="#a57a52" /><rect x={340} y={760} width={30} height={320} fill="#8a6240" /><rect x={1130} y={760} width={30} height={320} fill="#8a6240" />
      {!day ? <g><path d="M980 560 l60 -100 l40 20 l-50 90 z" fill="#555" /><path d="M950 560 h140 l-20 60 h-100 z" fill="#ffe08a" /><circle cx={1020} cy={620} r={160} fill="#ffe08a" opacity={0.15} /></g> : null}
      <rect x={520} y={660} width={260} height={60} fill="#fff" /><path d="M650 660 v60" stroke="#ccc" strokeWidth={3} />
      <g transform={`translate(640 ${600 + (!day && Math.sin(frame / 30) > 0.6 ? 20 : 0)})`}><KidFigure x={0} y={0} girl s={1} frame={frame} happy={day || t > 0.45} /></g>
      {!day && t > 0.2 && t < 0.45 ? <text x={820} y={420} fontSize={56} fill="#cfe0ff">z z…</text> : null}
      {day ? <g transform={`translate(1500 720) scale(${easeOut((t - 0.62) * 5)})`}><rect x={-160} y={-120} width={320} height={240} rx={16} fill="#fff" stroke="#3a7bd5" strokeWidth={6} /><text y={60} textAnchor="middle" fontSize={180} fontWeight={800} fill="#c8443a">5</text>
        <path d={STAR_PATH} fill="#ffd34d" transform="translate(130 -110) scale(1.6)" /></g> : null}
      <Caption89 y={110} color={day ? "#2a7f5a" : "#fff"} text={day ? "сабыр → ийгилик!" : t > 0.45 ? "чыдап, бүтүрдү ✓" : "уйку келди…"} />
    </g>
  );
};
const STAR_PATH = "M0 -26 L7.6 -8.4 L26 -7 L12 5.6 L16.4 24 L0 14 L-16.4 24 L-12 5.6 L-26 -7 L-7.6 -8.4 Z";
// An old French house; calendar pages fly for thirty years (1965 → 1995 → 1997).
const OldHouse: React.FC<P> = ({ frame, t }) => {
  const year = Math.round(1965 + easeInOut(Math.max(0, Math.min(1, (t - 0.3) / 0.6))) * 32);
  return (
    <g>
      <rect width={1920} height={1080} fill="#cfe6f5" /><Cloud x={300} y={150} frame={frame} />
      <rect y={860} width={1920} height={220} fill="#c9c3b5" />
      <g transform="translate(560 860)"><rect x={-300} y={-460} width={600} height={460} fill="#efe2c8" /><path d="M-340 -460 L0 -620 L340 -460 Z" fill="#6a7d94" />
        {[-200, 0, 200].map((x) => [-380, -230].map((y) => <g key={`${x}${y}`}><rect x={x - 45} y={y} width={90} height={110} fill="#9ad1f0" stroke="#fff" strokeWidth={8} /><rect x={x - 55} y={y + 110} width={110} height={18} fill="#a65b5b" />{[0, 1, 2].map((k) => <circle key={k} cx={x - 30 + k * 30} cy={y + 106 - Math.abs(Math.sin(frame / 12 + k)) * 6} r={10} fill="#e46a8a" />)}</g>))}
        <rect x={-50} y={-120} width={100} height={120} fill="#7a4f2a" /></g>
      <g transform="translate(1400 480)"><rect x={-180} y={-200} width={360} height={400} rx={20} fill="#fff" stroke="#1f3b57" strokeWidth={6} /><rect x={-180} y={-200} width={360} height={90} rx={20} fill="#c8443a" />
        <text y={60} textAnchor="middle" fontSize={120} fontWeight={800} fill="#1f3b57">{year}</text></g>
      {Array.from({ length: 6 }).map((_, i) => { const p = ((frame / 40 + i / 6) % 1); return <rect key={i} x={1400 + p * 500} y={300 - p * 260 + i * 10} width={120} height={140} fill="#fff" stroke="#ccc" opacity={1 - p} transform={`rotate(${p * 90} ${1400 + p * 500} ${300 - p * 260})`} />; })}
      <Caption89 y={110} text={year < 1995 ? "нотариус күтөт… күтөт…" : "үйдү ала алган жок"} color={year < 1995 ? "#1f3b57" : "#c8443a"} />
    </g>
  );
};
// A car on a long road; two faceless people talk inside.
const TaxiRoad: React.FC<P> = ({ frame }) => (
  <g>
    <rect width={1920} height={1080} fill="#f7d9a8" /><Sun x={1600} y={300} frame={frame} r={90} />
    <path d="M0 640 L400 520 L760 600 L1200 500 L1920 620 L1920 1080 L0 1080 Z" fill="#b6a07a" />
    <path d="M760 640 L1160 640 L1920 1080 L0 1080 Z" fill="#5d6670" />
    {Array.from({ length: 6 }).map((_, i) => { const p = ((frame / 50 + i / 6) % 1); return <rect key={i} x={960 - 6 - p * 10} y={640 + p * p * 440} width={12 + p * 20} height={20 + p * 60} fill="#fff" />; })}
    <g transform={`translate(960 ${860 + Math.sin(frame / 4) * 3})`}>
      <path d="M-260 0 L-250 -120 Q-220 -200 -100 -200 L100 -200 Q220 -200 250 -120 L260 0 Z" fill="#e8c23a" />
      <path d="M-210 -120 Q-190 -180 -100 -180 L100 -180 Q190 -180 210 -120 Z" fill="#9ad1f0" />
      <circle cx={-80} cy={-140} r={32} fill="#3b4a5c" /><circle cx={80} cy={-140} r={32} fill="#7a5c8a" />
      <rect x={-260} y={-20} width={520} height={40} rx={10} fill="#333" /><rect x={-240} y={-60} width={70} height={30} rx={6} fill="#fff6b0" /><rect x={170} y={-60} width={70} height={30} rx={6} fill="#fff6b0" />
    </g>
    <g opacity={0.5 + 0.5 * Math.sin(frame / 15)}><path d="M1080 600 q60 -60 140 -40 q60 30 20 80 h-120 l-30 30 z" fill="#fff" /><text x={1160} y={630} textAnchor="middle" fontSize={44} fill="#1f3b57">?</text></g>
    <Caption89 y={120} text="сылык суроо — жакшы чакыруу" />
  </g>
);
// A man lures a runaway horse with an EMPTY nosebag (faceless figure).
const HorseBag: React.FC<P> = ({ frame, t }) => {
  const hx = 1700 - easeInOut(Math.min(1, t * 1.6)) * 600;
  return (
    <g>
      <rect width={1920} height={1080} fill="#fbe8c8" /><Sun x={300} y={180} frame={frame} />
      <path d="M0 700 Q600 640 1200 700 T1920 690 L1920 1080 L0 1080 Z" fill="#e9cf9a" />
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${200 + i * 230} 700)`}><rect x={-80} y={-120} width={160} height={120} fill="#f3e7d3" /><rect x={-20} y={-70} width={40} height={70} fill="#8a6240" /></g>)}
      <Figure x={760} y={900} h={260} color="#5b7fa6" headwear="cap" />
      <g transform={`translate(800 ${720 + Math.sin(frame / 6) * 10})`}><path d="M0 0 q-40 0 -50 60 q50 30 100 0 q-10 -60 -50 -60 z" fill="#c9a46a" /><path d="M-30 0 q30 -60 60 0" stroke="#8a6240" strokeWidth={6} fill="none" />
        <text x={0} y={46} textAnchor="middle" fontSize={26} fill="#6b4a2e" opacity={easeOut((t - 0.6) * 5)}>бош!</text></g>
      <g transform={`translate(${hx} 860) scale(-1 1)`}>
        <ellipse cx={0} cy={-120} rx={150} ry={70} fill="#8a5a3a" />
        {[-100, -60, 60, 100].map((x, i) => <rect key={x} x={x - 12} y={-80} width={24} height={150} fill="#7a4f2a" transform={`rotate(${Math.sin(frame / 3 + i) * 14 * (t < 0.62 ? 1 : 0)} ${x} -80)`} />)}
        <path d="M120 -150 l80 -110 q30 -20 50 10 l-20 40 l-60 80 z" fill="#8a5a3a" /><path d="M150 -220 q-40 30 -50 70" stroke="#3b2a1a" strokeWidth={14} fill="none" />
        <path d="M-150 -130 q-60 20 -60 90" stroke="#3b2a1a" strokeWidth={16} fill="none" />
      </g>
      <Caption89 y={120} text={t > 0.6 ? "торбо бош экен — алдады ✗" : "жылкыны чакырып жатат…"} color={t > 0.6 ? "#c8443a" : "#1f3b57"} />
    </g>
  );
};

// ---- lessons 010 / 011 (Studio VID-005): the attributes of Allah. Nothing here depicts Allah, prophets or angels:
// only nature, objects, faceless figures and the course's two children. ----
const Ground: React.FC<{ y?: number; c?: string }> = ({ y = 860, c = GRASS }) => <rect y={y} width={1920} height={1080 - y} fill={c} />;
// A tree on a hill with rags tied to it; the wind flutters them — and a red ✗: a tree gives nothing.
const RagTree: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} />
    <Sun x={1650} y={170} frame={frame} /><Cloud x={200} y={180} frame={frame} />
    <Mountains y={600} /><Hills y={800} />
    <Tree x={960} y={820} s={1.6} frame={frame} />
    {Array.from({ length: 9 }).map((_, i) => {
      const x = 860 + (i % 5) * 50, y = 560 + Math.floor(i / 5) * 70, w = Math.sin(frame / 6 + i) * 12;
      const cols = ["#e46a8a", "#ffffff", "#d9a21b", "#3a7bd5", "#c8443a"];
      return <path key={i} d={`M${x} ${y} q${10 + w} 30 ${4 + w * 1.6} 64 l14 -4 q${-4 + w} -30 -4 -60 z`} fill={cols[i % 5]} />;
    })}
    <g opacity={easeOut((t - 0.55) * 4)}><line x1={760} y1={420} x2={1160} y2={820} stroke="#c8443a" strokeWidth={26} strokeLinecap="round" /><line x1={1160} y1={420} x2={760} y2={820} stroke="#c8443a" strokeWidth={26} strokeLinecap="round" /></g>
    <Caption89 y={130} text={t < 0.55 ? "дарак тилекти орундата алабы?" : "ЖОК! Тилекти Аллахтан сурайбыз"} color={t < 0.55 ? "#1f3b57" : "#c8443a"} />
  </g>
);
// The sun crosses the sky and sets; the moon and the stars come out. Both move only by Allah's command.
const SunMoon: React.FC<P> = ({ frame, t }) => {
  const day = t < 0.55, a = day ? t / 0.55 : (t - 0.55) / 0.45;
  const sx = 200 + a * 1520, sy = 700 - Math.sin(a * Math.PI) * 520;
  return (
    <g>
      <rect width={1920} height={1080} fill={day ? SKY : NIGHT} />
      {!day ? <Stars frame={frame} n={100} h={700} /> : null}
      {day ? <Sun x={sx} y={sy} r={90} frame={frame} /> : <g><circle cx={sx} cy={sy} r={70} fill="#fff6d0" /><circle cx={sx + 28} cy={sy - 16} r={64} fill={NIGHT} /></g>}
      <Hills y={820} color={day ? GRASS : "#2d4a3a"} />
      <Caption89 y={130} text={day ? "Күн — Аллахтын буйругу менен жүрөт" : "Ай да — Аллахтын буйругу менен"} color={day ? "#1f3b57" : "#ffe08a"} />
    </g>
  );
};
// Rain on a field → wheat ripens → a loaf of bread: what looked bad (rain) brought good.
const RainBread: React.FC<P> = ({ frame, t }) => {
  const rain = t < 0.4, grow = easeOut((t - 0.3) * 2);
  return (
    <g>
      <rect width={1920} height={1080} fill={rain ? "#9fb6c8" : SKY} />
      {rain ? <><Cloud x={300} y={170} s={1.5} frame={frame} speed={0.2} /><Cloud x={1200} y={200} s={1.7} frame={frame} speed={0.2} />
        {Array.from({ length: 60 }).map((_, i) => { const x = noise(i) * 1920, y = ((frame * 18 + noise(i + 3) * 900) % 900) + 120; return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 30} stroke="#4f8fc0" strokeWidth={4} />; })}</> : <Sun x={1650} y={180} frame={frame} />}
      <Ground y={820} c="#a88a5a" />
      {Array.from({ length: 22 }).map((_, i) => { const x = 80 + i * 85, h = 40 + grow * 200; return <g key={i}><line x1={x} y1={830} x2={x} y2={830 - h} stroke="#c9a640" strokeWidth={6} /><ellipse cx={x} cy={830 - h} rx={10} ry={26 * Math.max(0.2, grow)} fill="#e0b84a" /></g>; })}
      <g opacity={easeOut((t - 0.75) * 5)} transform="translate(960 560)"><ellipse rx={190} ry={95} fill="#c98a3c" /><path d="M-130 -30 q30 -30 60 0 M-30 -40 q30 -30 60 0 M70 -30 q30 -30 60 0" stroke="#8a5a24" strokeWidth={8} fill="none" /></g>
      <Caption89 y={130} text={rain ? "жамгыр… сейилдей албай калдык" : t < 0.75 ? "жамгыр данды суугарды" : "дан → нан: жамгырда жакшылык бар экен"} />
    </g>
  );
};
// Ridwan pledge: a large tree in the desert, tents, joined hands as a sign of a promise (no faces).
const RidwanTree: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#f6d9a0" />
    <Sun x={1600} y={170} frame={frame} />
    <path d="M0 760 Q480 700 960 740 T1920 720 L1920 1080 L0 1080 Z" fill="#e2b874" />
    {[220, 420, 1480, 1680].map((x, i) => <path key={i} d={`M${x - 90} 800 L${x} 660 L${x + 90} 800 Z`} fill={i % 2 ? "#f3ede0" : "#e9dfc9"} stroke="#b89a6a" strokeWidth={4} />)}
    <rect x={930} y={460} width={60} height={320} rx={20} fill={TRUNK} />
    <g transform={`rotate(${Math.sin(frame / 50) * 1} 960 420)`}><ellipse cx={960} cy={400} rx={330} ry={150} fill={LEAF} /><ellipse cx={820} cy={460} rx={160} ry={90} fill="#5aa852" /><ellipse cx={1100} cy={460} rx={160} ry={90} fill="#5aa852" /></g>
    <g transform={`translate(560 640) scale(${1 + 0.05 * Math.sin(frame / 8)})`} opacity={easeOut(t * 3)}>
      <circle r={110} fill="#ffe08a" opacity={0.5} />
      <path d="M-120 10 q40 -40 90 -30 l40 10 q20 10 0 24 l-50 -4" fill="#e9b98f" stroke="#8a5a24" strokeWidth={4} />
      <path d="M120 10 q-40 -40 -90 -30 l-40 10 q-20 10 0 24 l50 -4" fill="#d9a878" stroke="#8a5a24" strokeWidth={4} />
    </g>
    <Caption89 y={130} text="Ридван биаты — убада жана ыраазычылык" />
  </g>
);
// The night sky: stars go out one by one; in the end a calm light — "everything perishes, Allah remains".
const StarsFade: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={NIGHT} />
    {Array.from({ length: 120 }).map((_, i) => { const off = noise(i + 40) * 0.8; const o = t < off ? 1 : Math.max(0, 1 - (t - off) * 8); return <circle key={i} cx={noise(i + 11) * 1920} cy={noise(i + 61) * 900} r={1.5 + noise(i + 7) * 3} fill="#fff" opacity={o * (0.5 + 0.5 * Math.abs(Math.sin(frame / 25 + i)))} />; })}
    <circle cx={960} cy={540} r={60 + t * 900} fill="#fff6d0" opacity={Math.max(0, (t - 0.75) * 1.6)} />
    <Caption89 y={150} text={t < 0.75 ? "жылдыздар да бир күнү өчөт…" : "Аллах — түбөлүк, Ал гана калат"} color="#ffe08a" />
  </g>
);
// An ant and one grain in a jar: after a year half the grain is left.
const AntGrain: React.FC<P> = ({ frame, t }) => {
  const half = t > 0.55;
  return (
    <g>
      <rect width={1920} height={1080} fill="#f3e7d3" />
      <rect y={820} width={1920} height={260} fill="#c9a77a" />
      <g transform="translate(960 560)">
        <path d="M-230 -260 h460 v40 q30 20 30 60 v360 q0 60 -60 60 h-340 q-60 0 -60 -60 v-360 q0 -40 30 -60 z" fill="#dff1fb" opacity={0.75} stroke="#8ab4cc" strokeWidth={8} />
        <rect x={-250} y={-300} width={500} height={50} rx={12} fill="#a57a52" opacity={easeOut(t * 4)} />
        <path d={half ? "M-60 170 a60 40 0 0 1 120 0 z" : "M-60 170 a60 40 0 0 1 120 0 a60 40 0 0 1 -120 0 z"} fill="#d9a21b" transform="translate(0 -10)" />
        <g transform={`translate(${-120 + Math.sin(frame / 10) * 40} 150)`}>
          <ellipse cx={-26} cy={0} rx={18} ry={14} fill="#2b2b2b" /><ellipse cx={4} cy={0} rx={14} ry={12} fill="#2b2b2b" /><circle cx={30} cy={-4} r={13} fill="#2b2b2b" />
          {[-20, 0, 18].map((x, i) => <path key={i} d={`M${x} 4 l${-10 + Math.sin(frame / 3 + i) * 4} 22 M${x} 4 l${10 - Math.sin(frame / 3 + i) * 4} 22`} stroke="#2b2b2b" strokeWidth={4} />)}
          <path d="M36 -14 q14 -24 26 -22 M30 -16 q6 -26 18 -28" stroke="#2b2b2b" strokeWidth={3} fill="none" />
        </g>
      </g>
      <Caption89 y={130} text={t < 0.3 ? "бир жылга — бир дан" : half ? "«Аллах мени унутпайт эле…» — жарымы калды" : "бир жыл өттү…"} />
    </g>
  );
};
// A whale rises in the deep sea surrounded by small fish: Allah feeds the smallest and the biggest.
const WhaleSea: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#1f5f8f" />
    <rect width={1920} height={300} fill="#3a8fc8" opacity={0.6} />
    {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${(i * 190 + frame * 2) % 2100 - 100} ${80 + (i % 3) * 30} q40 -20 80 0`} stroke="#bfe3f7" strokeWidth={4} fill="none" opacity={0.6} />)}
    <g transform={`translate(${Kaz(t, 400, 1100)} ${640 - Math.sin(t * Math.PI) * 120})`}>
      <path d="M-380 0 q120 -170 420 -120 q200 40 260 120 q-120 110 -380 100 q-220 -4 -300 -100 z" fill="#2c4766" />
      <path d="M-340 30 q160 70 520 40 q-140 80 -320 60 q-140 -20 -200 -100 z" fill="#c8d6e2" />
      <path d="M300 0 l140 -90 q-20 90 0 180 z" fill="#2c4766" transform={`rotate(${Math.sin(frame / 12) * 8} 300 0)`} />
      <circle cx={-260} cy={-30} r={10} fill="#fff" />
    </g>
    {Array.from({ length: 24 }).map((_, i) => { const x = (noise(i) * 1920 + frame * (2 + noise(i + 1) * 3)) % 2000, y = 300 + noise(i + 9) * 700; return <g key={i} transform={`translate(${x} ${y})`}><ellipse rx={20} ry={9} fill={["#ffd34d", "#e46a8a", "#7fd3c0"][i % 3]} /><path d="M-18 0 l-14 -10 v20 z" fill={["#ffd34d", "#e46a8a", "#7fd3c0"][i % 3]} /></g>; })}
    <Caption89 y={150} text="кичинекей балыктан чоң китке чейин — баарын Аллах тойгузат" color="#fff" size={50} />
  </g>
);
// A mother hugs her child (simple faceless figures), hearts multiply until they fill the sky.
const MotherHearts: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#fdeee6" />
    <rect y={820} width={1920} height={260} fill="#e8c9b0" />
    <Figure x={820} y={860} h={460} color="#c8443a" skin="#e9b98f" headwear="scarf" />
    <KidFigure x={1070} y={660} s={1.25} frame={frame} arm={-25} />
    <path d="M870 560 q100 40 150 90" stroke="#c8443a" strokeWidth={30} fill="none" strokeLinecap="round" />
    {Array.from({ length: 40 }).map((_, i) => { const show = t * 46 - i; if (show <= 0) return null; const s = Math.min(1, show) * (0.6 + noise(i) * 0.9); return <path key={i} transform={`translate(${noise(i + 3) * 1920} ${180 + noise(i + 8) * 460 - Math.sin(frame / 30 + i) * 10}) scale(${s})`} d="M0 30 C-55 -10 -75 -55 -40 -75 C-20 -85 -5 -75 0 -60 C5 -75 20 -85 40 -75 C75 -55 55 -10 0 30 Z" fill="#e0475b" opacity={0.7} />; })}
    <Caption89 y={130} text={t < 0.5 ? "апанын мээрими — абдан чоң" : "Аллахтын мээрими андан да чоң — чексиз"} />
  </g>
);
// An old village slowly turns into today's city; children walk to school.
const VillageCity: React.FC<P> = ({ frame, t }) => {
  const k = easeInOut(Math.min(1, t * 1.4));
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} />
      <Sun x={1700} y={160} frame={frame} />
      <Mountains y={560} />
      <Ground y={820} c={k > 0.5 ? "#9aa3ad" : GRASS} />
      {[160, 520, 880, 1240, 1600].map((x, i) => (
        <g key={i}>
          <g opacity={1 - k}><rect x={x - 90} y={680} width={180} height={140} fill={WALL} /><path d={`M${x - 110} 690 L${x} 600 L${x + 110} 690 Z`} fill={ROOF} /><rect x={x - 25} y={740} width={50} height={80} fill="#8a6240" /></g>
          <g opacity={k}><rect x={x - 100} y={820 - (260 + (i % 3) * 120)} width={200} height={260 + (i % 3) * 120} fill={["#7ea6c9", "#e2b874", "#b6c7d6"][i % 3]} />
            {Array.from({ length: 6 }).map((_, j) => <rect key={j} x={x - 70 + (j % 2) * 80} y={820 - (230 + (i % 3) * 120) + Math.floor(j / 2) * 70} width={60} height={40} fill="#eaf6ff" />)}</g>
        </g>
      ))}
      <rect y={880} width={1920} height={70} fill="#5a6068" opacity={k} />
      <g transform={`translate(${200 + t * 900} 0)`}><KidFigure x={0} y={860} s={0.6} frame={frame} /><KidFigure x={110} y={860} s={0.6} girl frame={frame} /></g>
      <Caption89 y={130} text={k < 0.5 ? "илгери: 1900-жылдар" : "бүгүн: сени Аллах дал ушул убакта жаратты"} />
    </g>
  );
};
// A mosque at night under the stars; the windows glow (Laylat al-Qadr / gatherings of dhikr).
const Mosque: React.FC<{ x: number; y: number; s?: number; glow?: number }> = ({ x, y, s = 1, glow = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-260} y={-220} width={520} height={220} fill="#e9e1cf" />
    <path d="M-150 -220 q150 -230 300 0 z" fill="#3a8f7a" /><rect x={-6} y={-470} width={12} height={40} fill="#d9a21b" /><circle cx={0} cy={-476} r={12} fill="#d9a21b" />
    {[-330, 330].map((mx, i) => <g key={i}><rect x={mx - 26} y={-420} width={52} height={420} fill="#e9e1cf" /><path d={`M${mx - 34} -420 L${mx} -500 L${mx + 34} -420 Z`} fill="#3a8f7a" /></g>)}
    {[-180, -60, 60, 180].map((wx, i) => <path key={i} d={`M${wx - 34} -40 v-100 q34 -50 68 0 v100 z`} fill="#ffd36b" opacity={0.5 + 0.5 * glow} />)}
  </g>
);
const NightMosque: React.FC<P & { cap?: string }> = ({ frame, t, cap }) => (
  <g>
    <rect width={1920} height={1080} fill="#14234a" />
    <Stars frame={frame} n={130} h={700} />
    <circle cx={1580} cy={170} r={60} fill="#fff6d0" /><circle cx={1606} cy={156} r={56} fill="#14234a" />
    <rect y={880} width={1920} height={200} fill="#1f2d4d" />
    <Mosque x={960} y={880} glow={0.6 + 0.4 * Math.sin(frame / 15)} />
    <circle cx={960} cy={720} r={400} fill="#ffe08a" opacity={0.08 + 0.05 * Math.sin(frame / 20)} />
    <Caption89 y={130} text={cap ?? "Кадр түнү — миң айдан жакшы"} color="#ffe08a" o={easeOut(t * 4)} />
  </g>
);
// Light rises from a gathering of remembrance up to the sky (people are small faceless figures).
const ZikrLight: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#14234a" />
    <Stars frame={frame} n={90} h={600} />
    {[0, 1, 2].map((i) => { const h = easeOut(t * 2 - i * 0.15); return <path key={i} d={`M${900 - i * 40} 880 L${700 - i * 160} ${880 - 860 * h} L${1220 + i * 160} ${880 - 860 * h} L${1020 + i * 40} 880 Z`} fill="#ffe08a" opacity={(0.22 - i * 0.05) * (0.8 + 0.2 * Math.sin(frame / 12 + i))} />; })}
    <rect y={860} width={1920} height={220} fill="#2b3557" />
    <ellipse cx={960} cy={900} rx={420} ry={60} fill="#3a8f7a" opacity={0.7} />
    {Array.from({ length: 9 }).map((_, i) => { const a = (i / 9) * Math.PI * 2; return <Figure key={i} x={960 + Math.cos(a) * 330} y={910 + Math.sin(a) * 40} h={150} color={["#5b7fa6", "#2a7f5a", "#a5683b"][i % 3]} headwear={i % 2 ? "cap" : "scarf"} />; })}
    <Caption89 y={130} text="Аллахты эскерген жыйынга периштелер келет" color="#ffe08a" />
  </g>
);
// The night side of the globe: lights come on one by one (mosques, homes) — people remember Allah.
const EarthLights: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={NIGHT} />
    <Stars frame={frame} />
    <g transform={`translate(960 600) rotate(${t * 20})`}>
      <circle r={380} fill="#1f4f7a" />
      <path d="M-260 -120 q80 -90 200 -40 q60 60 0 140 q-120 60 -200 -10 z M60 -260 q120 20 160 120 q-60 60 -140 20 z M80 80 q140 -40 220 60 q-60 140 -180 110 z" fill="#2d6a4a" />
      {Array.from({ length: 40 }).map((_, i) => { const a = noise(i) * Math.PI * 2, r = noise(i + 4) * 340; return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={5 + noise(i + 2) * 5} fill="#ffe08a" opacity={t * 44 > i ? 0.9 : 0} />; })}
    </g>
    <Caption89 y={130} text="«Мен силер билбегенди билем»" color="#ffe08a" />
  </g>
);
// Moving house: a small truck gets overloaded with boxes, a chair, a lamp…
const MovingTruck: React.FC<P> = ({ frame, t }) => {
  const n = Math.floor(t * 12);
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Cloud x={300} y={170} frame={frame} />
      <rect y={860} width={1920} height={220} fill="#9aa3ad" />
      <g transform={`translate(${t > 0.85 ? (t - 0.85) * 3000 : 0} 0)`}>
        <rect x={620} y={640} width={560} height={200} fill="#e46a3c" /><rect x={1180} y={700} width={200} height={140} rx={20} fill="#c8443a" /><rect x={1230} y={720} width={100} height={60} fill="#eaf6ff" />
        {[720, 1280].map((x, i) => <circle key={i} cx={x} cy={860} r={46} fill="#333" />)}
        {Array.from({ length: n }).map((_, i) => <rect key={i} x={640 + (i % 4) * 130} y={560 - Math.floor(i / 4) * 85} width={120} height={80} fill={["#c9a77a", "#b88a5a", "#a57a52"][i % 3]} stroke="#7a5a3a" strokeWidth={4} />)}
      </g>
      <Caption89 y={130} text="жашаш үчүн ушунча нерсеге муктажбыз!" />
    </g>
  );
};
// An endless library: shelves of books run into the distance.
const Library: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#f3e7d3" />
    {Array.from({ length: 6 }).map((_, r) => {
      const s = 1 - r * 0.12, y = 200 + r * 20, x0 = 960 - 900 * s;
      return (
        <g key={r} transform={`translate(${x0} ${y + r * 90}) scale(${s})`} opacity={1 - r * 0.12}>
          <rect width={1800} height={14} y={150} fill="#8a6240" />
          {Array.from({ length: 40 }).map((_, i) => <rect key={i} x={i * 45 + ((t * 600 * (r + 1)) % 45)} y={20 + (i % 3) * 8} width={36} height={130 - (i % 3) * 8} fill={["#3a7bd5", "#c8443a", "#2a7f5a", "#d9a21b", "#8a4fa3"][(i + r) % 5]} />)}
        </g>
      );
    })}
    <Caption89 y={130} text="миңдеген илим — баарынын Ээси Аллах" />
  </g>
);
// A street jam: many cars honk at once, sound waves mix.
const HonkStreet: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#cfe3f0" />
    {[200, 520, 840, 1160, 1480].map((x, i) => <rect key={i} x={x} y={260 + (i % 2) * 60} width={240} height={560} fill={["#b6c7d6", "#e2b874", "#a8b8c8"][i % 3]} />)}
    <rect y={760} width={1920} height={320} fill="#5a6068" />
    {Array.from({ length: 10 }).map((_, i) => { const x = 60 + i * 190, y = 820 + (i % 2) * 120; return (
      <g key={i} transform={`translate(${x} ${y})`}>
        <rect x={0} y={0} width={160} height={60} rx={14} fill={["#c8443a", "#3a7bd5", "#d9a21b", "#2a7f5a"][i % 4]} /><rect x={30} y={-34} width={100} height={40} rx={10} fill="#eaf6ff" />
        <circle cx={34} cy={62} r={18} fill="#222" /><circle cx={126} cy={62} r={18} fill="#222" />
        {[1, 2, 3].map((k) => <path key={k} d={`M80 ${-50 - k * 26} q30 -14 60 0`} stroke="#c8443a" strokeWidth={5} fill="none" opacity={(Math.sin(frame / 4 + i + k) + 1) / 2} />)}
      </g>); })}
    <Caption89 y={150} text={t < 0.6 ? "дүт-дүт-дүт! кайсынысы сигнал берди?" : "Аллах баарын бирдей угат"} color={t < 0.6 ? "#1f3b57" : "#2a7f5a"} />
  </g>
);
// Aizada whispers a prayer in bed at night; a little star of light rises to the sky.
const WhisperDua: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#1f2d4d" />
    <rect x={1260} y={160} width={420} height={340} rx={20} fill="#0f1b3d" stroke="#8a6240" strokeWidth={16} /><Stars frame={frame} n={20} h={300} />
    <circle cx={1520} cy={260} r={44} fill="#fff6d0" /><circle cx={1540} cy={248} r={40} fill="#0f1b3d" />
    <rect x={260} y={700} width={980} height={80} rx={20} fill="#8a6240" /><rect x={260} y={650} width={960} height={70} rx={26} fill="#e9eef6" />
    <ellipse cx={360} cy={640} rx={110} ry={46} fill="#fff" />
    <g transform="translate(400 610)"><ellipse rx={58} ry={62} fill="#f0c9a8" /><path d="M-62 -10 q62 -100 124 0 q6 -40 -10 -58 q-52 -40 -104 0 q-16 18 -10 58 z" fill="#fdf6e3" /><path d="M-14 26 q14 6 28 0" stroke="#8a3b3b" strokeWidth={4} fill="none" /></g>
    <path d="M560 640 q260 -60 600 0 v40 h-600 z" fill="#e46a8a" />
    <g transform="translate(560 560)"><circle cx={-20} cy={0} r={18} fill="#f0c9a8" /><circle cx={20} cy={0} r={18} fill="#f0c9a8" /></g>
    {[0, 1, 2].map((k) => { const p = ((t * 2 + k / 3) % 1); return <path key={k} transform={`translate(${560 + p * 700} ${520 - p * 380}) scale(${0.5 + p})`} d="M0 -20 L6 -6 L20 -5 L9 4 L12 20 L0 11 L-12 20 L-9 4 L-20 -5 L-6 -6 Z" fill="#ffe08a" opacity={1 - p} />; })}
    <Caption89 y={130} text="шыбыраган дубаны да Аллах угат" color="#ffe08a" />
  </g>
);
// Thick fog and darkness — and yet from the starry sky every corner is in view.
const FogNight: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#26324f" />
    <Stars frame={frame} n={70} h={420} />
    <Hills y={760} color="#2d4a3a" />
    {[300, 900, 1500].map((x, i) => <Tree key={i} x={x} y={860} s={0.9} frame={frame} leaf="#2f5a3a" />)}
    <rect x={1080} y={720} width={20} height={160} fill="#444" /><circle cx={1090} cy={712} r={22} fill="#ffe08a" opacity={0.6 + 0.4 * Math.sin(frame / 10)} />
    {Array.from({ length: 8 }).map((_, i) => <ellipse key={i} cx={((i * 320 + frame * (1 + i % 3)) % 2400) - 240} cy={640 + (i % 4) * 90} rx={420} ry={70} fill="#dfe6f0" opacity={0.35 * (1 - easeOut((t - 0.6) * 3))} />)}
    <Caption89 y={130} text={t < 0.6 ? "караңгы… туман…" : "Аллахка эч нерсе тоскоол эмес — Ал көрөт"} color="#ffe08a" />
  </g>
);
// A cross-section of soil: a seed in the dark splits, sends a root down and a green shoot up to the sun.
const SeedSoil: React.FC<P> = ({ frame, t }) => {
  const g = easeOut(t * 1.3);
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Sun x={1650} y={160} frame={frame} />
      <rect y={420} width={1920} height={660} fill="#6b4a2e" />
      <rect y={420} width={1920} height={40} fill={GRASS} />
      {Array.from({ length: 50 }).map((_, i) => <circle key={i} cx={noise(i) * 1920} cy={480 + noise(i + 5) * 580} r={3 + noise(i + 2) * 6} fill="#8a6a4a" />)}
      {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={noise(i + 30) * 1920 + Math.sin(frame / 20 + i) * 10} cy={700 + noise(i + 31) * 340} r={6} fill="#c9f0a4" opacity={0.6} />)}
      <ellipse cx={960} cy={760} rx={40} ry={26} fill="#d9a21b" />
      <path d={`M960 780 q-20 ${80 * g} 10 ${200 * g} M960 780 q30 ${60 * g} 60 ${150 * g}`} stroke="#f3e7d3" strokeWidth={6} fill="none" />
      <path d={`M960 740 L960 ${740 - 420 * g}`} stroke="#4e9a46" strokeWidth={12} />
      {g > 0.7 ? <><ellipse cx={920} cy={340} rx={50} ry={22} fill="#5fb55a" transform="rotate(-30 920 340)" /><ellipse cx={1000} cy={360} rx={50} ry={22} fill="#5fb55a" transform="rotate(30 1000 360)" /></> : null}
      <Caption89 y={140} text="жер астындагы урукту да Аллах көрүп турат" />
    </g>
  );
};
// Size of stars: the Sun shrinks to a dot next to giant stars.
const BigStars: React.FC<P> = ({ frame, t }) => {
  const z = Kaz(Math.min(1, t * 1.5), 1, 0.05);
  return (
    <g>
      <rect width={1920} height={1080} fill={NIGHT} /><Stars frame={frame} n={150} />
      <circle cx={1300} cy={560} r={2200 * (1 - z) + 40} fill="#ff8a3c" opacity={0.9} />
      <circle cx={1300} cy={560} r={2200 * (1 - z) + 40} fill="#ffd34d" opacity={0.25} />
      <g transform={`translate(380 560) scale(${z * 6 + 0.15})`}><circle r={60} fill="#ffd34d" /></g>
      <text x={380} y={680} textAnchor="middle" fontSize={40} fontWeight={700} fill="#ffe08a">Күн</text>
      <Caption89 y={130} text="күндөн миллион эсе чоң жылдыздарды да Аллах жараткан" color="#fff" size={50} />
    </g>
  );
};
// The socks story: a folded letter and a pair of socks on an old table; the letter unfolds.
const SocksLetter: React.FC<P> = ({ frame, t }) => {
  const o = easeOut((t - 0.4) * 3);
  return (
    <g>
      <rect width={1920} height={1080} fill="#f3e7d3" />
      <rect x={1380} y={140} width={360} height={300} fill="#bfe3f7" stroke="#8a6240" strokeWidth={14} />
      <path d="M1380 290 h360 M1560 140 v300" stroke="#8a6240" strokeWidth={8} />
      <rect x={260} y={700} width={1400} height={50} fill="#8a6240" /><rect x={320} y={750} width={40} height={300} fill="#6b4a2e" /><rect x={1560} y={750} width={40} height={300} fill="#6b4a2e" />
      {[0, 1].map((i) => <path key={i} d={`M${560 + i * 110} 540 v110 q0 40 40 40 h50 q24 0 24 -24 q0 -24 -24 -24 h-30 v-102 z`} fill="#c9d8e8" stroke="#7a8ea6" strokeWidth={5} />)}
      <g transform={`translate(1110 ${690 - o * 260})`}>
        <rect x={-200 * (0.3 + 0.7 * o)} y={-140 * o - 20} width={400 * (0.3 + 0.7 * o)} height={160 * o + 20} fill="#fffaf0" stroke="#c9b48a" strokeWidth={4} />
        {o > 0.7 ? <text y={-40} textAnchor="middle" fontSize={30} fontWeight={700} fill="#1f3b57">«Балам, көрдүңбү?</text> : null}
        {o > 0.7 ? <text y={0} textAnchor="middle" fontSize={30} fontWeight={700} fill="#1f3b57">Байпагымды да алып кете албадым»</text> : null}
      </g>
      <Caption89 y={130} text={o > 0.7 ? "мүлк калат — жакшы амал биз менен" : "атанын катында эмне жазылган?"} />
    </g>
  );
};
// A road forks: one way to a green garden, the other into a dark forest; a child steps towards the garden.
const ForkPath: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} /><Sun x={420} y={160} frame={frame} />
    <rect y={540} width={1920} height={540} fill={GRASS} />
    <rect x={0} y={420} width={760} height={160} fill="#2f4a36" />{[60, 200, 340, 480, 620].map((x, i) => <Tree key={i} x={x} y={600} s={0.8} frame={frame} leaf="#24402c" />)}
    {[1180, 1360, 1540, 1720].map((x, i) => <Tree key={i} x={x} y={600} s={0.8} frame={frame} leaf="#5fb55a" fruit="#e0475b" />)}
    <path d="M900 1080 L940 760 L620 600 L700 590 L960 720 L1260 590 L1340 600 L1000 760 L1060 1080 Z" fill="#e2c79a" />
    <g transform={`translate(${Kaz(t, 980, 1170)} ${Kaz(t, 960, 700)}) scale(${Kaz(t, 0.8, 0.45)})`}><KidFigure x={0} y={0} frame={frame} /></g>
    <Caption89 y={130} text="эки жол: шүгүр ✓ же нан көрлүк ✗ — тандоо бизде" />
  </g>
);
// A mountain at night under the stars with a staff (the story of Musa) — no person and no special "figure" of light.
const MountNight: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#1a2547" /><Stars frame={frame} n={140} h={650} />
    <path d="M200 1080 L820 360 L1000 470 L1180 300 L1720 1080 Z" fill="#5a4a5e" /><path d="M820 360 L900 450 L1000 470 L1080 400 L1180 300 L1110 520 L880 520 Z" fill="#6e5d72" />
    <g transform={`translate(1500 900) rotate(${-8 + Math.sin(frame / 40) * 2})`}><path d="M0 0 L0 -330 q0 -40 40 -40 q30 0 30 30" stroke="#a57a52" strokeWidth={20} fill="none" strokeLinecap="round" /></g>
    <Caption89 y={130} text="Аллах Муса (а.с.) менен сүйлөштү" color="#ffe08a" o={easeOut(t * 4)} />
  </g>
);
// The sea turns into ink and trees into pens; the writing never ends while the sea runs dry.
const InkSea: React.FC<P> = ({ frame, t }) => {
  const lvl = Kaz(Math.min(1, t * 1.2), 0, 1);
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} />
      <rect y={560 + lvl * 380} width={1920} height={520} fill="#1f2d6d" />
      {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${(i * 220 + frame * 3) % 2200 - 140} ${580 + lvl * 380} q50 -20 100 0`} stroke="#5a6ab0" strokeWidth={5} fill="none" />)}
      {Array.from({ length: 8 }).map((_, i) => <g key={i} transform={`translate(${140 + i * 230} 700) rotate(${30 + Math.sin(frame / 8 + i) * 10})`}><rect x={-10} y={-200} width={20} height={200} fill="#d9a21b" /><path d="M-10 0 L0 30 L10 0 Z" fill="#1f2d6d" /></g>)}
      <rect x={160} y={120} width={1600} height={260} rx={20} fill="#fffaf0" opacity={0.92} />
      {Array.from({ length: 4 }).map((_, r) => <path key={r} d={`M200 ${170 + r * 55} ${Array.from({ length: 30 }).map((_, k) => `q12 -14 24 0 t24 0`).join(" ")}`} stroke="#1f2d6d" strokeWidth={5} fill="none" strokeDasharray={1600} strokeDashoffset={1600 - ((t * 4 - r * 0.6 + 4) % 4) / 4 * 1600} />)}
      <Caption89 y={450} text={lvl > 0.7 ? "деңиз түгөндү — Аллахтын сөзү бүткөн жок" : "деңиз — сыя, дарактар — калем…"} color="#1f3b57" />
    </g>
  );
};
// A phone "account": every good deed adds a shining star.
const PhoneStars: React.FC<P> = ({ frame, t }) => {
  const n = Math.min(9, Math.floor(t * 11));
  return (
    <g>
      <rect width={1920} height={1080} fill="#eef4f8" />
      <rect x={1160} y={110} width={480} height={880} rx={60} fill="#222" /><rect x={1190} y={170} width={420} height={760} rx={24} fill="#0f1b3d" />
      <text x={1400} y={250} textAnchor="middle" fontSize={40} fontWeight={700} fill="#ffe08a">жакшы иштер</text>
      {Array.from({ length: n }).map((_, i) => <path key={i} transform={`translate(${1270 + (i % 3) * 130} ${360 + Math.floor(i / 3) * 170}) scale(${i === n - 1 ? 1.4 + 0.2 * Math.sin(frame / 3) : 1.4})`} d="M0 -26 L7.6 -8.4 L26 -7 L12 5.6 L16.4 24 L0 14 L-16.4 24 L-12 5.6 L-26 -7 L-7.6 -8.4 Z" fill="#f2b32a" />)}
      <g transform="translate(560 860)"><Figure x={-120} y={0} h={300} color="#8a6aa8" headwear="scarf" /><KidFigure x={120} y={-150} s={0.95} frame={frame} arm={-40 + Math.sin(frame / 10) * 6} /></g>
      <Caption89 y={130} text="ар бир жакшы иш — «жазылат»" />
    </g>
  );
};
// Bektur puts coins from his money box into a charity box; a star lights above it.
const CoinBox: React.FC<P & { cap?: string }> = ({ frame, t, cap }) => (
  <g>
    <rect width={1920} height={1080} fill="#f6efe1" />
    <rect y={820} width={1920} height={260} fill="#cfae84" />
    <KidFigure x={620} y={600} s={1.4} frame={frame} arm={-50} />
    <g transform="translate(1200 820)"><rect x={-160} y={-260} width={320} height={260} rx={16} fill="#2a7f5a" /><rect x={-60} y={-270} width={120} height={16} rx={6} fill="#123" /><text y={-110} textAnchor="middle" fontSize={44} fontWeight={700} fill="#fff">САДАКА</text></g>
    {[0, 1, 2].map((k) => { const p = ((t * 3 + k / 3) % 1); return <circle key={k} cx={Kaz(p, 760, 1200)} cy={560 - Math.sin(p * Math.PI) * 120 + p * 0} r={22} fill="#d9a21b" stroke="#a87a10" strokeWidth={4} opacity={p < 0.95 ? 1 : 0} />; })}
    <path transform={`translate(1200 460) scale(${1.6 + 0.2 * Math.sin(frame / 4)})`} d="M0 -26 L7.6 -8.4 L26 -7 L12 5.6 L16.4 24 L0 14 L-16.4 24 L-12 5.6 L-26 -7 L-7.6 -8.4 Z" fill="#f2b32a" opacity={easeOut(t * 3)} />
    <Caption89 y={130} text={cap ?? "жакшы ниет — сооп; аткарсак — дагы сооп"} />
  </g>
);
// A hospital door: the doctor sees a patient off (reward of this world: the surgeon's fee).
const Clinic: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#e9f2f7" />
    <rect x={560} y={160} width={800} height={700} fill="#fff" stroke="#b6c7d6" strokeWidth={8} />
    <rect x={860} y={200} width={200} height={70} rx={10} fill="#c8443a" /><path d="M960 210 v50 M935 235 h50" stroke="#fff" strokeWidth={14} />
    <rect x={820} y={480} width={280} height={380} fill="#b6c7d6" />
    <rect y={860} width={1920} height={220} fill="#cfd8de" />
    <Figure x={Kaz(t, 760, 700)} y={900} h={320} color="#ffffff" />
    <Figure x={Kaz(t, 1160, 1420)} y={900} h={300} color="#5b7fa6" walk={Math.sin(frame / 6)} />
    <Caption89 y={110} text="дарыгер эмгегинин акысын ушул дүйнөдө алды" />
  </g>
);

// ---- lessons 012 / 013 (Studio VID-006): faith as a connection with Allah; halal food and the straight path ----
// Allah, the prophets and the angels are never drawn: only children, faceless figures, nature and symbols.
const HEART_PATH = "M0 60 C-110 -20 -150 -110 -80 -150 C-40 -170 -10 -150 0 -120 C10 -150 40 -170 80 -150 C150 -110 110 -20 0 60 Z";
const Sparkle: React.FC<{ x: number; y: number; s?: number; o?: number; c?: string }> = ({ x, y, s = 1, o = 1, c = "#f2b32a" }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d={STAR_PATH} fill={c} opacity={o} />
);
// A comet passes far from the Earth; the Earth keeps turning calmly.
const Comet: React.FC<P> = ({ frame, t }) => {
  const cx = Kaz(t, -200, 2200), cy = Kaz(t, 140, 420);
  return (
    <g>
      <rect width={1920} height={1080} fill={NIGHT} /><Stars frame={frame} n={160} />
      <path d={`M${cx} ${cy} L${cx - 520} ${cy - 120} L${cx - 520} ${cy - 40} Z`} fill="#bfe3f7" opacity={0.35} />
      <circle cx={cx} cy={cy} r={26} fill="#eaf6ff" /><circle cx={cx} cy={cy} r={48} fill="#bfe3f7" opacity={0.35} />
      <g transform={`translate(960 860) rotate(${frame * 0.15})`}>
        <circle r={300} fill="#2f7fc8" />
        <path d="M-200 -100 q80 -90 200 -40 q60 60 0 140 q-120 60 -200 -10 z M60 -230 q120 20 150 110 q-60 60 -140 20 z M80 80 q120 -40 190 60 q-60 120 -160 90 z" fill="#5bb06a" />
      </g>
      <circle cx={960} cy={860} r={330} fill="none" stroke="#9fd0ff" strokeWidth={10} opacity={0.35 + 0.15 * Math.sin(frame / 10)} />
      <Caption89 y={130} text="ааламды кармап турган — Аллах" color="#ffe08a" />
    </g>
  );
};
// An iceberg: the camera dives under water — the small tip is 10, the hidden part is 90.
const Iceberg: React.FC<P> = ({ frame, t }) => {
  const dy = -easeInOut(Math.min(1, t * 1.4)) * 460;
  return (
    <g>
      <g transform={`translate(0 ${dy})`}>
        <rect width={1920} height={520} fill={SKY} /><Cloud x={300} y={150} frame={frame} /><Cloud x={1300} y={220} s={0.8} frame={frame} />
        <rect y={500} width={1920} height={1100} fill="#2f6fa8" />
        <rect y={500} width={1920} height={40} fill="#4f9fd8" />
        <path d="M800 500 L880 330 L960 380 L1040 300 L1120 500 Z" fill="#f2fbff" />
        <path d="M640 520 Q600 800 720 1050 Q960 1260 1220 1060 Q1360 820 1280 520 Z" fill="#cfeaf7" opacity={0.85} />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${((i * 420 + frame * 1.6) % 2100) - 100} ${512} q30 -10 60 0 q30 10 60 0`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.7} />)}
        <text x={1260} y={400} fontSize={86} fontWeight={800} fill="#1f3b57">10</text>
        <text x={960} y={860} textAnchor="middle" fontSize={150} fontWeight={800} fill="#1f3b57" opacity={easeOut(t * 2 - 0.5)}>90</text>
        <text x={960} y={960} textAnchor="middle" fontSize={50} fontWeight={700} fill="#1f3b57" opacity={easeOut(t * 2 - 0.7)}>жүрөк · акыл · сезим</text>
      </g>
      <Caption89 y={120} text="сыртыбыз — аз бөлүгү, ичибиз — чоң бөлүгү" color={t > 0.5 ? "#fff" : "#1f3b57"} size={52} />
    </g>
  );
};
// A child raises hands in prayer at night; warm light spreads from the heart.
const KidDua: React.FC<P & { cap?: string }> = ({ frame, t, cap }) => (
  <Room frame={frame} night>
    {[0, 1, 2].map((i) => <circle key={i} cx={640} cy={600} r={(80 + ((frame * 1.2 + i * 60) % 180)) * easeOut(t * 3)} fill="#ffe08a" opacity={0.25 * (1 - ((frame * 1.2 + i * 60) % 180) / 180)} />)}
    <rect x={440} y={760} width={400} height={30} rx={10} fill="#2a7f5a" />
    <KidFigure x={640} y={600} frame={frame} arm={-28} s={1.3} />
    <Caption89 y={130} text={cap ?? "Аллахты көрбөйбүз — бирок Ал угат"} color="#ffe08a" />
  </Room>
);
// A new phone makes the child happy for two or three days — then it lies on the table and the joy is gone.
const NewPhone: React.FC<P> = ({ frame, t }) => {
  const day = Math.min(3, 1 + Math.floor(t * 3.4));
  const later = t > 0.68;
  return (
    <Room frame={frame}>
      <rect x={300} y={640} width={720} height={40} rx={8} fill="#8a6240" /><rect x={340} y={680} width={30} height={120} fill="#8a6240" /><rect x={950} y={680} width={30} height={120} fill="#8a6240" />
      <KidFigure x={later ? 800 : 560} y={560} frame={frame} arm={later ? 0 : -70} happy={!later} s={1.1} />
      <g transform={later ? "translate(420 630) rotate(-80)" : `translate(560 540) rotate(${Math.sin(frame / 12) * 3})`}><rect x={-40} y={-10} width={80} height={130} rx={10} fill="#222" /><rect x={-32} y={0} width={64} height={110} rx={6} fill={later ? "#456" : "#6fd0ff"} /></g>
      <g transform="translate(1470 690)"><rect x={-110} y={-120} width={220} height={190} rx={10} fill="#fff" stroke="#c8443a" strokeWidth={8} /><rect x={-110} y={-120} width={220} height={46} fill="#c8443a" />
        <text y={40} textAnchor="middle" fontSize={96} fontWeight={800} fill="#1f3b57">{day}</text>
        {[0, 1].map((k) => { const p = (t * 3.4 + k * 0.5) % 1; return t < 0.68 ? <rect key={k} x={-100 + p * 300} y={-110 - p * 260} width={200} height={170} fill="#fff" opacity={1 - p} transform={`rotate(${p * 40})`} /> : null; })}</g>
      <Caption89 y={110} text={later ? "кубаныч кайра бош калды…" : `жаңы телефон! ${day}-күн`} />
    </Room>
  );
};
// Car → jeep → sports car → aeroplane: wishes never end.
const CarLadder: React.FC<P> = ({ frame, t }) => {
  const stage = Math.min(3, Math.floor(t * 4));
  const V = [
    <g key="c"><rect x={-150} y={-60} width={300} height={70} rx={18} fill="#3a7bd5" /><rect x={-90} y={-110} width={170} height={56} rx={14} fill="#9ad1f0" /><circle cx={-90} cy={14} r={30} fill="#333" /><circle cx={90} cy={14} r={30} fill="#333" /></g>,
    <g key="j"><rect x={-180} y={-90} width={360} height={110} rx={14} fill="#2a7f5a" /><rect x={-150} y={-150} width={270} height={66} rx={8} fill="#9ad1f0" /><circle cx={-110} cy={24} r={40} fill="#333" /><circle cx={110} cy={24} r={40} fill="#333" /></g>,
    <g key="f"><path d="M-220 0 q40 -70 160 -80 l120 -30 q100 20 160 80 q20 10 0 30 h-440 z" fill="#c8443a" /><circle cx={-130} cy={20} r={32} fill="#333" /><circle cx={130} cy={20} r={32} fill="#333" /></g>,
    <g key="p" transform="translate(0 -160)"><rect x={-260} y={-30} width={520} height={60} rx={30} fill="#eef2f6" /><path d="M-40 -20 L-140 -150 L-80 -150 L60 -20 Z M-40 20 L-140 150 L-80 150 L60 20 Z M200 -20 L260 -90 L280 -90 L260 -10 Z" fill="#b6c7d6" /></g>,
  ];
  const labels = ["машина", "джип", "спорт машина", "учак"];
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Cloud x={200} y={160} frame={frame} /><Cloud x={1200} y={240} s={0.8} frame={frame} />
      <rect y={820} width={1920} height={260} fill="#9aa3ad" /><rect y={930} width={1920} height={10} fill="#fff" opacity={0.7} />
      {[0, 1, 2, 3].map((i) => i <= stage ? <g key={i} transform={`translate(${260 + i * 460} ${800 - i * 40}) scale(${0.7 + i * 0.1})`} opacity={i === stage ? easeOut((t * 4 - i) * 3) : 0.45}>{V[i]}<text y={130} textAnchor="middle" fontSize={44} fontWeight={700} fill="#1f3b57">{labels[i]}</text></g> : null)}
      {[0, 1, 2].map((i) => i < stage ? <text key={i} x={490 + i * 460} y={700} fontSize={70} fontWeight={800} fill="#d9a21b">→</text> : null)}
      <Caption89 y={120} text={stage < 3 ? "дагы, дагы…" : "бакыт толбойт"} color={stage < 3 ? "#1f3b57" : "#c8443a"} />
    </g>
  );
};
// A big empty house: one lonely shadow sits in a corner; a plane passes the window.
const EmptyHouse: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#e8e0d2" />
    <rect y={820} width={1920} height={260} fill="#bfa98a" />
    <rect x={1080} y={150} width={620} height={440} rx={10} fill="#8a6240" /><rect x={1100} y={170} width={580} height={400} fill={SKY} />
    <g transform={`translate(${Kaz(t, 1040, 1760)} 300)`}><rect x={-80} y={-12} width={160} height={24} rx={12} fill="#fff" /><path d="M-20 -8 L-60 -60 L-36 -60 L24 -8 Z M-20 8 L-60 60 L-36 60 L24 8 Z" fill="#dfe6ee" /></g>
    <rect x={1390} y={170} width={10} height={400} fill="#8a6240" />
    <rect x={180} y={640} width={480} height={180} rx={20} fill="#a89070" opacity={0.7} />
    <g opacity={0.65}><Figure x={420} y={820} h={240} color="#4a5563" skin="#4a5563" /></g>
    <Caption89 y={120} text="баары бар — бирок жүрөк бош" />
  </g>
);
// A phone call: signal bars fill one by one, then the green "answer" lights up.
const PhoneCall: React.FC<P> = ({ frame, t }) => {
  const bars = Math.min(4, Math.floor(t * 6));
  const ans = t > 0.7;
  return (
    <g>
      <rect width={1920} height={1080} fill="#eef4f8" />
      <rect x={720} y={110} width={480} height={880} rx={60} fill="#222" /><rect x={750} y={170} width={420} height={760} rx={24} fill="#0f1b3d" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={860 + i * 60} y={420 - i * 50} width={40} height={60 + i * 50} rx={6} fill={i < bars ? "#6fe08a" : "#3a4a6a"} />)}
      <text x={960} y={300} textAnchor="middle" fontSize={44} fontWeight={700} fill="#cfe0ff">{ans ? "байланыш бар" : "гудок…"}</text>
      <g transform={`translate(960 680) scale(${ans ? 1 + 0.08 * Math.sin(frame / 4) : 0.9})`}><circle r={90} fill={ans ? "#2ecc71" : "#3a4a6a"} />
        <path d="M-40 -30 q-10 40 30 70 q40 30 60 10 l-14 -26 q-18 6 -34 -8 q-16 -16 -10 -34 z" fill="#fff" /></g>
      {ans ? [1, 2, 3].map((k) => <circle key={k} cx={960} cy={680} r={90 + ((frame * 2 + k * 40) % 120)} fill="none" stroke="#2ecc71" strokeWidth={6} opacity={1 - ((frame * 2 + k * 40) % 120) / 120} />) : null}
      <text x={360} y={560} textAnchor="middle" fontSize={52} fontWeight={700} fill="#1f3b57">дуба · намаз</text>
      <text x={1560} y={560} textAnchor="middle" fontSize={52} fontWeight={700} fill="#2a7f5a" opacity={ans ? easeOut((t - 0.7) * 6) : 0}>ЫЙМАН кирди</text>
      <Caption89 y={90} text="чалдык — жооп келди!" />
    </g>
  );
};
// A charger in the socket: no current — the battery stays red; current comes — it fills green.
const SocketCharge: React.FC<P> = ({ frame, t }) => {
  const on = t > 0.45;
  const charge = on ? 0.08 + easeInOut((t - 0.5) / 0.45) * 0.92 : 0.08;
  return (
    <g>
      <rect width={1920} height={1080} fill="#f3ebde" />
      <rect x={220} y={380} width={220} height={300} rx={30} fill="#fff" stroke="#b6c7d6" strokeWidth={8} /><circle cx={300} cy={530} r={16} fill="#555" /><circle cx={360} cy={530} r={16} fill="#555" />
      <path d="M400 530 C700 530 640 820 900 800 S1140 700 1260 700" stroke="#333" strokeWidth={14} fill="none" />
      {on ? [0, 1, 2, 3, 4].map((k) => { const p = ((frame / 40) + k / 5) % 1; return <circle key={k} cx={Kaz(p, 400, 1260)} cy={p < 0.5 ? Kaz(p * 2, 530, 800) : Kaz((p - 0.5) * 2, 800, 700)} r={12} fill="#ffd34d" />; }) : null}
      <rect x={1260} y={260} width={340} height={640} rx={50} fill="#222" /><rect x={1284} y={310} width={292} height={540} rx={20} fill="#0f1b3d" />
      <rect x={1350} y={420} width={160} height={300} rx={14} fill="none" stroke="#fff" strokeWidth={8} /><rect x={1400} y={398} width={60} height={22} rx={6} fill="#fff" />
      <rect x={1360} y={430 + 280 * (1 - charge)} width={140} height={280 * charge} rx={8} fill={charge < 0.3 ? "#c8443a" : "#2ecc71"} />
      <text x={1430} y={800} textAnchor="middle" fontSize={48} fontWeight={700} fill="#fff">{Math.round(charge * 100)}%</text>
      <text x={330} y={340} textAnchor="middle" fontSize={44} fontWeight={700} fill="#1f3b57">{on ? "ТОК ✓" : "ТОК ✗"}</text>
      <Caption89 y={120} text={on ? "жүрөк менен окулган намаз — ток келди" : "заряддагыч бар, бирок ток жок"} size={52} />
    </g>
  );
};
// The heart as a room: toys, phone and coins are put on side shelves; the centre opens with light.
const HeartRoom: React.FC<P> = ({ frame, t }) => {
  const p = easeInOut(Math.min(1, t * 1.6));
  const items: [string, number, number, number, number][] = [["#3a7bd5", 900, 520, 420, 420], ["#d9a21b", 1000, 600, 420, 560], ["#c8443a", 880, 640, 1500, 420], ["#2a7f5a", 1040, 480, 1500, 560], ["#8a4fa3", 960, 700, 420, 700]];
  return (
    <g>
      <rect width={1920} height={1080} fill="#fbe3e8" />
      <g transform="translate(960 640) scale(4)"><path d={HEART_PATH} fill="#fff" stroke="#e0475b" strokeWidth={4} /></g>
      <rect x={340} y={460} width={170} height={14} fill="#8a6240" /><rect x={340} y={600} width={170} height={14} fill="#8a6240" /><rect x={340} y={740} width={170} height={14} fill="#8a6240" />
      <rect x={1420} y={460} width={170} height={14} fill="#8a6240" /><rect x={1420} y={600} width={170} height={14} fill="#8a6240" />
      <circle cx={960} cy={560} r={150 * p} fill="#ffe08a" opacity={0.5 + 0.15 * Math.sin(frame / 8)} />
      {items.map(([c, x0, y0, x1, y1], i) => <rect key={i} x={Kaz(p, x0, x1) - 34} y={Kaz(p, y0, y1) - 34 - 30} width={68} height={60} rx={10} fill={c} />)}
      <text x={960} y={580} textAnchor="middle" fontSize={44} fontWeight={800} fill="#c8443a" opacity={p}>Аллахка сүйүү</text>
      <Caption89 y={110} text="жүрөктүн төрү — Аллахка болгон сүйүүгө" />
    </g>
  );
};
// Mountain meadow: a butterfly lands on a flower, a dew drop sparkles in the sun.
const FlowerDew: React.FC<P & { cap?: string }> = ({ frame, t, cap }) => {
  const bx = Kaz(Math.min(1, t * 1.5), 300, 940), by = Kaz(Math.min(1, t * 1.5), 300, 560) + Math.sin(frame / 6) * 14 * (1 - Math.min(1, t * 1.5));
  const w = Math.sin(frame / 3) * 0.5 + 0.6;
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Sun x={1650} y={170} frame={frame} /><Mountains y={520} /><Hills y={760} />
      {Array.from({ length: 22 }).map((_, i) => <g key={i} transform={`translate(${80 + i * 85} ${880 + (i % 3) * 50})`}><path d="M0 0 v-60" stroke={GRASS_DARK} strokeWidth={5} /><circle cy={-66} r={14} fill={["#e46a8a", "#ffd34d", "#fff", "#8a4fa3"][i % 4]} /></g>)}
      <g transform="translate(960 700)"><path d="M0 120 v-120" stroke={GRASS_DARK} strokeWidth={10} />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-44} rx={28} ry={46} fill="#e46a8a" transform={`rotate(${a})`} />)}<circle r={26} fill="#ffd34d" />
        <circle cx={40} cy={60} r={14} fill="#bfe8ff" stroke="#fff" strokeWidth={3} /><Sparkle x={46} y={52} s={0.5 + 0.3 * Math.abs(Math.sin(frame / 7))} c="#fff" /></g>
      <g transform={`translate(${bx} ${by})`}><ellipse rx={8} ry={30} fill="#333" /><ellipse cx={-34} cy={-12} rx={34 * w} ry={28} fill="#f28c28" /><ellipse cx={34} cy={-12} rx={34 * w} ry={28} fill="#f28c28" /><ellipse cx={-26} cy={20} rx={22 * w} ry={18} fill="#ffd34d" /><ellipse cx={26} cy={20} rx={22 * w} ry={18} fill="#ffd34d" /></g>
      <Caption89 y={120} text={cap ?? "«Субханаллах!» — Аллах кемчиликсиз"} />
    </g>
  );
};
// The family at the dastorkon: smiles, the child lifts hands — "Alhamdulillah".
const Dastorkon: React.FC<P> = ({ frame, t }) => (
  <Room frame={frame}>
    <ellipse cx={960} cy={820} rx={640} ry={90} fill="#c8443a" /><ellipse cx={960} cy={812} rx={600} ry={70} fill="#f6ead2" />
    {[700, 860, 1060, 1220].map((x, i) => <g key={i} transform={`translate(${x} 800)`}><ellipse rx={60} ry={16} fill="#fff" /><ellipse cy={-8} rx={36} ry={12} fill={["#d9a21b", "#c8443a", "#2a7f5a", "#d9a21b"][i]} /></g>)}
    <g transform="translate(960 790)"><ellipse rx={70} ry={20} fill="#e2b874" /><ellipse cy={-12} rx={56} ry={18} fill="#c98a3c" /></g>
    <Figure x={420} y={860} h={340} color="#5b7fa6" headwear="cap" />
    <Figure x={1500} y={860} h={320} color="#8a4fa3" headwear="scarf" flip />
    <KidFigure x={760} y={560} frame={frame} s={0.9} arm={-20 - 20 * easeOut(t * 3)} />
    <KidFigure x={1160} y={570} girl frame={frame} s={0.85} />
    <Caption89 y={130} text="«Алхамдулиллах!» — мактоо Аллахка" color="#2a7f5a" />
  </Room>
);
// A waterfall with a rainbow; birds fly by — "Allahu akbar".
const Waterfall: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} />
    <path d="M0 1080 L0 260 L520 180 L760 300 L760 1080 Z M1920 1080 L1920 220 L1400 160 L1160 300 L1160 1080 Z" fill={MOUNT_DARK} />
    <rect x={760} y={300} width={400} height={640} fill="#9fd4f5" />
    {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={770 + i * 28} y={300 + ((frame * 9 + i * 77) % 640)} width={8} height={90} fill="#fff" opacity={0.7} />)}
    <ellipse cx={960} cy={950} rx={420} ry={80} fill={WATER} />
    {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={760 + noise(i) * 400} cy={930 - ((frame * 1.5 + i * 30) % 80)} r={16} fill="#fff" opacity={0.6} />)}
    <g opacity={easeOut(t * 2)} fill="none" strokeWidth={22}>
      {["#e74c3c", "#f39c12", "#f1c40f", "#2ecc71", "#3498db", "#8e44ad"].map((c, i) => <path key={c} d={`M${560 + i * 22} 900 A${400 - i * 22} ${400 - i * 22} 0 0 1 ${1360 - i * 22} 900`} stroke={c} opacity={0.55} />)}
    </g>
    {[0, 1, 2].map((i) => <Bird key={i} x={((frame * 3 + i * 300) % 2200) - 100} y={220 + i * 50} frame={frame + i * 7} />)}
    <Caption89 y={120} text="«Аллаху акбар!» — Аллах Улук" />
  </g>
);
// Prayer beads: the lit bead moves round; the counters 33 · 33 · 34 fill.
const Tasbih: React.FC<P & { hundred?: boolean }> = ({ frame, t, hundred }) => {
  const n = 33, cur = Math.floor(frame / 6) % n;
  const words: [string, number | string][] = hundred
    ? [["Субханаллах", 33], ["Алхамдулиллах", 33], ["Аллаху акбар", 33], ["Ла илаха иллаллах…", "+1 = 100"]]
    : [["Субханаллах", 33], ["Алхамдулиллах", 33], ["Аллаху акбар", 34]];
  return (
    <g>
      <rect width={1920} height={1080} fill="#eef3ea" />
      {Array.from({ length: n }).map((_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return <circle key={i} cx={620 + Math.cos(a) * 280} cy={560 + Math.sin(a) * 280} r={i === cur ? 30 : 24} fill={i === cur ? "#2ecc71" : "#2a7f5a"} />; })}
      <path d="M620 840 v120" stroke="#2a7f5a" strokeWidth={10} /><circle cx={620} cy={980} r={22} fill="#d9a21b" />
      {words.map(([w, k], i) => <g key={w} opacity={easeOut(t * 4 - i)}><text x={1080} y={(hundred ? 380 : 430) + i * (hundred ? 130 : 150)} fontSize={60} fontWeight={700} fill="#1f3b57">{w}</text><text x={1720} y={(hundred ? 380 : 430) + i * (hundred ? 130 : 150)} textAnchor="end" fontSize={60} fontWeight={800} fill="#2a7f5a">{k}</text></g>)}
      <Caption89 y={130} text={hundred ? "ар бир намаздан кийин — 100 жолу мактоо (Муслим)" : "тил + жүрөк + акыл → маанисин ойлоп"} />
    </g>
  );
};
// A broken vase: the child tells the truth, the mother hugs the child.
const BrokenVase: React.FC<P> = ({ frame, t }) => {
  const mx = Kaz(Math.min(1, t * 1.6), 1800, 1120);
  return (
    <Room frame={frame}>
      {[[-60, 0, 20], [10, 10, -30], [70, -4, 50], [-20, 26, 80]].map(([x, y, r], i) => <path key={i} transform={`translate(${760 + x} ${790 + y}) rotate(${r})`} d="M-30 0 L0 -26 L34 -4 L10 18 Z" fill="#3a7bd5" />)}
      <KidFigure x={860} y={580} frame={frame} happy={t > 0.6} arm={t > 0.6 ? -30 : 0} />
      <Figure x={mx} y={860} h={380} color="#8a4fa3" headwear="scarf" flip />
      {t > 0.65 ? [0, 1, 2].map((i) => <g key={i} transform={`translate(${990 + i * 30} ${440 - ((frame * 1.5 + i * 30) % 90)})`} opacity={0.8}><path d={HEART_PATH} fill="#e46a8a" transform="scale(0.18)" /></g>) : null}
      <Caption89 y={120} text={t < 0.6 ? "«Апа, мен сындырып алдым…»" : "чынчылдык — жүрөктү тазалайт"} color={t < 0.6 ? "#1f3b57" : "#2a7f5a"} />
    </Room>
  );
};
// Saying thank you: a boy gives flowers to the teacher, a girl pours tea for her mother.
const ThanksGift: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#f5ead7" /><rect y={820} width={1920} height={260} fill="#c99c6e" />
    <rect x={160} y={180} width={700} height={360} rx={12} fill="#2f5d46" stroke="#8a6240" strokeWidth={14} />
    <text x={510} y={380} textAnchor="middle" fontSize={80} fontWeight={800} fill="#fff">РАХМАТ!</text>
    <Figure x={760} y={900} h={360} color="#2a7f5a" headwear="scarf" flip />
    <KidFigure x={Kaz(Math.min(1, t * 2), 400, 560)} y={660} frame={frame} s={0.9} arm={-60} />
    <g transform={`translate(${Kaz(Math.min(1, t * 2), 470, 640)} 620)`}>{[0, 1, 2].map((i) => <circle key={i} cx={i * 22 - 22} cy={-20 - (i % 2) * 14} r={16} fill={["#e46a8a", "#ffd34d", "#e46a8a"][i]} />)}<path d="M0 0 v60" stroke={GRASS_DARK} strokeWidth={6} /></g>
    <Figure x={1600} y={900} h={330} color="#8a4fa3" headwear="scarf" flip />
    <KidFigure x={1320} y={660} girl frame={frame} s={0.85} arm={-50} />
    <g transform="translate(1440 690)"><path d="M-30 0 h60 l-8 50 h-44 z" fill="#fff" />{[0, 1].map((i) => <path key={i} d={`M${-8 + i * 16} -10 q8 -20 0 -40`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.6} />)}</g>
    <Caption89 y={110} text="адамдарга «рахмат» — Аллахка шүгүр" />
  </g>
);
// An old radio: the dial turns, the noisy wave becomes a clean wave.
const RadioTune: React.FC<P> = ({ frame, t }) => {
  const clean = easeInOut(Math.min(1, t * 1.4));
  const pts = Array.from({ length: 121 }).map((_, i) => { const x = 520 + i * 7; const y = 360 + Math.sin(i / 6 + frame / 6) * 60 + (1 - clean) * (noise(i * 3 + Math.floor(frame / 2)) - 0.5) * 220; return `${i ? "L" : "M"}${x} ${y}`; }).join(" ");
  return (
    <g>
      <rect width={1920} height={1080} fill="#efe6d6" />
      <rect x={440} y={220} width={1040} height={300} rx={20} fill="#0f1b3d" /><path d={pts} stroke={clean > 0.8 ? "#6fe08a" : "#ff9a5a"} strokeWidth={8} fill="none" />
      <rect x={440} y={560} width={1040} height={380} rx={40} fill="#a5683b" />
      {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={520} y={610 + i * 38} width={460} height={18} rx={9} fill="#7a4f2a" />)}
      <g transform={`translate(1240 750) rotate(${t * 300})`}><circle r={120} fill="#d9c7a8" stroke="#7a4f2a" strokeWidth={10} /><rect x={-10} y={-110} width={20} height={70} rx={8} fill="#7a4f2a" /></g>
      <Caption89 y={130} text={clean > 0.8 ? "намаз — жүрөктүн «настройкасы»" : "ызы-чуу…"} />
    </g>
  );
};
// Schoolyard: a little boy points at Bektur's untied shoelace; Bektur bends down and ties it.
const Shoelace: React.FC<P> = ({ frame, t }) => {
  const calm = t > 0.45;
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Sun x={1650} y={150} frame={frame} />
      <rect x={140} y={240} width={900} height={520} fill="#f3e7d3" /><path d="M100 250 L590 80 L1080 250 Z" fill={ROOF} />{[260, 520, 780].map((x) => <rect key={x} x={x} y={360} width={140} height={120} fill="#9ad1f0" />)}
      <rect y={760} width={1920} height={320} fill="#d8cdb8" />
      <KidFigure x={1120} y={calm ? 650 : 620} frame={frame} s={1.2} happy={calm} arm={calm ? 40 : -10} />
      <path d={`M1060 ${calm ? 840 : 820} q-40 20 -20 50 M1080 ${calm ? 840 : 820} q40 30 10 60`} stroke="#fff" strokeWidth={6} fill="none" />
      <KidFigure x={1540} y={700} frame={frame} s={0.8} arm={-75} />
      <text x={1120} y={420} textAnchor="middle" fontSize={60} fontWeight={800} fill="#c8443a" opacity={calm ? 0 : 1}>!</text>
      <Caption89 y={110} text={calm ? "«рахмат!» — ук, ойлон, кабыл ал" : "катаңды айтышса — ачууланба"} color={calm ? "#2a7f5a" : "#1f3b57"} />
    </g>
  );
};
// A silhouette: the heart in the middle glows and the whole body fills with green light.
const HeartKing: React.FC<P> = ({ frame, t }) => {
  const g = easeInOut(Math.min(1, t * 1.5));
  return (
    <g>
      <rect width={1920} height={1080} fill="#1f2d4d" /><Stars frame={frame} n={40} h={400} />
      <g transform="translate(960 560)">
        <circle cy={-330} r={90} fill="#41506b" /><path d="M-170 -220 q170 -60 340 0 l40 420 h-90 l-20 330 h-80 l-10 -260 l-10 260 h-80 l-20 -330 h-90 z" fill="#41506b" />
        <circle cy={-330} r={90} fill="#2ecc71" opacity={g * 0.7} /><path d="M-170 -220 q170 -60 340 0 l40 420 h-90 l-20 330 h-80 l-10 -260 l-10 260 h-80 l-20 -330 h-90 z" fill="#2ecc71" opacity={g * 0.7} />
        <circle cy={-60} r={120 + 10 * Math.sin(frame / 5)} fill="#ffe08a" opacity={0.35} />
        <g transform={`translate(0 -40) scale(${0.7 + 0.05 * Math.sin(frame / 5)})`}><path d={HEART_PATH} fill="#e0475b" /></g>
      </g>
      <Caption89 y={110} text="жүрөк оңолсо — бүт дене оңолот" color="#ffe08a" />
    </g>
  );
};
// Two village yards and a fence; a chicken walks. `buy`: the neighbours greet, money is given, the chicken is handed over.
const ChickenYard: React.FC<P & { buy?: boolean }> = ({ frame, t, buy }) => {
  const cx = buy ? Kaz(Math.min(1, t * 1.5), 1300, 900) : 1300 + Math.sin(frame / 30) * 120;
  const shadowX = Kaz(Math.min(1, t * 1.6), 200, 640);
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Sun x={1700} y={150} frame={frame} /><Hills y={680} />
      <House x={300} y={700} s={2.4} /><House x={1620} y={700} s={2.4} />
      <rect y={780} width={1920} height={300} fill="#c9b79a" />
      {!buy ? <g><rect x={880} y={620} width={24} height={300} fill="#8a6240" /><rect x={760} y={680} width={260} height={18} fill="#8a6240" /><rect x={760} y={780} width={260} height={18} fill="#8a6240" />{[780, 840, 960, 1000].map((x) => <rect key={x} x={x} y={640} width={18} height={260} fill="#8a6240" />)}</g> : null}
      <g transform={`translate(${cx} 880) scale(${Math.cos(frame / 30) > 0 || buy ? 1 : -1} 1)`}><ellipse rx={60} ry={46} fill="#fff" /><circle cx={50} cy={-50} r={28} fill="#fff" /><path d="M72 -52 l26 8 l-26 8 z" fill="#f2a33a" /><path d="M44 -82 q8 -16 16 0 q8 -16 14 2" fill="#e0475b" /><path d="M-10 46 v30 M14 46 v30" stroke="#f2a33a" strokeWidth={6} /></g>
      {!buy ? <g opacity={0.5}><Figure x={shadowX} y={940} h={330} color="#333" skin="#333" /></g> : <g>
        <Figure x={720} y={960} h={340} color="#5b7fa6" headwear="cap" /><Figure x={1160} y={960} h={340} color="#a5683b" headwear="cap" flip />
        <g transform={`translate(${Kaz(Math.min(1, Math.max(0, t * 2 - 0.4)), 780, 1080)} 760)`}><rect x={-40} y={-22} width={80} height={44} rx={6} fill="#6fbf73" /><circle r={12} fill="#2a7f5a" /></g></g>}
      <Caption89 y={110} text={buy ? "сатып алса, ээси ыраазы — АДАЛ" : "эч ким көрбөсө да — Аллах көрүп турат"} color={buy ? "#2a7f5a" : "#1f3b57"} />
    </g>
  );
};
// A neighbour building a fence stops, thinks, returns the money to its owner and asks forgiveness.
const FenceReturn: React.FC<P> = ({ frame, t }) => {
  const walk = Math.min(1, Math.max(0, (t - 0.35) * 2));
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Cloud x={400} y={160} frame={frame} /><Hills y={700} />
      <rect y={800} width={1920} height={280} fill="#c9b79a" />
      {Array.from({ length: Math.min(8, 2 + Math.floor(t * 20)) }).map((_, i) => <rect key={i} x={120 + i * 70} y={620} width={40} height={260} rx={6} fill="#8a6240" />)}
      <rect x={110} y={680} width={560} height={20} fill="#8a6240" />
      <Figure x={Kaz(walk, 760, 1180)} y={960} h={340} color="#5b7fa6" headwear="cap" walk={walk > 0 && walk < 1 ? Math.sin(frame / 5) : 0} />
      <Figure x={1500} y={960} h={340} color="#a5683b" headwear="cap" flip />
      <g transform={`translate(${Kaz(Math.min(1, Math.max(0, (t - 0.6) * 3)), Kaz(walk, 820, 1240), 1440)} 760)`}><path d="M-40 30 q-10 -70 40 -80 q50 10 40 80 z" fill="#d9a21b" /><text y={20} textAnchor="middle" fontSize={34} fontWeight={800} fill="#7a5a10">$</text></g>
      <Caption89 y={110} text={t < 0.35 ? "уурдалган акча менен жакшылык болбойт" : "ээсине кайтар — кечирим сура"} color={t < 0.35 ? "#c8443a" : "#2a7f5a"} />
    </g>
  );
};
// A flock splits into two groups: "zakat" and "gift?".
const SheepGift: React.FC<P> = ({ frame, t }) => {
  const s = easeInOut(Math.min(1, t * 1.6));
  const Sheep = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><ellipse rx={50} ry={34} fill="#f7f3ea" /><circle cx={44} cy={-16} r={20} fill="#3b3b3b" /><path d="M-24 30 v26 M20 30 v26" stroke="#3b3b3b" strokeWidth={8} /></g>;
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Sun x={1650} y={150} frame={frame} /><Mountains y={520} /><Hills y={700} />
      {Array.from({ length: 12 }).map((_, i) => { const left = i < 8; const x0 = 760 + (i % 4) * 110, y0 = 800 + Math.floor(i / 4) * 80; const x1 = left ? 300 + (i % 4) * 110 : 1300 + (i % 2) * 120; const y1 = left ? 800 + Math.floor(i / 4) * 80 : 820 + Math.floor((i - 8) / 2) * 90; return <Sheep key={i} x={Kaz(s, x0, x1) + Math.sin(frame / 20 + i) * 4} y={Kaz(s, y0, y1)} />; })}
      <g opacity={s}><rect x={330} y={600} width={340} height={90} rx={16} fill="#2a7f5a" /><text x={500} y={662} textAnchor="middle" fontSize={50} fontWeight={800} fill="#fff">зекет</text>
        <rect x={1240} y={620} width={340} height={90} rx={16} fill="#c8443a" /><text x={1410} y={682} textAnchor="middle" fontSize={50} fontWeight={800} fill="#fff">белек?</text></g>
      <Caption89 y={110} text="«Атаңдын үйүндө отурсаң, белек келмек беле?»" size={50} />
    </g>
  );
};
// Glowing prayer-lights rise and stop at the ceiling; then the ceiling clears and they rise into the starry sky.
const CeilingDua: React.FC<P> = ({ frame, t }) => {
  const open = t > 0.5;
  const ceil = 1 - easeOut((t - 0.5) * 3);
  return (
    <g>
      <rect width={1920} height={1080} fill="#2a2f45" />
      <g opacity={1 - ceil}><rect width={1920} height={300} fill={NIGHT} /><Stars frame={frame} n={50} h={300} /></g>
      <rect y={260} width={1920} height={40} fill="#8a7a6a" opacity={open ? ceil : 1} />
      <rect y={800} width={1920} height={280} fill="#3b3550" />
      <KidFigure x={960} y={620} frame={frame} arm={-28} s={1.1} />
      {Array.from({ length: 5 }).map((_, i) => { const p = ((frame / 70) + i / 5) % 1; const y = open ? 560 - p * 640 : Math.max(320, 560 - p * 400); return <circle key={i} cx={760 + i * 100} cy={y} r={18} fill="#ffe08a" opacity={open ? 1 - p : 0.9} />; })}
      <Caption89 y={open ? 380 : 380} text={open ? "адал тамак + таза жүрөк — дуба көтөрүлөт" : "арам тамак — дуба шыптан өтпөйт"} color={open ? "#ffe08a" : "#ff9a8a"} size={50} />
    </g>
  );
};
// Black spots on the heart disappear one by one — repentance cleans it.
const HeartSpots: React.FC<P> = ({ frame, t }) => {
  const gone = t * 7;
  const spots = [[-40, -90, 22], [40, -70, 18], [0, -20, 26], [-60, -30, 16], [56, -10, 20], [10, 30, 14]];
  return (
    <g>
      <rect width={1920} height={1080} fill="#f4eef8" />
      {t > 0.85 ? <circle cx={960} cy={560} r={360} fill="#ffe08a" opacity={0.4 + 0.1 * Math.sin(frame / 6)} /> : null}
      <g transform="translate(960 640) scale(3)"><path d={HEART_PATH} fill="#fff" stroke="#e0475b" strokeWidth={4} />
        {spots.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#2b2b2b" opacity={Math.max(0, 1 - (gone - i))} />)}</g>
      <Caption89 y={130} text={t < 0.85 ? "тообо — так өчөт" : "жүрөк кайра аппак!"} color={t < 0.85 ? "#1f3b57" : "#2a7f5a"} />
    </g>
  );
};
// Washing an apple under the tap; drops sparkle; "Bismillah".
const AppleWash: React.FC<P> = ({ frame, t }) => (
  <Room frame={frame}>
    <rect x={500} y={640} width={920} height={160} fill="#d9c7a8" /><rect x={760} y={640} width={400} height={60} rx={10} fill="#bfc9d2" />
    <path d="M960 420 v-60 h120 v30" stroke="#9aa3ad" strokeWidth={22} fill="none" />
    {t < 0.6 ? Array.from({ length: 8 }).map((_, i) => <rect key={i} x={1072} y={440 + ((frame * 8 + i * 30) % 220)} width={14} height={30} rx={7} fill="#6fbfff" />) : null}
    <g transform={`translate(1080 ${t < 0.6 ? 600 : 520})`}><circle r={60} fill="#d9302f" /><path d="M0 -60 q4 -20 16 -30" stroke="#5a3a1a" strokeWidth={6} fill="none" /><ellipse cx={22} cy={-66} rx={20} ry={10} fill={LEAF} />
      {[[-40, -20], [30, 10], [-10, 40]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} s={0.4 + 0.2 * Math.abs(Math.sin(frame / 6 + i))} c="#fff" />)}</g>
    <KidFigure x={700} y={560} frame={frame} arm={-60} s={1} />
    <Caption89 y={120} text={t < 0.6 ? "1) адал ✓  2) таза ✓" : "«Бисмиллах!»"} color="#2a7f5a" />
  </Room>
);
// One straight road shines green to the horizon; the side paths go grey and fade.
const StraightPath: React.FC<P> = ({ frame, t }) => {
  const fade = 1 - easeOut(Math.min(1, t * 1.6));
  return (
    <g>
      <rect width={1920} height={1080} fill="#f6f1e6" />
      {[-1, 1].map((sd) => [0, 1, 2, 3, 4].map((i) => <path key={`${sd}${i}`} d={`M960 ${880 - i * 120} L${960 + sd * (420 + i * 60)} ${810 - i * 130}`} stroke="#9aa3ad" strokeWidth={14} strokeDasharray="30 20" opacity={0.3 + 0.7 * fade} />))}
      <path d="M960 940 L960 240" stroke="#2ecc71" strokeWidth={28} strokeLinecap="round" />
      <path d="M960 940 L960 240" stroke="#b9f5cf" strokeWidth={10} strokeDasharray="40 60" strokeDashoffset={-frame * 4} />
      <Sparkle x={960} y={225} s={1.6 + 0.2 * Math.sin(frame / 5)} />
      <text x={1010} y={600} fontSize={50} fontWeight={800} fill="#2a7f5a">ТУУРА ЖОЛ</text>
      <text x={1460} y={420} textAnchor="middle" fontSize={40} fontWeight={700} fill="#7a828c" opacity={0.4 + 0.6 * fade}>шайтандын жолдору</text>
      <Caption89 y={120} text="туура жол — бирөө гана" />
    </g>
  );
};
// Night street: a shop sign "24/7" blinks; the moon in the sky.
const NightShop: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={NIGHT} /><Stars frame={frame} n={60} h={400} />
    <circle cx={1600} cy={180} r={70} fill="#fff6d0" /><circle cx={1630} cy={160} r={64} fill={NIGHT} />
    {[100, 1320].map((x, i) => <rect key={i} x={x} y={360 + i * 40} width={460} height={500} fill="#2a3550" />)}
    <rect x={620} y={380} width={660} height={480} fill="#34405e" /><rect x={680} y={560} width={540} height={300} fill="#ffe9a8" opacity={0.85} />
    <rect x={720} y={420} width={460} height={110} rx={14} fill="#111" /><text x={950} y={505} textAnchor="middle" fontSize={84} fontWeight={800} fill="#ff5a5a" opacity={Math.sin(frame / 6) > -0.3 ? 1 : 0.25}>24/7</text>
    <rect y={860} width={1920} height={220} fill="#3a3f4a" />
    <Caption89 y={120} text="шайтан тынбайт — биз дайыма сергекпиз" color="#ffe08a" />
  </g>
);
// A path of light runs to a distant green garden; the stars fade and dawn comes.
const DawnGarden: React.FC<P> = ({ frame, t }) => {
  const d = easeInOut(t);
  return (
    <g>
      <rect width={1920} height={1080} fill={`rgb(${Math.round(15 + d * 240)}, ${Math.round(27 + d * 190)}, ${Math.round(61 + d * 150)})`} />
      <g opacity={1 - d}><Stars frame={frame} n={120} h={600} /></g>
      <circle cx={960} cy={560} r={120 + d * 40} fill="#ffd34d" opacity={d} />
      <Hills y={560} color="#3f8f5a" />
      {[700, 860, 1060, 1220].map((x, i) => <Tree key={i} x={x} y={600 + (i % 2) * 20} s={0.6} frame={frame} fruit="#e46a8a" />)}
      <path d="M760 1080 L940 610 L980 610 L1160 1080 Z" fill="#ffe9a8" opacity={0.85} />
      {Array.from({ length: 6 }).map((_, i) => { const p = ((frame / 80) + i / 6) % 1; return <circle key={i} cx={960} cy={1060 - p * 440} r={10 * (1 - p) + 4} fill="#fff" opacity={1 - p} />; })}
      <Caption89 y={120} text="туура жолдогуларды сүйүнчү күтөт" color={d > 0.5 ? "#1f3b57" : "#ffe08a"} />
    </g>
  );
};
// A child takes one step on a mountain path at dawn; warm light rushes towards him.
const LightStep: React.FC<P> = ({ frame, t }) => {
  const step = easeOut(Math.min(1, t * 3));
  const rush = easeInOut(Math.min(1, Math.max(0, (t - 0.3) * 1.6)));
  return (
    <g>
      <rect width={1920} height={1080} fill="#ffe2b8" /><Mountains y={520} />
      <path d="M560 1080 Q900 800 1400 420 L1440 440 Q960 820 720 1080 Z" fill="#e9d3ad" />
      <circle cx={Kaz(rush, 1420, 900)} cy={Kaz(rush, 430, 800)} r={60 + rush * 260} fill="#ffe08a" opacity={0.55} />
      <circle cx={Kaz(rush, 1420, 900)} cy={Kaz(rush, 430, 800)} r={50} fill="#fff3c4" opacity={0.9} />
      <KidFigure x={Kaz(step, 680, 760)} y={860} frame={frame} s={0.9} arm={-20} />
      <Caption89 y={120} text={rush < 0.5 ? "бир карыш жакындасаң…" : "Аллахтын мээрими чуркап келет"} />
    </g>
  );
};
// Morning light spreads over the valley of Mecca.
const MeccaValley: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#fbe8c8" />
    {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M960 260 L${-200 + i * 260} 1080 L${-120 + i * 260} 1080 Z`} fill="#ffe08a" opacity={0.18 * easeOut(t * 2)} />)}
    <Sun x={960} y={260} r={90} frame={frame} />
    <path d="M0 760 L300 420 L640 760 L980 380 L1360 760 L1700 460 L1920 700 L1920 1080 L0 1080 Z" fill="#b98f6a" />
    <rect y={820} width={1920} height={260} fill="#e9d3ad" />
    {Array.from({ length: 12 }).map((_, i) => <g key={i} transform={`translate(${180 + i * 140} ${860 + (i % 2) * 30})`}><rect x={-50} y={-70} width={100} height={70} fill="#f6ead2" /><rect x={-14} y={-40} width={28} height={40} fill="#8a6240" /></g>)}
    <Caption89 y={110} text="«Аль-Амин» — ишенимдүү" />
  </g>
);
// A crowd gathered at the foot of a hill (seen from far); part of it turns and walks away.
const SafaCrowd: React.FC<P> = ({ frame, t }) => {
  const away = easeInOut(Math.min(1, Math.max(0, (t - 0.35) * 1.8)));
  return (
    <g>
      <rect width={1920} height={1080} fill="#fbe8c8" /><Sun x={1650} y={150} frame={frame} />
      <path d="M560 760 Q960 260 1360 760 Z" fill="#b98f6a" /><rect y={760} width={1920} height={320} fill="#e9d3ad" />
      {Array.from({ length: 18 }).map((_, i) => { const leave = i % 3 !== 0; const x0 = 620 + (i % 9) * 85, y0 = 900 + Math.floor(i / 9) * 70; const x = leave ? x0 + (i % 2 ? 1 : -1) * away * (500 + i * 20) : x0; return <Figure key={i} x={x} y={y0} h={150} color={["#a5683b", "#5b7fa6", "#8a6240"][i % 3]} headwear={i % 2 ? "cap" : "none"} flip={leave && i % 2 === 0} walk={leave && away > 0 && away < 1 ? Math.sin(frame / 5 + i) : 0} />; })}
      <Caption89 y={110} text={away < 0.3 ? "«Ооба, ишенебиз!»" : "текеберлик — чындыкты кабыл алдырбады"} color={away < 0.3 ? "#2a7f5a" : "#c8443a"} />
    </g>
  );
};
// A calm pasture: sheep, a cow and a goat graze.
const Pasture: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} /><Sun x={1650} y={160} frame={frame} /><Cloud x={300} y={170} frame={frame} /><Mountains y={520} /><Hills y={700} />
    {[[400, 860], [560, 900], [1500, 880]].map(([x, y], i) => <g key={i} transform={`translate(${x + Math.sin(frame / 40 + i) * 10} ${y})`}><ellipse rx={56} ry={38} fill="#f7f3ea" /><circle cx={50} cy={6 + Math.abs(Math.sin(frame / 25 + i)) * 14} r={22} fill="#3b3b3b" /><path d="M-26 34 v28 M22 34 v28" stroke="#3b3b3b" strokeWidth={8} /></g>)}
    <g transform={`translate(${960 + Math.sin(frame / 50) * 8} 860)`}><rect x={-110} y={-60} width={220} height={110} rx={40} fill="#fff" /><circle cx={-40} cy={-20} r={20} fill="#333" /><circle cx={50} cy={10} r={26} fill="#333" /><rect x={100} y={-40 + Math.abs(Math.sin(frame / 25)) * 20} width={70} height={60} rx={20} fill="#fff" /><path d="M-80 50 v50 M-30 50 v50 M40 50 v50 M80 50 v50" stroke="#555" strokeWidth={12} /></g>
    <g transform="translate(1250 900)"><ellipse rx={50} ry={30} fill="#b88a5a" /><circle cx={46} cy={-20} r={18} fill="#a57a52" /><path d="M40 -36 l-10 -24 M54 -36 l6 -24" stroke="#5a3a1a" strokeWidth={5} /><path d="M-24 28 v28 M20 28 v28" stroke="#5a3a1a" strokeWidth={7} /></g>
    <Caption89 y={120} text="кой · уй · эчки — АДАЛ" color="#2a7f5a" />
  </g>
);
// A university: students go in; caps fly.
const University: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} /><Cloud x={400} y={150} frame={frame} />
    <rect x={460} y={300} width={1000} height={520} fill="#efe6d6" /><path d="M420 310 L960 140 L1500 310 Z" fill="#b6563c" />
    {[540, 700, 860, 1020, 1180, 1340].map((x) => <rect key={x} x={x} y={360} width={50} height={460} fill="#fff" />)}
    <text x={960} y={280} textAnchor="middle" fontSize={44} fontWeight={800} fill="#fff">УНИВЕРСИТЕТ</text>
    <rect y={820} width={1920} height={260} fill="#c9c2b4" />
    {[0, 1, 2, 3].map((i) => <Figure key={i} x={Kaz(t, 200 + i * 120, 700 + i * 160)} y={1000} h={240} color={["#3a7bd5", "#2a7f5a", "#8a4fa3", "#a5683b"][i]} walk={Math.sin(frame / 5 + i)} />)}
    <Caption89 y={110} text={t < 0.5 ? "окуу → бул дүйнөдө жакшы жашоо" : "ыйман + жакшы амал → акыретте да"} />
  </g>
);
// A child prays; a light shield around grows brighter with each prostration.
const PrayerShield: React.FC<P> = ({ frame, t }) => {
  const k = Math.min(5, Math.floor(t * 6));
  const down = Math.sin(frame / 25) > 0.4;
  return (
    <Room frame={frame}>
      <rect x={720} y={780} width={480} height={60} rx={8} fill="#2a7f5a" />
      <circle cx={960} cy={640} r={330} fill="#9fd0ff" opacity={0.08 + k * 0.06} /><circle cx={960} cy={640} r={330} fill="none" stroke="#5ab0ff" strokeWidth={6 + k * 3} opacity={0.4 + k * 0.1} />
      <g transform={down ? "translate(960 760) scale(1 0.55)" : "translate(960 600)"}><KidFigure x={0} y={0} frame={frame} arm={down ? -80 : 10} s={1} /></g>
      {Array.from({ length: k }).map((_, i) => <Sparkle key={i} x={700 + i * 130} y={300} s={1.2} />)}
      <Caption89 y={120} text="беш убак намаз — калкан" />
    </Room>
  );
};
// Aizada reads Ayat al-Kursi and falls asleep calmly; stars twinkle in the window.
const SleepStars: React.FC<P & { cap?: string }> = ({ frame, t, cap }) => (
  <g>
    <rect width={1920} height={1080} fill="#1f2d4d" />
    <rect x={1260} y={160} width={420} height={340} rx={20} fill="#0f1b3d" stroke="#8a6240" strokeWidth={16} />
    {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={1290 + noise(i) * 360} cy={190 + noise(i + 3) * 280} r={3} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(frame / 15 + i))} />)}
    <rect x={260} y={700} width={980} height={80} rx={20} fill="#8a6240" /><rect x={260} y={650} width={960} height={70} rx={26} fill="#e9eef6" />
    <ellipse cx={360} cy={640} rx={110} ry={46} fill="#fff" />
    <g transform="translate(400 610)"><ellipse rx={58} ry={62} fill="#f0c9a8" /><path d="M-62 -10 q62 -100 124 0 q6 -40 -10 -58 q-52 -40 -104 0 q-16 18 -10 58 z" fill="#fdf6e3" />
      {t > 0.5 ? <g><path d="M-30 -4 q10 8 20 0 M10 -4 q10 8 20 0" stroke="#5a3a1a" strokeWidth={4} fill="none" /><path d="M-10 26 q10 6 20 0" stroke="#8a3b3b" strokeWidth={4} fill="none" /></g> : <g><circle cx={-18} cy={-4} r={6} fill="#2b1d14" /><circle cx={18} cy={-4} r={6} fill="#2b1d14" /><ellipse cx={0} cy={28} rx={8} ry={6 + 3 * Math.sin(frame / 3)} fill="#8a3b3b" /></g>}</g>
    <path d="M520 640 q300 -60 700 0 v40 h-700 z" fill="#e46a8a" />
    {t > 0.5 ? <text x={560} y={520} fontSize={50} fill="#cfe0ff" opacity={0.6 + 0.4 * Math.sin(frame / 10)}>z z z</text> : null}
    <Caption89 y={130} text={cap ?? (t < 0.5 ? "жатаар алдында — Аятул-Курси" : "Аллахтын коргоосунда тынч уйку")} color="#ffe08a" />
  </g>
);
// A traveller leaves a grey town and walks towards a bright one; the sun begins to rise.
const TwoTowns: React.FC<P> = ({ frame, t }) => {
  const d = easeInOut(t);
  return (
    <g>
      <rect width={1920} height={1080} fill={`rgb(${Math.round(150 + d * 100)}, ${Math.round(160 + d * 70)}, ${Math.round(180 + d * 40)})`} />
      <circle cx={1650} cy={Kaz(d, 760, 380)} r={80} fill="#ffd34d" opacity={0.3 + d * 0.7} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={60 + i * 110} y={420 + (i % 2) * 80} width={90} height={400} fill="#6b6f78" />)}
      {[0, 1, 2, 3].map((i) => <g key={i}><rect x={1400 + i * 110} y={420 + (i % 2) * 80} width={90} height={400} fill="#f3e7d3" />{[0, 1, 2].map((k) => <rect key={k} x={1420 + i * 110} y={460 + (i % 2) * 80 + k * 90} width={50} height={40} fill="#ffe08a" />)}</g>)}
      <rect y={820} width={1920} height={260} fill="#c9b79a" /><path d="M460 860 L1400 860" stroke="#e9d3ad" strokeWidth={60} />
      <Figure x={Kaz(t, 520, 1300)} y={900} h={260} color="#5b7fa6" headwear="cap" walk={Math.sin(frame / 5)} />
      <Caption89 y={120} text="тообо кылып, жакшылыкка жол тартты" />
    </g>
  );
};

// ---- lessons 014 / 015 (Studio VID-007 + VID-008): the beautiful names of Allah. Nature, symbols and faceless figures only.
// Night sky: ninety-nine stars light up one by one.
const NinetyNine: React.FC<P> = ({ frame, t }) => {
  const lit = Math.floor(easeOut(Math.min(1, t * 1.4)) * 99);
  return (
    <g>
      <rect width={1920} height={1080} fill={NIGHT} /><Stars frame={frame} n={60} />
      {Array.from({ length: 99 }).map((_, i) => { const x = 160 + (i % 11) * 160 + (noise(i) - 0.5) * 60, y = 240 + Math.floor(i / 11) * 82 + (noise(i + 9) - 0.5) * 30;
        return <Sparkle key={i} x={x} y={y} s={i < lit ? 0.8 + 0.15 * Math.sin(frame / 8 + i) : 0.5} c={i < lit ? "#ffd34d" : "#3a4a70"} />; })}
      <text x={960} y={1030} textAnchor="middle" fontSize={64} fontWeight={800} fill="#ffe08a">{lit}</text>
      <Caption89 y={130} text="Аллахтын 99 көркөм ысымы" color="#ffe08a" />
    </g>
  );
};
// A dark room: windows open one by one and the room fills with light.
const WindowsLight: React.FC<P> = ({ frame, t }) => {
  const open = easeOut(Math.min(1, t * 1.3)) * 5;
  return (
    <g>
      <rect width={1920} height={1080} fill="#2a2f45" />
      <rect width={1920} height={1080} fill="#f5ead7" opacity={Math.min(1, open / 5)} />
      <rect y={820} width={1920} height={260} fill="#8a6a4a" opacity={0.6 + 0.4 * Math.min(1, open / 5)} />
      {[0, 1, 2, 3, 4].map((i) => { const o = Math.max(0, Math.min(1, open - i)); const x = 180 + i * 330;
        return <g key={i}><rect x={x} y={300} width={240} height={340} rx={10} fill={o > 0 ? SKY : "#1a1f30"} stroke="#7a4f2a" strokeWidth={14} />
          {o > 0 ? <><Sun x={x + 170} y={380} r={34} frame={frame} /><path d={`M${x} 640 L${x - 60} 820 L${x + 300} 820 L${x + 240} 640 Z`} fill="#ffe08a" opacity={0.3 * o} /></> : null}
          <rect x={x} y={300} width={120 * (1 - o)} height={340} fill="#5b4a6a" /><rect x={x + 240 - 120 * (1 - o)} y={300} width={120 * (1 - o)} height={340} fill="#5b4a6a" /></g>; })}
      <Caption89 y={130} text="ар бир ысым — Аллахты таанууга бир терезе" color={open > 2 ? "#1f3b57" : "#ffe08a"} />
    </g>
  );
};
// A stain on the board is wiped clean by the eraser — again and again.
const CleanSlate: React.FC<P & { cap?: string }> = ({ frame, t, cap }) => {
  const cyc = cap ? Math.min(1, t * 1.5) : (t * 3) % 1, wipe = Math.max(0, Math.min(1, (cyc - 0.35) / 0.5));
  return (
    <g>
      <rect width={1920} height={1080} fill="#e9dcc4" />
      <rect x={260} y={220} width={1400} height={700} rx={20} fill="#2f5d46" stroke="#7a4f2a" strokeWidth={28} />
      <clipPath id="cs-clip"><rect x={300 + 1320 * wipe} y={240} width={1400} height={660} /></clipPath>
      <g clipPath="url(#cs-clip)"><path d="M700 480 q80 -90 160 0 t160 0 t160 0 M760 640 q120 60 240 -10" stroke="#f3e7d3" strokeWidth={18} fill="none" strokeLinecap="round" /><circle cx={1180} cy={560} r={40} fill="#f3e7d3" opacity={0.7} /></g>
      <g transform={`translate(${300 + 1320 * wipe} ${560 + Math.sin(frame / 3) * 30 * (wipe > 0 && wipe < 1 ? 1 : 0)})`}><rect x={-70} y={-50} width={140} height={100} rx={14} fill="#c0392b" /><rect x={-70} y={10} width={140} height={40} rx={10} fill="#f3e7d3" /></g>
      <Caption89 y={130} text={cap ?? "«Йа Гаффар!» — тап-таза кечирилет"} />
    </g>
  );
};
// Rain falls on every field of every village, then the sun warms every house.
const RainAll: React.FC<P> = ({ frame, t }) => {
  const sun = easeOut(Math.max(0, t * 2 - 0.9));
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><rect width={1920} height={1080} fill="#7d8fa3" opacity={0.55 * (1 - sun)} />
      <Sun x={1600} y={170} frame={frame} r={70 * sun + 1} />
      <Hills y={720} />
      {[220, 620, 1020, 1420, 1720].map((x, i) => <g key={i}><House x={x} y={820 + (i % 2) * 40} s={1.6} /><rect x={x - 120} y={900 + (i % 2) * 40} width={240} height={60} fill="#c9a43a" opacity={0.6} /></g>)}
      <g opacity={1 - sun}>
        <Cloud x={300} y={160} s={1.4} frame={frame} speed={0.1} /><Cloud x={1000} y={130} s={1.6} frame={frame} speed={0.1} /><Cloud x={1600} y={180} s={1.3} frame={frame} speed={0.1} />
        {Array.from({ length: 120 }).map((_, i) => <line key={i} x1={noise(i) * 1920} y1={(220 + (frame * 18 + noise(i + 3) * 900) % 860)} x2={noise(i) * 1920 - 8} y2={(250 + (frame * 18 + noise(i + 3) * 900) % 860)} stroke="#2f6fa8" strokeWidth={4} opacity={0.6} />)}
      </g>
      <Caption89 y={1030} text="жамгыр да, күн да — баарына: Ар-Рахмандын мээрими" />
    </g>
  );
};
// Nine signs light up one by one as symbols (no people): waves, locust, frog, red water, cracked earth...
const NineSigns: React.FC<P> = ({ frame, t }) => {
  const labels = ["топон суу", "чегиртке", "бака", "кан", "кургакчылык", "бит", "таяк", "ак кол", "деңиз"];
  const lit = easeOut(Math.min(1, t * 1.3)) * 9;
  const draw = (i: number) => {
    const c = "#ffe08a";
    switch (i) {
      case 0: case 8: return <path d="M-60 10 q30 -30 60 0 t60 0 M-60 40 q30 -30 60 0 t60 0" stroke="#9fd0ff" strokeWidth={10} fill="none" />;
      case 1: return <g fill="#9bd36a"><ellipse rx={50} ry={16} /><path d="M-10 0 l-40 40 M10 0 l30 40" stroke="#9bd36a" strokeWidth={6} /></g>;
      case 2: return <g fill="#6cc46a"><ellipse rx={50} ry={34} /><circle cx={-22} cy={-30} r={14} /><circle cx={22} cy={-30} r={14} /></g>;
      case 3: return <path d="M-60 0 q30 -20 60 0 t60 0 v30 h-120 z" fill="#c0392b" />;
      case 4: return <path d="M-60 30 h120 M-30 30 l10 -40 M10 30 l-6 -50 M40 30 l-12 -30" stroke="#c9a43a" strokeWidth={8} fill="none" />;
      case 5: return <g fill="#d9d2c0">{[-30, 0, 30].map((x) => <circle key={x} cx={x} cy={0} r={10} />)}</g>;
      case 6: return <path d="M-60 30 q20 -60 50 -20 t60 -30" stroke="#7fbf6a" strokeWidth={14} fill="none" strokeLinecap="round" />;
      default: return <circle r={40} fill={c} opacity={0.9} />;
    }
  };
  return (
    <g>
      <rect width={1920} height={1080} fill="#1f2a44" />
      {labels.map((label, i) => { const o = Math.max(0, Math.min(1, lit - i)); const x = 360 + (i % 3) * 600, y = 330 + Math.floor(i / 3) * 250;
        return <g key={i} transform={`translate(${x} ${y})`} opacity={0.2 + 0.8 * o}><circle r={90} fill="#2f3d5f" stroke="#ffe08a" strokeWidth={o > 0.9 ? 6 : 2} />{draw(i)}<text y={130} textAnchor="middle" fontSize={34} fontWeight={700} fill="#ffe08a">{label}</text></g>; })}
      <Caption89 y={130} text="9 ачык белги — 9 эскертүү, 9 мээрим" color="#ffe08a" />
    </g>
  );
};
// An hourglass runs out; optionally a green path opens beside it (time is still given).
const Hourglass: React.FC<P & { path?: boolean }> = ({ frame, t, path }) => {
  const k = Math.min(1, t * (path ? 0.8 : 1.3));
  return (
    <g>
      <rect width={1920} height={1080} fill={path ? "#eef3ea" : "#efe6d6"} />
      {path ? <path d={`M1100 1080 Q1300 700 1800 ${620}`} stroke={GRASS} strokeWidth={120 * easeOut(t * 1.5)} fill="none" strokeLinecap="round" opacity={0.9} /> : null}
      <g transform="translate(760 560)">
        <rect x={-170} y={-330} width={340} height={30} rx={10} fill={TRUNK} /><rect x={-170} y={300} width={340} height={30} rx={10} fill={TRUNK} />
        <path d="M-140 -300 L140 -300 L20 0 L140 300 L-140 300 L-20 0 Z" fill="#dff1fb" stroke="#8cc9ee" strokeWidth={8} />
        <path d={`M${-130 * (1 - k)} ${-290 + 280 * k} L${130 * (1 - k)} ${-290 + 280 * k} L0 -10 Z`} fill="#e3b04b" />
        <path d={`M-130 290 L130 290 L${130 - 110 * k} ${290 - 250 * k} L${-130 + 110 * k} ${290 - 250 * k} Z`} fill="#e3b04b" />
        {k < 1 ? <line x1={0} y1={-10} x2={0} y2={290 - 250 * k} stroke="#e3b04b" strokeWidth={6} strokeDasharray="10 8" strokeDashoffset={-frame * 3} /> : null}
      </g>
      <Caption89 y={130} text={path ? "эскертүү — мээрим: убакыт берилди, кечирим жолу ачык" : "«Эми гана?!» — кеч калды"} size={path ? 46 : 58} />
    </g>
  );
};
// A long road with lamps lighting one by one — one light for every age.
const LampRoad: React.FC<P & { cap?: string }> = ({ frame, t, cap }) => {
  const lit = easeOut(Math.min(1, t * 1.3)) * 9;
  return (
    <g>
      <rect width={1920} height={1080} fill="#1d2747" /><Stars frame={frame} n={80} h={500} />
      <path d="M0 1080 L840 560 L1080 560 L1920 1080 Z" fill="#6b5a48" />
      {Array.from({ length: 9 }).map((_, i) => { const p = i / 8, s = 1.4 - p, o = Math.max(0, Math.min(1, lit - i));
        return [-1, 1].map((side) => { const x = 960 + side * (120 + 760 * (1 - p)) * 0.95, y = 560 + 520 * (1 - p);
          return <g key={`${i}${side}`} transform={`translate(${x} ${y}) scale(${s * 0.8})`}><rect x={-6} y={-260} width={12} height={260} fill="#3b3550" />
            <circle cy={-270} r={60} fill="#ffe08a" opacity={0.35 * o} /><circle cy={-270} r={24} fill={o > 0 ? "#ffd34d" : "#555"} /></g>; }); })}
      <Caption89 y={130} text={cap ?? "ар бир доорго — бир пайгамбар, бир жарык"} color="#ffe08a" />
    </g>
  );
};
// A child under an umbrella in the rain; the rain stops, a rainbow appears and flowers open.
const RainRainbow: React.FC<P & { cap?: string }> = ({ frame, t, cap = "кыйынчылыктан кийин — хикмат жана жакшылык" }) => {
  const after = easeOut(Math.max(0, t * 2 - 0.8));
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><rect width={1920} height={1080} fill="#6f7f93" opacity={0.6 * (1 - after)} />
      <g opacity={after} fill="none" strokeWidth={26}>{["#e74c3c", "#f39c12", "#f1c40f", "#2ecc71", "#3498db", "#8e44ad"].map((c, i) => <path key={c} d={`M${360 + i * 26} 820 A${600 - i * 26} ${560 - i * 26} 0 0 1 ${1560 - i * 26} 820`} stroke={c} opacity={0.6} />)}</g>
      <Hills y={780} />
      {Array.from({ length: 16 }).map((_, i) => { const x = 120 + i * 115, s = after; return <g key={i} transform={`translate(${x} ${940 + (i % 3) * 30}) scale(${s})`}><circle r={18} fill={["#e46a8a", "#ffd34d", "#f39c12"][i % 3]} /><circle r={7} fill="#fff" /></g>; })}
      <g opacity={1 - after}>{Array.from({ length: 110 }).map((_, i) => <line key={i} x1={noise(i) * 1920} y1={(frame * 20 + noise(i + 3) * 1080) % 1080} x2={noise(i) * 1920 - 8} y2={((frame * 20 + noise(i + 3) * 1080) % 1080) + 30} stroke="#2f6fa8" strokeWidth={4} opacity={0.55} />)}</g>
      <KidFigure x={960} y={720} frame={frame} s={1.1} />
      <g opacity={1 - after * 0.8}><path d="M820 640 Q960 500 1100 640 Z" fill="#e74c3c" /><line x1={960} y1={560} x2={960} y2={760} stroke="#3b3550" strokeWidth={8} /></g>
      <Caption89 y={130} text={cap} />
    </g>
  );
};
// A mare lifts her hoof so as not to step on her foal (the hadith of the hundred parts of mercy).
const MareFoal: React.FC<P> = ({ frame, t }) => {
  const lift = easeInOut(Math.min(1, t * 2)) * 40;
  const Horse: React.FC<{ s: number; x: number; y: number; hoof?: number; c: string }> = ({ s, x, y, hoof = 0, c }) => (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
      <ellipse cx={0} cy={-150} rx={160} ry={70} /><path d="M120 -190 L210 -300 L250 -280 L190 -160 Z" /><ellipse cx={240} cy={-290} rx={45} ry={26} />
      <rect x={-130} y={-110} width={26} height={110} rx={10} /><rect x={-80} y={-110} width={26} height={110} rx={10} /><rect x={70} y={-110} width={26} height={110} rx={10} />
      <rect x={115} y={-110 - hoof} width={26} height={110 - hoof * 0.4} rx={10} transform={`rotate(${-hoof * 0.6} 128 -110)`} />
      <path d="M-160 -170 q-60 20 -70 100" stroke={c} strokeWidth={22} fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Sun x={1650} y={170} frame={frame} /><Mountains y={600} /><Hills y={790} />
      <Horse x={860} y={930} s={1.25} hoof={lift} c="#8a5a3a" />
      <Horse x={1100} y={960} s={0.55} c="#b07a52" />
      <Caption89 y={130} text="жаныбардын мээрими — Аллахтын ырайымынын 100дөн бир бөлүгү" size={44} />
    </g>
  );
};
// The light inside a heart slowly grows ("Ла илаха иллаллах" said from the heart).
const HeartLamp: React.FC<P & { cap?: string }> = ({ frame, t, cap }) => {
  const g = easeOut(Math.min(1, t * 1.2));
  return (
    <g>
      <rect width={1920} height={1080} fill="#1f2a44" />
      {[0, 1, 2].map((i) => <circle key={i} cx={960} cy={560} r={200 + g * 300 + ((frame * 2 + i * 80) % 240)} fill="#ffe08a" opacity={0.08 * g} />)}
      <g transform="translate(960 600) scale(2.6)"><path d={HEART_PATH} fill="#c0392b" /><circle cx={0} cy={-60} r={10 + 40 * g} fill="#ffe08a" opacity={0.85} /></g>
      <Caption89 y={130} text={cap ?? "«Ла илаха иллаллах» — жүрөктөн"} color="#ffe08a" />
    </g>
  );
};
// Clear water springs from dry ground; grass and flowers spread around it.
const SpringWater: React.FC<P & { cap?: string }> = ({ frame, t, cap = "Аллах жерден шыпаа суу чыгарды (Сад, 42)" }) => {
  const g = easeOut(Math.max(0, t * 1.6 - 0.2));
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Sun x={1600} y={170} frame={frame} />
      <rect y={640} width={1920} height={440} fill="#c9a77a" />
      <path d="M300 760 l60 30 l-30 50 M1500 820 l-50 40 l40 30 M800 980 l60 -20" stroke="#8a6a4a" strokeWidth={6} fill="none" opacity={1 - g} />
      <ellipse cx={960} cy={760} rx={700 * g} ry={200 * g} fill={GRASS} />
      <ellipse cx={960} cy={760} rx={170 * g + 10} ry={50 * g + 4} fill={WATER} />
      {Array.from({ length: 12 }).map((_, i) => { const h = ((frame * 6 + i * 40) % 220) * Math.min(1, t * 4); return <circle key={i} cx={960 + Math.sin(i * 2.1) * h * 0.5} cy={740 - h + (h * h) / 300} r={10} fill="#bfe3f7" />; })}
      {Array.from({ length: 22 }).map((_, i) => { const a = (i / 22) * Math.PI * 2, x = 960 + Math.cos(a) * 520 * g, y = 760 + Math.sin(a) * 150 * g; return <circle key={i} cx={x} cy={y} r={14 * g} fill={["#e46a8a", "#ffd34d", "#fff"][i % 3]} />; })}
      <Caption89 y={130} text={cap} />
    </g>
  );
};
// One grain falls into the soil and grows seven ears, each full of shining grains.
const SevenEars: React.FC<P> = ({ frame, t }) => {
  const g = easeOut(Math.max(0, Math.min(1, t * 1.5 - 0.15)));
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Sun x={1650} y={160} frame={frame} />
      <rect y={820} width={1920} height={260} fill="#6b4a2e" /><rect y={810} width={1920} height={20} fill={GRASS} />
      <ellipse cx={960} cy={Kaz(Math.min(1, t * 5), 300, 850)} rx={18} ry={11} fill="#d9a21b" />
      {Array.from({ length: 7 }).map((_, i) => { const a = (i - 3) * 14; return (
        <g key={i} transform={`translate(960 830) rotate(${a})`}>
          <line x1={0} y1={0} x2={0} y2={-480 * g} stroke="#9a8a2a" strokeWidth={8} />
          {g > 0.6 ? Array.from({ length: 10 }).map((_, j) => <ellipse key={j} cx={j % 2 ? 12 : -12} cy={-480 * g + j * 18} rx={10} ry={16} fill="#e3b04b" />) : null}
          {g > 0.8 ? <Sparkle x={0} y={-500 * g} s={0.6 + 0.2 * Math.sin(frame / 6 + i)} /> : null}
        </g>); })}
      <Caption89 y={130} text="бир жакшылык → ×10 … ×700 (Бухари, Муслим)" />
    </g>
  );
};
// Plant cycle: a sprout grows, fades in autumn, turns green again in spring (a picture of resurrection).
const PlantCycle: React.FC<P> = ({ frame, t }) => {
  const ph = t * 3; // 0-1 grow, 1-2 wither, 2-3 green again
  const h = ph < 1 ? easeOut(ph) : ph < 2 ? 1 - 0.5 * easeInOut(ph - 1) : 0.5 + 0.5 * easeOut(ph - 2);
  const leaf = ph < 1 ? LEAF : ph < 2 ? "#c9a43a" : LEAF;
  const label = ph < 1 ? "жай" : ph < 2 ? "күз · кыш" : "жаз — кайра тирилди";
  return (
    <g>
      <rect width={1920} height={1080} fill={ph >= 1 && ph < 2 ? "#d9d2c0" : SKY} />
      <rect y={800} width={1920} height={280} fill="#6b4a2e" /><rect y={790} width={1920} height={20} fill={ph >= 1 && ph < 2 ? "#b7a37a" : GRASS} />
      <path d={`M960 800 L960 ${800 - 420 * h}`} stroke={leaf} strokeWidth={14} />
      {[0, 1, 2].map((i) => <g key={i}><ellipse cx={900} cy={800 - (120 + i * 110) * h} rx={70 * h} ry={26 * h} fill={leaf} transform={`rotate(-25 900 ${800 - (120 + i * 110) * h})`} /><ellipse cx={1020} cy={800 - (170 + i * 110) * h} rx={70 * h} ry={26 * h} fill={leaf} transform={`rotate(25 1020 ${800 - (170 + i * 110) * h})`} /></g>)}
      <text x={960} y={980} textAnchor="middle" fontSize={56} fontWeight={800} fill="#fff">{label}</text>
      <Caption89 y={130} text="Аллах үч этапты кылды — төртүнчүсүн да кылат" />
    </g>
  );
};
// A faceless traveller walks on; house, car and things stay behind — only the light of good deeds goes with them.
const EmptyHands: React.FC<P> = ({ frame, t }) => {
  const x = Kaz(t, 500, 1500);
  return (
    <g>
      <rect width={1920} height={1080} fill="#f3e4c8" /><Sun x={1700} y={180} frame={frame} />
      <rect y={860} width={1920} height={220} fill="#c9b79a" />
      <g opacity={1 - easeOut(t) * 0.6}><House x={240} y={860} s={2} /><g transform="translate(470 840)"><rect x={-90} y={-50} width={180} height={50} rx={16} fill="#c0392b" /><circle cx={-50} cy={4} r={18} fill="#333" /><circle cx={50} cy={4} r={18} fill="#333" /></g></g>
      <Figure x={x} y={900} h={260} color="#5b7fa6" walk={Math.sin(frame / 5)} />
      <circle cx={x + 40} cy={720} r={30 + 6 * Math.sin(frame / 6)} fill="#ffe08a" opacity={0.9} /><circle cx={x + 40} cy={720} r={60} fill="#ffe08a" opacity={0.3} />
      <Caption89 y={130} text="куру кол келдик, куру кол кетебиз — жакшы амал гана калат" size={45} />
    </g>
  );
};
// A clear mountain spring: you can see every pebble — a picture of purity (al-Quddus).
const PureSpring: React.FC<P> = ({ frame }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} /><Mountains y={480} />
    <path d="M760 520 Q900 700 820 1080 L1180 1080 Q1060 700 1000 520 Z" fill="#bfe8fb" />
    {Array.from({ length: 26 }).map((_, i) => <ellipse key={i} cx={840 + noise(i) * 300} cy={700 + noise(i + 4) * 360} rx={16 + noise(i + 2) * 14} ry={10} fill={["#9a8f7a", "#c9b79a", "#7d8fa3"][i % 3]} opacity={0.85} />)}
    {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${860 + i * 34} ${((frame * 4 + i * 90) % 560) + 520} q10 20 0 40`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.7} />)}
    <Hills y={860} color={GRASS_DARK} />
    <Caption89 y={130} text="аль-Куддус — бардык кемчиликтен таза" />
  </g>
);
// A green garden with one tree and a small fence; the wind rustles the leaves (no people shown).
const GardenTree: React.FC<P> = ({ frame }) => (
  <g>
    <rect width={1920} height={1080} fill="#d8f0d0" />
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={960} cy={300} r={120 + i * 90} fill="#fff8d0" opacity={0.18} />)}
    <Hills y={720} color={GRASS} />
    {[200, 420, 1500, 1720].map((x, i) => <Tree key={i} x={x} y={860} s={0.9} frame={frame} fruit="#e74c3c" />)}
    <Tree x={960} y={880} s={1.8} frame={frame} fruit="#f1c40f" />
    {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={760 + i * 50} y={860} width={14} height={90} fill="#f3e7d3" />)}
    <rect x={750} y={880} width={440} height={12} fill="#f3e7d3" />
    <Caption89 y={130} text="Аллах эскерткен: «Бул даракка жакындабагыла»" />
  </g>
);
// A peaceful valley: smoke from houses, doves flying, a calm river.
const PeaceValley: React.FC<P> = ({ frame }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} /><Sun x={1600} y={170} frame={frame} /><Mountains y={520} /><Hills y={740} />
    {[360, 640, 1240, 1520].map((x, i) => <g key={i}><House x={x} y={830} s={1.6} />{[0, 1, 2].map((k) => <circle key={k} cx={x + 30 + Math.sin(frame / 15 + k) * 10} cy={700 - ((frame + k * 30) % 90) * 1.2} r={14 + k * 4} fill="#fff" opacity={0.5} />)}</g>)}
    <River frame={frame} y={930} />
    {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${((frame * 2.5 + i * 420) % 2200) - 140} ${260 + i * 40})`}><ellipse rx={26} ry={12} fill="#fff" /><path d={`M-6 0 q-20 ${-16 - Math.sin(frame / 4 + i) * 10} -30 -2 M6 0 q20 ${-16 - Math.sin(frame / 4 + i) * 10} 30 -2`} stroke="#fff" strokeWidth={8} fill="none" /></g>)}
    <Caption89 y={130} text="Ас-Салам — тынчтык Андан келет: «Ассалому алейкум!»" size={50} />
  </g>
);
// Dawn: azan waves spread from the minaret; house windows light up one by one.
const AzanDawn: React.FC<P & { cap?: string }> = ({ frame, t, cap }) => {
  const lit = easeOut(Math.min(1, t * 1.3)) * 8;
  return (
    <g>
      <defs><linearGradient id="dawn14" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b4a7a" /><stop offset="1" stopColor="#f6b77a" /></linearGradient></defs>
      <rect width={1920} height={1080} fill="url(#dawn14)" />
      <Mosque x={960} y={860} s={1.4} glow={1} />
      {[0, 1, 2, 3].map((i) => { const r = 60 + ((frame * 2.5 + i * 90) % 360); return <circle key={i} cx={960} cy={420} r={r} fill="none" stroke="#ffe08a" strokeWidth={5} opacity={0.6 * (1 - r / 420)} />; })}
      {Array.from({ length: 8 }).map((_, i) => { const x = i < 4 ? 120 + i * 150 : 1260 + (i - 4) * 150, o = Math.max(0, Math.min(1, lit - i));
        return <g key={i}><rect x={x} y={760} width={120} height={140} fill="#5a4a6a" /><path d={`M${x - 10} 760 L${x + 60} 700 L${x + 130} 760 Z`} fill="#7a3a3a" /><rect x={x + 40} y={800} width={40} height={40} fill={o > 0 ? "#ffd34d" : "#2a2f45"} /></g>; })}
      <rect y={900} width={1920} height={180} fill="#4a3a4a" />
      <Caption89 y={130} text={cap ?? "«Хаййа алас-салах · Хаййа алал-фалах»"} color="#fff" />
    </g>
  );
};
// A strong bridge over a windy river; a child crosses it safely and smiles (trust in al-Mu'min).
const SafeBridge: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} /><Cloud x={300} y={150} frame={frame} speed={1.2} /><Cloud x={1200} y={200} s={0.8} frame={frame} speed={1.4} />
    <rect y={640} width={1920} height={440} fill={GRASS_DARK} />
    <path d="M0 860 C500 780 1400 960 1920 860 L1920 1080 L0 1080 Z" fill={WATER} />
    {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${((i * 300 + frame * 6) % 2100) - 100} ${920 + (i % 3) * 40} q30 -14 60 0 q30 14 60 0`} stroke="#fff" strokeWidth={5} fill="none" />)}
    <rect x={300} y={720} width={1320} height={40} fill="#7a4f2a" />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={320 + i * 110} y={660} width={14} height={70} fill="#5a3a1a" />)}
    <rect x={300} y={650} width={1320} height={12} fill="#5a3a1a" />
    <KidFigure x={Kaz(t, 420, 1500)} y={560} frame={frame} s={0.9} />
    <Caption89 y={130} text="Аль-Мумин — ишенимиңди жерге таштабайт" />
  </g>
);
// A storm hits the mountain; the mountain stands still; the storm passes and the sun comes out.
const MountainStorm: React.FC<P> = ({ frame, t }) => {
  const calm = easeOut(Math.max(0, t * 2 - 1));
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><rect width={1920} height={1080} fill="#39445a" opacity={0.85 * (1 - calm)} />
      <Sun x={1600} y={180} frame={frame} r={70 * calm + 1} />
      <path d="M260 1080 L960 260 L1660 1080 Z" fill={MOUNT_DARK} /><path d="M860 380 L960 260 L1060 380 L1010 360 L960 400 L910 360 Z" fill={SNOW} />
      <g opacity={1 - calm}>
        {Array.from({ length: 40 }).map((_, i) => { const y = noise(i) * 1000, x = ((frame * 30 + noise(i + 2) * 1920) % 2200) - 200; return <line key={i} x1={x} y1={y} x2={x - 120} y2={y + 20} stroke="#cfd8e3" strokeWidth={4} opacity={0.6} />; })}
        {Math.floor(frame / 9) % 7 === 0 ? <path d="M1300 120 l-60 160 h50 l-70 180" stroke="#ffe08a" strokeWidth={10} fill="none" /> : null}
      </g>
      <Caption89 y={130} text="Аль-Азиз — Ал дайыма жеңет, эч качан алсыз эмес" color={calm > 0.5 ? "#1f3b57" : "#fff"} size={50} />
    </g>
  );
};
// The sun lights the whole field; a child closes their eyes — only around the child it is dark; they open them again.
const SunEyesClosed: React.FC<P> = ({ frame, t }) => {
  const shut = t > 0.3 && t < 0.7 ? Math.min(1, (t - 0.3) * 8, (0.7 - t) * 8) : 0;
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Sun x={960} y={200} frame={frame} r={90} />
      {Array.from({ length: 16 }).map((_, i) => { const a = (i / 16) * Math.PI * 2; return <line key={i} x1={960 + Math.cos(a) * 130} y1={200 + Math.sin(a) * 130} x2={960 + Math.cos(a) * 190} y2={200 + Math.sin(a) * 190} stroke="#ffd34d" strokeWidth={8} />; })}
      <Hills y={720} />{[260, 520, 1400, 1680].map((x, i) => <Tree key={i} x={x} y={880} frame={frame} />)}
      <circle cx={960} cy={760} r={260} fill="#1f2a44" opacity={0.85 * shut} />
      <KidFigure x={960} y={700} frame={frame} s={1} />
      <text x={960} y={1010} textAnchor="middle" fontSize={44} fontWeight={700} fill="#1f3b57">{shut > 0.5 ? "көзүн жумду — караңгы өзүнө гана" : "көзүн ачты — бардык жер жарык"}</text>
      <Caption89 y={110} text="Аллахтын дини — күн сыяктуу" />
    </g>
  );
};
// An empty ring: a golden champion's belt shines, then its glow slowly fades (worldly greatness passes).
const BeltFade: React.FC<P> = ({ frame, t }) => {
  const o = 1 - easeInOut(Math.min(1, t * 1.2)) * 0.85;
  return (
    <g>
      <rect width={1920} height={1080} fill="#20242f" />
      <path d="M260 860 L1660 860 L1820 1080 L100 1080 Z" fill="#3a6fb0" />
      {[0, 1, 2].map((i) => <line key={i} x1={300} y1={560 + i * 90} x2={1620} y2={560 + i * 90} stroke="#c0392b" strokeWidth={10} />)}
      <rect x={290} y={520} width={20} height={350} fill="#ddd" /><rect x={1610} y={520} width={20} height={350} fill="#ddd" />
      <circle cx={960} cy={560} r={260} fill="#ffe08a" opacity={0.25 * o} />
      <g opacity={0.3 + 0.7 * o}><rect x={700} y={520} width={520} height={90} rx={30} fill="#3b2a1a" /><ellipse cx={960} cy={565} rx={110} ry={80} fill="#e3b04b" stroke="#fff3c0" strokeWidth={6} /><Sparkle x={960} y={565} s={1.4} c="#fff3c0" /></g>
      <Caption89 y={130} text="дүйнөнүн «улуулугу» өтүп кетет — улуулук Аллахка гана" color="#ffe08a" size={50} />
    </g>
  );
};
// Camera zoom: galaxy → Earth → a town → a child reading the Qur'an.
const CosmicZoom: React.FC<P & { cap?: string }> = ({ frame, t, cap }) => {
  const ph = Math.min(2.999, t * 3), k = ph % 1;
  return (
    <g>
      {ph < 1 ? <g><rect width={1920} height={1080} fill={NIGHT} /><Stars frame={frame} n={200} />
        <g transform={`translate(960 540) scale(${1 + k * 3}) rotate(${frame * 0.2})`}>{Array.from({ length: 160 }).map((_, i) => { const a = i * 0.35, r = i * 2.4; return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r * 0.5} r={3} fill="#e8e0ff" />; })}</g></g> : null}
      {ph >= 1 && ph < 2 ? <g><rect width={1920} height={1080} fill={NIGHT} /><Stars frame={frame} n={120} />
        <g transform={`translate(960 540) scale(${0.6 + k * 1.6}) rotate(${frame * 0.15})`}><circle r={300} fill="#2f7fc8" /><path d="M-200 -100 q80 -90 200 -40 q60 60 0 140 q-120 60 -200 -10 z M60 -230 q120 20 150 110 q-60 60 -140 20 z" fill="#5bb06a" /></g></g> : null}
      {ph >= 2 ? <Room frame={frame}><rect x={720} y={620} width={480} height={30} rx={8} fill="#7a4f2a" /><path d="M820 620 L960 590 L1100 620 L960 640 Z" fill="#2a7f5a" /><path d="M960 590 v50" stroke="#d9a21b" strokeWidth={4} /><KidFigure x={960} y={480} frame={frame} s={1.1} /></Room> : null}
      <Caption89 y={130} text={cap ?? "ушунчалык чоң ааламдын Раббиси — бизге Куран түшүрдү"} color={ph >= 2 ? "#1f3b57" : "#ffe08a"} size={50} />
    </g>
  );
};
// Apple garden: the branch full of fruit bows down; the empty branch points up (humility).
const FruitBow: React.FC<P> = ({ frame, t }) => {
  const b = easeInOut(Math.min(1, t * 1.5));
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Sun x={1650} y={160} frame={frame} /><Hills y={820} />
      <rect x={930} y={380} width={60} height={600} rx={20} fill={TRUNK} />
      <path d={`M960 520 Q1250 ${480 + 120 * b} 1520 ${520 + 260 * b}`} stroke={TRUNK} strokeWidth={26} fill="none" />
      {Array.from({ length: 9 }).map((_, i) => { const p = 0.3 + i * 0.08, x = 960 + 560 * p, y = 520 + (p * p) * 260 * b + 30; return <g key={i}><circle cx={x} cy={y} r={26} fill="#e74c3c" /><ellipse cx={x + 10} cy={y - 30} rx={22} ry={10} fill={LEAF} /></g>; })}
      <path d="M960 520 Q700 420 440 260" stroke={TRUNK} strokeWidth={22} fill="none" />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={560 + i * 100} cy={340 + i * 50} rx={26} ry={12} fill={LEAF} />)}
      <text x={1440} y={940} textAnchor="middle" fontSize={40} fontWeight={700} fill="#1f3b57">мөмөлүү бутак — ийилет</text>
      <text x={440} y={220} textAnchor="middle" fontSize={40} fontWeight={700} fill="#1f3b57">бош бутак — өйдө</text>
      <Caption89 y={110} text="кичипейил бол" />
    </g>
  );
};
// An ant carries a tiny grain; the grain turns into a shining star — even a speck of good is seen (az-Zalzala 7–8).
const AntStar: React.FC<P> = ({ frame, t }) => {
  const x = Kaz(Math.min(1, t * 1.2), 360, 1500), glow = easeOut(Math.max(0, t * 2 - 0.6));
  return (
    <g>
      <rect width={1920} height={1080} fill="#f3e7d3" /><rect y={760} width={1920} height={320} fill="#c9a77a" />
      {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={noise(i) * 1920} cy={790 + noise(i + 3) * 280} r={3 + noise(i + 1) * 5} fill="#a8875e" />)}
      <g transform={`translate(${x} 740) scale(2.2)`}>
        <ellipse cx={-26} cy={0} rx={18} ry={14} fill="#2b2b2b" /><ellipse cx={4} cy={0} rx={14} ry={12} fill="#2b2b2b" /><circle cx={30} cy={-4} r={13} fill="#2b2b2b" />
        {[-20, 0, 18].map((xx, i) => <path key={i} d={`M${xx} 4 l${-10 + Math.sin(frame / 3 + i) * 4} 22 M${xx} 4 l${10 - Math.sin(frame / 3 + i) * 4} 22`} stroke="#2b2b2b" strokeWidth={4} />)}
        <ellipse cx={40} cy={-30} rx={14} ry={9} fill="#d9a21b" />
        <circle cx={40} cy={-30} r={30 * glow} fill="#ffe08a" opacity={0.5 * glow} />
        {glow > 0.2 ? <Sparkle x={40} y={-30} s={0.5 + 0.5 * glow + 0.08 * Math.sin(frame / 5)} /> : null}
      </g>
      <Caption89 y={130} text="зарредей жакшылык да жазылат — «аны көрөт»" />
      <text x={960} y={230} textAnchor="middle" fontSize={40} fontWeight={700} fill="#56645c">Зилзала, 7–8</text>
    </g>
  );
};
// Microscope view: small round and rod-shaped bacteria moving.
const Microscope: React.FC<P & { cap?: string }> = ({ frame, cap }) => (
  <g>
    <rect width={1920} height={1080} fill="#1f2a44" />
    <circle cx={960} cy={580} r={420} fill="#e8f6e0" stroke="#3b4a6a" strokeWidth={40} />
    <clipPath id="mic14"><circle cx={960} cy={580} r={400} /></clipPath>
    <g clipPath="url(#mic14)">
      {Array.from({ length: 30 }).map((_, i) => { const x = 560 + ((noise(i) * 800 + frame * (0.5 + noise(i + 1))) % 800), y = 180 + noise(i + 7) * 800 + Math.sin(frame / 20 + i) * 20;
        return i % 2 ? <circle key={i} cx={x} cy={y} r={18} fill={i % 4 === 1 ? "#6cc46a" : "#e3a04b"} opacity={0.8} /> : <rect key={i} x={x} y={y} width={60} height={20} rx={10} fill="#5aa0d8" opacity={0.8} transform={`rotate(${noise(i + 3) * 180} ${x + 30} ${y + 10})`} />; })}
    </g>
    <Caption89 y={110} text={cap ?? "көзгө көрүнбөгөн кичинекей жандыктарды да Аллах жараткан"} color="#ffe08a" size={46} />
  </g>
);

// ---- lessons 016 / 017 (Studio VID-009 + VID-010) ----
// Ten little lamps inside a heart: how much "light" (nur) the heart holds right now.
const HEART_LAMPS = [[-70, -110], [0, -100], [70, -110], [-100, -60], [-35, -55], [35, -55], [100, -60], [-50, -5], [50, -5], [0, 30]];
const HeartLamps: React.FC<{ x: number; y: number; s: number; n: number; frame: number; fill?: string }> = ({ x, y, s, n, frame, fill = "#7a2a33" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={HEART_PATH} fill={fill} stroke="#fff" strokeWidth={3} />
    {HEART_LAMPS.map(([lx, ly], i) => (
      <g key={i}>
        {i < n ? <circle cx={lx} cy={ly} r={24} fill="#ffe08a" opacity={0.22 + 0.1 * Math.sin(frame / 8 + i)} /> : null}
        <circle cx={lx} cy={ly} r={14} fill={i < n ? "#ffe08a" : "#4a3040"} />
      </g>
    ))}
  </g>
);
// A greasy pan: water only beads on the grease; a special dish soap makes it shine (iman cleans the heart).
const GreasePan: React.FC<P> = ({ frame, t }) => {
  const soap = t > 0.45, k = easeOut(Math.max(0, Math.min(1, (t - 0.45) / 0.4)));
  return (
    <g>
      <rect width={1920} height={1080} fill="#e8f1f5" />
      <rect y={760} width={1920} height={320} fill="#b9c7cf" />
      <path d="M760 160 h260 v60 h-60 v80 h-60 v-80 h-140 z" fill="#9aa7b0" />
      {!soap ? Array.from({ length: 10 }).map((_, i) => <rect key={i} x={926} y={300 + ((frame * 14 + i * 40) % 340)} width={14} height={28} rx={7} fill={WATER} opacity={0.7} />) : null}
      <ellipse cx={960} cy={700} rx={360} ry={110} fill="#5d6770" />
      <ellipse cx={960} cy={690} rx={320} ry={90} fill="#c9d2d8" />
      <rect x={1300} y={670} width={360} height={40} rx={20} fill="#3b3f45" />
      {[[-140, -10, 60], [60, 20, 80], [170, -20, 44], [-30, -40, 36]].map(([dx, dy, r], i) => <ellipse key={i} cx={960 + dx} cy={690 + dy} rx={r} ry={r * 0.45} fill="#c9a43a" opacity={soap ? 0.85 * (1 - k) : 0.85} />)}
      {!soap ? [[-150, -14], [50, 14], [80, 26], [160, -24]].map(([dx, dy], i) => <circle key={i} cx={960 + dx} cy={690 + dy} r={9} fill="#e8f6ff" />) : null}
      {soap ? Array.from({ length: 26 }).map((_, i) => { const a = noise(i) * Math.PI * 2, r = noise(i + 5) * 280;
        return <circle key={i} cx={960 + Math.cos(a) * r} cy={690 + Math.sin(a) * r * 0.28 - ((frame * 1.5 + i * 20) % 60) * (1 - k)} r={(14 + noise(i + 9) * 18) * (1 - k * 0.8)} fill="#fff" stroke="#bfe3f7" strokeWidth={2} opacity={0.9 * (1 - k * 0.7)} />; }) : null}
      {k > 0.7 ? [[-200, -30], [120, -10], [30, 30]].map(([dx, dy], i) => <Sparkle key={i} x={960 + dx} y={690 + dy} s={1.1 + 0.3 * Math.sin(frame / 5 + i)} />) : null}
      {soap ? <g transform="translate(400 760)"><rect x={-60} y={-260} width={120} height={260} rx={30} fill="#4caf7a" /><rect x={-20} y={-310} width={40} height={60} fill="#2a7f5a" /><circle cx={0} cy={-130} r={36} fill="#fff" opacity={0.85} /></g> : null}
      <Caption89 y={130} text={soap ? "атайын каражат менен — идиш жаркырайт" : "суу менен жууса — май кетпейт"} />
      {k > 0.8 ? <text x={960} y={1000} textAnchor="middle" fontSize={46} fontWeight={800} fill="#1f3b57">жүрөк үчүн ушундай каражат — ыйман</text> : null}
    </g>
  );
};
// Invisible waves spread from a tower; the phone receives them and lights up (the heart is a receiver).
const SignalPhone: React.FC<P> = ({ frame, t }) => {
  const on = easeOut(Math.min(1, t * 2));
  return (
    <g>
      <rect width={1920} height={1080} fill="#203052" />
      <Stars frame={frame} n={50} h={500} />
      <path d="M300 900 L360 420 L420 900 M330 640 h60 M318 760 h84" stroke="#9aa7b0" strokeWidth={10} fill="none" />
      <circle cx={360} cy={410} r={14} fill="#ff6b6b" opacity={0.5 + 0.5 * Math.sin(frame / 6)} />
      {[0, 1, 2, 3, 4, 5].map((i) => { const r = 10 + ((frame * 4 + i * 130) % 780);
        return <path key={i} d={`M${360 + r * 0.7} ${410 - r * 0.7} A ${r} ${r} 0 0 1 ${360 + r * 0.7} ${410 + r * 0.7}`} stroke="#8fd3ff" strokeWidth={6} fill="none" opacity={0.6 * (1 - r / 790)} strokeDasharray="20 18" />; })}
      <rect y={900} width={1920} height={180} fill="#2c3d5e" />
      <g transform="translate(1320 560)">
        <rect x={-130} y={-240} width={260} height={480} rx={36} fill="#1a1a1a" />
        <rect x={-112} y={-210} width={224} height={420} rx={18} fill={on > 0.5 ? "#6fd0ff" : "#2a3446"} />
        <g opacity={on}>
          {[0, 1, 2].map((i) => { const r = 40 + i * 38; return <path key={i} d={`M${-r * 0.7} ${40 - r * 0.7} A ${r} ${r} 0 0 1 ${r * 0.7} ${40 - r * 0.7}`} stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" />; })}
          <circle cx={0} cy={40} r={14} fill="#fff" />
        </g>
      </g>
      <Caption89 y={130} text="толкун көзгө көрүнбөйт — бирок телефон аны кабыл алат" color="#ffe08a" size={48} />
      <text x={960} y={1010} textAnchor="middle" fontSize={44} fontWeight={700} fill="#fff">жүрөк да — нурду кабыл алгыч</text>
    </g>
  );
};
// The lamps inside the heart go out one by one: 10% → 9 → 8 … (when the connection is neglected).
const HeartDrain: React.FC<P> = ({ frame, t }) => {
  const n = Math.max(3, 10 - Math.floor(Math.min(1, t * 1.1) * 8));
  return (
    <g>
      <rect width={1920} height={1080} fill="#1f2a44" />
      <HeartLamps x={960} y={650} s={2.6} n={n} frame={frame} />
      <text x={1600} y={620} textAnchor="middle" fontSize={130} fontWeight={800} fill="#ffe08a">{n}%</text>
      <Caption89 y={130} text="байланыш үзүлсө — нур бара-бара азаят" color="#ffe08a" />
    </g>
  );
};
// Clouds drift, the sun shines, and the heart's lamps light up again (tafakkur: thinking about creation).
const HeartFill: React.FC<P> = ({ frame, t }) => {
  const n = Math.min(10, 3 + Math.floor(Math.min(1, t * 1.2) * 8));
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Sun x={1620} y={180} frame={frame} />
      <Cloud x={100} y={170} frame={frame} speed={1} /><Cloud x={800} y={260} s={0.8} frame={frame} speed={0.8} />
      <Hills y={880} />
      {[0, 1, 2, 3].map((i) => <line key={i} x1={1620} y1={180} x2={960 + (i - 1.5) * 70} y2={480} stroke="#ffb400" strokeWidth={6} opacity={0.4 + 0.25 * Math.sin(frame / 6 + i)} strokeDasharray="24 18" />)}
      <HeartLamps x={960} y={720} s={2.2} n={n} frame={frame} fill="#c0392b" />
      <Caption89 y={130} text="ойлонуп, Аллахты эстесең — нур кайра келет" />
    </g>
  );
};
// A quiet night room: a prayer mat on the floor, a lamp glowing, the moon in the window (no person shown).
const PrayerMatNight: React.FC<P> = ({ frame }) => (
  <Room frame={frame} night>
    <circle cx={1560} cy={270} r={46} fill="#f7f1c8" />
    <path d="M520 1000 L1100 1000 L1000 820 L620 820 Z" fill="#2a7f5a" />
    <path d="M600 980 L1020 980 L950 850 L670 850 Z" fill="none" stroke="#d9a21b" strokeWidth={8} />
    <path d="M770 860 q40 -50 80 0" fill="none" stroke="#d9a21b" strokeWidth={8} />
    <g transform="translate(1180 700)">
      <circle cx={0} cy={-40} r={90 + 8 * Math.sin(frame / 7)} fill="#ffe08a" opacity={0.22} />
      <rect x={-30} y={-20} width={60} height={20} fill="#7a4f2a" /><path d="M-24 -20 q24 -70 48 0 z" fill="#ffd34d" />
    </g>
    <Caption89 y={130} text="түн жымжырт — Аллахты эстөөгө эң жакшы убакыт" color="#ffe08a" size={50} />
  </Room>
);
// A grey stone heart; drops fall on it and it slowly turns soft and pink again.
const StoneHeart: React.FC<P> = ({ frame, t }) => {
  const k = easeInOut(Math.max(0, Math.min(1, (t - 0.15) * 1.4)));
  const mix = (a: number[], b: number[]) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`;
  return (
    <g>
      <rect width={1920} height={1080} fill="#e9eef3" />
      <g transform="translate(960 700) scale(2.6)">
        <path d={HEART_PATH} fill={mix([128, 132, 140], [232, 110, 130])} />
        {k < 0.9 ? <path d="M-60 -90 l30 30 l-20 30 M40 -110 l-20 40 l30 20 M-20 10 l20 -20" stroke="#5f646b" strokeWidth={4} fill="none" opacity={1 - k} /> : null}
      </g>
      {Array.from({ length: 8 }).map((_, i) => { const y = 190 + ((frame * 6 + i * 37) % 70);
        return <path key={i} d={`M${770 + i * 55} ${y} q-12 22 0 30 q12 -8 0 -30 z`} fill={WATER} opacity={0.8} />; })}
      {k > 0.8 ? <Sparkle x={1190} y={420} s={1.4} /> : null}
      <Caption89 y={130} text={k < 0.5 ? "күнөө көбөйсө — жүрөк таштай катат" : "Аллахты эстесең — жүрөк кайра жумшарат"} />
    </g>
  );
};
// Phone at 5%: plugged in, pulled out at 8%, drops to 3%, plugged again … (we never let the heart charge fully).
const PhoneUnplug: React.FC<P> = ({ frame, t }) => {
  const c = (t * 2) % 1;
  const plugged = c > 0.15 && c < 0.55;
  const lv = c < 0.15 ? 5 - (c / 0.15) * 2 : c < 0.55 ? 3 + ((c - 0.15) / 0.4) * 5 : 8 - ((c - 0.55) / 0.45) * 5;
  return (
    <g>
      <rect width={1920} height={1080} fill="#f5ead7" />
      <g transform="translate(860 540)">
        <rect x={-170} y={-330} width={340} height={640} rx={44} fill="#222" /><rect x={-150} y={-300} width={300} height={580} rx={26} fill="#fdfdfd" />
        <rect x={-90} y={-120} width={180} height={300} rx={20} fill="none" stroke="#333" strokeWidth={12} /><rect x={-30} y={-148} width={60} height={24} rx={6} fill="#333" />
        <rect x={-72} y={162 - (264 * lv) / 100} width={144} height={(264 * lv) / 100} rx={8} fill="#e74c3c" opacity={0.6 + 0.4 * Math.sin(frame / 4)} />
        <text x={0} y={-180} textAnchor="middle" fontSize={64} fontWeight={800} fill="#e74c3c">{Math.round(lv)}%</text>
        {plugged ? <path d="M-10 0 l-30 50 h30 l-10 50 l40 -70 h-30 l10 -30 z" fill="#2a7f5a" transform="translate(0 -40) scale(1.4)" /> : null}
      </g>
      <path d={`M${plugged ? 860 : 1060} ${plugged ? 880 : 980} C 1200 1010 1400 960 1620 880`} stroke="#444" strokeWidth={14} fill="none" />
      <rect x={plugged ? 830 : 1030} y={plugged ? 860 : 960} width={60} height={40} rx={8} fill="#666" />
      <rect x={1580} y={760} width={120} height={160} rx={16} fill="#fff" stroke="#bbb" strokeWidth={6} /><circle cx={1620} cy={840} r={10} fill="#333" /><circle cx={1660} cy={840} r={10} fill="#333" />
      <Caption89 y={130} text={plugged ? "заряддалып жатат…" : c < 0.15 ? "заряд аз калды…" : "толмоюн суурап алдык!"} />
    </g>
  );
};
// A 40-day calendar: each day gets a tick (or a star) and the heart fills with light.
const Calendar40: React.FC<P & { stars?: boolean; cap?: string }> = ({ frame, t, stars, cap }) => {
  const n = Math.min(40, Math.floor(easeInOut(Math.min(1, t * 1.15)) * 40.99));
  return (
    <g>
      <rect width={1920} height={1080} fill="#f5ead7" />
      <rect x={160} y={220} width={1060} height={760} rx={24} fill="#fff" stroke="#c99c6e" strokeWidth={8} />
      <rect x={160} y={220} width={1060} height={100} rx={24} fill="#c8443a" />
      <text x={690} y={292} textAnchor="middle" fontSize={56} fontWeight={800} fill="#fff">40 КҮН</text>
      {Array.from({ length: 40 }).map((_, i) => { const cx = 220 + (i % 8) * 125, cy = 350 + Math.floor(i / 8) * 122;
        return (
          <g key={i}>
            <rect x={cx} y={cy} width={110} height={106} rx={12} fill={i < n ? "#fff3c0" : "#f4f4f4"} stroke="#ddd" strokeWidth={3} />
            <text x={cx + 14} y={cy + 32} fontSize={26} fill="#888">{i + 1}</text>
            {i < n ? (stars ? <Sparkle x={cx + 62} y={cy + 62} s={1.3} /> : <path d={`M${cx + 30} ${cy + 62} l18 20 l36 -40`} stroke="#2a7f5a" strokeWidth={10} fill="none" strokeLinecap="round" />) : null}
          </g>
        ); })}
      <HeartLamps x={1570} y={680} s={1.6} n={Math.round(n / 4)} frame={frame} fill="#c0392b" />
      <Caption89 y={150} text={cap ?? "кырк күн туруктуу байланыш — жүрөк толот"} />
    </g>
  );
};
// Letter-like strokes fly in from everywhere and line up into rows on a shining page (no real verse text shown).
const LettersPage: React.FC<P> = ({ frame, t }) => {
  const k = easeInOut(Math.min(1, t * 1.3));
  return (
    <g>
      <rect width={1920} height={1080} fill="#1f2a44" />
      <circle cx={960} cy={600} r={440 + 10 * Math.sin(frame / 9)} fill="#ffe08a" opacity={0.12 * k} />
      <rect x={620} y={240} width={680} height={740} rx={18} fill="#fdf6e3" stroke="#d9a21b" strokeWidth={10} />
      <rect x={650} y={270} width={620} height={680} rx={10} fill="none" stroke="#2a7f5a" strokeWidth={4} />
      {Array.from({ length: 60 }).map((_, i) => { const row = Math.floor(i / 6), col = i % 6, tx = 1230 - col * 100, ty = 330 + row * 62;
        const sx = noise(i) * 1920, sy = noise(i + 40) * 1080, d = Math.max(0, Math.min(1, k * 1.6 - (i / 60) * 0.6));
        const x = sx + (tx - sx) * d, y = sy + (ty - sy) * d;
        return <path key={i} d={`M${x} ${y} q-14 -18 -30 0 q-10 14 -40 6 m50 -30 v-14`} stroke={d < 1 ? "#ffe08a" : "#1f3b57"} strokeWidth={5} fill="none" strokeLinecap="round" />; })}
      <Caption89 y={130} text="ушул эле тамгалар — бирок окшошун эч ким түзө албайт" color="#ffe08a" size={46} />
    </g>
  );
};
const LionHead: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: 14 }).map((_, i) => { const a = (i / 14) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 105} cy={Math.sin(a) * 105} r={46} fill="#b5651d" />; })}
    <circle r={100} fill="#c07a2a" /><circle r={82} fill="#e3a04b" />
    <circle cx={-62} cy={-70} r={22} fill="#e3a04b" /><circle cx={62} cy={-70} r={22} fill="#e3a04b" />
    <circle cx={-30} cy={-20} r={10} fill="#2b1d14" /><circle cx={30} cy={-20} r={10} fill="#2b1d14" />
    <path d="M-16 12 h32 l-16 16 z" fill="#5a3a1a" /><ellipse cx={0} cy={50} rx={26} ry={16} fill="#8a3b3b" />
  </g>
);
// A lion jumps out of a bush and a child steps back (fear that makes you run) → a calm starry sky (awe, respect).
const LionBush: React.FC<P> = ({ frame, t }) => {
  if (t > 0.55) {
    return (
      <g>
        <rect width={1920} height={1080} fill={NIGHT} /><Stars frame={frame} n={170} />
        <Hills y={880} color="#1d2b4a" />
        <KidFigure x={960} y={700} frame={frame} s={0.9} />
        <Caption89 y={130} text="Аллахтан коркуу — Аны абдан урматтоо" color="#ffe08a" />
      </g>
    );
  }
  const pop = easeOut(Math.min(1, Math.max(0, (t - 0.1) * 5)));
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Sun x={1650} y={170} frame={frame} /><Ground y={860} />
      <LionHead x={1240} y={900 - 250 * pop} s={1.1} />
      {[1020, 1120, 1240, 1360, 1460].map((x, i) => <circle key={i} cx={x} cy={880 - (i % 2) * 30} r={110} fill={i % 2 ? "#3e8a3a" : "#4e9a46"} />)}
      <KidFigure x={Kaz(pop, 640, 480)} y={740} frame={frame} s={0.9} arm={60 * pop} happy={false} />
      <Caption89 y={130} text="арстандан коркуу — андан качасың" />
    </g>
  );
};
// People hurry past a mother with heavy bags; one child stops and helps carry them.
const HelpBags: React.FC<P> = ({ frame, t }) => {
  const help = easeOut(Math.max(0, Math.min(1, (t - 0.45) * 3)));
  return (
    <g>
      <rect width={1920} height={1080} fill="#dfe9f2" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i * 400 + 40} y={300 + (i % 2) * 80} width={320} height={600} fill={["#c9b8a6", "#b7c4cf", "#d6c3a0", "#bfb0c9", "#c4cfb7"][i]} />)}
      <rect y={860} width={1920} height={220} fill="#b8b2a6" />
      {[0, 1, 2].map((i) => <Figure key={i} x={((frame * 5 + i * 760) % 2300) - 200} y={900} h={250} color={["#7a6aa6", "#5b7fa6", "#a65b5b"][i]} walk={Math.sin(frame / 5 + i)} />)}
      <Figure x={1150} y={900} h={260} color="#c9516f" headwear="scarf" />
      <Figure x={1250} y={900} h={140} color="#e3a04b" /><Figure x={1310} y={900} h={120} color="#6ab07a" />
      <g transform={`translate(1050 900)`}><rect x={-40} y={-70} width={80} height={70} rx={10} fill="#8a5a2b" /></g>
      <g transform={`translate(${Kaz(help, 960, 1000)} ${900 - 110 * help})`}><rect x={-40} y={-70} width={80} height={70} rx={10} fill="#8a5a2b" /><path d="M-20 -70 q20 -30 40 0" stroke="#5a3a1a" strokeWidth={6} fill="none" /></g>
      <KidFigure x={Kaz(help, 680, 920)} y={740} frame={frame} s={0.75} arm={-30 * help} />
      <Caption89 y={130} text={help > 0.5 ? "таза жүрөк — кыйналган адамды байкайт" : "адамдар шашып өтүп кетишет…"} size={52} />
    </g>
  );
};
// Chasing your shadow: it runs ahead. Turn to the sun and walk: the shadow follows you (the world and the Hereafter).
const ShadowChase: React.FC<P> = ({ frame, t }) => {
  const turn = t > 0.5, k = turn ? (t - 0.5) * 2 : t * 2;
  const x = turn ? Kaz(k, 1300, 760) : Kaz(k, 520, 1200);
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Sun x={160} y={260} frame={frame} r={80} /><Hills y={760} /><Ground y={880} c={GRASS_DARK} />
      <ellipse cx={x + 250} cy={895} rx={210} ry={24} fill="#000" opacity={0.25} />
      <KidFigure x={x} y={760} frame={frame} s={0.85} happy={turn} arm={turn ? 0 : 30 * Math.sin(frame / 3)} />
      <Caption89 y={130} text={turn ? "күнгө бурулсаң — көлөкө артыңдан ээрчийт" : "көлөкөнү кубаласаң — ал качат"} />
      {turn ? <text x={960} y={1030} textAnchor="middle" fontSize={44} fontWeight={700} fill="#fff">Аллахка жакындасаң — дүнүйө өзү жеңил келет</text> : null}
    </g>
  );
};
// Bike, phone and book float outside the heart as tools; inside the heart the light of iman shines.
const ToolsHeart: React.FC<P> = ({ frame }) => {
  const bob = (i: number) => Math.sin(frame / 15 + i) * 10;
  return (
    <g>
      <rect width={1920} height={1080} fill="#eef5ea" />
      <g transform="translate(960 660) scale(2.2)"><path d={HEART_PATH} fill="#e0475b" /><circle cx={0} cy={-55} r={60} fill="#ffe08a" opacity={0.3} /><circle cx={0} cy={-55} r={34 + 4 * Math.sin(frame / 7)} fill="#ffe08a" /></g>
      <g transform={`translate(360 ${640 + bob(0)})`} stroke="#2a5a8a" strokeWidth={10} fill="none">
        <circle cx={-90} cy={60} r={70} /><circle cx={110} cy={60} r={70} /><path d="M-90 60 L-10 -40 L80 -40 L110 60 M-10 -40 L20 60 L80 -40 M70 -70 h40" />
      </g>
      <g transform={`translate(1580 ${480 + bob(1)})`}><rect x={-70} y={-130} width={140} height={260} rx={22} fill="#222" /><rect x={-58} y={-112} width={116} height={224} rx={10} fill="#6fd0ff" /></g>
      <g transform={`translate(1560 ${860 + bob(2)})`}><path d="M-120 -60 L0 -40 L120 -60 L120 60 L0 80 L-120 60 Z" fill="#c8443a" /><path d="M0 -40 V80" stroke="#fff" strokeWidth={6} /></g>
      {[[360, 800], [1580, 660], [1560, 980]].map(([x, y], i) => <text key={i} x={x} y={y} textAnchor="middle" fontSize={40} fontWeight={700} fill="#56645c">курал</text>)}
      <Caption89 y={130} text="нерселер — колдо; жүрөктө — ыймандын нуру" />
    </g>
  );
};
// The wind sways a big tree and carries leaves; a child stretches out a hand and feels it (the unseen is real).
const WindTree: React.FC<P> = ({ frame }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} /><Cloud x={200} y={170} frame={frame} speed={2} /><Cloud x={1100} y={230} s={0.7} frame={frame} speed={2.4} />
    <Hills y={820} />
    <g transform={`rotate(${Math.sin(frame / 12) * 3} 700 900)`}><Tree x={700} y={900} s={2.2} frame={frame * 3} /></g>
    {Array.from({ length: 14 }).map((_, i) => { const x = ((frame * 7 + i * 160) % 2100) - 100, y = 300 + noise(i) * 400 + Math.sin(frame / 10 + i) * 40;
      return <ellipse key={i} cx={x} cy={y} rx={16} ry={8} fill={i % 3 ? LEAF : "#9acd5a"} transform={`rotate(${frame * 4 + i * 30} ${x} ${y})`} />; })}
    {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${((frame * 10 + i * 380) % 2200) - 200} ${250 + i * 90} q60 -20 120 0 t120 0`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.7} />)}
    <KidFigure x={1350} y={740} frame={frame} s={0.9} arm={70} />
    <Caption89 y={130} text="шамал көрүнбөйт — бирок бар экенин билебиз" />
  </g>
);
// The sun crosses the sky; at each of the five prayer times the heart gets another charge.
const FivePrayers: React.FC<P> = ({ frame, t }) => {
  const names = ["багымдат", "бешим", "аср", "шам", "куптан"];
  const p = Math.min(1, t * 1.1), lit = Math.min(5, Math.floor(p * 5.2));
  const ang = (i: number) => Math.PI * (0.95 - i * 0.225);
  const a = Math.PI * (0.95 - p * 0.9);
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} />
      <rect width={1920} height={1080} fill={NIGHT} opacity={Math.max(0, (p - 0.7) * 2.5)} />
      <Sun x={960 + Math.cos(a) * 760} y={880 - Math.sin(a) * 600} frame={frame} r={56} />
      <Ground y={880} c={GRASS_DARK} />
      {names.map((nm, i) => { const x = 960 + Math.cos(ang(i)) * 760, y = 880 - Math.sin(ang(i)) * 600;
        return <g key={i}><circle cx={x} cy={y} r={16} fill={i < lit ? "#ffd34d" : "#fff"} stroke="#1f3b57" strokeWidth={4} /><text x={x} y={y + 56} textAnchor="middle" fontSize={36} fontWeight={700} fill={p > 0.75 ? "#fff" : "#1f3b57"}>{nm}</text></g>; })}
      <HeartLamps x={960} y={800} s={1.3} n={lit * 2} frame={frame} fill="#c0392b" />
      <Caption89 y={110} text="күнүнө беш жолу — Аллах менен байланыш" color={p > 0.75 ? "#ffe08a" : "#1f3b57"} />
    </g>
  );
};
// A medal shines (small success) → the gate of a green garden opens (the great success).
const GardenGate: React.FC<P & { cap?: string }> = ({ frame, t: t0, cap }) => {
  const t = cap ? 0.4 + t0 * 0.6 : t0;
  if (t < 0.4) {
    return (
      <g>
        <rect width={1920} height={1080} fill="#20242f" />
        <path d="M900 200 L960 420 L1020 200 Z" fill="#c0392b" /><path d="M860 200 L940 420 M1060 200 L980 420" stroke="#2a6fb0" strokeWidth={22} />
        <circle cx={960} cy={540} r={150} fill="#e3b04b" stroke="#fff3c0" strokeWidth={10} />
        <text x={960} y={580} textAnchor="middle" fontSize={120} fontWeight={800} fill="#fff3c0">1</text>
        <Sparkle x={1110} y={430} s={1.5 + 0.3 * Math.sin(frame / 5)} c="#fff3c0" />
        <Caption89 y={130} text="дүйнөдөгү биринчи орун — кичинекей ийгилик" color="#ffe08a" size={50} />
      </g>
    );
  }
  const k = easeInOut(Math.min(1, (t - 0.4) / 0.45));
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Sun x={1650} y={160} frame={frame} /><Hills y={760} />
      {[220, 460, 1460, 1700].map((x, i) => <Tree key={i} x={x} y={900} s={1.1} frame={frame} fruit={i % 2 ? "#e74c3c" : "#f1c40f"} />)}
      <River frame={frame} y={980} />
      <circle cx={960} cy={600} r={260 * k + 20} fill="#fff8d0" opacity={0.6 * k} />
      <rect x={700} y={340} width={40} height={560} fill="#7a4f2a" /><rect x={1180} y={340} width={40} height={560} fill="#7a4f2a" />
      <path d="M700 350 Q960 200 1220 350" stroke="#7a4f2a" strokeWidth={30} fill="none" />
      <g transform={`translate(740 380) scale(${1 - 0.85 * k} 1)`}><rect width={220} height={520} fill="#2a7f5a" /><rect x={20} y={20} width={180} height={480} fill="none" stroke="#d9a21b" strokeWidth={6} /></g>
      <g transform={`translate(1180 380) scale(${-(1 - 0.85 * k)} 1)`}><rect width={220} height={520} fill="#2a7f5a" /><rect x={20} y={20} width={180} height={480} fill="none" stroke="#d9a21b" strokeWidth={6} /></g>
      <Caption89 y={130} text={cap ?? "эң чоң ийгилик — тозоктон кутулуу"} />
    </g>
  );
};
// A heart with three dark clouds drifting toward it: showing off, arrogance, envy.
const HeartClouds: React.FC<P> = ({ frame, t }) => {
  const k = easeOut(Math.min(1, t * 1.4));
  const labels = ["рия", "кибир", "хасад"];
  return (
    <g>
      <rect width={1920} height={1080} fill="#e8eef5" />
      <g transform="translate(960 700) scale(2.2)"><path d={HEART_PATH} fill="#e0475b" /><circle cx={0} cy={-55} r={30} fill="#ffe08a" opacity={1 - 0.6 * k} /></g>
      {labels.map((lb, i) => { const x = [380, 960, 1540][i], y = [380, 300, 380][i], dx = (960 - x) * 0.35 * k, dy = 60 * k;
        return (
          <g key={i} transform={`translate(${x + dx + Math.sin(frame / 20 + i) * 10} ${y + dy})`}>
            <g fill="#4a4f5c"><ellipse rx={130} ry={56} /><ellipse cx={-80} cy={14} rx={80} ry={44} /><ellipse cx={80} cy={14} rx={90} ry={46} /><ellipse cx={10} cy={-34} rx={70} ry={46} /></g>
            <text y={18} textAnchor="middle" fontSize={50} fontWeight={800} fill="#fff">{lb}</text>
          </g>
        ); })}
      <Caption89 y={130} text="жүрөктүн үч душманы" />
    </g>
  );
};
// Two pots: in one a thorn is watered and grows fast; in the other it dries up and a flower grows in its place.
const TwoPots: React.FC<P> = ({ frame, t }) => {
  const g = easeOut(Math.min(1, t * 1.3)), f = easeOut(Math.max(0, Math.min(1, t * 1.6 - 0.4)));
  return (
    <g>
      <rect width={1920} height={1080} fill="#f3ead8" /><rect y={880} width={1920} height={200} fill="#c99c6e" />
      {[560, 1360].map((x, i) => <path key={i} d={`M${x - 150} 720 L${x + 150} 720 L${x + 110} 900 L${x - 110} 900 Z`} fill="#b5562f" />)}
      <path d={`M560 720 L560 ${720 - 420 * g}`} stroke="#4a6a2a" strokeWidth={14} />
      {Array.from({ length: 8 }).map((_, i) => { const y = 700 - i * 50 * g; return <path key={i} d={`M560 ${y} l${i % 2 ? 40 : -40} -18`} stroke="#4a6a2a" strokeWidth={8} />; })}
      {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={480 + i * 8} y={260 + ((frame * 10 + i * 30) % 200)} width={6} height={20} fill={WATER} opacity={t < 0.8 ? 0.8 : 0} />)}
      <path d={`M1360 720 L1360 ${720 - 200 * (1 - f)}`} stroke="#9a8a6a" strokeWidth={10} opacity={1 - f} />
      <g opacity={f}>
        <path d={`M1360 720 L1360 ${720 - 300 * f}`} stroke={LEAF} strokeWidth={12} />
        <ellipse cx={1320} cy={620} rx={40 * f} ry={16 * f} fill={LEAF} /><ellipse cx={1400} cy={580} rx={40 * f} ry={16 * f} fill={LEAF} />
        {Array.from({ length: 6 }).map((_, i) => { const a = (i / 6) * Math.PI * 2; return <ellipse key={i} cx={1360 + Math.cos(a) * 36 * f} cy={720 - 300 * f + Math.sin(a) * 36 * f} rx={28 * f} ry={18 * f} fill="#e46a8a" transform={`rotate(${(a * 180) / Math.PI} ${1360 + Math.cos(a) * 36 * f} ${720 - 300 * f + Math.sin(a) * 36 * f})`} />; })}
        <circle cx={1360} cy={720 - 300 * f} r={22 * f} fill="#ffd34d" />
      </g>
      <text x={560} y={980} textAnchor="middle" fontSize={44} fontWeight={700} fill="#fff">тойгузсаң — өсөт</text>
      <text x={1360} y={980} textAnchor="middle" fontSize={44} fontWeight={700} fill="#fff">тазаласаң — гүл чыгат</text>
      <Caption89 y={130} text="«Ким аны тазаласа — ийгиликке жетти» (Шамс, 9)" size={50} />
    </g>
  );
};
// Left: a child poses before a mirror in new clothes. Right: another child quietly feeds a cat and smiles.
const SecretGood: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={960} height={1080} fill="#efe4f3" /><rect x={960} width={960} height={1080} fill="#e6f2e4" />
    <rect x={956} width={8} height={1080} fill="#fff" />
    <rect x={120} y={260} width={260} height={560} rx={130} fill="#cfe6f5" stroke="#8a6240" strokeWidth={14} />
    <KidFigure x={560} y={560} frame={frame} s={1} arm={-40} />
    {[0, 1, 2].map((i) => <Sparkle key={i} x={500 + i * 70} y={430 + Math.sin(frame / 6 + i) * 10} s={0.9} />)}
    <text x={480} y={940} textAnchor="middle" fontSize={42} fontWeight={700} fill="#8a4fa3">«баары мени мактасын»</text>
    <KidFigure x={1300} y={600} frame={frame} s={0.9} girl arm={35} />
    <g transform="translate(1560 820)"><ellipse cx={0} cy={0} rx={70} ry={44} fill="#e3a04b" /><circle cx={60} cy={-40} r={34} fill="#e3a04b" /><path d="M40 -70 l8 -26 l12 22 M70 -70 l12 -24 l6 26" fill="#e3a04b" /><path d="M-70 0 q-50 -10 -40 -60" stroke="#e3a04b" strokeWidth={14} fill="none" /></g>
    <ellipse cx={1460} cy={860} rx={50} ry={16} fill="#5b7fa6" />
    {t > 0.4 ? <g transform={`translate(1380 ${420 - ((frame * 1.2) % 120)})`} opacity={0.8}><path d={HEART_PATH} fill="#e46a8a" transform="scale(0.3)" /></g> : null}
    <text x={1440} y={960} textAnchor="middle" fontSize={42} fontWeight={700} fill="#2a7f5a">эч ким көрбөсө да — Аллах үчүн</text>
    <Caption89 y={130} text="мактоо үчүн эмес — Аллахтын ыраазылыгы үчүн" size={52} />
  </g>
);
// A flame and a clay jar side by side; the question mark between them fades into "Аллах билет".
const FireClay: React.FC<P> = ({ frame, t }) => {
  const k = easeInOut(Math.max(0, Math.min(1, (t - 0.35) * 2.5)));
  return (
    <g>
      <rect width={1920} height={1080} fill="#f3ead8" /><rect y={860} width={1920} height={220} fill="#c9b79a" />
      <g transform={`translate(520 860) scale(${1 + 0.04 * Math.sin(frame / 3)})`}>
        <path d="M0 0 C-140 -60 -100 -240 0 -380 C40 -260 140 -220 120 -100 C110 -30 60 0 0 0 Z" fill="#f07b2a" />
        <path d="M0 0 C-70 -40 -60 -160 0 -240 C30 -160 80 -120 60 -50 C50 -10 30 0 0 0 Z" fill="#ffd34d" />
      </g>
      <g transform="translate(1400 860)"><path d="M-110 0 Q-160 -120 -80 -220 L-60 -300 L60 -300 L80 -220 Q160 -120 110 0 Z" fill="#b5562f" /><rect x={-80} y={-320} width={160} height={30} rx={10} fill="#8a3f22" /></g>
      <text x={960} y={620} textAnchor="middle" fontSize={260} fontWeight={800} fill="#1f3b57" opacity={1 - k}>?</text>
      <text x={960} y={590} textAnchor="middle" fontSize={84} fontWeight={800} fill="#2a7f5a" opacity={k}>Аллах билет</text>
      <Caption89 y={130} text="отту да, топуракты да — Аллах жараткан" />
    </g>
  );
};
// One child boasts with a medal; another child beats him; then both smile and shake hands.
const MedalHandshake: React.FC<P> = ({ frame, t }) => {
  const ph = t < 0.35 ? 0 : t < 0.65 ? 1 : 2;
  const caps = ["«Мен эң күчтүүмүн!»", "андан күчтүүсү дайыма табылат", "кичипейил бол — дос бол"];
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Ground y={860} />
      <rect x={560} y={760} width={260} height={100} fill="#d9d2c0" /><rect x={1100} y={720} width={260} height={140} fill="#e3b04b" />
      <KidFigure x={ph === 2 ? 820 : 690} y={ph === 1 ? 640 : 600} frame={frame} s={0.9} arm={ph === 0 ? -150 : ph === 2 ? 60 : 0} happy={ph !== 1} />
      {ph === 0 ? <g transform="translate(600 360)"><circle r={44} fill="#e3b04b" stroke="#fff3c0" strokeWidth={6} /><Sparkle x={0} y={0} s={0.9} c="#fff3c0" /></g> : null}
      <KidFigure x={ph === 2 ? 1100 : 1230} y={ph === 1 ? 560 : 600} frame={frame} s={0.9} arm={ph === 1 ? -150 : ph === 2 ? 60 : 0} />
      {ph === 1 ? <g transform="translate(1320 320)"><path d="M-50 -40 h100 v40 q0 50 -50 60 q-50 -10 -50 -60 z" fill="#e3b04b" /><rect x={-10} y={60} width={20} height={30} fill="#e3b04b" /><rect x={-40} y={90} width={80} height={16} fill="#8a6240" /></g> : null}
      {ph === 2 ? <circle cx={960} cy={655} r={22} fill="#f0c9a8" /> : null}
      <Caption89 y={130} text={caps[ph]} />
    </g>
  );
};
// A child in a worn, patched jacket sits alone on a bench; Bektur sits next to him and shares his bread.
const BenchFriend: React.FC<P> = ({ frame, t }) => {
  const k = easeOut(Math.max(0, Math.min(1, (t - 0.2) * 2.2)));
  return (
    <g>
      <rect width={1920} height={1080} fill="#e6f0f5" /><Tree x={300} y={860} s={1.4} frame={frame} /><Ground y={860} c="#a8c48a" />
      <rect x={760} y={720} width={620} height={30} rx={8} fill="#8a6240" /><rect x={760} y={640} width={620} height={24} rx={8} fill="#8a6240" />
      <rect x={790} y={750} width={20} height={110} fill="#5a3a1a" /><rect x={1330} y={750} width={20} height={110} fill="#5a3a1a" />
      <g>
        <KidFigure x={1180} y={600} frame={frame} s={0.85} happy={k > 0.8} />
        <rect x={1140} y={620} width={34} height={30} fill="#8a7a5a" transform="rotate(12 1157 635)" /><rect x={1200} y={660} width={30} height={26} fill="#6a8a5a" />
      </g>
      <KidFigure x={Kaz(k, 1700, 940)} y={600} frame={frame} s={0.85} arm={-40 * k} />
      {k > 0.8 ? <g transform="translate(1060 640)"><ellipse rx={50} ry={22} fill="#d9a050" /><path d="M-30 -6 q30 -16 60 0" stroke="#b07a32" strokeWidth={5} fill="none" /></g> : null}
      <Caption89 y={130} text={k > 0.8 ? "«мен андан жакшымын» деп ойлобо" : "эскирген кийимчен бала жалгыз отурат"} size={52} />
    </g>
  );
};
// A child gets a top mark; a classmate frowns at first, then smiles and claps (wish for others what you wish for yourself).
const GradeClap: React.FC<P> = ({ frame, t }) => {
  const k = t > 0.45;
  return (
    <Room frame={frame}>
      <KidFigure x={720} y={540} frame={frame} s={1} arm={-140} />
      <g transform="translate(620 300) rotate(-8)"><rect x={-90} y={-110} width={180} height={220} fill="#fff" stroke="#ccc" strokeWidth={4} /><text x={0} y={50} textAnchor="middle" fontSize={150} fontWeight={800} fill="#c8443a">5</text></g>
      <KidFigure x={1150} y={540} frame={frame} s={1} girl happy={k} arm={k ? -60 + 25 * Math.abs(Math.sin(frame / 3)) : 0} />
      {k ? [0, 1, 2].map((i) => <Sparkle key={i} x={1080 + i * 70} y={320 + Math.sin(frame / 5 + i) * 14} s={0.8} />) : null}
      <Caption89 y={110} text={k ? "досуңдун ийгилигине сүйүн!" : "хасад — башкага жакшылык каалабоо"} size={52} />
    </Room>
  );
};
// A heart-shaped door with three padlocks: the light outside cannot get in (open: the locks fall, light floods in).
const LockedHeart: React.FC<P & { open?: boolean }> = ({ frame, t, open }) => {
  const labels = ["рия", "кибир", "хасад"];
  const k = open ? easeInOut(Math.min(1, t * 1.3)) : 0;
  return (
    <g>
      <rect width={1920} height={1080} fill={open ? "#fff8e0" : "#2a2f45"} />
      {Array.from({ length: 10 }).map((_, i) => { const y = 260 + i * 60, x = open ? 960 : 360 + ((frame * 8 + i * 70) % 300);
        return <line key={i} x1={0} y1={y} x2={x} y2={y + (open ? (540 - y) * 0.2 : 0)} stroke="#ffd34d" strokeWidth={8} opacity={0.6} />; })}
      <g transform="translate(1060 700) scale(2.4)">
        <path d={HEART_PATH} fill="#8a6240" stroke="#5a3a1a" strokeWidth={6} />
        <g transform={`scale(${1 - 0.9 * Math.max(0, k * 2 - 1)} 1)`}><path d={HEART_PATH} fill="#a67650" /></g>
        {k > 0.5 ? <path d={HEART_PATH} fill="#ffe08a" opacity={(k - 0.5) * 2} /> : null}
      </g>
      {labels.map((lb, i) => { const drop = open ? easeOut(Math.max(0, Math.min(1, k * 3 - i * 0.6))) : 0;
        return (
          <g key={i} transform={`translate(${1060} ${430 + i * 130 + drop * 700})`} opacity={1 - drop}>
            <path d="M-34 -10 v-24 q34 -44 68 0 v24" stroke="#c0c6cc" strokeWidth={12} fill="none" />
            <rect x={-50} y={-14} width={100} height={84} rx={12} fill="#d9a21b" />
            <text y={42} textAnchor="middle" fontSize={34} fontWeight={800} fill="#3b2a1a">{lb}</text>
          </g>
        ); })}
      <Caption89 y={130} text={open ? "кичипейил жүрөккө ыймандын нуру кирет" : "үч кулпу — нур кире албайт"} color={open ? "#1f3b57" : "#ffe08a"} />
    </g>
  );
};
// An open book: on one page letter-like strokes (Arabic, right to left), on the other Kyrgyz lines — read both.
const TwoPages: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#e9e2d2" />
    <path d="M240 300 Q600 240 960 320 Q1320 240 1680 300 L1680 940 Q1320 880 960 960 Q600 880 240 940 Z" fill="#fdf6e3" stroke="#8a6240" strokeWidth={10} />
    <path d="M960 320 V960" stroke="#c9b79a" strokeWidth={8} />
    {Array.from({ length: 9 }).map((_, r) => <g key={r} opacity={t < 0.5 ? 0.6 + 0.4 * Math.sin(frame / 8) : 0.6}>{Array.from({ length: 6 }).map((_, c) => { const x = 1600 - c * 100, y = 400 + r * 58;
      return <path key={c} d={`M${x} ${y} q-14 -18 -30 0 q-10 14 -40 6 m50 -30 v-14`} stroke="#1f3b57" strokeWidth={5} fill="none" strokeLinecap="round" />; })}</g>)}
    {Array.from({ length: 9 }).map((_, r) => <rect key={r} x={320} y={380 + r * 58} width={540 - (r % 3) * 60} height={12} rx={6} fill="#56645c" opacity={t >= 0.5 ? 0.6 + 0.4 * Math.sin(frame / 8) : 0.5} />)}
    <text x={1300} y={1020} textAnchor="middle" fontSize={44} fontWeight={700} fill="#1f3b57">арабча</text>
    <text x={600} y={1020} textAnchor="middle" fontSize={44} fontWeight={700} fill="#1f3b57">кыргызча мааниси</text>
    <Caption89 y={150} text="окуп — ар бир аяттын маанисин ойлон" />
  </g>
);
// Light enters an eye and a picture appears; sound waves reach an ear (we do not own our eyes and ears).
const EyeEar: React.FC<P> = ({ frame }) => (
  <g>
    <rect width={1920} height={1080} fill="#eef3f8" />
    <g transform="translate(560 560)">
      <ellipse rx={260} ry={150} fill="#fff" stroke="#1f3b57" strokeWidth={10} />
      <circle r={110} fill="#5a8fc8" /><circle r={52} fill="#1a1a1a" /><circle cx={-24} cy={-26} r={16} fill="#fff" />
      {[0, 1, 2].map((i) => { const x = -560 + ((frame * 8 + i * 120) % 420); return <line key={i} x1={x} y1={-40 + i * 40} x2={x + 90} y2={-30 + i * 30} stroke="#ffd34d" strokeWidth={10} strokeLinecap="round" />; })}
      <g transform="translate(0 -300)"><rect x={-120} y={-90} width={240} height={160} rx={20} fill="#fff" stroke="#1f3b57" strokeWidth={6} /><circle cx={-40} cy={-30} r={26} fill="#ffd34d" /><path d="M-100 50 L-20 -10 L40 30 L100 -20 L100 50 Z" fill={GRASS} /></g>
    </g>
    <g transform="translate(1380 560)">
      <path d="M-60 -160 C120 -220 200 -40 80 60 C40 100 60 160 0 180 C-60 190 -80 140 -60 110" stroke="#c98a6a" strokeWidth={40} fill="none" strokeLinecap="round" />
      <path d="M-10 -80 C70 -100 100 -20 40 20" stroke="#a86a4a" strokeWidth={16} fill="none" />
      {[0, 1, 2].map((i) => { const r = 60 + ((frame * 3 + i * 60) % 180); return <path key={i} d={`M${-200 - r} ${-r * 0.6} q${-r * 0.3} ${r * 0.6} 0 ${r * 1.2}`} stroke="#3a7bd5" strokeWidth={8} fill="none" opacity={1 - r / 240} />; })}
    </g>
    <Caption89 y={130} text="көз да, кулак да — Аллахтын аманаты" />
  </g>
);
// A grandfather with a white beard smiles at his grandson, then both raise their hands in dua.
const GrandpaDua: React.FC<P> = ({ frame, t }) => {
  const dua = t > 0.45;
  return (
    <Room frame={frame}>
      <Figure x={800} y={860} h={380} color="#5b7fa6" headwear="cap" />
      <g transform="translate(800 537)"><path d="M-36 6 q0 40 36 46 q36 -6 36 -46 q-14 30 -36 26 q-22 4 -36 -26 z" fill="#f2f2f2" /><path d="M-14 0 q14 10 28 0" stroke="#8a3b3b" strokeWidth={4} fill="none" /></g>
      {dua ? <g fill="#e9b98f"><ellipse cx={740} cy={640} rx={22} ry={34} /><ellipse cx={860} cy={640} rx={22} ry={34} /></g> : null}
      <KidFigure x={1140} y={620} frame={frame} s={0.85} arm={dua ? -140 : 0} />
      <Caption89 y={110} text={dua ? "чоң ата менен небере бирге дуба кылышат" : "ак чач — акыретке даярдан деген эскертүү"} size={50} />
    </Room>
  );
};
// A melon seller stacks and praises his melons; buyers cut one and smile at its sweetness; the seller looks puzzled.
const MelonStall: React.FC<P> = ({ frame, t }) => {
  const cut = t > 0.5;
  return (
    <g>
      <rect width={1920} height={1080} fill="#f6e6c4" /><Sun x={1700} y={150} frame={frame} />
      <path d="M520 360 L1400 360 L1460 440 L460 440 Z" fill="#c8443a" />{Array.from({ length: 8 }).map((_, i) => <rect key={i} x={480 + i * 120} y={440} width={60} height={30} fill="#fff" />)}
      <rect x={540} y={700} width={840} height={180} fill="#8a6240" /><rect x={560} y={440} width={20} height={260} fill="#5a3a1a" /><rect x={1340} y={440} width={20} height={260} fill="#5a3a1a" />
      {Array.from({ length: 9 }).map((_, i) => <g key={i}><ellipse cx={640 + (i % 5) * 150 + (i >= 5 ? 75 : 0)} cy={i >= 5 ? 590 : 650} rx={70} ry={52} fill="#e3c84a" /><path d={`M${600 + (i % 5) * 150 + (i >= 5 ? 75 : 0)} ${i >= 5 ? 570 : 630} q40 -16 80 0`} stroke="#c9a43a" strokeWidth={5} fill="none" /></g>)}
      <rect y={880} width={1920} height={200} fill="#d9c49a" />
      <Figure x={960} y={1000} h={300} color="#2a7f5a" headwear="cap" />
      {cut ? <text x={1010} y={640} fontSize={90} fontWeight={800} fill="#1f3b57">?</text> : null}
      <Figure x={1600} y={960} h={260} color="#7a6aa6" headwear="scarf" /><Figure x={1740} y={960} h={250} color="#a65b5b" />
      {cut ? <g transform="translate(1670 760)"><path d="M-70 0 A70 70 0 0 0 70 0 Z" fill="#f1e08a" stroke="#c9a43a" strokeWidth={8} />{[0, 1, 2].map((i) => <Sparkle key={i} x={-40 + i * 40} y={-30 - Math.abs(Math.sin(frame / 5 + i)) * 20} s={0.6} />)}</g> : null}
      <Caption89 y={130} text={cut ? "кардарлар даамын татты — сатуучу таткан эмес" : "отуз жыл сатат, мактайт…"} size={52} />
    </g>
  );
};
// A plug-in car charges overnight from a home socket: day → night → dawn, battery 20% → 100%.
const CarCharge: React.FC<P> = ({ frame, t }) => {
  const lv = 20 + 80 * easeInOut(Math.min(1, t * 1.1)), night = Math.sin(Math.min(1, t * 1.1) * Math.PI);
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><rect width={1920} height={1080} fill={NIGHT} opacity={night * 0.9} />
      {night > 0.4 ? <circle cx={1500} cy={200} r={60} fill="#f7f1c8" opacity={night} /> : null}
      {night > 0.4 ? <Stars frame={frame} n={60} h={500} /> : null}
      <rect x={1180} y={440} width={560} height={440} fill={WALL} /><path d="M1140 440 L1460 240 L1780 440 Z" fill={ROOF} />
      <rect x={1300} y={720} width={60} height={80} rx={10} fill="#fff" stroke="#999" strokeWidth={4} />
      <g transform="translate(700 820)">
        <path d="M-360 0 L-340 -110 Q-300 -180 -180 -190 L160 -190 Q260 -180 320 -110 L360 -60 L360 0 Z" fill="#3a7bd5" />
        <path d="M-260 -120 L-220 -170 L-20 -170 L-20 -120 Z M20 -120 L20 -170 L170 -170 L240 -120 Z" fill="#cfe6f5" />
        <circle cx={-220} cy={0} r={56} fill="#222" /><circle cx={220} cy={0} r={56} fill="#222" />
      </g>
      <path d="M1060 760 C1150 860 1240 860 1330 780" stroke="#2a2a2a" strokeWidth={14} fill="none" />
      <g transform="translate(700 470)">
        <rect x={-110} y={-50} width={220} height={100} rx={16} fill="none" stroke="#fff" strokeWidth={10} /><rect x={110} y={-20} width={16} height={40} rx={4} fill="#fff" />
        <rect x={-96} y={-36} width={192 * lv / 100} height={72} rx={8} fill={lv > 95 ? "#4caf50" : "#ffd34d"} />
        <text x={0} y={-80} textAnchor="middle" fontSize={56} fontWeight={800} fill="#fff" stroke="#1f3b57" strokeWidth={4} paintOrder="stroke">{Math.round(lv)}%</text>
      </g>
      <rect y={880} width={1920} height={200} fill="#8a8f96" />
      <Caption89 y={130} text="розеткага сайып, шашпай толтурсаң — 100%" color={night > 0.5 ? "#ffe08a" : "#1f3b57"} />
    </g>
  );
};
// Six cables around the heart light up one by one: Qur'an, dhikr, reflection, dua, fasting, charity.
const HeartCables: React.FC<P> = ({ frame, t }) => {
  const labels = ["Куран", "зикир", "тафаккур", "дуба", "орозо", "садака"];
  const lit = Math.min(6, Math.floor(Math.min(1, t * 1.15) * 6.99));
  return (
    <g>
      <rect width={1920} height={1080} fill="#1f2a44" />
      {labels.map((lb, i) => { const [ex, ey] = [[330, 330], [270, 620], [360, 900], [1590, 330], [1650, 620], [1560, 900]][i], on = i < lit;
        return (
          <g key={i}>
            <path d={`M960 600 Q${(960 + ex) / 2} ${ey + 60} ${ex} ${ey}`} stroke={on ? "#ffd34d" : "#4a5470"} strokeWidth={12} fill="none" strokeDasharray={on ? "30 16" : "none"} strokeDashoffset={-frame * 3} />
            <rect x={ex - 120} y={ey - 44} width={240} height={88} rx={20} fill={on ? "#ffe08a" : "#2f3a58"} />
            <text x={ex} y={ey + 16} textAnchor="middle" fontSize={42} fontWeight={800} fill={on ? "#1f3b57" : "#9aa7c0"}>{lb}</text>
          </g>
        ); })}
      <HeartLamps x={960} y={660} s={1.5} n={Math.round(lit * 10 / 6)} frame={frame} fill="#c0392b" />
      <Caption89 y={110} text="жүрөктүн заряддагычтары" color="#ffe08a" />
    </g>
  );
};
// In the schoolyard a boy bumps into Aizada and her books fall; she smiles and they pick them up together.
const BookDrop: React.FC<P> = ({ frame, t }) => {
  const fall = easeOut(Math.max(0, Math.min(1, (t - 0.15) * 4))), pick = t > 0.5;
  return (
    <g>
      <rect width={1920} height={1080} fill="#e6f0f5" /><rect y={300} width={1920} height={420} fill="#e8d3b0" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={200 + i * 340} y={380} width={180} height={160} fill="#9ad1f0" stroke="#fff" strokeWidth={8} />)}
      <Ground y={820} c="#c9c2b4" />
      <KidFigure x={pick ? 820 : Kaz(Math.min(1, t * 3), 500, 760)} y={620} frame={frame} s={0.85} arm={pick ? -30 : 0} happy={pick} />
      <KidFigure x={1100} y={620} frame={frame} s={0.85} girl arm={pick ? -30 : 0} />
      {[0, 1, 2].map((i) => { const x0 = 1060 + i * 30, y0 = 690 - i * 26, x1 = 900 + i * 110, y1 = 880, x = x0 + (x1 - x0) * fall, y = y0 + (y1 - y0) * fall;
        const up = pick ? easeOut(Math.min(1, (t - 0.5) * 3)) : 0;
        return <rect key={i} x={x + (1060 - x) * up * 0.6} y={y - 180 * up} width={90} height={24} rx={4} fill={["#c8443a", "#2a7f5a", "#1f3b57"][i]} transform={`rotate(${(1 - up) * fall * (i - 1) * 25} ${x + 45} ${y})`} />; })}
      <Caption89 y={130} text={pick ? "заряд толгондо — ачууланбайсың, кечиресиң" : "байкабай түртүп жиберди…"} size={52} />
    </g>
  );
};

// ---- lessons 018 / 019 (Studio VID-011 + VID-012): the beautiful names of Allah ----
const cl = (v: number) => Math.max(0, Math.min(1, v));
const Label: React.FC<{ x: number; y: number; t: string; s?: number; c?: string; o?: number }> = ({ x, y, t, s = 44, c = "#1f3b57", o = 1 }) => (
  <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={800} fill={c} opacity={o}>{t}</text>
);
const Ant: React.FC<{ x: number; y: number; s?: number; frame: number; flip?: boolean }> = ({ x, y, s = 1, frame, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} fill="#4a2a1a" stroke="#4a2a1a" strokeLinecap="round">
    {[-24, 0, 24].map((dx, i) => <path key={i} d={`M${dx} 8 l${-12 + Math.sin(frame / 3 + i * 2) * 8} 30 M${dx} 8 l${12 - Math.sin(frame / 3 + i * 2) * 8} 30`} strokeWidth={5} fill="none" />)}
    <ellipse cx={-46} cy={-4} rx={34} ry={24} /><ellipse cx={0} cy={0} rx={20} ry={15} /><circle cx={36} cy={-8} r={20} />
    <path d="M46 -24 q14 -22 30 -20 M38 -26 q4 -24 20 -30" strokeWidth={4} fill="none" /><circle cx={43} cy={-11} r={4} fill="#fff" stroke="none" />
  </g>
);
const Bee: React.FC<{ x: number; y: number; s?: number; frame: number }> = ({ x, y, s = 1, frame }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={-6} cy={-34} rx={20} ry={34} fill="#eaf6ff" opacity={0.9} transform={`rotate(${-20 + Math.sin(frame) * 18} -6 -6)`} />
    <ellipse cx={14} cy={-32} rx={18} ry={30} fill="#eaf6ff" opacity={0.9} transform={`rotate(${20 - Math.sin(frame) * 18} 14 -6)`} />
    <ellipse rx={48} ry={30} fill="#f2b32a" /><path d="M-18 -28 v56 M4 -30 v60" stroke="#3b2a1a" strokeWidth={11} /><circle cx={46} cy={-4} r={20} fill="#3b2a1a" /><circle cx={52} cy={-8} r={5} fill="#fff" />
  </g>
);
const Flower: React.FC<{ x: number; y: number; s?: number; c?: string; k?: number; h?: number }> = ({ x, y, s = 1, c = "#e8697d", k = 1, h = 110 }) => k <= 0.02 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M0 0 V${-h * k}`} stroke="#4e9a46" strokeWidth={8} strokeLinecap="round" />
    <path d={`M0 ${-h * k * 0.4} q28 -26 44 -6 q-20 20 -44 6`} fill="#4e9a46" opacity={k} />
    <g transform={`translate(0 ${-h * k}) scale(${cl(k * 2 - 1)})`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-22} rx={15} ry={23} fill={c} transform={`rotate(${a})`} />)}<circle r={13} fill="#ffd34d" /></g>
  </g>
);
const EarthBall: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 100})`}>
    <circle r={100} fill="#3f8fd0" /><path d="M-70 -50 q40 -40 80 -20 q-10 40 -40 44 q-10 40 -34 20 q-24 -10 -6 -44 Z M20 0 q40 -16 60 14 q-6 50 -40 60 q-26 -30 -20 -74 Z M-40 50 q30 -6 34 16 q-16 20 -34 -16 Z" fill="#6fbf5f" />
    <circle r={100} fill="none" stroke="#bfe3f7" strokeWidth={5} opacity={0.7} />
  </g>
);
const DoorShape: React.FC<{ x: number; y: number; w?: number; h?: number; c: string; open: number }> = ({ x, y, w = 200, h = 360, c, open }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2 - 14} y={-h - 14} width={w + 28} height={h + 14} rx={16} fill="#6b4a2a" />
    <rect x={-w / 2} y={-h} width={w} height={h} rx={8} fill={open > 0 ? "#fff3c0" : c} />
    {open > 0.4 ? <circle cx={w * 0.12} cy={-h / 2} r={w * 0.28 * open} fill="#ffd34d" opacity={0.6} /> : null}
    <g transform={`translate(${-w / 2} 0) scale(${1 - 0.78 * open} 1)`}><rect y={-h} width={w} height={h} rx={8} fill={c} /><rect x={w * 0.15} y={-h * 0.9} width={w * 0.7} height={h * 0.35} rx={8} fill="#ffffff" opacity={0.18} /><rect x={w * 0.15} y={-h * 0.45} width={w * 0.7} height={h * 0.35} rx={8} fill="#ffffff" opacity={0.18} /><circle cx={w * 0.86} cy={-h * 0.48} r={9} fill="#ffd34d" /></g>
  </g>
);
const KeyShape: React.FC<{ x: number; y: number; r?: number; s?: number }> = ({ x, y, r = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill="none" stroke="#e0a21b" strokeWidth={16} strokeLinecap="round"><circle r={30} /><path d="M30 0 H130 M104 0 V32 M128 0 V26" /></g>
);
const Face: React.FC<{ x: number; y: number; s: number; skin: string; hair: string; i: number; smile?: number }> = ({ x, y, s, skin, hair, i, smile = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={-62} cy={4} rx={12} ry={18} fill={skin} /><ellipse cx={62} cy={4} rx={12} ry={18} fill={skin} />
    {i % 3 === 1 ? <path d="M-66 -10 Q-76 90 -46 90 L46 90 Q76 90 66 -10 Z" fill={hair} /> : null}
    <ellipse rx={60 - (i % 3) * 3} ry={70 + (i % 2) * 5} fill={skin} />
    <path d={i % 3 === 0 ? "M-62 -14 Q-60 -86 0 -86 Q60 -86 62 -14 Q30 -48 -10 -44 Q-44 -42 -62 -14 Z" : i % 3 === 1 ? "M-64 0 Q-64 -88 0 -88 Q64 -88 64 0 Q48 -44 0 -52 Q-48 -44 -64 0 Z" : "M-60 -22 Q-50 -92 0 -88 Q52 -92 60 -22 Q40 -40 24 -34 Q6 -54 -14 -36 Q-40 -48 -60 -22 Z"} fill={hair} />
    <path d={`M-38 ${-20 - (i % 4) * 2} q14 ${-8 - (i % 3) * 3} 28 0 M10 ${-20 - (i % 4) * 2} q14 ${-8 - (i % 3) * 3} 28 0`} stroke={hair} strokeWidth={5} fill="none" strokeLinecap="round" />
    <ellipse cx={-24} cy={0} rx={6 + (i % 2) * 2} ry={8} fill="#2b2b2b" /><ellipse cx={24} cy={0} rx={6 + (i % 2) * 2} ry={8} fill="#2b2b2b" />
    <path d={`M${-3 - (i % 3)} 8 q${6 + (i % 3) * 3} 12 ${4 + (i % 3) * 2} ${14 + (i % 2) * 4} q-6 4 -12 0`} stroke="#a8694a" strokeWidth={4} fill="none" strokeLinecap="round" />
    <path d={`M${-18 - (i % 3) * 4} 40 q${18 + (i % 3) * 4} ${20 * smile} ${36 + (i % 3) * 8} 0`} stroke="#a33b3b" strokeWidth={6} fill="none" strokeLinecap="round" />
    {i % 4 === 2 ? <g fill="#b8734a" opacity={0.7}><circle cx={-34} cy={20} r={3} /><circle cx={-26} cy={26} r={3} /><circle cx={34} cy={20} r={3} /><circle cx={28} cy={27} r={3} /></g> : null}
  </g>
);
const SKINS = ["#f1c8a0", "#c98a5a", "#8a5a3a", "#f7d9bd", "#dba878"], HAIRS = ["#2b1c14", "#6b3f1f", "#1a1a1a", "#b5762f", "#3d2a1c"];

// A big book opens; golden names rise from its pages as stars (words only).
const NamesBook: React.FC<P & { cap?: string; names?: string[] }> = ({ frame, t, cap = "Аллахтын эң көркөм ысымдары", names = ["ар-Раззак", "аль-Фаттах", "аль-Гаффар", "аш-Шакур", "аль-Азим"] }) => (
  <g>
    <rect width={1920} height={1080} fill="#16244a" /><Stars frame={frame} n={60} />
    <path d="M400 900 Q680 800 960 900 Q1240 800 1520 900 L1520 640 Q1240 540 960 640 Q680 540 400 640 Z" fill="#fdf6e3" stroke="#a5742f" strokeWidth={12} /><path d="M960 640 V900" stroke="#c9b79a" strokeWidth={8} />
    {[0, 1, 2, 3].map((r) => <g key={r} fill="#c9b79a"><rect x={470} y={670 + r * 42} width={420 - r * 40} height={10} rx={5} transform="rotate(-2 680 760)" /><rect x={1040} y={670 + r * 42} width={420 - r * 40} height={10} rx={5} transform="rotate(2 1240 760)" /></g>)}
    <path d="M700 620 L960 320 L1220 620 Z" fill="#ffe08a" opacity={0.18 + 0.05 * Math.sin(frame / 12)} />
    {names.map((n, i) => { const k = easeOut(cl(t * 1.6 - i * 0.15)), x = 960 + (i - 2) * 330, y = 640 - (270 + (i % 2) * 90) * k;
      return <g key={i} opacity={k}><Sparkle x={x} y={y - 60} s={1.1} o={0.7 + 0.3 * Math.sin(frame / 8 + i)} /><Label x={x} y={y + 10} t={n} s={48} c="#ffe08a" /></g>; })}
    <Caption89 y={150} text={cap} color="#ffe08a" />
  </g>
);
const KeyDoors: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#f3e7d3" /><rect y={880} width={1920} height={200} fill="#c9a77a" />
    {["кечирим", "ырыскы", "жол"].map((l, i) => { const k = easeInOut(cl(t * 2.6 - i * 0.4)), op = easeOut(cl(t * 2.6 - 0.9 - i * 0.4)), x = 440 + i * 520;
      return <g key={i}><DoorShape x={x} y={880} w={260} h={470} c={["#3a7bd5", "#4e9a46", "#c8743a"][i]} open={op} /><Label x={x} y={350} t={l} s={56} />
        <KeyShape x={Kaz(k, 960, x + 150)} y={Kaz(k, 220, 640) + Math.sin(frame / 12 + i) * 6} r={-60 + 60 * k} s={0.8} /></g>; })}
    <Caption89 y={150} text="ар бир эшиктин өз ачкычы бар" />
  </g>
);
const NightVillage: React.FC<P> = ({ frame }) => (
  <g>
    <rect width={1920} height={1080} fill={NIGHT} /><Stars frame={frame} n={110} h={620} /><circle cx={1580} cy={190} r={74} fill="#f7f1c8" /><circle cx={1612} cy={172} r={62} fill={NIGHT} />
    <path d="M0 640 L300 460 L640 620 L980 440 L1340 610 L1680 470 L1920 600 V1080 H0 Z" fill="#1c2c52" /><Hills y={760} color="#22402f" />
    {[230, 620, 1010, 1400, 1740].map((x, i) => <g key={i} transform={`translate(${x} ${900 + (i % 2) * 50})`}><rect x={-110} y={-140} width={220} height={150} fill="#5a4a42" /><path d="M-135 -140 L0 -240 L135 -140 Z" fill="#7a3f33" />
      <rect x={-40} y={-100} width={80} height={66} rx={6} fill="#ffd98a" opacity={0.85 + 0.12 * Math.sin(frame / 22 + i)} /><path d="M0 -100 V-34 M-40 -67 H40" stroke="#5a4a42" strokeWidth={6} />
      <text x={70 + Math.sin(frame / 20 + i) * 6} y={-250 - ((frame * 0.7 + i * 25) % 60)} fontSize={34} fontWeight={800} fill="#cfd8ef" opacity={0.7}>z</text></g>)}
    <Caption89 y={150} text="биз уктап жатканда да Аллах сактайт" color="#ffe08a" />
  </g>
);
const MountKids: React.FC<P> = ({ frame }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} /><Sun x={150} y={170} frame={frame} />
    <g transform="translate(0 -60) scale(1 1.15)"><Mountains y={520} /></g>
    <Cloud x={200} y={330} s={1.3} frame={frame} speed={1.1} /><Cloud x={980} y={260} s={1.1} frame={frame} speed={0.9} /><Cloud x={1560} y={380} frame={frame} speed={1.2} />
    <Hills y={790} /><g transform="translate(860 860) scale(0.32)"><KidFigure x={0} y={0} frame={frame} arm={-120} /></g><g transform="translate(990 860) scale(0.32)"><KidFigure x={0} y={0} frame={frame} girl /></g>
    <Caption89 y={150} text="улуулук — Аллахтыкы, биз — кулдарыбыз" />
  </g>
);
const FlyWing: React.FC<P> = ({ frame, t }) => { const z = Kaz(cl(t * 1.5), 0.5, 1); return (
  <g>
    <rect width={1920} height={1080} fill="#e6eef2" />
    <g transform={`translate(420 760) scale(${0.9})`}><ellipse rx={54} ry={36} fill="#3a3f46" /><circle cx={58} cy={-6} r={26} fill="#3a3f46" /><circle cx={68} cy={-14} r={12} fill="#b03a3a" /><ellipse cx={-16} cy={-36} rx={56} ry={18} fill="#cfe6f5" opacity={0.85} transform={`rotate(${-18 + Math.sin(frame * 1.3) * 10} 0 -20)`} />{[-26, 0, 26].map((x) => <path key={x} d={`M${x} 26 l-8 34 l-14 8`} stroke="#3a3f46" strokeWidth={6} fill="none" />)}</g>
    <path d="M500 700 L880 470" stroke="#9fb2bd" strokeWidth={6} strokeDasharray="14 14" />
    <g transform={`translate(1180 600) scale(${z})`}><circle r={400} fill="#fff" stroke="#5a6b78" strokeWidth={34} /><path d="M290 290 L470 470" stroke="#5a3a1a" strokeWidth={70} strokeLinecap="round" />
      <path d="M-300 90 C-240 -130 60 -230 290 -90 C330 -20 250 90 90 130 C-60 170 -200 150 -300 90 Z" fill="#d7ecf7" stroke="#6d8a9c" strokeWidth={10} />
      <path d="M-300 90 C-160 0 60 -80 280 -80 M-300 90 C-120 60 80 20 300 -30 M-300 90 C-140 110 60 100 200 80 M-90 -10 L-60 100 M60 -60 L90 40 L70 120 M180 -76 L200 10 L170 90" stroke="#6d8a9c" strokeWidth={7} fill="none" />
      <path d="M-200 40 C-100 -80 60 -140 180 -110" stroke="#fff" strokeWidth={16} fill="none" opacity={0.5 + 0.4 * Math.sin(frame / 10)} /></g>
    <Caption89 y={150} text="бир чымындын канаты — ушунча чеберчилик" />
  </g>
); };
const ManyFaces: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#fdeed8" />
    {Array.from({ length: 24 }).map((_, i) => { const k = easeOut(cl(t * 2.4 - i * 0.055)), x = 200 + (i % 8) * 217, y = 370 + Math.floor(i / 8) * 250;
      return <g key={i} opacity={k}><Face x={x} y={y + Math.sin(frame / 14 + i) * 6} s={0.95 * k} skin={SKINS[(i * 3 + 1) % 5]} hair={HAIRS[(i * 2 + Math.floor(i / 5)) % 5]} i={i + Math.floor(i / 8)} /></g>; })}
    <Caption89 y={150} text="миллиарддаган адам — ар биринин жүзү башка" />
  </g>
);
const Fingerprints: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#eaf1f6" />
    {[0, 1].map((j) => <g key={j} transform={`translate(${620 + j * 680} 620) scale(${Kaz(cl(t * 2), 0.7, 1)})`}><ellipse rx={230} ry={320} fill={j ? "#f1c8a0" : "#dba878"} />
      {Array.from({ length: 9 }).map((_, i) => <ellipse key={i} cx={j ? i * 6 - 20 : -i * 3} cy={j ? i * 9 - 40 : i * 14 - 60} rx={18 + i * 21} ry={(j ? 24 : 14) + i * (j ? 24 : 20)} fill="none" stroke="#9a5f3f" strokeWidth={8} strokeDasharray={j ? `${90 + i * 40} 14` : `${60 + i * 60} 10`} transform={`rotate(${j ? 20 : -14})`} />)}
      <rect x={-250} y={-330 + ((frame * 5) % 640)} width={500} height={8} fill="#38b6ff" opacity={0.55} /></g>)}
    <text x={960} y={650} textAnchor="middle" fontSize={130} fontWeight={800} fill="#c8443a">≠</text>
    <Caption89 y={150} text="бармак изи да ар кимдики башка" />
  </g>
);
const GiftBox: React.FC<P> = ({ frame, t }) => { const op = easeOut(cl(t * 3)); const items = ["👁", "👂", "♥", "🏠", "🍎", "☀"]; return (
  <g>
    <rect width={1920} height={1080} fill="#fff4dc" /><circle cx={960} cy={760} r={420 + 20 * Math.sin(frame / 14)} fill="#ffe9a8" opacity={op * 0.8} />
    {items.map((_, i) => { const k = easeOut(cl(t * 2.4 - 0.35 - i * 0.18)), a = Math.PI * (1.08 - i * 0.232), x = 960 + Math.cos(a) * 640 * k * (a > 0 ? 1 : 1), y = 720 - Math.abs(Math.sin(Math.PI * (0.1 + i * 0.16))) * 400 * k + Math.sin(frame / 14 + i) * 8;
      return <g key={i} opacity={k} transform={`translate(${x} ${y})`}><circle r={88} fill="#fff" stroke="#e3b04b" strokeWidth={8} />
        {i === 0 ? <g><ellipse rx={52} ry={30} fill="#fff" stroke="#1f3b57" strokeWidth={6} /><circle r={18} fill="#1f3b57" /></g> : i === 1 ? <path d="M-14 40 q-10 -10 0 -26 q-26 -20 -16 -44 q14 -30 44 -14 q24 20 4 48 q-14 10 -14 26 q-6 16 -18 10" fill="#f0c09a" stroke="#a86a4a" strokeWidth={6} />
          : i === 2 ? <path d={HEART_PATH} fill="#e0485a" transform="translate(0 28) scale(0.42)" /> : i === 3 ? <g><rect x={-34} y={-8} width={68} height={48} fill="#f0d3a0" /><path d="M-48 -8 L0 -50 L48 -8 Z" fill="#b6563c" /><rect x={-10} y={12} width={20} height={28} fill="#6b4a2a" /></g>
          : i === 4 ? <g><circle r={36} cy={6} fill="#d8433a" /><path d="M0 -28 q4 -18 16 -22" stroke="#6b4a2a" strokeWidth={6} fill="none" /><ellipse cx={20} cy={-34} rx={16} ry={8} fill="#4e9a46" /></g> : <g><circle r={28} fill="#ffd34d" />{[0, 45, 90, 135, 180, 225, 270, 315].map((d) => <path key={d} d="M0 -38 V-54" stroke="#ffd34d" strokeWidth={8} transform={`rotate(${d})`} />)}</g>}</g>; })}
    <rect x={760} y={740} width={400} height={240} fill="#c8443a" /><rect x={930} y={740} width={60} height={240} fill="#ffd34d" />
    <g transform={`translate(740 740) rotate(${-38 * op})`}><rect y={-56} width={440} height={56} fill="#e05a4e" /><rect x={190} y={-56} width={60} height={56} fill="#ffd34d" /></g>
    <Caption89 y={150} text="Аллахтын белектери — эсепсиз" />
  </g>
); };
const NestFeed: React.FC<P> = ({ frame, t }) => { const k = easeInOut(cl(t * 2)), x = Kaz(k, 1800, 1190), y = Kaz(k, 200, 470); return (
  <g>
    <rect width={1920} height={1080} fill={SKY} /><Sun x={250} y={190} frame={frame} /><Cloud x={500} y={200} frame={frame} />
    <path d="M0 830 Q600 740 1920 800 L1920 900 Q900 830 0 920 Z" fill={TRUNK} />{[120, 420, 1450, 1700, 1850].map((lx, i) => <g key={i} transform={`translate(${lx} ${790 + (i % 2) * 90}) rotate(${Math.sin(frame / 20 + i) * 6})`}><ellipse rx={90} ry={36} fill={LEAF} /><ellipse cx={60} cy={-50} rx={76} ry={30} fill={GRASS_DARK} transform="rotate(-30)" /></g>)}
    {[0, 1, 2].map((i) => { const o = 12 + 16 * Math.abs(Math.sin(frame / 5 + i)); return <g key={i} transform={`translate(${800 + i * 150} ${650 - (i === 1 ? 26 : 0)})`}><circle r={62} fill="#e8c95a" /><circle cx={-20} cy={-14} r={8} fill="#222" /><circle cx={26} cy={-14} r={8} fill="#222" /><path d={`M-16 -40 L4 ${-56 - o} L24 -40 Z`} fill="#e0762a" /><path d={`M-16 -36 L4 ${-36 + o * 0.4} L24 -36 Z`} fill="#c8443a" /></g>; })}
    <path d="M660 680 Q950 740 1240 680 Q1200 850 950 860 Q700 850 660 680 Z" fill="#9a6b3a" />{Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M${680 + i * 34} ${710 + (i % 4) * 26} l${60 - (i % 3) * 20} ${i % 2 ? 18 : -14}`} stroke="#6b4520" strokeWidth={8} strokeLinecap="round" />)}
    <g transform={`translate(${x} ${y}) scale(-1 1)`}><path d={`M-10 -10 Q-60 ${-120 - Math.sin(frame / 3) * 60} -130 ${-90 - Math.sin(frame / 3) * 70} Q-90 -20 -10 20 Z`} fill="#4a6a8a" /><ellipse rx={90} ry={46} fill="#5a7fa6" /><path d="M-80 0 L-160 -24 L-150 26 Z" fill="#4a6a8a" /><circle cx={84} cy={-26} r={36} fill="#5a7fa6" /><circle cx={96} cy={-34} r={7} fill="#111" /><path d="M116 -28 l40 8 l-40 10 Z" fill="#e0a21b" /><path d="M150 -20 q16 10 8 34" stroke="#c8697a" strokeWidth={9} fill="none" strokeLinecap="round" /></g>
    <Caption89 y={150} text="ар бир жандыктын ырыскысы — Аллахта" />
  </g>
); };
const Zamzam: React.FC<P> = ({ frame, t }) => { const k = easeOut(cl(t * 1.8 - 0.25)); return (
  <g>
    <rect width={1920} height={1080} fill="#fbe3b0" /><Sun x={1640} y={190} r={80} frame={frame} />
    <g transform="translate(0 -150)"><path d="M0 860 Q260 380 640 860 Z" fill="#c99a5a" /><path d="M1280 860 Q1640 360 1920 860 Z" fill="#c08e50" /><Label x={320} y={600} t="Сафа" s={60} c="#5a3a1a" /><Label x={1610} y={600} t="Марва" s={60} c="#5a3a1a" />
    <rect y={850} width={1920} height={400} fill="#e8c98a" />
    <path d="M440 830 Q960 700 1480 830" stroke="#8a6240" strokeWidth={8} strokeDasharray="22 22" strokeDashoffset={-frame * 2} fill="none" opacity={1 - k * 0.6} />
    <ellipse cx={960} cy={950} rx={420 * k} ry={76 * k} fill={WATER} />{[0, 1, 2].map((i) => <ellipse key={i} cx={960} cy={950} rx={((frame * 3 + i * 110) % 380) * k} ry={((frame * 3 + i * 110) % 380) * 0.18 * k} fill="none" stroke="#fff" strokeWidth={5} opacity={0.6} />)}
    {k > 0 ? [-2, -1, 0, 1, 2].map((i) => <path key={i} d={`M960 940 Q${960 + i * 50} ${940 - 260 * k} ${960 + i * 110} ${920 - 20 * Math.sin(frame / 5 + i)}`} stroke="#7cc3ee" strokeWidth={16 * cl(k * 2)} opacity={cl(k * 3 - 0.4)} fill="none" strokeLinecap="round" strokeDasharray="40 14" strokeDashoffset={-frame * 6} />) : null}
    {[430, 520, 1400, 1500, 620, 1310].map((x, i) => <Flower key={i} x={x} y={960 + (i % 3) * 30} s={1} k={cl(t * 2.2 - 0.9 - i * 0.05)} c={i % 2 ? "#e8697d" : "#f2f2f2"} />)}
    </g><Caption89 y={150} text={k > 0.3 ? "Зам-зам булагы ачылды" : "жети жолу аракет кылды…"} />
  </g>
); };
const RockRoad: React.FC<P> = ({ frame, t }) => { const k = easeInOut(cl(t * 1.7 - 0.25)); return (
  <g>
    <rect width={1920} height={1080} fill={SKY} /><Sun x={960} y={Kaz(k, 520, 300)} r={100} frame={frame} /><Mountains y={520} /><Hills y={760} color={GRASS} />
    <path d="M620 1080 Q860 860 930 730 L990 730 Q1060 860 1300 1080 Z" fill="#e0c9a0" /><path d="M960 740 V1080" stroke="#fff" strokeWidth={10} strokeDasharray="34 30" opacity={0.8} />
    {k > 0.6 ? <path d="M700 730 L960 380 L1220 730 Z" fill="#fff3c0" opacity={(k - 0.6) * 0.8} /> : null}
    <g transform={`translate(${Kaz(k, 960, 1560)} 900) rotate(${k * 220})`}><path d="M-190 40 L-160 -110 L-30 -170 L120 -140 L190 -10 L130 130 L-60 160 Z" fill="#8b8f96" /><path d="M-160 -110 L-30 -170 L0 -40 L-90 10 Z" fill="#a5a9b0" /></g>
    <Caption89 y={150} text={k > 0.6 ? "жолду Аллах ачат" : "жолум тосулду… Йа Фаттах!"} />
  </g>
); };
const BigApple: React.FC<P & { mode: "years" | "grow" }> = ({ frame, t, mode }) => {
  const pts = [[-190, -300], [-90, -420], [40, -470], [170, -410], [240, -290], [120, -270], [-30, -310], [-260, -200], [30, -180], [200, -170], [-130, -190], [-10, -390]];
  const grow = mode === "grow"; const st = grow ? t * 4 : 0;
  return (
    <g>
      <rect width={1920} height={1080} fill={SKY} /><Sun x={280} y={200} frame={frame} /><Cloud x={1200} y={180} frame={frame} /><Hills y={820} />
      <g transform="translate(960 960)"><path d="M-46 20 Q-30 -200 -20 -260 H30 Q36 -160 60 20 Z" fill={TRUNK} />
        <g transform={`rotate(${Math.sin(frame / 40) * 0.8})`}>{[[-190, -270, 150], [0, -380, 190], [190, -280, 155], [0, -230, 160]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? LEAF : "#5aa852"} />)}
          {pts.map(([x, y], i) => { if (!grow) { const show = i < 3 ? 1 : cl(t * 3 - 1.3 - i * 0.06); return <g key={i} transform={`translate(${x} ${y}) scale(${show})`}><circle r={30} fill="#d8433a" /><path d="M0 -26 q4 -14 14 -16" stroke="#5a3a1a" strokeWidth={5} fill="none" /></g>; }
            const bl = cl(st * 1.4 - i * 0.05) * cl(2.1 - st), ap = cl(st - 1.5), red = cl(st - 2.6); return <g key={i} transform={`translate(${x} ${y})`}>
              <g transform={`scale(${bl})`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy={-18} rx={13} ry={19} fill="#ffe3ec" stroke="#f3a8c0" strokeWidth={2} transform={`rotate(${a})`} />)}<circle r={9} fill="#ffd34d" /></g>
              <g transform={`scale(${ap})`}><circle r={32} fill="#8cc152" /><circle r={32} fill="#d8433a" opacity={red} /><path d="M0 -28 q4 -14 14 -16" stroke="#5a3a1a" strokeWidth={5} fill="none" /></g></g>; })}</g>
        {grow && st > 1.2 && st < 2.6 ? Array.from({ length: 14 }).map((_, i) => <ellipse key={i} cx={-300 + i * 46 + Math.sin(frame / 9 + i) * 24} cy={-360 + ((frame * 4 + i * 60) % 420)} rx={10} ry={6} fill="#ffd3e0" />) : null}</g>
      <Caption89 y={150} text={grow ? (st < 1.5 ? "адегенде гүлдөйт…" : st < 2.7 ? "анан жашыл мөмө…" : "убагында бышат!") : t < 0.45 ? "бир жылы — аз" : "бир жылы — көп"} />
    </g>
  );
};
const AntHill: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} /><Sun x={1640} y={180} frame={frame} /><Hills y={640} />
    <path d="M1080 880 Q1240 520 1420 520 Q1600 520 1760 880 Z" fill="#a6763f" /><ellipse cx={1420} cy={800} rx={86} ry={66} fill="#3b2412" /><rect y={870} width={1920} height={210} fill="#c99a5a" />
    {[90, 260, 520, 760, 1000, 1830].map((x, i) => <path key={i} d={`M${x} 880 q-20 -120 -50 -170 M${x} 880 q6 -140 30 -200 M${x} 880 q30 -90 70 -120`} stroke="#4e9a46" strokeWidth={14} fill="none" strokeLinecap="round" />)}
    {Array.from({ length: 6 }).map((_, i) => { const p = cl(t * 1.5 - i * 0.1), x = Kaz(p, 200 + (5 - i) * 30 - i * 120, 1400), y = 900 - (p > 0.75 ? (p - 0.75) * 380 : 0); return p >= 1 ? null : <Ant key={i} x={x} y={y} frame={frame + i * 5} s={0.95 - (p > 0.8 ? (p - 0.8) * 2.4 : 0)} />; })}
    <g transform="translate(1180 720)"><path d="M-210 -230 h330 q30 0 30 30 v90 q0 30 -30 30 h-110 l-30 46 l-14 -46 h-176 q-30 0 -30 -30 v-90 q0 -30 30 -30 Z" fill="#fff" stroke="#4a2a1a" strokeWidth={6} /><Label x={-46} y={-136} t="Уюкка киргиле!" s={40} c="#4a2a1a" /></g><Ant x={1130} y={812} s={1.2} frame={frame} flip />
    <Caption89 y={150} text="Аллах кумурсканын сөзүн да угат" />
  </g>
);
const RootsToStars: React.FC<P> = ({ frame, t }) => { const dy = Kaz(cl(t * 1.25 - 0.1), -2160, 0); return (
  <g transform={`translate(0 ${dy})`}>
    <rect y={0} width={1920} height={1100} fill={NIGHT} /><Stars frame={frame} n={130} /><circle cx={560} cy={420} r={120} fill="#e7a24a" /><ellipse cx={560} cy={420} rx={210} ry={40} fill="none" stroke="#f2d59a" strokeWidth={14} transform="rotate(-14 560 420)" /><Sparkle x={1350} y={360} s={3} /><Sparkle x={1600} y={640} s={1.6} />
    <defs><linearGradient id="r2s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={NIGHT} /><stop offset="0.6" stopColor={SKY_DEEP} /><stop offset="1" stopColor={SKY} /></linearGradient></defs>
    <rect y={1080} width={1920} height={1100} fill="url(#r2s)" /><Cloud x={300} y={1720} frame={frame} /><Cloud x={1300} y={1640} frame={frame} /><Tree x={960} y={2170} s={2.4} frame={frame} />
    <rect y={2160} width={1920} height={1080} fill="#7a5230" /><rect y={2150} width={1920} height={40} fill={GRASS} />
    <path d="M960 2170 C940 2400 800 2480 640 2620 M960 2170 C980 2420 1140 2500 1330 2620 M960 2170 V2760 M880 2420 q-90 20 -150 -10 M1060 2450 q100 0 150 -60" stroke="#c9a06a" strokeWidth={22} fill="none" strokeLinecap="round" />
    {[[420, 2560], [1560, 2480], [700, 2850], [1280, 2880]].map(([x, y], i) => <g key={i}>{i % 2 ? <path d={`M${x - 90} ${y} q30 ${-34 + Math.sin(frame / 6) * 14} 60 0 t60 0 t60 0`} stroke="#e8907a" strokeWidth={26} fill="none" strokeLinecap="round" /> : <Ant x={x} y={y} frame={frame} s={1.1} />}</g>)}
    {Array.from({ length: 14 }).map((_, i) => <g key={i} transform={`translate(${120 + i * 130} ${2960 + (i % 3) * 60 + Math.sin(frame / 10 + i) * 8})`}><rect x={-20} y={-10} width={40} height={20} rx={10} fill={["#8fd18a", "#f2b32a", "#9ad1f0"][i % 3]} /></g>)}
    <g transform={`translate(0 ${-dy})`}>{t < 0.4 || t > 0.75 ? <rect x={260} y={84} width={1400} height={100} rx={26} fill="#14243c" opacity={0.72} /> : null}<Caption89 y={150} text={t < 0.4 ? "жер астындагы кичинекей жандыкты да…" : t > 0.75 ? "…эң чоң жылдызды да бирдей көрөт" : ""} color="#ffe08a" /></g>
  </g>
); };
const Carpet: React.FC<P> = ({ frame, t }) => { const f = cl(t * 2.4 - 0.9), sx = Math.abs(Math.cos(f * Math.PI)), front = f > 0.5; return (
  <g>
    <rect width={1920} height={1080} fill="#eadfcb" />
    <g transform={`translate(960 610) scale(${Math.max(0.03, sx)} 1)`}><rect x={-620} y={-330} width={1240} height={660} rx={10} fill={front ? "#a8322e" : "#c9b8a0"} />
      {Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M${-600 + i * 41} -330 v-26 M${-600 + i * 41} 330 v26`} stroke="#e8dcc0" strokeWidth={8} />)}
      {front ? <g><rect x={-570} y={-280} width={1140} height={560} fill="none" stroke="#f2d59a" strokeWidth={16} />{[-380, 0, 380].map((x) => <g key={x} transform={`translate(${x} 0)`}><path d="M0 -200 L150 0 L0 200 L-150 0 Z" fill="#1f3b57" stroke="#f2d59a" strokeWidth={10} /><path d="M0 -110 C70 -110 70 -30 0 0 C-70 30 -70 110 0 110 M-90 0 C-90 -60 -20 -60 0 0 C20 60 90 60 90 0" stroke="#f2b32a" strokeWidth={16} fill="none" /><circle r={16} fill="#fff3c0" /></g>)}</g>
        : Array.from({ length: 34 }).map((_, i) => <path key={i} d={`M${-560 + ((i * 197) % 1100)} ${-280 + ((i * 131) % 540)} q${60 - (i % 5) * 34} ${70 - (i % 4) * 44} ${120 - (i % 7) * 40} ${40 - (i % 3) * 50} t60 30`} stroke={["#a8322e", "#1f3b57", "#c98a2a", "#5a7a4a"][i % 4]} strokeWidth={9} fill="none" strokeLinecap="round" />)}</g>
    <Caption89 y={150} text={front ? "алдынан карасаң — кооз оймо" : "артынан карасаң — чаташкан жиптер"} />
  </g>
); };
const BreathCalm: React.FC<P> = ({ frame, t }) => { const n = Math.min(3, Math.floor(t * 4)); const calm = t > 0.6; const r = 120 + 60 * Math.sin(t * Math.PI * 8); return (
  <Room frame={frame} shelfDy={80}>
    <circle cx={760} cy={660} r={r + 140} fill={calm ? "#bfe8c8" : "#ffd6c8"} opacity={0.5} />
    <KidFigure x={760} y={690} frame={frame} s={1.05} happy={calm} /><KidFigure x={1280} y={770} frame={frame} s={0.7} happy={calm} arm={calm ? -60 : 0} />
    <g transform="translate(1040 900)"><rect x={-60} y={-24} width={60} height={34} rx={6} fill="#c8443a" transform="rotate(-14)" /><rect x={20} y={-20} width={54} height={30} rx={6} fill="#e05a4e" transform="rotate(12)" /><circle cx={-40} cy={16} r={16} fill="#222" /><circle cx={70} cy={20} r={16} fill="#222" /></g>
    {[1, 2, 3].map((i) => <Label key={i} x={600 + i * 170} y={330} t={String(i)} s={110} c={i <= n ? "#2f8f4e" : "#c9c2b4"} />)}
    <Caption89 y={150} text={calm ? "тынчтандым — кечирем" : "ачууланганда — үч жолу дем ал"} />
  </Room>
); };
const TenFlowers: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} /><Sun x={1620} y={190} frame={frame} /><Hills y={740} /><rect y={860} width={1920} height={220} fill="#8a5f38" />
    <KidFigure x={220} y={748} frame={frame} s={0.9} arm={-60} />
    <ellipse cx={Kaz(cl(t * 4), 330, 1080)} cy={Kaz(cl(t * 4), 760, 900) - Math.sin(cl(t * 4) * Math.PI) * 220} rx={16} ry={24} fill="#5a3a1a" />
    {Array.from({ length: 10 }).map((_, i) => <Flower key={i} x={520 + i * 135} y={880} s={1.7} h={150} k={easeOut(cl(t * 2.6 - 0.65 - Math.abs(i - 4.5) * 0.14))} c={["#e8697d", "#f2b32a", "#8a6fd0", "#ff8f5a", "#4fa8d8"][i % 5]} />)}
    <Caption89 y={150} text={t < 0.4 ? "бир жакшылык…" : "…он эсе көп сооп!"} />
  </g>
);
const HugMom: React.FC<P> = ({ frame, t }) => { const k = easeOut(cl(t * 2)); return (
  <Room frame={frame} shelfDy={80}>
    <Figure x={1060} y={930} h={520} color="#b5597a" headwear="scarf" />
    <KidFigure x={Kaz(k, 480, 900)} y={790} frame={frame} s={0.95} arm={-50 * k} />
    {[0, 1, 2].map((i) => <path key={i} d={HEART_PATH} fill="#e0485a" opacity={cl(k * 3 - 2) * (1 - ((frame * 1.5 + i * 60) % 180) / 200)} transform={`translate(${900 + i * 90} ${420 - ((frame * 1.5 + i * 60) % 180)}) scale(${0.3 + i * 0.06})`} />)}
    <Caption89 y={150} text="«Рахмат, апа!»" />
  </Room>
); };
const Puppy: React.FC<P> = ({ frame, t }) => { const run = t > 0.45, k = easeInOut(cl((t - 0.45) * 2.4)), x = Kaz(k, 760, 1130), hop = run ? Math.abs(Math.sin(frame / 4)) * 26 : 0; return (
  <g>
    <rect width={1920} height={1080} fill={SKY} /><Sun x={260} y={180} frame={frame} /><g transform="translate(0 -110)"><House x={300} y={820} s={1.2} /><Hills y={800} /><rect y={900} width={1920} height={320} fill="#d9c49a" />
    <path d="M590 910 h150 l-20 50 h-110 Z" fill="#c8443a" /><ellipse cx={665} cy={910} rx={74} ry={14} fill={run ? "#e8dcc0" : "#a5653a"} />
    <g transform={`translate(${x} ${840 - hop}) scale(1.25)`}>
      <path d="M-86 -20 q-50 -30 -40 -80" stroke="#b9793f" strokeWidth={22} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(frame / 2.2) * 22} -86 -20)`} />
      <rect x={-90} y={-50} width={170} height={84} rx={42} fill="#c98a4a" />{[-66, -34, 36, 62].map((lx, i) => <rect key={i} x={lx} y={14} width={22} height={64} rx={11} fill="#b9793f" transform={run ? `rotate(${Math.sin(frame / 3 + i * 1.6) * 26} ${lx + 11} 20)` : undefined} />)}
      <g transform={run ? "translate(94 -70)" : `translate(-76 ${20 + Math.sin(frame / 4) * 6}) scale(-1 1)`}><circle r={52} fill="#d69a5a" /><ellipse cx={-36} cy={-26} rx={18} ry={38} fill="#8a5528" transform="rotate(20 -36 -26)" /><ellipse cx={30} cy={16} rx={30} ry={22} fill="#f3dcb8" /><circle cx={54} cy={6} r={10} fill="#222" /><circle cx={12} cy={-14} r={8} fill="#222" />{run ? <path d="M34 34 q4 26 16 20 q6 -10 -2 -24" fill="#e8697d" /> : null}</g></g>
    <KidFigure x={1500} y={650} frame={frame} s={0.95} arm={run ? -50 : 0} />
    </g><Caption89 y={150} text={run ? "жакшылыкты унутпайт!" : "бир жолу тойгузуп койсоң…"} />
  </g>
); };
const Blessings: React.FC<P> = ({ frame, t }) => { const w = ["көз", "кулак", "дем", "суу", "нан", "ата-эне", "дос", "күн", "ай", "уйку", "үй", "акыл", "жүрөк", "тил", "кол", "бут", "жамгыр", "алма", "күлкү", "ыйман", "аба", "жаз", "гүл", "куш", "кар", "сүт", "бал", "от", "жер", "деңиз", "оюн", "китеп", "билим", "тынчтык", "убакыт"]; return (
  <g>
    <rect width={1920} height={1080} fill="#1f4a3a" /><rect x={20} y={20} width={1880} height={1040} fill="none" stroke="#a5742f" strokeWidth={24} />
    {w.map((s, i) => { const k = easeOut(cl(t * 2.2 - i * 0.045)); return <text key={i} x={260 + (i % 6) * 272 + (Math.floor(i / 6) % 2) * 30} y={300 + Math.floor(i / 6) * 104 + Math.sin(frame / 16 + i) * 4} textAnchor="middle" fontSize={s.length > 8 ? 42 : 58} fontWeight={700} fill={["#fff", "#ffe08a", "#bfe8c8", "#ffd3e0", "#bfe3f7"][i % 5]} opacity={k}>{s}</text>; })}
    <Caption89 y={170} text={t < 0.8 ? "Аллахтын жакшылыктарын санайлы…" : "…санап бүтө албайбыз!"} color="#ffe08a" />
  </g>
); };
const DawnMat: React.FC<P> = ({ frame, t }) => { const k = easeInOut(cl(t * 1.3)); return (
  <g>
    <rect width={1920} height={1080} fill="#d8c4a4" /><g transform="translate(0 90)"><rect x={560} y={130} width={800} height={560} rx={14} fill={NIGHT} /><rect x={560} y={130} width={800} height={560} rx={14} fill="#ffc58a" opacity={k} />
    <clipPath id="dm"><rect x={560} y={130} width={800} height={560} rx={14} /></clipPath><g clipPath="url(#dm)"><circle cx={960} cy={Kaz(k, 760, 430)} r={90} fill="#ffe08a" /><path d="M560 600 L760 470 L920 590 L1120 440 L1360 610 V700 H560 Z" fill="#5f7085" /></g>
    <path d="M960 130 V690 M560 410 H1360" stroke="#8a6240" strokeWidth={16} /><rect x={560} y={130} width={800} height={560} rx={14} fill="none" stroke="#8a6240" strokeWidth={26} />
    <path d="M620 720 L1300 720 L1560 1040 L360 1040 Z" fill="#ffe9b0" opacity={k * 0.6} />
    <path d="M730 780 L1190 780 L1300 1030 L620 1030 Z" fill="#2a7f5a" stroke="#f2d59a" strokeWidth={12} /><path d="M810 1000 L850 860 Q960 790 1070 860 L1110 1000 Z" fill="none" stroke="#f2d59a" strokeWidth={10} />
    <Sparkle x={300} y={400} s={1.2 + 0.2 * Math.sin(frame / 8)} /></g><Caption89 y={150} text="намаз — эң чоң шүгүр" />
  </g>
); };
const SunMoonPath: React.FC<P> = ({ frame, t }) => { const a = t * 2 * Math.PI, day = 0.5 + 0.5 * Math.cos(a); const pos = (ph: number) => [960 + Math.sin(ph) * 760, 760 - Math.cos(ph) * 520]; const [sx, sy] = pos(a), [mx, my] = pos(a + Math.PI); return (
  <g>
    <rect width={1920} height={1080} fill={NIGHT} /><Stars frame={frame} n={90} h={700} /><rect width={1920} height={1080} fill={SKY} opacity={day} />
    <ellipse cx={960} cy={760} rx={760} ry={520} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="18 18" opacity={0.5} />
    <Sun x={sx} y={sy} r={80} frame={frame} /><g transform={`translate(${mx} ${my})`}><circle r={62} fill="#f7f1c8" /><circle cx={-18} cy={-12} r={12} fill="#e3dba8" /><circle cx={20} cy={18} r={9} fill="#e3dba8" /></g>
    <Hills y={800} color={day > 0.5 ? GRASS : "#2f5a3c"} />{[420, 760, 1160, 1500].map((x, i) => <g key={i} transform={`translate(${x} ${930 + (i % 2) * 30})`}><rect x={-80} y={-100} width={160} height={110} fill={WALL} /><path d="M-100 -100 L0 -176 L100 -100 Z" fill={ROOF} /><rect x={-24} y={-70} width={48} height={44} fill={day < 0.45 ? "#ffd34d" : "#9ad1f0"} /></g>)}
    <Caption89 y={150} text="күн менен ай — Аллахтын буйругунда" color={day > 0.5 ? "#1f3b57" : "#ffe08a"} />
  </g>
); };
const LightLaps: React.FC<P> = ({ frame, t }) => { const laps = Math.min(7.5, t * 9), a = laps * 2 * Math.PI; return (
  <g>
    <rect width={1920} height={1080} fill={NIGHT} /><Stars frame={frame} n={120} /><EarthBall x={820} y={600} r={250} />
    {Array.from({ length: 26 }).map((_, i) => { const b = a - i * 0.07; if (b < 0) return null; return <circle key={i} cx={820 + Math.sin(b) * 370} cy={600 - Math.cos(b) * 370} r={22 - i * 0.7} fill="#ffe97a" opacity={1 - i / 27} />; })}
    <text x={1530} y={650} textAnchor="middle" fontSize={300} fontWeight={800} fill="#ffe08a">{Math.floor(laps)}</text><Label x={1530} y={740} t="жолу" s={70} c="#ffe08a" />
    <Caption89 y={150} text="жарык бир секундада: 300 000 км" color="#ffe08a" />
  </g>
); };
const ShipStars: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#0b1330" />{Array.from({ length: 70 }).map((_, i) => { const x = 1920 - ((i * 271 + frame * (2 + (i % 4) * 2)) % 2000), y = (i * 173) % 1080; return <circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill="#fff" opacity={0.7} />; })}
    <Sparkle x={1640} y={330} s={2.6 + 0.3 * Math.sin(frame / 7)} c="#ffe08a" /><Label x={1550} y={470} t="эң жакын жылдыз" s={44} c="#ffe08a" />
    <path d="M560 660 L1560 350" stroke="#9fb2d8" strokeWidth={5} strokeDasharray="16 20" />
    <g transform={`translate(${Kaz(t, 420, 680)} ${Kaz(t, 710, 630)}) rotate(-17)`}><path d={`M-170 0 L${-260 - 30 * Math.abs(Math.sin(frame / 2))} -14 L-260 14 Z`} fill="#ff9a3a" /><path d="M-170 -50 L60 -50 Q160 -40 190 0 Q160 40 60 50 L-170 50 Z" fill="#e8eef5" /><circle cx={50} r={24} fill="#5a8fc8" stroke="#8a97a8" strokeWidth={8} /><path d="M-170 -50 L-210 -100 L-90 -50 Z M-170 50 L-210 100 L-90 50 Z" fill="#c8443a" /></g>
    <Caption89 y={150} text="жарык менен да — төрт жылдан ашык жол" color="#ffe08a" /><Label x={1000} y={830} t="ар бир жылдыз — өзүнчө бир күн сыяктуу" s={50} c="#cfd8ef" o={cl(t * 3 - 1.2)} />
  </g>
);
const TelescopeKid: React.FC<P> = ({ frame }) => (
  <g>
    <rect width={1920} height={1080} fill={NIGHT} /><Stars frame={frame} n={120} h={800} />
    {[[1300, 260, 90, "#c8743a"], [1620, 480, 60, "#5a8fc8"], [1000, 400, 46, "#b58ad0"], [700, 220, 34, "#8fd18a"]].map(([x, y, r, c], i) => <g key={i} transform={`translate(${x} ${(y as number) + Math.sin(frame / 25 + i) * 10})`}><circle r={r as number} fill={c as string} /><path d={`M${-(r as number) * 0.8} ${-(r as number) * 0.3} q${(r as number) * 0.8} ${20} ${(r as number) * 1.6} 0`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.4} />{i === 0 ? <ellipse rx={150} ry={26} fill="none" stroke="#f2d59a" strokeWidth={12} transform="rotate(-16)" /> : null}</g>)}
    <Hills y={860} color="#22402f" /><KidFigure x={420} y={715} frame={frame} s={0.95} arm={-60} />
    <g transform="translate(600 700)"><path d="M0 30 L-50 260 M0 30 L50 260 M0 30 V260" stroke="#8a6240" strokeWidth={14} /><g transform="rotate(-32)"><rect x={-90} y={-34} width={240} height={68} rx={12} fill="#e8eef5" /><rect x={150} y={-46} width={50} height={92} rx={10} fill="#5a7fa6" /><rect x={-130} y={-18} width={40} height={36} fill="#5a7fa6" /></g></g>
    <Caption89 y={150} text="Аллаху аълам — Аллах жакшы билет" color="#ffe08a" />
  </g>
);
const RingDesert: React.FC<P> = ({ frame, t }) => { const z = Math.exp(Kaz(cl(t * 1.3 - 0.1), 0, -3.4)); return (
  <g>
    <rect width={1920} height={1080} fill="#f7d79a" /><rect width={1920} height={360} fill="#fbe9c4" opacity={1 - z} /><g opacity={cl(1.2 - z * 1.6)}><Sun x={1600} y={170} frame={frame} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${380 + i * 170} Q${480 + i * 60} ${280 + i * 170} 960 ${390 + i * 170} T1920 ${360 + i * 170} V1080 H0 Z`} fill={["#efc57e", "#e9ba6c", "#e2ae5c", "#dba24e"][i]} />)}</g>
    <g transform={`translate(960 600) scale(${z * 2.6} ${z * 2.6 * 0.6})`}><circle r={110} fill="none" stroke="#b8860b" strokeWidth={34} /><circle r={110} fill="none" stroke="#ffd34d" strokeWidth={20} /></g>
    {z < 0.2 ? <g opacity={cl((0.2 - z) * 8)} transform="translate(0 -120)"><path d="M960 700 V600" stroke="#c8443a" strokeWidth={8} /><path d="M940 680 L960 706 L980 680" stroke="#c8443a" strokeWidth={8} fill="none" /><Label x={960} y={580} t="шакек" s={48} c="#c8443a" /></g> : null}
    <Caption89 y={150} text={t < 0.4 ? "алтын шакек…" : "…чоң чөлдө кичинекей чекит"} />
  </g>
); };
const HillStars: React.FC<P & { cap?: string }> = ({ frame, t, cap = "Субхана Раббиял-Азим" }) => { const k = cl(t * 2.2 - 0.6); return (
  <g>
    <rect width={1920} height={1080} fill="#0f1b3d" /><path d="M-100 700 Q700 120 2000 260 L2000 420 Q800 330 -100 900 Z" fill="#3b4a86" opacity={0.5} /><Stars frame={frame} n={170} h={840} />
    {k > 0 && k < 1 ? <path d={`M${400 + k * 900} ${200 + k * 220} l-160 -40`} stroke="#fff3c0" strokeWidth={8} strokeLinecap="round" opacity={Math.sin(k * Math.PI)} /> : null}
    <Hills y={840} color="#1d3a2a" /><KidFigure x={860} y={780} frame={frame} s={0.72} arm={-120} /><KidFigure x={1080} y={770} frame={frame} s={0.72} girl /><Caption89 y={150} text={cap} color="#ffe08a" />
  </g>
); };
const Palms: React.FC<{ x: number; y: number; s?: number; skin?: string }> = ({ x, y, s = 1, skin = "#f0c9a8" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>{[-1, 1].map((d) => <g key={d}><path d={`M${d * 62} 40 Q${d * 60} 74 ${d * 26} 52`} stroke={skin === "#f0c9a8" ? "#c9506f" : "#2f66b5"} strokeWidth={24} fill="none" strokeLinecap="round" /><ellipse cx={d * 22} cy={34} rx={15} ry={25} fill={skin} stroke="#b9825f" strokeWidth={3} transform={`rotate(${d * 14} ${d * 22} 34)`} /></g>)}</g>
);
const TwoDua: React.FC<P & { cap: string; solo?: boolean }> = ({ frame, t, cap, solo }) => (
  <Room frame={frame} shelfDy={80} dawn={1}>
    <path d="M1240 180 L1700 180 L1100 1080 L300 1080 Z" fill="#ffe9b0" opacity={0.25 + 0.2 * easeInOut(cl(t * 1.5)) + 0.03 * Math.sin(frame / 14)} />
    <KidFigure x={solo ? 860 : 1060} y={760} frame={frame} s={1.05} girl /><Palms x={solo ? 860 : 1060} y={760 + 2 * Math.sin(frame / 18)} s={1.05} />{solo ? null : <g><KidFigure x={680} y={760} frame={frame} s={1.05} /><Palms x={680} y={760 + 2 * Math.sin(frame / 18)} s={1.05} skin="#e4b48c" /></g>}
    {[0, 1, 2, 3].map((i) => { const p = (t * 1.2 + i * 0.25) % 1; return <Sparkle key={i} x={(solo ? 860 : 870) + (i - 1.5) * 90} y={560 - p * 260} s={0.6 + p * 0.4} o={Math.sin(p * Math.PI) * 0.8} />; })}
    <Caption89 y={150} text={cap} />
  </Room>
);
// ---- lesson 019 ----
const ManyWindows: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#101a36" /><Stars frame={frame} n={40} h={260} />
    {Array.from({ length: 40 }).map((_, i) => { const x = 160 + (i % 10) * 164, y = 260 + Math.floor(i / 10) * 190, on = t > 0.22, c = ["#5b7fa6", "#b5597a", "#4e9a46", "#c8743a"][i % 4]; return <g key={i}><rect x={x} y={y} width={130} height={150} rx={8} fill={on ? "#ffd98a" : "#26345c"} stroke="#3b4a75" strokeWidth={8} />{on ? <g><circle cx={x + 65} cy={y + 62} r={24} fill={SKINS[i % 5]} /><path d={`M${x + 24} ${y + 146} q6 -56 41 -56 q35 0 41 56 Z`} fill={c} /></g> : null}</g>; })}
    <Caption89 y={150} text="миллиарддаган адам — баары менен бир убакта" color="#ffe08a" />
  </g>
);
const StarScales: React.FC<P> = ({ frame, t }) => { const n = Math.floor(t * 8), a = -Math.min(14, n * 2.6); return (
  <g>
    <rect width={1920} height={1080} fill="#eaf1f6" /><path d="M940 940 L960 360 L980 940 Z M800 960 H1120" stroke="#8a6240" strokeWidth={26} fill="#8a6240" strokeLinecap="round" />
    <g transform={`translate(960 370) rotate(${a})`}><rect x={-460} y={-12} width={920} height={24} rx={12} fill="#a5742f" />
      {[-440, 440].map((x, j) => <g key={j} transform={`translate(${x} 0) rotate(${-a})`}><path d="M0 0 L-130 250 M0 0 L130 250" stroke="#a5742f" strokeWidth={8} /><path d="M-170 250 H170 Q120 340 0 340 Q-120 340 -170 250 Z" fill="#d9a21b" />
        {j === 0 ? Array.from({ length: Math.min(6, n) }).map((_, i) => <Sparkle key={i} x={-100 + (i % 3) * 100} y={210 - Math.floor(i / 3) * 80 + Math.sin(frame / 10 + i) * 3} s={1.5} />) : <circle cx={0} cy={214} r={36} fill="#6b6b6b" />}</g>)}</g>
    <circle cx={960} cy={370} r={30} fill="#6b4a2a" /><Label x={480} y={990} t="жакшылык" s={54} c="#2f8f4e" /><Label x={1440} y={990} t="ката" s={54} c="#8a4a4a" /><Caption89 y={150} text="«Бул Аллахка жагабы?»" />
  </g>
); };
const SandWriting: React.FC<P> = ({ frame, t }) => { const w = easeInOut(cl(t * 1.9 - 0.4)), back = cl(t * 2.4 - 1.5), y = 420 + w * 560 - back * 520; return (
  <g>
    <rect width={1920} height={1080} fill="#f0d9a4" />
    <text x={960} y={840} textAnchor="middle" fontSize={200} fontWeight={800} fill="#c9a765" opacity={1 - cl(w * 2.4 - 1.2)} transform="rotate(-3 960 840)">БЕКТУР</text>
    {[[300, 900], [1560, 960], [1700, 760]].map(([x, yy], i) => <path key={i} d={`M${x} ${yy} l12 -30 l12 30 l30 4 l-24 18 l8 30 l-26 -16 l-26 16 l8 -30 l-24 -18 Z`} fill="#e8907a" />)}
    <path d={`M0 0 H1920 V${y} ${Array.from({ length: 8 }).map((_, i) => `Q${1800 - i * 240} ${y + (i % 2 ? -36 : 44) + Math.sin(frame / 8 + i) * 10} ${1680 - i * 240} ${y}`).join(" ")} L0 ${y} Z`} fill="#4f9fd8" /><path d={`M1920 ${y} ${Array.from({ length: 8 }).map((_, i) => `Q${1800 - i * 240} ${y + (i % 2 ? -36 : 44) + Math.sin(frame / 8 + i) * 10} ${1680 - i * 240} ${y}`).join(" ")}`} stroke="#fff" strokeWidth={26} fill="none" />
    <Sun x={1650} y={140} r={60} frame={frame} /><Caption89 y={150} text={w > 0.6 ? "толкун жууп кетти" : "адамдын атагы — кумдагы жазуудай"} color="#fff" />
  </g>
); };
const WellRuma: React.FC<P> = ({ frame, t }) => { const c = (t * 3) % 1, by = Kaz(Math.sin(c * Math.PI), 760, 520), n = Math.min(5, Math.floor(t * 6)); return (
  <g>
    <rect width={1920} height={1080} fill="#fbe9c4" /><Sun x={1650} y={180} frame={frame} />{[180, 1500, 1780].map((x, i) => <g key={i} transform={`translate(${x} 800)`}><path d="M-12 0 Q6 -180 -6 -330 H22 Q30 -160 18 0 Z" fill="#8a6240" />{[-70, -30, 10, 50, 90].map((r) => <path key={r} d="M0 -330 q70 -50 150 10 q-80 -16 -150 -10" fill="#4e9a46" transform={`rotate(${r - 50 + Math.sin(frame / 30) * 2} 0 -330) scale(${r > 20 ? 1 : -1} 1)`} />)}</g>)}
    <rect y={790} width={1920} height={290} fill="#e2bd7a" /><path d="M640 420 V800 M1000 420 V800" stroke="#6b4a2a" strokeWidth={30} /><path d="M590 430 L820 300 L1050 430 Z" fill="#8a6240" /><path d="M640 470 H1000" stroke="#6b4a2a" strokeWidth={22} />
    <path d={`M820 470 V${by}`} stroke="#8a7a5a" strokeWidth={8} /><g transform={`translate(820 ${by})`}><path d="M-50 0 H50 L38 90 H-38 Z" fill="#a5742f" /><ellipse rx={50} ry={12} fill={WATER} /></g>
    <path d="M600 760 H1040 L1010 960 H630 Z" fill="#a9a39a" />{[0, 1, 2].map((r) => [0, 1, 2, 3].map((i) => <rect key={`${r}${i}`} x={630 + i * 98 + (r % 2) * 20} y={776 + r * 60} width={84} height={46} rx={10} fill="#c4beb4" />))}
    {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${1160 + i * 140} 960)`}><path d="M-40 -90 H40 L52 0 H-52 Z" fill="#c8743a" /><rect x={-44} y={-90 + (i < n ? 6 : 60)} width={88} height={i < n ? 20 : 0} fill={WATER} />{i < n ? <Sparkle x={0} y={-120} s={0.6} /> : null}</g>)}
    <Caption89 y={150} text="Рума кудугу — баарына бекер!" />
  </g>
); };
const DuaBirds: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#ffe3bd" /><circle cx={1500} cy={260} r={260} fill="#fff3d6" opacity={0.8} /><Cloud x={900} y={220} frame={frame} /><Cloud x={1500} y={340} s={0.8} frame={frame} />
    <rect y={0} width={470} height={1080} fill="#e2cda6" /><rect x={470} y={0} width={26} height={1080} fill="#8a6240" /><rect y={900} width={1920} height={180} fill="#c9a77a" />
    <KidFigure x={170} y={785} frame={frame} s={0.9} /><Palms x={170} y={785} s={0.9} skin="#e4b48c" /><KidFigure x={360} y={792} frame={frame} s={0.85} girl /><Palms x={360} y={792} s={0.85} />
    {Array.from({ length: 8 }).map((_, i) => { const p = ((t * 1.4 + i * 0.125) % 1), x = 420 + p * 1350, y = 560 - p * 430 - Math.sin(p * 6 + i) * 50, fl = Math.sin(frame / 3 + i) * 24; return <g key={i} transform={`translate(${x} ${y}) scale(${1.3 - p * 0.6})`} opacity={cl(p * 6) * cl((1 - p) * 4)}><circle r={54} fill="#fff6c8" opacity={0.7} /><path d={`M-40 6 Q0 -16 44 0 Q10 22 -40 6 Z M0 -4 Q-10 ${-50 - fl} -44 ${-46 - fl} Q-30 -10 0 4 Z`} fill="#fff" stroke="#e3b04b" strokeWidth={4} /></g>; })}
    <Caption89 y={150} text="эч бир дуба бекер кетпейт" />
  </g>
);
const DroughtRain: React.FC<P> = ({ frame, t }) => { const k = easeInOut(cl(t * 2.2 - 0.3)), g = cl(t * 2.4 - 1.2); return (
  <g>
    <rect width={1920} height={1080} fill="#fbe3b0" /><rect width={1920} height={1080} fill="#8fa6b8" opacity={k * 0.9} /><g opacity={1 - k}><Sun x={1560} y={210} r={90} frame={frame} /></g>
    <rect y={720} width={1920} height={360} fill="#cfa468" /><rect y={720} width={1920} height={360} fill={GRASS} opacity={g} /><g opacity={1 - g} stroke="#8a6238" strokeWidth={8} fill="none">{Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${i * 170} ${760 + (i % 3) * 50} l60 40 l-20 60 l70 50 M${i * 170 + 60} ${800 + (i % 3) * 50} l80 -30`} />)}</g>
    {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${Kaz(k, i < 2 ? -400 : 2320, 300 + i * 440)} ${230 + (i % 2) * 50}) scale(2.3)`} fill="#5f7488"><ellipse rx={90} ry={40} /><ellipse cx={-60} cy={10} rx={60} ry={32} /><ellipse cx={60} cy={10} rx={70} ry={34} /><ellipse cx={10} cy={-34} rx={55} ry={42} /></g>)}
    {k > 0.7 ? Array.from({ length: 90 }).map((_, i) => { const x = (i * 97) % 1920, y = 330 + ((i * 61 + frame * 26) % 700); return <path key={i} d={`M${x} ${y} l-8 40`} stroke="#d5ecfa" strokeWidth={5} strokeLinecap="round" />; }) : null}
    {[200, 520, 860, 1200, 1500, 1760].map((x, i) => <Flower key={i} x={x} y={960 + (i % 2) * 40} s={1.2} k={cl(t * 3 - 2 - i * 0.05)} c={i % 2 ? "#f2b32a" : "#e8697d"} />)}
    <Caption89 y={150} text={k > 0.7 ? "Аллах жамгыр берди!" : "кургакчылык… дуба кылышты"} color={k > 0.35 ? "#ffffff" : "#1f3b57"} />
  </g>
); };
const AnimalJobs: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill={SKY} /><Sun x={250} y={180} frame={frame} /><g transform="translate(0 -130)"><Hills y={660} /><rect y={800} width={1920} height={430} fill="#7a5230" /><rect y={790} width={1920} height={24} fill={GRASS_DARK} />
    <path d={`M200 910 q60 ${-60 + Math.sin(frame / 6) * 24} 120 0 t120 0 t120 0`} stroke="#e8907a" strokeWidth={36} fill="none" strokeLinecap="round" /><Label x={390} y={1000} t="топуракты жумшартат" s={42} c="#fff" />
    <Flower x={1000} y={800} s={2} /><Flower x={1120} y={800} s={1.6} c="#8a6fd0" /><Bee x={960 + Math.sin(frame / 18) * 120} y={470 + Math.cos(frame / 12) * 30} s={1.2} frame={frame} /><Label x={1060} y={900} t="гүлдү чаңдаштырат" s={42} c="#fff" />
    <Tree x={1640} y={810} s={2.2} frame={frame} /><g transform={`translate(${Kaz((t * 2) % 1, 1300, 1560)} ${420 + Math.sin(frame / 7) * 14})`}><ellipse rx={56} ry={30} fill="#c8743a" /><circle cx={50} cy={-18} r={24} fill="#c8743a" /><path d="M70 -20 l26 6 l-26 8 Z" fill="#e0a21b" /><circle cx={98} cy={-10} r={8} fill="#5a3a1a" /><path d={`M0 -6 q-30 ${-60 - Math.sin(frame / 3) * 26} -60 -30`} fill="#a85a2a" /><circle cx={56} cy={-24} r={5} fill="#111" /></g><Label x={1620} y={900} t="үрөн ташыйт" s={42} c="#fff" /></g>
    <Caption89 y={150} text="ар биринин өз милдети бар" />
  </g>
);
const AntsTeam: React.FC<P> = ({ frame, t }) => { const x = Kaz(t, 420, 1240); return (
  <g>
    <rect width={1920} height={1080} fill={SKY} /><Sun x={1650} y={180} frame={frame} /><Hills y={700} /><rect y={890} width={1920} height={190} fill="#c99a5a" />
    {[150, 420, 1550, 1780].map((fx, i) => <Flower key={i} x={fx} y={890} s={2.2} c={["#e8697d", "#f2b32a", "#8a6fd0", "#ff8f5a"][i]} />)}
    <g transform={`translate(${x} ${770 + Math.sin(frame / 4) * 5}) rotate(-8)`}><ellipse rx={300} ry={62} fill="#e3b04b" stroke="#b07a32" strokeWidth={10} /><path d="M-280 0 H280" stroke="#b07a32" strokeWidth={8} /></g>
    {[0, 1, 2, 3, 4].map((i) => <Ant key={i} x={x - 260 + i * 130} y={868} s={1.05} frame={frame + i * 3} />)}
    <Bee x={300 + t * 1300} y={400 + Math.sin(frame / 9) * 60} s={1.5} frame={frame} /><path d={`M${240 + t * 1300} ${410} q-80 50 -160 0 t-160 0`} stroke="#8a6240" strokeWidth={5} strokeDasharray="10 14" fill="none" opacity={0.6} />
    <Caption89 y={150} text="бирге болсок — күчтүүбүз" />
  </g>
); };
const SpringField: React.FC<P> = ({ frame, t }) => { const k = easeInOut(cl(t * 1.8 - 0.35)); return (
  <g>
    <rect width={1920} height={1080} fill="#cfdbe4" /><rect width={1920} height={1080} fill={SKY} opacity={k} /><g opacity={k}><Sun x={1560} y={200} frame={frame} /></g><Mountains y={530} />
    <Hills y={740} color="#f3f8fc" /><g opacity={cl(k * 2)}><Hills y={740} color="#a98558" /></g><g opacity={cl(k * 2 - 1)}><Hills y={740} /></g>
    {k < 0.5 ? Array.from({ length: 60 }).map((_, i) => <circle key={i} cx={(i * 131 + Math.sin(frame / 20 + i) * 30) % 1920} cy={(i * 87 + frame * 3) % 1000} r={6} fill="#fff" opacity={1 - k * 2} />) : null}
    <g transform="translate(1500 900)"><path d="M-20 0 L-12 -260 H14 L22 0 Z M0 -200 L-110 -330 M4 -220 L120 -350 M0 -250 L-10 -390" stroke={TRUNK} strokeWidth={20} fill={TRUNK} strokeLinecap="round" />{[[-110, -340], [120, -360], [-10, -410], [60, -290], [-70, -270]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={92 * cl(k * 2 - 1)} fill={i % 2 ? LEAF : "#5aa852"} />)}</g>
    {Array.from({ length: 11 }).map((_, i) => <Flower key={i} x={120 + i * 120} y={930 + (i % 3) * 40} s={1.4} k={easeOut(cl(t * 2.6 - 1.25 - (i % 5) * 0.08))} c={["#e8697d", "#f2b32a", "#fff", "#8a6fd0"][i % 4]} />)}
    <Caption89 y={150} text={k > 0.6 ? "жер кайра жанданды!" : "кыш: жер кургак, тынч"} />
  </g>
); };
const FireGarden: React.FC<P> = ({ frame, t }) => { const f = 1 - easeInOut(cl(t * 2 - 0.5)), g = cl(t * 2.2 - 1); return (
  <g>
    <rect width={1920} height={1080} fill="#2a1a2e" /><rect width={1920} height={1080} fill={SKY} opacity={1 - f} /><rect y={860} width={1920} height={220} fill="#4a3428" /><rect y={860} width={1920} height={220} fill={GRASS} opacity={g} />
    {f > 0.02 ? Array.from({ length: 9 }).map((_, i) => { const h = (380 + (i % 3) * 120 + Math.sin(frame / 4 + i * 1.7) * 60) * f, x = 480 + i * 120; return <g key={i}><path d={`M${x - 90} 880 Q${x - 80} ${880 - h * 0.5} ${x + Math.sin(frame / 5 + i) * 20} ${880 - h} Q${x + 90} ${880 - h * 0.4} ${x + 90} 880 Z`} fill="#f0702a" opacity={0.85} /><path d={`M${x - 50} 880 Q${x - 40} ${880 - h * 0.35} ${x} ${880 - h * 0.6} Q${x + 50} ${880 - h * 0.3} ${x + 50} 880 Z`} fill="#ffd34d" /></g>; }) : null}
    {Array.from({ length: 13 }).map((_, i) => <Flower key={i} x={180 + i * 130} y={900 + (i % 3) * 40} s={1.8} k={easeOut(cl(t * 2.6 - 1.3 - (i % 4) * 0.1))} c={["#e8697d", "#fff", "#f2b32a", "#8a6fd0"][i % 4]} />)}
    <Caption89 y={150} text={f > 0.5 ? "чоң от…" : "«Салкын жана тынч бол!»"} color={f > 0.5 ? "#ffe08a" : "#1f3b57"} />
  </g>
); };
const SunEnergy: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#0b1330" /><Stars frame={frame} n={80} /><circle cx={260} cy={560} r={430 + 14 * Math.sin(frame / 9)} fill="#ff9a3a" opacity={0.35} /><circle cx={260} cy={560} r={360} fill="#ffb13a" /><circle cx={260} cy={560} r={300} fill="#ffd34d" />
    {Array.from({ length: 7 }).map((_, i) => { const p = ((frame * 6 + i * 130) % 900) / 900; return <path key={i} d={`M${640 + p * 720} ${Kaz(p, 330 + i * 76, 500 + i * 20)} l90 ${(3 - i) * 8}`} stroke="#ffe97a" strokeWidth={10} strokeLinecap="round" opacity={Math.sin(p * Math.PI)} />; })}
    <EarthBall x={1520} y={560} r={150} /><circle cx={1520} cy={560} r={180} fill="none" stroke="#ffe08a" strokeWidth={8} opacity={cl(t * 3 - 1) * 0.8} />
    {[-50, -20, 10, 40].map((a, i) => <g key={i} transform={`translate(1520 560) rotate(${a}) translate(0 -146) scale(${easeOut(cl(t * 2.4 - 0.8 - i * 0.12)) * 0.5})`}><rect x={-10} y={-70} width={20} height={74} fill={TRUNK} /><circle cy={-110} r={60} fill={LEAF} /></g>)}
    <Caption89 y={150} text="күнгө жарыкты да, күчтү да Аллах берген" color="#ffe08a" />
  </g>
);
const TreeSeasons: React.FC<P> = ({ frame, t }) => { const ph = t * 3; const col = ph < 1 ? "#e0912a" : "#6fbf5f"; const lf = ph < 1.2 ? 1 - cl(ph - 0.2) : cl(ph - 1.9); return (
  <g>
    <rect width={1920} height={1080} fill={ph < 1.2 ? "#f6dfb8" : ph < 2 ? "#dce7ee" : SKY} /><Hills y={820} color={ph < 1.2 ? "#c9a55a" : ph < 2 ? "#f3f8fc" : GRASS} />
    <g transform="translate(960 920)"><path d="M-50 20 Q-26 -200 -30 -330 M50 20 Q26 -200 26 -330" fill="none" /><path d="M-50 20 Q-24 -180 -26 -320 H26 Q26 -180 52 20 Z" fill={TRUNK} /><path d="M-10 -300 L-210 -480 M10 -300 L210 -490 M0 -310 L0 -600 M-110 -390 L-250 -400 M110 -390 L260 -390 M0 -450 L90 -560 M0 -440 L-100 -570" stroke={TRUNK} strokeWidth={26} strokeLinecap="round" />
      {Array.from({ length: 34 }).map((_, i) => { const a = i * 2.4, r = 60 + (i * 53) % 240, x = Math.cos(a) * r, y = -480 + Math.sin(a) * r * 0.62; return <ellipse key={i} cx={x} cy={y} rx={46 * lf} ry={34 * lf} fill={col} opacity={0.95} transform={`rotate(${i * 40} ${x} ${y})`} />; })}
      {ph > 0.2 && ph < 1.3 ? Array.from({ length: 16 }).map((_, i) => <ellipse key={i} cx={-320 + i * 42 + Math.sin(frame / 10 + i) * 40} cy={-420 + ((frame * 5 + i * 70) % 440)} rx={20} ry={11} fill="#e0912a" transform={`rotate(${frame * 3 + i * 30} ${-320 + i * 42} ${-420 + ((frame * 5 + i * 70) % 440)})`} />) : null}</g>
    <Caption89 y={150} text={ph < 1.2 ? "күз: жалбырак түшөт" : ph < 2 ? "кыш: дарак уктайт" : "жаз: кайра көгөрөт!"} />
  </g>
); };
const Dandelion: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#d5ecf7" /><Sun x={1600} y={180} frame={frame} /><Hills y={840} /><KidFigure x={430} y={690} frame={frame} s={1} arm={-50} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${590 + ((frame * 6 + i * 70) % 220)} ${520 + i * 40} q50 -20 100 0 t100 0`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" />)}
    <path d="M860 960 Q850 760 830 600" stroke="#4e9a46" strokeWidth={14} fill="none" /><circle cx={828} cy={590} r={22} fill="#8a6240" />
    {Array.from({ length: 26 }).map((_, i) => { const a = i * 0.242 * 2, go = cl(t * 1.7 - 0.2 - (i % 13) * 0.05), x = 828 + Math.cos(a) * 90 + go * (700 + (i % 7) * 60), y = 590 + Math.sin(a) * 90 - go * (160 + (i % 6) * 60) + Math.sin(frame / 12 + i) * 16 * go; return <g key={i}><path d={`M${x} ${y} l-18 24 M${x} ${y} l-16 -14 M${x} ${y} l0 -22 M${x} ${y} l18 -10`} stroke="#ffffff" strokeWidth={5} strokeLinecap="round" /><circle cx={x - 18} cy={y + 24} r={5} fill="#8a6240" /></g>; })}
    <Caption89 y={150} text="абаны көрбөйбүз — бирок ал бар" />
  </g>
);
const GreenDoors: React.FC<P> = ({ frame, t }) => (
  <g>
    <rect width={1920} height={1080} fill="#f7efdc" /><rect y={960} width={1920} height={120} fill="#c9a77a" />
    {Array.from({ length: 13 }).map((_, i) => { const row = Math.floor(i / 7), x = 216 + (i % 7) * 248, y = 560 + row * 400; return <DoorShape key={i} x={x} y={y} w={150} h={270} c="#4e9a46" open={easeOut(cl(t * 2.6 - i * 0.12))} />; })}
    <DoorShape x={1704} y={960} w={150} h={270} c="#c8443a" open={0} /><path d="M1662 800 l84 84 M1746 800 l-84 84" stroke="#fff" strokeWidth={14} opacity={0.7 + 0.3 * Math.sin(frame / 8)} />
    <Caption89 y={150} text="адалдын эшиктери — көп, арамдыкы — аз" />
  </g>
);
const TaifDawn: React.FC<P> = ({ frame, t }) => { const k = easeInOut(cl(t * 1.6)); return (
  <g>
    <rect width={1920} height={1080} fill="#2c3158" /><rect width={1920} height={1080} fill="#ffd9a8" opacity={k} /><circle cx={960} cy={Kaz(k, 820, 430)} r={110} fill="#ffe08a" />
    <path d="M-100 900 L300 220 L480 380 L820 900 Z" fill="#7a6250" /><path d="M1100 900 L1440 360 L1640 200 L2040 900 Z" fill="#6d5746" /><path d="M300 220 L480 380 L520 440 L380 360 L240 420 Z M1640 200 L1440 360 L1400 430 L1560 350 L1740 380 Z" fill="#94795f" />
    <rect y={860} width={1920} height={220} fill="#a98558" /><rect y={860} width={1920} height={220} fill={GRASS} opacity={cl(k * 2 - 0.8)} />
    {Array.from({ length: 9 }).map((_, i) => <g key={i}><rect x={640 + i * 74} y={800 - (i % 3) * 30} width={64} height={80 + (i % 3) * 30} fill={i % 2 ? "#e8d3b0" : "#d9bf94"} /><rect x={660 + i * 74} y={824 - (i % 3) * 30} width={18} height={24} fill="#6b4a2a" /></g>)}
    {[120, 420, 1500, 1800].map((x, i) => <g key={i} opacity={cl(k * 3 - 1.6)}><Tree x={x} y={980} s={1.1} frame={frame} fruit="#8a3a6a" /></g>)}
    <Caption89 y={150} text={k > 0.55 ? "сабырдын жемиши — ыйман" : "каргаган жок — үмүт кылды"} color={k > 0.55 ? "#1f3b57" : "#ffe08a"} />
  </g>
); };
const Climb: React.FC<P> = ({ frame, t }) => { const top = t > 0.62, k = cl(t / 0.62), px = 300 + k * 700, py = 935 - k * 460; return (
  <g>
    <rect width={1920} height={1080} fill={SKY} /><Sun x={1600} y={170} frame={frame} /><Cloud x={300} y={200} frame={frame} />
    <g opacity={cl(t * 4 - 2.2)}><path d="M1080 760 Q1500 660 1920 760 V1080 H1080 Z" fill={GRASS} /><path d="M1200 1080 Q1400 880 1600 860 T1920 780" stroke={WATER} strokeWidth={46} fill="none" />{[1300, 1480, 1740, 1840].map((x, i) => <Tree key={i} x={x} y={880 + (i % 2) * 110} s={0.8} frame={frame} />)}</g>
    <path d="M0 1080 L220 960 L980 470 L1120 460 L1300 1080 Z" fill="#8b7a66" /><path d="M980 470 L1120 460 L1300 1080 H1160 Z" fill="#6f604f" /><path d="M220 970 Q520 850 640 730 T1030 474" stroke="#e8d3b0" strokeWidth={26} fill="none" strokeDasharray="40 16" />
    <g transform={`translate(${px} ${py - 62}) scale(0.5) rotate(${top ? 0 : -6})`}><KidFigure x={0} y={0} frame={top ? frame : frame * 3} arm={top ? -150 : -30} /></g><g transform={`translate(${px - 110} ${py + 8}) scale(0.5) rotate(${top ? 0 : -6})`}><KidFigure x={0} y={0} frame={frame} girl arm={top ? -150 : 0} /></g>
    <Caption89 y={150} text={top ? "…жеңилдик!" : "кыйынчылык менен бирге…"} />
  </g>
); };
const CubeTower: React.FC<P> = ({ frame, t }) => { const slow = t > 0.45, fall = cl(t * 6 - 1.6), n = slow ? Math.min(7, 1 + Math.floor((t - 0.45) * 14)) : Math.min(5, 1 + Math.floor(t * 20)); const cs = ["#c8443a", "#3a7bd5", "#f2b32a", "#4e9a46", "#8a6fd0", "#ff8f5a", "#4fa8d8"]; return (
  <Room frame={frame} shelfDy={80}>
    <rect x={820} y={920} width={560} height={24} rx={8} fill="#8a6240" /><KidFigure x={600} y={760} frame={frame} s={1} arm={-70} happy={slow} />
    {Array.from({ length: n }).map((_, i) => { const x = slow ? 1100 : 1100 + (i % 2 ? 1 : -1) * i * 12, y = 870 - i * 92, fx = x + (i - 1) * 110 * fall, fy = slow ? y : y + (870 - y) * fall; return <g key={i} transform={`translate(${slow ? x : fx} ${fy}) rotate(${slow ? 0 : fall * (i * 67)})`}><rect x={-46} y={-46} width={92} height={92} rx={12} fill={cs[i]} stroke="#fff" strokeWidth={6} /></g>; })}
    {slow && n >= 7 ? <Sparkle x={1260} y={330} s={1.6} /> : null}
    <Caption89 y={150} text={slow ? "акырын койсоң — бийик болот" : "шашсаң — кулайт"} />
  </Room>
); };
const REGISTRY: Record<CutawayId, React.FC<P>> = {
  comet: Comet, iceberg: Iceberg, kidDua: KidDua, newPhone: NewPhone, carLadder: CarLadder, emptyHouse: EmptyHouse, phoneCall: PhoneCall,
  socketCharge: SocketCharge, heartRoom: HeartRoom, flowerDew: FlowerDew, dastorkon: Dastorkon, waterfall: Waterfall, tasbih: Tasbih,
  brokenVase: BrokenVase, thanksGift: ThanksGift, radioTune: RadioTune, shoelace: Shoelace, heartKing: HeartKing,
  chickenFence: ChickenYard, chickenBuy: (p) => <ChickenYard {...p} buy />, fenceReturn: FenceReturn, sheepGift: SheepGift, ceilingDua: CeilingDua,
  heartSpots: HeartSpots, appleWash: AppleWash, straightPath: StraightPath, nightShop: NightShop, dawnGarden: DawnGarden, lightStep: LightStep,
  meccaValley: MeccaValley, safaCrowd: SafaCrowd, pasture: Pasture, university: University, prayerShield: PrayerShield, sleepStars: SleepStars,
  twoTowns: TwoTowns, worldEnemy: (p) => <WorldMap {...p} caption="шайтан — бардык адамдарга душман" noMecca />,
  ragTree: RagTree, sunMoon: SunMoon, rainBread: RainBread, ridwanTree: RidwanTree, starsFade: StarsFade, antGrain: AntGrain, whaleSea: WhaleSea,
  motherHearts: MotherHearts, villageCity: VillageCity, nightMosque: NightMosque, zikrLight: ZikrLight, earthLights: EarthLights, movingTruck: MovingTruck,
  library: Library, honkStreet: HonkStreet, whisperDua: WhisperDua, fogNight: FogNight, seedSoil: SeedSoil, bigStars: BigStars, socksLetter: SocksLetter,
  forkPath: ForkPath, mountNight: MountNight, inkSea: InkSea, phoneStars: PhoneStars, coinBox: CoinBox, clinic: Clinic,
  junkStorm: JunkStorm, heartBody: HeartBody, phoneApps: PhoneApps, earthSun: EarthSun, kaabaNight: KaabaNight, desertStone: DesertStone,
  camelRock: CamelRock, boatRudders: BoatRudders, lightSpeed: LightSpeed, worldMap: WorldMap, mountainAsk: MountainAsk, scaleHeart: ScaleHeart,
  dayCycle: DayCycle, sandCastle: SandCastle, familyCar: FamilyCar, grandpaWill: GrandpaWill, grandpaChest: (p) => <GrandpaWill {...p} chest />, studyNight: StudyNight, oldHouse: OldHouse,
  taxiRoad: TaxiRoad, horseBag: HorseBag,
  mirage: Mirage, hall: Hall, orbits: Orbits, taif: Taif, mecca: Mecca, sadaqa: Sadaqa, battery: Battery, chess: Chess,
  baby: Baby, books: Books, bike: Bike, wings: Wings, hillThink: HillThink,
  nature: Nature, doors: Doors, window: Window, space: (p) => <Space {...p} />, spaceReturn: (p) => <Space {...p} back />,
  glacier: Glacier, villages: Villages, growth: Growth, snakeRopes: SnakeRopes, seaCrown: SeaCrown, bekturRoom: BekturRoom,
  aizadaBed: AizadaBed, homeKitchen: HomeKitchen, streetBread: StreetBread, orchard: Orchard, race: Race, dawnRoom: DawnRoom,
  neighbor: Neighbor, electrician: Electrician, wheatField: WheatField, kettle: Kettle, winterBirds: WinterBirds, garage: Garage,
  brightPath: BrightPath, oven: Oven,
  ninetyNine: NinetyNine, windowsLight: WindowsLight, cleanSlate: CleanSlate, rainAll: RainAll, nineSigns: NineSigns, hourglass: Hourglass,
  hourglassPath: (p) => <Hourglass {...p} path />, lampRoad: LampRoad, rainRainbow: RainRainbow, mareFoal: MareFoal, heartLamp: HeartLamp,
  springWater: SpringWater, sevenEars: SevenEars, plantCycle: PlantCycle, emptyHands: EmptyHands, pureSpring: PureSpring, gardenTree: GardenTree,
  peaceValley: PeaceValley, azanDawn: AzanDawn, safeBridge: SafeBridge, mountainStorm: MountainStorm, sunEyesClosed: SunEyesClosed,
  beltFade: BeltFade, cosmicZoom: CosmicZoom, fruitBow: FruitBow, microscope: Microscope, antStar: AntStar,
  tasbih100: (p) => <Tasbih {...p} hundred />,
  // 016 / 017
  greasePan: GreasePan, signalPhone: SignalPhone, heartDrain: HeartDrain, heartFill: HeartFill, prayerMatNight: PrayerMatNight,
  stoneHeart: StoneHeart, phoneUnplug: PhoneUnplug, calendar40: Calendar40, lettersPage: LettersPage, lionBush: LionBush,
  helpBags: HelpBags, shadowChase: ShadowChase, toolsHeart: ToolsHeart, windTree: WindTree, fivePrayers: FivePrayers, gardenGate: GardenGate,
  heartClouds: HeartClouds, twoPots: TwoPots, secretGood: SecretGood, fireClay: FireClay, medalHandshake: MedalHandshake,
  benchFriend: BenchFriend, gradeClap: GradeClap, lockedHeart: LockedHeart, unlockHeart: (p) => <LockedHeart {...p} open />,
  twoPages: TwoPages, eyeEar: EyeEar, grandpaDua: GrandpaDua, melonStall: MelonStall, carCharge: CarCharge, heartCables: HeartCables, bookDrop: BookDrop,
  calendarStars: (p) => <Calendar40 {...p} stars cap="кырк күн: жаман сөз да, жаман көрүнүш да жок" />,
  heartNur: (p) => <HeartLamp {...p} cap="ыйман — Аллахтан келген нур" />,
  sleepDua: (p) => <SleepStars {...p} cap="уктаар алдында — кичинекей дуба" />,
  kidDuaNear: (p) => <KidDua {...p} cap="«Мен жакынмын» — Аллах дубаны угат" />,
  zikrFlower: (p) => <FlowerDew {...p} cap="ойлонуу да — зикир: «Субханаллах!»" />,
  shareCoin: (p) => <CoinBox {...p} cap="аз болсо да — бөлүшөбүз" />,
  lampChain: (p) => <LampRoad {...p} cap="бир жүрөктөн — миңдеген жүрөккө жарык" />,
  azanNow: (p) => <AzanDawn {...p} cap="азан угулду — дароо намазга!" />,
  greatCosmos: (p) => <CosmicZoom {...p} cap="Аллах ушунчалык улуу — Ага баш ийебиз" />,
  leafCells: (p) => <Microscope {...p} cap="изилдегенибиздин баарын Аллах жараткан" />,
  itikafNight: (p) => <NightMosque {...p} cap="итикаф — Аллахты гана эстөө" />,
  // 018 / 019
  namesBook: NamesBook, keyDoors: KeyDoors, nightVillage: NightVillage, mountKids: MountKids, flyWing: FlyWing, manyFaces: ManyFaces, fingerprints: Fingerprints, giftBox: GiftBox, nestFeed: NestFeed, zamzam: Zamzam, rockRoad: RockRoad, antHill: AntHill, rootsToStars: RootsToStars, carpet: Carpet, breathCalm: BreathCalm, tenFlowers: TenFlowers, hugMom: HugMom, puppy: Puppy, blessings: Blessings, dawnMat: DawnMat, sunMoonPath: SunMoonPath, lightLaps: LightLaps, shipStars: ShipStars, telescopeKid: TelescopeKid, ringDesert: RingDesert, hillStars: HillStars, manyWindows: ManyWindows, starScales: StarScales, sandWriting: SandWriting, wellRuma: WellRuma, duaBirds: DuaBirds, droughtRain: DroughtRain, animalJobs: AnimalJobs, antsTeam: AntsTeam, springField: SpringField, fireGarden: FireGarden, sunEnergy: SunEnergy, treeSeasons: TreeSeasons, dandelion: Dandelion, greenDoors: GreenDoors, taifDawn: TaifDawn, climb: Climb, cubeTower: CubeTower,
  appleYears: (p) => <BigApple {...p} mode="years" />, appleGrow: (p) => <BigApple {...p} mode="grow" />,
  namesBook2: (p) => <NamesBook {...p} cap="ысымдары аркылуу Раббибизди тааныйбыз" names={["аль-Карим", "аль-Хаким", "аль-Вакил", "аль-Афув", "ас-Сабур"]} />,
  slateAfuw: (p) => <CleanSlate {...p} cap="изи да калбайт — толук өчөт" />,
  springBarr: (p) => <SpringWater {...p} cap="Аллахтын жакшылыгы токтобойт" />,
  gateWide: (p) => <GardenGate {...p} cap="кеңдиги асмандар менен жердей" />,
  lampHadi: (p) => <LampRoad {...p} cap="Йа Хади, туура жолго башта" />,
  duaLatif: (p) => <TwoDua {...p} solo cap="жүрөктөгү сырды Аллах билет" />,
  duaEnd18: (p) => <TwoDua {...p} cap="Аамийн!" />, duaEnd19: (p) => <TwoDua {...p} cap="Аллахым, кабыл кыл!" />,
  rainbowQadir: (p) => <RainRainbow {...p} cap="Аллахка баары оңой!" />,
};

export const Cutaway: React.FC<{ id: CutawayId; t: number; frame: number }> = ({ id, t, frame }) => {
  const C = REGISTRY[id];
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0, fontFamily: "'Noto Sans', sans-serif" }}>
      <C t={Math.max(0, Math.min(1, t))} frame={frame} />
    </svg>
  );
};
export const smooth = smoothNoise;
