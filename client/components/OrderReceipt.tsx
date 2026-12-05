
import type { Receipt } from '../types';
import {OrderEventStatus} from './OrderEventStatus';

type Props = {
  receipt: Receipt;
  title: string;
};

export function OrderReceipt({
  receipt,
  title
}: Props) {

  return (
    <section
      className="order-receipt"
      aria-label="Order receipt"
      role="status"
    >

      <h3>Purchase Successful</h3>

      <p>
        <strong>
          Order #{receipt.orderId}
        </strong>
      </p>

      <dl className="receipt-details">

        <dt>Book</dt>
        <dd>{title}</dd>

        <dt>Customer ID</dt>
        <dd>{receipt.customerId}</dd>

        <dt>Quantity</dt>
        <dd>{receipt.qty}</dd>

        <dt>Unit price</dt>
        <dd>
          ${(receipt.unitPriceCents / 100).toFixed(2)}
        </dd>

        <dt>Total</dt>
        <dd>
          <strong>
            ${(receipt.totalCents / 100).toFixed(2)}
          </strong>
        </dd>

        <dt>Created at (UTC)</dt>
        <dd>{receipt.createdAt}</dd>

      </dl>
      <OrderEventStatus key={receipt.orderId} orderId={receipt.orderId} requestKey={receipt.requestKey} />

      <p className="search-hint">
        Order and inventory recorded in D1.
      </p>

    </section>
  );
}
