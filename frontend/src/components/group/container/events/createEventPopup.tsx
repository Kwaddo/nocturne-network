import { FC, useState, ChangeEvent, FormEvent, MouseEvent } from "react";
import { CreateGroupEventRequest } from "@/types/dto/group.dto";
import { toast } from "sonner";
import { AnimatePresence, motion, Variants } from "framer-motion";

const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.2 },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.15 },
  },
};

const popupVariants: Variants = {
  hidden: { opacity: 0, scale: 0.9, y: 30 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.25 },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    y: -20,
    transition: { duration: 0.15 },
  },
};

const CreateEventPopup: FC<{
  isOpen: boolean;
  onClose: () => void;
  createGroupEvent: (data: CreateGroupEventRequest) => Promise<void>;
  groupId: number;
}> = ({ isOpen, onClose, createGroupEvent, groupId }) => {
  const [form, setForm] = useState<
    Omit<CreateGroupEventRequest, "time"> & { time: Date | "" }
  >({
    group_id: groupId,
    title: "",
    description: "",
    time: "",
  });

  const handleBackdropClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (e.target.name === "time") {
      const value = e.target.value;
      setForm({ ...form, time: value ? new Date(value) : "" });
    } else {
      setForm({ ...form, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.time) {
      toast.error("Title and time are required");
      return;
    }

    await createGroupEvent({
      group_id: groupId,
      title: form.title,
      description: form.description,
      time: form.time,
    });
    toast.success("Event created!");
    setForm({ group_id: groupId, title: "", description: "", time: "" });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm"
          style={{ backgroundColor: "rgba(0,0,0,0.25)" }}
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={handleBackdropClick}
        >
          <motion.div
            className="bg-[#001a2e] w-[95vw] max-w-md p-6 rounded-2xl shadow-lg flex flex-col gap-3 relative"
            variants={popupVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <button
              className="absolute top-2 right-3 text-gray-400 hover:text-white text-2xl"
              onClick={onClose}
              aria-label="Close"
              type="button"
            >
              ×
            </button>
            <h2 className="text-xl font-bold text-neonBlue mb-2 text-center">
              Create Group Event
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                maxLength={32}
                placeholder="Event Title"
                className="px-3 py-2 rounded bg-[#002535] text-white"
                required
              />
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                maxLength={200}
                placeholder="Description (optional)"
                className="px-3 py-2 rounded bg-[#002535] text-white resize-none"
                rows={2}
              />
              <input
                name="time"
                type="datetime-local"
                value={
                  form.time
                    ? new Date(form.time as Date).toISOString().slice(0, 16)
                    : ""
                }
                onChange={handleChange}
                className="px-2 py-1 rounded bg-[#002535] text-white"
                required
              />
              <button
                type="submit"
                className="bg-neonBlue text-white px-4 py-2 rounded font-semibold hover:bg-neonBlue/80 transition"
              >
                "Create Event"
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CreateEventPopup;
