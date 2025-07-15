type RegisterProgressBarProps = {
  steps: React.ReactNode[];
  step: number;
};

const RegisterProgressBar = ({ steps, step }: RegisterProgressBarProps) => (
  <div className="mb-6">
    <div className="flex justify-between mb-2 text-lg">
      {steps.map((s, i) => (
        <div
          key={i}
          className={`flex-1 flex justify-center items-center transition-all duration-300 ${
            i === step || i <= step
              ? "text-neonBlue drop-shadow-[0_0_8px_#00eaff] scale-125"
              : "text-gray-500"
          }`}
        >
          {s}
        </div>
      ))}
    </div>
    <div className="relative h-1 bg-gray-800 rounded-full overflow-hidden shadow-inner">
      <div
        className="absolute top-0 left-0 h-full rounded-full transition-all duration-500"
        style={{
          width: `${((step + 1) / steps.length) * 100}%`,
          background: "linear-gradient(90deg, #00eaff 0%, #1e90ff 100%)",
          boxShadow: "0 0 16px 4px #00eaff, 0 0 32px 8px #1e90ff",
          filter: "brightness(1.2)",
        }}
      />
    </div>
  </div>
);

export default RegisterProgressBar;