import { ProblemType } from "@shared/schema";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Clock, Keyboard, PenTool } from "lucide-react";

interface ProblemTypeSelectorProps {
  value: ProblemType;
  onChange: (type: ProblemType) => void;
}

const problemTypes: { value: ProblemType; label: string; icon: typeof Clock }[] = [
  { value: "matchDigital", label: "시간 맞추기", icon: Clock },
  { value: "readInput", label: "시간 읽기", icon: Keyboard },
  { value: "drawTime", label: "시간 그리기", icon: PenTool },
];

export function ProblemTypeSelector({ value, onChange }: ProblemTypeSelectorProps) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as ProblemType)} className="w-full">
      <TabsList className="grid w-full grid-cols-3 h-auto" data-testid="problem-type-selector">
        {problemTypes.map((type) => {
          const Icon = type.icon;
          return (
            <TabsTrigger
              key={type.value}
              value={type.value}
              className="flex items-center gap-2 py-3"
              data-testid={`problem-type-${type.value}`}
            >
              <Icon className="w-5 h-5" />
              <span className="hidden sm:inline">{type.label}</span>
            </TabsTrigger>
          );
        })}
      </TabsList>
    </Tabs>
  );
}
