import { useState, FC } from "react";
import { Group } from "@/types/entities/group.entity";
import { useGroupEvents } from "@/hooks/useGroupEvents";
import { toast } from "sonner";
import CreateEventPopup from "../../common/popups/createEventPopup";
import { CalendarPlus, Trash } from "lucide-react";
import { formatFullDateTime } from "@/lib/date";
import { motion } from "framer-motion";
import Button from "@/components/ui/defaultbutton";

interface GroupEventsViewProps {
  group: Group;
}

const reactionIcons: Record<string, string> = {
  YES: "👍🏿",
  NO: "👎🏿",
  IDK: "🤷🏿",
};

const reactionLabels: Record<string, string> = {
  YES: "Thumbs Up",
  NO: "Thumbs Down",
  IDK: "Not Sure",
};

const GroupEventsView: FC<GroupEventsViewProps> = ({ group }) => {
  const { groupEvents, createGroupEvent, deleteGroupEvent, reactToEvent } =
    useGroupEvents(group.id);

  const [showForm, setShowForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(
    null
  );

  console.log(groupEvents);

  const handleDelete = async (eventId: number) => {
    try {
      await deleteGroupEvent(eventId);
      toast.success("Event deleted");
    } catch {
      toast.error("Failed to delete event");
    }
  };

  const handleReaction = (eventId: number, reaction: "YES" | "NO" | "IDK") => {
    reactToEvent(eventId, reaction);
  };

  return (
    <div className="flex flex-col relative h-full">
      <CreateEventPopup
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        createGroupEvent={async (data) => {
          await createGroupEvent(data);
          setShowForm(false);
        }}
        groupId={group.id}
      />
      <div className="flex-1 overflow-y-auto scrollBar-Style2 p-4">
        {groupEvents.length === 0 ? (
          <div className="text-[var(--text)] text-center py-8">
            No events scheduled.
          </div>
        ) : (
          <ul className="space-y-3">
            {groupEvents.map((event) => (
              <li
                key={event.id}
                className="border border-[var(--gray-700)] rounded-xl p-4 flex flex-col relative shadow m-2"
              >
                <div className="flex justify-between items-center">
                  <div className="flex flex-col w-full gap-1">
                    <div className="font-semibold break-all w-[85%] text-[var(--border-100)]">
                      {event.title}
                    </div>
                    <div className="text-xs text-[var(--border-100)]">
                      Event At{" "}
                      {event.time ? formatFullDateTime(event.time) : ""}
                    </div>
                  </div>
                  {showDeleteConfirm !== event.id ? (
                    <button
                      onClick={() => setShowDeleteConfirm(event.id)}
                      className="text-red-400 hover:text-red-500 absolute top-3 right-3 outline-none cursor-pointer transition-all p-2"
                      title="Delete Post"
                    >
                      <Trash className="size-4" />
                    </button>
                  ) : (
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.9, opacity: 0 }}
                      className="absolute right-0 backdrop-blur-sm z-10 top-3 rounded-lg p-1 flex gap-1"
                    >
                      <button
                        onClick={() => setShowDeleteConfirm(null)}
                        className="bg-gray-600 cursor-pointer hover:bg-gray-700 text-white text-xs px-2 py-1 rounded"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleDelete(event.id)}
                        className="bg-red-600 cursor-pointer hover:bg-red-700 text-white text-xs px-2 py-1 rounded"
                      >
                        Delete
                      </button>
                    </motion.div>
                  )}
                </div>
                {event.description && (
                  <div className="text-sm text-[var(--gray-300)] break-all mt-2">
                    {event.description}
                  </div>
                )}
                <div className="flex gap-4 mt-3">
                  {(["YES", "NO", "IDK"] as const).map((reaction) => {
                    const isActive = event.viewer_reaction === reaction;

                    return (
                      <Button
                        key={reaction}
                        className={`${isActive ? 'border border-[var(--neon-color)]' : 'border-none border-[var(--neon-color)]'} flex outline-none border-[var(--neon-color)] items-center gap-1 px-2 py-1 rounded text-[var(--text2)] transition`}
                        title={reactionLabels[reaction]}
                        onClick={() => handleReaction(event.id, reaction)}
                      >
                        <span className="text-md">
                          {reactionIcons[reaction]}
                        </span>
                        <span className="text-md font-normal">
                          {event.reactions?.[reaction] || 0}
                        </span>
                      </Button>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex justify-center items-center absolute bottom-6 right-6">
        <button
          className="text-[var(--border-100)] flex items-center p-3 justify-center bg-[var(--msg-text)] cursor-pointer rounded-full text-sm font-semibold transition-all hover:text-[var(--neon-color)]"
          onClick={() => setShowForm(true)}
        >
          <CalendarPlus className="inline" size={20} />
        </button>
      </div>
    </div>
  );
};

export default GroupEventsView;
