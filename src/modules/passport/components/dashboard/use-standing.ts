"use client";

import {
  exampleBoard,
  exampleTotals,
  type RankEntry,
} from "../../mock/dashboard.dummydata";
import { useMe } from "../me-context";

/** The next person up: who to beat, and by how much. */
export const nextUp = (board: RankEntry[]) => {
  const me = board.find((row) => row.me);
  if (!me) return null;
  const above = board.filter((row) => row.xp > me.xp).at(-1);
  return above ? { rank: above.rank, xp: above.xp - me.xp } : null;
};

/** The customer's example totals and all-time City rank. */
export function useStanding() {
  const { me } = useMe();
  const totals = exampleTotals();
  const board = exampleBoard("all", {
    name: me.name,
    handle: me.handle,
    xp: totals.xp,
  });
  const rank = board.find((row) => row.me)?.rank ?? 0;
  return { me, totals, board, rank, next: nextUp(board) };
}
