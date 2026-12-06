import { Attribute, DieType, Rank, Skill } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";

export const Dragon: AnimalFormDetailType = {
  key: AnimalForm.Dragon,
  name: "Dragon",
  description:
    "Dragons are fire-breathing monsters that bring doom and despair to the villages they ravage.",
  rank: Rank.Legendary,
  powerPointCost: 10,
  attributes: {
    [Attribute.Agility]: { die: DieType.D8 },
    [Attribute.Smarts]: { die: DieType.D8 },
    [Attribute.Spirit]: { die: DieType.D10 },
    [Attribute.Strength]: { die: DieType.D12, modifier: 9 },
    [Attribute.Vigor]: { die: DieType.D12 },
  },
  skills: {
    [Skill.Fighting]: { die: DieType.D10 },
    [Skill.Intimidation]: { die: DieType.D12 },
    [Skill.Notice]: { die: DieType.D12 },
  },
  pace: 8,
  parry: 7,
  toughness: 20,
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
      name: "Fear -2",
      description:
        "Anyone who sees a mighty dragon must make a Fear check at -2.",
    },
    {
      name: "Fiery Breath",
      description:
        "Dragons breathe fire using the Cone Template. Every target within this cone may make an Agility roll at -2 to avoid the attack. Those who fail suffer 2d10 damage and must check to see if they catch fire. A dragon may not attack with its claws or bite in the round it breathes fire.",
    },
    {
      name: "Flight",
      description: "Dragons have a Flying Pace of 24\" and Climb 0.",
    },
    {
      name: "Hardy",
      description:
        "The creature does not suffer a wound from being Shaken twice.",
    },
    {
      name: "Huge",
      description:
        "Attackers add +4 to their Fighting or Shooting rolls when attacking a dragon due to its massive size.",
    },
    {
      name: "Improved Frenzy",
      description:
        "If a dragon does not use its Fiery Breath ability, it may make two Fighting attacks with no penalty.",
    },
    {
      name: "Level Headed",
      description: "Act on best of two cards.",
    },
    {
      name: "Size +8",
      description:
        "Dragons are massive creatures, over 40' long from nose to tail, and weigh well over 30,000 pounds.",
    },
    {
      name: "Tail Lash",
      description:
        "The dragon can sweep all opponents in its rear facing in a 3\" long by 6\" wide square. This is a standard Fighting attack, and damage is equal to the dragon's Strength -2.",
    },
  ],
};
