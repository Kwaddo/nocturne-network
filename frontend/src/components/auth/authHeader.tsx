const AuthHeader = ({isLogin, nSwing}: {isLogin: boolean, nSwing: boolean}) => {
    return (
        <h2 className="text-5xl mb-7 font-semibold text-center tracking-wide text-neonBlue drop-shadow-[0_0_5px_#00eaff,0_0_20px_#00eaff]">
            {isLogin ? (
                <>
                    logi
                    <span
                        className={`inline-block hanging-n${nSwing ? " hanging-n-animate" : ""}`}
                        style={{
                            display: "inline-block",
                            transformOrigin: "top center",
                            color: "#00eaff",
                            textShadow: "0 0 8px #00eaff, 0 0 20px #00eaff",
                        }}
                    >
                        n
                    </span>
                </>
            ) : (
                <>
                    sign{" "}
                    <span
                        className="inline-block"
                        style={{
                            display: "inline-block",
                            transform: "rotate(12deg) scale(1.1)",
                            color: "#00eaff",
                            textShadow: "0 0 8px #00eaff, 0 0 20px #00eaff",
                        }}
                    >
                        up
                    </span>
                </>
            )}
        </h2>
    );
}

export default AuthHeader;