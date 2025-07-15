import { FC, ChangeEvent, MouseEvent, useState } from "react";
import { AnimatePresence, motion, Variants } from "framer-motion";
import { CreateGroupRequest } from "@/types/dto/group.dto";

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
            className="bg-[#2F2F2F] w-96 p-6 rounded-lg shadow-lg max-h-[90vh] overflow-y-auto"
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
              <label className="block text-white text-sm font-medium mb-2">
                Group Avatar
              </label>
              <div className="flex justify-center items-center gap-4">
                <label htmlFor="avatar" className="cursor-pointer">
                  <div className="w-15.5 h-15.5 rounded-full overflow-hidden transition-all duration-200 flex items-center justify-center">
                    {groupData.avatar ? (
                      <img
                        src={URL.createObjectURL(groupData.avatar)}
                        alt="avatar preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src="/moataz.svg"
                        alt="Upload"
                        title="Group Avatar"
                      />
                    )}
                  </div>
                </label>
                <span className="text-sm text-gray-400 cursor-default">
                  Click Moataz to upload
                </span>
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
                className="w-full p-3 border border-gray-600 rounded-md bg-[#1F1F1F] text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                maxLength={100}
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
                className="w-full p-3 border border-gray-600 rounded-md bg-[#1F1F1F] text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                maxLength={500}
              />
              <div className="text-right text-xs text-gray-400 mt-1">
                {groupData.description.length}/500
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between space-x-4">
              <button
                onClick={onClose}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!groupData.title.trim()}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
              >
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
