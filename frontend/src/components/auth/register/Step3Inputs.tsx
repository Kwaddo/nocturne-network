import { inputColor, labelColor } from "@/lib/utils";
import Input from "@/components/ui/input";
import { ChangeEvent } from "react";
import { RegisterRequest } from "@/types/dto/auth.dto";

const Step3Inputs = ({
    formData,
    handleChange,
    avatar,
    handleAvatarChange,
}: {
    formData: RegisterRequest;
    handleChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    avatar: File | null;
    handleAvatarChange: (e: ChangeEvent<HTMLInputElement>) => void;
}) => {
    
    return (
        <>
            <Input
                id="nickname"
                name="nickname"
                label="Enter nickname (optional)"
                value={formData.nickname}
                onChange={handleChange}
                className={inputColor(formData.nickname || "")}
                labelClassName={labelColor(formData.nickname || "")}
            />
            <Input
                id="about_me"
                name="about_me"
                label="About me (optional)"
                value={formData.about_me}
                onChange={handleChange}
                className={inputColor(formData.about_me || "")}
                labelClassName={labelColor(formData.about_me || "")}
            />
            <div className="flex items-center gap-6">
                {/* Gender */}
                <div className="w-full max-w-xs flex-1 min-w-0">
                    <label
                        htmlFor="gender"
                        className={`${formData.gender ? "text-neonBlue" : "text-gray-400"} peer-placeholder-shown:text-gray-500 peer-focus:text-neonBlue`}
                    >
                        Gender
                    </label>
                    <select
                        id="gender"
                        name="gender"
                        value={formData.gender}
                        onChange={handleChange}
                        required
                        className={`w-full cursor-pointer outline-none bg-transparent border rounded-lg px-2 py-2 appearance-none text-white ${inputColor(formData.gender)}`}
                        style={{
                            backgroundColor: "transparent",
                            color: "white",
                        }}
                    >
                        <option value="" disabled className="bg-gray-900 text-gray-400">
                            Select Gender
                        </option>
                        <option value="Male" className="bg-gray-900 text-white">Male</option>
                        <option value="Female" className="bg-gray-900 text-white">Female</option>
                    </select>
                </div>

                {/* Vertical Divider */}
                <div className="h-10 flex items-center">
                    <div className="w-px h-25 bg-gradient-to-t mt-3 from-transparent via-gray-400/40 to-transparent" />
                </div>

                {/* Date of Birth */}
                <div className="w-full max-w-xs flex-1 min-w-0">
                    <label
                        htmlFor="date_of_birth"
                        className={`${formData.date_of_birth ? "text-neonBlue" : "text-gray-400"} peer-placeholder-shown:text-gray-500 peer-focus:text-neonBlue`}
                    >
                        Date of Birth
                    </label>
                    <input
                        id="date_of_birth"
                        name="date_of_birth"
                        type="date"
                        value={formData.date_of_birth?.split("T")[0] || ""}
                        onChange={handleChange}
                        required
                        className={`w-full cursor-text outline-none bg-transparent border rounded-lg px-2 py-2 appearance-none text-white ${inputColor(formData.date_of_birth)}`}
                    />
                </div>
            </div>

            {/* Upload Avatar */}
            <div className="flex flex-col mt-7 mb-2 ml-0">
                <label className={avatar ? "text-neonBlue mb-2" : "text-gray-400 mb-2"}>
                    Upload Avatar (optional)
                </label>
                <div className="flex justify-center items-center gap-4">
                    <label htmlFor="avatar" className="cursor-pointer">
                        <div className="w-15.5 h-15.5 rounded-full overflow-hidden transition-all duration-200 flex items-center justify-center">
                            {avatar ? (
                                <img
                                    src={URL.createObjectURL(avatar)}
                                    alt="avatar preview"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <img
                                    src="/moataz.svg"
                                    alt="Upload"
                                    title="Moataz"
                                />
                            )}
                        </div>
                    </label>
                    <span className="text-sm text-gray-400 cursor-default">
                        Click logo to upload
                    </span>
                </div>
                <input
                    id="avatar"
                    name="avatar"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                />
            </div>
        </>
    );
}

export default Step3Inputs;