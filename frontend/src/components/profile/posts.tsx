import { Post } from "@/types/entities/posts.entity";
import PostDisplay from "../posts/postDisplay";

interface PostsProps {
    posts: Post[] | undefined;
    username: string | undefined;
}

export function PostsComponent({ posts, username }: PostsProps) {    

    return (
        <div className="p-2 bg-profileBg shadow h-107 w-165 rounded-2xl flex flex-col">
            <h3 className="text-xl font-semibold p-2">{username} Posts</h3>
            <div className="w-full h-full grid grid-rows-2 grid-flow-col gap-1 justify-start rounded-lg overflow-x-auto scrollBar-Style2 overflow-y-hidden">
                {posts?.map((post, idx) => (
                    <PostDisplay key={idx} {...post} isInProfile={true}/>
                ))}
            </div>
        </div>
    );
}
