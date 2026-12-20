import { useRef, useState } from "react";
import { Pencil, Trash2, Search, Tag } from "lucide-react";
import { PageHeader } from "./Layout";
import { Badge, StatCards } from "./ui";
import { useEffect } from "react";

/*
  Props
  - title, subtitle, singular ("vendor"), idPrefix ("V"), listTitle
  - fields:  [{ name, label, type, options, icon, required, placeholder, full }]
             type: text | email | tel | number | date | select | textarea
             options: ["A", "B"] or [{ value, label }]
  - columns: [{ key, label, badge, render(row) }]
  - initialRows: array of rows (each needs an "id")
  - stats: (rows) => [{ label, value, icon, bg }]
  - extraActions: (row) => JSX shown beside Edit and Delete
*/
export default function CrudManager({
  title, subtitle, singular, idPrefix = "ID", listTitle,
  fields, columns, initialRows = [], stats, extraActions,
  onCreate, onUpdate, onDelete, onRefresh,
}) {
  const emptyForm = Object.fromEntries(fields.map((f) => [f.name, ""]));
  const [rows, setRows] = useState(initialRows);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [query, setQuery] = useState("");
  const formRef = useRef(null);
  const isEditing = editId !== null;

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const resetForm = () => {
    setEditId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

console.log("ADD BUTTON CLICKED");
console.log("Form data:", form);
console.log("onCreate function:", onCreate);

  try {
    if (isEditing) {
      if (onUpdate) {
        await onUpdate(editId, form);
      } else {
        setRows((prev) =>
          prev.map((r) =>
            r.id === editId ? { ...form, id: editId } : r
          )
        );
      }
    } else {
      if (onCreate) {
        await onCreate(form);
      } else {
        setRows((prev) => [
          ...prev,
          { ...form, id: `${idPrefix}-${Date.now()}` },
        ]);
      }
    }

    if (onRefresh) {
      await onRefresh();
    }

    resetForm();
  } catch (err) {
    console.error("Save failed:", err);
    alert(err.response?.data?.message || "Could not save the record.");
  }
};

  const handleEdit = (row) => {
    const { id, ...rest } = row;
    setForm({ ...emptyForm, ...rest });
    setEditId(id);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

 const handleDelete = async (id) => {
  if (!window.confirm(`Are you sure you want to delete this ${singular}?`)) {
    return;
  }

  try {
    if (onDelete) {
      await onDelete(id);
    } else {
      setRows((prev) => prev.filter((r) => r.id !== id));
    }

    if (onRefresh) {
      await onRefresh();
    }

    if (editId === id) resetForm();
  } catch (err) {
    console.error("Delete failed:", err);
    alert(err.response?.data?.message || "Could not delete the record.");
  }
};

  const visible = rows.filter((r) =>
    JSON.stringify(Object.values(r)).toLowerCase().includes(query.toLowerCase())
  );

  const renderField = (f) => {
    const Icon = f.icon || Tag;
    const common = {
      id: f.name, name: f.name, value: form[f.name], onChange: handleChange,
      required: f.required !== false, placeholder: f.placeholder,
    };
    const options = (f.options || []).map((o) => (typeof o === "string" ? { value: o, label: o } : o));

    return (
      <div className="input-group" key={f.name} style={f.full ? { gridColumn: "1 / -1" } : undefined}>
        <label htmlFor={f.name}>{f.label}</label>
        <div className="input-wrap">
          {f.type !== "textarea" && <Icon className="icon" size={18} />}
          {f.type === "select" ? (
            <select {...common}>
              <option value="">Select {f.label.toLowerCase()}</option>
              {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          ) : f.type === "textarea" ? (
            <textarea {...common} rows={3} />
          ) : (
            <input {...common} type={f.type || "text"} min={f.type === "number" ? 0 : undefined} />
          )}
        </div>
      </div>
    );
  };

  const renderCell = (col, row) => {
    if (col.render) return col.render(row);
    if (col.badge) return <Badge value={row[col.key]} />;
    return row[col.key];
  };
  useEffect(() => {
  setRows(initialRows);
}, [initialRows]);

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />

      <div className="stack">
        <StatCards items={stats?.(rows)} />

        <div className="card" ref={formRef}>
          <h3 className="section-title">{isEditing ? `Edit ${singular}` : `Add ${singular}`}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">{fields.map(renderField)}</div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {isEditing ? `Update ${singular}` : `Save ${singular}`}
              </button>
              {isEditing && (
                <button type="button" className="btn btn-soft" onClick={resetForm}>Cancel</button>
              )}
            </div>
          </form>
        </div>

        <div className="card">
          <div className="toolbar">
            <h3 className="section-title" style={{ margin: 0 }}>{listTitle || `All ${singular} records`}</h3>
            <div className="input-group">
              <div className="input-wrap">
                <Search className="icon" size={18} />
                <input type="search" placeholder="Search" aria-label="Search records"
                  value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
            </div>
          </div>

          {visible.length === 0 ? (
            <p className="empty-state">No records found.</p>
          ) : (
            <div className="table-scroll">
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    {columns.map((c) => <th key={c.key}>{c.label}</th>)}
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((row, i) => (
                    <tr key={row.id}>
                      <td>{i + 1}</td>
                      {columns.map((c) => <td key={c.key}>{renderCell(c, row)}</td>)}
                      <td>
                        <div className="table-actions">
                          {extraActions?.(row)}
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => handleEdit(row)}>
                            <Pencil size={14} /> Edit
                          </button>
                          <button type="button" className="btn btn-soft btn-sm" onClick={() => handleDelete(row.id)}>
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