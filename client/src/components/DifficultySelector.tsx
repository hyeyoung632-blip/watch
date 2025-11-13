import { DifficultyLevel } from "@shared/schema";
import { Button } from "@/components/ui/button";

interface DifficultySelectorProps {
  value: DifficultyLevel;
  onChange: (difficulty: DifficultyLevel) => void;
}

const difficulties: { value: DifficultyLevel; label: string }[] = [
  { value: "hour", label: "정각" },
  { value: "half", label: "30분" },
  { value: "fiveMin", label: "5분" },
  { value: "oneMin", label: "1분" },
];

export function DifficultySelector({ value, onChange }: DifficultySelectorProps) {
  return (
    <div className="flex flex-wrap gap-2 justify-center" data-testid="difficulty-selector">
      {difficulties.map((difficulty) => (
        <Button
          key={difficulty.value}
          variant={value === difficulty.value ? "default" : "outline"}
          onClick={() => onChange(difficulty.value)}
          className="min-w-24"
          data-testid={`difficulty-${difficulty.value}`}
        >
          {difficulty.label}
        </Button>
      ))}
    </div>
  );
}
