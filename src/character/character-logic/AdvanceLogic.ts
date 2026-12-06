import { getEdgeDetailByKey } from "../../static/edges/EdgeUtil";
import { getHindranceDetailByKey } from "../../static/hindrances/HindranceUtil";
import { getPowerDetailByKey } from "../../static/powers/PowerUtil";
import {
  hasEdgeRequirement,
  hasRankRequirement,
  hasSkillRequirement,
  hasStatRequirement,
} from "../../codex/edges/EdgeRequirementFilterUtil";
import {
  Attribute,
  DieType,
  Edge,
  Rank,
  Skill,
  SkillLinkedAttribute,
  dieStepIndex,
  dieTypeToLabel,
  getSkillName,
  rankToValue,
  stepUp,
} from "../../utils/enums";
import { Hindrance } from "../../utils/enums/Hindrance";
import {
  Advance,
  AdvanceChoice,
  AdvanceData,
  SkillRaise,
} from "../../utils/types/Advance";
import { Character } from "../../utils/types/Character";
import { getArcaneBackground } from "./ArcaneBackgroundLogic";

/* ------------------------------------------------------------------ */
/* Ranks                                                               */
/* ------------------------------------------------------------------ */

export const ADVANCES_PER_RANK = 4;
const RANKS: Rank[] = [
  Rank.Novice,
  Rank.Seasoned,
  Rank.Veteran,
  Rank.Heroic,
  Rank.Legendary,
];

/**
 * Rank of a character with `count` advances earned.
 * SWD p.47: every 20 XP (4 advances) is a new rank, Legendary from 80 XP (16 advances).
 */
export const rankFromAdvanceCount = (count: number): Rank =>
  RANKS[Math.min(Math.floor(count / ADVANCES_PER_RANK), RANKS.length - 1)];

/**
 * The rank a character has when taking advance number `advanceNumber` (1-based).
 * Reaching 20 XP grants both Seasoned and the 4th advance, so advance #4 is a Seasoned pick.
 */
export const rankAtAdvance = (advanceNumber: number): Rank =>
  rankFromAdvanceCount(advanceNumber);

export const getRankName = (rank: Rank): string =>
  rank.charAt(0) + rank.slice(1).toLowerCase();

/* ------------------------------------------------------------------ */
/* Advances list helpers                                               */
/* ------------------------------------------------------------------ */

export const getAdvances = (character: Character): Advance[] =>
  Object.entries(character.advances ?? {})
    .map(([id, data]) => ({ ...data, id }))
    .sort((a, b) => a.order - b.order);

export const getTakenAdvances = (character: Character): Advance[] =>
  getAdvances(character).filter((a) => a.status === "taken");

export const getPlannedAdvances = (character: Character): Advance[] =>
  getAdvances(character).filter((a) => a.status === "planned");

export const nextOrder = (character: Character): number =>
  Math.max(0, ...getAdvances(character).map((a) => a.order)) + 1;

/* ------------------------------------------------------------------ */
/* Describing a choice                                                 */
/* ------------------------------------------------------------------ */

const describeRaise = (name: string, from: DieType, to: DieType) =>
  `${name} ${dieTypeToLabel(from)} → ${dieTypeToLabel(to)}`;

export const describeChoice = (choice: AdvanceChoice): string => {
  switch (choice.kind) {
    case "edge": {
      const edgeName = getEdgeDetailByKey(choice.edge)?.name ?? choice.edge;
      if (choice.power) {
        const powerName =
          getPowerDetailByKey(choice.power)?.name ?? choice.power;
        return `New Edge: ${edgeName} (${powerName})`;
      }
      return `New Edge: ${edgeName}`;
    }
    case "attribute":
      return `Attribute: ${describeRaise(choice.attribute, choice.from, choice.to)}`;
    case "skill_one":
      return `Skill: ${describeRaise(getSkillName(choice.skill), choice.from, choice.to)}`;
    case "skill_two":
      return `Skills: ${choice.raises
        .map((r) => describeRaise(getSkillName(r.skill), r.from, r.to))
        .join(", ")}`;
    case "new_skill":
      return `New skill: ${getSkillName(choice.skill)} d4`;
    case "buy_off_hindrance": {
      const name =
        getHindranceDetailByKey(choice.hindrance)?.name ?? choice.hindrance;
      return `Bought off Hindrance: ${name}`;
    }
  }
};

