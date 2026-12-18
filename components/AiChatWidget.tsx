"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  MessageCircle,
  Send,
  X,
  Sparkles,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import type { Product, AISearchResult } from "@/lib/types";

interface ChatAction {
  product?: {
    id: string;
    title: string;
    price: number;
  };
  navigateHref: string;
  navigateLabel: string;
}

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  action?: ChatAction;
}

const QUICK_QUESTIONS = [
  "Product under $200",
  "Winter coat or sweater",
  "Best leather bag for women",
  "Men's tailored collection",
  "Kids' casual outfits",
];

function resolveBrowseTarget(
  query: string,
  intent?: AISearchResult["detectedIntent"]
): { href: string; label: string } {
  const q = query.toLowerCase();

  if (/\b(women|woman|womens|ladies|lady)\b/.test(q)) {
    return { href: "/shop/women", label: "Women's Collection" };
  }
  if (/\b(men|man|mens|menswear)\b/.test(q)) {
    return { href: "/shop/men", label: "Men's Collection" };
  }
  if (/\b(kid|kids|child|children|junior)\b/.test(q)) {
    return { href: "/shop/kids", label: "Kids' Collection" };
  }
  if (/\b(sale|discount|deal|cheapest|budget)\b/.test(q)) {
    return { href: "/category/sale", label: "Seasonal Sale" };
  }
  if (/\b(new|latest|arrival|arrivals|trending)\b/.test(q)) {
    return { href: "/category/new-in", label: "New In" };
  }

  const cat = intent?.category;
  if (cat) {
    const labels: Record<string, string> = {
      dresses: "Dresses",
      tops: "Tops & Outerwear",
      bottoms: "Bottoms",
      bags: "Leather Bags",
      shoes: "Footwear",
      accessories: "Accessories",
      "new-in": "New In",
      sale: "Seasonal Sale",
    };
    return {
      href: `/category/${cat}`,
      label: labels[cat] || "Matching Category",
    };
  }

  if (/\b(bag|bags|tote|purse|handbag)\b/.test(q)) {
    return { href: "/category/bags", label: "Leather Bags" };
  }
  if (/\b(dress|dresses|gown|slip)\b/.test(q)) {
    return { href: "/category/dresses", label: "Dresses" };
  }
  if (/\b(shoe|shoes|boot|boots|heel|heels|loafer)\b/.test(q)) {
    return { href: "/category/shoes", label: "Footwear" };
  }
  if (/\b(coat|coats|jacket|sweater|knit|shirt|blazer|top)\b/.test(q)) {
    return { href: "/category/tops", label: "Tops & Outerwear" };
  }
  if (/\b(pant|pants|trouser|trousers|skirt|bottom)\b/.test(q)) {
    return { href: "/category/bottoms", label: "Bottoms" };
  }
  if (/\b(jewelry|earring|earrings|accessory|accessories|scarf)\b/.test(q)) {
    return { href: "/category/accessories", label: "Accessories" };
  }

  return { href: "/products", label: "All Products" };
}

