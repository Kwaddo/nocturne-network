import { FC, useState, ChangeEvent, FormEvent, MouseEvent } from "react";
import { CreateGroupEventRequest } from "@/types/dto/group.dto";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import { backdropVariants, popupVariants } from "@/lib/popups";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import Input from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChevronDownIcon } from "lucide-react";
import { format } from "date-fns";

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

  const [calendarOpen, setCalendarOpen] = useState(false);

  const eventDate =
    form.time && form.time instanceof Date ? form.time : undefined;
  const eventTimeStr = eventDate ? format(eventDate, "HH:mm:ss") : "";

  const handleBackdropClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (e.target.name === "title" || e.target.name === "description") {
      setForm({ ...form, [e.target.name]: e.target.value });
    }
  };

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return;

    if (eventDate) {
      date.setHours(eventDate.getHours());
      date.setMinutes(eventDate.getMinutes());
      date.setSeconds(eventDate.getSeconds());
    }
    setForm({ ...form, time: date });
    setCalendarOpen(false);
  };

  const handleTimeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (!eventDate) return;
    const [hours, minutes, seconds] = value.split(":");
    const newDate = new Date(eventDate);
    newDate.setHours(Number(hours));
    newDate.setMinutes(Number(minutes));
    newDate.setSeconds(Number(seconds || 0));
    setForm({ ...form, time: newDate });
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
              className="absolute top-2 right-3 text-[var(--text)] hover:text-white text-2xl"
              onClick={onClose}
              aria-label="Close"
              type="button"
            >
              ×
            </button>
            <h2 className="text-xl font-bold text-[var(--neon-color)] mb-2 text-center">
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
              <div className="flex gap-4">
                <div className="flex flex-col gap-3 w-1/2">
                  <Label htmlFor="event-date-picker" className="px-1">
                    Date
                  </Label>
                  <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        id="event-date-picker"
                        className="w-full justify-between font-normal border-gray-700"
                        type="button"
                      >
                        {eventDate
                          ? format(eventDate, "yyyy-MM-dd")
                          : "Select date"}
                        <ChevronDownIcon />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-[14rem] max-w-[90vw] p-0 bg-[#001a2e] border border-gray-700 shadow-lg rounded-xl"
                      align="center"
                    >
                      <Calendar
                        mode="single"
                        selected={eventDate}
                        captionLayout="label"
                        onSelect={handleDateSelect}
                        className="rounded-md border bg-[#001a2e] text-white w-full"
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="flex flex-col gap-3 w-1/2">
                  <Label htmlFor="event-time-picker" className="px-1">
                    Time
                  </Label>
                  <Input
                    type="time"
                    id="event-time-picker"
                    step="1"
                    value={eventTimeStr}
                    onChange={handleTimeChange}
                    className="bg-[#001a2e] text-white border border-gray-700 rounded px-3 py-2"
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                className="bg-[var(--neon-color)] text-white px-4 py-2 rounded font-semibold hover:bg-[var(--neon-color)]/80 transition"
              >
                Create Event
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CreateEventPopup;
