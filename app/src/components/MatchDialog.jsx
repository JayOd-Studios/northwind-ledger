import { Button } from "@/components/ui/button";
import { dialogCopy } from "../lib/ledger.js";
import { moneyFor, shortDate, signedMoney } from "../lib/format.js";

function DialogDiff({ payment }) {
  if (!payment) return null;
  const rows = [
    ["Invoice", payment.expected == null ? "Not provided" : moneyFor(payment.expected)],
    ["Payment", moneyFor(payment.amount)],
    ["Difference", payment.expected == null ? "—" : signedMoney(payment.amount - payment.expected)]
  ];

  return rows.map(([label, value], index) => (
    <div key={label} className={index === 2 ? "diff-total" : undefined}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  ));
}

export default function MatchDialog({
  dialogRef,
  keepBtnRef,
  payment,
  onClose,
  onBackdropClick
}) {
  return (
    <dialog
      className="dialog"
      id="matchDialog"
      aria-labelledby="matchTitle"
      aria-describedby="matchDesc"
      ref={dialogRef}
      onClose={onClose}
      onClick={onBackdropClick}
    >
      <form method="dialog">
        <div className="dialog-head">
          <div>
            <p className="eyebrow">Exception</p>
            <h2 id="matchTitle">{payment?.account || ""}</h2>
            <p className="tiny muted" id="matchRef">
              {payment ? `${payment.reference} · ${shortDate(payment.date)}` : ""}
            </p>
          </div>
          <Button
            className="icon-btn focus-visible:ring-0"
            type="submit"
            value="cancel"
            variant="ghost"
            size="icon"
            aria-label="Close"
          >
            ×
          </Button>
        </div>
        <p className="muted" id="matchDesc">{payment ? dialogCopy(payment) : ""}</p>
        <dl className="diff dialog-diff" id="matchDiff">
          <DialogDiff payment={payment} />
        </dl>
        <p className="dialog-reason" id="matchReason">{payment?.note || ""}</p>
        <div className="dialog-actions">
          <Button
            ref={keepBtnRef}
            className="btn ghost focus-visible:ring-0"
            type="submit"
            value="cancel"
            variant="ghost"
          >
            Keep for review
          </Button>
          <Button className="btn focus-visible:ring-0" type="submit" value="match">
            Mark as matched
          </Button>
        </div>
      </form>
    </dialog>
  );
}
