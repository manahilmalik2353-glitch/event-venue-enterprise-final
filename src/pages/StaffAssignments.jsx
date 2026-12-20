import { useEffect, useState } from "react";
import {
  UserCog,
  CalendarDays,
  Briefcase,
  Clock,
  Activity,
  ClipboardList,
} from "lucide-react";

import CrudManager from "../components/CrudManager";
//import { money } from "../components/ui";

import { getStaff } from "../services/staffApi";
import {
  getStaffAssignments,
  createStaffAssignment,
  updateStaffAssignment,
  deleteStaffAssignment,
} from "../services/staffAssignmentApi";
import api from "../services/api";

const SHIFTS = [
  { value: "morning", label: "Morning" },
  { value: "evening", label: "Evening" },
  { value: "full_day", label: "Full day" },
];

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

export default function StaffAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [staffOptions, setStaffOptions] = useState([]);
  const [bookingOptions, setBookingOptions] = useState([]);

  const fetchAssignments = async () => {
    try {
      const response = await getStaffAssignments();
      setAssignments(response.data);
    } catch (error) {
      console.error("Failed to load staff assignments:", error);
      alert(error.response?.data?.message || "Could not load staff assignments.");
    }
  };

  const fetchOptions = async () => {
    try {
      const [staffResponse, bookingResponse] = await Promise.all([
        getStaff(),
        api.get("/bookings"),
      ]);

      setStaffOptions(
        staffResponse.data.map((member) => ({
          value: String(member.id),
          label: member.name,
        }))
      );

      setBookingOptions(
        bookingResponse.data.map((booking) => ({
          value: String(booking.id),
          label: `Booking #${booking.id} - ${formatDate(booking.eventDate)}`,
        }))
      );
    } catch (error) {
      console.error("Failed to load staff assignment options:", error);
      alert(error.response?.data?.message || "Could not load staff or bookings.");
    }
  };

  useEffect(() => {
    fetchAssignments();
    fetchOptions();
  }, []);

  const handleCreate = async (form) => {
    await createStaffAssignment({
      ...form,
      staffId: Number(form.staffId),
      bookingId: Number(form.bookingId),
    });
  };

  const handleUpdate = async (id, form) => {
    await updateStaffAssignment(id, {
      ...form,
      staffId: Number(form.staffId),
      bookingId: Number(form.bookingId),
    });
  };

  const handleDelete = async (id) => {
    await deleteStaffAssignment(id);
  };

  return (
    <CrudManager
      title="Staff Assignments"
      subtitle="Assign employees to events"
      singular="assignment"
      idPrefix="SA"
      initialRows={assignments}
      onCreate={handleCreate}
      onUpdate={handleUpdate}
      onDelete={handleDelete}
      onRefresh={fetchAssignments}
      fields={[
        {
          name: "staffId",
          label: "Staff member",
          type: "select",
          options: staffOptions,
          icon: UserCog,
        },
        {
          name: "bookingId",
          label: "Event",
          type: "select",
          options: bookingOptions,
          icon: CalendarDays,
        },
        {
          name: "role",
          label: "Role at event",
          icon: Briefcase,
          placeholder: "e.g. Guest coordination",
        },
        {
          name: "date",
          label: "Date",
          type: "date",
          icon: CalendarDays,
        },
        {
          name: "shift",
          label: "Shift",
          type: "select",
          options: SHIFTS,
          icon: Clock,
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
        { key: "staffName", label: "Staff" },
        {
          key: "bookingId",
          label: "Event",
          render: (row) => `Booking #${row.bookingId}`,
        },
        { key: "role", label: "Role" },
        {
          key: "date",
          label: "Date",
          render: (row) => formatDate(row.date),
        },
        {
          key: "shift",
          label: "Shift",
          render: (row) =>
            row.shift === "full_day"
              ? "Full day"
              : row.shift.charAt(0).toUpperCase() + row.shift.slice(1),
        },
        { key: "status", label: "Status", badge: true },
      ]}
      stats={(rows) => [
        {
          label: "Total assignments",
          value: rows.length,
          icon: ClipboardList,
          bg: "var(--lavender)",
        },
        {
          label: "Confirmed",
          value: rows.filter((row) => row.status === "confirmed").length,
          icon: Activity,
          bg: "var(--mint)",
        },
      ]}
    />
  );
}
