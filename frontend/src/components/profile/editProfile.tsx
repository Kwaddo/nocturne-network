import { Edit, RotateCcw, SendHorizonal, Unlock, Lock } from "lucide-react";
import Input from "../ui/input";
import { useState } from "react";
import { useProfile } from "@/hooks/useProfile"; // Assumes mutation is inside
import { EditProfileRequest } from "@/types/dto/profile.dto";
import { useAuth } from "@/contexts/AuthContext";
import { AnimatePresence, motion } from "framer-motion";

export function EditComponent() {
    const { user } = useAuth()

    const [formData, setFormData] = useState<EditProfileRequest>({
        nickname: user?.nickname,
        email: user?.email,
        current_password: undefined,
        new_password: undefined,
        about_me: user?.about_me,
        type: user?.type,
        avatar: user?.avatar,
    });

    const {
        editProfile,
    } = useProfile(); // Optional: pass username



    const [isPublic, setIsPublic] = useState(user?.type === "PUBLIC");

    const handleProfileTypeToggle = () => {
        setIsPublic((prev) => {
            const next = !prev;
            setFormData((prevData) => ({
                ...prevData,
                type: next ? "PUBLIC" : "PRIVATE",
            }));
            return next;
        });
    };

    const [_, setAvatarFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setAvatarFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setFormData((prev) => ({ ...prev, avatar: file }));
        }
    };


    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleReset = () => {
        setFormData({
            nickname: user?.nickname ?? "",
            email: user?.email ?? "",
            current_password: "",
            new_password: "",
            about_me: user?.about_me ?? "",
            type: user?.type ?? "PUBLIC",
        });

        setIsPublic(user?.type === "PUBLIC")

        setPreviewUrl(null);
        setAvatarFile(null);
    };


    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formerData = new FormData;

        if (formData.nickname) formerData.append("nickname", formData.nickname);
        if (formData.email) formerData.append("email", formData.email);
        if (formData.current_password) formerData.append("current_password", formData.current_password);
        if (formData.new_password) formerData.append("new_password", formData.new_password);
        if (formData.about_me) formerData.append("about_me", formData.about_me);
        if (formData.type) formerData.append("type", formData.type);
        if (formData.avatar instanceof File) formerData.append("avatar", formData.avatar);

        editProfile(formerData);
    };

    return (
        <form onSubmit={handleSubmit} onReset={handleReset}>
            <div className="p-4 bg-profileBg backdrop-blur-md rounded-2xl shadow w-165 h-130 border-t border-t-neonBlueBorder">
                <h3 className="text-xl font-semibold mb-2">Edit Your Profile</h3>
                <div className="flex flex-col h-full justify-center">
                    <div className="flex items-center justify-around ml-5">
                        <div className="flex flex-col items-center justify-center gap-2">
                            <div
                                className="relative w-10 h-10 cursor-pointer group flex flex-col items-center gap-1 justify-center"
                                onClick={handleProfileTypeToggle}
                            >
                                <div className="text-xs text-white/70 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {isPublic ? "Public" : "Private"}
                                </div>
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={isPublic ? "unlock" : "lock"}
                                        initial={{ opacity: 0, y: -5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 5 }}
                                        transition={{ duration: 0.25, ease: "easeInOut" }}

                                    >
                                        {isPublic ? (
                                            <Unlock size={24} />
                                        ) : (
                                            <Lock size={24} />
                                        )}
                                    </motion.div>
                                </AnimatePresence>

                            </div>
                            <label className={`relative group w-40 h-40 shrink-0 cursor-pointer flex rounded-full ${user?.avatar || previewUrl ? 'bg-none' : 'bg-gradient-to-b from-[#003852] to-[#000F1A]'} flex-col items-center justify-center`}>
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full flex items-center justify-center z-10">
                                    <Edit className="text-white" />
                                </div>

                                {previewUrl || user?.avatar ? (
                                    <img
                                        src={previewUrl || `https://localhost:8080${user?.avatar}`}
                                        className="w-40 h-40 bg-black object-cover rounded-full"
                                        alt="Avatar Preview"
                                    />
                                ) : (
                                    <span className="text-white text-3xl font-semibold">
                                        {user?.username?.charAt(0).toUpperCase() || "?"}
                                    </span>
                                )}

                                {/* Hidden File Input */}
                                <input
                                    type="file"
                                    name="avatar"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                            </label>
                        </div>


                        <textarea
                            id="about_me"
                            name="about_me"
                            value={formData.about_me}
                            onChange={handleChange}
                            placeholder="About Me"
                            className={`input border ${formData.about_me ? "border-neonBlue" : "border-gray-600"
                                } focus:border-neonBlue scrollBar-Style2 h-38 resize-none w-[230px] ml-6 rounded-xl p-2 text-sm bg-transparent text-white outline-0`}
                        />


                    </div>
                    <div className="flex justify-around mt-7">
                        <div className="flex flex-col">
                            <Input
                                id="nickname"
                                type="text"
                                name="nickname"
                                value={formData.nickname}
                                onChange={handleChange}
                                label="Nickname"
                                className={`${formData.nickname ? "border-neonBlue" : "border-gray-600"
                                    } focus:border-neonBlue`}
                                labelClassName={`${formData.nickname ? "text-neonBlue" : "text-gray-400"
                                    } peer-placeholder-shown:text-gray-500 peer-focus:text-neonBlue`}
                            />
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                label="Email"
                                className={`${formData.email ? "border-neonBlue" : "border-gray-600"
                                    } focus:border-neonBlue`}
                                labelClassName={`${formData.email ? "text-neonBlue" : "text-gray-400"
                                    } peer-placeholder-shown:text-gray-500 peer-focus:text-neonBlue`}
                            />
                        </div>
                        <div>
                            <Input
                                id="current_password"
                                type="password"
                                name="current_password"
                                value={formData.current_password}
                                onChange={handleChange}
                                label="Current Password"
                                className={`${formData.current_password
                                    ? "border-neonBlue"
                                    : "border-gray-600"
                                    } focus:border-neonBlue`}
                                labelClassName={`${formData.current_password
                                    ? "text-neonBlue"
                                    : "text-gray-400"
                                    } peer-placeholder-shown:text-gray-500 peer-focus:text-neonBlue`}
                            />
                            <Input
                                id="new_password"
                                type="password"
                                name="new_password"
                                value={formData.new_password}
                                onChange={handleChange}
                                label="New Password"
                                className={`${formData.new_password ? "border-neonBlue" : "border-gray-600"
                                    } focus:border-neonBlue`}
                                labelClassName={`${formData.new_password ? "text-neonBlue" : "text-gray-400"
                                    } peer-placeholder-shown:text-gray-500 peer-focus:text-neonBlue`}
                            />
                        </div>

                    </div>
                    <div className="flex gap-3 justify-end mr-10 mb-10">
                        <button
                            type="reset"
                            className="flex items-center justify-center gap-2 px-4 py-2 rounded-full w-27 text-xs font-semibold bg-black text-white"
                        >
                            <RotateCcw width={15} />
                            Reset
                        </button>
                        <button
                            type="submit"
                            className="flex justify-center items-center gap-2 px-4 py-2 rounded-full w-27 text-xs font-semibold bg-black text-white"
                        >
                            <SendHorizonal width={15} />
                            Submit
                        </button>
                    </div>
                </div>
            </div>
        </form>
    );
}
