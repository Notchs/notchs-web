import type { SessionResponse } from "../types";
import { dateRanges, MOCK_VENUE_NAME } from "./shared.dummydata";

export const sessionDummyData: SessionResponse = {
  session: {
    venueName: MOCK_VENUE_NAME,
    venueInitial: "K",
    area: "Navrangpura",
    city: "Ahmedabad",
    memberName: "Riya Shah",
    memberRole: "Owner",
    memberEmail: "owner@kahwahouse.example",
    firstName: "Riya",
  },
  waitingCodes: 0,
  notifications: [
    {
      id: "n1",
      kind: "card",
      title: "November Notch Card is ready",
      whenLabel: "1 Dec · 09:00",
      read: false,
    },
  ],
  ranges: dateRanges,
};
