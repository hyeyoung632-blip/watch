import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Trophy, Target, TrendingUp, Clock } from "lucide-react";

interface UserStatistics {
  totalProblems: number;
  totalCorrect: number;
  accuracy: number;
  byDifficulty: Record<string, { total: number; correct: number; accuracy: number }>;
  byProblemType: Record<string, { total: number; correct: number; accuracy: number }>;
  recentSessions: Array<{
    id: string;
    difficulty: string;
    problemType: string;
    score: number;
    total: number;
    createdAt: string;
  }>;
}

const difficultyNames: Record<string, string> = {
  hour: "정각",
  half: "30분",
  fiveMin: "5분",
  oneMin: "1분",
};

const problemTypeNames: Record<string, string> = {
  matchDigital: "시간 맞추기",
  readInput: "시간 읽기",
  drawTime: "시간 그리기",
  timeCalculation: "시간 계산",
};

export default function Statistics() {
  const { data: stats, isLoading } = useQuery<UserStatistics>({
    queryKey: ["/api/statistics"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-2xl">통계를 불러오는 중...</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-2xl">통계를 불러올 수 없습니다</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-5xl sm:text-6xl font-bold text-primary mb-8" data-testid="text-statistics-title">
          학습 통계
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 hover-elevate" data-testid="card-total-problems">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-primary/10">
                <Target className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">총 문제 수</p>
                <p className="text-3xl font-bold" data-testid="text-total-problems">
                  {stats.totalProblems}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 hover-elevate" data-testid="card-total-correct">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-success/10">
                <Trophy className="h-8 w-8 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">맞힌 문제</p>
                <p className="text-3xl font-bold text-success" data-testid="text-total-correct">
                  {stats.totalCorrect}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 hover-elevate" data-testid="card-accuracy">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-secondary/10">
                <TrendingUp className="h-8 w-8 text-secondary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">정답률</p>
                <p className="text-3xl font-bold" data-testid="text-accuracy">
                  {stats.accuracy.toFixed(1)}%
                </p>
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card className="p-6">
            <h2 className="text-2xl font-semibold mb-6" data-testid="text-difficulty-stats-title">
              난이도별 통계
            </h2>
            <div className="space-y-4">
              {Object.entries(stats.byDifficulty).map(([difficulty, data]) => (
                <div key={difficulty} data-testid={`difficulty-stat-${difficulty}`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">{difficultyNames[difficulty]}</span>
                    <span className="text-sm text-muted-foreground">
                      {data.correct} / {data.total} ({data.accuracy.toFixed(0)}%)
                    </span>
                  </div>
                  <Progress value={data.accuracy} className="h-2" />
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-2xl font-semibold mb-6" data-testid="text-problemtype-stats-title">
              문제 유형별 통계
            </h2>
            <div className="space-y-4">
              {Object.entries(stats.byProblemType).map(([type, data]) => (
                <div key={type} data-testid={`problemtype-stat-${type}`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">{problemTypeNames[type]}</span>
                    <span className="text-sm text-muted-foreground">
                      {data.correct} / {data.total} ({data.accuracy.toFixed(0)}%)
                    </span>
                  </div>
                  <Progress value={data.accuracy} className="h-2" />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card className="p-6">
          <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2" data-testid="text-recent-sessions-title">
            <Clock className="h-6 w-6" />
            최근 학습 기록
          </h2>
          {stats.recentSessions.length > 0 ? (
            <div className="space-y-3">
              {stats.recentSessions.map((session, index) => (
                <div
                  key={session.id}
                  className="flex justify-between items-center p-4 rounded-md bg-accent/20 hover-elevate"
                  data-testid={`recent-session-${index}`}
                >
                  <div>
                    <p className="font-medium">
                      {difficultyNames[session.difficulty]} - {problemTypeNames[session.problemType]}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(session.createdAt).toLocaleString("ko-KR")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold">
                      {session.score} / {session.total}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {session.total > 0 ? ((session.score / session.total) * 100).toFixed(0) : 0}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">아직 학습 기록이 없습니다</p>
          )}
        </Card>
      </div>
    </div>
  );
}
