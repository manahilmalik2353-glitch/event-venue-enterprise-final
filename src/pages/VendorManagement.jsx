import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Store,
  Tag,
  User,
  Phone,
  Mail,
  MapPin,
  Activity,
  Eye,
} from "lucide-react";

import CrudManager from "../components/CrudManager";
import {
  getVendors,
  createVendor,
  updateVendor,
  deleteVendor,
} from "../services/vendorApi";

const CATEGORIES = [
  "Catering",
  "Decoration",
  "Photography",
  "Sound & Lighting",
  "Transport",
  "Other",
];

export default function VendorManagement() {
  const [vendors, setVendors] = useState([]);

  // Load vendors from the database
  const fetchVendors = async () => {
    try {
      const response = await getVendors();
      setVendors(response.data);
    } catch (error) {
      console.error("Failed to load vendors:", error);
      alert(error.response?.data?.message || "Could not load vendors.");
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  // Add vendor
  const handleCreate = async (form) => {
    await createVendor(form);
  };

  // Update vendor
  const handleUpdate = async (id, form) => {
    await updateVendor(id, form);
  };

  // Delete vendor
  const handleDelete = async (id) => {
    await deleteVendor(id);
  };

  return (
    <CrudManager
      title="Vendor Management"
      subtitle="Register and manage vendors"
      singular="vendor"
      idPrefix="V"

      initialRows={vendors}

      onCreate={handleCreate}
      onUpdate={handleUpdate}
      onDelete={handleDelete}
      onRefresh={fetchVendors}

      fields={[
        {
          name: "name",
          label: "Vendor name",
          icon: Store,
          placeholder: "Enter vendor name",
        },
        {
          name: "category",
          label: "Category",
          type: "select",
          options: CATEGORIES,
          icon: Tag,
        },
        {
          name: "contact",
          label: "Contact person",
          icon: User,
          placeholder: "Enter contact person",
        },
        {
          name: "phone",
          label: "Phone number",
          type: "tel",
          icon: Phone,
          placeholder: "Enter phone number",
        },
        {
          name: "email",
          label: "Email address",
          type: "email",
          icon: Mail,
          placeholder: "Enter email address",
          required: false,
        },
        {
          name: "status",
          label: "Status",
          type: "select",
          options: [
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" },
          ],
          icon: Activity,
        },
        {
          name: "address",
          label: "Address",
          icon: MapPin,
          placeholder: "Enter address",
          full: true,
          required: false,
        },
      ]}

      columns={[
        { key: "name", label: "Vendor" },
        { key: "category", label: "Category" },
        { key: "contact", label: "Contact" },
        { key: "phone", label: "Phone" },
        {
          key: "status",
          label: "Status",
          render: (row) => (
            <span>
              {row.status === "active" ? "Active" : "Inactive"}
            </span>
          ),
        },
      ]}

      stats={(rows) => [
        {
          label: "Total vendors",
          value: rows.length,
          icon: Store,
          bg: "var(--pink)",
        },
        {
          label: "Active vendors",
          value: rows.filter((r) => r.status === "active").length,
          icon: Activity,
          bg: "var(--mint)",
        },
      ]}

      extraActions={(row) => (
        <Link
          to={`/vendors/${row.id}`}
          className="btn btn-soft btn-sm"
        >
          <Eye size={14} /> Details
        </Link>
      )}
    />
  );
}
