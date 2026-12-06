import { useContext } from "react";
import { styled } from "styled-components";
import { CharacterContext } from "../../CharacterContext";
import { Theme } from "../../Theme";
import { Button } from "../../shared/buttons/Button";
import { SingleDiceRow, SingleValueRow } from "../../shared/rows/SingleDiceRow";
import { ListTile } from "../../shared/tiles/ListTile";
import { removeTemporaryEffect } from "../../services/temporary-effects-service";
import {
  getActiveAnimalForm,
  getActiveShapeChangeEffect,
} from "../../static/animal-forms/AnimalFormUtil";
import { Attribute, DieType, getSkillName } from "../../utils/enums";
import {
  formatToughness,
  getShapeChangeAttribute,
  getShapeChangeSkills,
  getShapeChangeToughness,
} from "../character-logic/ShapeChangeLogic";
import { getBaseModifier } from "../character-logic/roll-logic/ModifierLogic";

const Description = styled.div`
  padding: 8px;
  font-style: italic;
  color: ${Theme.Surface[600]};
`;

const Columns = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  grid-gap: 0 24px;
`;

const SectionTitle = styled.div`
  padding: 12px 8px 4px;
  color: ${Theme.Primary[600]};
`;

const AbilityList = styled.ul`
  margin: 0;
  padding: 0 8px 8px 28px;
  li {
    margin-bottom: 4px;
  }
`;

const RevertWrapper = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px;
  border-top: 1px solid ${Theme.Surface[400]};
`;

// Order matches how the bestiary lists attributes
const ATTRIBUTE_ORDER = [
  Attribute.Agility,
  Attribute.Smarts,
  Attribute.Spirit,
  Attribute.Strength,
  Attribute.Vigor,
];

const sourceLabel = (label: string, fromAnimal: boolean) =>
  fromAnimal ? label : `${label} (own)`;

export const ShapeChangeForm = () => {
  const character = useContext(CharacterContext);
  const effect = getActiveShapeChangeEffect(character);
  const form = getActiveAnimalForm(character);

  if (!effect || !form) {
    return null;
  }

  return (
    <ListTile title={`Shape Change: ${form.name}`}>
      <Description>{form.description}</Description>
      <Columns>
        <div>
          <SectionTitle>Derived Stats</SectionTitle>
          <SingleValueRow label="Pace" value={form.pace ?? "—"} />
          <SingleValueRow label="Parry" value={form.parry} />
          <SingleValueRow
            label="Toughness"
            value={formatToughness(
              getShapeChangeToughness(form, character),
              form.armor,
            )}
          />
          <SectionTitle>Attributes</SectionTitle>
          {ATTRIBUTE_ORDER.map((attribute) => {
            const roll = getShapeChangeAttribute(attribute, form, character);
            return (
              <SingleDiceRow
                key={attribute}
                label={sourceLabel(attribute, roll.fromAnimal)}
                dieType={roll.dice}
                modifier={roll.modifier}
              />
            );
          })}
        </div>
        <div>
          <SectionTitle>Skills</SectionTitle>
          {getShapeChangeSkills(form, character).map(([skill, roll]) => (
            <SingleDiceRow
              key={skill}
              label={sourceLabel(getSkillName(skill), roll.fromAnimal)}
              dieType={roll.dice}
              modifier={roll.modifier}
            />
          ))}
          <SingleDiceRow
            label="Unskilled"
            dieType={DieType.D2}
            modifier={getBaseModifier(DieType.D2, character, false)}
          />
        </div>
      </Columns>
      <SectionTitle>Special Abilities</SectionTitle>
      <AbilityList>
        {form.specialAbilities.map((ability) => (
          <li key={ability.name}>
            <strong>{ability.name}:</strong> {ability.description}
          </li>
        ))}
      </AbilityList>
      <RevertWrapper>
        <span>Cannot speak or use powers.</span>
        <div>
          <Button
            text="Revert"
            negative
            onClick={() => removeTemporaryEffect(character.id, effect.name)}
          />
        </div>
      </RevertWrapper>
    </ListTile>
  );
};
