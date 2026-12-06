import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const HorseRiding: AnimalFormDetailType = {
  key: AnimalForm.HorseRiding,
  name: "Horse, Riding",
  description:
    "Riding horses are medium-sized animals that manage a good compromise between speed and carrying capacity.",
  rank: Rank.Veteran,
  powerPointCost: 5,
  attributes: {
    [Attribute.Agility]: { die: DieType.D8 },
    [Attribute.Smarts]: { die: DieType.D4 },
    [Attribute.Spirit]: { die: DieType.D6 },
    [Attribute.Strength]: { die: DieType.D12 },
    [Attribute.Vigor]: { die: DieType.D8 },
  },
  skills: {
    [Skill.Fighting]: { die: DieType.D4 },
    [Skill.Notice]: { die: DieType.D6 },
  },
  pace: 10,
  parry: 4,
  toughness: 8,
  armor: 0,
  specialAbilities: [
    {
      name: "Fleet-Footed",
      description: "Horses roll a d8 when running instead of a d6.",
    },
    {
      name: "Kick",
      description: "Str.",
    },
    {
      name: "Size +2",
      description: "Riding horses weigh between 800 and 1000 pounds.",
    },
  ],
};
