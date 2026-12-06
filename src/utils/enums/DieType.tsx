export enum DieType {
  D2 = "D2", // D4-2
  D4 = "D4",
  D6 = "D6",
  D8 = "D8",
  D10 = "D10",
  D12 = "D12",
  D13 = "D13", // D12+1
  D14 = "D14", // D12+2
}

export const dieTypeToValue = (dieType: DieType): number => {
  switch (dieType) {
    case DieType.D2:
    case DieType.D4:
      return 4;
    case DieType.D6:
      return 6;
    case DieType.D8:
      return 8;
    case DieType.D10:
      return 10;
    case DieType.D12:
    case DieType.D13:
    case DieType.D14:
      return 12;
  }
};

/** All die types in ascending order, used to step a trait up or down by one die. */
export const DIE_STEPS: DieType[] = [
  DieType.D2,
  DieType.D4,
  DieType.D6,
  DieType.D8,
  DieType.D10,
  DieType.D12,
  DieType.D13,
  DieType.D14,
];

export const dieStepIndex = (dieType: DieType): number =>
  DIE_STEPS.indexOf(dieType);

export const stepUp = (dieType: DieType): DieType | undefined =>
  DIE_STEPS[dieStepIndex(dieType) + 1];

export const stepDown = (dieType: DieType): DieType | undefined => {
  const index = dieStepIndex(dieType);
  return index > 0 ? DIE_STEPS[index - 1] : undefined;
};

export const dieTypeToLabel = (dieType: DieType): string => {
  switch (dieType) {
    case DieType.D2:
      return "d4-2";
    case DieType.D13:
      return "d12+1";
    case DieType.D14:
      return "d12+2";
    default:
      return dieType.toLowerCase();
  }
};
