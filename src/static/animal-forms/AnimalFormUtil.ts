import { rankToValue } from "../../utils/enums";
import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";
import { Character } from "../../utils/types/Character";
import { TemporaryEffect } from "../../utils/types/TemporaryEffect";
import { AnimalForms } from "./AnimalFormList";

// Only one Shape Change can be active at a time, so the temporary effect uses
// a fixed name (it doubles as the Firebase key, and some form names contain "/").
export const SHAPE_CHANGE_EFFECT_NAME = "Shape Change";
export const SHAPE_CHANGE_DURATION = 10; // 1 minute = 10 rounds

export const getAnimalFormDetail = (
  key: AnimalForm | undefined
): AnimalFormDetailType | undefined => {
  if (key) {
    return AnimalForms[key];
  }
};

export const getAvailableAnimalForms = (
  character: Character
): AnimalFormDetailType[] => {
  return Object.values(AnimalForms)
    .filter((form) => rankToValue(form.rank) <= rankToValue(character.rank))
    .sort(
      (a, b) =>
        a.powerPointCost - b.powerPointCost || a.name.localeCompare(b.name)
    );
};

export const getActiveShapeChangeEffect = (
  character: Character
): TemporaryEffect | undefined => {
  return Object.values(character.temporaryEffects ?? {}).find(
    (effect) => effect.shapeChangeForm
  );
};

export const getActiveAnimalForm = (
  character: Character
): AnimalFormDetailType | undefined => {
  return getAnimalFormDetail(
    getActiveShapeChangeEffect(character)?.shapeChangeForm
  );
};
