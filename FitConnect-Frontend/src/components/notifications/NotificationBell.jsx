import { useRef, useEffect } from "react";
import useNotifications from "../../hooks/useNotifications";

const NotificationBell = () => {
  const {
    notifications,
    unreadCount,
    isLoading,
    isOpen,
    toggleOpen,
    markAllRead,
    formatNotification
  } = useNotifications();

  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        if (isOpen) {
          toggleOpen();
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, toggleOpen]);

  const handleToggle = () => {
    toggleOpen();
    if (!isOpen && unreadCount > 0) {
      markAllRead();
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={handleToggle}
        className="relative flex items-center justify-center w-9 h-9 rounded-xl text-sm font-semibold text-fcmuted2 hover:text-fcprimary hover:bg-fcsurface2 transition-all duration-200"
        aria-label="Notifications"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-6 h-6"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
        </svg>

        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] rounded-full w-5 h-5 flex items-center justify-center font-bold animate-bounce leading-none">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 animate-fade-in">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-gray-900">Notifications</h3>
              {unreadCount > 0 && (
                <span className="bg-indigo-100 text-indigo-700 rounded-full px-2 py-0.5 text-xs font-semibold">
                  {unreadCount}
                </span>
              )}
            </div>
          </div>

          {/* Body */}
          <div className="max-h-96 overflow-y-auto custom-scrollbar">
            {isLoading ? (
              <div className="p-4 space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-3 animate-pulse">
                    <div className="w-10 h-10 bg-gray-200 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                <span className="text-4xl mb-3">🔔</span>
                <p className="text-gray-400 font-medium text-sm">No notifications yet</p>
              </div>
            ) : (
              <div className="flex flex-col">
                {notifications.map((notif, i) => {
                  const { icon, title, subtitle, timeAgo } = formatNotification(notif);
                  return (
                    <div
                      key={notif.id || i}
                      className={`flex gap-3 p-4 hover:bg-gray-50 transition-colors ${
                        !notif.isRead
                          ? "border-l-4 border-indigo-500 bg-indigo-50/30"
                          : "border-l-4 border-transparent bg-white"
                      } ${i !== notifications.length - 1 ? "border-b border-gray-50" : ""}`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0 text-2xl p-2">
                        {icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm text-gray-900 truncate">{title}</h4>
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{subtitle}</p>
                      </div>
                      <div className="flex flex-col items-end flex-shrink-0 gap-1.5 ml-2">
                        <span className="text-xs text-gray-400 whitespace-nowrap">{timeAgo}</span>
                        {!notif.isRead && <span className="w-2 h-2 bg-indigo-500 rounded-full" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
