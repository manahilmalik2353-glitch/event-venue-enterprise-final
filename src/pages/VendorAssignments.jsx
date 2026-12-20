import { useEffect, useState } from "react";
import {
  Store,
  CalendarDays,
  FileText,
  Banknote,
  Activity,
  Handshake,
} from "lucide-react";

import CrudManager from "../components/CrudManager";
import { money } from "../components/ui";

import { getVendors } from "../services/vendorApi";
import {
  getVendorAssignments,
  createVendorAssignment,
  updateVendorAssignment,
  deleteVendorAssignment,
} from "../services/vendorAssignmentApi";
import api from "../services/api";

const STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const formatDate = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString();
};

export default function VendorAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [vendorOptions, setVendorOptions] = useState([]);
  const [bookingOptions, setBookingOptions] = useState([]);

  // Fetch assignments
  const fetchAssignments = async () => {
    try {
      const response = await getVendorAssignments();
      setAssignments(response.data);
    } catch (error) {
      console.error("Failed to load vendor assignments:", error);
      alert(
        error.response?.data?.message ||
        "Could not load vendor assignments."
      );
    }
  };

  // Fetch vendors and bookings for dropdowns
  const fetchOptions = async () => {
    try {
      const [vendorResponse, bookingResponse] = await Promise.all([
        getVendors(),
        api.get("/bookings"),
      ]);

      setVendorOptions(
        vendorResponse.data.map((vendor) => ({
          value: String(vendor.id),
          label: vendor.name,
        }))
      );

      setBookingOptions(
        bookingResponse.data.map((booking) => ({
          value: String(booking.id),
          label: `Booking #${booking.id} - ${formatDate(booking.eventDate)}`,
        }))
      );
    } catch (error) {
      console.error("Failed to load vendor assignment options:", error);
      alert(
        error.response?.data?.message ||
        "Could not load vendors or bookings."
      );
    }
  };

  useEffect(() => {
    fetchAssignments();
    fetchOptions();
  }, []);

  // Create assignment
  const handleCreate = async (form) => {
    await createVendorAssignment({
      ...form,
      vendorId: Number(form.vendorId),
      bookingId: Number(form.bookingId),
      amount: Number(form.amount),
    });
  };

  // Update assignment
  const handleUpdate = async (id, form) => {
    await updateVendorAssignment(id, {
      ...form,
      vendorId: Number(form.vendorId),
      bookingId: Number(form.bookingId),
      amount: Number(form.amount),
    });
  };

  // Delete assignment
  const handleDelete = async (id) => {
    await deleteVendorAssignment(id);
  };

  return (
    <CrudManager
      title="Vendor Assignments"
      subtitle="Assign vendors to events"
      singular="assignment"
      idPrefix="VA"

      initialRows={assignments}

      onCreate={handleCreate}
      onUpdate={handleUpdate}
      onDelete={handleDelete}
      onRefresh={fetchAssignments}

      fields={[
        {
          name: "vendorId",
          label: "Vendor",
          type: "select",
          options: vendorOptions,
          icon: Store,
        },
        {
          name: "bookingId",
          label: "Event / Booking",
          type: "select",
          options: bookingOptions,
          icon: CalendarDays,
        },
        {
          name: "service",
          label: "Service provided",
          icon: FileText,
          placeholder: "e.g. Dinner for 400 guests",
        },
        {
          name: "amount",
          label: "Agreed amount (PKR)",
          type: "number",
          icon: Banknote,
          placeholder: "0",
        },
        {
          name: "status",
          label: "Status",
          type: "select",
          options: STATUSES,
          icon: Activity,
        },
      ]}

      columns={[
        {
          key: "vendorName",
          label: "Vendor",
        },
        {
          key: "bookingId",
          label: "Event",
          render: (row) =>
            `Booking #${row.bookingId} (${formatDate(row.eventDate)})`,
        },
        {
          key: "service",
          label: "Service",
        },
        {
          key: "amount",
          label: "Amount",
          render: (row) => money(row.amount),
        },
        {
          key: "status",
          label: "Status",
          badge: true,
        },
      ]}

      stats={(rows) => [
        {
          label: "Total assignments",
          value: rows.length,
          icon: Handshake,
          bg: "var(--lavender)",
        },
        {
          label: "Total agreed",
          value: money(
            rows.reduce(
              (sum, row) => sum + Number(row.amount || 0),
              0
            )
          ),
          icon: Banknote,
          bg: "var(--peach)",
        },
      ]}
    />
  );
}
