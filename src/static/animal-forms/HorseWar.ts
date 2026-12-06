import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const HorseWar: AnimalFormDetailType = {
  key: AnimalForm.HorseWar,
  name: "Horse, War",
  description:
    "War horses are large beasts trained for aggression. They are trained to fight with both hooves, either to their front or their rear.",
  rank: Rank.Heroic,
  powerPointCost: 6,
  attributes: {
    [Attribute.Agility]: { die: DieType.D6 },
    [Attribute.Smarts]: { die: DieType.D4 },
    [Attribute.Spirit]: { die: DieType.D6 },
    [Attribute.Strength]: { die: DieType.D12, modifier: 2 },
    [Attribute.Vigor]: { die: DieType.D10 },
  },
  skills: {
    [Skill.Fighting]: { die: DieType.D8 },
    [Skill.Notice]: { die: DieType.D6 },
  },
  pace: 8,
  parry: 6,
  toughness: 10,
  armor: 0,
  specialAbilities: [
    {
      name: "Fleet-Footed",
      description: "War horses roll a d8 when running instead of a d6.",
    },
    {
      name: "Kick",
      description: "Str+d4.",
    },
    {
      name: "Size +3",
      description:
        "Warhorses are large creatures bred for their power and stature.",
    },
  ],
};
