import { Button } from "@/components/ui/button";

export default function Toast({ toast, onAction }) {
  return (
    <p
      className={`toast${toast.show ? " show" : ""}`}
      id="toast"
      role="status"
      aria-live="polite"
      hidden={!toast.visible}
    >
      <span id="toastText">{toast.message}</span>
      <Button
        className="toast-action h-auto rounded-none focus-visible:ring-0"
        type="button"
        id="toastAction"
        variant="link"
        size="sm"
        hidden={!toast.actionLabel}
        onClick={onAction}
      >
        {toast.actionLabel}
      </Button>
    </p>
  );
}