/* ------------------------------------------------------------------ */
/* Applying / reverting choices to a character (pure)                  */
/* ------------------------------------------------------------------ */

const cloneSheet = (character: Character): Character => ({
  ...character,
  attributes: { ...character.attributes },
  skills: { ...(character.skills ?? {}) } as Record<Skill, DieType>,
  edges: { ...(character.edges ?? {}) } as Record<Edge, true>,
  hindrances: { ...(character.hindrances ?? {}) },
  powers: { ...(character.powers ?? {}) },
});

/** Returns a new character with the choice applied. */
export const applyChoice = (
  character: Character,
  choice: AdvanceChoice,
): Character => {
  const next = cloneSheet(character);
  switch (choice.kind) {
    case "edge":
      next.edges![choice.edge] = true;
      if (choice.power && !(choice.power in next.powers!)) {
        next.powers![choice.power] = 0;
      }
      break;
    case "attribute":
      next.attributes[choice.attribute] = choice.to;
      break;
    case "skill_one":
      next.skills![choice.skill] = choice.to;
      break;
    case "skill_two":
      choice.raises.forEach((r) => (next.skills![r.skill] = r.to));
      break;
    case "new_skill":
      next.skills![choice.skill] = DieType.D4;
      break;
    case "buy_off_hindrance":
      delete next.hindrances![choice.hindrance];
      break;
  }
  return next;
};

/**
 * Returns a new character with the choice undone.
 * `removeEdge` should be false when another advance also gave the same edge (e.g. New Power twice).
 */
export const revertChoice = (
  character: Character,
  choice: AdvanceChoice,
  removeEdge = true,
): Character => {
  const next = cloneSheet(character);
  switch (choice.kind) {
    case "edge":
      if (removeEdge) delete next.edges![choice.edge];
      if (choice.power) delete next.powers![choice.power];
      break;
    case "attribute":
      next.attributes[choice.attribute] = choice.from;
      break;
    case "skill_one":
      next.skills![choice.skill] = choice.from;
      break;
    case "skill_two":
      [...choice.raises]
        .reverse()
        .forEach((r) => (next.skills![r.skill] = r.from));
      break;
    case "new_skill":
      delete next.skills![choice.skill];
      break;
    case "buy_off_hindrance":
      next.hindrances![choice.hindrance] = true;
      break;
  }
  return next;
};

/**
 * Firebase paths (relative to the character) and values that make the sheet
 * change described by applying or reverting a choice.
 */
export const sheetUpdatesForChoice = (
  character: Character,
  choice: AdvanceChoice,
  direction: "apply" | "revert",
  removeEdge = true,
): Record<string, unknown> => {
  const apply = direction === "apply";
  switch (choice.kind) {
    case "edge": {
      const updates: Record<string, unknown> = {};
      if (apply || removeEdge) {
        updates[`edges/${choice.edge}`] = apply ? true : null;
      }
      if (choice.power) {
        const alreadyKnown = choice.power in (character.powers ?? {});
        if (!apply) updates[`powers/${choice.power}`] = null;
        else if (!alreadyKnown) updates[`powers/${choice.power}`] = 0;
      }
      return updates;
    }
    case "attribute":
      return {
        [`attributes/${choice.attribute}`]: apply ? choice.to : choice.from,
      };
    case "skill_one":
      return { [`skills/${choice.skill}`]: apply ? choice.to : choice.from };
    case "skill_two":
      return Object.fromEntries(
        choice.raises.map((r) => [`skills/${r.skill}`, apply ? r.to : r.from]),
      );
    case "new_skill":
      return { [`skills/${choice.skill}`]: apply ? DieType.D4 : null };
    case "buy_off_hindrance":
      return { [`hindrances/${choice.hindrance}`]: apply ? null : true };
  }
};

