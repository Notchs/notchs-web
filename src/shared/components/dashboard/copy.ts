/**
 * Words the shared dashboard components use themselves (close buttons,
 * loading and error states). Page copy stays in each module's content.ts.
 */
export const dashboardCopy = {
  example: "Example",
  close: "Close",
  retry: "Retry",
  loading: "Loading",
  errorTitle: "Couldn't load your numbers.",
  errorBody:
    "Your visits are safe. This is a connection problem on our side or yours.",
  starsLabel: (value: number) => `${value} out of 5`,
  pager: {
    range: (from: number, to: number, total: number) =>
      `${from}–${to} of ${total}`,
    none: "0 results",
    previous: "Previous page",
    next: "Next page",
  },
} as const;
