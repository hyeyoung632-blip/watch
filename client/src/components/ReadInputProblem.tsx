import { useState } from "react";
import { TimeValue } from "@shared/schema";
import { AnalogClock } from "./AnalogClock";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ReadInputProblemProps {
  correctTime: TimeValue;
  onAnswer: (answer: TimeValue) => void;
  disabled?: boolean;
}

export function ReadInputProblem({ correctTime, onAnswer, disabled = false }: ReadInputProblemProps) {
  const [hours, setHours] = useState<string>("");
  const [minutes, setMinutes] = useState<string>("");

  const handleSubmit = () => {
    if (!hours || !minutes || disabled) return;

    const hoursNum = parseInt(hours);
    const minutesNum = parseInt(minutes);

    if (
      isNaN(hoursNum) ||
      isNaN(minutesNum) ||
      hoursNum < 1 ||
      hoursNum > 12 ||
      minutesNum < 0 ||
      minutesNum > 59
    ) {
      return;
    }

    onAnswer({ hours: hoursNum, minutes: minutesNum });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex justify-center">
        <AnalogClock time={correctTime} size={400} colorScheme="yellow" className="mx-auto" />
      </div>

      <div className="flex flex-col sm:flex-row gap-6 items-center justify-center w-full max-w-md">
        <div className="flex flex-col gap-2 w-32">
          <Label htmlFor="hours" className="text-lg font-medium text-center">
            시
          </Label>
          <Input
            id="hours"
            type="number"
            min="1"
            max="12"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            onKeyPress={handleKeyPress}
            className="text-3xl font-bold text-center h-16"
            placeholder="12"
            disabled={disabled}
            data-testid="input-hours"
          />
        </div>

        <span className="text-4xl font-bold">:</span>

        <div className="flex flex-col gap-2 w-32">
          <Label htmlFor="minutes" className="text-lg font-medium text-center">
            분
          </Label>
          <Input
            id="minutes"
            type="number"
            min="0"
            max="59"
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
            onKeyPress={handleKeyPress}
            className="text-3xl font-bold text-center h-16"
            placeholder="00"
            disabled={disabled}
            data-testid="input-minutes"
          />
        </div>
      </div>

      <Button
        onClick={handleSubmit}
        disabled={!hours || !minutes || disabled}
        size="lg"
        className="min-w-40 text-xl font-semibold"
        data-testid="button-submit"
      >
        누르고 확인
      </Button>
    </div>
  );
}
