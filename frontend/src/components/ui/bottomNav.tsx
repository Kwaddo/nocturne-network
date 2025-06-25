

const fakeChannels = [
    "News",
    "Family",
    "Friends",
    "DogChat"
];

const BottomNav = () => {
    return (
        <div className="w-1/2 h-16 bg-transparent border-t-2 border-gray-900">
            {/* Channels Section */}
            <div className="w-full flex justify-around">
                {fakeChannels.map((chat) => <span key={chat}>{chat}</span>)}
            </div>

            {/* Utilities Section */}
            {/* TODO: Notifications, Create Post,  */}
        </div>
    );
}

export default BottomNav;