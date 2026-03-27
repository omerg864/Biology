import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { SequenceType } from "@/lib/biology";
import { validateSequence, cleanSequence } from "@/lib/biology";

interface SequenceInputProps {
  value: string;
  onChange: (value: string) => void;
  type?: SequenceType;
  onTypeChange?: (type: SequenceType) => void;
  label?: string;
  placeholder?: string;
  showTypeSelector?: boolean;
  rows?: number;
}

export function SequenceInput({
  value,
  onChange,
  type = "DNA",
  onTypeChange,
  label = "Sequence",
  placeholder = "Enter sequence (e.g., ATCGATCG)...",
  showTypeSelector = true,
  rows = 4,
}: SequenceInputProps) {
  const cleaned = cleanSequence(value);
  const isValid = !cleaned || validateSequence(cleaned, type);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <Label className="text-sm font-medium">{label}</Label>
        {showTypeSelector && onTypeChange && (
          <Select value={type} onValueChange={(v) => onTypeChange(v as SequenceType)}>
            <SelectTrigger className="w-24 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="DNA">DNA</SelectItem>
              <SelectItem value="RNA">RNA</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
        placeholder={placeholder}
        rows={rows}
        className={`font-mono text-sm tracking-wider transition-colors ${
          !isValid
            ? "border-destructive focus-visible:ring-destructive/30"
            : cleaned
            ? "border-emerald-500/50 focus-visible:ring-emerald-500/30"
            : ""
        }`}
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{cleaned.length} nucleotides</span>
        {!isValid && (
          <span className="text-destructive font-medium">
            Invalid {type} characters detected
          </span>
        )}
      </div>
    </div>
  );
}
