import { motion } from "framer-motion";

export default function TypingIndicator() {
    return (
        <div className="flex relative items-end space-x-1 bg-[var(--msg-text)] w-fit p-3 rounded-lg mt-1">
            <div className={`w-[15px] h-[15px] absolute bottom-0 left-[-5px] rotate-270 bg-[var(--msg-text)] clip-right-triangle`}></div>
            {[0, 0.2, 0.4].map((delay, index) => (
                <motion.div
                    key={index}
                    className="w-[6.5px] h-[6.5px] bg-[var(--text)] rounded-full"
                    animate={{
                        y: [0, -2, 2, 0], // bounce up and down
                    }}
                    transition={{
                        duration: 0.4,
                        ease: "easeInOut",
                        repeat: Infinity,
                        repeatDelay: 0.8,
                        delay,
                    }}
                />
            ))}
        </div>
    );
}
