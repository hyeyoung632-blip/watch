import { useState } from "react";
import { TimeValue } from "@shared/schema";
import { AnalogClock } from "./AnalogClock";
import { Button } from "@/components/ui/button";

interface MatchDigitalProblemProps {
  correctTime: TimeValue;
  options: TimeValue[];
  onAnswer: (answer: TimeValue) => void;
  disabled?: boolean;
}

export function MatchDigitalProblem({
  correctTime,
  options,
  onAnswer,
  disabled = false,
}: MatchDigitalProblemProps) {
  const [selectedOption, setSelectedOption] = useState<TimeValue | null>(null);

  const handleSelect = (option: TimeValue) => {
    if (disabled) return;
    setSelectedOption(option);
  };

  const handleSubmit = () => {
    if (selectedOption && !disabled) {
      onAnswer(selectedOption);
    }
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex justify-center">
        <AnalogClock time={correctTime} size={400} colorScheme="green" className="mx-auto" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full max-w-4xl">
        {options.map((option, index) => {
          const timeStr = `${option.hours}:${option.minutes.toString().padStart(2, "0")}`;
          const isSelected =
            selectedOption?.hours === option.hours && selectedOption?.minutes === option.minutes;

          return (
            <Button
              key={index}
              variant={isSelected ? "default" : "outline"}
              size="lg"
              onClick={() => handleSelect(option)}
              className="text-3xl font-bold h-20 rounded-full"
              disabled={disabled}
              data-testid={`option-${index}`}
            >
              {timeStr}
            </Button>
          );
        })}
      </div>

      <Button
        onClick={handleSubmit}
        disabled={!selectedOption || disabled}
        size="lg"
        className="min-w-40 text-xl font-semibold"
        data-testid="button-submit"
      >
        누르고 확인
      </Button>
    </div>
  );
}
