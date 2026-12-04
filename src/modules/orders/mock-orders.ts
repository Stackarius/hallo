export type MockOrder = { id: string; number: string; date: string; status: string; fulfilment: string; total: number; currency: string; item: string; kind: string; };
export const mockOrders: MockOrder[] = [
  { id: "ord_10021", number: "NC-10021", date: "2026-03-28", status: "Paid", fulfilment: "Delivered (mock)", total: 2100, currency: "USD", item: "United States 10GB eSIM", kind: "eSIM" },
  { id: "ord_10018", number: "NC-10018", date: "2026-03-20", status: "Pending payment", fulfilment: "Not started", total: 450, currency: "USD", item: "US SMS Number (temporary)", kind: "Number" },
  { id: "ord_10012", number: "NC-10012", date: "2026-03-12", status: "Fulfilled", fulfilment: "Delivered (mock)", total: 1650, currency: "USD", item: "United Kingdom 5GB Voice/SMS/Data eSIM", kind: "eSIM" },
];
export function getMockOrder(id: string) { return mockOrders.find((o) => o.id === id); }
