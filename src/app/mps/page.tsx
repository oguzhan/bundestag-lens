"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Loader2, User, ExternalLink } from "lucide-react";

interface MPInfo {
  name: string;
  party: string;
  constituency?: string;
  state?: string;
  profile_url?: string;
  voting_summary?: {
    total_votes: number;
    with_party: number;
    against_party: number;
    absent: number;
  };
}

// Party colors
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
};

export default function MPsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [mpData, setMpData] = useState<MPInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const response = await fetch(
        `${apiUrl}/api/v1/mps/${encodeURIComponent(searchTerm.trim())}`
      );

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("MP not found. Try a different name.");
        }
        throw new Error("Failed to fetch MP data");
      }

      const data = await response.json();
      setMpData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to search");
      setMpData(null);
    } finally {
      setLoading(false);
    }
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
            MP Lookup
          </h1>
          <p className="text-muted-foreground">
            Search for a Member of Parliament to see their voting record and party
            loyalty.
          </p>
        </div>
      </section>

      {/* Search */}
      <section className="px-8 py-6 border-b border-border bg-card">
        <form onSubmit={handleSearch} className="flex gap-3 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Enter MP name (e.g., Olaf Scholz)..."
              className="pl-10"
            />
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Search"
            )}
          </Button>
        </form>
      </section>

      {/* Results */}
      <section className="px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">Searching...</span>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">{error}</p>
          </div>
        ) : mpData ? (
          <Card className="p-6 border border-border max-w-2xl">
            <div className="flex items-start gap-6">
              {/* Avatar placeholder */}
              <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                <User className="w-10 h-10 text-muted-foreground" />
              </div>

              <div className="flex-1">
                <h2
                  className="text-2xl mb-1"
                  style={{ fontFamily: "var(--font-baskerville)" }}
                >
                  {mpData.name}
                </h2>

                <div className="flex items-center gap-3 mb-4">
                  <Badge
                    className="text-white"
                    style={{
                      backgroundColor: PARTY_COLORS[mpData.party] || "#888",
                    }}
                  >
                    {mpData.party}
                  </Badge>
                  {mpData.constituency && (
                    <span className="text-sm text-muted-foreground">
                      {mpData.constituency}
                    </span>
                  )}
                  {mpData.state && (
                    <span className="text-sm text-muted-foreground">
                      ({mpData.state})
                    </span>
                  )}
                </div>

                {/* Voting summary */}
                {mpData.voting_summary && (
                  <div className="grid grid-cols-4 gap-4 mb-4">
                    <div className="text-center p-3 bg-secondary rounded">
                      <p className="text-xl font-bold">
                        {mpData.voting_summary.total_votes}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Total Votes
                      </p>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded">
                      <p className="text-xl font-bold text-green-700">
                        {mpData.voting_summary.with_party}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        With Party
                      </p>
                    </div>
                    <div className="text-center p-3 bg-red-50 rounded">
                      <p className="text-xl font-bold text-red-700">
                        {mpData.voting_summary.against_party}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Against Party
                      </p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded">
                      <p className="text-xl font-bold text-gray-600">
                        {mpData.voting_summary.absent}
                      </p>
                      <p className="text-xs text-muted-foreground">Absent</p>
                    </div>
                  </div>
                )}

                {mpData.profile_url && (
                  <a
                    href={mpData.profile_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-[var(--accent)] hover:underline"
                  >
                    <ExternalLink className="w-4 h-4" />
                    View full profile on AbgeordnetenWatch
                  </a>
                )}
              </div>
            </div>
          </Card>
        ) : hasSearched ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No results found.</p>
          </div>
        ) : (
          <div className="text-center py-12">
            <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              Enter an MP&apos;s name to see their voting record.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Try searching for: Olaf Scholz, Friedrich Merz, Robert Habeck
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
