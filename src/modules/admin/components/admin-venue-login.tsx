"use client";

import { useState, type FormEvent } from "react";

import { useToast } from "@/shared/components/dashboard/toast";
import type { ApiError } from "@/shared/lib/api-client";
import { Button } from "@/shared/components/ui/button";

import { adminContent } from "../content";
import { adminApi, type AdminVenueLogin } from "../lib/api";
import { formatDateTime } from "./admin-ui";
import { useAdminAction } from "./use-admin-action";
import { useCan } from "./use-can";
import { Fact, Facts, VenueCard } from "./venue-card";

const copy = adminContent.venue.login;

/** The venue's logins; for people who can edit venues, the ways to help its owner get in. */
export function OwnerLoginCard({
  venueCode,
  logins,
  onChanged,
}: {
  venueCode: string;
  logins: AdminVenueLogin[];
  onChanged: () => void;
}) {
  const canHelp = useCan()("venues", "edit");
  // The API helps the first owner; a venue has one login today.
  const owner = logins.find((login) => login.role === "owner");
  return (
    <VenueCard title={copy.title}>
      {logins.length === 0 && <p className="text-sm text-muted">{copy.none}</p>}
      {logins.map((login) => (
        <Facts key={login.email}>
          <Fact label={copy.name}>{login.name}</Fact>
          <Fact label={copy.email}>{login.email}</Fact>
          <Fact label={copy.phone}>{copy.phoneEnding(login.phone_last_4)}</Fact>
          <Fact label={copy.status}>
            {copy.statusLabel[login.status] ?? login.status}
          </Fact>
          <Fact label={copy.passwordSet}>
            {login.password_set
              ? adminContent.venue.yes
              : adminContent.venue.no}
          </Fact>
          <Fact label={copy.lastLogin}>
            {login.last_login_at
              ? formatDateTime(login.last_login_at)
              : copy.never}
          </Fact>
        </Facts>
      ))}
      {canHelp && owner && (
        <OwnerHelp venueCode={venueCode} owner={owner} onChanged={onChanged} />
      )}
    </VenueCard>
  );
}

const helpError = (error: ApiError) =>
  error.code === "admin.venue_login_disabled" ? copy.turnedOff : undefined;

function OwnerHelp({
  venueCode,
  owner,
  onChanged,
}: {
  venueCode: string;
  owner: AdminVenueLogin;
  onChanged: () => void;
}) {
  const toast = useToast();
  const action = useAdminAction(helpError);
  const [fixingEmail, setFixingEmail] = useState(false);

  const help = (question: string, call: () => Promise<string>) => {
    if (!window.confirm(question)) return;
    void action.run(async () => toast(await call()));
  };

  return (
    <div className="grid gap-3 border-t border-line pt-4">
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          disabled={action.busy}
          onClick={() =>
            help(
              copy.confirmSendLink(owner.email),
              async () => (await adminApi.sendOwnerLink(venueCode)).message,
            )
          }
        >
          {copy.sendLink}
        </Button>
        <Button
          size="sm"
          aria-expanded={fixingEmail}
          disabled={action.busy}
          onClick={() => setFixingEmail(!fixingEmail)}
        >
          {copy.fixEmail}
        </Button>
        <Button
          size="sm"
          disabled={action.busy}
          onClick={() =>
            help(
              copy.confirmSignOut(owner.name),
              async () => (await adminApi.signOwnerOut(venueCode)).message,
            )
          }
        >
          {copy.signOut}
        </Button>
      </div>
      {fixingEmail && (
        <FixEmailForm
          venueCode={venueCode}
          onCancel={() => setFixingEmail(false)}
          onDone={(message) => {
            setFixingEmail(false);
            toast(message);
            onChanged();
          }}
        />
      )}
      <div className="grid justify-items-start gap-1">
        <Button
          size="sm"
          aria-describedby="unblock-help"
          disabled={action.busy}
          onClick={() =>
            help(copy.confirmUnblock(owner.name), async () => {
              const { data } = await adminApi.unblockOwner(venueCode);
              return data?.was_blocked ? copy.unblocked : copy.wasNotBlocked;
            })
          }
        >
          {copy.unblock}
        </Button>
        <p id="unblock-help" className="text-xs text-muted">
          {copy.unblockHelp}
        </p>
      </div>
      {action.message && (
        <p role="alert" className="text-sm font-semibold">
          {action.message}
        </p>
      )}
    </div>
  );
}

/** Like the API's own check: the emailed link is the real proof. */
const isEmail = (value: string) => /^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(value);

const emailErrors: Record<string, string> = {
  "admin.venue_login_disabled": copy.turnedOff,
  "auth.email_taken": copy.emailTaken,
  "auth.email_unchanged": copy.emailUnchanged,
  "auth.email_not_allowed": copy.emailNotAllowed,
};

const emailError = (error: ApiError) =>
  emailErrors[error.code] ??
  (error.status === 422 ? copy.emailInvalid : undefined);

/** The warning in the form is the question; its button is the answer. */
function FixEmailForm({
  venueCode,
  onCancel,
  onDone,
}: {
  venueCode: string;
  onCancel: () => void;
  onDone: (message: string) => void;
}) {
  const [email, setEmail] = useState("");
  const [invalid, setInvalid] = useState(false);
  const action = useAdminAction(emailError);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const address = email.trim();
    setInvalid(!isEmail(address));
    if (!isEmail(address)) return;
    void action.run(async () =>
      onDone((await adminApi.changeOwnerEmail(venueCode, address)).message),
    );
  };
  const message = invalid ? copy.emailInvalid : action.message;

  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid gap-3 rounded-xl border border-line p-4 text-sm"
    >
      <p id="fix-email-warning">{copy.fixEmailWarning}</p>
      <label className="grid gap-1">
        <span className="text-muted">{copy.newEmail}</span>
        <input
          type="email"
          // The owner's address, not one this browser remembers.
          autoComplete="off"
          autoFocus
          maxLength={120}
          value={email}
          aria-invalid={message ? true : undefined}
          aria-describedby="fix-email-warning"
          onChange={(event) => {
            setEmail(event.target.value);
            setInvalid(false);
          }}
          className="min-h-10 rounded-xl border border-line bg-background px-3"
        />
      </label>
      {message && (
        <p role="alert" className="font-semibold">
          {message}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" type="submit" variant="danger" disabled={action.busy}>
          {copy.saveEmail}
        </Button>
        <Button size="sm" disabled={action.busy} onClick={onCancel}>
          {copy.cancel}
        </Button>
      </div>
    </form>
  );
}
