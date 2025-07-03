import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useGroups } from "@/hooks/useGroups";
import { Group as GroupType } from "@/types/entities/group.entity";
import Stars from "@/components/ui/stars";
import { useStars } from "@/contexts/StarsContext";

const GroupPage = () => {
  const { id } = useParams<{ id: string }>();
  const {
    userGroups: groups,
    isUserGroupsLoading: isLoading,
    userGroupsError: error,
  } = useGroups();
  const [group, setGroup] = useState<GroupType | null>(null);
  const { stars600, stars1100 } = useStars();

  useEffect(() => {
    if (!id || isLoading) return;

    const foundGroup = groups?.find((g) => g.id === parseInt(id));
    setGroup(foundGroup || null);
  }, [id, groups, isLoading]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#00060a] flex items-center justify-center">
        <Stars topValue={600} stars={stars600} />
        <Stars topValue={1100} stars={stars1100} />
        <div className="text-center text-white">Loading group...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#00060a] flex items-center justify-center">
        <Stars topValue={600} stars={stars600} />
        <Stars topValue={1100} stars={stars1100} />
        <div className="text-center text-red-400">Error: {error}</div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-[#00060a] flex items-center justify-center">
        <Stars topValue={600} stars={stars600} />
        <Stars topValue={1100} stars={stars1100} />
        <div className="text-center text-white">Group not found</div>
      </div>
    );
  }

  const avatarUrl = group.avatar_url
    ? `http://localhost:8080${group.avatar_url}`
    : "/default-group-avatar.png";

  return (
    <div className="min-h-screen bg-[#00060a] relative overflow-hidden">
      <Stars topValue={600} stars={stars600} />
      <Stars topValue={1100} stars={stars1100} />

      <div className="relative z-10 max-w-4xl mx-auto p-6">
        {/* Group Header */}
        <div className="bg-black/40 backdrop-blur-md border border-neonBlueBorder rounded-lg p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <img
              src={avatarUrl}
              alt={group.title}
              className="w-16 h-16 rounded-full object-cover border-2 border-neonBlueBorder"
              onError={(e) => {
                e.currentTarget.src = "/default-group-avatar.png";
              }}
            />
            <div>
              <h1 className="text-3xl font-bold text-neonBlue">
                {group.title}
              </h1>
              <p className="text-gray-400">
                Created {new Date(group.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
          {group.description && (
            <p className="text-gray-300">{group.description}</p>
          )}
        </div>

        {/* Work in Progress Message */}
        <div className="bg-black/40 backdrop-blur-md border border-neonBlueBorder rounded-lg p-12 text-center">
          <h2 className="text-4xl font-bold text-neonBlue mb-4">
            WORK IN PROGRESS!
          </h2>
          <p className="text-gray-300 text-lg">
            This group page is currently under development. Stay tuned for
            exciting features!
          </p>
          <div className="mt-6 flex justify-center">
            <div className="w-16 h-1 bg-neonBlue rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupPage;
