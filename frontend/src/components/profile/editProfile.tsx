import { Edit, RotateCcw, SendHorizonal } from "lucide-react";
import Input from "../ui/input";
import { useState } from "react";

export function EditComponent() {
    const [formData, setFormData] = useState({
        nickname: "",
        email: "",
        current_password: "",
        new_password: "",
        about_me: "Hey! I'm someone who finds joy in the small things — like perfectly brewed coffee, rainy mornings, and random deep conversations at 2 AM. I'm a bit of a tech nerd, a design enthusiast, and always curious about how things work (and how to make them better). When I'm not working or building stuff, you’ll probably find me exploring music, sketching weird ideas, or trying to convince myself that “just one more episode” won’t ruin my sleep schedule. Let's connect — I'm always up for learning, laughing, or collaborating on something awesome.",
        // other fields...
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };


    return (
        <div className="p-4 bg-profileBg backdrop-blur-md backdrop-opacity-100 rounded-2xl shadow w-165 h-130 border-t border-t-neonBlueBorder">
            <h3 className="text-xl font-semibold">Edit Your Profile</h3>
            <div className="flex flex-col h-full justify-evenly">
                <div className="flex items-center justify-evenly">
                    <div className="flex flex-col relative group items-center w-40 h-40 shrink-0">
                        <div className="absolute inset-0 bg-black/60 opacity-90 group-hover:opacity-100 transition-opacity duration-300 rounded-full flex items-center justify-center z-10"><Edit className="opacity-100" /></div>
                        <img src="http://localhost:8080/uploads/avatarMedia/1751535530196882941_top-down-sprite-pokemon-diamon-pearl.png" className="w-40 h-40 bg-black object-cover rounded-full" />
                    </div>
                    <div className="flex flex-col ml-10 w-70">
                        <Input
                            id="nickname"
                            type="text"
                            name="nickname"
                            value={formData.nickname ? formData.nickname : ""}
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
                            value={formData.email ? formData.email : ""}
                            onChange={handleChange}
                            label="Email"
                            className={`${formData.email ? "border-neonBlue" : "border-gray-600"
                                } focus:border-neonBlue`}
                            labelClassName={`${formData.email ? "text-neonBlue" : "text-gray-400"
                                } peer-placeholder-shown:text-gray-500 peer-focus:text-neonBlue`}
                        />
                    </div>
                </div>
                <div className="flex justify-around mt-5">
                    <div>
                        <Input
                            id="current_password"
                            type="password"
                            name="current_password"
                            value={formData.current_password}
                            onChange={handleChange}
                            label="Current Password"
                            className={`${formData.current_password ? "border-neonBlue" : "border-gray-600"
                                } focus:border-neonBlue`}
                            labelClassName={`${formData.current_password ? "text-neonBlue" : "text-gray-400"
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
                    <div className="w-80 h-full">
                        <Input
                            id="about_me"
                            name="about_me"
                            multiline
                            value={formData.about_me}
                            onChange={handleChange}
                            label="About Me"
                            className={`${formData.about_me ? "border-neonBlue" : "border-gray-600"
                                } focus:border-neonBlue scrollBar-Style2 h-38 resize-none`}
                            labelClassName={`${formData.about_me ? "text-neonBlue" : "text-gray-400"
                                } peer-placeholder-shown:text-gray-500 peer-focus:text-neonBlue`}
                        />
                    </div>
                </div>
                <div className="flex gap-3 justify-end mb-5">
                    <button className="flex items-center justify-center gap-2 px-4 py-2 rounded-full w-27 text-xs font-semibold bg-black text-white">
                        <RotateCcw width={15} />
                        Reset
                    </button>
                    <button className="flex justify-center items-center gap-2 px-4 py-2 rounded-full w-27 text-xs font-semibold bg-black text-white">
                        <SendHorizonal width={15} />
                        Submit
                    </button>
                </div>

            </div>

        </div>
    );
}