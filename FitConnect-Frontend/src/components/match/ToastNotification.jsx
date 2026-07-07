import { useEffect, useRef } from "react";

const Toast = ({ toast, onDismiss }) => {
  const isSuccess = toast.type === "success";
  const progressRef = useRef(null);

  // Animate the progress bar from 100 → 0 over 3 seconds
  useEffect(() => {
    const el = progressRef.current;
    if (!el) return;
    el.style.width = "100%";
    // Delay one frame so the initial width registers
    const raf = requestAnimationFrame(() => {
      el.style.transition = "width 3s linear";
      el.style.width = "0%";
    });
    return () => cancelAnimationFrame(raf);
  }, [toast.id]);

  return (
    <div
      onClick={() => onDismiss(toast.id)}
      className={`relative overflow-hidden flex items-start gap-3 px-5 py-4 rounded-2xl cursor-pointer animate-slide-up bg-fcsurface shadow-toast transition-all duration-300 border-l-4 ${
        isSuccess ? "border-l-fcsuccess" : "border-l-fcdanger"
      }`}
      role="alert"
      aria-live="polite"
    >
      {/* Message */}
      <p className="text-sm font-bold text-fctext leading-snug">
        {toast.message}
      </p>

      {/* Progress bar */}
      <span
        ref={progressRef}
        className={`absolute bottom-0 left-0 h-1 ${isSuccess ? "bg-fcsuccess" : "bg-fcdanger"}`}
        style={{ width: "100%" }}
      />
    </div>
  );
};

const ToastNotification = ({ toasts = [], onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-6 right-6 z-[200] flex flex-col gap-3 max-w-xs w-full"
      aria-label="Notifications"
    >
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

export default ToastNotification;
