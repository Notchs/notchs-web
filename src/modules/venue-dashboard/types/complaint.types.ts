export type ComplaintStatus = "Submitted" | "In review" | "Resolved";

export type Complaint = {
  id: string;
  type: string;
  dateLabel: string;
  urgent: boolean;
  status: ComplaintStatus;
  title: string;
  reply: { text: string; whenLabel: string } | null;
};

/** What the "Report a problem" form sends. */
export type ComplaintInput = {
  type: string;
  /** A recent visit or redemption, or "" for nothing specific. */
  linkedTo: string;
  when: string;
  text: string;
  urgent: boolean;
  photos: File[];
};

export type ComplaintsResponse = {
  complaints: Complaint[];
  linkOptions: { value: string; label: string }[];
};
