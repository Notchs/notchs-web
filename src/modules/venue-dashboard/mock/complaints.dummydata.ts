import type { ComplaintsResponse } from "../types";

export const complaintsDummyData: ComplaintsResponse = {
  complaints: [
    {
      id: "C-104",
      type: "Reward or code",
      dateLabel: "14 Dec",
      urgent: false,
      status: "In review",
      title: "A customer claimed Free Cold Coffee using a friend's phone",
      reply: {
        text: "Thanks, Riya. We've put rewards on hold for that account while we check redemption R-2231. Nothing more needed from you.",
        whenLabel: "2 hours ago",
      },
    },
    {
      id: "C-098",
      type: "Counter phone or QR",
      dateLabel: "29 Nov",
      urgent: false,
      status: "Resolved",
      title: "Counter screen stuck on an old code for 20 minutes",
      reply: {
        text: "Fixed on 2 Dec: the screen now reloads itself if it loses connection. The 6 customers affected got their notches added.",
        whenLabel: "2 Dec",
      },
    },
  ],
  linkOptions: [
    { value: "R-2287", label: "Redemption R-2287 · G-7F3A · 12:33" },
    { value: "ATT-4B10C", label: "Notch · G-B04E · 11:20 (not counted)" },
    { value: "VST-9C3F2", label: "Notch · G-5D7C · 12:05" },
  ],
};
