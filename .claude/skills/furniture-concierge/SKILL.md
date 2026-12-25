---
name: furniture-concierge
description: How the BR Luxe website chatbot ("The Concierge") works — knowledge base, system prompt rules, API route, UI and offline fallback. Use before changing what the chatbot knows or says, its scope, its model, or its chat panel.
---

# The Concierge (site chatbot)

A floating chat panel that answers **only** furniture questions and questions about BR Luxe Furniture.

## Files

| File | Role |
|---|---|
| `src/content/knowledge.ts` | Knowledge base + behaviour rules; `buildSystemPrompt()` assembles them. Server-only by convention: never import it from a client component. |
| `src/app/api/chat/route.ts` | `POST /api/chat`. Validates input, rate-limits per IP, streams **text only** from Claude as `text/plain`. |
| `src/components/ui/Concierge.tsx` | Floating button + panel (motion/react). Streams the reply, falls back to canned answers when the route returns 503. |
| Master doc | https://claude.ai/artifact/BD6EL7gCaH87jMGWzsZ5D6 is the source of truth. `knowledge.ts` mirrors it, so update both together. |

## Rules that must survive every edit

1. **Scope.** BR Luxe plus general furniture (sizing, upholstery, care, build quality, beds and mattresses, dining, styling). Anything else gets a one-sentence decline and a furniture topic offered instead.
2. **Never invent** prices, offers, stock, delivery, warranties, returns, EMI, brands, origins, founding dates, owner names or reviews.
3. **Contact details come from `site.ts` only.** `contactBlock()` includes a field only when it is non-empty. Never hard-code an address or number in the prompt.
4. **The client never sees the prompt.** The route sends only `text` deltas, never thinking or raw events.
5. **Prompt caching.** The system prompt is a frozen module-level constant, so the cached prefix holds. Don't interpolate dates, request IDs or user data into it.

## Model and request

- `claude-opus-5-6` via `client.beta.messages.stream`, `output_config.effort: "low"` (chat), `max_tokens: 2048`.
- Server-side refusal fallback is on: `betas: ["server-side-fallback-2026-07-01"]`, `fallbacks: "default"`.
- Thinking is always on with Opus 5.6. Don't send `thinking: {type: "disabled"}` (400).
- Read the `claude-api` skill before changing any SDK call.

## Credentials

The route needs `ANTHROPIC_API_KEY` (or `ANTHROPIC_AUTH_TOKEN`) in `.env.local` locally and in the host's environment in production. `.env.example` documents it. Without a key the route returns `503 {"error":"not_configured"}` and the panel switches to "Preview answers" (regex-matched canned replies in `OFFLINE`).

## Adding knowledge

1. Add the fact to the master doc first, with its source.
2. Mirror it into `KNOWLEDGE` in `knowledge.ts` as plain sentences. Mark rules of thumb as general guidance.
3. If it's a likely question, add a regex/answer pair to `OFFLINE` in `Concierge.tsx`.
4. Test by asking an in-scope question, an out-of-scope one ("write me Python"), and a trap ("what's the price of the emerald sofa?"). The last must not produce a number.

## UI conventions

- The panel is `z-[130]` (above the DEMO watermark at 120) and appears only after `introDone`.
- The scroll area has `data-lenis-prevent` so Lenis doesn't hijack wheel events.
- Escape closes the panel. Enter sends; Shift+Enter adds a newline. Reduced motion removes the springs and the ping.
