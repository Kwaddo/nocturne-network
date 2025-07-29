import { FC, ChangeEvent, MouseEvent, useState } from "react";
import { AnimatePresence, motion, Variants } from "framer-motion";
import { CreateGroupRequest } from "@/types/dto/group.dto";
import { SendHorizonal } from "lucide-react";

interface CreateGroupPopupProps {
  isOpen: boolean;
  onSubmit: (groupData: FormData) => void;
  onClose: () => void;
}

const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.2,
      ease: [0.4, 0, 1, 1],
    },
  },
};

const popupVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
    y: 20,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    y: -20,
    transition: {
      duration: 0.2,
      ease: [0.4, 0, 1, 1],
    },
  },
};

const CreateGroupPopup: FC<CreateGroupPopupProps> = ({
  isOpen,
  onSubmit,
  onClose,
}) => {
  const [groupData, setGroupData] = useState<CreateGroupRequest>({
    title: "",
    description: "",
    avatar: undefined,
  });

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setGroupData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAvatarUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setGroupData((prev) => ({
        ...prev,
        avatar: file,
      }));
    }
  };

  const handleSubmit = () => {
    if (!groupData.title.trim()) {
      alert("Title is required");
      return;
    }

    const formData = new FormData();
    formData.append("title", groupData.title);
    formData.append("description", groupData.description);

    if (groupData.avatar) {
      formData.append("avatar", groupData.avatar);
    }

    onSubmit(formData);
    onClose();
    setGroupData({ title: "", description: "", avatar: undefined });
  };

  const handleBackdropClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50"
          onClick={handleBackdropClick}
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.2)",
          }}
        >
          <motion.div
            className="bg-gradient-to-b from-[#001F2D] to-[#000F1A] w-96 p-6 rounded-lg shadow-lg max-h-[90vh] overflow-y-auto border border-neonBlueBorder"
            variants={popupVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <h2 className="text-3xl font-bold mb-4 text-white text-center">
              Create a Group
            </h2>

            {/* Avatar Upload  */}
            <div className="flex flex-col mt-7 mb-6 ml-0">
              <label className="block text-white text-sm font-medium mb-3">
                Group Avatar
              </label>
              <div className="flex flex-col items-center gap-4">
                <label htmlFor="avatar" className="cursor-pointer group">
                  {groupData.avatar ? (
                    <div className="relative w-24 h-24 rounded-lg overflow-hidden transition-all duration-300 border-2 border-gray-600 hover:border-neonBlue group-hover:scale-105 group-hover:shadow-[0_0_20px_rgba(0,234,255,0.3)]">
                      <img
                        src={URL.createObjectURL(groupData.avatar)}
                        alt="avatar preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <img
                      src="/moataz.svg"
                      alt="Upload"
                      title="Group Avatar"
                      className="w-24 h-24 opacity-60 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
                    />
                  )}
                </label>
                <div className="text-center">
                  <span className="text-sm text-gray-400 cursor-default">
                    Click to upload group avatar
                  </span>
                </div>
              </div>
              <input
                id="avatar"
                name="avatar"
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </div>

            {/* Title Input */}
            <div className="mb-4">
              <label className="block text-white text-sm font-medium mb-2">
                Group Title *
              </label>
              <input
                type="text"
                name="title"
                value={groupData.title}
                onChange={handleInputChange}
                placeholder="Enter group title..."
                className="w-full p-3 border border-gray-600 rounded-md bg-[#002535] text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-neonBlue focus:border-neonBlue transition-all duration-200"
                maxLength={10}
              />
            </div>

            {/* Description Input */}
            <div className="mb-6">
              <label className="block text-white text-sm font-medium mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={groupData.description}
                onChange={handleInputChange}
                placeholder="Describe your group..."
                rows={4}
                className="w-full p-3 border border-gray-600 rounded-md bg-[#002535] text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-neonBlue focus:border-neonBlue transition-all duration-200 resize-none"
                maxLength={200}
              />
              <div className="text-right text-xs text-gray-400 mt-1">
                {groupData.description.length}/200
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between space-x-4 mt-6">
              <button
                onClick={onClose}
                className="flex justify-center items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-[#1a1a1a] to-[#2a2a2a] hover:from-[#2a2a2a] hover:to-[#3a3a3a] text-gray-300 hover:text-white border border-gray-700 hover:border-gray-500 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!groupData.title.trim()}
                className="flex justify-center items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-[#002535] to-[#003a4d] hover:from-[#003a4d] hover:to-[#004d66] text-white border border-neonBlue hover:border-[#00eaff] transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 hover:shadow-[0_0_20px_rgba(0,234,255,0.3)] disabled:from-[#1a1a1a] disabled:to-[#2a2a2a] disabled:border-gray-600 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none disabled:hover:shadow-none disabled:hover:scale-100"
              > 
                <SendHorizonal width={16} />
                Create Group
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CreateGroupPopup;
