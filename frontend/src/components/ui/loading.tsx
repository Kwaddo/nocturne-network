const LoadingIndicator = () => {
  return (
    <div className="text-center py-2">
      <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
      <span className="text-[var(--text)] text-sm ml-2">Loading messages...</span>
    </div>
  );
};

export default LoadingIndicator;
