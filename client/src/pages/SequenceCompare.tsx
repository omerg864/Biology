import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useForm } from "@tanstack/react-form";
import { Input } from "@/components/ui/input";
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
  substring: string;
  enableSubstring: boolean;
}

const STORAGE_KEY = "biolab-compare-tab";

export function SequenceComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [stored, setStored, clearStored] = useLocalStorage<CompareFormData>(
    STORAGE_KEY,
    { seq1: "", seq2: "", type: "DNA", substring: "", enableSubstring: false }
  );

  const form = useForm({
    defaultValues: stored,
    onSubmit: () => {},
  });

  const { seq1, seq2, type: currentType, substring, enableSubstring } = form.state.values;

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
        substring,
        enableSubstring,
      };
      setStored(newData);

      // clear search params after consuming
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

  const sub1 = enableSubstring && substring ? countSubstring(c1, substring) : null;
  const sub2 = enableSubstring && substring ? countSubstring(c2, substring) : null;

  const persist = (updates: Partial<CompareFormData>) => {
    setStored({
      seq1,
      seq2,
      type: currentType,
      substring,
      enableSubstring,
      ...updates,
    });
  };

  const handleClear = () => {
    form.setFieldValue("seq1", "");
    form.setFieldValue("seq2", "");
    form.setFieldValue("type", "DNA");
    form.setFieldValue("substring", "");
    form.setFieldValue("enableSubstring", false);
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

      {/* Substring counting option */}
      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={enableSubstring}
            onChange={(e) => {
              form.setFieldValue("enableSubstring", e.target.checked);
              persist({ enableSubstring: e.target.checked });
            }}
            className="rounded"
          />
          Count substring occurrences
        </label>
        {enableSubstring && (
          <form.Field name="substring">
            {(field) => (
              <Input
                value={field.state.value}
                onChange={(e) => {
                  const v = e.target.value.toUpperCase();
                  field.handleChange(v);
                  persist({ substring: v });
                }}
                placeholder="Substring..."
                className="w-40 h-8 font-mono text-xs"
              />
            )}
          </form.Field>
        )}
      </div>

      {/* Results table */}
      {(c1 || c2) && (
        <div className="rounded-lg border overflow-hidden">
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
              {sub1 !== null && sub2 !== null && (
                <TableRow>
                  <TableCell className="font-medium">
                    <Label className="text-xs text-muted-foreground">
                      "{cleanSequence(substring)}" count
                    </Label>
                  </TableCell>
                  <TableCell className="text-right font-mono">{sub1}</TableCell>
                  <TableCell className="text-right font-mono">{sub2}</TableCell>
                  <TableCell className="text-right font-mono text-muted-foreground">
                    Δ {Math.abs(sub1 - sub2)}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </TabLayout>
  );
}
