import { TimeValue } from "@shared/schema";

interface DigitalTimeDisplayProps {
  time: TimeValue;
  className?: string;
}

export function DigitalTimeDisplay({ time, className = "" }: DigitalTimeDisplayProps) {
  const formattedTime = `${time.hours}:${time.minutes.toString().padStart(2, "0")}`;

  return (
    <div
      className={`bg-primary text-primary-foreground rounded-2xl px-8 py-4 text-4xl font-bold text-center ${className}`}
      data-testid="digital-time-display"
    >
      {formattedTime}
    </div>
  );
}
