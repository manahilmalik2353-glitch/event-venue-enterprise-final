import { useEffect, useState } from "react";
import api from "../services/api";

function PaymentHistory() {
  const [payments, setPayments] = useState([]);
  const [searchId, setSearchId] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [loading, setLoading] = useState(true);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await api.get("/payments/history");
      setPayments(response.data);
    } catch (error) {
      console.error("Failed to load payment history:", error);
      alert(
        error.response?.data?.message ||
        "Could not load payment history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const filteredPayments = payments.filter((payment) => {
    const matchesSearch = String(payment.bookingId).includes(searchId);

    const matchesStatus =
      filterStatus === "All" || payment.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const totalReceived = payments
    .filter(
      (payment) =>
        payment.status === "paid" || payment.status === "partial"
    )
    .reduce((total, payment) => total + Number(payment.amount), 0);

  const totalPending = payments
    .filter(
      (payment) =>
        payment.status === "pending" || payment.status === "overdue"
    )
    .reduce((total, payment) => total + Number(payment.amount), 0);

  const formatMethod = (method) => {
    if (method === "bank_transfer") return "Bank Transfer";
    if (method === "card") return "Card";
    return method.charAt(0).toUpperCase() + method.slice(1);
  };

  const formatDate = (date) => {
    if (!date) return "-";
    const [year, month, day] = String(date).slice(0, 10).split("-");
    return `${day}/${month}/${year}`;
  };

  return (
    <div className="main">
      <div className="topbar">
        <div>
          <h2>Payment History</h2>
          <p>View and track all booking payments</p>
        </div>
      </div>

      <div className="card">
        <h3 className="section-title">Payment Summary</h3>

        <div className="stats-grid">
          <div className="card stat-card">
            <div>
              <p>Total Received</p>
              <h3>Rs. {totalReceived.toLocaleString()}</h3>
            </div>
          </div>

          <div className="card stat-card">
            <div>
              <p>Total Pending / Overdue</p>
              <h3>Rs. {totalPending.toLocaleString()}</h3>
            </div>
          </div>

          <div className="card stat-card">
            <div>
              <p>Total Payment Records</p>
              <h3>{payments.length}</h3>
            </div>
          </div>
        </div>
      </div>

      <br />

      <div className="card">
        <h3 className="section-title">All Payments</h3>

        <div className="grid-2">
          <div className="input-group">
            <label>Search by Booking ID</label>
            <div className="input-wrap">
              <input
                type="number"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                placeholder="Enter Booking ID"
              />
            </div>
          </div>

          <div className="input-group">
            <label>Filter by Status</label>
            <div className="input-wrap">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="All">All Payments</option>
                <option value="paid">Paid</option>
                <option value="partial">Partial</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-soft"
          onClick={() => {
            setSearchId("");
            setFilterStatus("All");
          }}
        >
          Clear Filters
        </button>

        <br />
        <br />

        {loading ? (
          <p>Loading payment history...</p>
        ) : filteredPayments.length === 0 ? (
          <p>No matching payment records found.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Booking ID</th>
                  <th>Type</th>
                  <th>Customer / Vendor</th>
                  <th>Amount</th>
                  <th>Payment Method</th>
                  <th>Payment Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredPayments.map((payment) => (
                  <tr key={payment.id}>
                    <td>{payment.id}</td>

                    <td>
                      <span className="badge badge-confirmed">
                        #{payment.bookingId}
                      </span>
                    </td>

                    <td>
                      {payment.type === "vendor" ? "Vendor" : "Customer"}
                    </td>

                    <td>
                      {payment.type === "vendor"
                        ? payment.vendor || "-"
                        : payment.customer || "-"}
                    </td>

                    <td>
                      Rs. {Number(payment.amount).toLocaleString()}
                    </td>

                    <td>{formatMethod(payment.method)}</td>

                    <td>{formatDate(payment.paymentDate)}</td>

                    <td>
                      <span
                        className={
                          payment.status === "paid"
                            ? "badge badge-confirmed"
                            : "badge badge-pending"
                        }
                      >
                        {payment.status.charAt(0).toUpperCase() +
                          payment.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default PaymentHistory;
