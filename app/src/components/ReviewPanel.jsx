import { Button } from "@/components/ui/button";
import { moneyFor, shortDate } from "../lib/format.js";

export default function ReviewPanel({ reviewPayments, onOpenDialog, onQueueFilter }) {
  return (
    <section className="panel review" id="review" aria-labelledby="reviewTitle">
      <div className="panel-head">
        <div>
          <p className="eyebrow">Exceptions</p>
          <h2 id="reviewTitle">
            Needs review <span className="pill warn" id="reviewCount">{reviewPayments.length}</span>
          </h2>
        </div>
        <Button
          className="text-link h-auto rounded-none focus-visible:ring-0"
          type="button"
          id="queueFilter"
          variant="link"
          size="sm"
          onClick={onQueueFilter}
          disabled={reviewPayments.length === 0}
        >
          Filter the ledger
        </Button>
      </div>

      <ul className="review-list" id="reviewList" hidden={reviewPayments.length === 0}>
        {reviewPayments.map((payment) => (
          <li key={payment.id}>
            <div>
              <p className="who">{payment.account}</p>
              <p className="tiny muted">{payment.reference} · {shortDate(payment.date)}</p>
            </div>
            <p className="review-amount">{moneyFor(payment.amount)}</p>
            <p className="review-reason">{payment.reason}</p>
            <Button
              className="text-link review-open h-auto rounded-none focus-visible:ring-0"
              type="button"
              variant="link"
              size="sm"
              data-id={payment.id}
              aria-label={`Review payment for ${payment.account}`}
              onClick={() => onOpenDialog(payment.id)}
            >
              Review payment
            </Button>
          </li>
        ))}
      </ul>

      <p className="empty" id="reviewEmpty" hidden={reviewPayments.length !== 0}>
        No exceptions. The ledger is ready to close.
      </p>
      <p className="tiny muted review-foot">Reasons are checked against the remittance advice.</p>
    </section>
  );
}
