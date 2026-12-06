import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const Drake: AnimalFormDetailType = {
  key: AnimalForm.Drake,
  name: "Drake",
  description:
    "Drakes are non-flying dragons with animal intelligence. They are much more aggressive in direct combat than their distant cousins.",
  rank: Rank.Legendary,
  powerPointCost: 8,
  attributes: {
    [Attribute.Agility]: { die: DieType.D6 },
    [Attribute.Smarts]: { die: DieType.D6 },
    [Attribute.Spirit]: { die: DieType.D10 },
    [Attribute.Strength]: { die: DieType.D12, modifier: 6 },
    [Attribute.Vigor]: { die: DieType.D12 },
  },
  skills: {
    [Skill.Fighting]: { die: DieType.D10 },
    [Skill.Intimidation]: { die: DieType.D12 },
    [Skill.Notice]: { die: DieType.D8 },
  },
  pace: 6,
  parry: 7,
  toughness: 17,
  armor: 4,
  specialAbilities: [
    {
      name: "Armor +4",
      description: "Scaly hide.",
    },
    {
      name: "Claws/Bite",
      description: "Str+d8.",
    },
    {
      name: "Fear",
      description: "Drakes are frightening creatures to behold.",
    },
    {
      name: "Fiery Breath",
      description:
        "Drakes breathe fire using the Cone Template. Every target within this cone may make an Agility roll at -2 to avoid the attack. Those who fail suffer 2d10 damage and must check to see if they catch fire. A drake may not attack with its claws or bite in the round it breathes fire.",
    },
    {
      name: "Large",
      description:
        "Attackers add +2 to their attack rolls when attacking a drake due to its large size.",
    },
    {
      name: "Size +5",
      description:
        "Drakes are over 20' long from snout to tail, and weigh in at over 3000 pounds.",
    },
    {
      name: "Tail Lash",
      description:
        "A drake can sweep all opponents in its rear facing in a 3\" long by 6\" wide rectangle. This is a standard Fighting attack, and damage is equal to the creature's Strength -2.",
    },
  ],
};
