"use client";

import { useState } from "react";

import { content } from "../../content";
import { useAction } from "../../hooks/use-action";
import { digitsToNumber } from "../../lib/format";
import { venueData } from "../../services/venue-data.service";
import type { Reward } from "../../types";
import { Button } from "@/shared/components/dashboard/button";
import { Card } from "@/shared/components/dashboard/card";
import {
  SelectField,
  TextAreaField,
  TextField,
} from "@/shared/components/dashboard/controls";

const copy = content.rewards.form;
const DEFAULT_POINTS = 50;
/** The API's limits: ₹99,999, 9,999 a day, 60 characters with "Free ". */
const MAX_COST_DIGITS = 5;
const MAX_LIMIT_DIGITS = 4;
const MAX_ITEM_LENGTH = 55;

/** The API's choices; anything else would be refused. */
const POINT_CHOICES: readonly number[] = copy.pointsOptions;

/** Asks the Notchs team for a new reward, or again for one they turned down. */
export function SuggestRewardForm({
  from,
  pointsPerVisit,
  onSent,
}: {
  from: Reward | null;
  pointsPerVisit: number;
  onSent: () => void;
}) {
  const { run, isBusy } = useAction();
  // A turned-down reward comes back as it was sent, to edit.
  const [name, setName] = useState(from?.name.replace(/^free /i, "") ?? "");
  const [points, setPoints] = useState(
    from && POINT_CHOICES.includes(from.points) ? from.points : DEFAULT_POINTS,
  );
  const [cost, setCost] = useState<number | null>(from?.cost ?? null);
  const [dailyLimit, setDailyLimit] = useState<number | null>(
    from?.dailyLimit ?? null,
  );
  const [note, setNote] = useState(from?.note ?? "");
  const [tried, setTried] = useState(false);

  const send = async () => {
    setTried(true);
    const item = name.trim();
    if (!item) return;
    const suggestion = {
      name: /^free /i.test(item) ? item : `Free ${item}`,
      points,
      cost,
      // 0 a day means no limit, as an empty box does.
      dailyLimit: dailyLimit || null,
      note: note.trim(),
    };
    const sent = await run(
      () =>
        from
          ? venueData.sendRewardAgain(from.id, suggestion)
          : venueData.suggestReward(suggestion),
      from ? content.rewards.sentAgain : copy.sent,
    );
    if (!sent) return;
    setTried(false);
    setName("");
    setCost(null);
    setDailyLimit(null);
    setNote("");
    onSent();
  };

  return (
    <Card className="p-5">
      <form
        noValidate
        className="flex flex-col gap-3.5"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <div className="flex flex-col gap-1">
          <h2 className="m-0 text-[17px] font-semibold">
            {from ? copy.titleAgain : copy.title}
          </h2>
          <span className="text-sm text-muted">{copy.intro}</span>
        </div>
        <TextField
          label={copy.name}
          placeholder={copy.namePlaceholder}
          error={tried && !name.trim() ? copy.nameError : undefined}
          maxLength={MAX_ITEM_LENGTH}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <div className="grid grid-cols-2 gap-3">
          <SelectField
            label={copy.points}
            options={copy.pointsOptions.map((value) => ({
              value: String(value),
              label: copy.pointsOption(value, value / pointsPerVisit),
            }))}
            value={String(points)}
            onChange={(event) => setPoints(Number(event.target.value))}
          />
          <TextField
            label={copy.cost}
            unit="₹"
            inputMode="numeric"
            placeholder={copy.costPlaceholder}
            value={cost ?? ""}
            onChange={(event) =>
              setCost(digitsToNumber(event.target.value, MAX_COST_DIGITS))
            }
          />
        </div>
        <TextField
          label={copy.limit}
          aside={content.common.optional}
          hint={copy.limitHint}
          inputMode="numeric"
          placeholder={copy.limitPlaceholder}
          value={dailyLimit ?? ""}
          onChange={(event) =>
            setDailyLimit(digitsToNumber(event.target.value, MAX_LIMIT_DIGITS))
          }
        />
        <TextAreaField
          label={copy.note}
          aside={content.common.optional}
          placeholder={copy.notePlaceholder}
          rows={2}
          maxLength={300}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        <Button
          type="submit"
          variant="primary"
          disabled={isBusy}
          className="max-sm:w-full sm:self-start"
        >
          {copy.send}
        </Button>
      </form>
    </Card>
  );
}
