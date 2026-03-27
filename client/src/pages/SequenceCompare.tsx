import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useForm } from "@tanstack/react-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SequenceInput } from "@/components/SequenceInput";
import { ClearButton } from "@/components/ClearButton";
import { TabLayout } from "@/components/TabLayout";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { cleanSequence, countSubstring } from "@/lib/biology";
import type { SequenceType } from "@/lib/biology";

interface CompareFormData {
  seq1: string;
  seq2: string;
  type: SequenceType;
  substrings: string[];
}

const STORAGE_KEY = "biolab-compare-tab";

export function SequenceComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [stored, setStored, clearStored] = useLocalStorage<CompareFormData>(
    STORAGE_KEY,
    { seq1: "", seq2: "", type: "DNA", substrings: [] }
  );

  const form = useForm({
    defaultValues: stored,
    onSubmit: () => {},
  });

  const { seq1, seq2, type: currentType, substrings = [] } = form.state.values;

  // Local state for the new substring input
  const [newSubstring, setNewSubstring] = useState("");

  // Handle incoming params from ReverseComplement "Send to Compare"
  useEffect(() => {
    const paramSeq1 = searchParams.get("seq1");
    const paramSeq2 = searchParams.get("seq2");
    const paramType = searchParams.get("type") as SequenceType | null;

    if (paramSeq1 || paramSeq2) {
      if (paramSeq1) form.setFieldValue("seq1", paramSeq1);
      if (paramSeq2) form.setFieldValue("seq2", paramSeq2);
      if (paramType) form.setFieldValue("type", paramType);

      const newData: CompareFormData = {
        seq1: paramSeq1 || seq1,
        seq2: paramSeq2 || seq2,
        type: paramType || currentType,
        substrings,
      };
      setStored(newData);
      setSearchParams({}, { replace: true });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const c1 = cleanSequence(seq1);
  const c2 = cleanSequence(seq2);

  // Comparison results
  const minLen = Math.min(c1.length, c2.length);
  const maxLen = Math.max(c1.length, c2.length);
  let matches = 0;
  let mismatches = 0;
  for (let i = 0; i < minLen; i++) {
    if (c1[i] === c2[i]) matches++;
    else mismatches++;
  }
  const gaps = Math.abs(c1.length - c2.length);
  const identity = maxLen ? ((matches / maxLen) * 100).toFixed(1) : "0.0";

  // Compute substring counts for all substrings
  const substringResults = substrings.map((sub) => {
    const cleaned = cleanSequence(sub);
    return {
      substring: cleaned,
      countA: cleaned ? countSubstring(c1, cleaned) : 0,
      countB: cleaned ? countSubstring(c2, cleaned) : 0,
    };
  });

  const persist = (updates: Partial<CompareFormData>) => {
    setStored({
      seq1,
      seq2,
      type: currentType,
      substrings,
      ...updates,
    });
  };

  const addSubstring = () => {
    const cleaned = cleanSequence(newSubstring);
    if (!cleaned) return;
    const updated = [...substrings, cleaned];
    form.setFieldValue("substrings", updated);
    persist({ substrings: updated });
    setNewSubstring("");
  };

  const removeSubstring = (index: number) => {
    const updated = substrings.filter((_, i) => i !== index);
    form.setFieldValue("substrings", updated);
    persist({ substrings: updated });
  };

  const handleClear = () => {
    form.setFieldValue("seq1", "");
    form.setFieldValue("seq2", "");
    form.setFieldValue("type", "DNA");
    form.setFieldValue("substrings", []);
    setNewSubstring("");
    clearStored();
  };

  return (
    <TabLayout
      title="Sequence Compare"
      description="Compare two sequences side-by-side with alignment statistics."
      actions={<ClearButton onClear={handleClear} />}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <form.Field name="seq1">
          {(field) => (
            <SequenceInput
              value={field.state.value}
              onChange={(v) => {
                field.handleChange(v);
                persist({ seq1: v });
              }}
              type={currentType}
              onTypeChange={(t) => {
                form.setFieldValue("type", t);
                persist({ type: t });
              }}
              label="Sequence A"
              placeholder="Enter first sequence..."
            />
          )}
        </form.Field>

        <form.Field name="seq2">
          {(field) => (
            <SequenceInput
              value={field.state.value}
              onChange={(v) => {
                field.handleChange(v);
                persist({ seq2: v });
              }}
              showTypeSelector={false}
              label="Sequence B"
              placeholder="Enter second sequence..."
            />
          )}
        </form.Field>
      </div>

      {/* Substring counting — multiple substrings */}
      <div className="space-y-3">
        <Label className="text-sm font-medium">Substring Counts</Label>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <Input
            value={newSubstring}
            onChange={(e) => setNewSubstring(e.target.value.toUpperCase())}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSubstring();
              }
            }}
            placeholder="Enter substring to count (e.g., ATG)..."
            className="font-mono text-sm flex-1"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={addSubstring}
            disabled={!cleanSequence(newSubstring)}
            className="shrink-0"
          >
            + Add
          </Button>
        </div>
        {substrings.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {substrings.map((sub, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 text-xs font-mono font-medium"
              >
                {sub}
                <button
                  onClick={() => removeSubstring(i)}
                  className="text-muted-foreground hover:text-destructive transition-colors ml-0.5"
                  aria-label={`Remove ${sub}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Results table */}
      {(c1 || c2) && (
        <div className="rounded-lg border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="font-semibold">Metric</TableHead>
                <TableHead className="font-semibold text-right">Seq A</TableHead>
                <TableHead className="font-semibold text-right">Seq B</TableHead>
                <TableHead className="font-semibold text-right">Comparison</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium">Length</TableCell>
                <TableCell className="text-right font-mono">{c1.length}</TableCell>
                <TableCell className="text-right font-mono">{c2.length}</TableCell>
                <TableCell className="text-right font-mono text-muted-foreground">
                  Δ {Math.abs(c1.length - c2.length)}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Identity</TableCell>
                <TableCell colSpan={2} />
                <TableCell className="text-right font-mono">{identity}%</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Matches</TableCell>
                <TableCell colSpan={2} />
                <TableCell className="text-right font-mono text-emerald-400">
                  {matches}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Mismatches</TableCell>
                <TableCell colSpan={2} />
                <TableCell className="text-right font-mono text-rose-400">
                  {mismatches}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Gaps</TableCell>
                <TableCell colSpan={2} />
                <TableCell className="text-right font-mono text-amber-400">
                  {gaps}
                </TableCell>
              </TableRow>
              {substringResults.map((sr, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">
                    <span className="text-xs text-muted-foreground">
                      "{sr.substring}" count
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono">{sr.countA}</TableCell>
                  <TableCell className="text-right font-mono">{sr.countB}</TableCell>
                  <TableCell className="text-right font-mono text-muted-foreground">
                    Δ {Math.abs(sr.countA - sr.countB)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </TabLayout>
  );
}
