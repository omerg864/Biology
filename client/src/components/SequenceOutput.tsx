import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface SequenceOutputProps {
  label?: string;
  value: string;
  colorize?: boolean;
}

const NUCLEOTIDE_COLORS: Record<string, string> = {
  A: "text-emerald-400",
  T: "text-amber-400",
  U: "text-amber-400",
  G: "text-cyan-400",
  C: "text-rose-400",
};

export function SequenceOutput({
  label = "Result",
  value,
  colorize = true,
}: SequenceOutputProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">{label}</Label>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-xs"
          onClick={handleCopy}
          disabled={!value}
        >
          {copied ? "✓ Copied" : "Copy"}
        </Button>
      </div>
      <div className="min-h-[60px] rounded-md border bg-muted/50 p-3 font-mono text-sm tracking-wider break-all">
        {value ? (
          colorize ? (
            value.split("").map((ch, i) => (
              <span key={i} className={NUCLEOTIDE_COLORS[ch] || ""}>
                {ch}
              </span>
            ))
          ) : (
            value
          )
        ) : (
          <span className="text-muted-foreground italic">
            Output will appear here...
          </span>
        )}
      </div>
      {value && (
        <div className="text-xs text-muted-foreground">
          {value.length} characters
        </div>
      )}
    </div>
  );
}
