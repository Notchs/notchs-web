"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { venueRoutes } from "@/config/routes";
import { cn } from "@/shared/lib/cn";

import { content, pageTitles, VENUE_CATEGORIES } from "../../content";
import { useVenueDraft } from "../../hooks/use-venue-draft";
import { cityOptions, countryOptions, stateOptions } from "../../lib/locations";
import {
  openDays,
  openingTimes,
  PENDING_FIELDS,
  PROFILE_STEPS,
  profileErrors,
  VENUE_PAGE_LIMITS,
  type ProfileField,
} from "../../lib/venue-profile";
import type { VenueProfile, VenueProfileResponse } from "../../types";
import { VenuePage } from "../shell/venue-page";
import { Button } from "@/shared/components/dashboard/button";
import { Card, Grid, SectionHead } from "@/shared/components/dashboard/card";
import {
  Chip,
  SelectField,
  TextAreaField,
  TextField,
  Toggle,
} from "@/shared/components/dashboard/controls";
import { Icon } from "@/shared/components/dashboard/icon";
import {
  Banner,
  ErrorState,
  PageSkeleton,
} from "@/shared/components/dashboard/states";
import { SectionLink } from "../ui/section-link";

const copy = content.venuePage.form;
type Errors = Partial<Record<ProfileField, string>>;

/** The venue profile, in three steps: basics, location, social and business. */
export function ContentScreen() {
  const { profile, options, error, retry } = useVenueDraft();
  return (
    <VenuePage
      title={pageTitles.content}
      scenarioPage="venue-page"
      actions={
        <span className="max-sm:hidden">
          <SectionLink size="sm" icon="eye" href={venueRoutes.profile}>
            {copy.viewPublic}
          </SectionLink>
        </span>
      }
    >
      {error ? (
        <ErrorState onRetry={retry} />
      ) : !profile || !options ? (
        <PageSkeleton />
      ) : (
        <ProfileForm profile={profile} options={options} />
      )}
    </VenuePage>
  );
}

