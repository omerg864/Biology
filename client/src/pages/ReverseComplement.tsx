import { useNavigate } from "react-router-dom";
import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/ui/button";
import { SequenceInput } from "@/components/SequenceInput";
import { SequenceOutput } from "@/components/SequenceOutput";
import { ClearButton } from "@/components/ClearButton";
import { TabLayout } from "@/components/TabLayout";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { reverseComplement, cleanSequence } from "@/lib/biology";
import type { SequenceType } from "@/lib/biology";

interface RCFormData {
  sequence: string;
  type: SequenceType;
}

const STORAGE_KEY = "biolab-rc-tab";

export function ReverseComplementPage() {
  const navigate = useNavigate();
  const [stored, setStored, clearStored] = useLocalStorage<RCFormData>(
    STORAGE_KEY,
    { sequence: "", type: "DNA" }
  );

  const form = useForm({
    defaultValues: stored,
    onSubmit: () => {
      // no-op — computed reactively
    },
  });

  const { sequence: currentSequence, type: currentType } = form.state.values;
  const cleaned = cleanSequence(currentSequence);
  const result = cleaned ? reverseComplement(cleaned, currentType) : "";

  const handleSendToCompare = () => {
    navigate(
      `/compare?seq1=${encodeURIComponent(cleaned)}&seq2=${encodeURIComponent(
        result
      )}&type=${currentType}`
    );
  };

  const handleClear = () => {
    form.setFieldValue("sequence", "");
    form.setFieldValue("type", "DNA");
    clearStored();
  };

  return (
    <TabLayout
      title="Reverse Complement"
      description="Generate the reverse complement of a DNA or RNA sequence."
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
            placeholder="Enter DNA/RNA sequence (e.g., ATCGATCG)..."
          />
        )}
      </form.Field>

      <SequenceOutput label="Reverse Complement" value={result} />

      {result && (
        <div className="flex justify-end">
          <Button onClick={handleSendToCompare} variant="secondary" size="sm">
            Send to Compare →
          </Button>
        </div>
      )}
    </TabLayout>
  );
}
