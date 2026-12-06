import { Weapon } from "../../utils/enums/Weapon";
import { WeaponDetailType } from "../../utils/types/WeaponDetailType";
import { Bow } from "./Bow";
import { BowieKnife } from "./BowieKnife";
import { ColtArmy } from "./ColtArmy";
import { ColtDragoon } from "./ColtDragoon";
import { ColtPeacemakerDouble } from "./ColtPeacemakerDouble";
import { ColtPeacemakerSingle } from "./ColtPeacemakerSingle";
import { ElectricRapier } from "./ElectricRapier";
import { FlyingCrescent } from "./FlyingCrescent";
import { FlyingGuillotine } from "./FlyingGuillotine";
import { GatlingPistol } from "./GatlingPistol";
import { HastelisWarClub } from "./HastelisWarClub";
import { HeavyCavalrySword } from "./HeavyCavalrySword";
import { HellstrommesCane } from "./HellstrommesCane";
import { HornOfAlquahata } from "./HornOfAlquahata";
import { LeMatGrapeshotDouble } from "./LeMatGrapeshotDouble";
import { LeMatGrapeshotShotgun } from "./LeMatGrapeshotShotgun";
import { SwordCane } from "./SwordCane";
import { Tomahawk } from "./Tomahawk";
import { UnhallowedBlade } from "./UnhallowedBlade";
import { FlyingCrescent } from "./FlyingCrescent";
import { FlyingGuillotine } from "./FlyingGuillotine";

export type WeaponDetails = {
  [key in Weapon]: WeaponDetailType;
};
export const Weapons: WeaponDetails = {
  [Weapon.Bow]: Bow,
  [Weapon.BowieKnife]: BowieKnife,
  [Weapon.ColtArmy]: ColtArmy,
  [Weapon.ColtDragoon]: ColtDragoon,
  [Weapon.ColtPeacemakerSingle]: ColtPeacemakerSingle,
  [Weapon.ColtPeacemakerDouble]: ColtPeacemakerDouble,
  [Weapon.ElectricRapier]: ElectricRapier,
  [Weapon.FlyingCrescent]: FlyingCrescent,
  [Weapon.FlyingGuillotine]: FlyingGuillotine,
  [Weapon.GatlingPistol]: GatlingPistol,
  [Weapon.HastelisWarClub]: HastelisWarClub,
  [Weapon.HeavyCavalrySword]: HeavyCavalrySword,
  [Weapon.HellstrommesCane]: HellstrommesCane,
  [Weapon.HornOfAlquahata]: HornOfAlquahata,
  [Weapon.LeMatGrapeshotDouble]: LeMatGrapeshotDouble,
  [Weapon.LeMatGrapeshotShotgun]: LeMatGrapeshotShotgun,
  [Weapon.Swordcane]: SwordCane,
  [Weapon.Tomahawk]: Tomahawk,
  [Weapon.UnhallowedBlade]: UnhallowedBlade,
  [Weapon.FlyingCrescent]: FlyingCrescent,
  [Weapon.FlyingGuillotine]: FlyingGuillotine
};

export const WeaponList = Object.values(Weapons);
