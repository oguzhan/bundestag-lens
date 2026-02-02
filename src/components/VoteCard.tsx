"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

interface VoteCardProps {
  data: {
    poll?: {
      id?: number;
      title?: string;
      date?: string;
      passed?: boolean;
    };
    party_votes?: Record<
      string,
      { yes: number; no: number; abstain: number; no_show: number }
    >;
    id?: number;
    title?: string;
    date?: string;
    passed?: boolean;
    summary?: string;
    topics?: string[];
  };
  compact?: boolean;
}

export function VoteCard({ data, compact = false }: VoteCardProps) {
  // Handle both nested poll data and flat data
  const poll = data.poll || data;
  const partyVotes = data.party_votes;

  const title = poll.title || "Unknown Vote";
  const date = poll.date;
  const passed = poll.passed;
  const id = poll.id;

  // Calculate totals from party votes if available
  let totalYes = 0;
  let totalNo = 0;
  let totalAbstain = 0;

  if (partyVotes) {
    Object.values(partyVotes).forEach((pv) => {
      totalYes += pv.yes || 0;
      totalNo += pv.no || 0;
      totalAbstain += pv.abstain || 0;
    });
  }

  const total = totalYes + totalNo + totalAbstain;
  const yesPercent = total > 0 ? (totalYes / total) * 100 : 0;
  const abstainPercent = total > 0 ? (totalAbstain / total) * 100 : 0;
  const noPercent = total > 0 ? (totalNo / total) * 100 : 0;

  if (compact) {
    return (
      <Card className="p-3 bg-card border border-border">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs text-muted-foreground">
            Vote ID: {id || "N/A"}
          </span>
          <Badge
            variant={passed ? "default" : "destructive"}
            className={`text-xs ${
              passed
                ? "bg-green-100 text-green-800 hover:bg-green-100"
                : "bg-red-100 text-red-800 hover:bg-red-100"
            }`}
          >
            {passed ? "PASSED" : "FAILED"}
          </Badge>
        </div>

        <h4
          className="font-medium text-sm mb-2 line-clamp-2"
          style={{ fontFamily: "var(--font-baskerville)" }}
        >
          {title}
        </h4>

        {total > 0 && (
          <div className="vote-bar">
            <div
              className="vote-bar-yes"
              style={{ width: `${yesPercent}%` }}
              title={`Yes: ${yesPercent.toFixed(0)}%`}
            />
            <div
              className="vote-bar-abstain"
              style={{ width: `${abstainPercent}%` }}
              title={`Abstain: ${abstainPercent.toFixed(0)}%`}
            />
            <div
              className="vote-bar-no"
              style={{ width: `${noPercent}%` }}
              title={`No: ${noPercent.toFixed(0)}%`}
            />
          </div>
        )}

        {id && (
          <Link
            href={`/votes/${id}`}
            className="text-xs text-[var(--accent)] hover:underline mt-2 inline-block"
          >
            View Details
          </Link>
        )}
      </Card>
    );
  }

  return (
    <Card className="p-5 bg-card border border-border">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex-1">
          <h3
            className="text-lg font-medium mb-1"
            style={{ fontFamily: "var(--font-baskerville)" }}
          >
            {title}
          </h3>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            {date && <span>VOTED: {new Date(date).toLocaleDateString("de-DE", {
              month: "short",
              day: "numeric",
              year: "numeric"
            }).toUpperCase()}</span>}
            <span>|</span>
            <span className={passed ? "text-green-700" : "text-red-700"}>
              RESULT: {passed ? "PASSED" : "FAILED"}
            </span>
          </div>
        </div>
      </div>

      {/* Vote bar */}
      {total > 0 && (
        <div className="mb-3">
          <div className="vote-bar">
            <div
              className="vote-bar-yes flex items-center justify-center text-white text-xs font-medium"
              style={{ width: `${yesPercent}%` }}
            >
              {yesPercent > 10 && `YES ${yesPercent.toFixed(0)}%`}
            </div>
            <div
              className="vote-bar-abstain flex items-center justify-center text-white text-xs font-medium"
              style={{ width: `${abstainPercent}%` }}
            >
              {abstainPercent > 10 && `ABS ${abstainPercent.toFixed(0)}%`}
            </div>
            <div
              className="vote-bar-no flex items-center justify-center text-white text-xs font-medium"
              style={{ width: `${noPercent}%` }}
            >
              {noPercent > 10 && `NO ${noPercent.toFixed(0)}%`}
            </div>
          </div>
        </div>
      )}

      {/* Party breakdown legend */}
      {partyVotes && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mb-3">
          {Object.entries(partyVotes).map(([party, votes]) => {
            const partyTotal = votes.yes + votes.no + votes.abstain;
            const partyYes = partyTotal > 0 ? (votes.yes / partyTotal) * 100 : 0;
            return (
              <span key={party} className="flex items-center gap-1">
                <span
                  className={`w-2 h-2 rounded-full ${
                    partyYes > 50 ? "bg-[var(--vote-yes)]" : "bg-[var(--vote-no)]"
                  }`}
                />
                {party}
              </span>
            );
          })}
        </div>
      )}

      {data.summary && (
        <p className="text-sm text-muted-foreground line-clamp-2">
          {data.summary}
        </p>
      )}
    </Card>
  );
}
