export const getWavePath = (
    index: number,
    smallWave = false,
    amplitude = 16
) => {
    const baseY = smallWave ? 100 - index * 3 : 100 - index * 8;
    const segmentLength = smallWave ? 150 : 400;
    const segments = smallWave ? 24 : 9;

    let path = `M0,${baseY}`;

    for (let i = 0; i < segments; i++) {
        const controlYOffset = (Math.random() * amplitude * 2) - amplitude * 1.5;
        const controlY = baseY + controlYOffset;
        const endYOffset = (Math.random() - 0.5) * amplitude * 1.4;
        const endY = baseY + endYOffset;

        const endX = segmentLength * (i + 1);
        path += ` Q${endX - segmentLength / 2},${controlY} ${endX},${endY}`;
    }

    path += ` L${segmentLength * segments},120 L0,120 Z`;
    return path;
};