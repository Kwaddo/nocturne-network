import { inputColor, labelColor } from "@/lib/utils";
import Input from "../ui/input";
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
}) => (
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
    <div className="flex items-center gap-6">
        {/* Gender Select */}
        <div className="w-full max-w-xs flex-1 min-w-0">
            <label
                htmlFor="gender"
                className={`block mb-1 ${formData.gender ? "text-neonBlue" : "text-gray-400"} peer-placeholder-shown:text-gray-500 peer-focus:text-neonBlue`}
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
            className={`block mb-1 ${formData.date_of_birth ? "text-neonBlue" : "text-gray-400"} peer-placeholder-shown:text-gray-500 peer-focus:text-neonBlue`}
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
    <div className="flex flex-col m-4 ml-0 mt-[1.9rem]">
        <label
            htmlFor="avatar"
            className={avatar ? "text-neonBlue mb-1 flex" : "text-gray-400 mb-1 flex"}
        >
            Upload Avatar (optional)
        </label>
        <input
            id="avatar"
            name="avatar"
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            className="border-none w-full cursor-pointer text-sm text-gray-400 file:mr-4 file:cursor-pointer file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-700 file:text-white"
        />
    </div>
</>
);

export default Step3Inputs;