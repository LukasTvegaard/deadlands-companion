import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const BearLarge: AnimalFormDetailType = {
  key: AnimalForm.BearLarge,
  name: "Bear, Large",
  description:
    "Large bears covers grizzlies, kodiaks, and massive polar bears.",
  rank: Rank.Heroic,
  powerPointCost: 6,
  attributes: {
    [Attribute.Agility]: { die: DieType.D6 },
    [Attribute.Smarts]: { die: DieType.D6 },
    [Attribute.Spirit]: { die: DieType.D8 },
    [Attribute.Strength]: { die: DieType.D12, modifier: 4 },
    [Attribute.Vigor]: { die: DieType.D12 },
  },
  skills: {
    [Skill.Fighting]: { die: DieType.D8 },
    [Skill.Notice]: { die: DieType.D8 },
    [Skill.Swimming]: { die: DieType.D6 },
  },
  pace: 8,
  parry: 6,
  toughness: 10,
  armor: 0,
  specialAbilities: [
    {
      name: "Bear Hug",
      description:
        "Bears don't actually \"hug\" their victims, but they do attempt to use their weight to pin their prey and rend it with their claws and teeth. A bear that hits with a raise has pinned his foe. The opponent may only attempt to escape the \"hug\" on his action, which requires a raise on an opposed Strength roll.",
    },
    {
      name: "Claws",
      description: "Str+d6.",
    },
    {
      name: "Size +2",
      description:
        "These creatures can stand up to 8' tall and weigh over 1000 pounds.",
    },
  ],
};
