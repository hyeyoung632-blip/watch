import { useState } from "react";
import { TimeValue } from "@shared/schema";
import { AnalogClock } from "./AnalogClock";
import { DigitalTimeDisplay } from "./DigitalTimeDisplay";
import { Button } from "@/components/ui/button";

interface DrawTimeProblemProps {
  correctTime: TimeValue;
  onAnswer: (answer: TimeValue) => void;
  disabled?: boolean;
}

export function DrawTimeProblem({ correctTime, onAnswer, disabled = false }: DrawTimeProblemProps) {
  const [userTime, setUserTime] = useState<TimeValue>({ hours: 12, minutes: 0 });

  const handleSubmit = () => {
    if (!disabled) {
      onAnswer(userTime);
    }
  };

  const handleTimeChange = (newTime: TimeValue) => {
    if (!disabled) {
      setUserTime(newTime);
    }
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex justify-center">
        <DigitalTimeDisplay time={correctTime} />
      </div>

      <div className="text-2xl font-semibold text-muted-foreground">
        시계 바늘을 드래그하여 위의 시간을 맞춰보세요
      </div>

      <div className="flex justify-center">
        <AnalogClock
          time={userTime}
          size={400}
          colorScheme="red"
          draggable={!disabled}
          onTimeChange={handleTimeChange}
          className="mx-auto"
        />
      </div>

      <Button
        onClick={handleSubmit}
        disabled={disabled}
        size="lg"
        className="min-w-40 text-xl font-semibold"
        data-testid="button-submit"
      >
        누르고 확인
      </Button>
    </div>
  );
}
