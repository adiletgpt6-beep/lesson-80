// Director's plan: which illustrated cutaway plays on which `visual` beat, and which scenes are told entirely
// over an illustration (the ustaz keeps speaking, captions stay). Keys are beat keys "chNN-sNN#index".
export type CutawayId =
  | "nature" | "doors" | "window" | "space" | "spaceReturn" | "glacier" | "villages" | "growth" | "snakeRopes"
  | "seaCrown" | "bekturRoom" | "aizadaBed" | "homeKitchen" | "streetBread" | "orchard" | "race" | "dawnRoom"
  | "neighbor" | "electrician" | "wheatField" | "kettle" | "winterBirds" | "garage" | "brightPath" | "oven"
  // lessons 006 / 007 (Studio VID-003)
  | "mirage" | "hall" | "orbits" | "taif" | "mecca" | "sadaqa" | "battery" | "chess" | "baby" | "books" | "bike" | "wings" | "hillThink"
  // lessons 008 / 009 (Studio VID-004)
  | "junkStorm" | "heartBody" | "phoneApps" | "earthSun" | "kaabaNight" | "desertStone" | "camelRock" | "boatRudders" | "lightSpeed"
  | "worldMap" | "mountainAsk" | "scaleHeart" | "dayCycle" | "sandCastle" | "familyCar" | "grandpaWill" | "grandpaChest" | "studyNight" | "oldHouse"
  | "taxiRoad" | "horseBag"
  // lessons 010 / 011 (Studio VID-005)
  | "ragTree" | "sunMoon" | "rainBread" | "ridwanTree" | "starsFade" | "antGrain" | "whaleSea" | "motherHearts" | "villageCity" | "nightMosque"
  | "zikrLight" | "earthLights" | "movingTruck" | "library" | "honkStreet" | "whisperDua" | "fogNight" | "seedSoil" | "bigStars" | "socksLetter"
  | "forkPath" | "mountNight" | "inkSea" | "phoneStars" | "coinBox" | "clinic"
  // lessons 012 / 013 (Studio VID-006)
  | "comet" | "iceberg" | "kidDua" | "newPhone" | "carLadder" | "emptyHouse" | "phoneCall" | "socketCharge" | "heartRoom" | "flowerDew"
  | "dastorkon" | "waterfall" | "tasbih" | "brokenVase" | "thanksGift" | "radioTune" | "shoelace" | "heartKing" | "chickenFence" | "chickenBuy"
  | "fenceReturn" | "sheepGift" | "ceilingDua" | "heartSpots" | "appleWash" | "straightPath" | "nightShop" | "dawnGarden" | "lightStep"
  | "meccaValley" | "safaCrowd" | "pasture" | "university" | "prayerShield" | "sleepStars" | "twoTowns" | "worldEnemy"
  // lessons 014 / 015 (Studio VID-007 + VID-008)
  | "ninetyNine" | "windowsLight" | "cleanSlate" | "rainAll" | "nineSigns" | "hourglass" | "hourglassPath" | "lampRoad" | "rainRainbow"
  | "mareFoal" | "heartLamp" | "springWater" | "sevenEars" | "plantCycle" | "emptyHands" | "pureSpring" | "gardenTree" | "peaceValley"
  | "azanDawn" | "safeBridge" | "mountainStorm" | "sunEyesClosed" | "beltFade" | "cosmicZoom" | "fruitBow" | "microscope" | "antStar" | "tasbih100"
  // lessons 018 / 019 (Studio VID-011 + VID-012)
  | "namesBook" | "keyDoors" | "nightVillage" | "mountKids" | "flyWing" | "manyFaces" | "fingerprints" | "giftBox" | "nestFeed" | "zamzam" | "rockRoad" | "antHill" | "rootsToStars" | "carpet" | "breathCalm" | "tenFlowers" | "hugMom" | "puppy" | "blessings" | "dawnMat" | "sunMoonPath" | "lightLaps" | "shipStars" | "telescopeKid" | "ringDesert" | "hillStars" | "manyWindows" | "starScales" | "sandWriting" | "wellRuma" | "duaBirds" | "droughtRain" | "animalJobs" | "antsTeam" | "springField" | "fireGarden" | "sunEnergy" | "treeSeasons" | "dandelion" | "greenDoors" | "taifDawn" | "climb" | "cubeTower" | "appleYears" | "appleGrow" | "namesBook2" | "slateAfuw" | "springBarr" | "gateWide" | "lampHadi" | "duaLatif" | "duaEnd18" | "duaEnd19" | "rainbowQadir"
  // lessons 016 / 017 (Studio VID-009 + VID-010)
  | "greasePan" | "signalPhone" | "heartDrain" | "heartFill" | "prayerMatNight" | "stoneHeart" | "phoneUnplug" | "calendar40" | "lettersPage"
  | "lionBush" | "helpBags" | "shadowChase" | "toolsHeart" | "windTree" | "fivePrayers" | "gardenGate" | "heartClouds" | "twoPots" | "secretGood"
  | "fireClay" | "medalHandshake" | "benchFriend" | "gradeClap" | "lockedHeart" | "unlockHeart" | "twoPages" | "eyeEar" | "grandpaDua"
  | "melonStall" | "carCharge" | "heartCables" | "bookDrop" | "calendarStars" | "heartNur" | "sleepDua" | "kidDuaNear" | "zikrFlower"
  | "shareCoin" | "lampChain" | "azanNow" | "greatCosmos" | "leafCells" | "itikafNight";

