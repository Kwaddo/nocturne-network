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
        <motion.div
            ref={containerRef} // 🟡 Step 3: Attach ref
            initial={{ height: "20vh", opacity: 0 }}
            animate={{ height: "34vh", opacity: 1 }}
            exit={{ height: "20vh", opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20, duration: 0.5 }}
            className="absolute bottom-[5.2rem] right-0 w-35 z-30 bg-transparent border-t border-neonBlueBorder flex flex-col rounded-2xl"
            onAnimationComplete={() => setAnimationDone(true)}
            onAnimationStart={() => setAnimationDone(false)}
        >
            <div className="flex items-center justify-center p-4 pb-3 relative">
                <h3 className="text-[1.3em] cursor-default font-semibold text-neonBlue mr-2">
                    Channels
                </h3>
            </div>

            <div className="mx-3 relative">
                <input
                    id="group-search"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={`peer w-full bg-transparent outline-none placeholder-whitesmoke text-slate-300 text-xs
                            border-b border-neonBlueBorder focus:border-neonBlue rounded-md px-3 py-2 mb-3 transition duration-300 ease
                            shadow-sm focus:shadow`}
                    autoFocus
                />
            </div>
            <div
                className={`p-2 overflow-x-hidden ${animationDone ? "overflow-y-auto" : "overflow-y-hidden"
                    } scroll scrollBar-Style`}
            >
                <motion.div className="space-y-2 pt-0">
                    {filteredChannels.map((channel) => (
                        <div
                            key={channel.name}
                            className="h-[2.9rem] flex items-center gap-2 p-2 rounded-md transition-all duration-300 scale-90 hover:scale-100 hover:bg-white/10 cursor-pointer text-white"
                            title={channel.name}
                        >
                            <img
                                src={channel.icon}
                                alt={channel.name}
                                className="w-8 h-8 rounded-full object-cover"
                            />
                            <span className="text-[0.8em] truncate">{channel.name}</span>
                        </div>
                    ))}
                </motion.div>
            </div>
        </motion.div >
    );
};

export default BrowseGroups;
