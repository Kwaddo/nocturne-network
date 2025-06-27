import { useAuth } from "@/contexts/AuthContext";
import { LogOut, Settings, User } from "lucide-react";

const actions = [
  { icon: <User size={22} />, label: "Profile" },
  { icon: <Settings size={22} />, label: "Settings" },
  { icon: <LogOut size={22} />, label: "Logout", color: "text-red-400 hover:text-red-500" },
];

const ProfileSlider = () => {
  const { logout } = useAuth();

  const handleProfile = () => {};
  const handleSettings = () => {};

  return (
    <aside className="fixed right-0 z-40 flex flex-col gap-4">
      {actions.map((item) => (
        <div key={item.label} className="group relative overflow-hidden">
          <button
            className={`
              flex items-center justify-start pl-3 pr-4 py-3 w-full
              bg-white/10 hover:bg-white/20
              rounded-l-full font-medium text-whitesmoke
              transition-all duration-300 ease-in-out cursor-pointer
              transform translate-x-[3rem] group-hover:translate-x-0
              ${item.color || "hover:text-neonBlue"}
            `}
            onClick={
              item.label === "Logout"
                ? logout
                : item.label === "Profile"
                ? handleProfile
                : handleSettings
            }
          >
            {item.icon}
            <span
              className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-sm whitespace-nowrap"
            >
              {item.label}
            </span>
          </button>
        </div>
      ))}
    </aside>
  );
};

export default ProfileSlider;
