export function PostsComponent() {
    return (
        <div className="p-2 bg-profileBg shadow h-130 w-165 rounded-2xl flex flex-col">
            <h3 className="text-xl font-semibold p-2">MOA Posts</h3>
            <div className="w-full h-full grid grid-rows-2 grid-flow-col gap-1 justify-start rounded-lg overflow-x-auto scrollBar-Style2 overflow-y-hidden">
                {Array.from({ length: 12 }).map((_, idx) => (
                    <div
                        key={idx}
                        className="relative h-full w-52 rounded-lg overflow-hidden group border border-gray-500"
                    >
                        {/* Post Image */}
                        <img
                            src="http://localhost:8080/uploads/avatarMedia/1751538469224238739_top-down-sprite-pokemon-diamon-pearl.png"
                            alt=""
                            className="w-full h-full object-cover"
                        />

                        {/* Hover Overlay */}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />
                    </div>
                ))}

            </div>
        </div>
    );
}