/**
 * Re-reads the "from" dice of a choice from the given character, so a planned
 * advance raises from whatever the trait is at the moment it is taken.
 */
export const refreshChoice = (
  character: Character,
  choice: AdvanceChoice,
): AdvanceChoice => {
  const raiseFrom = (current: DieType | undefined, fallback: DieType) => {
    const from = current ?? fallback;
    return { from, to: stepUp(from) ?? from };
  };
  switch (choice.kind) {
    case "attribute":
      return {
        ...choice,
        ...raiseFrom(character.attributes[choice.attribute], choice.from),
      };
    case "skill_one":
      return {
        ...choice,
        ...raiseFrom(character.skills?.[choice.skill], choice.from),
      };
    case "skill_two":
      return {
        ...choice,
        raises: choice.raises.map((r) => ({
          ...r,
          ...raiseFrom(character.skills?.[r.skill], r.from),
        })),
      };
    default:
      return choice;
  }
};

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

const MAX_ADVANCE_DIE = DieType.D12;
const POWER_POINT_EDGES = [
  Edge.PowerPoints_novice,
  Edge.PowerPoints_seasoned,
  Edge.PowerPoints_veteran,
  Edge.PowerPoints_heroic,
  Edge.PowerPoints_legendary,
];

export type ChoiceContext = {
  /** The rank the character has when taking this advance. */
  rank: Rank;
  /** Choices of earlier advances taken at the same rank. */
  earlierChoicesInRank: AdvanceChoice[];
  /** The choice of the advance immediately before this one, if any. */
  previousChoice?: AdvanceChoice;
};

const isAtOrAboveLinkedAttribute = (
  character: Character,
  skill: Skill,
  die: DieType,
) =>
  dieStepIndex(die) >=
  dieStepIndex(character.attributes[SkillLinkedAttribute[skill]]);

const checkRaise = (
  label: string,
  current: DieType | undefined,
  from: DieType,
  to: DieType,
): string[] => {
  const issues: string[] = [];
  if (current === undefined) {
    issues.push(`${label} isn't on the character at this point.`);
  } else if (current !== from) {
    issues.push(
      `${label} was ${dieTypeToLabel(current)} at this point, not ${dieTypeToLabel(from)}.`,
    );
  }
  if (dieStepIndex(to) !== dieStepIndex(from) + 1) {
    issues.push(`${label} should go up exactly one die type.`);
  }
  if (dieStepIndex(to) > dieStepIndex(MAX_ADVANCE_DIE)) {
    issues.push(`${label} can't be raised above d12 with an advance.`);
  }
  return issues;
};

const checkSkillRule = (
  character: Character,
  raise: SkillRaise,
  shouldBeAtOrAbove: boolean,
): string[] => {
  const atOrAbove = isAtOrAboveLinkedAttribute(
    character,
    raise.skill,
    raise.from,
  );
  if (atOrAbove === shouldBeAtOrAbove) return [];
  const linked = SkillLinkedAttribute[raise.skill];
  const name = getSkillName(raise.skill);
  return shouldBeAtOrAbove
    ? [
        `${name} is below ${linked}, so raising it alone wastes half the advance: you can raise two skills below their attribute instead.`,
      ]
    : [
        `${name} is at or above ${linked}, so it costs a whole advance on its own.`,
      ];
};

