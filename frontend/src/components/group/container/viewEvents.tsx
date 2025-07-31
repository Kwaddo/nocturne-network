import { useState, FC } from "react";
import { Group } from "@/types/entities/group.entity";
import { User } from "@/types/entities/auth.entity";
import { useGroupEvents } from "@/hooks/useGroupEvents";
import { toast } from "sonner";
import CreateEventPopup from "../../common/popups/createEventPopup";
import { Calendar, CalendarPlus } from "lucide-react";

interface GroupEventsViewProps {
  group: Group;
  user: User | null;
}

const reactionIcons: Record<string, string> = {
  YES: "👍",
  NO: "👎",
  FU: "🖕",
};

const reactionLabels: Record<string, string> = {
  YES: "Thumbs Up",
  NO: "Thumbs Down",
  FU: "Middle Finger",
};

const GroupEventsView: FC<GroupEventsViewProps> = ({ group, user }) => {
  const { groupEvents, createGroupEvent, deleteGroupEvent, reactToEvent } =
    useGroupEvents(group.id);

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

  const handleReaction = (eventId: number, reaction: "YES" | "NO" | "FU") => {
    reactToEvent(eventId, reaction);
  };

  return (
    <div className="flex flex-col relative h-full">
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
      <div className="flex-1 overflow-y-auto scrollBar-Style2 p-4">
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
                <div className="flex gap-4 mt-3">
                  {(["YES", "NO", "FU"] as const).map((reaction) => (
                    <button
                      key={reaction}
                      className="flex items-center gap-1 px-2 py-1 rounded bg-[#00304a] text-white hover:bg-neonBlue/70 transition"
                      title={reactionLabels[reaction]}
                      onClick={() => handleReaction(event.id, reaction)}
                    >
                      <span>{reactionIcons[reaction]}</span>
                      <span className="text-xs">
                        {event.reactions?.[reaction] || 0}
                      </span>
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex justify-center items-center absolute bottom-6 right-6">
        <button
          className="text-gray-400 border flex items-center p-3 justify-center border-gray-400 cursor-pointer rounded-full text-sm font-semibold transition-all hover:border-white hover:text-white"
          onClick={() => setShowForm(true)}
        >
          <CalendarPlus className="inline" size={20} />
        </button>
      </div>
    </div>
  );
};

export default GroupEventsView;
