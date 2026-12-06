import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const SnakeConstrictor: AnimalFormDetailType = {
  key: AnimalForm.SnakeConstrictor,
  name: "Snake, Constrictor",
  description: "Pythons, boa constrictors, and other snakes over 15' long.",
  rank: Rank.Seasoned,
  powerPointCost: 4,
  attributes: {
    [Attribute.Agility]: { die: DieType.D4 },
    [Attribute.Smarts]: { die: DieType.D4 },
    [Attribute.Spirit]: { die: DieType.D8 },
    [Attribute.Strength]: { die: DieType.D6 },
    [Attribute.Vigor]: { die: DieType.D6 },
  },
  skills: {
    [Skill.Fighting]: { die: DieType.D6 },
    [Skill.Notice]: { die: DieType.D10 },
  },
  pace: 4,
  parry: 5,
  toughness: 5,
  armor: 0,
  specialAbilities: [
    {
      name: "Bite",
      description: "Str.",
    },
    {
      name: "Constrict",
      description:
        "These creatures bite when they succeed at a Fighting roll, and entangle when they succeed with a raise. The round they entangle and each round thereafter, they cause damage to their prey equal to Str+d6. The prey may attempt to escape on his action by getting a raise on an opposed Strength roll.",
    },
  ],
};