const checkEdge = (
  character: Character,
  choice: Extract<AdvanceChoice, { kind: "edge" }>,
  context: ChoiceContext,
): string[] => {
  const issues: string[] = [];
  const detail = getEdgeDetailByKey(choice.edge);
  if (!detail) return [`Unknown edge "${choice.edge}".`];

  const hasEdge = choice.edge in (character.edges ?? {});
  if (hasEdge && !detail.repeatable) {
    issues.push(`${detail.name} has already been taken.`);
  }
  if (
    detail.repeatable === "once_per_rank" &&
    context.earlierChoicesInRank.some(
      (c) => c.kind === "edge" && c.edge === choice.edge,
    )
  ) {
    issues.push(`${detail.name} can only be taken once per rank.`);
  }

  const withRank = { ...character, rank: context.rank };
  if (!hasRankRequirement(detail, withRank)) {
    issues.push(
      `${detail.name} needs ${getRankName(detail.rank_requirement)}, but the character was ${getRankName(context.rank)}.`,
    );
  }
  detail.stat_requirements
    .filter((req) => !hasStatRequirement(req, withRank))
    .forEach((req) =>
      issues.push(
        `${detail.name} needs ${req.stat} ${dieTypeToLabel(req.dieType)}+.`,
      ),
    );
  detail.skill_requirements
    .filter((req) => !hasSkillRequirement(req, withRank))
    .forEach((req) =>
      issues.push(
        `${detail.name} needs ${getSkillName(req.skill)} ${dieTypeToLabel(req.dieType)}+.`,
      ),
    );
  detail.edge_requirements
    .filter((req) => !hasEdgeRequirement(req, withRank))
    .forEach((req) =>
      issues.push(
        `${detail.name} needs the ${getEdgeDetailByKey(req)?.name ?? req} edge.`,
      ),
    );

  const isPowerEdge =
    choice.edge === Edge.NewPower || POWER_POINT_EDGES.includes(choice.edge);
  if (isPowerEdge) {
    const arcaneBackground = getArcaneBackground(character);
    if (!arcaneBackground) {
      issues.push(`${detail.name} needs an Arcane Background.`);
    } else if (arcaneBackground === Edge.ArcaneBackgroundMiracles) {
      issues.push(
        `The blessed have no Power Points or chosen powers, so ${detail.name} does nothing for them (DLR p.77).`,
      );
    }
  }
  if (choice.edge === Edge.NewPower) {
    if (!choice.power) {
      issues.push("Pick which power New Power gives.");
    } else if (choice.power in (character.powers ?? {})) {
      issues.push(
        `${getPowerDetailByKey(choice.power)?.name ?? choice.power} is already known.`,
      );
    }
  }
  return issues;
};

/** Checks one choice against the character as it was right before the advance. */
export const checkChoice = (
  character: Character,
  choice: AdvanceChoice,
  context: ChoiceContext,
): string[] => {
  switch (choice.kind) {
    case "edge":
      return checkEdge(character, choice, context);
    case "attribute": {
      const issues = checkRaise(
        choice.attribute,
        character.attributes[choice.attribute],
        choice.from,
        choice.to,
      );
      if (context.rank === Rank.Legendary) {
        if (context.previousChoice?.kind === "attribute") {
          issues.push(
            "Legendary characters can only raise an attribute every other advance.",
          );
        }
      } else if (
        context.earlierChoicesInRank.some((c) => c.kind === "attribute")
      ) {
        issues.push(
          `An attribute has already been raised at ${getRankName(context.rank)}; it's only allowed once per rank.`,
        );
      }
      return issues;
    }
    case "skill_one":
      return [
        ...checkRaise(
          getSkillName(choice.skill),
          character.skills?.[choice.skill],
          choice.from,
          choice.to,
        ),
        ...checkSkillRule(character, choice, true),
      ];
    case "skill_two": {
      const issues: string[] = [];
      if (choice.raises.length !== 2) {
        issues.push("Pick two skills.");
      } else if (choice.raises[0].skill === choice.raises[1].skill) {
        issues.push("The two skills must be different.");
      }
      choice.raises.forEach((raise) => {
        issues.push(
          ...checkRaise(
            getSkillName(raise.skill),
            character.skills?.[raise.skill],
            raise.from,
            raise.to,
          ),
          ...checkSkillRule(character, raise, false),
        );
      });
      return issues;
    }
    case "new_skill":
      return character.skills?.[choice.skill]
        ? [`${getSkillName(choice.skill)} is already known.`]
        : [];
    case "buy_off_hindrance": {
      const issues: string[] = [];
      if (!(choice.hindrance in (character.hindrances ?? {}))) {
        issues.push("The character doesn't have this hindrance at this point.");
      }
      if (choice.hindrance !== Hindrance.Tenderfoot) {
        issues.push(
          "Only Tenderfoot can be bought off with an advance in the rules (DLR p.29).",
        );
      } else if (rankToValue(context.rank) < rankToValue(Rank.Seasoned)) {
        issues.push(
          "Tenderfoot can only be bought off from Seasoned (DLR p.29).",
        );
      }
      return issues;
    }
  }
};

