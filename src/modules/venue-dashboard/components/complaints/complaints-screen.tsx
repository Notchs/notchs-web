"use client";

import { useRef, useState } from "react";

import { cn } from "@/shared/lib/cn";

import { content, pageTitles } from "../../content";
import { useAction } from "../../hooks/use-action";
import { useComplaints } from "../../hooks/use-venue-data";
import { venueData } from "../../services/venue-data.service";
import type { Complaint, ComplaintsResponse } from "../../types";
import { VenuePage } from "../shell/venue-page";
import { Badge } from "@/shared/components/dashboard/badges";
import { Button } from "@/shared/components/dashboard/button";
import {
  Card,
  Grid,
  Overline,
  SideGrid,
} from "@/shared/components/dashboard/card";
import {
  CheckboxField,
  Chip,
  SelectField,
  TextAreaField,
  TextField,
} from "@/shared/components/dashboard/controls";
import { Icon } from "@/shared/components/dashboard/icon";
import { QueryBoundary } from "../ui/query-boundary";

const copy = content.complaints;

/** This moment in India, as a datetime-local field wants it. */
const istNow = () =>
  new Date().toLocaleString("sv-SE", { timeZone: "Asia/Kolkata" }).slice(0, 16);

export function ComplaintsScreen() {
  const query = useComplaints();
  return (
    <VenuePage
      example
      title={pageTitles.complaints}
      scenarioPage="complaints"
      actions={
        <span className="text-sm text-muted max-wide:hidden">
          {copy.replyTime}
        </span>
      }
    >
      <QueryBoundary query={query}>
        {(data) => (
          <SideGrid side="left" width="400px">
            <ComplaintForm data={data} onSent={query.refresh} />
            <section
              aria-label={copy.listTitle}
              className="flex min-w-0 flex-col gap-3"
            >
              <h2 className="m-0 text-base font-semibold">{copy.listTitle}</h2>
              {data.complaints.length === 0 && (
                <span className="text-sm text-muted">{copy.empty}</span>
              )}
              {data.complaints.map((complaint) => (
                <ComplaintCard key={complaint.id} complaint={complaint} />
              ))}
            </section>
          </SideGrid>
        )}
      </QueryBoundary>
    </VenuePage>
  );
}

