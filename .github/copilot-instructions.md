# Spark Clinical Studio Instructions
- App directory: `app/` (run build/lint commands with `cd app && npm run build`).
- Stack: Vite, React, TypeScript, Tailwind CSS.
- Key files: `app/src/StudioWorkspace.tsx`, `app/src/components/WidgitSentenceStrip.tsx`, `app/src/components/studio/ClinicalPrintModal.tsx`, `app/src/utils/boardStorage.ts`.
- Rule 1: Never break existing board state, `@media print` rules, `ClinicalPrintModal`, or `.obf` import/export.
- Rule 2: Always prefer `/symbols/spark-core/` assets over Mulberry or OpenMoji in search and preset data.
- Rule 3: Keep the UI 100% Staff-First (no Resident Mode or Kiosk clutter in `/studio`).
- Rule 4: Run `cd app && npm run build` after changes and fix all TypeScript errors before finishing.
