import { useForm } from "@tanstack/react-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { findMotifs, cleanSequence } from "@/lib/biology";
import type { SequenceType } from "@/lib/biology";

interface MotifFormData {
  sequence: string;
  type: SequenceType;
  motif: string;
}

const STORAGE_KEY = "biolab-motif-tab";

export function MotifFinderPage() {
  const [stored, setStored, clearStored] = useLocalStorage<MotifFormData>(
    STORAGE_KEY,
    { sequence: "", type: "DNA", motif: "" }
  );

  const form = useForm({
    defaultValues: stored,
    onSubmit: () => {},
  });

  const { sequence: currentSequence, type: currentType, motif: currentMotif } = form.state.values;

  const cleaned = cleanSequence(currentSequence);
  const cleanedMotif = cleanSequence(currentMotif);
  const result = cleaned && cleanedMotif ? findMotifs(cleaned, cleanedMotif) : null;

  const persist = (updates: Partial<MotifFormData>) => {
    setStored({
      sequence: currentSequence,
      type: currentType,
      motif: currentMotif,
      ...updates,
    });
  };

  const handleClear = () => {
    form.setFieldValue("sequence", "");
    form.setFieldValue("type", "DNA");
    form.setFieldValue("motif", "");
    clearStored();
  };

  // Build highlighted sequence
  const renderHighlightedSequence = () => {
    if (!result || !result.positions.length || !cleaned || !cleanedMotif) return null;

    const chars = cleaned.split("");
    const highlights = new Set<number>();
    for (const pos of result.positions) {
      for (let i = pos - 1; i < pos - 1 + cleanedMotif.length; i++) {
        highlights.add(i);
      }
    }

    return (
      <div className="font-mono text-sm tracking-wider break-all p-3 rounded-md border bg-muted/50">
        {chars.map((ch, i) => (
          <span
            key={i}
            className={
              highlights.has(i)
                ? "bg-emerald-500/30 text-emerald-300 font-bold"
                : "text-muted-foreground"
            }
          >
            {ch}
          </span>
        ))}
      </div>
    );
  };

  return (
    <TabLayout
      title="Motif Finder"
      description="Search for specific motifs or patterns within a nucleotide sequence."
      actions={<ClearButton onClear={handleClear} />}
    >
      <form.Field name="sequence">
        {(field) => (
          <SequenceInput
            value={field.state.value}
            onChange={(v) => {
              field.handleChange(v);
              persist({ sequence: v });
            }}
            type={currentType}
            onTypeChange={(t) => {
              form.setFieldValue("type", t);
              persist({ type: t });
            }}
            label="Input Sequence"
            placeholder="Enter DNA/RNA sequence..."
          />
        )}
      </form.Field>

      <div className="space-y-2">
        <Label className="text-sm font-medium">Motif / Pattern</Label>
        <form.Field name="motif">
          {(field) => (
            <Input
              value={field.state.value}
              onChange={(e) => {
                const v = e.target.value.toUpperCase();
                field.handleChange(v);
                persist({ motif: v });
              }}
              placeholder="Enter motif to search (e.g., ATG)..."
              className="font-mono text-sm"
            />
          )}
        </form.Field>
      </div>

      {result && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className="text-sm px-3 py-1">
              {result.count} match{result.count !== 1 ? "es" : ""} found
            </Badge>
          </div>

          {renderHighlightedSequence()}

          {result.positions.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Match Positions (1-indexed)</Label>
              <div className="rounded-lg border overflow-hidden max-h-48 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold">#</TableHead>
                      <TableHead className="font-semibold">Position</TableHead>
                      <TableHead className="font-semibold">Context</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.positions.map((pos, i) => {
                      const start = Math.max(0, pos - 1 - 5);
                      const end = Math.min(cleaned.length, pos - 1 + cleanedMotif.length + 5);
                      const context = cleaned.substring(start, end);
                      return (
                        <TableRow key={i}>
                          <TableCell className="text-muted-foreground text-xs">
                            {i + 1}
                          </TableCell>
                          <TableCell className="font-mono font-medium">{pos}</TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            ...{context}...
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </div>
      )}
    </TabLayout>
  );
}
