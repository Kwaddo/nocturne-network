import { useAuth } from "@/contexts/AuthContext";
import { LogOut, Settings, User, HomeIcon } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const actions = [
  { icon: <HomeIcon size={22} />, label: "Home", },
  { icon: <User size={22} />, label: "Profile" },
  { icon: <Settings size={22} />, label: "Settings" },
  {
    icon: <LogOut size={22} />,
    label: "Logout",
    color: "text-red-400 hover:text-red-500",
  },
];

const ProfileSlider = () => {
  const { logout } = useAuth();

  const handleProfile = () => { };
  const handleSettings = () => { };

  return (
    <aside className="fixed right-0 top-25 z-40 flex flex-col gap-4">
      {actions.map((item, index) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{
            delay: index * 0.08,
            duration: 0.3,
            ease: "easeInOut",
          }}
          className="group relative overflow-hidden"
        >
          {item.label === "Home" ? (
            <Link
              to="/"
              className={`
                flex items-center justify-start pl-3 pr-4 py-3 w-full
                bg-white/10 hover:bg-white/20
                rounded-l-full font-medium text-whitesmoke
                transition-all duration-300 ease-in-out cursor-pointer
                transform translate-x-[3rem] group-hover:translate-x-0
                ${item.color || "hover:text-neonBlue"}
              `}
            >
              {item.icon}
              <span className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-sm whitespace-nowrap">
                {item.label}
              </span>
            </Link>
          ) : (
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
              <span className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-sm whitespace-nowrap">
                {item.label}
              </span>
            </button>
          )}
        </motion.div>
      ))}
    </aside>
  );
};

export default ProfileSlider;
