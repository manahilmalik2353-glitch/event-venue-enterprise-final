import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { PageHeader } from "../components/Layout";
import { Badge, money } from "../components/ui";
import { getVendorById } from "../services/vendorApi";

export default function VendorDetails() {
  const { id } = useParams();

  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchVendor = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getVendorById(id);
        setVendor(response.data);
      } catch (err) {
        console.error("Failed to load vendor details:", err);
        setError(
          err.response?.data?.message || "Could not load vendor details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchVendor();
  }, [id]);

  const back = (
    <Link to="/vendors" className="btn btn-soft btn-sm">
      <ArrowLeft size={14} /> Back to vendors
    </Link>
  );

  if (loading) {
    return (
      <>
        <PageHeader title="Vendor Details" subtitle="Loading vendor information">
          {back}
        </PageHeader>
        <div className="card empty-state">Loading vendor details...</div>
      </>
    );
  }

  if (error || !vendor) {
    return (
      <>
        <PageHeader title="Vendor Details" subtitle="Vendor not found">
          {back}
        </PageHeader>
        <div className="card empty-state">
          {error || `No vendor exists with the ID ${id}.`}
        </div>
      </>
    );
  }

  const jobs = vendor.assignments || [];

  const info = [
    ["Category", vendor.category],
    ["Contact person", vendor.contact],
    ["Phone", vendor.phone],
    ["Email", vendor.email || "Not provided"],
    ["Address", vendor.address || "Not provided"],
  ];

  return (
    <>
      <PageHeader
        title={vendor.name}
        subtitle={`Vendor ID: ${vendor.id}`}
      >
        {back}
      </PageHeader>

      <div className="stack">
        <div className="card">
          <div className="card-head">
            <h3 className="section-title">Vendor information</h3>
            <Badge value={vendor.status} />
          </div>

          <div className="info-grid">
            {info.map(([label, value]) => (
              <div key={label}>
                <small>{label}</small>
                {value || "Not provided"}
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="section-title">Payment information</h3>

          <div className="info-grid">
            <div>
              <small>Total paid</small>
              {money(vendor.totalPaid || 0)}
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="section-title">Assigned events</h3>

          {jobs.length === 0 ? (
            <p className="empty-state">
              This vendor has no event assignments yet.
            </p>
          ) : (
            <div className="table-scroll">
              <table className="table">
                <thead>
                  <tr>
                    <th>Event date</th>
                    <th>Event type</th>
                    <th>Customer</th>
                    <th>Service</th>
                    <th>Agreed amount</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {jobs.map((job) => (
                    <tr key={job.id}>
                      <td>
                        {job.eventDate
                          ? new Date(job.eventDate).toLocaleDateString()
                          : "-"}
                      </td>
                      <td>{job.eventType || "-"}</td>
                      <td>{job.customer || "-"}</td>
                      <td>{job.service}</td>
                      <td>{money(job.amount || 0)}</td>
                      <td>
                        <Badge value={job.status} />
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
