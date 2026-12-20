import { useEffect, useState } from "react";
import {
  Package,
  CalendarDays,
  Hash,
  Activity,
} from "lucide-react";

import CrudManager from "../components/CrudManager";
import {
  getEquipmentAllocations,
  createEquipmentAllocation,
  returnEquipmentAllocation,
  deleteEquipmentAllocation
} from "../services/equipmentApi";

export default function EquipmentAllocation() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAllocations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getEquipmentAllocations();
      console.log("✅ Equipment Allocations API working!");
    console.log("Data received from database:", response.data);
      setRows(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load allocations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllocations();
  }, []);

  const handleReturn = async (id) => {
    try {
      await returnEquipmentAllocation(id);
      await loadAllocations();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to return equipment.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this allocation?")) {
      return;
    }

    try {
      await deleteEquipmentAllocation(id);
      await loadAllocations();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete allocation.");
    }
  };

  if (loading) return <p>Loading equipment allocations...</p>;

  if (error) return <p>{error}</p>;
console.log("EquipmentAllocation component rendering");
console.log("Create API function:", createEquipmentAllocation);
  return (
    
    <CrudManager
      title="Equipment Allocation"
      subtitle="Assign equipment to events and track returns"
      singular="allocation"
      idPrefix="EA"
      
       onCreate={async (form) => {

  console.log("🎉 onCreate reached CrudManager!", form);

      const response = await createEquipmentAllocation({
        equipmentId: Number(form.equipmentId),
        bookingId: Number(form.bookingId),
        qty: Number(form.qty),
        fromDate: form.fromDate,
        toDate: form.toDate,
      });

      console.log("✅ POST Equipment Allocation API working!", response.data);
    }}

    onUpdate={async (id, form) => {
      // We'll connect this later.
    }}

    onDelete={async (id) => {
      await deleteEquipmentAllocation(id);
      console.log("✅ DELETE Equipment Allocation API working!");
    }}

    onRefresh={loadAllocations}
      initialRows={rows}
      fields={[
        {
          name: "equipmentId",
          label: "Equipment ID",
          type: "number",
          icon: Package
        },
        {
          name: "bookingId",
          label: "Booking ID",
          type: "number",
          icon: CalendarDays
        },
        {
          name: "qty",
          label: "Quantity",
          type: "number",
          icon: Hash,
          placeholder: "0"
        },
        {
          name: "fromDate",
          label: "From date",
          type: "date",
          icon: CalendarDays
        },
        {
          name: "toDate",
          label: "To date",
          type: "date",
          icon: CalendarDays
        }
      ]}
      columns={[
        {
          key: "equipmentName",
          label: "Equipment"
        },
        {
          key: "eventType",
          label: "Event"
        },
        {
          key: "customer",
          label: "Customer"
        },
        {
          key: "qty",
          label: "Qty"
        },
        {
          key: "fromDate",
          label: "From"
        },
        {
          key: "toDate",
          label: "To"
        },
        {
          key: "status",
          label: "Status",
          badge: true
        }
      ]}
      stats={(data) => [
        {
          label: "Allocations",
          value: data.length,
          icon: Package,
          bg: "var(--lavender)"
        },
        {
          label: "Currently allocated",
          value: data.filter(
            (r) => r.status === "allocated"
          ).length,
          icon: Activity,
          bg: "var(--peach)"
        }
      ]}
    />
  );
}
