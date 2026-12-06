import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const SnakeVenomous: AnimalFormDetailType = {
  key: AnimalForm.SnakeVenomous,
  name: "Snake, Venomous",
  description:
    "Taipans, cobras, and similar medium-sized snakes with extremely deadly poison.",
  rank: Rank.Novice,
  powerPointCost: 3,
  attributes: {
    [Attribute.Agility]: { die: DieType.D8 },
    [Attribute.Smarts]: { die: DieType.D4 },
    [Attribute.Spirit]: { die: DieType.D6 },
    [Attribute.Strength]: { die: DieType.D4 },
    [Attribute.Vigor]: { die: DieType.D4 },
  },
  skills: {
    [Skill.Fighting]: { die: DieType.D8 },
    [Skill.Notice]: { die: DieType.D12 },
  },
  pace: 4,
  parry: 6,
  toughness: 2,
  armor: 0,
  specialAbilities: [
    {
      name: "Bite",
      description: "Str.",
    },
    {
      name: "Poison",
      description: "See the Poison rules (Savage Worlds p. 103).",
    },
    {
      name: "Quick",
      description:
        "Snakes may discard Action Cards of 5 or lower and draw another. They must keep the replacement card, however.",
    },
    {
      name: "Size -2",
      description:
        "Most venomous snakes are 4-6' in length, but only a few inches thick.",
    },
    {
      name: "Small",
      description:
        "Anyone attacking a snake must subtract 2 from his attack rolls.",
    },
  ],
};
