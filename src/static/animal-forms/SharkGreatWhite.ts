import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const SharkGreatWhite: AnimalFormDetailType = {
  key: AnimalForm.SharkGreatWhite,
  name: "Shark, Great White",
  description:
    "Great whites, 18 to 25 feet long. Larger specimens surely exist.",
  rank: Rank.Legendary,
  powerPointCost: 7,
  attributes: {
    [Attribute.Agility]: { die: DieType.D8 },
    [Attribute.Smarts]: { die: DieType.D4 },
    [Attribute.Spirit]: { die: DieType.D8 },
    [Attribute.Strength]: { die: DieType.D12, modifier: 4 },
    [Attribute.Vigor]: { die: DieType.D12 },
  },
  skills: {
    [Skill.Fighting]: { die: DieType.D10 },
    [Skill.Notice]: { die: DieType.D12 },
    [Skill.Swimming]: { die: DieType.D10 },
  },
  pace: null,
  parry: 7,
  toughness: 12,
  armor: 0,
  specialAbilities: [
    {
      name: "Aquatic",
      description: "Pace 10.",
    },
    {
      name: "Bite",
      description: "Str+d8.",
    },
    {
      name: "Hardy",
      description:
        "The creature does not suffer a wound from being Shaken twice.",
    },
    {
      name: "Large",
      description:
        "Attackers add +2 to their attack rolls when attacking a great white due to its large size.",
    },
    {
      name: "Size +4",
      description: "Great whites can grow up to 25' in length.",
    },
  ],
};
