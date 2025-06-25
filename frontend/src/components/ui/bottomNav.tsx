import {
  Newspaper,
  Users,
  Smile,
  Dog,
  
} from "lucide-react";
import { FaUsers} from "react-icons/fa";
import { MdGroupAdd } from "react-icons/md";

const fakeChannels = [
  { icon: <Newspaper size={22} />, name: "News" },
  { icon: <Users size={22} />, name: "Family" },
  { icon: <Smile size={22} />, name: "Friends" },
  { icon: <Dog size={22} />, name: "DogChat" },
];

const fakeUtils = [
  { icon: <MdGroupAdd size={26} />, name: "Create Channel" },
  { icon: <FaUsers size={26} />, name: "Create Channel" },
];

const BottomNav = () => {
  return (
    <div className="fixed bottom-0 left-0 w-full z-40">
      <div className="max-w-5xl mx-auto h-20 bg-black/40 backdrop-blur-md border-t border-white/10 rounded-t-3xl shadow-[0_-2px_20px_rgba(255,255,255,0.05)] px-4 flex justify-between items-center gap-2 md:gap-4">

        {/* Channels: 90% width */}
        <div className="flex flex-1 gap-2 sm:gap-4 overflow-x-auto no-scrollbar">
          {fakeChannels.map((item) => (
            <button
              key={item.name}
              className="flex items-center justify-center min-w-10 h-10 rounded-2xl bg-white/90 text-black hover:bg-gray-200 transition-all shadow-sm"
              title={item.name}
            >
              {item.icon}
            </button>
          ))}
        </div>

        {/* Divider */}
        <div className="h-10 w-px bg-white/20 hidden sm:block" />

        {/* Utilities: 10% width */}
        <div className="flex gap-2 sm:gap-3">
          {fakeUtils.map((item) => (
            <button
              key={item.name}
              className="flex items-center justify-center size-10 rounded-xl bg-white/90 text-black hover:bg-gray-200 transition-all shadow-sm"
              title={item.name}
            >
              {item.icon}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BottomNav;
