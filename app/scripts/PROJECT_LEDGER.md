### Completed Across the 3-Week Build
- **Brand & Public Shell:** Clean single-mark `SparkLogo.tsx` (64x64 SVG with `lowArousal` emerald mode), single-purpose navbar lockup in `PublicLayout.tsx` (no duplicate logo dropdown), duplicate hero crest removed from `LandingPage.tsx`.
- **Studio Workspace:** Header layout, dark bleed fix, Home navigation button, and toolbar overlap resolved.
- **Compliance & Offline Core:** Trust/CQC DPIA docs, offline Service Worker, NHS AIS Step 6, CQC Reg 9, strict Zero-PII browser-native architecture.
- **Dev Workflow:** VS Code switched to `zsh` with bracketed paste enabled + Conda `(base)` + automated `scripts/handoff.py`.

### Guardrails & Decisions (Do Not Regress)
- Navbar is the map; landing page is the product experience — zero duplicate nav links, logos, or CTAs.
- Strictly Zero-PII (never persist resident names or NHS numbers); WCAG 2.2 contrast and 48px touch targets.
- Never invent `/symbols/...` filenames — use verified paths from `public/` or `lucide-react`/inline SVGs only.

### Current Focus / Next Up
- *(Update this bullet whenever you finish a milestone before rotating chats)*
- Next target: Polish & expand core AAC Studio tools / Print Engine / Landing Page conversion flow.
- **Edge Pilot Lock (`1d5d3ce`):** Added toggleable Vercel Routing Middleware (`middleware.ts`, `SPARK_LOCK_MODE=stealth|showcase|off`, Web Crypto HMAC-SHA256 `HttpOnly` cookie) and bumped Service Worker (`public/sw.js`) to `spark-offline-v5` with `X-Spark-Gate: locked` cache bypass.
- **3-Zone Paper Stage (`Sprint 2`):** Unified Visual Board, Symbol Writer, Hospital Passport, and Studio Canvas shells with 48px clinical targets and surfaced Calm Mode, Sanctuary, and CQC & DNA controls in the active top bar.
- **75.8k Concept Graph & SaLT Studio (`Sprint 3`):** Built GPU `BAAI/bge-base-en-v1.5` + Open English WordNet offline Concept Graph (`public/concept-graph.json`, 0.91 MB gzipped, 75,807 words + 2,588 phrases), precached in `spark-offline-v5` SW, and added SaLT Sense Switcher, one-click Phrase Merge, >8 symbols/line Easy-Read Linter, and Hide-Text Check to `EasyReadWriterPanel.tsx`.
