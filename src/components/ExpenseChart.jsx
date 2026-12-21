function ExpenseChart({ income, expenses }) {
  const totalIncome = Number(income) || 0;
  const totalExpenses = Number(expenses) || 0;
  const total = totalIncome + totalExpenses;

  const incomePercent = total > 0 ? (totalIncome / total) * 100 : 0;

  const formatCurrency = (value) =>
    `₹${Number(value).toLocaleString("en-IN")}`;

  return (
    <div className="expense-chart-wrapper">
      <div
        className="expense-donut"
        style={{
          background:
            total > 0
              ? `conic-gradient(#10b981 0% ${incomePercent}%, #f87171 ${incomePercent}% 100%)`
              : "#253249",
        }}
      >
        <div className="expense-donut-center">
          <span>Total</span>
          <strong>{formatCurrency(total)}</strong>
        </div>
      </div>

      <div className="expense-legend">
        <div>
          <span className="legend-dot income-dot"></span>
          <span>Income</span>
          <strong>{formatCurrency(totalIncome)}</strong>
        </div>

        <div>
          <span className="legend-dot expense-dot"></span>
          <span>Expenses</span>
          <strong>{formatCurrency(totalExpenses)}</strong>
        </div>
      </div>
    </div>
  );
}

export default ExpenseChart;