/**
 * Sample data for the client portal demo (/portal?demo=1), so visitors can see
 * what they get before they buy. Nothing here is a real client.
 */
const day = 86400_000;
const now = Date.now();

export const isPortalDemo = () => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("demo") === "1";

const orders = [
  { id: "d1", kind: "order", title: "Starter Website", ref: "EGO-DEMO-1042", stage: 1, stageLabel: "In progress", payment: "paid", isOrder: true, created: now - 9 * day, updated: now - 1 * day },
  { id: "d2", kind: "service", title: "Performance VPS", ref: "EGO-DEMO-1017", stage: 3, stageLabel: "Delivered", payment: "paid", isOrder: true, created: now - 40 * day, updated: now - 30 * day, platform: "cpanel" },
  { id: "d3", kind: "ticket", title: "Add a new email account", ref: "SUP-DEMO-208", stage: 3, stageLabel: "Resolved", payment: null, isOrder: false, created: now - 6 * day, updated: now - 5 * day, ticket: { category: "Email", priority: "Normal", serviceId: "d2" } },
];

const details = {
  items: [
    { label: "Package", value: "Starter Website ($1,500)" },
    { label: "Pages", value: "Home, About, Services, Contact, Blog" },
    { label: "Staging link", value: "Shared when the first draft is ready" },
  ],
  notes: ["Homepage design approved.", "Content for the Services page received."],
  updated: now - 1 * day,
};

const orderDetail = {
  ...orders[0],
  details,
  messages: [
    { id: "m1", from: "team", text: "Welcome aboard! Your project has started. We'll share the homepage design within 3 business days.", date: now - 8 * day },
    { id: "m2", from: "client", text: "Great, here are our brand colors and logo files.", date: now - 7 * day },
    { id: "m3", from: "team", text: "Homepage design is ready for review: we've attached it below. Reply here with any changes.", date: now - 3 * day },
  ],
  files: [
    { id: "f1", name: "homepage-design-v1.pdf", size: 1_840_000, date: now - 3 * day },
    { id: "f2", name: "brand-colors-and-logo.zip", size: 3_200_000, date: now - 7 * day },
  ],
};

const services = [
  {
    id: "d2", title: "Performance VPS", ref: "EGO-DEMO-1017", platform: "cpanel", status: "Active", created: now - 40 * day,
    billing: { subscription: "demo", amount: "$45.00 / month", renews: now + 20 * day, endsAt: null, status: "active" },
    details: { items: [{ label: "Server", value: "vps-demo.egowebservices.com" }, { label: "Control panel", value: "cPanel / WHM" }, { label: "Password", value: "Shown to signed-in clients only", hidden: true }], notes: [], updated: now - 30 * day },
  },
];

const documents = [
  { id: "f1", name: "homepage-design-v1.pdf", size: 1_840_000, date: now - 3 * day, from: "team", taskId: "d1", taskTitle: "Starter Website", kind: "order" },
  { id: "f2", name: "brand-colors-and-logo.zip", size: 3_200_000, date: now - 7 * day, from: "you", taskId: "d1", taskTitle: "Starter Website", kind: "order" },
  { id: "f3", name: "invoice-EGO-DEMO-1017.pdf", size: 92_000, date: now - 40 * day, from: "team", taskId: "d2", taskTitle: "Performance VPS", kind: "service" },
];

/** Answers the portal's API calls in demo mode. Anything that would change data is refused politely. */
export function demoApi(action: string, query?: string): unknown {
  switch (action) {
    case "orders": return { email: "you@yourcompany.com", orders };
    case "services": return { services };
    case "documents": return { documents };
    case "order": {
      const id = new URLSearchParams(query || "").get("id");
      if (id === "d1") return { order: orderDetail };
      const o = orders.find((x) => x.id === id) || orders[1];
      return { order: { ...o, details: null, messages: [{ id: "x", from: "team", text: "All done. Let us know if you need anything else.", date: o.updated }], files: [] } };
    }
    case "session": return { ok: true };
    default:
      throw Object.assign(new Error("This is a demo with sample data. Order a service or get a free quote to use your own portal."), { status: 400 });
  }
}
