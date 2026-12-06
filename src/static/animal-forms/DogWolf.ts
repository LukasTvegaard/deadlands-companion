import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const DogWolf: AnimalFormDetailType = {
  key: AnimalForm.DogWolf,
  name: "Dog/Wolf",
  description:
    "Large attack dogs, such as Rottweilers and Doberman Pinschers, as well as wolves, hyenas, and the like.",
  rank: Rank.Seasoned,
  powerPointCost: 4,
  attributes: {
    [Attribute.Agility]: { die: DieType.D8 },
    [Attribute.Smarts]: { die: DieType.D6 },
    [Attribute.Spirit]: { die: DieType.D6 },
    [Attribute.Strength]: { die: DieType.D6 },
    [Attribute.Vigor]: { die: DieType.D6 },
  },
  skills: {
    [Skill.Fighting]: { die: DieType.D6 },
    [Skill.Notice]: { die: DieType.D10 },
  },
  pace: 8,
  parry: 5,
  toughness: 4,
  armor: 0,
  specialAbilities: [
    {
      name: "Bite",
      description: "Str+d4.",
    },
    {
      name: "Fleet-Footed",
      description: "Roll a d10 when running instead of a d6.",
    },
    {
      name: "Go for the Throat",
      description:
        "Dogs instinctively go for an opponent's soft spots. With a raise on its attack roll, it hits the target's most weakly armored location.",
    },
    {
      name: "Size -1",
      description: "Dogs are relatively small.",
    },
  ],
};