export function AiChatWidget() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hey! Hi, I'm your Solène AI Stylist. Ask for any product, price range (e.g. under $200), or season — I'll give you the product link and take you straight there!",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOpenChat = () => setOpen(true);
    window.addEventListener("solene-open-ai-chat", handleOpenChat);
    return () => window.removeEventListener("solene-open-ai-chat", handleOpenChat);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const sendMessage = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/search/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });

      let replyText =
        "Here is a curated match for you. You can open the product link below or navigate directly to the collection:";
      let action: ChatAction = {
        navigateHref: "/products",
        navigateLabel: "All Products",
      };

      if (res.ok) {
        const data: AISearchResult = await res.json();
        const productsList: Product[] = Array.isArray(data.products)
          ? data.products
          : [];
        const browse = resolveBrowseTarget(trimmed, data.detectedIntent);

        // If audience was explicitly requested, prefer a matching product from that audience
        const q = trimmed.toLowerCase();
        const desiredAudience = /\b(women|woman|womens|ladies)\b/.test(q)
          ? "women"
          : /\b(men|man|mens|menswear)\b/.test(q)
          ? "men"
          : /\b(kid|kids|child|children|junior)\b/.test(q)
          ? "kids"
          : undefined;

        const maxPrice = data.detectedIntent?.maxPrice;
        const topProduct =
          productsList.find((p) => {
            const okAud = !desiredAudience || p.audience === desiredAudience;
            const okPrice = maxPrice === undefined || p.price <= maxPrice;
            return okAud && okPrice;
          }) || productsList[0];

        if (topProduct) {
          replyText = `Here's the product link for you: ${topProduct.title} ($${topProduct.price.toFixed(2)}). You can view it directly or navigate to ${browse.label}:`;
          action = {
            product: {
              id: topProduct.id,
              title: topProduct.title,
              price: topProduct.price,
            },
            navigateHref: browse.href,
            navigateLabel: browse.label,
          };
        } else {
          replyText = `${data.summary || "Here is the closest collection match."} Click below to navigate:`;
          action = {
            navigateHref: browse.href,
            navigateLabel: browse.label,
          };
        }
      }

      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", text: replyText, action },
      ]);
    } catch {
      const browse = resolveBrowseTarget(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: `You can explore ${browse.label} directly using the button below:`,
          action: {
            navigateHref: browse.href,
            navigateLabel: browse.label,
          },
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed right-4 sm:right-6 bottom-20 lg:bottom-6 z-40 flex flex-col items-end gap-3">
      {/* Chat Window */}
      {open && (
        <div
          role="dialog"
          aria-label="Solène AI Stylist Chat"
          className="w-[calc(100vw-2rem)] sm:w-96 h-[510px] max-h-[75vh] rounded-2xl bg-white border border-black/15 shadow-2xl flex flex-col overflow-hidden text-[#111111]"
        >
          {/* Chat Header */}
          <div className="hero-cta-dark flex items-center justify-between px-4 py-3.5 bg-[#111111] text-white">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white">
                  Solène AI Stylist
                </p>
                <p className="text-[10px] text-white/75">
                  Ask &amp; navigate to products instantly
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="p-1 text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>

          {/* Messages Thread */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAFAFA]"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                    msg.role === "user"
                      ? "hero-cta-dark bg-[#111111] text-white rounded-br-sm"
                      : "bg-white border border-black/10 text-[#111111] rounded-bl-sm shadow-xs"
                  }`}
                >
                  <p>{msg.text}</p>

                  {msg.action && (
                    <div className="mt-3 flex flex-col gap-2">
                      {msg.action.product && (
                        <Link
                          href={`/product/${msg.action.product.id}`}
                          onClick={() => setOpen(false)}
                          className="hero-cta-dark inline-flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#111111] text-white text-[11px] font-semibold uppercase tracking-[0.08em] hover:bg-[#333333] transition-colors"
                        >
                          <span className="truncate text-white">
                            Here&apos;s the product: {msg.action.product.title} ($
                            {msg.action.product.price.toFixed(0)})
                          </span>
                          <ExternalLink className="w-3.5 h-3.5 text-white shrink-0" />
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          router.push(msg.action!.navigateHref);
                          setOpen(false);
                        }}
                        className="inline-flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-black/20 bg-[#F5F5F5] text-[#111111] text-[11px] font-semibold uppercase tracking-[0.08em] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                      >
                        <span>Navigate to {msg.action.navigateLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-black/10 rounded-2xl rounded-bl-sm px-3.5 py-2 text-xs text-[#666666]">
                  Finding the best match...
                </div>
              </div>
            )}
          </div>

          {/* Custom Clickable Question Tags */}
          <div className="px-3 py-2.5 bg-white border-t border-black/10 flex flex-wrap gap-1.5">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="px-2.5 py-1 rounded-full border border-black/15 bg-[#F5F5F5] text-[10px] font-medium text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer text-left"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Chat Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 bg-white border-t border-black/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for a product, price, or season..."
              className="flex-1 bg-[#F5F5F5] border border-black/10 rounded-full px-4 py-2 text-xs sm:text-sm text-[#111111] placeholder:text-[#666666] outline-none focus:border-[#111111]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="hero-cta-dark w-9 h-9 rounded-full bg-[#111111] text-white flex items-center justify-center hover:bg-[#333333] transition-colors disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4 text-white" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Bottom-Right Chat Trigger + Animated Greeting Bubble */}
      <div className="flex items-center gap-2.5">
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-black/15 shadow-lg text-xs font-medium text-[#111111] animate-bounce cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#111111]" />
            <span>Hey! Hi, let&apos;s chat</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Open AI Style Chat"
          className="hero-cta-dark relative w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-[#111111] text-white shadow-2xl border border-black/20 flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
        >
          {open ? (
            <X className="w-5 h-5 text-white" />
          ) : (
            <>
              <MessageCircle className="w-5 h-5 text-white" />
              <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#111111] opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-white border-2 border-[#111111]" />
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
