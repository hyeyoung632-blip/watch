import { Trophy } from "lucide-react";

interface ScoreDisplayProps {
  score: number;
  total: number;
}

export function ScoreDisplay({ score, total }: ScoreDisplayProps) {
  return (
    <div className="flex items-center gap-2 bg-card border-2 border-card-border rounded-xl px-6 py-3" data-testid="score-display">
      <Trophy className="w-6 h-6 text-primary" />
      <span className="text-2xl font-bold">
        <span className="text-primary" data-testid="text-score">{score}</span>
        <span className="text-muted-foreground"> / </span>
        <span className="text-muted-foreground" data-testid="text-total">{total}</span>
      </span>
    </div>
  );
}
