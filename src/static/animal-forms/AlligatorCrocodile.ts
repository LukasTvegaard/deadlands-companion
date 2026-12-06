import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const AlligatorCrocodile: AnimalFormDetailType = {
  key: AnimalForm.AlligatorCrocodile,
  name: "Alligator/Crocodile",
  description:
    "Alligators and crocs are staples of most pulp-genre adventure games. These statistics represent an average specimen of either species.",
  rank: Rank.Veteran,
  powerPointCost: 5,
  attributes: {
    [Attribute.Agility]: { die: DieType.D4 },
    [Attribute.Smarts]: { die: DieType.D4 },
    [Attribute.Spirit]: { die: DieType.D6 },
    [Attribute.Strength]: { die: DieType.D10 },
    [Attribute.Vigor]: { die: DieType.D10 },
  },
  skills: {
    [Skill.Fighting]: { die: DieType.D8 },
    [Skill.Notice]: { die: DieType.D6 },
    [Skill.Swimming]: { die: DieType.D8 },
  },
  pace: 3,
  parry: 6,
  toughness: 9,
  armor: 2,
  specialAbilities: [
    {
      name: "Armor +2",
      description: "Thick skin.",
    },
    {
      name: "Aquatic",
      description: "Pace 5.",
    },
    {
      name: "Bite",
      description: "Str+d6.",
    },
    {
      name: "Rollover",
      description:
        "Both gators and crocs are notorious for grasping their prey in their vice-like jaws and rolling over and over with their flailing victims in their mouth. If one of these large amphibians hits with a raise, it causes an extra 2d4 rollover damage to its prey in addition to its regular Strength damage.",
    },
  ],
};
