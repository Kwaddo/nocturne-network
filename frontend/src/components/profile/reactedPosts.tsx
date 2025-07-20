import { Post } from "@/types/entities/posts.entity";

interface ReactedProps {
    reacted: (Post & {reaction_type: string })[] | undefined,
}

export function ReactedComponent({reacted} : ReactedProps) {

    console.log(reacted);
    

    return (
        <div className="p-4 bg-profileBg rounded shadow">
            <h2 className="text-lg font-semibold">Reacted Section</h2>
            <p>This is the reacted section content.</p>
        </div>
    );
}