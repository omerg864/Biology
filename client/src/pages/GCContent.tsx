import { useForm } from "@tanstack/react-form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { SequenceInput } from "@/components/SequenceInput";
import { ClearButton } from "@/components/ClearButton";
import { TabLayout } from "@/components/TabLayout";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import {
  gcContent,
  nucleotideFrequency,
  molecularWeight,
  meltingTemperature,
  cleanSequence,
} from "@/lib/biology";
import type { SequenceType } from "@/lib/biology";

interface GCFormData {
  sequence: string;
  type: SequenceType;
}

const STORAGE_KEY = "biolab-gc-tab";

export function GCContentPage() {
  const [stored, setStored, clearStored] = useLocalStorage<GCFormData>(
    STORAGE_KEY,
    { sequence: "", type: "DNA" }
  );

  const form = useForm({
    defaultValues: stored,
    onSubmit: () => {},
  });

  const { sequence: currentSequence, type: currentType } = form.state.values;

  const cleaned = cleanSequence(currentSequence);
  const gc = cleaned ? gcContent(cleaned) : 0;
  const freq = cleaned ? nucleotideFrequency(cleaned, currentType) : null;
  const mw = cleaned ? molecularWeight(cleaned, currentType) : 0;
  const tm = cleaned && currentType === "DNA" ? meltingTemperature(cleaned) : null;

  const handleClear = () => {
    form.setFieldValue("sequence", "");
    form.setFieldValue("type", "DNA");
    clearStored();
  };

  return (
    <TabLayout
      title="GC Content & Statistics"
      description="Calculate GC percentage, nucleotide frequency, molecular weight, and melting temperature."
      actions={<ClearButton onClear={handleClear} />}
    >
      <form.Field name="sequence">
        {(field) => (
          <SequenceInput
            value={field.state.value}
            onChange={(v) => {
              field.handleChange(v);
              setStored({ sequence: v, type: currentType });
            }}
            type={currentType}
            onTypeChange={(t) => {
              form.setFieldValue("type", t);
              setStored({ sequence: currentSequence, type: t });
            }}
            label="Input Sequence"
            placeholder="Enter DNA/RNA sequence..."
          />
        )}
      </form.Field>

      {cleaned && (
        <div className="grid gap-4 md:grid-cols-2">
          {/* GC Content Card */}
          <div className="rounded-lg border p-4 space-y-3">
            <Label className="text-sm font-medium">GC Content</Label>
            <div className="text-3xl font-bold tabular-nums">
              {gc.toFixed(1)}
              <span className="text-lg text-muted-foreground">%</span>
            </div>
            <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${gc}%`,
                  background: `linear-gradient(90deg, oklch(0.7 0.15 160), oklch(0.6 0.2 180))`,
                }}
              />
            </div>
          </div>

          {/* Stats Card */}
          <div className="rounded-lg border p-4 space-y-2">
            <Label className="text-sm font-medium">Sequence Stats</Label>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Length</span>
                <span className="font-mono font-medium">{cleaned.length} nt</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Molecular Weight</span>
                <span className="font-mono font-medium">
                  {mw.toLocaleString(undefined, { maximumFractionDigits: 1 })} Da
                </span>
              </div>
              {tm !== null && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Melting Temp (Tm)</span>
                  <span className="font-mono font-medium">{tm.toFixed(1)} °C</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Nucleotide Frequency Table */}
      {freq && (
        <div className="space-y-2">
          <Label className="text-sm font-medium">Nucleotide Frequency</Label>
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Nucleotide</TableHead>
                  <TableHead className="font-semibold text-right">Count</TableHead>
                  <TableHead className="font-semibold text-right">Percentage</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.entries(freq).map(([nuc, { count, percent }]) => (
                  <TableRow key={nuc}>
                    <TableCell className="font-mono font-bold text-lg">{nuc}</TableCell>
                    <TableCell className="text-right font-mono">{count}</TableCell>
                    <TableCell className="text-right font-mono">
                      {percent.toFixed(1)}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </TabLayout>
  );
}
