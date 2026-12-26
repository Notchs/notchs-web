"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";

import { userMessage, type ApiError } from "@/shared/lib/api-client";
import { DESCRIPTION_LIMIT, WEEK } from "@/shared/lib/venue-profile";
import type { ApiVenueProfile } from "@/shared/types/venue-profile";
import { Button } from "@/shared/components/ui/button";

import { adminContent } from "../content";
import { adminApi, type AdminVenueDetail } from "../lib/api";
import {
  changesFrom,
  errorsIn,
  toDraft,
  type DayDraft,
  type VenueDraft,
} from "../lib/venue-form";
import { Panel } from "./admin-ui";
import { useAdminAction } from "./use-admin-action";

const copy = adminContent.venue.form;
const labels = adminContent.venue.details;

const describe = (error: ApiError) =>
  error.code === "venues.location_invalid"
    ? copy.locationInvalid
    : userMessage(error, adminContent.actionFailed);

/** The fields the venue edits itself, except its kind of place. */
export function AdminVenueForm({
  profile,
  categoryLabel,
  onSaved,
  onClose,
}: {
  profile: ApiVenueProfile;
  categoryLabel: string;
  onSaved: (venue: AdminVenueDetail) => void;
  onClose: () => void;
}) {
  // What the form opened with: a change is measured against it.
  const [saved] = useState(() => toDraft(profile));
  const [draft, setDraft] = useState(saved);
  const [tried, setTried] = useState(false);
  const action = useAdminAction(describe);

  const update = (change: Partial<VenueDraft>) =>
    setDraft((current) => ({ ...current, ...change }));
  const changes = changesFrom(saved, draft);
  const found = errorsIn(draft, changes);
  const errors = tried ? found : {};
  const hasErrors = Object.keys(found).length > 0;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (hasErrors) return setTried(true);
    if (Object.keys(changes).length === 0) return onClose();
    void action.run(async () =>
      onSaved(await adminApi.updateVenue(profile.venue_code, changes)),
    );
  };

  /** Value, change and error of a plain text field. */
  const text = (
    key: {
      [K in keyof VenueDraft]: VenueDraft[K] extends string ? K : never;
    }[keyof VenueDraft],
  ) => ({
    value: draft[key],
    error: errors[key],
    onChange: (value: string) => update({ [key]: value }),
  });

  return (
    <Panel className="p-5">
      <form onSubmit={submit} noValidate className="grid gap-5">
        <h2 className="text-lg font-semibold">{copy.title}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextBox
            label={labels.name}
            maxLength={120}
            autoFocus
            {...text("name")}
          />
          <div className="grid content-start gap-1 text-sm">
            <span className="text-muted">{labels.category}</span>
            <span className="py-2 font-semibold">{categoryLabel}</span>
            <span className="text-xs text-muted">{copy.categoryLocked}</span>
          </div>
        </div>
        <TextBox label={labels.tagline} maxLength={160} {...text("tagline")} />
        <TextBox
          label={labels.description}
          hint={`${draft.full_description.trim().length} / ${DESCRIPTION_LIMIT}`}
          rows={3}
          {...text("full_description")}
        />
        <TextBox
          label={labels.address}
          maxLength={300}
          rows={2}
          {...text("address")}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextBox
            label={labels.landmark}
            maxLength={120}
            {...text("landmark")}
          />
          <Field
            label={adminContent.venue.location.area}
            error={errors.area_id}
          >
            {(field) => (
              <select
                {...field}
                value={draft.area_id}
                onChange={(event) => update({ area_id: event.target.value })}
              >
                <option value="">{copy.chooseArea}</option>
                {profile.area_options.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.name}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <TextBox
            label={labels.phone}
            type="tel"
            maxLength={20}
            {...text("contact_phone")}
          />
          <TextBox
            label={labels.instagram}
            hint={copy.instagramHint}
            {...text("instagram_handle")}
          />
          <TextBox
            label={labels.menu}
            type="url"
            maxLength={300}
            {...text("menu_url")}
          />
          <TextBox
            label={labels.website}
            type="url"
            maxLength={300}
            {...text("website_url")}
          />
        </div>

        <HoursFields
          week={draft.opening_hours}
          error={errors.opening_hours}
          onChange={(opening_hours) => update({ opening_hours })}
        />

        <fieldset className="grid gap-2 text-sm">
          <legend className="mb-1 text-muted">{labels.amenities}</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            {profile.amenity_options.map((amenity) => (
              <CheckBox
                key={amenity}
                label={amenity}
                checked={draft.amenities.includes(amenity)}
                onChange={(checked) =>
                  update({
                    amenities: checked
                      ? [...draft.amenities, amenity]
                      : draft.amenities.filter((item) => item !== amenity),
                  })
                }
              />
            ))}
          </div>
        </fieldset>
        <CheckBox
          label={copy.discover}
          checked={draft.visible_on_discover}
          onChange={(visible_on_discover) => update({ visible_on_discover })}
        />

        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm" type="submit" variant="dark" disabled={action.busy}>
            {action.busy ? copy.saving : copy.save}
          </Button>
          <Button size="sm" disabled={action.busy} onClick={onClose}>
            {copy.cancel}
          </Button>
          <p role="alert" className="text-sm font-semibold">
            {tried && hasErrors ? copy.fixFirst : action.message}
          </p>
        </div>
      </form>
    </Panel>
  );
}

const inputStyles =
  "min-h-10 w-full rounded-xl border border-line bg-background px-3 py-2 aria-invalid:border-unnotched";

/** A label, its input, and the error or hint read out with it. */
function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: (field: {
    id: string;
    className: string;
    "aria-invalid": true | undefined;
    "aria-describedby": string | undefined;
  }) => ReactNode;
}) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className="grid content-start gap-1 text-sm">
      <label htmlFor={id} className="text-muted">
        {label}
      </label>
      {children({
        id,
        className: inputStyles,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": note ? `${id}-note` : undefined,
      })}
      {note && (
        <span
          id={`${id}-note`}
          className={
            error ? "font-semibold text-unnotched" : "text-xs text-muted"
          }
        >
          {note}
        </span>
      )}
    </div>
  );
}