function ProfileForm({
  profile,
  options,
}: {
  profile: VenueProfile;
  options: VenueProfileResponse;
}) {
  const router = useRouter();
  const { isDirty, needsReview, isPublishing, publish } = useVenueDraft();
  const [step, setStep] = useState(0);
  /** Set by Next on a step with mistakes, so its errors show. */
  const [tried, setTried] = useState(false);
  const allErrors = profileErrors(profile);
  const showErrors = isDirty || tried;
  const errors: Errors = showErrors ? allErrors : {};
  const errorsOn = (index: number) =>
    PROFILE_STEPS[index].filter((field) => allErrors[field]).length;
  const last = step === copy.steps.length - 1;

  /** Saves what changed, then opens the next step (or the profile after the last). */
  const saveAndNext = async () => {
    if (errorsOn(step)) {
      setTried(true);
      return;
    }
    if (!(await publish())) return;
    setTried(false);
    if (last) router.push(venueRoutes.profile);
    else setStep(step + 1);
  };

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {PENDING_FIELDS.size > 0 && (
        <Banner
          tone="info"
          icon="info"
          title={copy.soonTitle}
          body={copy.soonBody}
        />
      )}

      <ol
        aria-label={copy.stepsLabel}
        className="m-0 grid list-none gap-2 p-0 sm:grid-cols-3"
      >
        {copy.steps.map((item, index) => {
          const count = showErrors ? errorsOn(index) : 0;
          const current = index === step;
          return (
            <li key={item.title}>
              <button
                type="button"
                aria-current={current ? "step" : undefined}
                onClick={() => setStep(index)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-3 rounded-xl border border-line bg-card p-3 text-left transition-colors duration-150 hover:bg-block",
                  current && "border-ink shadow-[inset_0_0_0_1px_var(--ink)]",
                )}
              >
                <span
                  className={cn(
                    "grid size-8 flex-none place-items-center rounded-lg font-display text-sm",
                    current ? "bg-ink text-volt" : "bg-block text-ink",
                  )}
                >
                  {index + 1}
                </span>
                <span className="flex min-w-0 flex-col">
                  <b className="truncate text-sm">{item.title}</b>
                  <span
                    className={cn(
                      "truncate text-xs",
                      count ? "font-semibold text-unnotched" : "text-muted",
                    )}
                  >
                    {count ? copy.stepErrors(count) : item.note}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {step === 0 && (
        <BasicsStep profile={profile} options={options} errors={errors} />
      )}
      {step === 1 && (
        <LocationStep profile={profile} options={options} errors={errors} />
      )}
      {step === 2 && <SocialStep profile={profile} errors={errors} />}

      <div className="flex items-center gap-3">
        {step > 0 && (
          <Button icon="arrowL" onClick={() => setStep(step - 1)}>
            {copy.back}
          </Button>
        )}
        <span className="flex-1 text-[13px] text-muted">
          {needsReview && copy.review}
        </span>
        <Button
          variant="dark"
          iconRight={last ? undefined : "arrowR"}
          disabled={isPublishing}
          onClick={saveAndNext}
        >
          {isPublishing ? copy.saving : last ? copy.save : copy.saveNext}
        </Button>
      </div>
    </div>
  );
}

/** "Required", "Optional" or, for what the API can't store yet, "Soon". */
function aside(field: ProfileField, required: boolean) {
  if (PENDING_FIELDS.has(field)) return copy.soon;
  return required ? copy.required : copy.optional;
}

/** The value always appears among the options, even an unlisted one. */
const withValue = (list: readonly string[], value: string) =>
  value && !list.includes(value) ? [value, ...list] : list;

function BasicsStep({
  profile,
  options,
  errors,
}: {
  profile: VenueProfile;
  options: VenueProfileResponse;
  errors: Errors;
}) {
  const { update } = useVenueDraft();
  return (
    <Card className="gap-4">
      <SectionHead title={copy.steps[0].title} />
      <Grid columns={2}>
        <TextField
          label={copy.name}
          aside={aside("name", true)}
          error={errors.name}
          value={profile.name}
          autoComplete="organization"
          onChange={(event) => update({ name: event.target.value })}
        />
        <SelectField
          label={copy.category}
          aside={aside("category", true)}
          error={errors.category}
          options={[
            { value: "", label: copy.chooseCategory },
            ...withValue(VENUE_CATEGORIES, profile.category),
          ]}
          value={profile.category}
          disabled={!options.categoryEditable}
          hint={options.categoryEditable ? undefined : copy.categoryLocked}
          onChange={(event) => update({ category: event.target.value })}
        />
      </Grid>
      <TextAreaField
        label={copy.description}
        aside={`${profile.description.length} / ${VENUE_PAGE_LIMITS.description}`}
        error={errors.description}
        rows={3}
        placeholder={copy.descriptionPlaceholder}
        value={profile.description}
        onChange={(event) => update({ description: event.target.value })}
      />
      <Grid columns={2}>
        <ImageField
          label={copy.logo}
          field="logo"
          hint={copy.logoHint}
          empty={copy.noLogo}
          error={errors.logo}
          has={profile.hasLogo}
          square
          onChange={(hasLogo) => update({ hasLogo })}
        >
          {(profile.name || "?")[0]}
        </ImageField>
        <ImageField
          label={copy.cover}
          field="cover"
          hint={copy.coverHint}
          empty={copy.noCover}
          error={errors.cover}
          has={profile.hasCover}
          onChange={(hasCover) => update({ hasCover })}
        />
      </Grid>
      <TextField
        label={copy.phone}
        aside={aside("phone", true)}
        hint={copy.phoneHint}
        error={errors.phone}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        value={profile.phone}
        onChange={(event) => update({ phone: event.target.value })}
      />
    </Card>
  );
}

/**
 * Logo and cover. Files aren't stored yet, so on example data the buttons
 * only switch the picture on and off; on real data they show "Soon".
 */
function ImageField({
  label,
  field,
  hint,
  empty,
  error,
  has,
  square = false,
  onChange,
  children,
}: {
  label: string;
  field: ProfileField;
  hint: string;
  empty: string;
  error?: string;
  has: boolean;
  square?: boolean;
  onChange: (has: boolean) => void;
  children?: ReactNode;
}) {
  const pending = PENDING_FIELDS.has(field);
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="flex justify-between gap-2 text-sm font-semibold">
        {label}
        <small className="font-normal text-muted">{aside(field, true)}</small>
      </span>
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "grid h-18 flex-none place-items-center overflow-hidden rounded-[10px]",
            square ? "w-18" : "w-32",
            has
              ? square
                ? "bg-ink font-display text-[26px] text-paper"
                : "bg-[repeating-linear-gradient(120deg,#2a2a33_0_18px,#24242c_18px_36px)]"
              : "border-[1.5px] border-dashed border-ink/16 bg-block text-muted",
            error && "border-unnotched",
          )}
        >
          {has ? children : <Icon name="camera" size={22} />}
          <span className="sr-only">{has ? label : empty}</span>
        </span>
        <span className="flex min-w-0 flex-col items-start gap-1.5">
          <Button
            size="sm"
            icon={has ? "trash" : "upload"}
            disabled={pending}
            onClick={() => onChange(!has)}
          >
            {has ? copy.remove : copy.upload}
          </Button>
          <span className="text-[13px] text-muted">{hint}</span>
        </span>
      </div>
      {error && (
        <span className="flex items-center gap-1.5 text-sm font-semibold text-unnotched">
          <Icon name="alert" size={14} />
          {error}
        </span>
      )}
    </div>
  );
}

