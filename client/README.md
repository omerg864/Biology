# BioLab — Biology Sequence Analysis Toolkit

A modern web application for common biology sequence operations: reverse complement, sequence comparison, transcription, translation, GC content analysis, and motif finding.

## Tech Stack

- **Vite** + **React 19** + **TypeScript**
- **Tailwind CSS v4** (OKLCH dark-first biology theme)
- **shadcn/ui** (tabs, tables, cards, inputs, selects, etc.)
- **TanStack Form** v1.28 — form state management
- **React Router** v7 — tab-based routing
- **localStorage** — data persistence across sessions

## Getting Started

```bash
cd client
npm install
npm run dev     # starts dev server on http://localhost:5173
npm run build   # production build
```

## Project Structure

```
client/src/
├── App.tsx                    # Router + Tab navigation shell
├── index.css                  # Theme + Tailwind config
├── main.tsx                   # Entry point
├── lib/
│   ├── biology.ts             # Pure biology utility functions
│   └── utils.ts               # shadcn cn() helper
├── hooks/
│   └── useLocalStorage.ts     # Generic localStorage hook
├── components/
│   ├── ui/                    # shadcn primitives (auto-generated)
│   ├── SequenceInput.tsx      # Reusable sequence textarea + type selector
│   ├── SequenceOutput.tsx     # Colorized output display + copy button
│   ├── ClearButton.tsx        # Destructive clear/reset button
│   └── TabLayout.tsx          # Consistent card layout per tab
└── pages/
    ├── ReverseComplement.tsx   # 🧬 Reverse complement + "Send to Compare"
    ├── SequenceCompare.tsx     # ⚖️ Compare two sequences + substring counts
    ├── Transcription.tsx       # 📝 DNA ↔ RNA conversion
    ├── Translation.tsx         # 🔤 Codon → amino acid translation
    ├── GCContent.tsx           # 📊 GC%, frequency table, molecular weight, Tm
    └── MotifFinder.tsx         # 🔍 Motif search with highlighted results
```

## Features

| Tab | Description |
|---|---|
| **Reverse Complement** | Enter DNA/RNA → get reverse complement. "Send to Compare" button auto-fills Compare tab. |
| **Sequence Compare** | Side-by-side comparison with identity %, matches, mismatches, gaps. Optional substring counting in a table. |
| **Transcription** | DNA → RNA or RNA → DNA conversion with direction toggle. |
| **Translation** | Translate DNA/RNA to amino acids with reading frame selector. Shows codon table. |
| **GC Content** | GC% with visual bar, nucleotide frequency table, molecular weight, melting temperature. |
| **Motif Finder** | Search for motifs in a sequence — shows highlighted matches, positions table, and context. |

## Architecture Decisions

- **TanStack Form** manages each tab's form state; `form.state.values` provides reactive access.
- **localStorage persistence** via `useLocalStorage` hook — each tab has its own storage key (e.g., `biolab-rc-tab`).
- **Reusable components** (`SequenceInput`, `SequenceOutput`, `ClearButton`, `TabLayout`) eliminate duplication.
- **Pure utility functions** in `lib/biology.ts` — no UI dependencies, easily testable.
- **Tab ↔ Route sync** — shadcn `Tabs` value bound to React Router `location.pathname`.
