const ErrorMessage = ({ message }) => {
  if (!message) return null;

  return (
    <div
      className="bg-[rgba(214,87,69,0.04)] border-l-4 border-l-fcdanger rounded-r-xl px-4 py-3 animate-fade-in shadow-sm"
      role="alert"
    >
      <p className="text-fcdanger text-sm font-bold leading-snug">
        {message}
      </p>
    </div>
  );
};

export default ErrorMessage;