function LocationStep({
  profile,
  options,
  errors,
}: {
  profile: VenueProfile;
  options: VenueProfileResponse;
  errors: Errors;
}) {
  const { update } = useVenueDraft();
  const choose = { value: "", label: copy.choose };
  return (
    <Card className="gap-4">
      <SectionHead title={copy.steps[1].title} />
      <Grid columns={3}>
        <SelectField
          label={copy.country}
          aside={aside("country", true)}
          error={errors.country}
          disabled={PENDING_FIELDS.has("country")}
          options={[choose, ...withValue(countryOptions(), profile.country)]}
          value={profile.country}
          onChange={(event) =>
            update({ country: event.target.value, state: "", city: "" })
          }
        />
        <SelectField
          label={copy.state}
          aside={aside("state", true)}
          error={errors.state}
          disabled={PENDING_FIELDS.has("state") || !profile.country}
          options={[
            choose,
            ...withValue(stateOptions(profile.country), profile.state),
          ]}
          value={profile.state}
          onChange={(event) => update({ state: event.target.value, city: "" })}
        />
        <SelectField
          label={copy.city}
          aside={aside("city", true)}
          error={errors.city}
          disabled={PENDING_FIELDS.has("city") || !profile.state}
          hint={PENDING_FIELDS.has("city") ? copy.cityLocked : undefined}
          options={[
            choose,
            ...withValue(
              cityOptions(profile.country, profile.state),
              profile.city,
            ),
          ]}
          value={profile.city}
          onChange={(event) => update({ city: event.target.value })}
        />
      </Grid>
      <Grid columns={2}>
        <TextField
          label={copy.area}
          aside={aside("area", true)}
          error={errors.area}
          placeholder={copy.areaPlaceholder}
          list="venue-area-options"
          value={profile.area}
          onChange={(event) => update({ area: event.target.value })}
        />
        <TextField
          label={copy.pincode}
          aside={aside("pincode", true)}
          error={errors.pincode}
          disabled={PENDING_FIELDS.has("pincode")}
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          value={profile.pincode}
          onChange={(event) =>
            update({ pincode: event.target.value.replace(/\D/g, "") })
          }
        />
      </Grid>
      <datalist id="venue-area-options">
        {options.areaOptions.map((area) => (
          <option key={area} value={area} />
        ))}
      </datalist>
      <TextAreaField
        label={copy.address}
        aside={aside("address", true)}
        error={errors.address}
        rows={2}
        placeholder={copy.addressPlaceholder}
        autoComplete="street-address"
        value={profile.address}
        onChange={(event) => update({ address: event.target.value })}
      />
      <TextField
        label={copy.mapsUrl}
        aside={aside("mapsUrl", false)}
        hint={copy.mapsHint}
        error={errors.mapsUrl}
        disabled={PENDING_FIELDS.has("mapsUrl")}
        type="url"
        placeholder="https://maps.app.goo.gl/…"
        value={profile.mapsUrl}
        onChange={(event) => update({ mapsUrl: event.target.value })}
      />
    </Card>
  );
}

