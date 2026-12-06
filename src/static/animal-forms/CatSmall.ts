import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const CatSmall: AnimalFormDetailType = {
  key: AnimalForm.CatSmall,
  name: "Cat, Small",
  description:
    "An ordinary house cat, the sort that might be a familiar for a spellcaster or an alternate form for the shape change power.",
  rank: Rank.Novice,
  powerPointCost: 3,
  attributes: {
    [Attribute.Agility]: { die: DieType.D8 },
    [Attribute.Smarts]: { die: DieType.D6 },
    [Attribute.Spirit]: { die: DieType.D10 },
    [Attribute.Strength]: { die: DieType.D4 },
    [Attribute.Vigor]: { die: DieType.D6 },
  },
  skills: {
    [Skill.Climbing]: { die: DieType.D6 },
    [Skill.Notice]: { die: DieType.D6 },
    [Skill.Stealth]: { die: DieType.D8 },
  },
  pace: 6,
  parry: 3,
  toughness: 3,
  armor: 0,
  specialAbilities: [
    {
      name: "Acrobat",
      description:
        "+2 to Agility rolls to perform acrobatic maneuvers; +1 to Parry if unencumbered.",
    },
    {
      name: "Bite/Claw",
      description: "Str.",
    },
    {
      name: "Low Light Vision",
      description: "Cats ignore penalties for Dim and Dark lighting.",
    },
    {
      name: "Size -2",
      description: "Cats are typically less than a foot high.",
    },
    {
      name: "Small",
      description: "Attackers subtract 2 from their attacks to hit.",
    },
  ],
};
