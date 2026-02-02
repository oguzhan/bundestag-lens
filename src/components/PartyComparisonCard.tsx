"use client";

import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowUpRight,
  BarChart3,
  List,
  CheckCircle2,
  XCircle,
} from "lucide-react";

interface VoteDetail {
  poll_id: number;
  title: string;
  date: string;
  aligned: boolean;
  [key: string]: unknown; // party1 and party2 vote values
}

interface PartyComparisonData {
  party1: string;
  party2: string;
  votes_analyzed: number;
  alignment_percentage: number;
  same_vote_count: number;
  different_vote_count: number;
  interpretation: string;
  vote_details: VoteDetail[];
}

// Party colors for badges
const PARTY_COLORS: Record<string, string> = {
  SPD: "bg-[#E3000F] text-white",
  "CDU/CSU": "bg-black text-white",
  CDU: "bg-black text-white",
  Grüne: "bg-[#64A12D] text-white",
  FDP: "bg-[#FFED00] text-black",
  AfD: "bg-[#009EE0] text-white",
  "Die Linke": "bg-[#BE3075] text-white",
  BSW: "bg-[#7B1F42] text-white",
};

function getPartyColor(party: string): string {
  return PARTY_COLORS[party] || "bg-gray-500 text-white";
}

function getAlignmentColor(pct: number): string {
  if (pct >= 70) return "text-green-600";
  if (pct >= 40) return "text-yellow-600";
  return "text-red-600";
}

interface Props {
  data: PartyComparisonData;
}

export function PartyComparisonCard({ data }: Props) {
  const router = useRouter();

  const sharedVotes = data.vote_details.filter((v) => v.aligned).slice(0, 3);
  const disagreements = data.vote_details.filter((v) => !v.aligned).slice(0, 3);

  const handleVoteClick = (pollId: number) => {
    router.push(`/votes/${pollId}`);
  };

  const handleOpenMatrix = () => {
    router.push(`/parties?party1=${encodeURIComponent(data.party1)}&party2=${encodeURIComponent(data.party2)}`);
  };

  const handleShowAllVotes = () => {
    // Navigate to votes with comparison context
    router.push(`/votes?compare=${encodeURIComponent(data.party1)},${encodeURIComponent(data.party2)}`);
  };

  return (
    <Card className="p-4 border-border">
      {/* Header with parties and score */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Badge className={getPartyColor(data.party1)}>{data.party1}</Badge>
          <span className="text-muted-foreground">vs</span>
          <Badge className={getPartyColor(data.party2)}>{data.party2}</Badge>
        </div>
        <div className="text-right">
          <div className={`text-2xl font-bold ${getAlignmentColor(data.alignment_percentage)}`}>
            {data.alignment_percentage.toFixed(0)}%
          </div>
          <div className="text-xs text-muted-foreground">
            {data.same_vote_count}/{data.votes_analyzed} same
          </div>
        </div>
      </div>

      {/* Interpretation */}
      <p className="text-sm text-muted-foreground mb-4">{data.interpretation}</p>

      {/* Shared votes */}
      {sharedVotes.length > 0 && (
        <div className="mb-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-green-700 mb-2">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Top shared votes
          </div>
          <div className="space-y-1">
            {sharedVotes.map((vote) => (
              <button
                key={vote.poll_id}
                onClick={() => handleVoteClick(vote.poll_id)}
                className="w-full text-left text-xs p-2 rounded bg-green-50 hover:bg-green-100 transition-colors flex items-center justify-between group"
              >
                <span className="truncate flex-1">{vote.title}</span>
                <ArrowUpRight className="w-3 h-3 text-green-600 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Disagreements */}
      {disagreements.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-red-700 mb-2">
            <XCircle className="w-3.5 h-3.5" />
            Top disagreements
          </div>
          <div className="space-y-1">
            {disagreements.map((vote) => (
              <button
                key={vote.poll_id}
                onClick={() => handleVoteClick(vote.poll_id)}
                className="w-full text-left text-xs p-2 rounded bg-red-50 hover:bg-red-100 transition-colors flex items-center justify-between group"
              >
                <span className="truncate flex-1">{vote.title}</span>
                <ArrowUpRight className="w-3 h-3 text-red-600 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
        <Button
          variant="outline"
          size="sm"
          onClick={handleOpenMatrix}
          className="text-xs"
        >
          <BarChart3 className="w-3 h-3 mr-1.5" />
          Open matrix
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleShowAllVotes}
          className="text-xs"
        >
          <List className="w-3 h-3 mr-1.5" />
          All {data.votes_analyzed} votes
        </Button>
      </div>
    </Card>
  );
}
