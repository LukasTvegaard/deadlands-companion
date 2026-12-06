import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const Lion: AnimalFormDetailType = {
  key: AnimalForm.Lion,
  name: "Lion",
  description:
    "The kings of the jungle are fierce predators, particularly in open grassland where their prey cannot seek refuge.",
  rank: Rank.Veteran,
  powerPointCost: 5,
  attributes: {
    [Attribute.Agility]: { die: DieType.D8 },
    [Attribute.Smarts]: { die: DieType.D6 },
    [Attribute.Spirit]: { die: DieType.D10 },
    [Attribute.Strength]: { die: DieType.D12 },
    [Attribute.Vigor]: { die: DieType.D8 },
  },
  skills: {
    [Skill.Fighting]: { die: DieType.D8 },
    [Skill.Notice]: { die: DieType.D8 },
  },
  pace: 8,
  parry: 6,
  toughness: 8,
  armor: 0,
  specialAbilities: [
    {
      name: "Bite or Claw",
      description: "Str+d6.",
    },
    {
      name: "Improved Frenzy",
      description:
        "Lions may make two Fighting attacks each action at no penalty.",
    },
    {
      name: "Low Light Vision",
      description: "Lions ignore penalties for Dim and Dark lighting.",
    },
    {
      name: "Pounce",
      description:
        "Lions often pounce on their prey to best bring their mass and claws to bear. It can leap 1d6\" to gain +4 to its attack and damage. Its Parry is reduced by -2 until its next action when performing the maneuver however.",
    },
    {
      name: "Size +2",
      description: "Male lions can weigh over 500 pounds.",
    },
  ],
};
