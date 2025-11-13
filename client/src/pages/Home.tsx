import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DifficultyLevel, ProblemType, TimeValue, CheckAnswerResponse, GenerateProblemResponse } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { DifficultySelector } from "@/components/DifficultySelector";
import { ProblemTypeSelector } from "@/components/ProblemTypeSelector";
import { MatchDigitalProblem } from "@/components/MatchDigitalProblem";
import { ReadInputProblem } from "@/components/ReadInputProblem";
import { DrawTimeProblem } from "@/components/DrawTimeProblem";
import { FeedbackMessage } from "@/components/FeedbackMessage";
import { ScoreDisplay } from "@/components/ScoreDisplay";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, RefreshCw } from "lucide-react";

export default function Home() {
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("hour");
  const [problemType, setProblemType] = useState<ProblemType>("matchDigital");
  const [feedback, setFeedback] = useState<CheckAnswerResponse | null>(null);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const { data: problemData, isLoading: isProblemLoading } = useQuery<GenerateProblemResponse>({
    queryKey: ["/api/problems/generate", difficulty, problemType, sessionId],
    queryFn: async () => {
      const params = new URLSearchParams({
        difficulty,
        type: problemType,
      });
      if (sessionId) {
        params.append("sessionId", sessionId);
      }
      const response = await fetch(`/api/problems/generate?${params}`);
      if (!response.ok) {
        throw new Error("Failed to fetch problem");
      }
      const data = await response.json();
      setSessionId(data.sessionId);
      return data;
    },
  });

  const checkAnswerMutation = useMutation({
    mutationFn: async (userAnswer: TimeValue) => {
      if (!problemData?.sessionId || !problemData?.problem?.id) {
        throw new Error("No session ID or problem ID");
      }
      const response = await apiRequest(
        "POST",
        "/api/problems/check",
        {
          problemId: problemData.problem.id,
          userAnswer,
          sessionId: problemData.sessionId,
        }
      );
      return await response.json() as CheckAnswerResponse;
    },
    onSuccess: (data) => {
      setFeedback(data);
      setScore(data.score);
      setTotal(data.total);
    },
  });

  const handleAnswer = (answer: TimeValue) => {
    checkAnswerMutation.mutate(answer);
  };

  const handleNext = () => {
    setFeedback(null);
    queryClient.invalidateQueries({ queryKey: ["/api/problems/generate"] });
  };

  const handleDifficultyChange = (newDifficulty: DifficultyLevel) => {
    setDifficulty(newDifficulty);
    setFeedback(null);
    setSessionId(null);
    setScore(0);
    setTotal(0);
    queryClient.invalidateQueries({ queryKey: ["/api/problems/generate"] });
  };

  const handleProblemTypeChange = (newType: ProblemType) => {
    setProblemType(newType);
    setFeedback(null);
    setSessionId(null);
    setScore(0);
    setTotal(0);
    queryClient.invalidateQueries({ queryKey: ["/api/problems/generate"] });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
          <h1 className="text-5xl sm:text-6xl font-bold text-primary" data-testid="text-title">
            시계 읽기 연습
          </h1>
          <ScoreDisplay score={score} total={total} />
        </div>

        <div className="space-y-8">
          <Card className="p-6 sm:p-8">
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-medium mb-3 text-center">난이도 선택</h2>
                <DifficultySelector value={difficulty} onChange={handleDifficultyChange} />
              </div>

              <div>
                <h2 className="text-lg font-medium mb-3 text-center">문제 유형</h2>
                <ProblemTypeSelector value={problemType} onChange={handleProblemTypeChange} />
              </div>
            </div>
          </Card>

          <Card className="p-8 sm:p-12">
            {isProblemLoading ? (
              <div className="flex flex-col items-center gap-8">
                <Skeleton className="w-full h-12" />
                <Skeleton className="w-96 h-96 rounded-full" />
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full max-w-4xl">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-20 rounded-full" />
                  ))}
                </div>
              </div>
            ) : problemData?.completed ? (
              <div className="flex flex-col items-center gap-6" data-testid="completion-message">
                <Trophy className="w-32 h-32 text-primary animate-[bounce_1s_ease-in-out_3]" data-testid="icon-trophy" />
                <h2 className="text-3xl sm:text-4xl font-bold text-center text-primary">
                  축하합니다! 30문제를 모두 완료했습니다!
                </h2>
                <div className="bg-primary/10 rounded-lg p-6 space-y-2" data-testid="stats-summary">
                  <p className="text-2xl font-semibold text-center">
                    점수: {problemData.stats?.score} / {problemData.stats?.total}
                  </p>
                  <p className="text-xl text-center text-muted-foreground">
                    정답률: {problemData.stats?.accuracy}%
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 mt-4">
                  <Button
                    size="lg"
                    onClick={() => {
                      setSessionId(null);
                      setScore(0);
                      setTotal(0);
                      queryClient.invalidateQueries({ queryKey: ["/api/problems/generate"] });
                    }}
                    data-testid="button-new-session"
                  >
                    <RefreshCw className="mr-2 h-5 w-5" />
                    같은 난이도로 다시 시작
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => {
                      setSessionId(null);
                      setScore(0);
                      setTotal(0);
                    }}
                    data-testid="button-change-difficulty"
                  >
                    다른 난이도 선택
                  </Button>
                </div>
              </div>
            ) : problemData?.problem ? (
              <>
                <h2 className="text-2xl sm:text-3xl font-semibold mb-8 text-center">
                  {problemType === "matchDigital" && "시계가 가리키는 시간을 선택하세요"}
                  {problemType === "readInput" && "시계를 보고 시간을 입력하세요"}
                  {problemType === "drawTime" && "주어진 시간을 시계에 그려보세요"}
                </h2>

                {problemType === "matchDigital" && problemData.problem.options && (
                  <MatchDigitalProblem
                    correctTime={problemData.problem.correctTime}
                    options={problemData.problem.options}
                    onAnswer={handleAnswer}
                    disabled={checkAnswerMutation.isPending || !!feedback}
                  />
                )}

                {problemType === "readInput" && (
                  <ReadInputProblem
                    correctTime={problemData.problem.correctTime}
                    onAnswer={handleAnswer}
                    disabled={checkAnswerMutation.isPending || !!feedback}
                  />
                )}

                {problemType === "drawTime" && (
                  <DrawTimeProblem
                    correctTime={problemData.problem.correctTime}
                    onAnswer={handleAnswer}
                    disabled={checkAnswerMutation.isPending || !!feedback}
                  />
                )}
              </>
            ) : null}
          </Card>
        </div>
      </div>

      {feedback && (
        <FeedbackMessage
          isCorrect={feedback.isCorrect}
          correctAnswer={feedback.correctAnswer}
          onNext={handleNext}
        />
      )}
    </div>
  );
}
