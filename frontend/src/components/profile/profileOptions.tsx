// components/profile/ProfileOptions.tsx
import { Grid3x2, Smile, UserRoundPen } from "lucide-react";

interface ProfileOptionsProps {
  visibleOption: null | "edit" | "reacted" | "posts";
  handleOptionClick: (option: null | "edit" | "reacted" | "posts") => void;
}

const ProfileOptions = ({ visibleOption, handleOptionClick }: ProfileOptionsProps) => {
  const options = [
    { id: "edit", label: "Edit Profile", icon: <UserRoundPen /> },
    { id: "posts", label: "Posts", icon: <Grid3x2 /> },
    { 
      id: "reacted", 
      label: "Reacted Posts", 
      icon: (
        <>
          <Grid3x2 className="absolute" />
          <Smile className="absolute w-4 h-4 top-[10px] right-[8px] bg-profileBg rounded-full" />
        </>
      ) 
    },
  ] as const;

  return (
    <div className="flex flex-col gap-5 w-20 items-center justify-center absolute -right-20">
      {options.map(({ id, label, icon }) => (
        <div key={id} className="flex items-center justify-center flex-col gap-1.5 text-[0.7em] group">
          <p className={`transition-all ${visibleOption === id ? "text-neonBlue" : "group-hover:text-neonBlue"}`}>
            {label}
          </p>
          <div
            onClick={() => handleOptionClick(id)}
            className={`w-13 h-13 bg-profileBg backdrop-blur-md rounded-full border transition-all flex items-center justify-center cursor-pointer
              ${visibleOption === id ? "border-neonBlueBorder text-neonBlue" : "border-gray-500 text-gray-400 group-hover:border-neonBlueBorder group-hover:text-neonBlue"}`}
          >
            {icon}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProfileOptions;