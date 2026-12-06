import { useContext, useState } from "react";
import styled from "styled-components";
import { CharacterContext } from "../../CharacterContext";
import { FlexCol, FlexRow } from "../../codex/shared/FlexRow";
import { Button } from "../../shared/buttons/Button";
import Page from "../../shared/page/Page";
import { TextElement } from "../../shared/text/Text";
import { Theme } from "../../Theme";
import { Rank, rankToValue } from "../../utils/enums";
import { TextInput } from "../../shared/inputs/TextInput";
import { Locations } from "../../utils/Location";
import { AdvanceChoice } from "../../utils/types/Advance";
import {
  AdvanceEntry,
  ChoiceContext,
  getRankName,
  rankAtAdvance,
  rankFromAdvanceCount,
  validateAdvances,
} from "../character-logic/AdvanceLogic";
import { AddAdvanceModal, AdvanceMode } from "./AddAdvanceModal";
import {
  addHistoricalAdvance,
  planAdvance,
  setAdvancesEarned,
  takeAdvance,
} from "./AdvanceService";
import { AdvanceRow, UnspentRow } from "./AdvanceRow";

const Section = styled.div({
  backgroundColor: Theme.Surface[250],
  borderRadius: Theme.BorderRadius.small,
  padding: Theme.Spacing.small,
  display: "flex",
  flexDirection: "column",
  gap: Theme.Spacing.small,
});

const RankTitle = styled.div({
  fontSize: "20px",
  fontFamily: "Rye, serif",
});

const Muted = styled(TextElement)({
  fontSize: "14px",
  color: Theme.Surface[600],
});

const Warning = styled(TextElement)({
  color: Theme.Error[300],
});

const EarnedCount = styled.div({
  fontSize: "24px",
  minWidth: "40px",
  textAlign: "center",
});

const RANK_ORDER = [
  Rank.Novice,
  Rank.Seasoned,
  Rank.Veteran,
  Rank.Heroic,
  Rank.Legendary,
];

const rankRangeLabel = (rank: Rank) => {
  switch (rank) {
    case Rank.Novice:
      return "advances 1–3";
    case Rank.Seasoned:
      return "advances 4–7";
    case Rank.Veteran:
      return "advances 8–11";
    case Rank.Heroic:
      return "advances 12–15";
    case Rank.Legendary:
      return "advances 16+";
  }
};

const contextFor = (
  entries: AdvanceEntry[],
  advanceNumber: number,
): ChoiceContext => {
  const rank = rankAtAdvance(advanceNumber);
  const earlier = entries.filter((e) => e.number < advanceNumber);
  return {
    rank,
    earlierChoicesInRank: earlier
      .filter((e) => e.rank === rank)
      .map((e) => e.advance.choice),
    previousChoice: earlier[earlier.length - 1]?.advance.choice,
  };
};

type Slot =
  { type: "entry"; entry: AdvanceEntry } | { type: "unspent"; number: number };

