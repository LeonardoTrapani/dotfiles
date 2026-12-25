export const monthOf = (iso) => new Date(iso).getMonth() + 1;
export const total = (invoices, month) =>
  invoices.filter((i) => monthOf(i.issuedAt) === month).reduce((sum, i) => sum + i.amount, 0);
