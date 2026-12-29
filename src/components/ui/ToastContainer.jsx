const TOAST_STYLES = {
  error: "bg-red-600 text-white",
  warning: "bg-brand text-brand-fg",
  info: "bg-elevated text-ink border border-line",
  success: "bg-accent text-accent-fg",
};

export default function ToastContainer({ toasts }) {
  return (
    <div className="fixed bottom-24 right-4 sm:bottom-5 sm:right-5 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`px-4 py-3 rounded-2xl shadow-lg text-sm font-medium ${TOAST_STYLES[toast.type] || TOAST_STYLES.success}`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