/** How many logged advances gave each edge (an edge like New Power can be taken more than once). */
const countEdges = (advances: AdvanceData[]): Map<Edge, number> => {
  const counts = new Map<Edge, number>();
  advances.forEach(({ choice }) => {
    if (choice.kind === "edge") {
      counts.set(choice.edge, (counts.get(choice.edge) ?? 0) + 1);
    }
  });
  return counts;
};

/** Whether undoing this advance should remove its edge from the sheet. */
export const shouldRemoveEdgeOnRevert = (
  character: Character,
  advance: Advance,
): boolean => {
  if (advance.choice.kind !== "edge") return true;
  const edge = advance.choice.edge;
  return !getTakenAdvances(character).some(
    (other) =>
      other.id !== advance.id &&
      other.choice.kind === "edge" &&
      other.choice.edge === edge,
  );
};

/**
 * The character as created: the current sheet with every taken advance reverted, newest first.
 * Historical entries are reverted too, since they are already part of the sheet.
 */
export const reconstructBaseline = (
  character: Character,
  taken: Advance[],
): Character => {
  const edgeCounts = countEdges(taken);
  return [...taken].reverse().reduce((sheet, advance) => {
    let removeEdge = true;
    if (advance.choice.kind === "edge") {
      const remaining = (edgeCounts.get(advance.choice.edge) ?? 1) - 1;
      edgeCounts.set(advance.choice.edge, remaining);
      removeEdge = remaining === 0;
    }
    return revertChoice(sheet, advance.choice, removeEdge);
  }, cloneSheet(character));
};

const CREATION_ATTRIBUTE_POINTS = 5;
const CREATION_SKILL_POINTS = 15;
const CREATION_FREE_EDGES = 1; // Humans get one free edge
const MAX_HINDRANCE_POINTS = 4; // One Major (2) + two Minor (1 each)
const EDGES_NOT_FROM_CREATION = [Edge.Harrowed];

/** Points the baseline (starting) character appears to have spent at creation (SWD p.15-16). */
export const creationCost = (baseline: Character) => {
  const d4 = dieStepIndex(DieType.D4);
  const attributePoints = Object.values(Attribute).reduce(
    (sum, attribute) =>
      sum + Math.max(0, dieStepIndex(baseline.attributes[attribute]) - d4),
    0,
  );
  const skillPoints = Object.entries(baseline.skills ?? {}).reduce(
    (sum, [skill, die]) => {
      const linked = dieStepIndex(
        baseline.attributes[SkillLinkedAttribute[skill as Skill]],
      );
      let cost = 0;
      for (let step = d4; step <= dieStepIndex(die); step++) {
        cost += step > linked ? 2 : 1;
      }
      return sum + cost;
    },
    0,
  );
  const edges = Object.keys(baseline.edges ?? {}).filter(
    (edge) => !EDGES_NOT_FROM_CREATION.includes(edge as Edge),
  ).length;
  const hindrancePointsNeeded =
    Math.max(0, attributePoints - CREATION_ATTRIBUTE_POINTS) * 2 +
    Math.max(0, skillPoints - CREATION_SKILL_POINTS) +
    Math.max(0, edges - CREATION_FREE_EDGES) * 2;
  return { attributePoints, skillPoints, edges, hindrancePointsNeeded };
};

export type AdvanceEntry = {
  advance: Advance;
  /** 1-based advance number; planned advances continue after the taken ones. */
  number: number;
  rank: Rank;
  issues: string[];
};

