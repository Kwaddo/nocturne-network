import { twMerge } from "tailwind-merge";
import { WSMessage } from "@/types/entities/websocket.entity";

export function cn(...inputs: (string | undefined | false)[]) {
  return twMerge(inputs.filter(Boolean).join(" "));
}

export const inputColor = (val: string) =>
  `${val ? "border-[var(--neon-color)]" : "border-[var(--placeholder-600)]"} focus:border-[var(--neon-color)]`;
export const labelColor = (val: string) =>
  `${
    val ? "text-[var(--neon-color)]" : "text-[var(--text)]"
  } peer-placeholder-shown:text-[var(--placeholder-500)] peer-focus:text-[var(--neon-color)]`;

export const getWavePath = (
  index: number,
  smallWave = false,
  amplitude = 16
) => {
  const baseY = smallWave ? 100 - index * 3 : 100 - index * 8;
  const segmentLength = smallWave ? 150 : 400;
  const segments = smallWave ? 24 : 9;

  let path = `M0,${baseY}`;
  const frequency = smallWave ? 2 : 1;

  for (let i = 0; i < segments; i++) {
    const startX = segmentLength * i;
    const endX = segmentLength * (i + 1);

    const controlX = startX + segmentLength / 2;
    const controlY =
      baseY + Math.sin(((i + 0.5) * Math.PI) / frequency) * amplitude;

    const endY = baseY + Math.sin(((i + 1) * Math.PI) / frequency) * amplitude;

    path += ` Q${controlX},${controlY} ${endX},${endY}`;
  }

  path += ` L${segmentLength * segments},120 L0,120 Z`;
  return path;
};

export const flattenZodErrors = (errorObj: Record<string, unknown>) =>
  Object.values(errorObj).flatMap((e) =>
    Array.isArray(e)
      ? e
      : typeof e === "object" &&
        e !== null &&
        "_errors" in e &&
        Array.isArray((e as Record<string, unknown>)._errors)
      ? (e as Record<string, unknown>)._errors
      : []
  );

export const getErrorMessage = (body: unknown) => {
  const errorMessage = body as { message: string };

  return errorMessage.message;
};

export const isDuplicateMessage = (a: WSMessage, b: WSMessage): boolean => {
  return (
    a.from === b.from &&
    a.to === b.to &&
    a.text === b.text &&
    Math.abs(
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    ) < 2000
  );
};

export const isAlphaOnly = (str: string) => {
  return /^[A-Za-z]+$/.test(str);
};
