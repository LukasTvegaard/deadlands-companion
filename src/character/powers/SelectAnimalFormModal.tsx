import { useContext, useState } from "react";
import { Modal } from "react-aria-components";
import styled from "styled-components";
import { Theme } from "../../Theme";
import { CharacterContext } from "../../CharacterContext";
import { FlexRow } from "../../codex/shared/FlexRow";
import { DiceIcon } from "../../icons/DiceIcons";
import { StyledInput } from "../../shared/inputs/TextInput";
import { Button } from "../../shared/buttons/Button";
import { ModalTitle } from "../../shared/text/ModalTitle";
import { TextElement } from "../../shared/text/Text";
import { getAvailableAnimalForms } from "../../static/animal-forms/AnimalFormUtil";
import { Attribute, Rank } from "../../utils/enums";
import {
  AnimalDie,
  AnimalFormDetailType,
} from "../../utils/types/AnimalFormDetailType";
import { formatToughness } from "../character-logic/ShapeChangeLogic";

// Fixed size so the dialog doesn't jump around as search results change.
// 300px matches the global .react-aria-Modal max-width.
const ModalContents = styled.div({
  display: "flex",
  flexDirection: "column",
  gap: Theme.Spacing.small,
  width: "300px",
  maxWidth: "calc(100vw - 64px)",
});

const ScrollArea = styled.div({
  display: "flex",
  flexDirection: "column",
  gap: Theme.Spacing.medium,
  height: "min(60vh, 520px)",
  overflowY: "auto",
});

const FormList = styled.div({
  display: "flex",
  flexDirection: "column",
  gap: Theme.Spacing.small,
});

const FormOption = styled.button<{ $selected: boolean }>(({ $selected }) => ({
  display: "flex",
  flexDirection: "column",
  gap: Theme.Spacing.small,
  textAlign: "left",
  padding: Theme.Spacing.small,
  borderRadius: Theme.BorderRadius.medium,
  border: `2px solid ${$selected ? Theme.Primary[100] : "transparent"}`,
  backgroundColor: $selected ? Theme.Surface[400] : Theme.Surface[300],
  color: Theme.Text,
  font: "inherit",
  cursor: "pointer",
  "&:disabled": {
    opacity: 0.4,
    cursor: "not-allowed",
  },
}));

const FormHeader = styled.div({
  display: "flex",
  alignItems: "center",
  gap: Theme.Spacing.small,
});

const FormName = styled.span({
  fontWeight: 500,
  fontSize: "16px",
  flexGrow: 1,
});

const RankHeading = styled.div({
  padding: `${Theme.Spacing.xsmall} 0`,
  fontSize: "12px",
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  color: Theme.Primary[500],
});

const CostBadge = styled.span({
  fontSize: "12px",
  fontWeight: 500,
  padding: `2px ${Theme.Spacing.small}`,
  borderRadius: Theme.BorderRadius.large,
  backgroundColor: Theme.PowerPoints,
  whiteSpace: "nowrap",
});

const StatGrid = styled.div({
  display: "grid",
  gridTemplateColumns: "repeat(6, 1fr)",
  backgroundColor: Theme.Surface[250],
  borderRadius: Theme.BorderRadius.small,
  padding: `${Theme.Spacing.xsmall} 0`,
});

const StatCell = styled.div({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "2px",
});

const StatLabel = styled.span({
  fontSize: "10px",
  textTransform: "uppercase",
  color: Theme.Surface[600],
});

const StatValue = styled.span({
  display: "flex",
  alignItems: "center",
  height: "22px",
  fontSize: "14px",
});

const DieStat = ({ label, die }: { label: string; die: AnimalDie }) => (
  <StatCell>
    <StatLabel>{label}</StatLabel>
    <StatValue>
      <DiceIcon size={20} dieType={die.die} modifier={die.modifier} />
    </StatValue>
  </StatCell>
);

const NumberStat = ({ label, value }: { label: string; value: string }) => (
  <StatCell>
    <StatLabel>{label}</StatLabel>
    <StatValue>{value}</StatValue>
  </StatCell>
);

type FormCardProps = {
  form: AnimalFormDetailType;
  selected: boolean;
  disabled: boolean;
  onSelect: () => void;
};
const FormCard = ({ form, selected, disabled, onSelect }: FormCardProps) => (
  <FormOption
    type="button"
    $selected={selected}
    disabled={disabled}
    onClick={onSelect}
  >
    <FormHeader>
      <FormName>{form.name}</FormName>
      <CostBadge>{form.powerPointCost} PP</CostBadge>
    </FormHeader>
    <StatGrid>
      <DieStat label="Agi" die={form.attributes[Attribute.Agility]} />
      <DieStat label="Str" die={form.attributes[Attribute.Strength]} />
      <DieStat label="Vig" die={form.attributes[Attribute.Vigor]} />
      <NumberStat
        label="Pace"
        value={form.pace === null ? "—" : `${form.pace}`}
      />
      <NumberStat label="Parry" value={`${form.parry}`} />
      <NumberStat
        label="Tough"
        value={formatToughness(form.toughness, form.armor)}
      />
    </StatGrid>
  </FormOption>
);

// Rank enum values are declared in ascending order
const RANK_ORDER = Object.values(Rank);

// Forms arrive sorted by name, so each group stays alphabetical
const groupByRank = (forms: AnimalFormDetailType[]) =>
  RANK_ORDER.map((rank) => ({
    rank,
    forms: forms.filter((form) => form.rank === rank),
  })).filter((group) => group.forms.length > 0);

const matchesSearch = (form: AnimalFormDetailType, search: string) =>
  form.name.toLowerCase().includes(search.trim().toLowerCase());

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
  const [search, setSearch] = useState("");

  const availableForms = getAvailableAnimalForms(character);
  const forms = availableForms.filter((form) => matchesSearch(form, search));

  return (
    <Modal onOpenChange={onClose} isOpen={true}>
      <ModalContents>
        <ModalTitle>Choose a form</ModalTitle>
        <StyledInput
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search forms"
          aria-label="Search forms"
        />
        <ScrollArea>
          {groupByRank(forms).map((group) => (
            <div key={group.rank}>
              <RankHeading>{group.rank.toLowerCase()}</RankHeading>
              <FormList>
                {group.forms.map((form) => (
                  <FormCard
                    key={form.key}
                    form={form}
                    selected={selectedForm?.key === form.key}
                    disabled={form.powerPointCost > currentPowerPoints}
                    onSelect={() => setSelectedForm(form)}
                  />
                ))}
              </FormList>
            </div>
          ))}
          {availableForms.length === 0 ? (
            <TextElement>No forms available at your rank.</TextElement>
          ) : forms.length === 0 ? (
            <TextElement>No forms match your search.</TextElement>
          ) : null}
        </ScrollArea>
        <FlexRow>
          <Button text="Cancel" negative onClick={onClose} />
          <Button
            text={
              selectedForm
                ? `Cast ${selectedForm.name} (${selectedForm.powerPointCost} PP)`
                : "Cast"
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