export const AdvancesPage = () => {
  const character = useContext(CharacterContext);
  const [modalMode, setModalMode] = useState<AdvanceMode | null>(null);
  // Existing characters start with the fewest advances their current rank implies.
  const [initialEarned, setInitialEarned] = useState(
    (rankToValue(character.rank) - 1) * 4,
  );

  const validation = validateAdvances(character);
  const { taken, planned, general } = validation;
  const earnedIsSet = character.advancesEarned !== undefined;
  const earned = character.advancesEarned ?? 0;
  const unspent = Math.max(0, earned - taken.length);
  const allEntries = [...taken, ...planned];

  // One slot per advance number: taken, then planned, then any earned-but-unplanned ones.
  const slots: Slot[] = allEntries.map((entry) => ({ type: "entry", entry }));
  for (let n = allEntries.length + 1; n <= earned; n++) {
    slots.push({ type: "unspent", number: n });
  }
  const slotNumber = (slot: Slot) =>
    slot.type === "entry" ? slot.entry.number : slot.number;

  const modalNumber =
    modalMode === "plan" ? allEntries.length + 1 : taken.length + 1;
  const modalState =
    modalMode === "plan" ? validation.plannedEndState : character;

  const submit = (choice: AdvanceChoice, note: string) => {
    switch (modalMode) {
      case "apply":
        return takeAdvance(character, choice, note);
      case "historical":
        return addHistoricalAdvance(character, choice, note);
      case "plan":
        return planAdvance(character, choice, note);
    }
  };

  return (
    <Page pageName="Advances" prevLocation={Locations.CharacterMenu}>
      <FlexCol $gap={Theme.Spacing.medium}>
        <Section>
          <FlexRow>
            <FlexCol>
              <TextElement>Advances earned</TextElement>
              <Muted>
                Rank:{" "}
                {getRankName(
                  earnedIsSet ? rankFromAdvanceCount(earned) : character.rank,
                )}
                {unspent > 0 ? ` · ${unspent} unspent` : ""}
              </Muted>
            </FlexCol>
            {earnedIsSet ? (
              <FlexRow $gap={Theme.Spacing.small}>
                <Button
                  text="–"
                  secondary
                  disabled={earned === 0}
                  onClick={() => setAdvancesEarned(character, earned - 1)}
                />
                <EarnedCount>{earned}</EarnedCount>
                <Button
                  text="+"
                  onClick={() => setAdvancesEarned(character, earned + 1)}
                />
              </FlexRow>
            ) : null}
          </FlexRow>
          {!earnedIsSet ? (
            <>
              <Muted>
                How many advances has this character earned so far? Every 5 XP
                is one advance, and every 4 advances is a new rank. From now on
                rank follows from this number.
              </Muted>
              <FlexRow $gap={Theme.Spacing.small}>
                <TextInput
                  type="number"
                  min={0}
                  aria-label="Advances earned so far"
                  value={initialEarned}
                  onChange={(e) =>
                    setInitialEarned(Math.max(0, Number(e.target.value) || 0))
                  }
                />
                <Muted>
                  = {getRankName(rankFromAdvanceCount(initialEarned))}
                </Muted>
                <Button
                  text="Save"
                  onClick={() => setAdvancesEarned(character, initialEarned)}
                />
              </FlexRow>
            </>
          ) : null}
          <FlexRow $gap={Theme.Spacing.small} style={{ flexWrap: "wrap" }}>
            <Button
              text="Take advance"
              disabled={unspent === 0}
              onClick={() => setModalMode("apply")}
            />
            <Button
              text="Add past advance"
              secondary
              onClick={() => setModalMode("historical")}
            />
            <Button
              text="Plan advance"
              secondary
              onClick={() => setModalMode("plan")}
            />
          </FlexRow>
        </Section>

        {general.length ? (
          <Section>
            {general.map((issue) => (
              <Warning key={issue}>⚠ {issue}</Warning>
            ))}
          </Section>
        ) : null}

        {slots.length === 0 ? (
          <Muted>
            No advances yet. If this character has levelled up before, use "Add
            past advance" to fill in the history, oldest first.
          </Muted>
        ) : null}

        {RANK_ORDER.map((rank) => {
          const rankSlots = slots.filter(
            (slot) => rankAtAdvance(slotNumber(slot)) === rank,
          );
          if (!rankSlots.length) return null;
          return (
            <Section key={rank}>
              <FlexRow>
                <RankTitle>{getRankName(rank)}</RankTitle>
                <Muted>{rankRangeLabel(rank)}</Muted>
              </FlexRow>
              {rankSlots.map((slot) =>
                slot.type === "entry" ? (
                  <AdvanceRow
                    key={slot.entry.advance.id}
                    entry={slot.entry}
                    character={character}
                    earned={earned}
                    taken={taken}
                    planned={planned}
                  />
                ) : (
                  <UnspentRow
                    key={`unspent-${slot.number}`}
                    number={slot.number}
                  />
                ),
              )}
            </Section>
          );
        })}
      </FlexCol>

      {modalMode ? (
        <AddAdvanceModal
          mode={modalMode}
          state={modalState}
          context={contextFor(allEntries, modalNumber)}
          advanceNumber={modalNumber}
          onSubmit={submit}
          onClose={() => setModalMode(null)}
        />
      ) : null}
    </Page>
  );
};
