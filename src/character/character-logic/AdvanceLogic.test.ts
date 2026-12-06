import { describe, expect, it } from "vitest";
import { Attribute, DieType, Edge, Rank, Skill } from "../../utils/enums";
import { Hindrance } from "../../utils/enums/Hindrance";
import { Power } from "../../utils/enums/Power";
import { AdvanceChoice, AdvanceData } from "../../utils/types/Advance";
import { Character } from "../../utils/types/Character";
import {
  applyChoice,
  creationCost,
  rankAtAdvance,
  rankFromAdvanceCount,
  reconstructBaseline,
  getTakenAdvances,
  validateAdvances,
} from "./AdvanceLogic";

const makeCharacter = (overrides: Partial<Character> = {}): Character => ({
  id: "test",
  ownerId: "owner",
  isDM: false,
  firstName: "Test",
  lastName: "Cowpoke",
  rank: Rank.Novice,
  currentPowerPoints: 0,
  wounds: 0,
  fatigue: 0,
  shaken: false,
  currency: 0,
  attributes: {
    [Attribute.Strength]: DieType.D6,
    [Attribute.Agility]: DieType.D8,
    [Attribute.Vigor]: DieType.D6,
    [Attribute.Smarts]: DieType.D6,
    [Attribute.Spirit]: DieType.D6,
  },
  skills: {
    [Skill.Shooting]: DieType.D8,
    [Skill.Fighting]: DieType.D6,
    [Skill.Notice]: DieType.D4,
    [Skill.Guts]: DieType.D4,
  } as Record<Skill, DieType>,
  edges: {} as Record<Edge, true>,
  hindrances: {},
  powers: {},
  ...overrides,
});

/** Builds a character whose sheet already includes the given taken advances. */
const withTaken = (
  start: Character,
  choices: AdvanceChoice[],
  origin: "applied" | "historical" = "historical",
): Character => {
  let sheet = start;
  const advances: Record<string, AdvanceData> = {};
  choices.forEach((choice, i) => {
    sheet = applyChoice(sheet, choice);
    advances[`a${i}`] = { order: i + 1, status: "taken", origin, choice };
  });
  return { ...sheet, advances, advancesEarned: choices.length };
};

const raiseAttribute = (
  attribute: Attribute,
  from: DieType,
  to: DieType,
): AdvanceChoice => ({ kind: "attribute", attribute, from, to });

describe("ranks", () => {
  it("derives rank from advances earned (4 per rank, Legendary from 16)", () => {
    expect(rankFromAdvanceCount(0)).toBe(Rank.Novice);
    expect(rankFromAdvanceCount(3)).toBe(Rank.Novice);
    expect(rankFromAdvanceCount(4)).toBe(Rank.Seasoned);
    expect(rankFromAdvanceCount(8)).toBe(Rank.Veteran);
    expect(rankFromAdvanceCount(12)).toBe(Rank.Heroic);
    expect(rankFromAdvanceCount(16)).toBe(Rank.Legendary);
    expect(rankFromAdvanceCount(40)).toBe(Rank.Legendary);
  });

  it("takes the 4th advance at Seasoned", () => {
    expect(rankAtAdvance(3)).toBe(Rank.Novice);
    expect(rankAtAdvance(4)).toBe(Rank.Seasoned);
  });
});

describe("baseline reconstruction", () => {
  it("reverts the history to reproduce the starting character", () => {
    const start = makeCharacter();
    const character = withTaken(start, [
      {
        kind: "skill_one",
        skill: Skill.Shooting,
        from: DieType.D8,
        to: DieType.D10,
      },
      { kind: "new_skill", skill: Skill.Riding },
      { kind: "edge", edge: Edge.QuickDraw },
    ]);
    const baseline = reconstructBaseline(
      character,
      getTakenAdvances(character),
    );
    expect(baseline.skills).toEqual(start.skills);
    expect(baseline.edges).toEqual(start.edges);
  });

  it("keeps a repeated edge until its last advance is reverted", () => {
    const start = makeCharacter({
      edges: { [Edge.ArcaneBackgroundMagic]: true } as Record<Edge, true>,
    });
    const character = withTaken(start, [
      { kind: "edge", edge: Edge.NewPower, power: Power.Bolt },
      { kind: "edge", edge: Edge.NewPower, power: Power.Armor },
    ]);
    const baseline = reconstructBaseline(
      character,
      getTakenAdvances(character),
    );
    expect(Edge.NewPower in baseline.edges!).toBe(false);
    expect(baseline.powers).toEqual({});
  });

  it("reports no issues for a valid history", () => {
    const character = withTaken(makeCharacter(), [
      {
        kind: "skill_one",
        skill: Skill.Shooting,
        from: DieType.D8,
        to: DieType.D10,
      },
      raiseAttribute(Attribute.Smarts, DieType.D6, DieType.D8),
      {
        kind: "skill_two",
        raises: [
          { skill: Skill.Notice, from: DieType.D4, to: DieType.D6 },
          { skill: Skill.Guts, from: DieType.D4, to: DieType.D6 },
        ],
      },
    ]);
    const result = validateAdvances(character);
    expect(result.general).toEqual([]);
    result.taken.forEach((entry) => expect(entry.issues).toEqual([]));
  });
});

