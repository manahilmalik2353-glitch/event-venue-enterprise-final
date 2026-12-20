// TODO (backend): delete this file once every page loads data from your API.

export const branches = ["Rawalpindi", "Islamabad", "Lahore"];

// Events belong to Member 1. You only need the event id and name.
export const events = [
  { id: "EV-101", name: "Hamza & Sara Wedding", date: "2026-12-12", branch: "Rawalpindi" },
  { id: "EV-102", name: "Nexa Tech Product Launch", date: "2026-12-14", branch: "Islamabad" },
  { id: "EV-103", name: "Zara Mehndi Night", date: "2026-12-18", branch: "Rawalpindi" },
  { id: "EV-104", name: "Annual Dinner 2026", date: "2026-12-22", branch: "Lahore" },
];

export const vendors = [
  { id: "V-01", name: "Royal Caterers", category: "Catering", contact: "Imran Shah", phone: "0300-1111111", email: "info@royalcaterers.pk", address: "Saddar, Rawalpindi", status: "Active" },
  { id: "V-02", name: "Bloom Decor", category: "Decoration", contact: "Mehwish Ali", phone: "0311-2222222", email: "hello@bloomdecor.pk", address: "F-7, Islamabad", status: "Active" },
  { id: "V-03", name: "Lens & Light Studio", category: "Photography", contact: "Usman Tariq", phone: "0322-3333333", email: "book@lensandlight.pk", address: "Gulberg, Lahore", status: "Active" },
  { id: "V-04", name: "SoundWave Rentals", category: "Sound & Lighting", contact: "Kamran Butt", phone: "0333-4444444", email: "rent@soundwave.pk", address: "Satellite Town, Rawalpindi", status: "Inactive" },
];

export const vendorAssignments = [
  { id: "VA-01", vendorId: "V-01", eventId: "EV-101", service: "Dinner for 400 guests", amount: 600000, status: "Confirmed" },
  { id: "VA-02", vendorId: "V-02", eventId: "EV-101", service: "Stage and floral decor", amount: 220000, status: "Confirmed" },
  { id: "VA-03", vendorId: "V-03", eventId: "EV-103", service: "Photo and video coverage", amount: 90000, status: "Pending" },
];

export const staff = [
  { id: "S-01", name: "Ayesha Khan", position: "Manager" },
  { id: "S-02", name: "Bilal Ahmed", position: "Event Coordinator" },
  { id: "S-03", name: "Sana Malik", position: "Receptionist" },
  { id: "S-04", name: "Tariq Hussain", position: "Technician" },
];

export const equipment = [
  { id: "E-01", name: "Round table (10 seats)", category: "Furniture", total: 60, condition: "Good" },
  { id: "E-02", name: "Banquet chair", category: "Furniture", total: 500, condition: "Good" },
  { id: "E-03", name: "PA speaker set", category: "Audio", total: 6, condition: "Good" },
  { id: "E-04", name: "LED stage light", category: "Lighting", total: 24, condition: "Needs repair" },
  { id: "E-05", name: "Projector", category: "Audio/Visual", total: 3, condition: "Good" },
];

export const allocations = [
  { id: "EA-01", equipmentId: "E-01", eventId: "EV-101", qty: 40, from: "2026-12-11", to: "2026-12-13", status: "Allocated" },
  { id: "EA-02", equipmentId: "E-02", eventId: "EV-101", qty: 400, from: "2026-12-11", to: "2026-12-13", status: "Allocated" },
  { id: "EA-03", equipmentId: "E-03", eventId: "EV-102", qty: 4, from: "2026-12-14", to: "2026-12-14", status: "Allocated" },
  { id: "EA-04", equipmentId: "E-05", eventId: "EV-102", qty: 2, from: "2026-12-13", to: "2026-12-15", status: "Returned" },
];

export const branchStats = {
  Rawalpindi: { events: 24, revenue: 3200000, expenses: 2100000, monthly: [
    { label: "Jul", value: 420000 }, { label: "Aug", value: 510000 }, { label: "Sep", value: 480000 },
    { label: "Oct", value: 560000 }, { label: "Nov", value: 610000 }, { label: "Dec", value: 620000 } ] },
  Islamabad: { events: 19, revenue: 2750000, expenses: 1900000, monthly: [
    { label: "Jul", value: 380000 }, { label: "Aug", value: 410000 }, { label: "Sep", value: 450000 },
    { label: "Oct", value: 470000 }, { label: "Nov", value: 520000 }, { label: "Dec", value: 520000 } ] },
  Lahore: { events: 31, revenue: 4100000, expenses: 2900000, monthly: [
    { label: "Jul", value: 600000 }, { label: "Aug", value: 640000 }, { label: "Sep", value: 690000 },
    { label: "Oct", value: 700000 }, { label: "Nov", value: 720000 }, { label: "Dec", value: 750000 } ] },
};

// Helpers used by the pages
export const nameOf = (list, id) => list.find((x) => x.id === id)?.name ?? id;
export const toOptions = (list) => list.map((x) => ({ value: x.id, label: x.name }));
export const eventOptions = events.map((e) => ({ value: e.id, label: `${e.name} (${e.date})` }));
export const vendorOptions = toOptions(vendors);
export const staffOptions = toOptions(staff);
export const equipmentOptions = toOptions(equipment);