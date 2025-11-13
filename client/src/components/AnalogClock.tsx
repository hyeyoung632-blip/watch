import { useEffect, useRef, useState } from "react";
import { TimeValue } from "@shared/schema";

interface AnalogClockProps {
  time: TimeValue;
  size?: number;
  className?: string;
  draggable?: boolean;
  onTimeChange?: (time: TimeValue) => void;
  colorScheme?: "green" | "yellow" | "red" | "orange" | "blue";
}

export function AnalogClock({
  time,
  size = 400,
  className = "",
  draggable = false,
  onTimeChange,
  colorScheme = "green",
}: AnalogClockProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState<"hour" | "minute" | null>(null);

  const colorSchemes = {
    green: {
      border: "#22c55e",
      face: "#ffffff",
      numbers: "#0f172a",
      hourHand: "#22c55e",
      minuteHand: "#16a34a",
      center: "#15803d",
    },
    yellow: {
      border: "#eab308",
      face: "#ffffff",
      numbers: "#0f172a",
      hourHand: "#eab308",
      minuteHand: "#ca8a04",
      center: "#a16207",
    },
    red: {
      border: "#ef4444",
      face: "#ffffff",
      numbers: "#0f172a",
      hourHand: "#ef4444",
      minuteHand: "#dc2626",
      center: "#b91c1c",
    },
    orange: {
      border: "#f97316",
      face: "#ffffff",
      numbers: "#0f172a",
      hourHand: "#f97316",
      minuteHand: "#ea580c",
      center: "#c2410c",
    },
    blue: {
      border: "#3b82f6",
      face: "#ffffff",
      numbers: "#0f172a",
      hourHand: "#3b82f6",
      minuteHand: "#2563eb",
      center: "#1d4ed8",
    },
  };

  const colors = colorSchemes[colorScheme];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scale = window.devicePixelRatio;
    canvas.width = size * scale;
    canvas.height = size * scale;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.scale(scale, scale);

    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size * 0.4;

    ctx.clearRect(0, 0, size, size);

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 15, 0, 2 * Math.PI);
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 5, 0, 2 * Math.PI);
    ctx.fillStyle = colors.face;
    ctx.fill();

    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 4;
    ctx.stroke();

    for (let i = 1; i <= 12; i++) {
      const angle = (i * 30 - 90) * (Math.PI / 180);
      const x = centerX + Math.cos(angle) * radius * 0.8;
      const y = centerY + Math.sin(angle) * radius * 0.8;

      ctx.fillStyle = colors.numbers;
      ctx.font = `bold ${size * 0.08}px Nunito, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(i.toString(), x, y);
    }

    for (let i = 0; i < 60; i++) {
      const angle = (i * 6 - 90) * (Math.PI / 180);
      const isHourMark = i % 5 === 0;
      const markLength = isHourMark ? 12 : 6;
      const markWidth = isHourMark ? 3 : 1.5;

      const startX = centerX + Math.cos(angle) * (radius - 5);
      const startY = centerY + Math.sin(angle) * (radius - 5);
      const endX = centerX + Math.cos(angle) * (radius - 5 - markLength);
      const endY = centerY + Math.sin(angle) * (radius - 5 - markLength);

      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = colors.numbers;
      ctx.lineWidth = markWidth;
      ctx.stroke();
    }

    const hourAngle = ((time.hours % 12) * 30 + time.minutes * 0.5 - 90) * (Math.PI / 180);
    const minuteAngle = (time.minutes * 6 - 90) * (Math.PI / 180);

    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(
      centerX + Math.cos(hourAngle) * radius * 0.5,
      centerY + Math.sin(hourAngle) * radius * 0.5
    );
    ctx.strokeStyle = colors.hourHand;
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(
      centerX + Math.cos(minuteAngle) * radius * 0.75,
      centerY + Math.sin(minuteAngle) * radius * 0.75
    );
    ctx.strokeStyle = colors.minuteHand;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, 8, 0, 2 * Math.PI);
    ctx.fillStyle = colors.center;
    ctx.fill();
  }, [time, size, colors]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!draggable || !onTimeChange) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = size / 2;
    const centerY = size / 2;
    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < size * 0.2) {
      setIsDragging("hour");
    } else if (distance < size * 0.35) {
      setIsDragging("minute");
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging || !onTimeChange) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = size / 2;
    const centerY = size / 2;
    const dx = x - centerX;
    const dy = y - centerY;

    let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    if (angle < 0) angle += 360;

    if (isDragging === "hour") {
      const hours = Math.round(angle / 30) % 12 || 12;
      onTimeChange({ ...time, hours });
    } else if (isDragging === "minute") {
      const minutes = Math.round(angle / 6) % 60;
      onTimeChange({ hours: time.hours, minutes });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(null);
  };

  return (
    <canvas
      ref={canvasRef}
      className={`${className} ${draggable ? "cursor-grab active:cursor-grabbing" : ""}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      data-testid="analog-clock"
    />
  );
}
