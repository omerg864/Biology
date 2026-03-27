# BioLab — Context File

> This file provides context for AI assistants working on this project.

## Project Overview

BioLab is a **client-side** biology sequence analysis toolkit. No backend — all computation is pure TypeScript in `src/lib/biology.ts`, and all data persists in `localStorage`.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Vite + React 19 + TypeScript |
| Styling | Tailwind CSS v4 (CSS-first config in `index.css`) |
| UI Components | shadcn/ui (components in `src/components/ui/`) |
| Forms | TanStack Form v1.28 (`form.state.values` for reactive access) |
| Routing | React Router v7 (routes in `App.tsx`) |
| Persistence | Custom `useLocalStorage` hook |

## Key Conventions

### Adding a New Tab/Page

1. Create `src/pages/YourPage.tsx`
2. Use `TabLayout` wrapper for consistent card layout
3. Use `SequenceInput` / `SequenceOutput` for inputs/outputs
4. Use `ClearButton` for reset functionality
5. Use `useLocalStorage` with a unique key (e.g., `biolab-yourtab-tab`)
6. Use `useForm` from `@tanstack/react-form` for form state
7. Add the route in `App.tsx` (`TAB_ROUTES` array + `<Route>`)

### Form State Pattern

```tsx
import { useForm } from "@tanstack/react-form";

const form = useForm({
  defaultValues: storedValues,
  onSubmit: () => {},
});

// Access values reactively:
const { fieldA, fieldB } = form.state.values;

// Use form.Field for inputs:
<form.Field name="fieldA">
  {(field) => (
    <SequenceInput
      value={field.state.value}
      onChange={(v) => {
        field.handleChange(v);
        setStored({ ...form.state.values, fieldA: v });
      }}
    />
  )}
</form.Field>
```

### Biology Utilities (`src/lib/biology.ts`)

Pure functions, no side effects. Available:
- `reverseComplement(seq, type)` — reverse complement
- `transcribe(seq, direction)` — DNA↔RNA
- `translate(seq, type, readingFrame)` — codons → amino acids
- `gcContent(seq)` — GC percentage
- `nucleotideFrequency(seq, type)` — count per nucleotide
- `countSubstring(seq, sub)` — overlapping substring count
- `findMotifs(seq, motif)` — motif positions (1-indexed)
- `molecularWeight(seq, type)` — molecular weight in Da
- `meltingTemperature(seq)` — Tm in °C
- `validateSequence(seq, type)` — character validation
- `cleanSequence(seq)` — uppercase + strip whitespace

### Reusable Components

| Component | Purpose |
|---|---|
| `SequenceInput` | Textarea + DNA/RNA selector + validation |
| `SequenceOutput` | Colorized display + copy button |
| `ClearButton` | Destructive reset button |
| `TabLayout` | Card wrapper with title, description, actions |

### Theming

Dark-first biology theme defined in `src/index.css` using OKLCH colors (teal/emerald palette). No light mode variant — single dark theme.

### Storage Keys

Each tab uses a unique localStorage key prefixed with `biolab-`:
- `biolab-rc-tab` — Reverse Complement
- `biolab-compare-tab` — Sequence Compare
- `biolab-transcribe-tab` — Transcription
- `biolab-translate-tab` — Translation
- `biolab-gc-tab` — GC Content
- `biolab-motif-tab` — Motif Finder

## File Structure

```
src/
├── App.tsx              # Shell: Router + Tabs
├── index.css            # Theme
├── lib/biology.ts       # Pure biology functions
├── hooks/useLocalStorage.ts
├── components/          # UI (reusable + shadcn)
└── pages/               # One file per tab
```
