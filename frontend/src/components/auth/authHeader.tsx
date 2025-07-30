const AuthHeader = ({isLogin, nSwing}: {isLogin: boolean, nSwing: boolean}) => {
    return (
        <h2 className="text-5xl mb-7 font-semibold text-center tracking-wide text-[var(--neon-color)] drop-shadow-[0_0_5px_var(--neon-color),0_0_20px_var(--neon-color)]">
            {isLogin ? (
                <>
                    logi
                    <span
                        className={`inline-block hanging-n${nSwing ? " hanging-n-animate" : ""}`}
                        style={{
                            display: "inline-block",
                            transformOrigin: "top center",
                            color: "var(--neon-color)",
                            textShadow: "0 0 8px var(--neon-color), 0 0 20px var(--neon-color)",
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
                            color: "var(--neon-color)",
                            textShadow: "0 0 8px var(--neon-color), 0 0 20px var(--neon-color)",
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