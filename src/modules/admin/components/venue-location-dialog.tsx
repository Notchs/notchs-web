"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import { Modal } from "@/shared/components/dashboard/modal";
import { Button } from "@/shared/components/ui/button";

import { adminContent } from "../content";
import { adminApi, type AdminVenue, type VenueLocation } from "../lib/api";
import { useAdminQuery } from "../lib/use-admin-query";
import {
  MAPS_URL_MAX_LENGTH,
  buildLocationRequest,
  explainLocationError,
  googleMapsPinUrl,
  splitCoordinates,
  type LocationDraft,
  type LocationErrors,
  type LocationField,
} from "../lib/venue-location";

const copy = adminContent.venues.location;
const FORM_ID = "venue-location-form";

const inputStyles =
  "min-h-11 w-full rounded-xl border border-line bg-background px-3 aria-invalid:border-unnotched aria-invalid:outline-1 aria-invalid:outline-unnotched";

/**
 * Sets where a venue is, from its Google Maps link (the API reads the pin)
 * or from coordinates, and optionally its area.
 */
export function VenueLocationDialog({
  venue,
  onClose,
  onSaved,
  onVenueGone,
}: {
  venue: AdminVenue;
  onClose: () => void;
  onSaved: (location: VenueLocation) => void;
  /** The venue was deleted meanwhile: the list should load again. */
  onVenueGone: () => void;
}) {
  const [draft, setDraft] = useState<LocationDraft>({
    mode: "link",
    link: "",
    latitude: "",
    longitude: "",
    areaId: "",
  });
  const [cityId, setCityId] = useState("");
  const [errors, setErrors] = useState<LocationErrors>({});
  const [sending, setSending] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const ids = useId();
  // The button that opened the box: read before the box opens and takes focus.
  const [opener] = useState(() =>
    typeof document === "undefined" ? null : document.activeElement,
  );

  // Into the link field once the box is open (React's autoFocus runs while
  // it is still closed), and back to the button that opened it afterwards.
  useEffect(() => {
    const start = requestAnimationFrame(() =>
      form.current?.querySelector<HTMLElement>("input")?.focus(),
    );
    return () => {
      cancelAnimationFrame(start);
      if (opener instanceof HTMLElement) {
        requestAnimationFrame(() => opener.isConnected && opener.focus());
      }
    };
  }, [opener]);

  const cities = useAdminQuery(adminApi.cities);
  const areas = useAdminQuery(
    useCallback(
      () => (cityId ? adminApi.areas(cityId) : Promise.resolve([])),
      [cityId],
    ),
  );

  const update = (change: Partial<LocationDraft>) => {
    setDraft((current) => ({ ...current, ...change }));
    setErrors({});
  };

  /** Moves focus to the first field with a problem, so it is read out. */
  const showErrors = (next: LocationErrors) => {
    setErrors(next);
    requestAnimationFrame(() =>
      form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus(),
    );
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (sending) return;
    const built = buildLocationRequest(draft, copy.messages);
    if ("errors" in built) {
      showErrors(built.errors);
      return;
    }
    setSending(true);
    try {
      onSaved(await adminApi.setVenueLocation(venue.venue_code, built.request));
    } catch (error) {
      const result = explainLocationError(error, copy.messages);
      // What was typed stays: the link is kept even while the coordinates show.
      if (result.switchToCoordinates) update({ mode: "coordinates" });
      if (result.venueGone) onVenueGone();
      showErrors(result.errors);
    } finally {
      setSending(false);
    }
  };

  const errorId = (field: LocationField) => `${ids}-${field}-error`;
  const inputId = (field: LocationField | "city") => `${ids}-${field}`;
  const fieldProps = (field: LocationField) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? errorId(field) : undefined,
  });
  const hasProblems = Object.keys(errors).length > 0;

  return (
    <Modal
      title={copy.title(venue.name)}
      onClose={onClose}
      actions={
        <>
          <Button size="sm" disabled={sending} onClick={onClose}>
            {copy.cancel}
          </Button>
          <Button
            size="sm"
            type="submit"
            form={FORM_ID}
            variant="dark"
            disabled={sending}
            aria-disabled={sending}
          >
            {sending ? copy.saving : copy.save}
          </Button>
        </>
      }
    >
      <form
        id={FORM_ID}
        ref={form}
        noValidate
        onSubmit={submit}
        className="grid gap-4 text-sm"
      >
        <CurrentPosition venue={venue} />

        {draft.mode === "link" ? (
          <Field
            id={inputId("link")}
            label={copy.link}
            hint={copy.linkHint}
            error={errors.link}
            errorId={errorId("link")}
            hintId={`${ids}-link-hint`}
          >
            <input
              id={inputId("link")}
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              maxLength={MAPS_URL_MAX_LENGTH}
              placeholder="https://maps.app.goo.gl/…"
              value={draft.link}
              onChange={(event) => {
                const pasted = splitCoordinates(event.target.value);
                update(
                  pasted
                    ? { mode: "coordinates", link: "", ...pasted }
                    : { link: event.target.value },
                );
              }}
              className={inputStyles}
              {...fieldProps("link")}
              aria-describedby={
                errors.link ? errorId("link") : `${ids}-link-hint`
              }
            />
          </Field>
        ) : (
          <fieldset className="grid gap-3">
            <legend className="sr-only">{copy.useCoordinates}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {(["latitude", "longitude"] as const).map((field) => (
                <Field
                  key={field}
                  id={inputId(field)}
                  label={copy[field]}
                  error={errors[field]}
                  errorId={errorId(field)}
                >
                  <input
                    autoFocus={field === "latitude"}
                    id={inputId(field)}
                    inputMode="text"
                    autoComplete="off"
                    spellCheck={false}
                    required
                    value={draft[field]}
                    onChange={(event) => {
                      const pasted = splitCoordinates(event.target.value);
                      update(pasted ?? { [field]: event.target.value });
                    }}
                    className={`${inputStyles} font-mono`}
                    {...fieldProps(field)}
                  />
                </Field>
              ))}
            </div>
            <p className="text-muted">{copy.coordinatesHint}</p>
          </fieldset>
        )}

        <button
          type="button"
          onClick={() =>
            update({ mode: draft.mode === "link" ? "coordinates" : "link" })
          }
          className="justify-self-start font-semibold underline underline-offset-2"
        >
          {draft.mode === "link" ? copy.useCoordinates : copy.useLink}
        </button>

        <fieldset className="grid gap-3 border-t border-line pt-4">
          <legend className="font-semibold">{copy.areaTitle}</legend>
          <p className="-mt-1 text-muted">{copy.areaHint}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field id={inputId("city")} label={copy.city}>
              <select
                id={inputId("city")}
                value={cityId}
                onChange={(event) => {
                  setCityId(event.target.value);
                  update({ areaId: "" });
                }}
                className={inputStyles}
              >
                <option value="">{copy.chooseCity}</option>
                {(cities.data ?? []).map((city) => (
                  <option key={city.value} value={city.value}>
                    {city.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              id={inputId("area")}
              label={copy.area}
              error={errors.area}
              errorId={errorId("area")}
            >
              <select
                id={inputId("area")}
                value={draft.areaId}
                disabled={!cityId || areas.isLoading}
                onChange={(event) => update({ areaId: event.target.value })}
                className={`${inputStyles} disabled:opacity-60`}
                {...fieldProps("area")}
              >
                <option value="">
                  {cityId && areas.isLoading
                    ? copy.areasLoading
                    : copy.chooseArea}
                </option>
                {(areas.data ?? []).map((area) => (
                  <option key={area.value} value={area.value}>
                    {area.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </fieldset>

        {/* Read out as soon as something is wrong. */}
        <p role="alert" className="font-semibold text-unnotched empty:hidden">
          {errors.form ?? (hasProblems ? copy.problems : "")}
        </p>
      </form>
    </Modal>
  );
}

function CurrentPosition({ venue }: { venue: AdminVenue }) {
  const { latitude, longitude } = venue;
  return (
    <div className="grid gap-1 rounded-xl bg-block px-3.5 py-3">
      <span className="text-muted">{copy.current}</span>
      {latitude && longitude ? (
        <span className="flex flex-wrap items-baseline gap-x-3">
          <span className="font-mono">
            {latitude}, {longitude}
          </span>
          <MapsLink latitude={latitude} longitude={longitude} />
        </span>
      ) : (
        <span>{copy.none}</span>
      )}
    </div>
  );
}

/** Google Maps at the pin, in a new tab. */
export function MapsLink({
  latitude,
  longitude,
}: {
  latitude: string;
  longitude: string;
}) {
  return (
    <a
      href={googleMapsPinUrl(latitude, longitude)}
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold underline underline-offset-2"
    >
      {copy.viewOnMaps}
      <span className="sr-only"> {copy.newTab}</span>
    </a>
  );
}

function Field({
  id,
  label,
  hint,
  hintId,
  error,
  errorId,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  hintId?: string;
  error?: string;
  errorId?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children}
      {hint && !error && (
        <span id={hintId} className="text-muted">
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} className="font-semibold text-unnotched">
          {error}
        </span>
      )}
    </div>
  );
}
