import { FC, useState, ChangeEvent, FormEvent, MouseEvent } from "react";
import { CreateGroupEventRequest } from "@/types/dto/group.dto";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import { backdropVariants, popupVariants } from "@/lib/popups";
import { useIsMobile } from "@/hooks/useMobile";
import Button from "@/components/ui/defaultbutton";
import { ChevronLeft } from "lucide-react";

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

  const isMobile = useIsMobile();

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
    setForm({ group_id: groupId, title: "", description: "", time: "" });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 rounded-2xl backdrop-blur-md"
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={handleBackdropClick}
        >
          <motion.div
            className={`bg-profileBg backdrop-blur-xl w-full h-full rounded-2xl p-6 relative flex flex-col`}
            variants={popupVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <button
              onClick={onClose}
              className="text-2xl text-white/70 hover:text-neonBlue cursor-pointer transition mb-2"
              aria-label="Close"
            >
              <ChevronLeft />
            </button>
            <div className="flex flex-col h-full justify-center gap-5">
              <h3 className="text-2xl font-bold text-neonBlue mb-2 text-center">
                Create Group Event
              </h3>
              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  maxLength={32}
                  placeholder="Event Title"
                  className="px-3 py-2 outline-0 rounded bg-[#002535] text-white"
                  required
                />
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  maxLength={200}
                  placeholder="Description (optional)"
                  className="p-2 outline-0 scrollBar-Style2 rounded bg-[#002535] text-white resize-none"
                  rows={4}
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
                  className="p-2 rounded outline-0 text-sm bg-[#002535] text-white"
                  required
                />
                <div className="flex justify-center items-center mt-4">
                  <Button type="submit" className="text-xs p-2 px-3 w-fit flex">
                    Create Event
                  </Button>
                </div>
              </form>
            </div>

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CreateEventPopup;
