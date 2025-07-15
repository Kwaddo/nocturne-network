import { Variants } from "framer-motion";

export const waves = [
  {
    opacity: 0.9,
    offset: 0,
    width: "350%",
    colors: ["#1c7bb3", "#001f2d"],
    speed: 10,
    amplitude: 20,
  },
  {
    opacity: 0.5,
    offset: 15,
    width: "700%",
    colors: ["#2e8bab", "#00344d"],
    speed: 18,
    amplitude: 14,
  },
  {
    opacity: 0.3,
    offset: 22,
    width: "900%",
    colors: ["#277a99", "#002a3d"],
    speed: 24,
    amplitude: 12,
  },
  {
    opacity: 0.15,
    offset: 34,
    width: "1300%",
    colors: ["#205a6e", "#001824"],
    speed: 32,
    amplitude: 6,
    smallWave: true,
  },
  {
    opacity: 0.05,
    offset: 50,
    width: "2000%",
    colors: ["#163040", "#001018"],
    speed: 40,
    amplitude: 2,
    smallWave: true,
  },
];

export const flipVariants: Variants = {
  hidden: {
    rotateY: -90,
    opacity: 0,
    transition: {
      duration: 0.3,
      ease: "easeIn",
    },
  },
  visible: {
    rotateY: 0,
    opacity: 1,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
  exit: {
    rotateY: 90,
    opacity: 0,
    transition: {
      duration: 0.3,
      ease: "easeIn",
    },
  },
};
