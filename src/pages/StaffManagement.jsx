import { useEffect, useRef, useState } from "react";
import {
  User,
  Mail,
  Phone,
  Briefcase,
  Pencil,
  Trash2,
  UserCog,
} from "lucide-react";
import { PageHeader } from "../components/Layout";

import {
  getStaff,
  createStaff,
  updateStaff,
  deleteStaff,
} from "../services/staffApi";

const POSITIONS = [
  "Manager",
  "Receptionist",
  "Event Coordinator",
  "Technician",
  "Security Staff",
  "Cleaning Staff",
];

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  position: "",
};

export default function StaffManagement() {
  const [staff, setStaff] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const formRef = useRef(null);
  const isEditing = editId !== null;

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const response = await getStaff();
      setStaff(response.data);
    } catch (error) {
      console.error("Failed to load staff:", error);
      alert(error.response?.data?.message || "Could not load staff members.");
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const resetForm = () => {
    setEditId(null);
    setFormData(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (isEditing) {
        await updateStaff(editId, formData);
      } else {
        await createStaff(formData);
      }

      await fetchStaff();
      resetForm();
    } catch (error) {
      console.error("Failed to save staff:", error);
      alert(error.response?.data?.message || "Could not save staff member.");
    }
  };

  const handleEdit = (member) => {
    const { id, name, email, phone, position } = member;

    setFormData({
      name,
      email,
      phone,
      position,
    });

    setEditId(id);

    formRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleDelete = async (id) => {
    if (
      window.confirm(
        "Are you sure you want to delete this staff member?"
      )
    ) {
      try {
        await deleteStaff(id);

        if (editId === id) {
          resetForm();
        }

        await fetchStaff();
      } catch (error) {
        console.error("Failed to delete staff:", error);
        alert(error.response?.data?.message || "Could not delete staff member.");
      }
    }
  };

  return (
    <>
      <PageHeader
        title="Staff Management"
        subtitle="Add and manage branch staff members"
      />

      <div className="stack">
        {/* Summary */}
        <div className="stats-grid" style={{ marginBottom: 0 }}>
          <div className="card stat-card">
            <div
              className="stat-icon"
              style={{ background: "var(--pink)" }}
            >
              <UserCog size={24} />
            </div>
            <div>
              <h3>{staff.length}</h3>
              <p>Total staff members</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="card" ref={formRef}>
          <h3 className="section-title">
            {isEditing ? "Edit staff member" : "Add staff member"}
          </h3>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="input-group">
                <label htmlFor="name">Full name</label>
                <div className="input-wrap">
                  <User className="icon" size={18} />
                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="email">Email address</label>
                <div className="input-wrap">
                  <Mail className="icon" size={18} />
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="phone">Phone number</label>
                <div className="input-wrap">
                  <Phone className="icon" size={18} />
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="position">Position</label>
                <div className="input-wrap">
                  <Briefcase className="icon" size={18} />
                  <select
                    id="position"
                    name="position"
                    value={formData.position}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select position</option>
                    {POSITIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {isEditing ? "Update staff" : "Add staff"}
              </button>

              {isEditing && (
                <button
                  type="button"
                  className="btn btn-soft"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Table */}
        <div className="card">
          <h3 className="section-title">Staff members</h3>

          {staff.length === 0 ? (
            <p className="empty-state">
              No staff members yet. Use the form above to add the first one.
            </p>
          ) : (
            <div className="table-scroll">
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Position</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {staff.map((m, i) => (
                    <tr key={m.id}>
                      <td>{i + 1}</td>
                      <td>{m.name}</td>
                      <td>{m.email}</td>
                      <td>{m.phone}</td>
                      <td>
                        <span className="badge badge-confirmed">
                          {m.position}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handleEdit(m)}
                          >
                            <Pencil size={14} /> Edit
                          </button>

                          <button
                            type="button"
                            className="btn btn-soft btn-sm"
                            onClick={() => handleDelete(m.id)}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
