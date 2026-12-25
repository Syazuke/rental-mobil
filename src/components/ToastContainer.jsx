const TOAST_STYLES = {
  error: "bg-red-600 text-white",
  warning: "bg-brand text-black",
  info: "bg-elevated text-zinc-100 border border-brand/30",
  success: "bg-accent text-black",
};

export default function ToastContainer({ toasts }) {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm">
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
