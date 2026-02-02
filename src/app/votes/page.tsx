"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { VoteCard } from "@/components/VoteCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Loader2, Filter } from "lucide-react";

interface Poll {
  id: number;
  title: string;
  date: string;
  passed: boolean;
  topics?: string[];
  summary?: string;
}

const TOPIC_FILTERS = [
  { label: "All", value: "" },
  { label: "Climate", value: "Klima" },
  { label: "Migration", value: "Migration" },
  { label: "Housing", value: "Wohnen" },
  { label: "Defense", value: "Verteidigung" },
  { label: "Economy", value: "Wirtschaft" },
  { label: "Health", value: "Gesundheit" },
];

const OUTCOME_FILTERS = [
  { label: "All outcomes", value: "" },
  { label: "Passed", value: "passed" },
  { label: "Failed", value: "failed" },
];

function VotesContent() {
  const searchParams = useSearchParams();
  const initialTopic = searchParams.get("topic") || "";
  const initialOutcome = searchParams.get("outcome") || "";

  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState(initialTopic);
  const [activeTopic, setActiveTopic] = useState(initialTopic);
  const [activeOutcome, setActiveOutcome] = useState(initialOutcome);

  const fetchVotes = useCallback(async (topic: string, outcome: string) => {
    setLoading(true);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const params = new URLSearchParams({ limit: "20" });
      if (topic) {
        params.set("topic", topic);
      }
      if (outcome) {
        params.set("outcome", outcome);
      }

      const response = await fetch(`${apiUrl}/api/v1/votes?${params}`);

      if (!response.ok) {
        throw new Error("Failed to fetch votes");
      }

      const data = await response.json();
      setPolls(data.polls || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load votes");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVotes(activeTopic, activeOutcome);
  }, [activeTopic, activeOutcome, fetchVotes]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveTopic(searchTerm);
  };

  const handleTopicClick = (topic: string) => {
    setSearchTerm(topic);
    setActiveTopic(topic);
  };

  return (
    <div className="paper-texture min-h-full">
      {/* Header */}
      <section className="px-8 py-8 border-b border-border">
        <div className="max-w-4xl">
          <h1
            className="text-4xl mb-2"
            style={{ fontFamily: "var(--font-baskerville)" }}
          >
            Vote Archive
          </h1>
          <p className="text-muted-foreground">
            Search and filter all recorded votes from the Bundestag.
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="px-8 py-6 border-b border-border bg-card">
        <form onSubmit={handleSearch} className="flex gap-3 mb-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by topic (e.g., Klima, Migration)..."
              className="pl-10"
            />
          </div>
          <Button type="submit">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
        </form>

        {/* Topic chips */}
        <div className="flex flex-wrap gap-2 mb-3">
          {TOPIC_FILTERS.map((topic) => (
            <Badge
              key={topic.value}
              variant={activeTopic === topic.value ? "default" : "outline"}
              className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
              onClick={() => handleTopicClick(topic.value)}
            >
              {topic.label}
            </Badge>
          ))}
        </div>

        {/* Outcome chips */}
        <div className="flex flex-wrap gap-2">
          {OUTCOME_FILTERS.map((outcome) => (
            <Badge
              key={outcome.value}
              variant={activeOutcome === outcome.value ? "default" : "outline"}
              className={`cursor-pointer transition-colors ${
                outcome.value === "passed"
                  ? "hover:bg-green-600 hover:text-white"
                  : outcome.value === "failed"
                  ? "hover:bg-red-600 hover:text-white"
                  : "hover:bg-primary hover:text-primary-foreground"
              } ${
                activeOutcome === outcome.value && outcome.value === "passed"
                  ? "bg-green-600 text-white border-green-600"
                  : activeOutcome === outcome.value && outcome.value === "failed"
                  ? "bg-red-600 text-white border-red-600"
                  : ""
              }`}
              onClick={() => setActiveOutcome(outcome.value)}
            >
              {outcome.label}
            </Badge>
          ))}
        </div>
      </section>

      {/* Results */}
      <section className="px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">Loading votes...</span>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">{error}</p>
            <p className="text-sm text-muted-foreground">
              Make sure the backend API is running at{" "}
              <code className="bg-secondary px-1 py-0.5 rounded">localhost:8000</code>
            </p>
          </div>
        ) : polls.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              No votes found{activeTopic ? ` for "${activeTopic}"` : ""}.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-muted-foreground">
                Showing {polls.length} votes
                {activeTopic && (
                  <span>
                    {" "}
                    for <span className="font-medium">{activeTopic}</span>
                  </span>
                )}
              </p>
            </div>

            <div className="space-y-4">
              {polls.map((poll) => (
                <VoteCard key={poll.id} data={poll} />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default function VotesPage() {
  return (
    <Suspense
      fallback={
        <div className="paper-texture min-h-full flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <VotesContent />
    </Suspense>
  );
}
