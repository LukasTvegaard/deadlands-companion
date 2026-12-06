import { useContext, useState } from "react";
import { Modal } from "react-aria-components";
import styled from "styled-components";
import { Theme } from "../../Theme";
import { CharacterContext } from "../../CharacterContext";
import { FlexRow } from "../../codex/shared/FlexRow";
import { Button } from "../../shared/buttons/Button";
import { ModalTitle } from "../../shared/text/ModalTitle";
import { TextElement } from "../../shared/text/Text";
import { getAvailableAnimalForms } from "../../static/animal-forms/AnimalFormUtil";
import { Attribute } from "../../utils/enums";
import {
  AnimalDie,
  AnimalFormDetailType,
} from "../../utils/types/AnimalFormDetailType";
import { formatToughness } from "../character-logic/ShapeChangeLogic";

const ModalContents = styled.div({
  display: "flex",
  flexDirection: "column",
  gap: Theme.Spacing.small,
});

const FormList = styled.div({
  display: "flex",
  flexDirection: "column",
  gap: Theme.Spacing.small,
  maxHeight: "60vh",
  overflowY: "auto",
});

const FormOption = styled.button<{ $selected: boolean }>(({ $selected }) => ({
  display: "flex",
  flexDirection: "column",
  gap: "2px",
  textAlign: "left",
  padding: Theme.Spacing.small,
  borderRadius: Theme.BorderRadius.medium,
  border: `1px solid ${$selected ? Theme.Primary[500] : Theme.Surface[400]}`,
  backgroundColor: $selected ? Theme.Surface[400] : Theme.Surface[300],
  color: "inherit",
  font: "inherit",
  cursor: "pointer",
  "&:disabled": {
    opacity: 0.5,
    cursor: "not-allowed",
  },
}));

const FormHeader = styled.div({
  display: "flex",
  justifyContent: "space-between",
  fontWeight: 500,
});

const FormStats = styled.div({
  fontSize: "13px",
  color: Theme.Surface[600],
});

const formatDie = ({ die, modifier }: AnimalDie) =>
  `${die.toLowerCase()}${modifier ? `+${modifier}` : ""}`;

const getStatSummary = (form: AnimalFormDetailType) =>
  [
    `Agi ${formatDie(form.attributes[Attribute.Agility])}`,
    `Str ${formatDie(form.attributes[Attribute.Strength])}`,
    `Vig ${formatDie(form.attributes[Attribute.Vigor])}`,
    `Pace ${form.pace ?? "—"}`,
    `Parry ${form.parry}`,
    `Tough ${formatToughness(form.toughness, form.armor)}`,
  ].join(" · ");

type SelectAnimalFormModalProps = {
  currentPowerPoints: number;
  onCast: (form: AnimalFormDetailType) => void;
  onClose: () => void;
};
export const SelectAnimalFormModal: React.FC<SelectAnimalFormModalProps> = ({
  currentPowerPoints,
  onCast,
  onClose,
}) => {
  const character = useContext(CharacterContext);
  const [selectedForm, setSelectedForm] =
    useState<AnimalFormDetailType | null>(null);

  const forms = getAvailableAnimalForms(character);

  return (
    <Modal onOpenChange={onClose} isOpen={true}>
      <ModalContents>
        <ModalTitle>Choose a form</ModalTitle>
        <FormList>
          {forms.map((form) => (
            <FormOption
              key={form.key}
              type="button"
              $selected={selectedForm?.key === form.key}
              disabled={form.powerPointCost > currentPowerPoints}
              onClick={() => setSelectedForm(form)}
            >
              <FormHeader>
                <span>{form.name}</span>
                <span>{form.powerPointCost} PP</span>
              </FormHeader>
              <FormStats>{getStatSummary(form)}</FormStats>
            </FormOption>
          ))}
        </FormList>
        {forms.length === 0 ? (
          <TextElement>No forms available at your rank.</TextElement>
        ) : null}
        <FlexRow>
          <Button text="Cancel" negative onClick={onClose} />
          <Button
            text={
              selectedForm ? `Cast (${selectedForm.powerPointCost} PP)` : "Cast"
            }
            onClick={() => {
              if (selectedForm) {
                onCast(selectedForm);
                onClose();
              }
            }}
            disabled={
              !selectedForm || selectedForm.powerPointCost > currentPowerPoints
            }
          />
        </FlexRow>
      </ModalContents>
    </Modal>
  );
};
