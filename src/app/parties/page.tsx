"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Loader2, AlertCircle } from "lucide-react";

interface MatrixData {
  matrix: Record<string, Record<string, number>>;
  parties: string[];
  votes_analyzed: number;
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

function getAlignmentColor(score: number): string {
  if (score >= 80) return "bg-green-600 text-white";
  if (score >= 60) return "bg-green-400 text-white";
  if (score >= 40) return "bg-yellow-300 text-black";
  if (score >= 20) return "bg-orange-400 text-white";
  return "bg-red-500 text-white";
}

function PartiesContent() {
  const searchParams = useSearchParams();
  const highlightParty1 = searchParams.get("party1");
  const highlightParty2 = searchParams.get("party2");

  const [matrixData, setMatrixData] = useState<MatrixData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAlignment() {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000); // 60s timeout

      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const response = await fetch(`${apiUrl}/api/v1/parties/alignment?limit=10`, {
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error("Failed to fetch alignment data");
        }

        const data = await response.json();
        setMatrixData(data);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          setError("Request timed out. The alignment calculation takes a while.");
        } else {
          setError(err instanceof Error ? err.message : "Failed to load data");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchAlignment();
  }, []);

  const parties = matrixData?.parties || [];
  const matrix = matrixData?.matrix || {};

  return (
    <div className="paper-texture min-h-full">
      {/* Header */}
      <section className="px-8 py-8 border-b border-border">
        <div className="max-w-4xl">
          <h1
            className="text-4xl mb-2"
            style={{ fontFamily: "var(--font-baskerville)" }}
          >
            Party Alignment Matrix
          </h1>
          <p className="text-muted-foreground">
            See which parties vote together most often. Higher percentages indicate
            more voting alignment.
          </p>
        </div>
      </section>

      {/* Heatmap */}
      <section className="px-8 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            <p className="text-muted-foreground">
              Calculating alignment scores... This may take up to a minute.
            </p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">{error}</p>
            <p className="text-sm text-muted-foreground">
              The alignment matrix requires analyzing many votes. Try refreshing or
              check that the backend is running.
            </p>
          </div>
        ) : matrixData ? (
          <Card className="p-6 border border-border overflow-x-auto">
            {/* Legend */}
            <div className="flex items-center gap-4 mb-6 text-sm flex-wrap">
              <span className="text-muted-foreground">Alignment:</span>
              <div className="flex items-center gap-1">
                <div className="w-6 h-4 bg-red-500 rounded" />
                <span>0-20%</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-6 h-4 bg-orange-400 rounded" />
                <span>20-40%</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-6 h-4 bg-yellow-300 rounded" />
                <span>40-60%</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-6 h-4 bg-green-400 rounded" />
                <span>60-80%</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-6 h-4 bg-green-600 rounded" />
                <span>80-100%</span>
              </div>
            </div>

            {/* Matrix table */}
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="p-2 text-left text-sm font-medium" />
                  {parties.map((party) => (
                    <th
                      key={party}
                      className="p-2 text-center text-sm font-medium"
                      style={{ minWidth: "80px" }}
                    >
                      <div className="flex items-center justify-center gap-1">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{
                            backgroundColor: PARTY_COLORS[party] || "#888",
                          }}
                        />
                        <span className="text-xs">{party}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {parties.map((row) => (
                  <tr key={row}>
                    <td className="p-2 text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{
                            backgroundColor: PARTY_COLORS[row] || "#888",
                          }}
                        />
                        {row}
                      </div>
                    </td>
                    {parties.map((col) => {
                      const score = matrix[row]?.[col] ?? 0;
                      const isDiagonal = row === col;
                      const isHighlighted =
                        (row === highlightParty1 && col === highlightParty2) ||
                        (row === highlightParty2 && col === highlightParty1);

                      return (
                        <td
                          key={col}
                          className={`p-2 text-center text-sm font-medium transition-transform hover:scale-105 ${
                            isDiagonal
                              ? "bg-gray-200 text-gray-500"
                              : getAlignmentColor(score)
                          } ${isHighlighted ? "ring-4 ring-primary ring-offset-2 animate-pulse" : ""}`}
                          title={`${row} vs ${col}: ${score.toFixed(0)}%`}
                        >
                          {isDiagonal ? "—" : `${score.toFixed(0)}%`}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="text-xs text-muted-foreground mt-4">
              Based on {matrixData.votes_analyzed} recent roll-call votes
            </p>
          </Card>
        ) : null}
      </section>

      {/* Explanation */}
      <section className="px-8 py-8 border-t border-border">
        <div className="max-w-2xl">
          <h2
            className="text-xl mb-4"
            style={{ fontFamily: "var(--font-baskerville)" }}
          >
            How is this calculated?
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            The alignment score shows how often two parties vote the same way on
            roll-call votes. A score of 100% means both parties voted identically
            on every recorded vote. A score of 50% means they agreed half the time.
            Only votes where both parties participated are counted.
          </p>
        </div>
      </section>
    </div>
  );
}

export default function PartiesPage() {
  return (
    <Suspense
      fallback={
        <div className="paper-texture min-h-full flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <PartiesContent />
    </Suspense>
  );
}
