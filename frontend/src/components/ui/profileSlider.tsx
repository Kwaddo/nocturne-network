import { useAuth } from "@/contexts/AuthContext";
import { LogOut, HomeIcon, Eclipse, Orbit, UserRound } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";

const ProfileSlider = () => {
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState<"light" | "dark" | string>("light");

  // Load theme from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const defaultTheme = stored || (prefersDark ? "dark" : "light");

    setTheme(defaultTheme);
    document.documentElement.classList.toggle("dark", defaultTheme === "dark");
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  const actions = [
    { icon: <HomeIcon size={22} />, label: "Home", path: "/" },
    { icon: <UserRound size={22} />, label: "Profile", path: `/profile/${user?.username}` },
    {
      icon: theme === "light" ?  <Orbit size={22} /> : <Eclipse size={22} />,
      label: theme === "light" ? "Pink" : "Blue",
      color: "text-[var(--border-100)] hover:text-[var(--neon-color)]",
    },
    {
      icon: <LogOut size={22} />,
      label: "Logout",
      color: "text-red-400 hover:text-red-500",
    },
  ];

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
          {item.path ? (
            <Link
              to={item.path}
              className={`
                flex items-center justify-start pl-3 pr-4 py-3 w-full
                bg-white/10 hover:bg-white/20
                rounded-l-full font-medium text-whitesmoke
                transition-all duration-300 ease-in-out cursor-pointer
                transform translate-x-[3rem] group-hover:translate-x-0
                ${item.color || "hover:text-[var(--neon-color)] text-[var(--border-100)]"}
              `}
            >
              {item.icon}
              <span className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-sm whitespace-nowrap">
                {item.label}
              </span>
            </Link>
          ) : (
            <button
              onClick={
                item.label === "Logout"
                  ? logout
                  : item.label === "Pink" || item.label === "Blue"
                  ? toggleTheme
                  : undefined
              }
              className={`
                flex items-center justify-start pl-3 pr-4 py-3 w-full
                bg-white/10 hover:bg-white/20
                rounded-l-full font-medium text-whitesmoke
                transition-all duration-300 ease-in-out cursor-pointer
                transform translate-x-[3rem] group-hover:translate-x-0
                ${item.color || "hover:text-[var(--neon-color)]"}
              `}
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
