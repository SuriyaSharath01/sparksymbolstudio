# Spark Symbol Studio — Concise Copilot Rules
- Stack: React 19, TypeScript, Vite, Tailwind v4 (`app/`).
- Guardrails: Zero-PII (browser-only), WCAG 2.2 contrast, 48px touch targets (`min-h-12 min-w-12`), `low-arousal` safe.
- Assets: NEVER invent `/symbols/...` paths; use verified `app/public/symbols/` or `lucide-react`.
- Output: Make requested code edits directly. Do NOT generate summaries, plans, or markdown docs unless asked. Keep chat replies under 2 sentences.
