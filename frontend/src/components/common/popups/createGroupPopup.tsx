import { FC, ChangeEvent, MouseEvent, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CreateGroupRequest } from "@/types/dto/group.dto";
import { backdropVariants, popupVariants } from "@/lib/popups";

interface CreateGroupPopupProps {
  isOpen: boolean;
  onSubmit: (groupData: FormData) => void;
  onClose: () => void;
}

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
            className="bg-gradient-to-b from-[var(--from-post)] to-[var(--to-post)] w-96 p-6 rounded-lg shadow-lg max-h-[90vh] overflow-y-auto relative"
            variants={popupVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Close (X) Button */}
            <button
              onClick={onClose}
              className="absolute top-3 right-3 text-[var(--text)] hover:text-red-500 cursor-pointer hover:scale-110 transition-all text-xl font-bold focus:outline-none"
              aria-label="Close"
            >
              &times;
            </button>
            <h2 className="text-3xl font-bold mb-4 text-[var(--neon-color)] text-center">
              Create a Group
            </h2>

            {/* Avatar Upload  */}
            <div className="flex flex-col mt-7 mb-6 ml-0">
              <label className="block text-[var(--text)] text-sm font-medium mb-3">
                Group Avatar
              </label>
              <div className="flex flex-col items-center gap-4">
                <label htmlFor="avatar" className="cursor-pointer group">
                  {groupData.avatar ? (
                    <div className="relative w-26 h-26 rounded-full overflow-hidden transition-all duration-300 border-2 border-[var(--placeholder-600)] hover:border-[var(--neon-color)] group-hover:scale-105 group-hover:shadow-[0_0_20px_rgba(0,234,255,0.3)]">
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
                  <span className="text-sm text-[var(--text)] cursor-default">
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
              <label className="block text-[var(--text)] text-sm font-medium mb-2">
                Group Title *
              </label>
              <input
                type="text"
                name="title"
                value={groupData.title}
                onChange={handleInputChange}
                placeholder="Enter group title..."
                className={`w-full ${groupData.title ? 'border-[var(--neon-color)]' : 'border-[var(--border-100)]'} p-3 border rounded-md bg-transparent text-[var(--text)] placeholder-[var(--text)] outline-none focus:ring-[var(--neon-color)] focus:border-[var(--neon-color)] transition-all duration-200`}
                maxLength={20}
              />
            </div>

            {/* Description Input */}
            <div className="mb-6">
              <label className="block text-[var(--text)] text-sm font-medium mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={groupData.description}
                onChange={handleInputChange}
                placeholder="Describe your group..."
                rows={4}
                className={`w-full ${groupData.description ? 'border-[var(--neon-color)]' : 'border-[var(--border-100)]'} p-3 border rounded-md scrollBar-Style2 bg-transparent text-[var(--text)] placeholder-[var(--text)] outline-none focus:border-[var(--neon-color)] transition-all duration-200 resize-none`}
                maxLength={200}
              />
              <div className="text-right text-xs text-[var(--text)] mt-1">
                {groupData.description.length}/200
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center mt-6">
              <button
                onClick={handleSubmit}
                disabled={!groupData.title.trim()}
                className="px-8 flex justify-center items-center gap-2 py-3 rounded-xl text-sm font-semibold bg-transparent text-[var(--border-100)] border border-[var(--border-100)]
  hover:text-[var(--neon-color)] hover:border-[var(--neon-color)]
  focus:text-[var(--neon-color)] focus:border-[var(--neon-color)]
  transition-all duration-300 transform
  hover:scale-105 focus:scale-105
  hover:shadow-[0_0_20px_var(--neon-border)] focus:shadow-[0_0_20px_var(--neon-border)]
  cursor-pointer outline-none
  disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
  disabled:hover:text-[var(--border-100)] disabled:hover:border-[var(--border-100)]
  disabled:shadow-none disabled:hover:shadow-none disabled:hover:scale-100"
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
