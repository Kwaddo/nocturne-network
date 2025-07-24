import PostDisplay from "../posts/postDisplay";
import { useProfile } from "@/hooks/useProfile";

interface PostsProps {
    username: string | undefined;
}

export function PostsComponent({ username }: PostsProps) {    

    const { createdPosts } = useProfile(username);

    return (
        <div className="p-2 bg-profileBg shadow h-115 w-165 rounded-2xl flex flex-col">
            <h3 className="text-xl font-semibold p-2">{username} Posts</h3>
            <div className="w-full h-full grid grid-rows-2 grid-flow-col gap-1 justify-start rounded-lg overflow-x-auto scrollBar-Style2 overflow-y-hidden">
                {createdPosts?.map((post, idx) => (
                    <PostDisplay key={idx} {...post} isInProfile={true}/>
                ))}
            </div>
        </div>
    );
}
