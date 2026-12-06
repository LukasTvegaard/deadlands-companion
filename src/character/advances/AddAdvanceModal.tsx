import { useMemo, useState } from "react";
import { Modal } from "react-aria-components";
import styled from "styled-components";
import { FlexCol, FlexRow } from "../../codex/shared/FlexRow";
import { Button } from "../../shared/buttons/Button";
import { TextInput } from "../../shared/inputs/TextInput";
import { TextElement } from "../../shared/text/Text";
import { EdgeList } from "../../static/edges/EdgeList";
import { getHindranceDetailByKey } from "../../static/hindrances/HindranceUtil";
import { PowerList } from "../../static/powers/PowerList";
import { Theme } from "../../Theme";
import {
  Attribute,
  DIE_STEPS,
  DieType,
  Edge,
  Skill,
  dieStepIndex,
  dieTypeToLabel,
  getSkillName,
  stepDown,
  stepUp,
} from "../../utils/enums";
import { Hindrance } from "../../utils/enums/Hindrance";
import { Power } from "../../utils/enums/Power";
import {
  AdvanceChoice,
  AdvanceChoiceKind,
  SkillRaise,
} from "../../utils/types/Advance";
import { Character } from "../../utils/types/Character";
import {
  ChoiceContext,
  checkChoice,
  getRankName,
} from "../character-logic/AdvanceLogic";

export type AdvanceMode = "apply" | "historical" | "plan";

const ModalContents = styled.div({
  display: "flex",
  flexDirection: "column",
  gap: Theme.Spacing.small,
});

const Select = styled.select({
  fontSize: "16px",
  padding: "8px 4px",
  borderRadius: Theme.BorderRadius.small,
  width: "100%",
});

const Hint = styled(TextElement)({
  fontSize: "14px",
  color: "#dddddd",
});

const KIND_LABELS: Record<AdvanceChoiceKind, string> = {
  edge: "New Edge",
  attribute: "Raise an attribute",
  skill_one: "Raise one skill (at or above its attribute)",
  skill_two: "Raise two skills (below their attributes)",
  new_skill: "New skill at d4",
  buy_off_hindrance: "Buy off a hindrance",
};

const MODE_TITLES: Record<AdvanceMode, string> = {
  apply: "Take advance",
  historical: "Add past advance",
  plan: "Plan advance",
};

const SELECTABLE_EDGES = EdgeList.filter(
  (edge, i, all) =>
    edge.key !== Edge.Placeholder &&
    all.findIndex((other) => other.key === edge.key) === i,
);

type Props = {
  mode: AdvanceMode;
  /** The character right before this advance (for a past advance: the current sheet). */
  state: Character;
  context: ChoiceContext;
  advanceNumber: number;
  onSubmit: (choice: AdvanceChoice, note: string) => void;
  onClose: () => void;
};