export type AdvanceValidation = {
  taken: AdvanceEntry[];
  planned: AdvanceEntry[];
  /** Problems with the history as a whole. */
  general: string[];
  baseline: Character;
  /** The character after the last planned advance. */
  plannedEndState: Character;
};

const replay = (
  start: Character,
  advances: Advance[],
  firstNumber: number,
  previous: AdvanceEntry[],
): { entries: AdvanceEntry[]; end: Character } => {
  const entries: AdvanceEntry[] = [];
  let sheet = start;
  advances.forEach((advance, i) => {
    const number = firstNumber + i;
    const rank = rankAtAdvance(number);
    const all = [...previous, ...entries];
    const context: ChoiceContext = {
      rank,
      earlierChoicesInRank: all
        .filter((e) => e.rank === rank)
        .map((e) => e.advance.choice),
      previousChoice: all[all.length - 1]?.advance.choice,
    };
    const issues = checkChoice(sheet, advance.choice, context);
    entries.push({ advance, number, rank, issues });
    sheet = applyChoice(sheet, advance.choice);
  });
  return { entries, end: sheet };
};

/** Lists the differences between the replayed history and the current sheet. */
const compareSheets = (expected: Character, actual: Character): string[] => {
  const issues: string[] = [];
  Object.values(Attribute).forEach((attribute) => {
    const a = expected.attributes[attribute];
    const b = actual.attributes[attribute];
    if (a !== b) {
      issues.push(
        `${attribute} is ${dieTypeToLabel(b)} on the sheet, but the history ends at ${dieTypeToLabel(a)}.`,
      );
    }
  });
  const skills = new Set([
    ...Object.keys(expected.skills ?? {}),
    ...Object.keys(actual.skills ?? {}),
  ]) as Set<Skill>;
  skills.forEach((skill) => {
    const a = expected.skills?.[skill];
    const b = actual.skills?.[skill];
    if (a !== b) {
      issues.push(
        `${getSkillName(skill)} is ${b ? dieTypeToLabel(b) : "missing"} on the sheet, but the history ends at ${a ? dieTypeToLabel(a) : "missing"}.`,
      );
    }
  });
  return issues;
};

/**
 * Replays the advances from the reconstructed starting character and lists anything that breaks the rules.
 * Everything is a warning; nothing is blocked, since the Marshal may allow exceptions.
 */
export const validateAdvances = (character: Character): AdvanceValidation => {
  const takenAdvances = getTakenAdvances(character);
  const plannedAdvances = getPlannedAdvances(character);
  const earned = character.advancesEarned ?? 0;
  const general: string[] = [];

  const baseline = reconstructBaseline(character, takenAdvances);
  const taken = replay(baseline, takenAdvances, 1, []);

  // The replayed end state should match the sheet (only differs if the sheet was edited by hand,
  // or a historical entry has the wrong dice).
  general.push(...compareSheets(taken.end, character));

  if (takenAdvances.length > earned) {
    general.push(
      `${takenAdvances.length} advances are recorded, but only ${earned} have been earned.`,
    );
  }

  if (takenAdvances.length > 0 && !character.isDM) {
    const cost = creationCost(baseline);
    if (cost.hindrancePointsNeeded > MAX_HINDRANCE_POINTS) {
      general.push(
        `Without the recorded advances, the starting character has ${cost.attributePoints} attribute points (5 normally), ` +
          `${cost.skillPoints} skill points (15 normally) and ${cost.edges} edges (1 free). That needs ` +
          `${cost.hindrancePointsNeeded} hindrance points, but the most you can get is ${MAX_HINDRANCE_POINTS}. ` +
          `Some advances are probably missing from the history.`,
      );
    }
  }

  // Planned advances build on the actual current sheet.
  const planned = replay(
    { ...character, rank: rankFromAdvanceCount(takenAdvances.length) },
    plannedAdvances,
    takenAdvances.length + 1,
    taken.entries,
  );

  return {
    taken: taken.entries,
    planned: planned.entries,
    general,
    baseline,
    plannedEndState: planned.end,
  };
};
