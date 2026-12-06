import { push, ref, update } from "firebase/database";
import { database } from "../../utils/firebase/Firebase";
import {
  Advance,
  AdvanceChoice,
  AdvanceData,
  AdvanceOrigin,
  AdvanceStatus,
} from "../../utils/types/Advance";
import { Character } from "../../utils/types/Character";
import {
  getTakenAdvances,
  nextOrder,
  rankFromAdvanceCount,
  refreshChoice,
  sheetUpdatesForChoice,
  shouldRemoveEdgeOnRevert,
} from "../character-logic/AdvanceLogic";

const characterRef = (character: Character) =>
  ref(database(), `characters/${character.id}`);

/** Firebase refuses `undefined` values, so drop them (e.g. an edge choice without a power). */
const withoutUndefined = <T>(value: T): T =>
  JSON.parse(JSON.stringify(value)) as T;

const newAdvanceKey = (character: Character) =>
  push(ref(database(), `characters/${character.id}/advances`)).key!;

const advanceData = (
  order: number,
  status: AdvanceStatus,
  origin: AdvanceOrigin,
  choice: AdvanceChoice,
  note?: string,
): AdvanceData =>
  withoutUndefined({ order, status, origin, choice, note: note || undefined });

/** Records a new advance and applies it to the sheet in one write. */
export const takeAdvance = (
  character: Character,
  choice: AdvanceChoice,
  note?: string,
) =>
  update(characterRef(character), {
    ...sheetUpdatesForChoice(character, choice, "apply"),
    [`advances/${newAdvanceKey(character)}`]: advanceData(
      nextOrder(character),
      "taken",
      "applied",
      choice,
      note,
    ),
  });

/** Records an advance taken in the past. The sheet already contains it, so it is left alone. */
export const addHistoricalAdvance = (
  character: Character,
  choice: AdvanceChoice,
  note?: string,
) =>
  update(characterRef(character), {
    [`advances/${newAdvanceKey(character)}`]: advanceData(
      nextOrder(character),
      "taken",
      "historical",
      choice,
      note,
    ),
  });

export const planAdvance = (
  character: Character,
  choice: AdvanceChoice,
  note?: string,
) =>
  update(characterRef(character), {
    [`advances/${newAdvanceKey(character)}`]: advanceData(
      nextOrder(character),
      "planned",
      "applied",
      choice,
      note,
    ),
  });

/** Turns a planned advance into a taken one and applies it to the sheet. */
export const takePlannedAdvance = (character: Character, advance: Advance) => {
  const choice = refreshChoice(character, advance.choice);
  return update(characterRef(character), {
    ...sheetUpdatesForChoice(character, choice, "apply"),
    [`advances/${advance.id}`]: advanceData(
      nextOrder(character),
      "taken",
      "applied",
      choice,
      advance.note,
    ),
  });
};

/** Undoes the most recent advance: reverts the sheet change and removes it from the history. */
export const undoAdvance = (character: Character, advance: Advance) => {
  const sheetUpdates =
    advance.origin === "applied"
      ? sheetUpdatesForChoice(
          character,
          advance.choice,
          "revert",
          shouldRemoveEdgeOnRevert(character, advance),
        )
      : {};
  return update(characterRef(character), {
    ...sheetUpdates,
    [`advances/${advance.id}`]: null,
  });
};

/** Removes an advance from the history without touching the sheet. */
export const removeAdvance = (character: Character, advance: Advance) =>
  update(characterRef(character), { [`advances/${advance.id}`]: null });

/** Swaps the order of two advances, to fix the order of entered history or plans. */
export const swapAdvances = (character: Character, a: Advance, b: Advance) =>
  update(characterRef(character), {
    [`advances/${a.id}/order`]: b.order,
    [`advances/${b.id}/order`]: a.order,
  });

/** Sets how many advances the character has earned; rank follows from it. */
export const setAdvancesEarned = (character: Character, earned: number) => {
  const count = Math.max(0, earned);
  return update(characterRef(character), {
    advancesEarned: count,
    rank: rankFromAdvanceCount(count),
  });
};

/** Whether `advance` is the most recently taken advance (the only one that can be undone). */
export const isLatestTaken = (character: Character, advance: Advance) => {
  const taken = getTakenAdvances(character);
  return taken[taken.length - 1]?.id === advance.id;
};
