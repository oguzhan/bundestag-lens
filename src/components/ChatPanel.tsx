"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Send, Loader2, ArrowUpRight, BarChart3, Vote, User } from "lucide-react";
import { VoteCard } from "@/components/VoteCard";
import { PartyComparisonCard } from "@/components/PartyComparisonCard";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  toolCalls?: ToolCall[];
}

interface ToolCall {
  tool: string;
  input: Record<string, unknown>;
  result?: Record<string, unknown>;
}

const suggestedPrompts = [
  "Compare AfD vs CDU/CSU",
  "What were the recent votes?",
  "Which party skips votes most?",
];

// Page metadata for navigation cards
const PAGE_INFO: Record<string, { label: string; icon: "votes" | "parties" | "mps" }> = {
  votes: { label: "Vote Archive", icon: "votes" },
  parties: { label: "Party Alignment", icon: "parties" },
  mps: { label: "MP Profiles", icon: "mps" },
};

function buildNavigationUrl(page: string, params: Record<string, string> = {}): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) searchParams.set(key, value);
  });
  const query = searchParams.toString();
  return `/${page}${query ? `?${query}` : ""}`;
}

function getPageIcon(icon: string) {
  switch (icon) {
    case "votes":
      return <Vote className="w-4 h-4" />;
    case "parties":
      return <BarChart3 className="w-4 h-4" />;
    case "mps":
      return <User className="w-4 h-4" />;
    default:
      return <ArrowUpRight className="w-4 h-4" />;
  }
}

export function ChatPanel() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Guten Tag. I analyze voting records directly from the Bundestag API. What can I clarify for you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const response = await fetch(`${apiUrl}/api/chat/simple`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response");
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.response,
        toolCalls: data.tool_calls,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          "I encountered an error connecting to the data source. Please try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleSuggestedPrompt = (prompt: string) => {
    setInput(prompt);
    inputRef.current?.focus();
  };

  return (
    <aside className="w-[400px] border-l border-border bg-card flex flex-col h-screen sticky top-0">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="font-semibold tracking-wide"
            style={{ fontFamily: "var(--font-baskerville)" }}
          >
            BUNDESTAG AI
          </span>
        </div>
        <Badge
          variant="outline"
          className="text-xs bg-green-50 text-green-700 border-green-200"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5" />
          ONLINE
        </Badge>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-4">
          {messages.map((message) => (
            <div key={message.id} className="chat-message">
              {message.role === "assistant" ? (
                <div className="space-y-3">
                  <div className="bg-secondary/50 rounded-lg p-3 text-sm">
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>

                  {/* Render tool results */}
                  {message.toolCalls?.map((tc, idx) => (
                    <div key={idx}>
                      {/* Vote details card */}
                      {tc.tool === "get_vote_details" && tc.result && (
                        <VoteCard
                          data={tc.result as Record<string, unknown>}
                          compact
                        />
                      )}

                      {/* Navigation suggestion card */}
                      {tc.tool === "suggest_navigation" && tc.result && (() => {
                        const nav = tc.result as {
                          page: string;
                          params?: Record<string, string>;
                          reason: string;
                        };
                        const pageInfo = PAGE_INFO[nav.page] || {
                          label: nav.page,
                          icon: "votes",
                        };
                        const url = buildNavigationUrl(nav.page, nav.params);
                        const filterLabels = Object.entries(nav.params || {})
                          .filter(([, v]) => v)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(", ");

                        return (
                          <Card
                            className="p-3 cursor-pointer hover:bg-secondary/50 transition-colors border-primary/20"
                            onClick={() => router.push(url)}
                          >
                            <div className="flex items-start gap-3">
                              <div className="p-2 bg-primary/10 rounded-md text-primary">
                                {getPageIcon(pageInfo.icon)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-sm">
                                    View in {pageInfo.label}
                                  </span>
                                  <ArrowUpRight className="w-3 h-3 text-muted-foreground" />
                                </div>
                                {filterLabels && (
                                  <p className="text-xs text-muted-foreground mt-0.5">
                                    Filtered by: {filterLabels}
                                  </p>
                                )}
                                <p className="text-xs text-muted-foreground mt-1">
                                  {nav.reason}
                                </p>
                              </div>
                            </div>
                          </Card>
                        );
                      })()}

                      {/* Party comparison card */}
                      {tc.tool === "get_party_alignment_score" && tc.result && (
                        <PartyComparisonCard
                          data={tc.result as {
                            party1: string;
                            party2: string;
                            votes_analyzed: number;
                            alignment_percentage: number;
                            same_vote_count: number;
                            different_vote_count: number;
                            interpretation: string;
                            vote_details: Array<{
                              poll_id: number;
                              title: string;
                              date: string;
                              aligned: boolean;
                            }>;
                          }}
                        />
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex justify-end">
                  <div className="bg-primary text-primary-foreground rounded-lg p-3 text-sm max-w-[85%]">
                    {message.content}
                  </div>
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Analyzing voting records...</span>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Suggested prompts */}
      {messages.length === 1 && (
        <div className="px-4 pb-2 flex flex-wrap gap-2">
          {suggestedPrompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSuggestedPrompt(prompt)}
              className="text-xs px-3 py-1.5 rounded-full border border-border hover:bg-secondary transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-border">
        <div className="flex gap-2">
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about a vote, MP, or topic..."
            disabled={isLoading}
            className="flex-1"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || isLoading}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Powered by Bundestag Open Data
        </p>
      </form>
    </aside>
  );
}
