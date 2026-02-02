"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, ExternalLink } from "lucide-react";
import Link from "next/link";

interface VoteDetails {
  poll: {
    id: number;
    title: string;
    date: string;
    passed: boolean;
    description?: string;
  };
  party_votes: Record<
    string,
    { yes: number; no: number; abstain: number; no_show: number }
  >;
  total_yes: number;
  total_no: number;
  total_abstain: number;
  total_no_show: number;
}

// Party colors for visualization
const PARTY_COLORS: Record<string, string> = {
  SPD: "#E3000F",
  CDU: "#000000",
  CSU: "#008AC5",
  "CDU/CSU": "#000000",
  Grüne: "#64A12D",
  FDP: "#FFED00",
  AfD: "#009EE0",
  "Die Linke": "#BE3075",
  BSW: "#7B1F42",
  fraktionslos: "#888888",
};

export default function VoteDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [vote, setVote] = useState<VoteDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchVote() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const response = await fetch(`${apiUrl}/api/v1/votes/${id}`);

        if (!response.ok) {
          throw new Error("Failed to fetch vote details");
        }

        const data = await response.json();
        setVote(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load vote");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchVote();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="paper-texture min-h-full flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !vote) {
    return (
      <div className="paper-texture min-h-full px-8 py-12">
        <Link href="/votes">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Votes
          </Button>
        </Link>
        <div className="text-center py-12">
          <p className="text-muted-foreground">{error || "Vote not found"}</p>
        </div>
      </div>
    );
  }

  const total = vote.total_yes + vote.total_no + vote.total_abstain;
  const yesPercent = total > 0 ? (vote.total_yes / total) * 100 : 0;
  const noPercent = total > 0 ? (vote.total_no / total) * 100 : 0;
  const abstainPercent = total > 0 ? (vote.total_abstain / total) * 100 : 0;

  return (
    <div className="paper-texture min-h-full">
      {/* Header */}
      <section className="px-8 py-6 border-b border-border">
        <Link href="/votes">
          <Button variant="ghost" className="mb-4 -ml-2">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Votes
          </Button>
        </Link>

        <div className="flex items-start justify-between gap-6">
          <div className="flex-1">
            <h1
              className="text-3xl mb-3"
              style={{ fontFamily: "var(--font-baskerville)" }}
            >
              {vote.poll.title}
            </h1>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>
                VOTED:{" "}
                {new Date(vote.poll.date)
                  .toLocaleDateString("de-DE", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })
                  .toUpperCase()}
              </span>
              <span>|</span>
              <span>VOTE ID: {vote.poll.id}</span>
            </div>
          </div>

          <Badge
            className={`text-sm px-4 py-2 ${
              vote.poll.passed
                ? "bg-green-100 text-green-800 hover:bg-green-100"
                : "bg-red-100 text-red-800 hover:bg-red-100"
            }`}
          >
            {vote.poll.passed ? "PASSED" : "FAILED"}
          </Badge>
        </div>
      </section>

      {/* Overall Result */}
      <section className="px-8 py-8 border-b border-border">
        <h2
          className="text-lg mb-4"
          style={{ fontFamily: "var(--font-baskerville)" }}
        >
          Overall Result
        </h2>

        {/* Vote bar */}
        <div className="vote-bar h-8 mb-4">
          <div
            className="vote-bar-yes flex items-center justify-center text-white text-sm font-medium"
            style={{ width: `${yesPercent}%` }}
          >
            {yesPercent > 10 && `YES ${yesPercent.toFixed(0)}%`}
          </div>
          <div
            className="vote-bar-abstain flex items-center justify-center text-white text-sm font-medium"
            style={{ width: `${abstainPercent}%` }}
          >
            {abstainPercent > 10 && `ABS ${abstainPercent.toFixed(0)}%`}
          </div>
          <div
            className="vote-bar-no flex items-center justify-center text-white text-sm font-medium"
            style={{ width: `${noPercent}%` }}
          >
            {noPercent > 10 && `NO ${noPercent.toFixed(0)}%`}
          </div>
        </div>

        {/* Numbers */}
        <div className="grid grid-cols-4 gap-4 text-center">
          <div className="bg-card p-4 rounded border border-border">
            <p className="text-2xl font-bold text-[var(--vote-yes)]">
              {vote.total_yes}
            </p>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              Yes
            </p>
          </div>
          <div className="bg-card p-4 rounded border border-border">
            <p className="text-2xl font-bold text-[var(--vote-no)]">
              {vote.total_no}
            </p>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              No
            </p>
          </div>
          <div className="bg-card p-4 rounded border border-border">
            <p className="text-2xl font-bold text-[var(--vote-abstain)]">
              {vote.total_abstain}
            </p>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              Abstain
            </p>
          </div>
          <div className="bg-card p-4 rounded border border-border">
            <p className="text-2xl font-bold text-muted-foreground">
              {vote.total_no_show}
            </p>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              No Show
            </p>
          </div>
        </div>
      </section>

      {/* Party Breakdown */}
      <section className="px-8 py-8">
        <h2
          className="text-lg mb-6"
          style={{ fontFamily: "var(--font-baskerville)" }}
        >
          Party Breakdown
        </h2>

        <div className="grid md:grid-cols-2 gap-4">
          {Object.entries(vote.party_votes)
            .sort(([, a], [, b]) => {
              const totalA = a.yes + a.no + a.abstain;
              const totalB = b.yes + b.no + b.abstain;
              return totalB - totalA;
            })
            .map(([party, votes]) => {
              const partyTotal = votes.yes + votes.no + votes.abstain;
              const partyYes = partyTotal > 0 ? (votes.yes / partyTotal) * 100 : 0;
              const partyNo = partyTotal > 0 ? (votes.no / partyTotal) * 100 : 0;
              const partyAbstain =
                partyTotal > 0 ? (votes.abstain / partyTotal) * 100 : 0;

              return (
                <Card key={party} className="p-4 border border-border">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{
                          backgroundColor: PARTY_COLORS[party] || "#888888",
                        }}
                      />
                      <span className="font-medium">{party}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {partyTotal} votes
                    </span>
                  </div>

                  {/* Party vote bar */}
                  <div className="vote-bar h-4 mb-2">
                    <div
                      className="vote-bar-yes"
                      style={{ width: `${partyYes}%` }}
                    />
                    <div
                      className="vote-bar-abstain"
                      style={{ width: `${partyAbstain}%` }}
                    />
                    <div
                      className="vote-bar-no"
                      style={{ width: `${partyNo}%` }}
                    />
                  </div>

                  {/* Numbers */}
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>
                      Yes: {votes.yes} ({partyYes.toFixed(0)}%)
                    </span>
                    <span>
                      Abstain: {votes.abstain} ({partyAbstain.toFixed(0)}%)
                    </span>
                    <span>
                      No: {votes.no} ({partyNo.toFixed(0)}%)
                    </span>
                  </div>
                </Card>
              );
            })}
        </div>
      </section>

      {/* Source link */}
      <section className="px-8 py-6 border-t border-border">
        <a
          href={`https://www.abgeordnetenwatch.de/bundestag/abstimmungen`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          View on AbgeordnetenWatch
        </a>
      </section>
    </div>
  );
}
