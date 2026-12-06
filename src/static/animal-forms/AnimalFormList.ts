import { AnimalForm } from "../../utils/enums/AnimalForm";
import { AnimalFormDetailType } from "../../utils/types/AnimalFormDetailType";
import { AlligatorCrocodile } from "./AlligatorCrocodile";
import { BearLarge } from "./BearLarge";
import { Bull } from "./Bull";
import { CatSmall } from "./CatSmall";
import { DireWolf } from "./DireWolf";
import { DogWolf } from "./DogWolf";
import { Dragon } from "./Dragon";
import { Drake } from "./Drake";
import { GiantWorm } from "./GiantWorm";
import { HorseRiding } from "./HorseRiding";
import { HorseWar } from "./HorseWar";
import { Lion } from "./Lion";
import { Mule } from "./Mule";
import { SharkGreatWhite } from "./SharkGreatWhite";
import { SharkMediumManeater } from "./SharkMediumManeater";
import { SnakeConstrictor } from "./SnakeConstrictor";
import { SnakeVenomous } from "./SnakeVenomous";
import { SpiderGiant } from "./SpiderGiant";

export const AnimalForms: Record<AnimalForm, AnimalFormDetailType> = {
  [AnimalForm.AlligatorCrocodile]: AlligatorCrocodile,
  [AnimalForm.BearLarge]: BearLarge,
  [AnimalForm.Bull]: Bull,
  [AnimalForm.CatSmall]: CatSmall,
  [AnimalForm.DireWolf]: DireWolf,
  [AnimalForm.DogWolf]: DogWolf,
  [AnimalForm.Dragon]: Dragon,
  [AnimalForm.Drake]: Drake,
  [AnimalForm.GiantWorm]: GiantWorm,
  [AnimalForm.HorseRiding]: HorseRiding,
  [AnimalForm.HorseWar]: HorseWar,
  [AnimalForm.Lion]: Lion,
  [AnimalForm.Mule]: Mule,
  [AnimalForm.SharkGreatWhite]: SharkGreatWhite,
  [AnimalForm.SharkMediumManeater]: SharkMediumManeater,
  [AnimalForm.SnakeConstrictor]: SnakeConstrictor,
  [AnimalForm.SnakeVenomous]: SnakeVenomous,
  [AnimalForm.SpiderGiant]: SpiderGiant,
};
