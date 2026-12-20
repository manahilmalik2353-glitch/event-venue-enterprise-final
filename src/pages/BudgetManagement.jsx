import { useEffect, useState } from "react";
import {
  CalendarDays,
  Layers,
  Banknote,
  Wallet,
} from "lucide-react";

import CrudManager from "../components/CrudManager";
import { money } from "../components/ui";
import {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
} from "../services/budgetApi";
import api from "../services/api";

const CATEGORIES = [
  "Venue",
  "Catering",
  "Decoration",
  "Entertainment",
  "Staff",
  "Transport",
  "Equipment",
  "Other",
];

export default function BudgetManagement() {
  const [initialRows, setInitialRows] = useState([]);
  const [eventOptions, setEventOptions] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [budgetResponse, bookingResponse] = await Promise.all([
        getBudgets(),
        api.get("/bookings"),
      ]);

      const budgetData = Array.isArray(budgetResponse.data)
        ? budgetResponse.data
        : budgetResponse.data?.data || [];

      const bookingData = Array.isArray(bookingResponse.data)
        ? bookingResponse.data
        : bookingResponse.data?.data || [];

      setEvents(bookingData);

      setEventOptions(
        bookingData.map((booking) => ({
          value: String(booking.id),
          label: `Booking #${booking.id}`,
        }))
      );

      setInitialRows(
        budgetData.map((item) => ({
          ...item,
          id: item.id,
          eventId: String(item.bookingId),
          amount: Number(item.amount),
        }))
      );
    } catch (error) {
      console.error("Budget loading failed:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const nameOf = (list, id) => {
    const booking = list.find(
      (item) => String(item.id) === String(id)
    );

    return booking ? `Booking #${booking.id}` : `Booking #${id}`;
  };

  const handleCreate = async (form) => {
    await createBudget({
      bookingId: Number(form.eventId),
      category: form.category,
      amount: Number(form.amount),
      notes: form.notes || "",
    });
  };

  const handleUpdate = async (id, form) => {
    await updateBudget(id, {
      bookingId: Number(form.eventId),
      category: form.category,
      amount: Number(form.amount),
      notes: form.notes || "",
    });
  };

  const handleDelete = async (id) => {
    await deleteBudget(id);
  };

  if (loading) {
    return <div>Loading budgets...</div>;
  }

  return (
    <CrudManager
      title="Budget Management"
      subtitle="Prepare event budgets"
      singular="budget item"
      idPrefix="B"
      initialRows={initialRows}
      fields={[
        {
          name: "eventId",
          label: "Event",
          type: "select",
          options: eventOptions,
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
          name: "amount",
          label: "Estimated amount (PKR)",
          type: "number",
          icon: Banknote,
          placeholder: "0",
        },
        {
          name: "notes",
          label: "Notes",
          type: "textarea",
          required: false,
          full: true,
          placeholder: "Optional notes",
        },
      ]}
      columns={[
        {
          key: "eventId",
          label: "Event",
          render: (r) => nameOf(events, r.eventId),
        },
        { key: "category", label: "Category" },
        {
          key: "amount",
          label: "Estimated",
          render: (r) => money(r.amount),
        },
        { key: "notes", label: "Notes" },
      ]}
      stats={(rows) => [
        {
          label: "Budget items",
          value: rows.length,
          icon: Wallet,
          bg: "var(--pink)",
        },
        {
          label: "Total estimated",
          value: money(
            rows.reduce((s, r) => s + Number(r.amount), 0)
          ),
          icon: Banknote,
          bg: "var(--peach)",
        },
      ]}
      onCreate={handleCreate}
      onUpdate={handleUpdate}
      onDelete={handleDelete}
      onRefresh={loadData}
    />
  );
}
