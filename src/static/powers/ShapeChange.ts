import { Power } from "../../utils/enums/Power";
import { PowerDetailType, PowerType } from "../../utils/types/PowerDetailType";
import { SHAPE_CHANGE_DURATION } from "../animal-forms/AnimalFormUtil";
import { StandardRangeMelee } from "../weapons/Range";

export const ShapeChange: PowerDetailType = {
  key: Power.ShapeChange,
  name: "Shape Change",
  currentPowerPoints: 0,
  variants: [
    {
      type: PowerType.Utility,
      name: "Shape Change",
      powerPointCost: 3, // Cheapest form; the chosen form sets the actual cost
      activationModifier: 0,
      duration: SHAPE_CHANGE_DURATION,
      selectsAnimalForm: true,
      notes: `Transform into an animal you have seen. The cost depends on the form, and more powerful forms require a higher Rank.
      You keep your own Smarts, Spirit, and linked skills, but gain the animal's Agility, Strength, and linked skills. Vigor is the higher of yours or the animal's.
      You cannot speak or use powers, but may maintain powers already active. Weapons and personal effects are absorbed into the form.`,
      ...StandardRangeMelee,
    },
  ],
};
