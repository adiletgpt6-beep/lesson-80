import React from "react";
import { useCurrentFrame } from "remotion";
import { Cutaway } from "./art/Cutaway";
import type { CutawayId } from "./art/scenePlan";

// QA: every cutaway of lessons 018 / 019 at three moments (t = 0.15, 0.5, 0.9), one frame each.
export const SHEET_IDS: CutawayId[] = [
  "namesBook", "keyDoors", "nightVillage", "mountKids", "flyWing", "manyFaces", "fingerprints", "giftBox", "nestFeed", "zamzam", "rockRoad", "antHill", "rootsToStars", "carpet", "breathCalm", "tenFlowers", "hugMom", "puppy", "blessings", "dawnMat", "sunMoonPath", "lightLaps", "shipStars", "telescopeKid", "ringDesert", "hillStars", "manyWindows", "starScales", "sandWriting", "wellRuma", "duaBirds", "droughtRain", "animalJobs", "antsTeam", "springField", "fireGarden", "sunEnergy", "treeSeasons", "dandelion", "greenDoors", "taifDawn", "climb", "cubeTower", "appleYears", "appleGrow", "namesBook2", "slateAfuw", "springBarr", "gateWide", "lampHadi", "duaLatif", "duaEnd18", "duaEnd19", "rainbowQadir",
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
