import { useState } from "react";
import { SendHorizontal } from "lucide-react";
import { usePosts } from "@/hooks/usePosts";

type CommentSectionProps = {
    zIndex?: number;
    post_id: number;
};

const CommentSection = ({ zIndex = -1, post_id }: CommentSectionProps) => {
    const { useGetComments, createComment } = usePosts();
    const { comments, isLoading, isError } = useGetComments(post_id);
    
    console.log("Comments array:", comments);

    const [commentText, setCommentText] = useState("");

    const handleCommentSubmit = async () => {
        if (!commentText.trim()) return;

        const formData = new FormData();
        formData.append("post_id", post_id.toString());
        formData.append("content", commentText);
        await createComment(formData);
        setCommentText("");
    };

    if (isLoading) return <div>Loading comments...</div>;
    if (isError) return <div>Error loading comments</div>;

    return (
        <div
            className="absolute rounded-br-none text-center rounded-tr-none translate-x-[-99.8%] -translate-y-[102%] h-107 w-[40%] bg-gradient-to-b from-[#000000] to-[#000F1A] backdrop-blur-2xl bg-neonBlueBorder rounded-xl p-2"
            style={{ zIndex }}
        >
            <h3 className="text-neonBlue">Comments</h3>
            <span className="block h-px bg-gradient-to-r from-transparent via-neonBlueBorder to-transparent" />
            <div className="flex flex-col text-xs justify-between h-95">
                <div className="overflow-y-auto max-h-[80%] pr-2">
                    {comments.length > 0 ? (
                        comments.map((comment) => (
                            <div key={comment.id} className="text-white p-2 rounded-lg mb-2 bg-gray-800 hover:bg-gray-700 transition-">
                                <strong>{comment.username}:</strong> {comment.content}
                            </div>
                        ))
                    ) : (
                        <div className="text-gray-400 p-2">No comments yet</div>
                    )}
                </div>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        handleCommentSubmit();
                    }}
                    className="flex items-center gap-2 mt-2"
                >
                    <input
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        type="text"
                        placeholder="Add a comment..."
                        className="w-full p-2 bg-transparent border-b h-10 border-neonBlue focus:outline-none text-white"
                    />
                    <button
                        type="submit"
                        className="text-neonBlue hover:text-neonBlueBorder transition-colors cursor-pointer"
                    >
                        <SendHorizontal className="w-4 h-4" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CommentSection;