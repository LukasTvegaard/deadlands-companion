import { Rank } from "../../utils/enums";
import { Power } from "../../utils/enums/Power";
import { PowerDetailType, PowerType } from "../../utils/types/PowerDetailType";
import { StandardRangeMelee } from "../weapons/Range";

export const Divination: PowerDetailType = {
  key: Power.Divination,
  name: "Divination",
  currentPowerPoints: 0,
  variants: [
    {
      type: PowerType.Utility,
      name: "Divination",
      powerPointCost: 5,
      activationModifier: 0,
      duration: 10,
      rankRequirement: Rank.Heroic,
      notes: `Trappings: Contact spirits of dead, commune with deity, demonic interrogation. \n
      This power allows the caster to contact an otherworldly being to gain information. Due to the extraplanar nature of this power, it is very draining to the caster. \n
      If the activation is successful, the subject may roll Spirit against the divination result.`,
      ...StandardRangeMelee,
    },
  ],
};
