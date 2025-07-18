import { ChangeEvent, useState, FC, FormEvent } from "react";
import { Group } from "@/types/entities/group.entity";
import { User } from "@/types/entities/auth.entity";
import { useGroupEvents } from "@/hooks/useGroupEvents";
import { CreateGroupEventRequest } from "@/types/dto/group.dto";
import { toast } from "sonner";

interface GroupEventsProps {
  group: Group;
  user: User | null;
}

const GroupEvents: FC<GroupEventsProps> = ({ group, user }) => {
  const { groupEvents, createGroupEvent, deleteGroupEvent } = useGroupEvents(
    group.id
  );
  console.log(groupEvents);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<
    Omit<CreateGroupEventRequest, "time"> & { time: Date | "" }
  >({
    group_id: group.id,
    title: "",
    description: "",
    time: "",
  });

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
      group_id: group.id,
      title: form.title,
      description: form.description,
      time: form.time,
    });
    toast.success("Event created!");
    setForm({ group_id: group.id, title: "", description: "", time: "" });
    setShowForm(false);
  };

  const handleDelete = async (eventId: number) => {
    if (!window.confirm("Delete this event?")) return;
    try {
      await deleteGroupEvent(eventId);
      toast.success("Event deleted");
    } catch {
      toast.error("Failed to delete event");
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-lg font-bold text-white">Group Events</h2>
        <button
          className="bg-neonBlue text-white px-3 py-1 rounded text-sm font-semibold hover:bg-neonBlue/80 transition"
          onClick={() => setShowForm((v) => !v)}
        >
          {showForm ? "Cancel" : "New Event"}
        </button>
      </div>
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-[#001a2e] p-3 rounded mb-3 flex flex-col gap-2"
        >
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            maxLength={32}
            placeholder="Event Title"
            className="px-2 py-1 rounded bg-[#002535] text-white"
            required
          />
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            maxLength={200}
            placeholder="Description (optional)"
            className="px-2 py-1 rounded bg-[#002535] text-white resize-none"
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
            className="bg-neonBlue text-white px-3 py-1 rounded font-semibold hover:bg-neonBlue/80 transition"
          >
            Create Event
          </button>
        </form>
      )}
      <div className="flex-1 overflow-y-auto">
        {groupEvents.length === 0 ? (
          <div className="text-gray-400 text-center py-8">
            No events scheduled.
          </div>
        ) : (
          <ul className="space-y-3">
            {groupEvents.map((event) => (
              <li
                key={event.id}
                className="bg-[#002535] rounded p-3 flex flex-col relative"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-semibold text-white">
                      {event.title}
                    </div>
                    <div className="text-xs text-gray-400">
                      {event.time ? new Date(event.time).toLocaleString() : ""}
                    </div>
                  </div>
                  {user?.id === event.user_id && (
                    <button
                      className="text-xs text-red-400 hover:underline"
                      onClick={() => handleDelete(event.id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
                {event.description && (
                  <div className="text-sm text-gray-300 mt-2">
                    {event.description}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default GroupEvents;
