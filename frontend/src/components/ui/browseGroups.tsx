import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

type Channel = {
    name: string;
    icon: string;
};

interface BrowseGroupsProps {
    show: boolean;
    setShowBrowser: (value: boolean) => void;
    channels: Channel[];
}

const BrowseGroups: React.FC<BrowseGroupsProps> = ({
    show,
    setShowBrowser,
    channels,
}) => {
    const [searchTerm, setSearchTerm] = useState("");
    const containerRef = useRef<HTMLDivElement>(null);

    const filteredChannels = channels.filter((channel) =>
        channel.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // 🟡 Step 2: Detect outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;

            if (target.closest("#browseIcon")) {
                return;
            }


            if (containerRef.current && !containerRef.current.contains(target)) {
                setShowBrowser(false);
            }
        };

        if (show) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [show, setShowBrowser]);

    const [animationDone, setAnimationDone] = useState(false);

    return (
        <>
            <motion.div
                ref={containerRef} // 🟡 Step 3: Attach ref
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "40vh", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 20, duration: 0.5 }}
                className="absolute bottom-20.5 right-0 w-35 sm:w-35 z-30 bg-black/40 shadow-xl border-t border-neonBlueBorder flex flex-col rounded-2xl backdrop-blur-md"
                onAnimationComplete={() => setAnimationDone(true)}
                onAnimationStart={() => setAnimationDone(false)}
            >
                <div className="flex items-center justify-center p-4 relative">
                    <h2 className="text-[1em] font-semibold text-neonBlue mr-2">
                        Channels
                    </h2>
                    <button
                        onClick={() => setShowBrowser(!show)}
                        className="text-gray-300 hover:text-neonBlue text-l leading-none cursor-pointer transition-all top-1 absolute right-2 focus:outline-none focus:ring-2"
                    >
                        ×
                    </button>
                </div>

                <span className="h-px bg-gradient-to-r from-transparent via-gray-50/40 to-transparent"></span>

                <div className="mt-3 m-2 relative">
                    <input
                        id="group-search"
                        placeholder=" "  // Important for placeholder-shown to work
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={`peer w-full bg-transparent outline-none placeholder-transparent text-slate-300 text-xs
                            border-b border-neonBlueBorder rounded-md px-3 py-2 transition duration-300 ease
                            focus:border focus:border-neonBlue hover:border-neonBlue
                            shadow-sm focus:shadow`}
                        autoFocus
                    />


                    <label
                        htmlFor="group-search"
                        className="absolute cursor-text bg-black px-1 left-2.5 top-2.5 text-slate-400 text-xs transition-all transform origin-left
                            peer-placeholder-shown:top-2.5
                            peer-placeholder-shown:text-xs
                            peer-placeholder-shown:text-slate-400

                            peer-focus:-top-2
                            peer-focus:text-xs
                            peer-focus:text-neonBlue
                            peer-focus:scale-90

                            peer-[&:not(:placeholder-shown)]:-top-2
                            peer-[&:not(:placeholder-shown)]:text-xs
                            peer-[&:not(:placeholder-shown)]:text-neonBlue
                            peer-[&:not(:placeholder-shown)]:scale-90"
                    >

                        Search...
                    </label>
                </div>
                <div
                    className={`p-4 overflow-x-hidden ${animationDone ? "overflow-y-auto" : "overflow-y-hidden"
                        } scroll scrollBar-Style`}
                >
                    <div className="space-y-2">
                        {filteredChannels.map((channel) => (
                            <motion.div
                                key={channel.name}
                                className="flex items-center gap-2 p-1 rounded-md border transition-all border-black/40 hover:border-neonBlueBorder cursor-pointer text-white"
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <img
                                    src={channel.icon}
                                    alt={channel.name}
                                    className="w-7 h-7 rounded-full object-cover"
                                />
                                <span className="text-[0.8em] truncate">{channel.name}</span>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </motion.div >

        </>
    );
};

export default BrowseGroups;
