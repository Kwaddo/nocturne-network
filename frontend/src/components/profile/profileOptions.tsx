// components/profile/ProfileOptions.tsx
import { useAuth } from "@/contexts/AuthContext";
import { Grid3x2, Smile, UserRoundPen } from "lucide-react";
import { JSX } from "react";

interface ProfileOptionsProps {
  visibleOption: null | "edit" | "reacted" | "posts";
  handleOptionClick: (option: null | "edit" | "reacted" | "posts") => void;
  username: string | undefined;
}

const ProfileOptions = ({ visibleOption, handleOptionClick, username }: ProfileOptionsProps) => {

  const { user } = useAuth()

  const CurrentUserOptions: {
    id: "edit" | "reacted" | "posts";
    label: string;
    icon: JSX.Element;
  }[] = [
      { id: "edit", label: "Edit Profile", icon: <UserRoundPen /> },
      { id: "posts", label: "Posts", icon: <Grid3x2 /> },
      {
        id: "reacted",
        label: "Reacted Posts",
        icon: (
          <>
            <Grid3x2
              className={`absolute ${visibleOption === "reacted"
                  ? "text-[var(--neon-color)]"
                  : "text-[var(--text)] group-hover:text-[var(--neon-color)]"
                }`}
            />
            <Smile
              className={`absolute w-4 h-4 top-[10px] right-[8px] bg-[var(--profile-bg)]/50 rounded-full ${visibleOption === "reacted"
                  ? "text-[var(--neon-color)]"
                  : "text-[var(--text)] group-hover:text-[var(--neon-color)]"
                }`}
            />
          </>
        )
      }
    ];

  const OtherUsersOptions: {
    id: "posts";
    label: string;
    icon: JSX.Element;
  }[] = [
      { id: "posts", label: "Posts", icon: <Grid3x2 /> },
    ];


  const options = user?.username === username ? CurrentUserOptions : OtherUsersOptions

  return (
    <div className="flex flex-col gap-7 items-center justify-center absolute max-sm:left-[50%] max-sm:-bottom-20 max-sm:-translate-x-1/2 max-sm:flex-row -right-20">
      {options.map(({ id, label, icon }) => (
        <div key={id} className="flex items-center w-20 justify-center flex-col max-sm:flex-col-reverse gap-1.5 text-[0.7em] max-sm:text-[0.6em] group">
          <p className={`transition-all ${visibleOption === id ? "text-[var(--neon-color)]" : "group-hover:text-[var(--neon-color)]"}`}>
            {label}
          </p>
          <div
            onClick={() => handleOptionClick(id)}
            className={`max-lg:w-11.5 max-lg:h-11.5 w-13 h-13 backdrop-blur-md rounded-full border transition-all flex items-center justify-center cursor-pointer 
        ${visibleOption === id ? "border-[var(--neon-color)] text-[var(--neon-color)]" : "border-[var(--text)] text-[var(--text)] group-hover:border-[var(--neon-color)] group-hover:text-[var(--neon-color)]"}`}
          >
            {icon}
          </div>
        </div>
      ))}

    </div>
  );
};

export default ProfileOptions;