function SocialStep({
  profile,
  errors,
}: {
  profile: VenueProfile;
  errors: Errors;
}) {
  const { update } = useVenueDraft();
  const days = openDays(profile);
  const { opens, closes } = openingTimes(profile);

  /** One time for every day; the chips decide which days are open. */
  const setHours = (changes: {
    opens?: string;
    closes?: string;
    days?: boolean[];
  }) => {
    const open = changes.days ?? days;
    update({
      hours: open.map((isOpen) => ({
        opens: changes.opens ?? opens,
        closes: changes.closes ?? closes,
        closed: !isOpen,
      })),
    });
  };

  return (
    <>
      <Card className="gap-4">
        <SectionHead title={copy.steps[2].title} />
        <Grid columns={2}>
          <TextField
            label={copy.instagram}
            aside={aside("instagram", false)}
            error={errors.instagram}
            type="url"
            placeholder="https://instagram.com/yourvenue"
            value={profile.instagram}
            onChange={(event) => update({ instagram: event.target.value })}
          />
          <TextField
            label={copy.website}
            aside={aside("websiteUrl", false)}
            error={errors.websiteUrl}
            type="url"
            placeholder="https://"
            value={profile.websiteUrl}
            onChange={(event) => update({ websiteUrl: event.target.value })}
          />
          <TextField
            label={copy.email}
            aside={aside("email", false)}
            hint={copy.emailHint}
            error={errors.email}
            disabled={PENDING_FIELDS.has("email")}
            type="email"
            autoComplete="email"
            value={profile.email}
            onChange={(event) => update({ email: event.target.value })}
          />
          <TextField
            label={copy.whatsapp}
            aside={aside("whatsapp", false)}
            error={errors.whatsapp}
            disabled={PENDING_FIELDS.has("whatsapp")}
            type="tel"
            inputMode="tel"
            value={profile.whatsapp}
            onChange={(event) => update({ whatsapp: event.target.value })}
          />
        </Grid>
      </Card>

      <Card className="gap-4">
        <SectionHead title={copy.operatingDays}>
          <span className="text-[13px] text-muted">{copy.timezone}</span>
        </SectionHead>
        <Grid columns={2}>
          <TextField
            label={copy.opens}
            aside={aside("hours", false)}
            type="time"
            value={opens}
            onChange={(event) => setHours({ opens: event.target.value })}
          />
          <TextField
            label={copy.closes}
            aside={aside("hours", false)}
            type="time"
            error={errors.hours}
            value={closes}
            onChange={(event) => setHours({ closes: event.target.value })}
          />
        </Grid>
        <div
          role="group"
          aria-label={copy.operatingDays}
          className="flex flex-wrap gap-2"
        >
          {copy.days.map((day, index) => (
            <Chip
              key={day}
              selected={days[index]}
              onClick={() =>
                setHours({
                  days: days.map((isOpen, i) =>
                    i === index ? !isOpen : isOpen,
                  ),
                })
              }
            >
              {day}
            </Chip>
          ))}
          <Chip
            selected={days.every(Boolean)}
            onClick={() =>
              setHours({ days: days.map(() => !days.every(Boolean)) })
            }
          >
            {copy.everyDay}
          </Chip>
        </div>
      </Card>

      <Card className="flex-row items-center gap-4">
        <span className="min-w-0 flex-1">
          <b className="block">{copy.discover}</b>
          <span className="text-sm text-muted">
            {profile.visibleOnDiscover ? copy.visible : copy.hidden}
          </span>
        </span>
        <Toggle
          label={copy.discover}
          checked={profile.visibleOnDiscover}
          onChange={(visibleOnDiscover) => update({ visibleOnDiscover })}
        />
      </Card>
    </>
  );
}
