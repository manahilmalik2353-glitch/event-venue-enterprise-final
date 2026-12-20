import { useEffect, useState } from "react";
import {
  CalendarCheck,
  TrendingUp,
  Receipt,
  Landmark,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import { PageHeader } from "../components/Layout";
import { StatCards, money } from "../components/ui";
import {
  getReportBranches,
  getBranchReport,
} from "../services/branchReportApi";

export default function BranchReports() {
  const [branches, setBranches] = useState([]);
  const [branch, setBranch] = useState(null);
  const [data, setData] = useState(null);
  const [loadingBranches, setLoadingBranches] = useState(true);
  const [loadingReport, setLoadingReport] = useState(false);
  const [error, setError] = useState("");

  // Load branches from database.
  useEffect(() => {
    const loadBranches = async () => {
      try {
        const response = await getReportBranches();

        const branchData = Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];

        setBranches(branchData);

        if (branchData.length > 0) {
          setBranch(branchData[0]);
        }
      } catch (err) {
        console.error("Branch loading failed:", err);
        setError("Could not load branches.");
      } finally {
        setLoadingBranches(false);
      }
    };

    loadBranches();
  }, []);

  // Load report whenever selected branch changes.
  useEffect(() => {
    if (!branch?.id) return;

    const loadReport = async () => {
      setLoadingReport(true);
      setError("");

      try {
        const response = await getBranchReport(branch.id);
        setData(response.data);
      } catch (err) {
        console.error("Branch report loading failed:", err);
        setData(null);
        setError(
          err.response?.data?.message || "Could not load branch report."
        );
      } finally {
        setLoadingReport(false);
      }
    };

    loadReport();
  }, [branch]);

  if (loadingBranches) {
    return <div>Loading branches...</div>;
  }

  if (error && branches.length === 0) {
    return <div className="error-msg">{error}</div>;
  }

  if (branches.length === 0) {
    return (
      <>
        <PageHeader
          title="Branch Reports"
          subtitle="View performance for a single branch"
        />
        <div className="card">
          No active branches found.
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Branch Reports"
        subtitle="View performance for a single branch"
      />

      <div className="stack">
        <div className="filter-tabs">
          {branches.map((b) => (
            <button
              key={b.id}
              type="button"
              className={`chip ${
                Number(branch?.id) === Number(b.id) ? "active" : ""
              }`}
              onClick={() => setBranch(b)}
            >
              {b.name}
            </button>
          ))}
        </div>

        {error && (
          <div className="error-msg" role="alert">
            {error}
          </div>
        )}

        {loadingReport ? (
          <div className="card">Loading branch report...</div>
        ) : data ? (
          <>
            <StatCards
              items={[
                {
                  label: "Events held",
                  value: data.events,
                  icon: CalendarCheck,
                  bg: "var(--lavender)",
                },
                {
                  label: "Revenue",
                  value: money(data.revenue),
                  icon: TrendingUp,
                  bg: "var(--mint)",
                },
                {
                  label: "Expenses",
                  value: money(data.expenses),
                  icon: Receipt,
                  bg: "var(--peach)",
                },
                {
                  label: "Profit",
                  value: money(data.profit),
                  icon: Landmark,
                  bg: "var(--pink)",
                },
              ]}
            />

            <div className="card">
              <h3 className="section-title">
                Monthly Revenue: {data.branch.name}
              </h3>

              {data.monthly?.length > 0 ? (
                <div style={{ width: "100%", height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.monthly}
                      margin={{
                        top: 20,
                        right: 20,
                        left: 10,
                        bottom: 10,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="var(--border)"
                      />

                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis
                        tickFormatter={(value) => money(value)}
                        tick={{ fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        width={90}
                      />

                      <Tooltip
                        formatter={(value) => [
                          money(value),
                          "Revenue",
                        ]}
                        labelFormatter={(label) => `Month: ${label}`}
                      />

                      <Bar
                        dataKey="value"
                        name="Revenue"
                        fill="var(--burgundy)"
                        radius={[6, 6, 0, 0]}
                        maxBarSize={55}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="empty-state">
                  No monthly revenue records found.
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </>
  );
}
