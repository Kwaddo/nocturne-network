import { useEffect, useState } from "react";
import { FaUsers } from "react-icons/fa";
import { MdGroupAdd } from "react-icons/md";
import { AnimatePresence, motion } from "framer-motion";
import BrowseGroups from "./browseGroups";

const fakeChannels = [
  { icon: "http://localhost:8080/uploads/postsMedia/1749753481691176288_creepy.png", name: "bobo" },
  { icon: "http://localhost:8080/uploads/postsMedia/1749753481691176288_creepy.png", name: "bebe" },
  { icon: "http://localhost:8080/uploads/postsMedia/1749753481691176288_creepy.png", name: "haha" },
  { icon: "http://localhost:8080/uploads/postsMedia/1749753481691176288_creepy.png", name: "Noctorneeeeeeeeeeeeeeeee" },
  { icon: "http://localhost:8080/uploads/postsMedia/1749753481691176288_creepy.png", name: "yoyo" },
];

const utils = [
  { icon: <MdGroupAdd size={26} />, name: "Create Channel", tooltip: "Create" },
  { icon: <FaUsers size={26} />, name: "Browse Channels", tooltip: "Browse" },
];

const BottomNav = () => {
  const [showBrowser, setShowBrowser] = useState(false);
  const [isShrunk, setIsShrunk] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      if (window.scrollY > lastScrollY && window.scrollY > 20) {
        setIsShrunk(true); 
      } else {
        setIsShrunk(false); 
      }
      lastScrollY = window.scrollY;
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex justify-center bg-transparent pointer-events-none">
      <motion.div
        animate={{ height: isShrunk ? "3.5rem" : "5.25rem", paddingTop: isShrunk ? "0.25rem" : "0.75rem", paddingBottom: isShrunk ? "0.25rem" : "0.75rem" }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
        className="w-full max-w-5xl mx-auto bg-black/40 backdrop-blur-md border-t border-neonBlueBorder rounded-t-3xl shadow-[0_-2px_20px_rgba(255,255,255,0.05)] px-5 flex justify-between items-center gap-2 md:gap-4 pointer-events-auto"
      >
        <AnimatePresence>
          {showBrowser && (
            <BrowseGroups
              show={showBrowser}
              setShowBrowser={setShowBrowser}
              channels={fakeChannels}
            />
          )}
        </AnimatePresence>

        {/* Channels */}
        <div className="flex flex-1 gap-3 overflow-x-auto no-scrollbar">
          {fakeChannels.map((item) => (
            <button
              key={item.name}
              className="flex flex-col mb-3 items-center justify-center rounded-2xl text-whitesmoke group cursor-pointer transition-all shadow-sm"
            >
              <div className="relative h-4 w-[50px]">
                <div
                  title={item.name}
                  className="absolute bg-black p-1 pb-0 left-1/2 group-hover:text-neonBlue -translate-x-1/2 text-xs text-white opacity-0 group-hover:opacity-100 group-hover:-translate-y-1.5 transition-all duration-300 pointer-events-none max-w-20 truncate whitespace-nowrap text-center"
                >
                  {item.name}
                </div>
              </div>
              <img
                src={item.icon}
                alt={item.name}
                className="w-8 h-8 rounded-full object-cover"
              />
            </button>
          ))}
        </div>

        {/* Divider */}
        <div className="h-full w-px bg-gradient-to-b from-transparent via-neonBlueBorder to-transparent" />

        {/* Utilities */}
        <div className="flex gap-2 sm:gap-3">
          {utils.map((item) => (
            <div key={item.name} className="relative group">
              <button
                id={item.tooltip === "Browse" ? "browseIcon" : "createIcon"}
                onClick={item.tooltip === "Browse" ? () => setShowBrowser((prev) => !prev) : () => console.log("Create Channel")}
                className={`flex peer cursor-pointer items-center justify-center size-10 rounded-xl transition-all shadow-sm ${
                  showBrowser && item.tooltip === "Browse"
                    ? "text-neonBlue"
                    : "text-whitesmoke hover:text-neonBlue"
                }`}
              >
                {item.icon}
              </button>

              <span
                className={`absolute bottom-7 left-1/2 -translate-x-1/2 px-2 py-1 text-xs rounded-md shadow-lg transition-all duration-300 pointer-events-none
                    ${item.tooltip === "Browse" && showBrowser
                    ? "opacity-100 -translate-y-1 text-neonBlue"
                    : "opacity-0 group-hover:opacity-100 group-hover:-translate-y-1 peer-hover:text-neonBlue"}
                `}
              >
                {item.tooltip}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </nav>
  );
};

export default BottomNav;
