import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import { PageHeader } from "../components/Layout";
import { Badge } from "../components/ui";
import { getEquipmentAvailability } from "../services/equipmentAvailabilityApi";

export default function EquipmentAvailability() {
  const [date, setDate] = useState("2026-12-12");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAvailability = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getEquipmentAvailability(date);

        const data = Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];

        setRows(data);
      } catch (err) {
        console.error("Equipment availability loading failed:", err);
        setError(
          err.response?.data?.message ||
            "Could not load equipment availability."
        );
        setRows([]);
      } finally {
        setLoading(false);
      }
    };

    loadAvailability();
  }, [date]);

  return (
    <>
      <PageHeader
        title="Equipment Availability"
        subtitle="Check what is free on a given date"
      />

      <div className="card">
        <div className="toolbar">
          <h3 className="section-title" style={{ margin: 0 }}>
            Availability on this date
          </h3>

          <div className="input-group">
            <div className="input-wrap">
              <CalendarDays className="icon" size={18} />
              <input
                type="date"
                aria-label="Check date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="error-msg" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="empty-state">Loading availability...</div>
        ) : !error ? (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Equipment</th>
                  <th>Category</th>
                  <th>Total</th>
                  <th>In use</th>
                  <th>Available</th>
                  <th>Usage</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {rows.length > 0 ? (
                  rows.map((r) => {
                    const usage = r.total
                      ? Math.min((r.inUse / r.total) * 100, 100)
                      : 0;

                    return (
                      <tr key={r.id}>
                        <td>{r.name}</td>
                        <td>{r.category}</td>
                        <td>{r.total}</td>
                        <td>{r.inUse}</td>
                        <td>
                          <b>{r.available}</b>
                        </td>
                        <td style={{ minWidth: 120 }}>
                          <div className="bar-track">
                            <div
                              className="bar-fill"
                              style={{ width: `${usage}%` }}
                            />
                          </div>
                        </td>
                        <td>
                          <Badge value={r.status} />
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7">
                      <div className="empty-state">
                        No equipment records found.
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </>
  );
}
