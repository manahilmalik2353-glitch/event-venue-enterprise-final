import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { PageHeader } from "../components/Layout";
import { getActivityLogs } from "../services/activityLogApi";

const MODULES = [
  "All",
  "Payments",
  "Vendors",
  "Equipment",
  "Backup",
  "Staff",
  "Expenses",
  "Login",
  "Bookings",
  "Customers",
  "Venues",
  "Users",
  "General",
];

function formatAction(action) {
  if (!action) return "-";

  return action
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleString();
}

export default function ActivityLogs() {
  const [module, setModule] = useState("All");
  const [query, setQuery] = useState("");
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchLogs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getActivityLogs({
          module: module === "All" ? "" : module,
          q: query,
        });

        if (!cancelled) {
          setLogs(response.data);
        }
      } catch (err) {
        console.error("ACTIVITY LOGS ERROR:", err);

        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            "Could not load activity logs."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchLogs();

    return () => {
      cancelled = true;
    };
  }, [module, query]);

  return (
    <>
      <PageHeader
        title="Activity Logs"
        subtitle="Review what happened in the system"
      />

      <div className="card">
        <div className="toolbar">
          <div className="filter-tabs">
            {MODULES.map((m) => (
              <button
                key={m}
                type="button"
                className={`chip ${module === m ? "active" : ""}`}
                onClick={() => setModule(m)}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="input-group">
            <div className="input-wrap">
              <Search className="icon" size={18} />

              <input
                type="search"
                placeholder="Search logs"
                aria-label="Search logs"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <p className="empty-state">Loading activity logs...</p>
        ) : error ? (
          <p className="empty-state">{error}</p>
        ) : logs.length === 0 ? (
          <p className="empty-state">
            No activity matches your filters.
          </p>
        ) : (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>User</th>
                  <th>Module</th>
                  <th>Action</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>{formatDate(log.time)}</td>
                    <td>{log.user || "Unknown"}</td>
                    <td>{log.module}</td>
                    <td>{formatAction(log.action)}</td>
                    <td>{log.details || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
