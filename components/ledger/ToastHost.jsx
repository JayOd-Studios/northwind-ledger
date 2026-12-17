"use client";

import { Toast } from "@animate-ui/react/primitives/base-ui/toast";

/* Animate UI Toast (Base UI) host. Decision toasts pass timeout: 10000 and an
 * Undo action, so every reversible decision stays undoable for ten seconds. */
export function ToastHost() {
  const { toasts } = Toast.useToastManager();

  return (
    <Toast.Portal>
      <Toast.Viewport className="ledger-toast-viewport" aria-label="Notifications">
        {toasts.map((toast) => (
          <Toast.Root key={toast.id} toast={toast} className="ledger-toast">
            <Toast.Content className="ledger-toast-content">
              <div className="ledger-toast-copy">
                <Toast.Title className="ledger-toast-title" />
                <Toast.Description className="ledger-toast-desc" />
              </div>
              <div className="ledger-toast-actions">
                <Toast.Action className="ledger-toast-action" />
                <Toast.Close className="ledger-toast-close" aria-label="Dismiss notification">
                  <span aria-hidden="true">×</span>
                </Toast.Close>
              </div>
            </Toast.Content>
          </Toast.Root>
        ))}
      </Toast.Viewport>
    </Toast.Portal>
  );
}
