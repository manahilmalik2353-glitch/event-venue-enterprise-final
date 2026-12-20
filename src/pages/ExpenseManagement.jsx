import { useEffect, useState } from "react";
import {
  CalendarDays,
  Layers,
  FileText,
  Banknote,
  Receipt,
} from "lucide-react";

import CrudManager from "../components/CrudManager";
import { money } from "../components/ui";

import {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from "../services/expenseApi";

import api from "../services/api";

const CATEGORIES = [
  "Vendor payment",
  "Equipment",
  "Transport",
  "Staff",
  "Utilities",
  "Other",
];

const formatDate = (date) => {
  if (!date) return "-";

  const [year, month, day] = String(date).slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
};

export default function ExpenseManagement() {
  const [expenses, setExpenses] = useState([]);
  const [bookingOptions, setBookingOptions] = useState([]);

  const fetchExpenses = async () => {
    try {
      const response = await getExpenses();
      setExpenses(response.data);
    } catch (error) {
      console.error("Failed to load expenses:", error);
      alert(error.response?.data?.message || "Could not load expenses.");
    }
  };

  const fetchBookings = async () => {
    try {
      const response = await api.get("/bookings");

      setBookingOptions(
        response.data.map((booking) => ({
          value: String(booking.id),
          label: `Booking #${booking.id}`,
        }))
      );
    } catch (error) {
      console.error("Failed to load bookings:", error);
      alert(error.response?.data?.message || "Could not load bookings.");
    }
  };

  useEffect(() => {
    fetchExpenses();
    fetchBookings();
  }, []);

  const handleCreate = async (form) => {
    await createExpense({
      ...form,
      bookingId: Number(form.bookingId),
      amount: Number(form.amount),
    });
  };

  const handleUpdate = async (id, form) => {
    await updateExpense(id, {
      ...form,
      bookingId: Number(form.bookingId),
      amount: Number(form.amount),
    });
  };

  const handleDelete = async (id) => {
    await deleteExpense(id);
  };

  return (
    <CrudManager
      title="Expense Management"
      subtitle="Record event expenses"
      singular="expense"
      idPrefix="X"
      initialRows={expenses}
      onCreate={handleCreate}
      onUpdate={handleUpdate}
      onDelete={handleDelete}
      onRefresh={fetchExpenses}
      fields={[
        {
          name: "bookingId",
          label: "Event / Booking",
          type: "select",
          options: bookingOptions,
          icon: CalendarDays,
        },
        {
          name: "category",
          label: "Category",
          type: "select",
          options: CATEGORIES,
          icon: Layers,
        },
        {
          name: "description",
          label: "Description",
          icon: FileText,
          placeholder: "What was this expense for?",
        },
        {
          name: "amount",
          label: "Amount (PKR)",
          type: "number",
          icon: Banknote,
          placeholder: "0",
        },
        {
          name: "date",
          label: "Date",
          type: "date",
          icon: CalendarDays,
        },
      ]}
      columns={[
        {
          key: "bookingId",
          label: "Event",
          render: (row) => `Booking #${row.bookingId}`,
        },
        { key: "category", label: "Category" },
        { key: "description", label: "Description" },
        {
          key: "amount",
          label: "Amount",
          render: (row) => money(row.amount),
        },
        {
          key: "date",
          label: "Date",
          render: (row) => formatDate(row.date),
        },
      ]}
      stats={(rows) => [
        {
          label: "Expenses recorded",
          value: rows.length,
          icon: Receipt,
          bg: "var(--pink)",
        },
        {
          label: "Total spent",
          value: money(
            rows.reduce(
              (sum, row) => sum + Number(row.amount),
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
