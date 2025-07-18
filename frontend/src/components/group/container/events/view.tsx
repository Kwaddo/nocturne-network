import { useState, FC } from "react";
import { Group } from "@/types/entities/group.entity";
import { User } from "@/types/entities/auth.entity";
import { useGroupEvents } from "@/hooks/useGroupEvents";
import { toast } from "sonner";
import CreateEventPopup from "./createEventPopup";

interface GroupEventsViewProps {
  group: Group;
  user: User | null;
}

const GroupEventsView: FC<GroupEventsViewProps> = ({ group, user }) => {
  const { groupEvents, createGroupEvent, deleteGroupEvent } = useGroupEvents(
    group.id
  );
  const [showForm, setShowForm] = useState(false);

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
          onClick={() => setShowForm(true)}
        >
          New Event
        </button>
      </div>
      <CreateEventPopup
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        createGroupEvent={async (data) => {
          await createGroupEvent(data);
          toast.success("Event created!");
          setShowForm(false);
        }}
        groupId={group.id}
      />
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
                className="bg-[#002535] rounded-xl p-4 flex flex-col relative shadow m-2"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-semibold text-white text-lg">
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

export default GroupEventsView;
