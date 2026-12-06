import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const Mule: AnimalFormDetailType = {
  key: AnimalForm.Mule,
  name: "Mule",
  description:
    "Mules are a cross between a donkey and a horse, and are usually used to haul heavy goods or pull wagons.",
  rank: Rank.Veteran,
  powerPointCost: 5,
  attributes: {
    [Attribute.Agility]: { die: DieType.D4 },
    [Attribute.Smarts]: { die: DieType.D4 },
    [Attribute.Spirit]: { die: DieType.D6 },
    [Attribute.Strength]: { die: DieType.D8 },
    [Attribute.Vigor]: { die: DieType.D8 },
  },
  skills: {
    [Skill.Notice]: { die: DieType.D4 },
  },
  pace: 6,
  parry: 2,
  toughness: 8,
  armor: 0,
  specialAbilities: [
    {
      name: "Fleet-Footed",
      description: "Mules roll d8 instead of d6 when running.",
    },
    {
      name: "Kick",
      description: "Str.",
    },
    {
      name: "Ornery",
      description:
        "Mules are contrary creatures. Characters must subtract 1 from their Riding rolls when riding them.",
    },
    {
      name: "Size +2",
      description: "Mules are stocky creatures weighing up to 1000 pounds.",
    },
  ],
};
