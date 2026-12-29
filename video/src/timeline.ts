import data from "./timeline.json";
import dataR04 from "./timeline-R04.json";
import dataR05 from "./timeline-R05.json";
import dataR06 from "./timeline-R06.json";
import dataR07 from "./timeline-R07.json";
import dataR08 from "./timeline-R08.json";
import dataR09 from "./timeline-R09.json";
import dataR10 from "./timeline-R10.json";
import dataR11 from "./timeline-R11.json";
import dataR12 from "./timeline-R12.json";
import dataR13 from "./timeline-R13.json";
import dataR14 from "./timeline-R14.json";
import dataR15 from "./timeline-R15.json";
import dataR16 from "./timeline-R16.json";
import dataR17 from "./timeline-R17.json";
import dataR18 from "./timeline-R18.json";
import dataR19 from "./timeline-R19.json";

export type BeatType = "line" | "pause" | "visual" | "title" | "cover";
export type Speaker = "ustaz" | "bektur" | "aizada" | "both_children";

export type Beat = {
  key: string;
  type: BeatType;
  speaker: Speaker | null;
  text: string;
  from: number; // relative to scene start
  frames: number;
  timing: "audio" | "estimate" | "fixed";
  audio: string | null;
  ped?: boolean;
  replaced_from?: string | null;
  n?: number; // title beats of R04/R05: chapter number inside the lesson
};

export type Scene = {
  id: string;
  chapter: string;
  chapterTitle: string;
  title: string;
  setting: string;
  camera: string;
  characters: string[];
  board: string[];
  animation: string[];
  from: number; // absolute
  frames: number;
  beats: Beat[];
};

export type Chapter = { id: string; title: string; from: number; frames: number; planned_seconds: number };

// R04/R05 (new lessons 004/005 split from 003): number/title for the opening card and the end credit.
export type LessonMeta = { id: string; number: number; title: string; subtitle: string; opening_scene: string; final_scene: string; cover?: boolean; topic?: string };

export type Timeline = {
  lesson?: LessonMeta;
  fps: number;
  width: number;
  height: number;
  durationInFrames: number;
  plannedFrames: number;
  chapters: Chapter[];
  scenes: Scene[];
};

export const timeline = data as unknown as Timeline;
// "003" = the one-hour film (unchanged); "R04"/"R05" = lessons 004/005.
export const timelines: Record<string, Timeline> = {
  "003": timeline,
  R04: dataR04 as unknown as Timeline,
  R05: dataR05 as unknown as Timeline,
  R06: dataR06 as unknown as Timeline, // lesson 006 (Studio VID-003, part 1)
  R07: dataR07 as unknown as Timeline, // lesson 007 (Studio VID-003, part 2)
  R08: dataR08 as unknown as Timeline, // lesson 008 (Studio VID-004, part 1)
  R09: dataR09 as unknown as Timeline, // lesson 009 (Studio VID-004, part 2)
  R10: dataR10 as unknown as Timeline, // lesson 010 (Studio VID-005, part 1)
  R11: dataR11 as unknown as Timeline, // lesson 011 (Studio VID-005, part 2)
  R12: dataR12 as unknown as Timeline, // lesson 012 (Studio VID-006, part 1)
  R13: dataR13 as unknown as Timeline, // lesson 013 (Studio VID-006, part 2)
  R14: dataR14 as unknown as Timeline, // lesson 014 (Studio VID-007 + VID-008 Q&A, part 1)
  R15: dataR15 as unknown as Timeline, // lesson 015 (Studio VID-007 + VID-008 Q&A, part 2)
  R16: dataR16 as unknown as Timeline, // lesson 016 (Studio VID-009 + VID-010 Q&A, part 1)
  R17: dataR17 as unknown as Timeline, // lesson 017 (Studio VID-009 + VID-010 Q&A, part 2)
  R18: dataR18 as unknown as Timeline, // lesson 018 (Studio VID-011 + VID-012 Q&A, part 1)
  R19: dataR19 as unknown as Timeline, // lesson 019 (Studio VID-011 + VID-012 Q&A, part 2)
};
