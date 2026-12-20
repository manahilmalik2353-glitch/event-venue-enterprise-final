import { useEffect, useState } from "react";
import { PageHeader } from "../components/Layout";
import { getPayments } from "../services/paymentApi";
import { getExpenses } from "../services/expenseApi";

function FinanceReports() {
  const [payments, setPayments] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFinanceData();
  }, []);

  const loadFinanceData = async () => {
    try {
      setLoading(true);

      const [paymentResponse, expenseResponse] = await Promise.all([
        getPayments(),
        getExpenses(),
      ]);

      const paymentData = Array.isArray(paymentResponse.data)
        ? paymentResponse.data
        : paymentResponse.data?.payments || [];

      const expenseData = Array.isArray(expenseResponse.data)
        ? expenseResponse.data
        : expenseResponse.data?.expenses || [];

      setPayments(paymentData);
      setExpenses(expenseData);
    } catch (error) {
      console.error("Finance reports loading error:", error);
      alert(
        error.response?.data?.message ||
          "Could not load finance reports."
      );
    } finally {
      setLoading(false);
    }
  };

  const totalIncome = payments
    .filter((payment) =>
      ["paid", "partial"].includes(
        String(payment.status || "").toLowerCase()
      )
    )
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

  const pendingPayments = payments
    .filter((payment) =>
      ["pending", "overdue"].includes(
        String(payment.status || "").toLowerCase()
      )
    )
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  const netProfit = totalIncome - totalExpenses;

  const categoryTotals = expenses.reduce((result, expense) => {
    const category = expense.category || "Other";

    result[category] =
      (result[category] || 0) + Number(expense.amount || 0);

    return result;
  }, {});

  const formatMoney = (amount) =>
    `Rs. ${Number(amount || 0).toLocaleString()}`;

  return (
    <>
      <PageHeader
        title="Finance Reports"
        subtitle="View income, expenses and financial performance"
      />

      {loading ? (
        <div className="card">
          <p>Loading finance reports...</p>
        </div>
      ) : (
        <>
          <div className="card">
            <h3 className="section-title">Financial Summary</h3>

            <div className="stats-grid">
              <div className="card stat-card">
                <div>
                  <p>Total Income</p>
                  <h3>{formatMoney(totalIncome)}</h3>
                </div>
              </div>

              <div className="card stat-card">
                <div>
                  <p>Total Expenses</p>
                  <h3>{formatMoney(totalExpenses)}</h3>
                </div>
              </div>

              <div className="card stat-card">
                <div>
                  <p>Net Profit</p>
                  <h3>{formatMoney(netProfit)}</h3>
                </div>
              </div>

              <div className="card stat-card">
                <div>
                  <p>Pending Payments</p>
                  <h3>{formatMoney(pendingPayments)}</h3>
                </div>
              </div>
            </div>
          </div>

          <br />

          <div className="card">
            <h3 className="section-title">Payment Summary</h3>

            {payments.length === 0 ? (
              <p>No payment records available.</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {payments.map((payment) => (
                      <tr key={payment.id}>
                        <td>
                          <span className="badge badge-confirmed">
                            #{payment.booking_id || payment.bookingId || "-"}
                          </span>
                        </td>

                        <td>{formatMoney(payment.amount)}</td>

                        <td>
                          <span
                            className={
                              ["paid", "partial"].includes(
                                String(payment.status || "").toLowerCase()
                              )
                                ? "badge badge-confirmed"
                                : "badge badge-pending"
                            }
                          >
                            {payment.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <br />

          <div className="card">
            <h3 className="section-title">
              Expense Summary by Category
            </h3>

            {Object.keys(categoryTotals).length === 0 ? (
              <p>No expenses recorded.</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Total Amount</th>
                    </tr>
                  </thead>

                  <tbody>
                    {Object.entries(categoryTotals).map(
                      ([category, amount]) => (
                        <tr key={category}>
                          <td>{category}</td>
                          <td>{formatMoney(amount)}</td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}

export default FinanceReports;
