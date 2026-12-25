"use client";

import { useRef, type ReactNode } from "react";

import { content } from "../../content";
import { useAction } from "../../hooks/use-action";
import { useToast } from "@/shared/components/dashboard/toast";
import {
  copyText,
  downloadElementPng,
  openWhatsApp,
  shareElementPng,
} from "../../lib/browser-actions";
import { Button } from "@/shared/components/dashboard/button";

const copy = content.visits.card;
/** Instagram's width for posts and stories; the height follows the card. */
const PNG_WIDTH = 1080;

/** A shareable card beside its text, with working share and download. */
export function ShareablePanel({
  art,
  artNote,
  intro,
  footer,
  filename,
  shareTitle,
  shareBody,
}: {
  art: ReactNode;
  artNote?: string;
  intro: ReactNode;
  footer?: ReactNode;
  filename: string;
  shareTitle: string;
  shareBody: string;
}) {
  const toast = useToast();
  const { run, isBusy } = useAction();
  const artRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex flex-wrap items-start gap-5 sm:gap-8">
      <div className="flex max-w-full flex-col items-center gap-3 max-sm:w-full">
        <div
          ref={artRef}
          role="group"
          aria-label={copy.previewLabel}
          className="max-w-full"
        >
          {art}
        </div>
        {artNote && <span className="text-[13px] text-muted">{artNote}</span>}
      </div>
      <div className="flex min-w-60 flex-1 flex-col gap-5">
        {intro}
        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="primary"
            disabled={isBusy}
            className="max-sm:w-full"
            onClick={() =>
              run(async () => {
                const element = artRef.current;
                if (!element) return;
                const shared = await shareElementPng(
                  element,
                  filename,
                  PNG_WIDTH,
                  { title: shareTitle, text: shareBody },
                );
                if (shared) return;
                await downloadElementPng(element, filename, PNG_WIDTH);
                toast(copy.shareFallback);
              })
            }
          >
            {copy.share}
          </Button>
          <Button
            disabled={isBusy}
            onClick={() =>
              run(async () => {
                if (artRef.current) {
                  await downloadElementPng(artRef.current, filename, PNG_WIDTH);
                }
              }, copy.downloaded)
            }
          >
            {copy.download}
          </Button>
          <Button onClick={() => openWhatsApp(shareBody)}>
            {copy.whatsapp}
          </Button>
          <Button
            onClick={async () => {
              const copied = await copyText(shareBody);
              toast(copied ? content.common.copied : content.common.copyFailed);
            }}
          >
            {copy.copyCaption}
          </Button>
        </div>
        {footer}
      </div>
    </div>
  );
}
