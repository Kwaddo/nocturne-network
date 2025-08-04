import { motion, AnimatePresence } from "framer-motion";
import Stars from "@/components/ui/stars";
import { useStars } from "@/contexts/StarsContext";
import { getWavePath } from "@/lib/utils";
import { getWaves } from "@/lib/constants";
import { useState, useRef, useEffect } from "react";
import { useError } from "@/contexts/ErrorContext";

const waves = getWaves();
// Helper: get Y position of the main wave at a given X (px)
function getMainWaveY(x: number, width: number) {
  // Match the main wave's amplitude, offset, and frequency
  const amplitude = 20;
  const baseY = 100; // from getWavePath for main wave (index 0, smallWave false)
  const frequency = 1; // main wave
  const segmentLength = 400;
  const segments = 9;
  const totalLength = segmentLength * segments;
  // Normalize x to [0, totalLength]
  const t = (x / width) * totalLength;
  // Find which segment
  const i = Math.floor(t / segmentLength);
  const localT = (t - i * segmentLength) / segmentLength;
  // Control point and end point for this segment
  const controlY =
    baseY + Math.sin(((i + 0.5) * Math.PI) / frequency) * amplitude;
  const startY = baseY + Math.sin((i * Math.PI) / frequency) * amplitude;
  const endY = baseY + Math.sin(((i + 1) * Math.PI) / frequency) * amplitude;
  // Quadratic Bezier interpolation
  const bezier =
    (1 - localT) * (1 - localT) * startY +
    2 * (1 - localT) * localT * controlY +
    localT * localT * endY;
  return bezier;
}

