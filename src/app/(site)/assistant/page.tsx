"use client";

import * as React from "react";
import { Send, Sparkles } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { ListingCard, type ListingCardData } from "@/components/cards/listing-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Container } from "@/components/layout/container";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  listings?: ListingCardData[];
}

const STARTERS = [
  "I need a used phone under 30,000 BDT in Dhaka",
  "Show me furniture",
  "How does buying work on Bechedaw?",
];

/** Bechedaw Assistant: answers are grounded in real retrieved listings. */
export default function AssistantPage() {
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! I'm Bechedaw Assistant. Tell me what you're looking for — for example \"a used phone under 30,000 BDT in Dhaka\" — and I'll find real listings for you.",
    },
  ]);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const endRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setError("");
    setInput("");
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-u`, role: "user", text: trimmed },
    ]);
    setLoading(true);
    try {
      const data = await apiFetch<{ reply: string; listings: ListingCardData[] }>("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: trimmed }),
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-a`,
          role: "assistant",
          text: data.reply,
          listings: Array.isArray(data.listings) ? data.listings : [],
        },
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The assistant could not answer right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container className="max-w-3xl py-10 sm:py-14">
      <div className="flex items-center gap-2">
        <span className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Bechedaw Assistant
          </h1>
          <p className="text-sm text-muted-foreground">
            Answers come from real listings only — nothing is made up.
          </p>
        </div>
      </div>

      <Card className="mt-6 gap-0 py-0">
        <CardContent className="space-y-4 p-4 sm:p-6">
          <div className="max-h-[55vh] space-y-4 overflow-y-auto pr-1" aria-live="polite">
            {messages.map((m) => (
              <div key={m.id} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div className="max-w-[85%] space-y-3">
                  <div
                    className={cn(
                      "rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                      m.role === "user"
                        ? "rounded-br-sm bg-primary text-primary-foreground"
                        : "rounded-bl-sm bg-surface-muted text-foreground",
                    )}
                  >
                    {m.text}
                  </div>
                  {m.listings && m.listings.length > 0 ? (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {m.listings.map((l) => (
                        <ListingCard key={l._id} listing={l} />
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
            {loading ? (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm bg-surface-muted px-4 py-2.5 text-sm text-muted-foreground">
                  Thinking…
                </div>
              </div>
            ) : null}
            <div ref={endRef} />
          </div>

          {error ? (
            <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-foreground">
              {error}
            </p>
          ) : null}

          {messages.length <= 1 ? (
            <div className="flex flex-wrap gap-2">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void send(s)}
                  className="rounded-full border border-input bg-surface px-3 py-1.5 text-sm text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {s}
                </button>
              ))}
            </div>
          ) : null}

          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void send(input);
            }}
          >
            <Label htmlFor="assistant-input" className="sr-only">
              Message
            </Label>
            <Input
              id="assistant-input"
              placeholder="What are you looking for?"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="min-w-0 flex-1"
            />
            <Button type="submit" loading={loading} aria-label="Send message">
              <Send aria-hidden="true" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </Container>
  );
}
