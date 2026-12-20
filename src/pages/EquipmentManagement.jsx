import { useEffect, useState } from "react";
import { Package, Layers, Hash, Wrench, Boxes } from "lucide-react";
import CrudManager from "../components/CrudManager";
import {
  getEquipment,
  createEquipment,
  updateEquipment,
  deleteEquipment,
} from "../services/equipmentApi";

const CATEGORIES = [
  "Furniture",
  "Audio",
  "Lighting",
  "Audio/Visual",
  "Decor",
  "Kitchen",
  "Other",
];

const CONDITION_MAP = {
  Good: "good",
  "Needs repair": "needs_repair",
  "Out of service": "out_of_service",
};

const CONDITION_LABELS = {
  good: "Good",
  needs_repair: "Needs repair",
  out_of_service: "Out of service",
};

export default function EquipmentManagement() {
  const [equipmentRows, setEquipmentRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadEquipment = async () => {
    try {
      setLoading(true);

      const response = await getEquipment();
      const rows = Array.isArray(response.data) ? response.data : [];

      setEquipmentRows(
        rows.map((item) => ({
          ...item,
          total: Number(item.total),
          condition:
            CONDITION_LABELS[item.condition] ||
            CONDITION_LABELS[item.conditionCode] ||
            item.condition ||
            "Good",
        }))
      );
    } catch (error) {
      console.error("Failed to load equipment:", error);
      alert(
        error.response?.data?.message ||
          "Could not load equipment inventory."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEquipment();
  }, []);

  const handleCreate = async (form) => {
    await createEquipment({
      ...form,
      total: Number(form.total),
      condition: CONDITION_MAP[form.condition] || "good",
    });

    await loadEquipment();
  };

  const handleUpdate = async (id, form) => {
    await updateEquipment(id, {
      ...form,
      total: Number(form.total),
      condition: CONDITION_MAP[form.condition] || "good",
    });

    await loadEquipment();
  };

  const handleDelete = async (id) => {
    await deleteEquipment(id);
    await loadEquipment();
  };

  return (
    <CrudManager
      title="Equipment Management"
      subtitle="Manage equipment inventory"
      singular="equipment item"
      idPrefix="E"
      initialRows={equipmentRows}
      fields={[
        {
          name: "name",
          label: "Equipment name",
          icon: Package,
          placeholder: "Enter equipment name",
        },
        {
          name: "category",
          label: "Category",
          type: "select",
          options: CATEGORIES,
          icon: Layers,
        },
        {
          name: "total",
          label: "Total quantity",
          type: "number",
          icon: Hash,
          placeholder: "0",
        },
        {
          name: "condition",
          label: "Condition",
          type: "select",
          options: ["Good", "Needs repair", "Out of service"],
          icon: Wrench,
        },
      ]}
      columns={[
        { key: "name", label: "Equipment" },
        { key: "category", label: "Category" },
        { key: "total", label: "Total quantity" },
        { key: "condition", label: "Condition", badge: true },
      ]}
      stats={(rows) => [
        {
          label: "Equipment types",
          value: rows.length,
          icon: Boxes,
          bg: "var(--lavender)",
        },
        {
          label: "Total units",
          value: rows.reduce((s, r) => s + Number(r.total), 0),
          icon: Package,
          bg: "var(--mint)",
        },
        {
          label: "Need attention",
          value: rows.filter((r) => r.condition !== "Good").length,
          icon: Wrench,
          bg: "var(--peach)",
        },
      ]}
      onCreate={handleCreate}
      onUpdate={handleUpdate}
      onDelete={handleDelete}
      onRefresh={loadEquipment}
    />
  );
}
