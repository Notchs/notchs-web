"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { venueRoutes } from "@/config/routes";

import { Button } from "@/shared/components/dashboard/button";
import { Modal } from "@/shared/components/dashboard/modal";
import { content } from "../content";
import { profileErrors, type ProfileField } from "../lib/venue-profile";
import { isRefused } from "../services/api.provider";
import { venueData } from "../services/venue-data.service";
import type { PublicStats, VenueProfile, VenueProfileResponse } from "../types";
import { useToast } from "@/shared/components/dashboard/toast";
import { useCan } from "./use-can";
import { useVenueQuery } from "./use-venue-query";

const EDITOR_PATHS: readonly string[] = [
  venueRoutes.profile,
  venueRoutes.content,
];

type DraftState = {
  isLoading: boolean;
  error: unknown;
  retry: () => void;
  options: VenueProfileResponse | undefined;
  stats: PublicStats | undefined;
  /** The edited profile, or the saved one when nothing has changed. */
  profile: VenueProfile | undefined;
  errors: Partial<Record<ProfileField, string>>;
  isDirty: boolean;
  needsReview: boolean;
  isPublishing: boolean;
  update: (changes: Partial<VenueProfile>) => void;
  discard: () => void;
  /** Saves the draft; true once it is saved (or there was nothing to save). */
  publish: () => Promise<boolean>;
  /** True when leaving must wait for the unsaved-changes question. */
  holdNavigation: (href: string) => boolean;
  /** Loads the profile the first time a screen needs it. */
  open: () => void;
};

const DraftContext = createContext<DraftState | null>(null);

/**
 * Venue page edits, shared by Edit venue page and Venue profile so one draft
 * spans both, with a guard against leaving before publishing. It wraps every
 * page, so the profile loads only once a screen that shows it opens.
 */
export function VenueDraftProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const toast = useToast();
  const [isOpened, setIsOpened] = useState(false);
  const open = useCallback(() => setIsOpened(true), []);
  const canView = useCan()("profile", "view");
  const query = useVenueQuery(
    isOpened && canView ? venueData.getVenueProfile : null,
  );
  const [savedOverride, setSavedOverride] = useState<VenueProfile | null>(null);
  const [draft, setDraft] = useState<VenueProfile | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [leavingTo, setLeavingTo] = useState<string | null>(null);

  const saved = savedOverride ?? query.data?.profile;
  const profile = draft ?? saved;
  const isDirty =
    draft !== null && JSON.stringify(draft) !== JSON.stringify(saved);
  // Only a change of kind of place waits for the Notchs team; names save at once.
  const needsReview = isDirty && draft.category !== saved?.category;

  const update = useCallback(
    (changes: Partial<VenueProfile>) => {
      if (!saved) return;
      setDraft((current) => ({ ...(current ?? saved), ...changes }));
    },
    [saved],
  );

  const discard = useCallback(() => setDraft(null), []);

  const publish = useCallback(async () => {
    if (!draft || !isDirty) return true;
    if (isPublishing) return false;
    setIsPublishing(true);
    try {
      await venueData.saveVenueProfile(draft);
      setSavedOverride(draft);
      setDraft(null);
      toast(
        needsReview
          ? content.venuePage.toastReview
          : content.venuePage.toastPublished,
      );
      return true;
    } catch (error) {
      if (!isRefused(error)) toast(content.common.actionFailed);
      return false;
    } finally {
      setIsPublishing(false);
    }
  }, [draft, isDirty, isPublishing, needsReview, toast]);

  const holdNavigation = useCallback(
    (href: string) => {
      if (!isDirty || EDITOR_PATHS.includes(href)) return false;
      setLeavingTo(href);
      return true;
    },
    [isDirty],
  );

  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const value = useMemo<DraftState>(
    () => ({
      isLoading: query.isLoading,
      error: query.error,
      retry: query.refresh,
      options: query.data,
      stats: query.data?.stats,
      profile,
      // Only once the owner edits: a new venue has no address yet, and a red
      // error on first opening the page looks like something broke.
      errors: profile && isDirty ? profileErrors(profile) : {},
      isDirty,
      needsReview,
      isPublishing,
      update,
      discard,
      publish,
      holdNavigation,
      open,
    }),
    [
      query.isLoading,
      query.error,
      query.refresh,
      query.data,
      profile,
      isDirty,
      needsReview,
      isPublishing,
      update,
      discard,
      publish,
      holdNavigation,
      open,
    ],
  );

  return (
    <DraftContext.Provider value={value}>
      {children}
      {leavingTo && (
        <Modal
          title={content.venuePage.leaveTitle}
          icon="alert"
          danger
          onClose={() => setLeavingTo(null)}
          actions={
            <>
              <Button onClick={() => setLeavingTo(null)}>
                {content.venuePage.keepEditing}
              </Button>
              <Button
                variant="dangerSolid"
                onClick={() => {
                  setDraft(null);
                  setLeavingTo(null);
                  router.push(leavingTo);
                }}
              >
                {content.venuePage.discardLeave}
              </Button>
            </>
          }
        >
          <p className="m-0 text-muted">{content.venuePage.leaveBody}</p>
        </Modal>
      )}
    </DraftContext.Provider>
  );
}

function useDraftContext() {
  const context = useContext(DraftContext);
  if (!context) throw new Error("useVenueDraft needs VenueDraftProvider");
  return context;
}

/** The venue's profile and its unpublished edits, for screens that show it. */
export function useVenueDraft() {
  const context = useDraftContext();
  const { open } = context;
  useEffect(open, [open]);
  return context;
}

/** Only the unsaved-edits question, for links on every page: loads nothing. */
export const useDraftGuard = () => useDraftContext().holdNavigation;
