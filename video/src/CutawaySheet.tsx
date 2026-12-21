import React from "react";
import { useCurrentFrame } from "remotion";
import { Cutaway } from "./art/Cutaway";
import type { CutawayId } from "./art/scenePlan";

// QA: every cutaway of lessons 016 / 017 at three moments (t = 0.15, 0.5, 0.9), one frame each.
export const SHEET_IDS: CutawayId[] = [
  "greasePan", "signalPhone", "heartDrain", "heartFill", "prayerMatNight", "stoneHeart", "phoneUnplug", "calendar40", "lettersPage",
  "lionBush", "helpBags", "shadowChase", "toolsHeart", "windTree", "fivePrayers", "gardenGate", "heartClouds", "twoPots", "secretGood",
  "fireClay", "medalHandshake", "benchFriend", "gradeClap", "lockedHeart", "unlockHeart", "twoPages", "eyeEar", "grandpaDua",
  "melonStall", "carCharge", "heartCables", "bookDrop", "calendarStars", "heartNur", "sleepDua", "kidDuaNear", "zikrFlower",
  "shareCoin", "lampChain", "azanNow", "greatCosmos", "leafCells", "itikafNight",
];
const TS = [0.15, 0.5, 0.9];
export const CutawaySheet: React.FC = () => {
  const f = useCurrentFrame();
  const id = SHEET_IDS[Math.floor(f / 3)];
  return (
    <div style={{ width: 1920, height: 1080, position: "relative", background: "#fff" }}>
      <Cutaway id={id} t={TS[f % 3]} frame={f * 37} />
    </div>
  );
};
