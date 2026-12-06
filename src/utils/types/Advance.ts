import { Attribute, DieType, Edge, Skill } from "../enums";
import { Hindrance } from "../enums/Hindrance";
import { Power } from "../enums/Power";

export type SkillRaise = { skill: Skill; from: DieType; to: DieType };

/** One of the choices an advance allows (Savage Worlds Deluxe p.47, plus DLR hindrance buy-off). */
export type AdvanceChoice =
  | { kind: "edge"; edge: Edge; power?: Power } // power is set when edge is New Power
  | { kind: "attribute"; attribute: Attribute; from: DieType; to: DieType }
  | ({ kind: "skill_one" } & SkillRaise)
  | { kind: "skill_two"; raises: SkillRaise[] }
  | { kind: "new_skill"; skill: Skill }
  | { kind: "buy_off_hindrance"; hindrance: Hindrance };

export type AdvanceChoiceKind = AdvanceChoice["kind"];

export type AdvanceStatus = "taken" | "planned";

/**
 * "applied": recording the advance changed the character sheet.
 * "historical": entered after the fact; the sheet already contained it.
 */
export type AdvanceOrigin = "applied" | "historical";

export type AdvanceData = {
  order: number;
  status: AdvanceStatus;
  origin: AdvanceOrigin;
  choice: AdvanceChoice;
  note?: string;
};

export type Advance = AdvanceData & { id: string };
