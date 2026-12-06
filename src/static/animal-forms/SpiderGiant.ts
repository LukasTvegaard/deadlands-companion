import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const SpiderGiant: AnimalFormDetailType = {
  key: AnimalForm.SpiderGiant,
  name: "Spider, Giant",
  description:
    "Giant spiders are about the size of large dogs and live in nests of 1d6+2 arachnids.",
  rank: Rank.Seasoned,
  powerPointCost: 4,
  attributes: {
    [Attribute.Agility]: { die: DieType.D10 },
    [Attribute.Smarts]: { die: DieType.D4 },
    [Attribute.Spirit]: { die: DieType.D6 },
    [Attribute.Strength]: { die: DieType.D10 },
    [Attribute.Vigor]: { die: DieType.D6 },
  },
  skills: {
    [Skill.Climbing]: { die: DieType.D12, modifier: 2 },
    [Skill.Fighting]: { die: DieType.D8 },
    [Skill.Intimidation]: { die: DieType.D10 },
    [Skill.Notice]: { die: DieType.D8 },
    [Skill.Shooting]: { die: DieType.D10 },
    [Skill.Stealth]: { die: DieType.D10 },
  },
  pace: 8,
  parry: 6,
  toughness: 5,
  armor: 0,
  specialAbilities: [
    {
      name: "Bite",
      description: "Str+d4.",
    },
    {
      name: "Poison (-4)",
      description: "See the Poison rules (Savage Worlds p. 103).",
    },
    {
      name: "Wall Walker",
      description: "Can walk on vertical surfaces at Pace 8.",
    },
    {
      name: "Webbing",
      description:
        "The spiders can cast webs from their thorax that are the size of Small Burst Templates. This is a Shooting roll with a range of 3/6/12. Anything in the web must cut or break their way free (Toughness 7). Webbed characters can still fight, but all physical actions are at -4.",
    },
  ],
};