export const visualCutaways: Record<string, CutawayId> = {
  "ch01-s01#1": "nature",
  "ch01-s03#1": "doors",
  "ch03-s02#0": "window",
  "ch03-s03#1": "space",
  "ch03-s04#3": "glacier",
  "ch03-s05#5": "villages",
  "ch03-s06#5": "growth",
  "ch05-s03#6": "snakeRopes",
  "ch05-s06#6": "seaCrown",
  "ch06-s02#2": "bekturRoom",
  "ch06-s05#2": "aizadaBed",
  "ch07-s03#3": "homeKitchen",
  "ch07-s04#4": "streetBread",
  "ch08-s02#1": "growth",
  "ch08-s05#0": "race",
  "ch09-s02#1": "spaceReturn",
  "ch09-s03#0": "dawnRoom",
  "ch09-s04#3": "neighbor",
  "ch10-s01#2": "electrician",
  "ch10-s05#3": "wheatField",
  "ch12-s02#1": "winterBirds",
  "ch13-s03#4": "garage",
  "ch14-s01#6": "brightPath",
  "ch14-s02#3": "oven",
};

// Scenes whose whole body is shown over an illustration (setting is not the classroom).
export const sceneCutaways: Record<string, CutawayId> = {
  "ch03-s02": "window",
  "ch03-s03": "space",
  "ch08-s03": "orchard",
  "ch09-s02": "spaceReturn",
  "ch11-s04": "kettle",
  "ch12-s02": "winterBirds",
  "ch06-s02": "bekturRoom",
};

// Ustaz lines whose words are about something we can show: the illustration plays under the voice and captions
// (chosen by hand from keyword candidates; no Quran quotations are illustrated).
export const lineCutaways: Record<string, CutawayId> = {
  "ch02-s01#1": "nature",     // дарактар, суулар, жаныбарлар
  "ch03-s04#0": "nature",     // тоолор, зоолор
  "ch03-s05#1": "villages",   // шаарлар дарыянын боюнда
  "ch08-s02#7": "orchard",    // алманы дарак аркылуу өстүрдү
  "ch10-s03#0": "electrician",// баягы электрик бала
  "ch11-s02#1": "nature",     // тоодо жашаган бала
  "ch11-s02#2": "villages",   // шаардагы мектеп
  "ch15-s03#8": "nature",     // тоолор, суулар, бак-дарактар
  // lessons 004/005 (recap lines of the new closing/opening chapters)
  "e04-s01#5": "nature",      // кереметтери: тоолор, дарыялар
  "e04-s01#6": "seaCrown",    // Фараон (таажы, деңиз — адам сүрөттөлбөйт)
  "o05-s02#4": "nature",
  "o05-s02#5": "seaCrown",
};