function TextBox({
  label,
  hint,
  error,
  value,
  onChange,
  rows,
  ...props
}: {
  label: string;
  hint?: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
  /** More than one line. */
  rows?: number;
  type?: "text" | "url" | "tel";
  maxLength?: number;
  autoFocus?: boolean;
}) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(field) =>
        rows ? (
          <textarea
            {...field}
            rows={rows}
            maxLength={props.maxLength}
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
        ) : (
          <input
            {...field}
            {...props}
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
        )
      }
    </Field>
  );
}

function CheckBox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 cursor-pointer"
      />
      {label}
    </label>
  );
}

/** Each day on its own, so fixing one keeps the others as the venue set them. */
function HoursFields({
  week,
  error,
  onChange,
}: {
  week: DayDraft[];
  error?: string;
  onChange: (week: DayDraft[]) => void;
}) {
  const set = (index: number, change: Partial<DayDraft>) =>
    onChange(week.map((day, i) => (i === index ? { ...day, ...change } : day)));
  return (
    <fieldset className="grid gap-1 text-sm">
      <legend className="mb-1 text-muted">{copy.hours}</legend>
      {WEEK.map((key, index) => {
        const day = week[index];
        const name = adminContent.venue.days[key];
        return (
          <div
            key={key}
            className="flex min-h-11 flex-wrap items-center gap-x-3"
          >
            <span className="w-16">
              <CheckBox
                label={name}
                checked={day.open}
                onChange={(open) => set(index, { open })}
              />
            </span>
            {day.open ? (
              <>
                <TimeBox
                  label={copy.opens(name)}
                  value={day.opens}
                  onChange={(opens) => set(index, { opens })}
                />
                <span className="text-muted">{copy.to}</span>
                <TimeBox
                  label={copy.closes(name)}
                  value={day.closes}
                  onChange={(closes) => set(index, { closes })}
                />
                {day.later.length > 0 && (
                  <span className="text-muted">
                    {copy.also(
                      day.later.map((range) => range.join("–")).join(", "),
                    )}
                  </span>
                )}
              </>
            ) : (
              <span className="text-muted">{labels.dayClosed}</span>
            )}
          </div>
        );
      })}
      {error && <span className="font-semibold text-unnotched">{error}</span>}
    </fieldset>
  );
}

function TimeBox({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <input
      type="time"
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="min-h-10 rounded-xl border border-line bg-background px-3"
    />
  );
}
