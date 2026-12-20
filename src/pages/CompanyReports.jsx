import { useEffect, useState } from "react";
import {
  CalendarDays,
  Wallet,
  Receipt,
  TrendingUp,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import { PageHeader } from "../components/Layout";
import { getCompanyReport } from "../services/companyReportApi";

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatMonth = (month) => {
  if (!month) return "";

  const [year, number] = month.split("-");
  return new Date(Number(year), Number(number) - 1)
    .toLocaleString("en", { month: "short" });
};

function StatCard({ icon: Icon, title, value, description }) {
  return (
    <div className="card">
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "12px",
      }}>
        <div>
          <p style={{ color: "#777", marginBottom: "8px" }}>
            {title}
          </p>

          <h2 style={{
            color: "#4d0011",
            fontSize: "25px",
            margin: 0,
          }}>
            {value}
          </h2>

          <small style={{ color: "#888" }}>
            {description}
          </small>
        </div>

        <Icon size={30} color="#7b1830" />
      </div>
    </div>
  );
}

export default function CompanyReports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReport = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getCompanyReport();
      setReport(response.data);
    } catch (err) {
      console.error("COMPANY REPORT FRONTEND ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Could not load company reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  if (loading) {
    return (
      <>
        <PageHeader
          title="Company Reports"
          subtitle="Overall business performance and financial reports"
        />
        <div className="card">
          <p className="empty-state">Loading company reports...</p>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader
          title="Company Reports"
          subtitle="Overall business performance and financial reports"
        />

        <div className="card">
          <p className="empty-state">{error}</p>

          <button className="btn btn-primary" onClick={fetchReport}>
            <RefreshCw size={16} /> Try Again
          </button>
        </div>
      </>
    );
  }

  const summary = report?.summary || {};
  const monthlyReport = report?.monthlyReport || [];

  return (
    <>
      <PageHeader
        title="Company Reports"
        subtitle="Overall business performance and financial reports"
      />

      <div style={{
        display: "flex",
        justifyContent: "flex-end",
        marginBottom: "18px",
      }}>
        <button
          className="btn btn-secondary"
          onClick={fetchReport}
        >
          <RefreshCw size={16} />
          Refresh Reports
        </button>
      </div>

      {/* Financial summary */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "16px",
        marginBottom: "22px",
      }}>
        <StatCard
          icon={CalendarDays}
          title="Total Bookings"
          value={summary.totalBookings || 0}
          description="All recorded bookings"
        />

        <StatCard
          icon={Wallet}
          title="Revenue Collected"
          value={formatMoney(summary.totalRevenue)}
          description="Customer payments received"
        />

        <StatCard
          icon={Receipt}
          title="Total Expenses"
          value={formatMoney(summary.totalExpenses)}
          description="Recorded business expenses"
        />

        <StatCard
          icon={TrendingUp}
          title="Net Profit"
          value={formatMoney(summary.netProfit)}
          description="Revenue collected minus expenses"
        />
      </div>

      {/* Booking status */}
      <div className="card" style={{ marginBottom: "22px" }}>
        <h3 style={{ color: "#4d0011", marginTop: 0 }}>
          Booking Overview
        </h3>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "16px",
        }}>
          <div>
            <CheckCircle color="#7b1830" size={22} />
            <h2>{summary.confirmedBookings || 0}</h2>
            <p>Confirmed Bookings</p>
          </div>

          <div>
            <Clock color="#c9a24b" size={22} />
            <h2>{summary.pendingBookings || 0}</h2>
            <p>Pending Bookings</p>
          </div>

          <div>
            <XCircle color="#9b4444" size={22} />
            <h2>{summary.cancelledBookings || 0}</h2>
            <p>Cancelled Bookings</p>
          </div>
        </div>
      </div>

      {/* Monthly financial chart */}
      <div className="card">
        <h3 style={{ color: "#4d0011", marginTop: 0 }}>
          Monthly Revenue & Expenses
        </h3>

        <p style={{ color: "#888", marginBottom: "20px" }}>
          Financial comparison for the last six months
        </p>

        {monthlyReport.length === 0 ? (
          <p className="empty-state">
            No monthly financial data available.
          </p>
        ) : (
          <div style={{ width: "100%", height: 350 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyReport}
                margin={{ top: 10, right: 20, left: 15, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis
                  dataKey="month"
                  tickFormatter={formatMonth}
                />

                <YAxis
                  tickFormatter={(value) =>
                    value >= 1000
                      ? `${(value / 1000).toFixed(0)}k`
                      : value
                  }
                />

                <Tooltip
                  formatter={(value) => formatMoney(value)}
                  labelFormatter={formatMonth}
                />

                <Legend />

                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  fill="#7b1830"
                  radius={[5, 5, 0, 0]}
                />

                <Bar
                  dataKey="expenses"
                  name="Expenses"
                  fill="#c9a24b"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </>
  );
}