export const AddAdvanceModal = ({
  mode,
  state,
  context,
  advanceNumber,
  onSubmit,
  onClose,
}: Props) => {
  const historical = mode === "historical";
  const ownedSkills = Object.keys(state.skills ?? {}) as Skill[];

  const [kind, setKind] = useState<AdvanceChoiceKind>("edge");
  const [edge, setEdge] = useState<Edge | "">("");
  const [power, setPower] = useState<Power | "">("");
  const [attribute, setAttribute] = useState<Attribute | "">("");
  const [skills, setSkills] = useState<(Skill | "")[]>(["", ""]);
  // For past advances the player says what the trait was raised to; for new ones it is one step up.
  const [raisedTo, setRaisedTo] = useState<(DieType | "")[]>(["", ""]);
  const [newSkill, setNewSkill] = useState<Skill | "">("");
  const [hindrance, setHindrance] = useState<Hindrance | "">("");
  const [note, setNote] = useState("");

  const raiseFor = (
    current: DieType | undefined,
    index: number,
  ): { from: DieType; to: DieType } | null => {
    if (!current) return null;
    if (historical) {
      const to = raisedTo[index] || current;
      const from = stepDown(to);
      return from ? { from, to } : null;
    }
    const to = stepUp(current);
    return to ? { from: current, to } : null;
  };

  const skillRaise = (index: number): SkillRaise | null => {
    const skill = skills[index];
    if (!skill) return null;
    const raise = raiseFor(state.skills?.[skill], index);
    return raise ? { skill, ...raise } : null;
  };

  const choice: AdvanceChoice | null = (() => {
    switch (kind) {
      case "edge":
        if (!edge) return null;
        return edge === Edge.NewPower && power
          ? { kind, edge, power }
          : { kind, edge };
      case "attribute": {
        if (!attribute) return null;
        const raise = raiseFor(state.attributes[attribute], 0);
        return raise ? { kind, attribute, ...raise } : null;
      }
      case "skill_one": {
        const raise = skillRaise(0);
        return raise ? { kind, ...raise } : null;
      }
      case "skill_two": {
        const a = skillRaise(0);
        const b = skillRaise(1);
        return a && b ? { kind, raises: [a, b] } : null;
      }
      case "new_skill":
        return newSkill ? { kind, skill: newSkill } : null;
      case "buy_off_hindrance":
        return hindrance ? { kind, hindrance } : null;
    }
  })();

  // A past advance is already on the sheet, so its die checks only make sense once it sits in the history.
  const issues =
    choice && !historical ? checkChoice(state, choice, context) : [];

  const edgeOptions = useMemo(() => {
    const candidates = historical
      ? SELECTABLE_EDGES.filter(
          (e) => e.key in (state.edges ?? {}) || e.key === Edge.NewPower,
        )
      : SELECTABLE_EDGES;
    return candidates
      .map((detail) => ({
        detail,
        ok:
          historical ||
          checkChoice(state, { kind: "edge", edge: detail.key }, context)
            // Picking the power comes after picking the edge.
            .filter((issue) => !issue.startsWith("Pick which power")).length ===
            0,
      }))
      .sort(
        (a, b) =>
          Number(b.ok) - Number(a.ok) ||
          a.detail.name.localeCompare(b.detail.name),
      );
  }, [historical, state, context]);

  const dieSelect = (current: DieType | undefined, index: number) => {
    if (!historical || !current) return null;
    const options = DIE_STEPS.filter(
      (die) =>
        dieStepIndex(die) > dieStepIndex(DieType.D4) &&
        dieStepIndex(die) <= dieStepIndex(DieType.D12),
    );
    return (
      <Select
        aria-label="Raised to"
        value={raisedTo[index] || current}
        onChange={(e) => {
          const next = [...raisedTo];
          next[index] = e.target.value as DieType;
          setRaisedTo(next);
        }}
      >
        {options.map((die) => (
          <option key={die} value={die}>
            Raised {dieTypeToLabel(stepDown(die)!)} → {dieTypeToLabel(die)}
          </option>
        ))}
      </Select>
    );
  };

  const skillSelect = (index: number) => (
    <FlexCol $gap={Theme.Spacing.xsmall} key={index}>
      <Select
        aria-label={`Skill ${index + 1}`}
        value={skills[index]}
        onChange={(e) => {
          const next = [...skills];
          next[index] = e.target.value as Skill;
          setSkills(next);
        }}
      >
        <option value="">Choose skill…</option>
        {ownedSkills.map((skill) => (
          <option key={skill} value={skill}>
            {getSkillName(skill)} ({dieTypeToLabel(state.skills![skill])})
          </option>
        ))}
      </Select>
      {skills[index] ? dieSelect(state.skills?.[skills[index]], index) : null}
    </FlexCol>
  );

  return (
    <Modal onOpenChange={onClose} isOpen={true}>
      <ModalContents>
        <TextElement style={{ fontSize: 20 }}>{MODE_TITLES[mode]}</TextElement>
        <Hint>
          {historical
            ? "Already on your sheet, so the sheet won't change."
            : `Advance #${advanceNumber}, taken at ${getRankName(context.rank)}.`}
        </Hint>

        <Select
          aria-label="Kind of advance"
          value={kind}
          onChange={(e) => setKind(e.target.value as AdvanceChoiceKind)}
        >
          {Object.entries(KIND_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>

        {kind === "edge" ? (
          <>
            <Select
              aria-label="Edge"
              value={edge}
              onChange={(e) => setEdge(e.target.value as Edge)}
            >
              <option value="">Choose edge…</option>
              {edgeOptions.map(({ detail, ok }) => (
                <option key={detail.key} value={detail.key}>
                  {historical ? "" : ok ? "✓ " : "✗ "}
                  {detail.name}
                </option>
              ))}
            </Select>
            {edge === Edge.NewPower ? (
              <Select
                aria-label="Power"
                value={power}
                onChange={(e) => setPower(e.target.value as Power)}
              >
                <option value="">Choose power…</option>
                {PowerList.filter(
                  (p) => historical || !(p.key in (state.powers ?? {})),
                ).map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.name}
                  </option>
                ))}
              </Select>
            ) : null}
          </>
        ) : null}

        {kind === "attribute" ? (
          <>
            <Select
              aria-label="Attribute"
              value={attribute}
              onChange={(e) => setAttribute(e.target.value as Attribute)}
            >
              <option value="">Choose attribute…</option>
              {Object.values(Attribute).map((a) => (
                <option key={a} value={a}>
                  {a} ({dieTypeToLabel(state.attributes[a])})
                </option>
              ))}
            </Select>
            {attribute ? dieSelect(state.attributes[attribute], 0) : null}
          </>
        ) : null}

        {kind === "skill_one" ? skillSelect(0) : null}
        {kind === "skill_two" ? [skillSelect(0), skillSelect(1)] : null}

        {kind === "new_skill" ? (
          <Select
            aria-label="New skill"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value as Skill)}
          >
            <option value="">Choose skill…</option>
            {(historical
              ? ownedSkills
              : Object.values(Skill).filter((s) => !state.skills?.[s])
            ).map((skill) => (
              <option key={skill} value={skill}>
                {getSkillName(skill)}
              </option>
            ))}
          </Select>
        ) : null}

        {kind === "buy_off_hindrance" ? (
          <Select
            aria-label="Hindrance"
            value={hindrance}
            onChange={(e) => setHindrance(e.target.value as Hindrance)}
          >
            <option value="">Choose hindrance…</option>
            {Object.keys(state.hindrances ?? {}).map((key) => (
              <option key={key} value={key}>
                {getHindranceDetailByKey(key as Hindrance)?.name ?? key}
              </option>
            ))}
          </Select>
        ) : null}

        <TextInput
          value={note}
          onChange={(e) => setNote(e.target.value)}
          label="Note (optional)"
          placeholder="e.g. Session 14"
        />

        {issues.map((issue) => (
          <TextElement key={issue} style={{ color: Theme.Error[300] }}>
            ⚠ {issue}
          </TextElement>
        ))}

        <FlexRow>
          <Button negative text="Cancel" onClick={onClose} />
          <Button
            text={issues.length ? "Add anyway" : "Add"}
            disabled={!choice}
            onClick={() => {
              if (!choice) return;
              onSubmit(choice, note);
              onClose();
            }}
          />
        </FlexRow>
      </ModalContents>
    </Modal>
  );
};
