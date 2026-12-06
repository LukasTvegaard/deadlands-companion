import { AnimalForm } from "../enums/AnimalForm";

export type TemporaryEffect = {
  name: string;
  duration: number;
  isHarmful: boolean;
  shapeChangeForm?: AnimalForm; // Set when this effect is an active Shape Change
};
