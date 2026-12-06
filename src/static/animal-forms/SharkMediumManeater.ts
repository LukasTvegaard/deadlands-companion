import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const SharkMediumManeater: AnimalFormDetailType = {
  key: AnimalForm.SharkMediumManeater,
  name: "Shark, Medium Maneater",
  description: "Most medium-sized mankillers, such as tiger sharks and bulls.",
  rank: Rank.Heroic,
  powerPointCost: 6,
  attributes: {
    [Attribute.Agility]: { die: DieType.D8 },
    [Attribute.Smarts]: { die: DieType.D4 },
    [Attribute.Spirit]: { die: DieType.D6 },
    [Attribute.Strength]: { die: DieType.D8 },
    [Attribute.Vigor]: { die: DieType.D6 },
  },
  skills: {
    [Skill.Fighting]: { die: DieType.D8 },
    [Skill.Notice]: { die: DieType.D12 },
    [Skill.Swimming]: { die: DieType.D10 },
  },
  pace: null,
  parry: 6,
  toughness: 5,
  armor: 0,
  specialAbilities: [
    {
      name: "Aquatic",
      description: "Pace 10.",
    },
    {
      name: "Bite",
      description: "Str+d6.",
    },
  ],
};
