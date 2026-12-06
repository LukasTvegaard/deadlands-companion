import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const GiantWorm: AnimalFormDetailType = {
  key: AnimalForm.GiantWorm,
  name: "Giant Worm",
  description:
    "Massive worms tunneling beneath the earth to gobble up unsuspecting adventurers. The things sense vibrations through the earth, hearing a walking person at about 200 yards.",
  rank: Rank.Legendary,
  powerPointCost: 8,
  attributes: {
    [Attribute.Agility]: { die: DieType.D6 },
    [Attribute.Smarts]: { die: DieType.D6 },
    [Attribute.Spirit]: { die: DieType.D10 },
    [Attribute.Strength]: { die: DieType.D12, modifier: 10 },
    [Attribute.Vigor]: { die: DieType.D12 },
  },
  skills: {
    [Skill.Fighting]: { die: DieType.D6 },
    [Skill.Notice]: { die: DieType.D10 },
    [Skill.Stealth]: { die: DieType.D10 },
  },
  pace: 6,
  parry: 5,
  toughness: 22,
  armor: 4,
  specialAbilities: [
    {
      name: "Armor +4",
      description: "Scaly hide.",
    },
    {
      name: "Bite",
      description: "Str+d8.",
    },
    {
      name: "Burrow (20\")",
      description:
        "Giant worms can disappear and reappear on the following action anywhere within 20\".",
    },
    {
      name: "Gargantuan",
      description:
        "The worms are Huge and thus suffer +4 to attacks against them. Their attacks count as Heavy Weapons, and their Armor is Heavy Armor.",
    },
    {
      name: "Hardy",
      description:
        "The creature does not suffer a wound from being Shaken twice.",
    },
    {
      name: "Size +10",
      description:
        "Giant worms are usually well over 50' long and 10' or more in diameter.",
    },
    {
      name: "Slam",
      description:
        "Giant worms attempt to rise up and crush their prey beneath their massive bodies. This is an opposed roll of the creature's Fighting versus the target's Agility. If the worm wins, the victim suffers 4d6 damage.",
    },
  ],
};
