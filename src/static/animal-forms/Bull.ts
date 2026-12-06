import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const Bull: AnimalFormDetailType = {
  key: AnimalForm.Bull,
  name: "Bull",
  description: "Bulls are usually only aggressive toward humans when enraged.",
  rank: Rank.Heroic,
  powerPointCost: 6,
  attributes: {
    [Attribute.Agility]: { die: DieType.D6 },
    [Attribute.Smarts]: { die: DieType.D4 },
    [Attribute.Spirit]: { die: DieType.D8 },
    [Attribute.Strength]: { die: DieType.D12, modifier: 2 },
    [Attribute.Vigor]: { die: DieType.D12 },
  },
  skills: {
    [Skill.Fighting]: { die: DieType.D4 },
    [Skill.Notice]: { die: DieType.D6 },
  },
  pace: 7,
  parry: 4,
  toughness: 10,
  armor: 0,
  specialAbilities: [
    {
      name: "Horns",
      description: "Str+d6.",
    },
    {
      name: "Gore",
      description:
        "Bulls charge maneuver to gore their opponents with their long horns. If they can move at least 6\" before attacking, they add +4 to their damage total.",
    },
    {
      name: "Size +2",
      description: "Bulls are large creatures.",
    },
  ],
};
