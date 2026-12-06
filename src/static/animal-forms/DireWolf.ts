import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const DireWolf: AnimalFormDetailType = {
  key: AnimalForm.DireWolf,
  name: "Dire Wolf",
  description:
    "Dire wolves are very large and feral wolves. They may be found roaming in packs in the deepest, darkest woods.",
  rank: Rank.Veteran,
  powerPointCost: 5,
  attributes: {
    [Attribute.Agility]: { die: DieType.D8 },
    [Attribute.Smarts]: { die: DieType.D4 },
    [Attribute.Spirit]: { die: DieType.D6 },
    [Attribute.Strength]: { die: DieType.D8 },
    [Attribute.Vigor]: { die: DieType.D8 },
  },
  skills: {
    [Skill.Fighting]: { die: DieType.D8 },
    [Skill.Intimidation]: { die: DieType.D8 },
    [Skill.Notice]: { die: DieType.D6 },
  },
  pace: 10,
  parry: 6,
  toughness: 6,
  armor: 0,
  specialAbilities: [
    {
      name: "Bite",
      description: "Str+d6.",
    },
    {
      name: "Go for the Throat",
      description:
        "Wolves instinctively go for an opponent's soft spots. With a raise on its attack roll, it hits the target's most weakly armored location.",
    },
    {
      name: "Fleet-Footed",
      description: "Dire wolves roll d10s instead of d6s when running.",
    },
  ],
};