function ComplaintForm({
  data,
  onSent,
}: {
  data: ComplaintsResponse;
  onSent: () => void;
}) {
  const { run, isBusy } = useAction();
  const picker = useRef<HTMLInputElement>(null);
  const [type, setType] = useState("");
  const [linkedTo, setLinkedTo] = useState("");
  const [when, setWhen] = useState(istNow);
  const [text, setText] = useState("");
  const [urgent, setUrgent] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  const [tried, setTried] = useState(false);

  const submit = async () => {
    setTried(true);
    if (!type || !text.trim()) return;
    const sent = await run(
      () =>
        venueData.submitComplaint({
          type,
          linkedTo,
          when,
          text: text.trim(),
          urgent,
          photos,
        }),
      copy.submitted,
    );
    if (!sent) return;
    setTried(false);
    setType("");
    setLinkedTo("");
    setWhen(istNow());
    setText("");
    setUrgent(false);
    setPhotos([]);
    onSent();
  };

  return (
    <Card className="self-start p-5">
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <div className="flex flex-col gap-1">
          <h2 className="m-0 text-lg font-semibold">{copy.formTitle}</h2>
          <span className="text-sm text-muted">{copy.formIntro}</span>
        </div>
        <fieldset className="m-0 border-0 p-0">
          <legend className="mb-2 text-sm font-semibold">
            {copy.typeTitle}
          </legend>
          <div className="flex flex-wrap gap-2">
            {copy.types.map((option) => (
              <Chip
                key={option}
                selected={type === option}
                className="h-10 px-3 font-semibold"
                onClick={() => setType(option)}
              >
                {option}
              </Chip>
            ))}
          </div>
          {tried && !type && (
            <span
              role="alert"
              className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-unnotched"
            >
              <Icon name="alert" size={14} />
              {copy.typeError}
            </span>
          )}
        </fieldset>
        <Grid columns={2} className="gap-3 wide:grid-cols-1">
          <SelectField
            label={copy.linkedTo}
            aside={content.common.optional}
            options={[{ value: "", label: copy.nothing }, ...data.linkOptions]}
            value={linkedTo}
            onChange={(event) => setLinkedTo(event.target.value)}
          />
          <TextField
            label={copy.when}
            type="datetime-local"
            value={when}
            onChange={(event) => setWhen(event.target.value)}
          />
        </Grid>
        <TextAreaField
          label={copy.text}
          aside={`${text.length} / ${copy.textLimit}`}
          placeholder={copy.textPlaceholder}
          error={tried && !text.trim() ? copy.textError : undefined}
          rows={5}
          maxLength={copy.textLimit}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={picker}
            type="file"
            accept="image/*"
            multiple
            aria-label={copy.addPhoto}
            className="hidden"
            onChange={(event) => {
              const added = [...(event.target.files ?? [])].filter((file) =>
                file.type.startsWith("image/"),
              );
              setPhotos((current) =>
                [...current, ...added].slice(0, copy.photoLimit),
              );
              event.target.value = "";
            }}
          />
          <Button
            size="sm"
            icon="camera"
            className="text-sm"
            disabled={photos.length >= copy.photoLimit}
            onClick={() => picker.current?.click()}
          >
            {copy.addPhoto}
          </Button>
          <span className="text-[13px] text-muted">{copy.photoHint}</span>
        </div>
        {photos.length > 0 && (
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {photos.map((photo, index) => (
              <li
                key={`${photo.name}-${index}`}
                className="flex max-w-full items-center gap-1.5 rounded-lg bg-block py-1 pr-1 pl-2.5 text-[13px]"
              >
                <span className="truncate">{photo.name}</span>
                <button
                  type="button"
                  aria-label={copy.removePhoto(photo.name)}
                  onClick={() =>
                    setPhotos(photos.filter((_, at) => at !== index))
                  }
                  className="grid size-7 flex-none cursor-pointer place-items-center rounded-md hover:bg-ink/5"
                >
                  <Icon name="x" size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <CheckboxField
          label={copy.urgent}
          checked={urgent}
          onChange={setUrgent}
        />
        <Button
          type="submit"
          variant="primary"
          disabled={isBusy}
          className="max-sm:w-full sm:self-start"
        >
          {copy.submit}
        </Button>
      </form>
    </Card>
  );
}

function ComplaintCard({ complaint }: { complaint: Complaint }) {
  const reached = copy.steps.indexOf(complaint.status);
  return (
    <Card role="article" className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2.5 text-[13px] text-muted">
        <span className="font-mono">{complaint.id}</span>
        <span className="min-w-0 flex-1">
          {[
            complaint.type,
            complaint.dateLabel,
            complaint.urgent && copy.urgentTag,
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
        <Badge tone={copy.tones[complaint.status]}>{complaint.status}</Badge>
      </div>
      <h3 className="m-0 text-base leading-[1.35] font-semibold wrap-break-word">
        {complaint.title}
      </h3>
      <ol
        aria-label={copy.progressLabel}
        className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0 text-xs"
      >
        {copy.steps.map((step, index) => (
          <li
            key={step}
            aria-current={index === reached ? "step" : undefined}
            className={cn(index <= reached ? "font-bold" : "text-muted")}
          >
            {index > 0 && <span aria-hidden="true">→ </span>}
            {step}
          </li>
        ))}
      </ol>
      {complaint.reply && (
        <div className="flex flex-col gap-1.5 rounded-xl bg-block px-3.5 py-3">
          <Overline className="text-xs">
            {copy.reply(complaint.reply.whenLabel)}
          </Overline>
          <span className="text-sm leading-normal">{complaint.reply.text}</span>
        </div>
      )}
    </Card>
  );
}
