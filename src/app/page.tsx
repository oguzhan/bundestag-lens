import Link from "next/link";
import { ArrowUpRight, BarChart3, Hash, Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RecentVotes } from "@/components/RecentVotes";

export default function Home() {
  return (
    <div className="paper-texture min-h-full">
      {/* Hero Section */}
      <section className="px-8 py-16">
        <div className="max-w-3xl">
          <h1
            className="text-5xl md:text-6xl leading-tight mb-6"
            style={{ fontFamily: "var(--font-baskerville)" }}
          >
            Explore{" "}
            <em className="text-[var(--accent)] not-italic">parliamentary</em> votes.
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl">
            Search, compare, and analyze Bundestag voting records.
          </p>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="px-8 pb-8">
        <div className="grid md:grid-cols-3 gap-6">
          {/* Search Votes Card */}
          <Card className="p-6 border border-border hover:shadow-md transition-shadow group">
            <div className="mb-4">
              <Search className="w-6 h-6 text-muted-foreground" />
            </div>
            <h3
              className="text-xl mb-2"
              style={{ fontFamily: "var(--font-baskerville)" }}
            >
              Search Votes
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              Find votes by topic. Search the full archive of recorded votes.
            </p>
            <Link href="/votes">
              <Button
                variant="outline"
                className="w-full justify-between group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
              >
                START SEARCH
                <ArrowUpRight className="w-4 h-4" />
              </Button>
            </Link>
          </Card>

          {/* Compare Parties Card */}
          <Card className="p-6 border border-border hover:shadow-md transition-shadow group">
            <div className="mb-4">
              <BarChart3 className="w-6 h-6 text-muted-foreground" />
            </div>
            <h3
              className="text-xl mb-2"
              style={{ fontFamily: "var(--font-baskerville)" }}
            >
              Compare Parties
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              Visual alignment matrix showing who actually works together.
            </p>
            <Link href="/parties">
              <Button
                variant="outline"
                className="w-full justify-between group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
              >
                VIEW MATRIX
                <ArrowUpRight className="w-4 h-4" />
              </Button>
            </Link>
          </Card>

          {/* Track a Topic Card */}
          <Card className="p-6 border border-border hover:shadow-md transition-shadow group">
            <div className="mb-4">
              <Hash className="w-6 h-6 text-[var(--accent)]" />
            </div>
            <h3
              className="text-xl mb-2"
              style={{ fontFamily: "var(--font-baskerville)" }}
            >
              Track a Topic
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Climate, Migration, Housing. Follow the legislation, not the
              headlines.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href="/votes?topic=Klima">
                <Button variant="secondary" size="sm" className="text-xs">
                  Climate Action
                </Button>
              </Link>
              <Link href="/votes?topic=Migration">
                <Button variant="secondary" size="sm" className="text-xs">
                  Migration
                </Button>
              </Link>
              <Link href="/votes?topic=Wohnen">
                <Button variant="secondary" size="sm" className="text-xs">
                  Housing
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>

      {/* Recent Votes Section */}
      <section className="px-8 py-8 border-t border-border">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="text-[var(--accent)]">+</span>
            <h2 className="text-sm tracking-wider font-medium">
              RECENT VOTES & ANALYSIS
            </h2>
          </div>
          <span className="text-xs text-muted-foreground">
            DATA SOURCE: OFFICIAL BUNDESTAG RECORD
          </span>
        </div>

        <RecentVotes />
      </section>

      {/* Footer */}
      <footer className="px-8 py-6 border-t border-border mt-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="flex gap-0.5">
                <div className="w-1.5 h-4 bg-[#000000]" />
                <div className="w-1.5 h-4 bg-[#dd0000]" />
                <div className="w-1.5 h-4 bg-[#ffcc00]" />
              </div>
              <span
                className="text-sm font-medium"
                style={{ fontFamily: "var(--font-baskerville)" }}
              >
                Bundestag Lens
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Independent & Non-partisan.
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-muted-foreground mb-1">DATA SOURCES</p>
            <div className="flex items-center gap-4 text-xs">
              <a
                href="https://dip.bundestag.de"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                Bundestag Open Data
              </a>
              <span className="text-muted-foreground">|</span>
              <a
                href="https://www.abgeordnetenwatch.de"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                AbgeordnetenWatch
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