// Visual beats whose description says a star lights up (sparkle on the board's star strip). Derived from the
// beat text so it cannot drift when beats are re-indexed.
import data from "../timeline.json";
import dataR04 from "../timeline-R04.json";
import dataR05 from "../timeline-R05.json";
import dataR06 from "../timeline-R06.json";
import dataR07 from "../timeline-R07.json";
import dataR08 from "../timeline-R08.json";
import dataR09 from "../timeline-R09.json";
import dataR10 from "../timeline-R10.json";
import dataR11 from "../timeline-R11.json";
import dataR12 from "../timeline-R12.json";
import dataR13 from "../timeline-R13.json";
import dataR14 from "../timeline-R14.json";
import dataR15 from "../timeline-R15.json";
import dataR16 from "../timeline-R16.json";
import dataR17 from "../timeline-R17.json";
import dataR18 from "../timeline-R18.json";
import dataR19 from "../timeline-R19.json";
import { visual67, scene67, line67 } from "./scenePlan67";
import { visual89, scene89, line89 } from "./scenePlan89";
import { visual1011, scene1011, line1011 } from "./scenePlan1011";
import { visual1213, scene1213, line1213 } from "./scenePlan1213";
import { visual1415, scene1415, line1415 } from "./scenePlan1415";
import { visual1617, scene1617, line1617 } from "./scenePlan1617";
import { visual1819, scene1819, line1819 } from "./scenePlan1819";
type B = { key: string; type: string; text: string };
export const starBeats = new Set(
  [data, dataR04, dataR05, dataR06, dataR07, dataR08, dataR09, dataR10, dataR11, dataR12, dataR13, dataR14, dataR15, dataR16, dataR17, dataR18, dataR19].flatMap((d) => (d as unknown as { scenes: { beats: B[] }[] }).scenes).flatMap((s) => s.beats)
    .filter((b) => b.type === "visual" && /жылдыз/i.test(b.text) && /жан|жаркыра|жылт/i.test(b.text)).map((b) => b.key),
);

// lessons 006 / 007: keys generated by production/lesson-006-007/cutaways.py (validated by scripts/check_timeline.py)
Object.assign(visualCutaways, visual67);
Object.assign(sceneCutaways, scene67);
Object.assign(lineCutaways, line67);
// lessons 008 / 009: production/lesson-008-009/cutaways.py
Object.assign(visualCutaways, visual89);
Object.assign(sceneCutaways, scene89);
Object.assign(lineCutaways, line89);
// lessons 010 / 011: production/lesson-010-011/cutaways.py
Object.assign(visualCutaways, visual1011);
Object.assign(sceneCutaways, scene1011);
Object.assign(lineCutaways, line1011);
// lessons 012 / 013: production/lesson-012-013/cutaways.py
Object.assign(visualCutaways, visual1213);
Object.assign(sceneCutaways, scene1213);
Object.assign(lineCutaways, line1213);
// lessons 014 / 015: production/lesson-014-015/cutaways.py
Object.assign(visualCutaways, visual1415);
Object.assign(sceneCutaways, scene1415);
Object.assign(lineCutaways, line1415);
// lessons 016 / 017: production/lesson-016-017/cutaways.py
Object.assign(visualCutaways, visual1617);
Object.assign(sceneCutaways, scene1617);
Object.assign(lineCutaways, line1617);
// lessons 018 / 019: production/lesson-018-019/cutaways.py
Object.assign(visualCutaways, visual1819);
Object.assign(sceneCutaways, scene1819);
Object.assign(lineCutaways, line1819);
