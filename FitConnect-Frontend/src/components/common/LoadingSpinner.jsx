const sizeMap = {
  sm: "h-5 w-5 border-2",
  md: "h-10 w-10 border-[3px]",
  lg: "h-16 w-16 border-[4px]",
};

const LoadingSpinner = ({ size = "md" }) => {
  const classes = sizeMap[size] || sizeMap.md;
  return (
    <div className="flex items-center justify-center">
      <div
        className={`${classes} rounded-full border-fcborder border-t-fcprimary animate-spin shadow-sm`}
        role="status"
        aria-label="Loading"
      />
    </div>
  );
};

export default LoadingSpinner;
