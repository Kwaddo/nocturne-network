import PostDisplay from "../posts/postDisplay";
import { useProfile } from "@/hooks/useProfile";

interface PostsProps {
    username: string | undefined;
}

export function PostsComponent({ username }: PostsProps) {
    const { createdPosts } = useProfile(username);

    return (
        <div className="p-2 bg-profileBg max-md:bg-transparent shadow rounded-2xl flex flex-col 
      w-130 h-115 
      max-md:w-full
      max-lg:w-85 max-sm:h-full max-sm:overflow-y-auto max-sm:border-none"
        >
            <h3 className="text-xl font-semibold p-2">{username} Posts</h3>

            <div className="w-full h-full 
        flex flex-wrap gap-2 
        max-md:justify-center items-start
        overflow-y-auto scrollBar-Style2
      ">
                {createdPosts ? createdPosts?.map((post) => (
                    <PostDisplay key={post.id} {...post} isInProfile={true} />
                )) : (
                    <div className="text-center text-gray-500 w-full h-full flex items-center justify-center">No created posts found.</div>
                )}
            </div>
        </div>
    );
}
