import test from "node:test";
import assert from "node:assert/strict";
import { invoiceAmounts } from "../src/lib/domain/invoice.js";

test("booking Pending tetap menampilkan estimasi dan sisa", () => {
  const a = invoiceAmounts({ booking_status: "Pending", estimated_price: 1000000, total: 0, paid: 200000 });
  assert.equal(a.total, 1000000);
  assert.equal(a.due, 800000);
});

test("booking batal tidak menagih sisa", () => {
  assert.equal(invoiceAmounts({ booking_status: "Cancelled", estimated_price: 1000000, total: 200000, paid: 200000 }).due, 0);
});
