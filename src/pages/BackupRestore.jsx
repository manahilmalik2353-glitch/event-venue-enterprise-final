import { useEffect, useState } from "react";
import {
  DatabaseBackup,
  Download,
  RotateCcw,
  Upload,
} from "lucide-react";

import { PageHeader } from "../components/Layout";
import { Badge } from "../components/ui";

import {
  getBackups,
  createBackup as createBackupApi,
  restoreBackup as restoreBackupApi,
  restoreFromFile as restoreFromFileApi,
  downloadBackup,
} from "../services/backupApi";

export default function BackupRestore() {
  const [backups, setBackups] = useState([]);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const loadBackups = async () => {
    try {
      const response = await getBackups();

      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];

      setBackups(data);
    } catch (error) {
      console.error("Backup history loading failed:", error);
      setMessage(
        error.response?.data?.message ||
          "Could not load backup history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBackups();
  }, []);

  const createBackup = async () => {
    if (creating) return;

    try {
      setCreating(true);
      setMessage("");

      const response = await createBackupApi();
  console.log("2. Backup API responded", response.data);
      setMessage(
        response.data?.message || "Backup created successfully."
      );

      await loadBackups();
      console.log("3. Backup history loaded");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Could not create the backup."
      );
    } finally {
      console.log("4. Backup operation finished");
      setCreating(false);
    }
  };

  const restoreBackup = async (name) => {
    const confirmed = window.confirm(
      `Restore the database from ${name}? Current data will be replaced.`
    );

    if (!confirmed || restoring) return;

    try {
      setRestoring(true);
      setMessage("");

      const response = await restoreBackupApi(name);

      setMessage(
        response.data?.message || "Database restored successfully."
      );

      await loadBackups();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Could not restore the backup."
      );
    } finally {
      setRestoring(false);
    }
  };

  const restoreFromFile = async () => {
    if (!file || restoring) return;

    const confirmed = window.confirm(
      `Restore the database from ${file.name}? Current data will be replaced.`
    );

    if (!confirmed) return;

    try {
      setRestoring(true);
      setMessage("");

      const formData = new FormData();
      formData.append("backup", file);

      const response = await restoreFromFileApi(formData);

      setMessage(
        response.data?.message || "Database restored successfully."
      );

      setFile(null);

      const fileInput = document.getElementById("backup-file-input");
      if (fileInput) fileInput.value = "";

      await loadBackups();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Could not restore the uploaded file."
      );
    } finally {
      setRestoring(false);
    }
  };

  const handleDownload = async (name) => {
    try {
      const response = await downloadBackup(name);

      const blob = new Blob([response.data], {
        type: "application/sql",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Could not download the backup."
      );
    }
  };

  return (
    <>
     
<PageHeader
  title="Backup & Restore"
  subtitle="Manage database recovery"
  actions={
    <button
      type="button"
      className="btn btn-primary"
      onClick={createBackup}
      disabled={creating}
    >
      <DatabaseBackup size={16} />
      {creating ? "Creating..." : "Create backup"}
    </button>
  }
/>


      <div className="stack">
        {message && (
          <div className="success-msg" role="status">
            {message}
          </div>
        )}

        <div className="card">
          <h3 className="section-title">Restore from a file</h3>

          <div className="form-actions">
            <input
              id="backup-file-input"
              type="file"
              accept=".sql"
              aria-label="Backup file"
              onChange={(e) =>
                setFile(e.target.files?.[0] || null)
              }
            />

            <button
              type="button"
              className="btn btn-gold btn-sm"
              disabled={!file || restoring}
              onClick={restoreFromFile}
              style={{
                opacity: file && !restoring ? 1 : 0.5,
                cursor:
                  file && !restoring ? "pointer" : "not-allowed",
              }}
            >
              <Upload size={14} />
              {restoring ? "Restoring..." : "Restore from file"}
            </button>
          </div>
        </div>

        <div className="card">
          <h3 className="section-title">Backup history</h3>

          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>File</th>
                  <th>Created</th>
                  <th>Size</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6">Loading backups...</td>
                  </tr>
                ) : backups.length === 0 ? (
                  <tr>
                    <td colSpan="6">No backups found.</td>
                  </tr>
                ) : (
                  backups.map((b) => (
                    <tr key={b.id || b.file}>
                      <td>{b.file}</td>
                      <td>{b.createdAt}</td>
                      <td>{b.size}</td>
                      <td>{b.type}</td>
                      <td>
                        <Badge value={b.status} />
                      </td>

                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn btn-soft btn-sm"
                            onClick={() => handleDownload(b.file)}
                          >
                            <Download size={14} />
                            Download
                          </button>

                          {b.status === "Completed" && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => restoreBackup(b.file)}
                              disabled={restoring}
                            >
                              <RotateCcw size={14} />
                              Restore
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
