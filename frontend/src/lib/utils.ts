import { twMerge } from "tailwind-merge";

export function cn(...inputs: (string | undefined | false)[]) {
  return twMerge(inputs.filter(Boolean).join(" "));
}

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
      baseY +
      Math.sin(((i + 0.5) * Math.PI) / frequency) * amplitude;

    const endY =
      baseY +
      Math.sin(((i + 1) * Math.PI) / frequency) * amplitude;

    path += ` Q${controlX},${controlY} ${endX},${endY}`;
  }

  path += ` L${segmentLength * segments},120 L0,120 Z`;
  return path;
};