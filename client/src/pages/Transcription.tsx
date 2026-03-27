import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/ui/button";
import { SequenceInput } from "@/components/SequenceInput";
import { SequenceOutput } from "@/components/SequenceOutput";
import { ClearButton } from "@/components/ClearButton";
import { TabLayout } from "@/components/TabLayout";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { transcribe, cleanSequence } from "@/lib/biology";
import type { SequenceType } from "@/lib/biology";

interface TranscriptionFormData {
  sequence: string;
  type: SequenceType;
  direction: "DNA_TO_RNA" | "RNA_TO_DNA";
}

const STORAGE_KEY = "biolab-transcribe-tab";

export function TranscriptionPage() {
  const [stored, setStored, clearStored] = useLocalStorage<TranscriptionFormData>(
    STORAGE_KEY,
    { sequence: "", type: "DNA", direction: "DNA_TO_RNA" }
  );

  const form = useForm({
    defaultValues: stored,
    onSubmit: () => {},
  });

  const { sequence: currentSequence, direction: currentDirection } = form.state.values;
  const currentType = currentDirection === "DNA_TO_RNA" ? "DNA" : "RNA";

  const cleaned = cleanSequence(currentSequence);
  const result = cleaned ? transcribe(cleaned, currentDirection) : "";

  const toggleDirection = () => {
    const newDir =
      currentDirection === "DNA_TO_RNA" ? "RNA_TO_DNA" : "DNA_TO_RNA";
    form.setFieldValue("direction", newDir);
    form.setFieldValue("sequence", "");
    setStored({ sequence: "", type: newDir === "DNA_TO_RNA" ? "DNA" : "RNA", direction: newDir });
  };

  const handleClear = () => {
    form.setFieldValue("sequence", "");
    form.setFieldValue("direction", "DNA_TO_RNA");
    clearStored();
  };

  return (
    <TabLayout
      title="Transcription"
      description="Convert between DNA and RNA sequences."
      actions={<ClearButton onClear={handleClear} />}
    >
      <div className="flex items-center gap-3">
        <Button
          variant={currentDirection === "DNA_TO_RNA" ? "default" : "outline"}
          size="sm"
          onClick={() => {
            if (currentDirection !== "DNA_TO_RNA") toggleDirection();
          }}
        >
          DNA → RNA
        </Button>
        <Button
          variant={currentDirection === "RNA_TO_DNA" ? "default" : "outline"}
          size="sm"
          onClick={() => {
            if (currentDirection !== "RNA_TO_DNA") toggleDirection();
          }}
        >
          RNA → DNA
        </Button>
      </div>

      <form.Field name="sequence">
        {(field) => (
          <SequenceInput
            value={field.state.value}
            onChange={(v) => {
              field.handleChange(v);
              setStored({ sequence: v, type: currentType as SequenceType, direction: currentDirection });
            }}
            type={currentType as SequenceType}
            showTypeSelector={false}
            label={`Input ${currentType} Sequence`}
            placeholder={`Enter ${currentType} sequence...`}
          />
        )}
      </form.Field>

      <SequenceOutput
        label={`${currentDirection === "DNA_TO_RNA" ? "RNA" : "DNA"} Result`}
        value={result}
      />
    </TabLayout>
  );
}
