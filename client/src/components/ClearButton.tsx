import { Button } from "@/components/ui/button";

interface ClearButtonProps {
  onClear: () => void;
  label?: string;
}

export function ClearButton({ onClear, label = "Clear" }: ClearButtonProps) {
  return (
    <Button
      variant="outline"
      size="sm"
      className="text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30"
      onClick={onClear}
    >
      {label}
    </Button>
  );
}
