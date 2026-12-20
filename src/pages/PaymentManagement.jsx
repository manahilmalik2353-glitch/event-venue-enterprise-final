import { useEffect, useState } from "react";
import {
  CalendarDays,
  Banknote,
  CreditCard,
  Activity,
  Wallet,
} from "lucide-react";

import CrudManager from "../components/CrudManager";
import { money } from "../components/ui";

import {
  getPayments,
  createPayment,
  updatePayment,
  deletePayment,
} from "../services/paymentApi";

import api from "../services/api";

const METHODS = [
  { value: "cash", label: "Cash" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "card", label: "Card" },
  { value: "cheque", label: "Cheque" },
];

const STATUSES = [
  { value: "paid", label: "Paid" },
  { value: "partial", label: "Partial" },
  { value: "pending", label: "Pending" },
  { value: "overdue", label: "Overdue" },
];

const formatDate = (date) => {
  if (!date) return "-";

  const value = String(date).slice(0, 10);
  const [year, month, day] = value.split("-");

  return `${day}/${month}/${year}`;
};

export default function PaymentManagement() {
  const [payments, setPayments] = useState([]);
  const [bookingOptions, setBookingOptions] = useState([]);

  const fetchPayments = async () => {
    try {
      const response = await getPayments();
      setPayments(response.data);
    } catch (error) {
      console.error("Failed to load payments:", error);
      alert(error.response?.data?.message || "Could not load payments.");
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
    fetchPayments();
    fetchBookings();
  }, []);

  const handleCreate = async (form) => {
    await createPayment({
      ...form,
      bookingId: Number(form.bookingId),
      amount: Number(form.amount),
    });
  };

  const handleUpdate = async (id, form) => {
    await updatePayment(id, {
      ...form,
      bookingId: Number(form.bookingId),
      amount: Number(form.amount),
    });
  };

  const handleDelete = async (id) => {
    await deletePayment(id);
  };

  return (
    <CrudManager
      title="Payment Management"
      subtitle="Record customer payments"
      singular="payment"
      idPrefix="P"
      initialRows={payments}
      onCreate={handleCreate}
      onUpdate={handleUpdate}
      onDelete={handleDelete}
      onRefresh={fetchPayments}
      fields={[
        {
          name: "bookingId",
          label: "Event / Booking",
          type: "select",
          options: bookingOptions,
          icon: CalendarDays,
        },
        {
          name: "amount",
          label: "Amount (PKR)",
          type: "number",
          icon: Banknote,
          placeholder: "0",
        },
        {
          name: "method",
          label: "Payment method",
          type: "select",
          options: METHODS,
          icon: CreditCard,
        },
        {
          name: "date",
          label: "Payment date",
          type: "date",
          icon: CalendarDays,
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
          key: "bookingId",
          label: "Booking",
          render: (row) => `Booking #${row.bookingId}`,
        },
        { key: "customer", label: "Customer" },
        {
          key: "amount",
          label: "Amount",
          render: (row) => money(row.amount),
        },
        {
          key: "method",
          label: "Method",
          render: (row) =>
            row.method === "bank_transfer"
              ? "Bank Transfer"
              : row.method.charAt(0).toUpperCase() + row.method.slice(1),
        },
        {
          key: "date",
          label: "Date",
          render: (row) => formatDate(row.date),
        },
        { key: "status", label: "Status", badge: true },
      ]}
      stats={(rows) => [
        {
          label: "Payments recorded",
          value: rows.length,
          icon: Wallet,
          bg: "var(--pink)",
        },
        {
          label: "Received (paid + partial)",
          value: money(
            rows
              .filter(
                (row) =>
                  row.status === "paid" || row.status === "partial"
              )
              .reduce((sum, row) => sum + Number(row.amount), 0)
          ),
          icon: Banknote,
          bg: "var(--mint)",
        },
        {
          label: "Pending or overdue",
          value: rows.filter(
            (row) =>
              row.status === "pending" || row.status === "overdue"
          ).length,
          icon: Activity,
          bg: "var(--peach)",
        },
      ]}
    />
  );
}