describe("rules", () => {
  it("allows only one attribute raise per rank", () => {
    const character = withTaken(makeCharacter(), [
      raiseAttribute(Attribute.Smarts, DieType.D6, DieType.D8),
      raiseAttribute(Attribute.Spirit, DieType.D6, DieType.D8),
    ]);
    const { taken } = validateAdvances(character);
    expect(taken[0].issues).toEqual([]);
    expect(taken[1].issues.join()).toMatch(/once per rank/);
  });

  it("allows an attribute raise again at the next rank", () => {
    const character = withTaken(makeCharacter(), [
      raiseAttribute(Attribute.Smarts, DieType.D6, DieType.D8),
      { kind: "new_skill", skill: Skill.Riding },
      { kind: "new_skill", skill: Skill.Swimming },
      raiseAttribute(Attribute.Spirit, DieType.D6, DieType.D8), // #4, Seasoned
    ]);
    const { taken } = validateAdvances(character);
    expect(taken[3].rank).toBe(Rank.Seasoned);
    expect(taken[3].issues).toEqual([]);
  });

  it("flags single raises of low skills and double raises of high skills", () => {
    const character = withTaken(makeCharacter(), [
      {
        kind: "skill_one",
        skill: Skill.Notice,
        from: DieType.D4,
        to: DieType.D6,
      },
      {
        kind: "skill_two",
        raises: [
          { skill: Skill.Shooting, from: DieType.D8, to: DieType.D10 },
          { skill: Skill.Guts, from: DieType.D4, to: DieType.D6 },
        ],
      },
    ]);
    const { taken } = validateAdvances(character);
    expect(taken[0].issues.join()).toMatch(/below Smarts/);
    expect(taken[1].issues.join()).toMatch(/Shooting is at or above Agility/);
  });

  it("checks an edge's rank requirement at the time it was taken", () => {
    // Block needs Seasoned and Fighting d8.
    const start = makeCharacter({
      skills: { [Skill.Fighting]: DieType.D8 } as Record<Skill, DieType>,
    });
    const early = withTaken(start, [{ kind: "edge", edge: Edge.Block }]);
    expect(validateAdvances(early).taken[0].issues.join()).toMatch(
      /needs Seasoned/,
    );

    const onTime = withTaken(start, [
      { kind: "new_skill", skill: Skill.Riding },
      { kind: "new_skill", skill: Skill.Swimming },
      { kind: "new_skill", skill: Skill.Climbing },
      { kind: "edge", edge: Edge.Block },
    ]);
    expect(validateAdvances(onTime).taken[3].issues).toEqual([]);
  });

  it("allows New Power more than once but not other edges", () => {
    const start = makeCharacter({
      edges: { [Edge.ArcaneBackgroundMagic]: true } as Record<Edge, true>,
    });
    const character = withTaken(start, [
      { kind: "edge", edge: Edge.NewPower, power: Power.Bolt },
      { kind: "edge", edge: Edge.NewPower, power: Power.Armor },
      { kind: "edge", edge: Edge.QuickDraw },
    ]);
    const { taken } = validateAdvances(character);
    taken.forEach((entry) => expect(entry.issues).toEqual([]));

    const duplicate = withTaken(makeCharacter(), [
      { kind: "edge", edge: Edge.QuickDraw },
      { kind: "edge", edge: Edge.QuickDraw },
    ]);
    expect(validateAdvances(duplicate).taken[1].issues.join()).toMatch(
      /already been taken/,
    );
  });

  it("only lets Tenderfoot be bought off from Seasoned", () => {
    const start = makeCharacter({
      hindrances: { [Hindrance.Tenderfoot]: true },
    });
    const character = withTaken(start, [
      { kind: "buy_off_hindrance", hindrance: Hindrance.Tenderfoot },
    ]);
    expect(validateAdvances(character).taken[0].issues.join()).toMatch(
      /from Seasoned/,
    );
  });

  it("flags more advances than earned", () => {
    const character = {
      ...withTaken(makeCharacter(), [
        { kind: "new_skill", skill: Skill.Riding },
      ]),
      advancesEarned: 0,
    };
    expect(validateAdvances(character).general.join()).toMatch(
      /only 0 have been earned/,
    );
  });

  it("flags when the sheet doesn't match the history", () => {
    const character = withTaken(makeCharacter(), [
      {
        kind: "skill_one",
        skill: Skill.Shooting,
        from: DieType.D8,
        to: DieType.D10,
      },
    ]);
    character.skills![Skill.Shooting] = DieType.D12; // edited by hand afterwards
    // Reverting gives d8 again, so the replay ends at d10 while the sheet says d12.
    expect(validateAdvances(character).general.join()).toMatch(
      /Shooting is d12 on the sheet, but the history ends at d10/,
    );
  });

  it("validates planned advances against future ranks", () => {
    const character: Character = {
      ...makeCharacter({
        skills: { [Skill.Fighting]: DieType.D8 } as Record<Skill, DieType>,
      }),
      advancesEarned: 0,
      advances: {
        p1: {
          order: 1,
          status: "planned",
          origin: "applied",
          choice: { kind: "edge", edge: Edge.Block },
        },
      },
    };
    const { planned } = validateAdvances(character);
    expect(planned[0].number).toBe(1);
    expect(planned[0].issues.join()).toMatch(/needs Seasoned/);
  });
});

describe("creation cost", () => {
  it("counts attribute and skill points, with skills above their attribute costing double", () => {
    const cost = creationCost(
      makeCharacter({
        skills: {
          [Skill.Shooting]: DieType.D8, // Agility d8: 3 points
          [Skill.Fighting]: DieType.D8, // Agility d8: 3 points
          [Skill.Notice]: DieType.D8, // Smarts d6: 1 + 1 + 2 = 4 points
        } as Record<Skill, DieType>,
      }),
    );
    // d6, d8, d6, d6, d6: one point over the standard 5, which costs 2 hindrance points.
    expect(cost.attributePoints).toBe(6);
    expect(cost.skillPoints).toBe(10);
    expect(cost.hindrancePointsNeeded).toBe(2);
  });
});
