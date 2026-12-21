import { useMemo } from "react";

function MonthlyChart({ transactions }) {
  const chartData = useMemo(() => {
    const monthlyData = {};
    const today = new Date();

    // Last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        today.getFullYear(),
        today.getMonth() - i,
        1
      );

      const key = `${date.getFullYear()}-${date.getMonth()}`;

      monthlyData[key] = {
        month: date.toLocaleString("en-IN", { month: "short" }),
        income: 0,
        expenses: 0,
      };
    }

    transactions.forEach((transaction) => {
      if (!transaction.date) return;

      const date = new Date(transaction.date);
      const key = `${date.getFullYear()}-${date.getMonth()}`;

      if (!monthlyData[key]) return;

      const amount = Number(transaction.amount) || 0;

      if (transaction.type === "income") {
        monthlyData[key].income += amount;
      } else {
        monthlyData[key].expenses += amount;
      }
    });

    return Object.values(monthlyData);
  }, [transactions]);

  const maxValue = Math.max(
    ...chartData.flatMap((item) => [
      item.income,
      item.expenses,
    ]),
    1
  );

  const formatCurrency = (value) =>
    `₹${Number(value).toLocaleString("en-IN")}`;

  return (
    <div className="monthly-chart-wrapper">
      <div className="monthly-chart-bars">
        {chartData.map((item, index) => (
          <div className="monthly-chart-group" key={index}>
            <div className="monthly-bars">
              <div
                className="monthly-bar income-bar"
                style={{
                  height: `${(item.income / maxValue) * 100}%`,
                }}
                title={`Income: ${formatCurrency(item.income)}`}
              />

              <div
                className="monthly-bar expense-bar"
                style={{
                  height: `${(item.expenses / maxValue) * 100}%`,
                }}
                title={`Expenses: ${formatCurrency(item.expenses)}`}
              />
            </div>

            <span className="monthly-label">
              {item.month}
            </span>
          </div>
        ))}
      </div>

      <div className="monthly-legend">
        <span>
          <i className="legend-dot income-dot"></i>
          Income
        </span>

        <span>
          <i className="legend-dot expense-dot"></i>
          Expenses
        </span>
      </div>
    </div>
  );
}

export default MonthlyChart;