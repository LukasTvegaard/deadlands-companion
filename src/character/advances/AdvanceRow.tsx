import styled from "styled-components";
import { FlexRow } from "../../codex/shared/FlexRow";
import { Button } from "../../shared/buttons/Button";
import { TextElement } from "../../shared/text/Text";
import { Theme } from "../../Theme";
import { Character } from "../../utils/types/Character";
import { AdvanceEntry, describeChoice } from "../character-logic/AdvanceLogic";
import {
  isLatestTaken,
  removeAdvance,
  swapAdvances,
  takePlannedAdvance,
  undoAdvance,
} from "./AdvanceService";

const Row = styled.div<{ $planned?: boolean; $unspent?: boolean }>(
  ({ $planned, $unspent }) => ({
    display: "flex",
    flexDirection: "column",
    gap: Theme.Spacing.xsmall,
    padding: Theme.Spacing.small,
    borderRadius: Theme.BorderRadius.small,
    backgroundColor: $unspent ? "transparent" : Theme.Surface[300],
    border: $unspent
      ? `1px dashed ${Theme.Surface[500]}`
      : $planned
        ? `1px dashed ${Theme.Primary[200]}`
        : "1px solid transparent",
    opacity: $planned ? 0.85 : 1,
  }),
);

const SlotNumber = styled.span({
  color: Theme.Surface[600],
  marginRight: Theme.Spacing.small,
});

const Badge = styled.span<{ $color: string }>(({ $color }) => ({
  fontSize: "12px",
  padding: "2px 6px",
  borderRadius: Theme.BorderRadius.small,
  backgroundColor: $color,
  marginLeft: Theme.Spacing.small,
  whiteSpace: "nowrap",
}));

const Small = styled(TextElement)({
  fontSize: "14px",
  color: Theme.Surface[600],
});

const Warning = styled(TextElement)({
  fontSize: "14px",
  color: Theme.Error[300],
});

const Actions = styled(FlexRow)({
  justifyContent: "flex-start",
  flexWrap: "wrap",
  gap: Theme.Spacing.xsmall,
});

type Props = {
  entry: AdvanceEntry;
  character: Character;
  earned: number;
  taken: AdvanceEntry[];
  planned: AdvanceEntry[];
};

export const AdvanceRow = ({
  entry,
  character,
  earned,
  taken,
  planned,
}: Props) => {
  const { advance, number, issues } = entry;
  const isPlanned = advance.status === "planned";
  const list = isPlanned ? planned : taken;
  const index = list.findIndex((e) => e.advance.id === advance.id);
  const previous = list[index - 1]?.advance;
  const next = list[index + 1]?.advance;
  const canUndo = !isPlanned && isLatestTaken(character, advance);
  const canTake = isPlanned && index === 0 && number <= earned;

  const confirmThen = (message: string, action: () => void) => {
    if (window.confirm(message)) action();
  };

  return (
    <Row $planned={isPlanned}>
      <FlexRow style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
        <SlotNumber>#{number}</SlotNumber>
        <TextElement>{describeChoice(advance.choice)}</TextElement>
        {advance.origin === "historical" ? (
          <Badge $color={Theme.Surface[500]}>past</Badge>
        ) : null}
        {isPlanned ? (
          <Badge $color={canTake ? Theme.Stamina : Theme.Primary[50]}>
            {canTake ? "ready to take" : "planned"}
          </Badge>
        ) : null}
      </FlexRow>
      {advance.note ? <Small>{advance.note}</Small> : null}
      {issues.map((issue) => (
        <Warning key={issue}>⚠ {issue}</Warning>
      ))}
      <Actions>
        {canTake ? (
          <Button
            text="Take now"
            onClick={() => takePlannedAdvance(character, advance)}
          />
        ) : null}
        {previous ? (
          <Button
            text="↑"
            secondary
            onClick={() => swapAdvances(character, advance, previous)}
          />
        ) : null}
        {next ? (
          <Button
            text="↓"
            secondary
            onClick={() => swapAdvances(character, advance, next)}
          />
        ) : null}
        {canUndo && advance.origin === "applied" ? (
          <Button
            text="Undo"
            negative
            onClick={() =>
              confirmThen(
                `Undo "${describeChoice(advance.choice)}"? This also reverts the change on the character sheet.`,
                () => undoAdvance(character, advance),
              )
            }
          />
        ) : (
          <Button
            text="Remove"
            negative
            onClick={() =>
              confirmThen(
                isPlanned || advance.origin === "historical"
                  ? `Remove "${describeChoice(advance.choice)}"?`
                  : `Remove "${describeChoice(advance.choice)}" from the history? The character sheet is not changed.`,
                () => removeAdvance(character, advance),
              )
            }
          />
        )}
      </Actions>
    </Row>
  );
};

export const UnspentRow = ({ number }: { number: number }) => (
  <Row $unspent>
    <FlexRow style={{ justifyContent: "flex-start" }}>
      <SlotNumber>#{number}</SlotNumber>
      <Small>Unspent advance</Small>
    </FlexRow>
  </Row>
);