const ErrorPage = ({
  message = "Oops! Something went wrong.",
  status = 404,
}: {
  message?: string;
  status?: number;
}) => {
  const { stars600 } = useStars();
  const { clearServerError } = useError();
  const [hideWaves] = useState(false);
  const [startTransition] = useState(false);

  // Boat animation state
  const [boatX, setBoatX] = useState(0); // px, relative to wave width
  const [containerWidth, setContainerWidth] = useState(0);
  const [boatAngle, setBoatAngle] = useState(0); // rocking angle
  const [tailAngle, setTailAngle] = useState(0); // tail wag
  const [earTwitch, setEarTwitch] = useState(0); // ear twitch
  const boatRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);

  // Animate boat swimming left to right and back, rocking, tail wag, and ear twitch
  useEffect(() => {
    let direction = 1;
    let x = 0;
    let lastTimestamp = performance.now();
    let raf: number;
    let t = 0;
    const speed = 60; // px per second
    function animate(ts: number) {
      const dt = (ts - lastTimestamp) / 1000;
      lastTimestamp = ts;
      x += direction * speed * dt;
      t += dt;
      if (containerWidth > 0) {
        if (x > containerWidth - 120) {
          x = containerWidth - 120;
          direction = -1;
        } else if (x < 0) {
          x = 0;
          direction = 1;
        }
        setBoatX(x);
        setBoatAngle(Math.sin(t * 1.2) * 5); // Rocking angle in degrees
        setTailAngle(Math.sin(t * 4) * 25); // Tail wag angle in degrees
        setEarTwitch(
          Math.sin(t * 2.5) * 8 * (Math.abs(Math.sin(t * 0.5)) > 0.95 ? 1 : 0)
        ); // Occasional twitch
      }
      raf = requestAnimationFrame(animate);
    }
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [containerWidth]);

  // Get container width for wave
  useEffect(() => {
    function updateWidth() {
      if (waveRef.current) {
        setContainerWidth(waveRef.current.offsetWidth);
      }
    }
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  // Calculate boat Y position on the wave
  const boatY =
    containerWidth > 0 ? getMainWaveY(boatX + 60, containerWidth) : 100;
  // 60 is half the boat SVG width, so it rides centered
  // Offset the boat to sit just above the wave
  const boatBottom = 28 + (120 - boatY); // 28 = wave SVG height - main wave baseY

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-b from-[var(--from)] via-[var(--via)] to-[var(--to)] text-center">
      <Stars stars={stars600} topValue={600} />
      {/* Animated Boat with Cat swimming on the wave */}
      <div
        ref={waveRef}
        className="absolute left-0 w-full h-44 z-20 pointer-events-none"
        style={{ bottom: 0 }}
      >
        <div
          ref={boatRef}
          style={{
            position: "absolute",
            left: boatX,
            bottom: boatBottom,
            width: 120,
            height: 80,
            pointerEvents: "none",
            transition: "none",
            transform: `rotate(${boatAngle}deg)`, // rocking
            transformOrigin: "60px 70px", // bottom center of boat
          }}
        >
          <svg
            width="120"
            height="80"
            viewBox="0 0 120 80"
            fill="none"
            xmlns="https://www.w3.org/2000/svg"
          >
            {/* Boat Hull (curved, wood color, more dynamic shape) */}
            <path
              d="M20 65 Q60 90 100 65 Q97 55 25 55 Q20 60 20 65 Z"
              fill="#8B5C2A"
              stroke="#5B3A1B"
              strokeWidth="2"
            />
            {/* Hull shading */}
            <path
              d="M25 62 Q60 80 95 62 Q93 58 27 58 Q25 60 25 62 Z"
              fill="#6d411b"
              opacity="0.18"
            />
            {/* Wood texture lines */}
            <path
              d="M30 63 Q60 78 90 63"
              stroke="#B8864B"
              strokeWidth="1.2"
              opacity="0.5"
            />
            <path
              d="M35 60 Q60 72 85 60"
              stroke="#B8864B"
              strokeWidth="0.9"
              opacity="0.35"
            />
            <path
              d="M40 67 Q60 75 80 67"
              stroke="#B8864B"
              strokeWidth="0.7"
              opacity="0.25"
            />
            {/* Anchor (metallic, hanging off the left side) */}
            <g>
              <path
                d="M23 68 Q21 74 25 74 Q29 74 27 68"
                stroke="#888"
                strokeWidth="1.2"
                fill="none"
              />
              <circle
                cx="25"
                cy="74"
                r="1.2"
                fill="#bbb"
                stroke="#888"
                strokeWidth="0.7"
              />
              <rect
                x="24.6"
                y="66.5"
                width="0.8"
                height="3"
                rx="0.4"
                fill="#bbb"
                stroke="#888"
                strokeWidth="0.3"
              />
            </g>
            {/* Deck */}
            <rect
              x="35"
              y="48"
              width="50"
              height="8"
              rx="3"
              fill="#B8864B"
              stroke="#5B3A1B"
              strokeWidth="1.2"
            />
            {/* Rope coil on deck */}
            <ellipse
              cx="42"
              cy="54"
              rx="3"
              ry="1.2"
              fill="#e5c07b"
              stroke="#bfa76a"
              strokeWidth="0.7"
            />
            <ellipse
              cx="42"
              cy="54"
              rx="1.5"
              ry="0.6"
              fill="none"
              stroke="#bfa76a"
              strokeWidth="0.5"
            />
            {/* Lifebuoy (red/white) */}
            <ellipse
              cx="28"
              cy="62"
              rx="4"
              ry="4"
              fill="#fff"
              stroke="#e53e3e"
              strokeWidth="1.2"
            />
            <path
              d="M28 58.5 A3.5 3.5 0 0 1 31.5 62"
              stroke="#e53e3e"
              strokeWidth="1.2"
            />
            <path
              d="M28 65.5 A3.5 3.5 0 0 1 24.5 62"
              stroke="#e53e3e"
              strokeWidth="1.2"
            />
            {/* Mast */}
            <rect x="59" y="20" width="2" height="28" rx="1" fill="#e5e7eb" />
            {/* Lantern (hanging from mast) */}
            <g>
              <rect
                x="58.5"
                y="47"
                width="3"
                height="7"
                rx="1.2"
                fill="#ffe066"
                stroke="#bfa100"
                strokeWidth="0.7"
                opacity="0.8"
              />
              <ellipse
                cx="60"
                cy="54.5"
                rx="2"
                ry="1.2"
                fill="#ffe066"
                opacity="0.5"
              />
            </g>
            {/* Flag */}
            <polygon points="61,22 75,26 61,30" fill="#00eaff" opacity="0.85" />
            {/* Cat Body (white) */}
            <ellipse
              cx="60"
              cy="44"
              rx="9"
              ry="10"
              fill="#fff"
              stroke="#e0e7ef"
              strokeWidth="1.2"
            />
            {/* Cat Head (white) */}
            <ellipse
              cx="60"
              cy="34"
              rx="7"
              ry="7"
              fill="#fff"
              stroke="#e0e7ef"
              strokeWidth="1.2"
            />
            {/* Cat Ears (left ear animated) */}
            <g
              style={{
                transform: `rotate(${earTwitch}deg)`,
                transformOrigin: "56px 29px",
              }}
            >
              <polygon
                points="54,29 57,24 58,33"
                fill="#fff"
                stroke="#e0e7ef"
                strokeWidth="0.7"
              />
              <polygon
                points="55,27 57,24.5 57,29"
                fill="#ffe066"
                opacity="0.7"
              />
            </g>
            <polygon
              points="66,29 63,24 62,33"
              fill="#fff"
              stroke="#e0e7ef"
              strokeWidth="0.7"
            />
            <polygon
              points="65,27 63,24.5 63,29"
              fill="#ffe066"
              opacity="0.7"
            />
            {/* Cat Face */}
            <ellipse cx="58.5" cy="34" rx="1.1" ry="1.3" fill="#3b82f6" />
            <ellipse cx="61.5" cy="34" rx="1.1" ry="1.3" fill="#3b82f6" />
            <ellipse cx="60" cy="37" rx="1.5" ry="0.7" fill="#222" />
            {/* Cat Nose (yellow shade) */}
            <ellipse cx="60" cy="36" rx="0.7" ry="0.4" fill="#ffe066" />
            {/* Cat Whiskers */}
            <path d="M56 36 Q54 36 52 35" stroke="#bbb" strokeWidth="0.7" />
            <path d="M56 37 Q54 37 52 38" stroke="#bbb" strokeWidth="0.7" />
            <path d="M64 36 Q66 36 68 35" stroke="#bbb" strokeWidth="0.7" />
            <path d="M64 37 Q66 37 68 38" stroke="#bbb" strokeWidth="0.7" />
            {/* Cat Paws (white) */}
            <ellipse
              cx="56.5"
              cy="51"
              rx="2"
              ry="1.1"
              fill="#fff"
              stroke="#e0e7ef"
              strokeWidth="0.7"
            />
            <ellipse
              cx="63.5"
              cy="51"
              rx="2"
              ry="1.1"
              fill="#fff"
              stroke="#e0e7ef"
              strokeWidth="0.7"
            />
            {/* Cat Tail (curled, white, animated) */}
            <g
              style={{
                transform: `rotate(${tailAngle}deg)`,
                transformOrigin: "68px 54px",
              }}
            >
              <path
                d="M68 54 Q78 60 66 62 Q70 58 68 54"
                stroke="#fff"
                strokeWidth="2"
                fill="none"
              />
              <path
                d="M68 54 Q78 60 66 62 Q70 58 68 54"
                stroke="#ffe066"
                strokeWidth="0.7"
                fill="none"
                opacity="0.5"
              />
            </g>
          </svg>
        </div>
      </div>
      {/* Main error card */}
      <motion.div
        className="flex-1 flex items-center justify-center p-4 z-10 relative"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div
          className="relative w-full max-w-md h-max"
          style={{ perspective: "1500px" }}
        >
          <div className="rounded-2xl bg-white/5 backdrop-blur-md p-10 overflow-hidden shadow-xl flex flex-col items-center">
            <h1 className="text-7xl font-bold text-[var(--neon-color)] drop-shadow-[0_0_8px_var(--neon-color),0_0_20px_var(--neon-color)]">
              {status}
            </h1>
            <h2 className="text-2xl font-semibold text-[var(--neon-color)] mb-4">
              {message}
            </h2>
            {status === 500 ? (
              <p className="text-[var(--text)] mb-6">
                Our server encountered an unexpected problem. Please try again
                later or contact support if the issue persists.
              </p>
            ) : (
              <p className="text-[var(--text)] mb-6">
                The page you are looking for might have been removed or is
                temporarily unavailable.
              </p>
            )}
            <a
              href="/"
              onClick={() => {
                if (status === 500) {
                  clearServerError();
                }
              }}
              className="text-[var(--text)] font-bold underline hover:text-[var(--neon-color)] transition-colors"
            >
              Go Home
            </a>
          </div>
        </div>
      </motion.div>
      {/* Fog */}
      <AnimatePresence>
        {!hideWaves && (
          <motion.div
            className="absolute bottom-0 w-full h-28 z-0 pointer-events-none"
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{
              opacity: 0,
              y: 100,
              transition: { duration: 0.6, ease: "easeInOut" },
            }}
          >
            <div className="w-full h-full bg-gradient-to-t from-[var(--from-fog)] via-[var(--via-fog)] to-transparent opacity-80 blur-sm" />
          </motion.div>
        )}
      </AnimatePresence>
      {/* Waves */}
      <AnimatePresence>
        {!hideWaves &&
          waves.map(
            (
              { opacity, offset, width, colors, smallWave, speed, amplitude },
              index
            ) => (
              <motion.div
                key={index}
                className="absolute left-0 w-full overflow-hidden leading-none pointer-events-none"
                initial={{ opacity, bottom: offset }}
                animate={{ opacity, bottom: offset }}
                exit={{
                  opacity: 0,
                  bottom: offset - 300,
                  transition: {
                    duration: 0.3,
                    ease: "easeOut",
                    delay: startTransition ? 0 : 0.1,
                  },
                }}
              >
                <svg
                  className={`relative block w-[${width}] h-44 ${
                    index % 2 === 0
                      ? `animate-wave-${index}`
                      : `animate-wave-slower-${index}`
                  }`}
                  xmlns="https://www.w3.org/2000/svg"
                  viewBox="0 0 3600 120"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient
                      id={`waveGradient${index}`}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor={colors[0]}
                        stopOpacity="0.6"
                      />
                      <stop
                        offset="100%"
                        stopColor={colors[1]}
                        stopOpacity="0.3"
                      />
                    </linearGradient>
                  </defs>
                  <path
                    d={getWavePath(index, smallWave, amplitude || 16)}
                    fill={`url(#waveGradient${index})`}
                  />
                </svg>
                <style>{`
                  @keyframes wave-${index} {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-30%); }
                  }
                  @keyframes wave-slower-${index} {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-30%); }
                  }
                  .animate-wave-${index} {
                    animation: wave-${index} ${speed}s linear infinite alternate;
                  }
                  .animate-wave-slower-${index} {
                    animation: wave-slower-${index} ${
                  speed * 1.6
                }s linear infinite alternate;
                  }
                `}</style>
              </motion.div>
            )
          )}
      </AnimatePresence>
    </div>
  );
};

export default ErrorPage;
