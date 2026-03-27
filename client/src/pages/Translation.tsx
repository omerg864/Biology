import { useForm } from "@tanstack/react-form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { SequenceOutput } from "@/components/SequenceOutput";
import { ClearButton } from "@/components/ClearButton";
import { TabLayout } from "@/components/TabLayout";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { translate, cleanSequence } from "@/lib/biology";
import type { SequenceType } from "@/lib/biology";

interface TranslationFormData {
  sequence: string;
  type: SequenceType;
  readingFrame: number;
}

const STORAGE_KEY = "biolab-translate-tab";

export function TranslationPage() {
  const [stored, setStored, clearStored] = useLocalStorage<TranslationFormData>(
    STORAGE_KEY,
    { sequence: "", type: "DNA", readingFrame: 1 }
  );

  const form = useForm({
    defaultValues: stored,
    onSubmit: () => {},
  });

  const { sequence: currentSequence, type: currentType, readingFrame: currentFrame } = form.state.values;

  const cleaned = cleanSequence(currentSequence);
  const { aminoAcids, codons } = cleaned
    ? translate(cleaned, currentType, currentFrame)
    : { aminoAcids: "", codons: [] };

  const persist = (updates: Partial<TranslationFormData>) => {
    setStored({
      sequence: currentSequence,
      type: currentType,
      readingFrame: currentFrame,
      ...updates,
    });
  };

  const handleClear = () => {
    form.setFieldValue("sequence", "");
    form.setFieldValue("type", "DNA");
    form.setFieldValue("readingFrame", 1);
    clearStored();
  };

  return (
    <TabLayout
      title="Translation"
      description="Translate a DNA/RNA sequence into amino acids using the standard genetic code."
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
            placeholder="Enter DNA/RNA sequence (e.g., ATGAAATTT)..."
          />
        )}
      </form.Field>

      <div className="space-y-2">
        <Label className="text-sm font-medium">Reading Frame</Label>
        <Select
          value={String(currentFrame)}
          onValueChange={(v) => {
            const frame = Number(v);
            form.setFieldValue("readingFrame", frame);
            persist({ readingFrame: frame });
          }}
        >
          <SelectTrigger className="w-32 h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">Frame +1</SelectItem>
            <SelectItem value="2">Frame +2</SelectItem>
            <SelectItem value="3">Frame +3</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <SequenceOutput label="Amino Acid Sequence" value={aminoAcids} colorize={false} />

      {codons.length > 0 && (
        <div className="space-y-2">
          <Label className="text-sm font-medium">Codon Table</Label>
          <div className="rounded-lg border overflow-hidden max-h-64 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">#</TableHead>
                  <TableHead className="font-semibold">Codon</TableHead>
                  <TableHead className="font-semibold">Amino Acid</TableHead>
                  <TableHead className="font-semibold">Name</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {codons.map((c, i) => (
                  <TableRow key={i}>
                    <TableCell className="text-muted-foreground text-xs">
                      {i + 1}
                    </TableCell>
                    <TableCell className="font-mono font-medium">{c.codon}</TableCell>
                    <TableCell className="font-mono">{c.aa}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {c.name}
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
