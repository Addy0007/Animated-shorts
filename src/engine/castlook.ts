// Switches how people are drawn (SceneDef.cast). The rich painter is a private file that is not in git, so it is looked up at build
// time instead of imported: a checkout without it still builds and draws the classic look.
import { getInputProps } from "remotion";
import { setActing } from "./perform";
import { setPainter, type RichPainter } from "../library/characters/people";
export type CastLook = "classic" | "rich";
type Ctx = { keys: () => string[]; (id: string): { painter: RichPainter } };
const found = (import.meta as unknown as { webpackContext: (dir: string, o: object) => Ctx }).webpackContext("../library/characters", { recursive: false, regExp: /rich\.local\.ts$/ });
const rich = found.keys().map((k) => found(k).painter)[0] ?? null;
export const setCastLook = (look: CastLook = "classic") => {
  look = (getInputProps() as { cast?: CastLook }).cast ?? look; // A/B switch for test stills only
  if (look === "rich" && !rich) console.warn("cast look 'rich': src/library/characters/rich.local.ts is missing, drawing the classic look");
  setActing(look === "rich" ? "calm" : "classic"); // new videos hold still, older ones keep their motion
  setPainter(look === "rich" ? rich : null);
};
