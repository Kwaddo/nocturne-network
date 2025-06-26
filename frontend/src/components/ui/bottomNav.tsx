import {
  Users,
} from "lucide-react";
import { FaUsers } from "react-icons/fa";
import { MdGroupAdd } from "react-icons/md";

const fakeChannels = [
  { icon: <Users size={22} />, name: "News" },
  { icon: <Users size={22} />, name: "Family" },
  { icon: <Users size={22} />, name: "Friends" },
  { icon: <Users size={22} />, name: "DogCharasjkndasasjkdnasdjknkasdn" },
];

// Tooltip titles for utility icons
const utils = [
  { icon: <MdGroupAdd size={26} />, name: "Create Channel", tooltip: "Create" },
  { icon: <FaUsers size={26} />, name: "Browse Channels", tooltip: "Browse" },
];

const BottomNav = () => {
  return (
    <div className="fixed bottom-0 left-0 w-full z-40">
      <div className="max-w-5xl mx-auto h-20.5 bg-black/40 backdrop-blur-md border-t border-neonBlueBorder rounded-t-3xl shadow-[0_-2px_20px_rgba(255,255,255,0.05)] px-4 flex justify-between items-center gap-2 md:gap-4">

        {/* Channels */}
        <div className="flex flex-1 gap-3 overflow-x-auto no-scrollbar">
          {fakeChannels.map((item) => (
            <button
              key={item.name}
              className="flex flex-col  mb-3 items-center justify-center rounded-2xl text-whitesmoke group cursor-pointer transition-all shadow-sm"
            >
              <div className="relative h-4 w-[50px]">
                <div
                  title={item.name}
                  className="absolute bg-black p-1 pb-0 left-1/2 group-hover:text-neonBlue -translate-x-1/2 text-xs text-white opacity-0 group-hover:opacity-100 group-hover:-translate-y-1.5 transition-all duration-300 pointer-events-none max-w-20 truncate whitespace-nowrap text-center"
                >
                  {item.name}
                </div>
              </div>
              <div className="border rounded-2xl p-2 group-hover:border-neonBlue group-hover:text-neonBlue transition-colors">
                {item.icon}
              </div>
            </button>
          ))}
        </div>


        {/* Divider */}
        <div className="h-full w-px bg-gradient-to-b from-transparent via-neonBlueBorder to-transparent" />

        {/* Utilities with Tooltip */}
        <div className="flex gap-2 sm:gap-3">
          {utils.map((item) => (
            <div key={item.name} className="relative group">
              <button
                className="flex peer cursor-pointer items-center justify-center size-10 rounded-xl text-whitesmoke hover:text-neonBlue transition-all shadow-sm"
              >
                {item.icon}
              </button>

              {/* Tooltip */}
              <span className="absolute peer-hover:text-neonBlue bottom-7 left-1/2 -translate-x-1/2 px-2 py-1 text-xs text-white rounded-md opacity-0 group-hover:opacity-100 group-hover:-translate-y-1 transition-all duration-300 pointer-events-none shadow-lg">
                {item.tooltip}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BottomNav;
