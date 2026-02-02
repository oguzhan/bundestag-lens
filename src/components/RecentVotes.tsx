"use client";

import { useEffect, useState } from "react";
import { VoteCard } from "@/components/VoteCard";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";

interface Poll {
  id: number;
  title: string;
  date: string;
  passed: boolean;
  topics?: string[];
  summary?: string;
}

export function RecentVotes() {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchVotes() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const response = await fetch(`${apiUrl}/api/v1/votes?limit=6`);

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
    }

    fetchVotes();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Loading recent votes...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">{error}</p>
        <p className="text-sm text-muted-foreground">
          Make sure the backend API is running at{" "}
          <code className="bg-secondary px-1 py-0.5 rounded">localhost:8000</code>
        </p>
      </div>
    );
  }

  if (polls.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No recent votes available.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {polls.map((poll) => (
          <VoteCard key={poll.id} data={poll} compact />
        ))}
      </div>

      <div className="mt-6 text-center">
        <Link href="/votes">
          <Button variant="outline" className="gap-2">
            VIEW ALL VOTES
            <ArrowUpRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
