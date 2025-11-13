import { useEffect } from "react";
import { TimeValue } from "@shared/schema";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { playCorrectSound, playIncorrectSound } from "@/lib/sounds";
import happyClockImage from "@assets/generated_images/Happy_celebrating_clock_character_09b0865b.png";
import encouragingClockImage from "@assets/generated_images/Encouraging_supportive_clock_character_d8853de3.png";

interface FeedbackMessageProps {
  isCorrect: boolean;
  correctAnswer: TimeValue;
  onNext: () => void;
}

export function FeedbackMessage({ isCorrect, correctAnswer, onNext }: FeedbackMessageProps) {
  const correctTimeStr = `${correctAnswer.hours}:${correctAnswer.minutes.toString().padStart(2, "0")}`;

  useEffect(() => {
    if (isCorrect) {
      playCorrectSound();
    } else {
      playIncorrectSound();
    }
  }, [isCorrect]);

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50" data-testid="feedback-overlay">
      <div className="max-w-md w-full mx-4">
        <Alert
          className={`p-8 ${
            isCorrect
              ? "bg-primary/10 border-primary"
              : "bg-destructive/10 border-destructive"
          }`}
        >
          <div className="flex flex-col items-center gap-4">
            {isCorrect ? (
              <img 
                src={happyClockImage} 
                alt="Happy clock character" 
                className="w-40 h-40 animate-[bounce_0.5s_ease-in-out]" 
                data-testid="icon-success"
              />
            ) : (
              <img 
                src={encouragingClockImage} 
                alt="Encouraging clock character" 
                className="w-40 h-40 animate-[bounce_0.5s_ease-in-out]" 
                data-testid="icon-error"
              />
            )}
            <AlertTitle className="text-3xl font-bold text-center">
              {isCorrect ? "정답입니다!" : "다시 한번 생각해봐요!"}
            </AlertTitle>
            <AlertDescription className="text-xl text-center">
              {isCorrect ? (
                "훌륭해요! 다음 문제로 넘어가요!"
              ) : (
                <>
                  정답은 <span className="font-bold">{correctTimeStr}</span> 입니다.
                </>
              )}
            </AlertDescription>
            <button
              onClick={onNext}
              className="mt-4 px-8 py-3 bg-primary text-primary-foreground rounded-lg text-xl font-semibold hover-elevate active-elevate-2"
              data-testid="button-next"
            >
              다음 문제
            </button>
          </div>
        </Alert>
      </div>
    </div>
  );
}
