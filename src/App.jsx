
import { useState, useEffect } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  LayoutDashboard,
  ArrowLeftRight,
  Plus,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
} from "lucide-react";

import ExpenseChart from "./components/ExpenseChart";
import MonthlyChart from "./components/MonthlyChart";
import "./styles/dashboard.css";

// Today's date in local timezone
const getTodayDate = () => {
  const today = new Date();
  const offset = today.getTimezoneOffset();

  return new Date(today.getTime() - offset * 60000)
    .toISOString()
    .split("T")[0];
};

// Current month in local timezone
const getCurrentMonth = () => getTodayDate().slice(0, 7);

// Categories
const incomeCategories = [
  "Salary",
  "Freelance",
  "Business",
  "Investment",
  "Gift",
  "Other",
];

const expenseCategories = [
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Education",
  "Entertainment",
  "Health",
  "Other",
];

function App() {
  // Load saved data
  const savedData = localStorage.getItem("transactions");
  const savedBalance = localStorage.getItem("balance");
  const savedIncome = localStorage.getItem("income");
  const savedExpenses = localStorage.getItem("expenses");

  const initialData = savedData ? JSON.parse(savedData) : [];

  const initialBalance =
    savedBalance !== null ? Number(savedBalance) : 45000;

  const initialIncome =
    savedIncome !== null ? Number(savedIncome) : 60000;

  const initialExpenses =
    savedExpenses !== null ? Number(savedExpenses) : 15000;

  // States
  const [balance, setBalance] = useState(initialBalance);
  const [income, setIncome] = useState(initialIncome);
  const [expenses, setExpenses] = useState(initialExpenses);

  const [transactions, setTransactions] = useState(initialData);
  const [filterType, setFilterType] = useState("all");

  // Income form states
  const [incomeTitle, setIncomeTitle] = useState("");
  const [incomeCategory, setIncomeCategory] = useState("Salary");
  const [incomeAmount, setIncomeAmount] = useState("");
  const [incomeDate, setIncomeDate] = useState(getTodayDate());
  const [incomeError, setIncomeError] = useState("");

  // Expense form states
  const [expenseTitle, setExpenseTitle] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("Food");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState(getTodayDate());
  const [expenseError, setExpenseError] = useState("");

  // Monthly Budget States
  const currentMonth = getCurrentMonth();

  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    return (
      Number(localStorage.getItem(`budget_${currentMonth}`)) || 0
    );
  });

  const [budgetInput, setBudgetInput] = useState(() => {
    return localStorage.getItem(`budget_${currentMonth}`) || "";
  });

  const [budgetMessage, setBudgetMessage] = useState("");

  // Save data
  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
    localStorage.setItem("balance", balance);
    localStorage.setItem("income", income);
    localStorage.setItem("expenses", expenses);
  }, [transactions, balance, income, expenses]);

  // Add Income
  function handleIncomeSubmit(event) {
    event.preventDefault();

    const amount = Number(incomeAmount);

    if (!incomeTitle.trim()) {
      setIncomeError("Please enter an income title.");
      return;
    }

    if (!incomeAmount || !Number.isFinite(amount) || amount <= 0) {
      setIncomeError("Enter a valid amount.");
      return;
    }

    if (!incomeDate) {
      setIncomeError("Please select a date.");
      return;
    }

    setIncomeError("");

    const newTransaction = {
      id: crypto.randomUUID(),
      title: incomeTitle.trim(),
      category: incomeCategory,
      amount,
      type: "income",
      date: `${incomeDate}T12:00:00`,
    };

    setTransactions((prev) => [...prev, newTransaction]);
    setBalance((prev) => prev + amount);
    setIncome((prev) => prev + amount);

    // Reset form
    setIncomeTitle("");
    setIncomeCategory("Salary");
    setIncomeAmount("");
    setIncomeDate(getTodayDate());
  }

  // Add Expense
  function handleExpenseSubmit(event) {
    event.preventDefault();

    const amount = Number(expenseAmount);

    if (!expenseTitle.trim()) {
      setExpenseError("Please enter an expense title.");
      return;
    }

    if (!expenseAmount || !Number.isFinite(amount) || amount <= 0) {
      setExpenseError("Enter a valid amount.");
      return;
    }

    if (amount > balance) {
      setExpenseError("Insufficient balance.");
      return;
    }

    if (!expenseDate) {
      setExpenseError("Please select a date.");
      return;
    }

    setExpenseError("");

    const newTransaction = {
      id: crypto.randomUUID(),
      title: expenseTitle.trim(),
      category: expenseCategory,
      amount,
      type: "expense",
      date: `${expenseDate}T12:00:00`,
    };

    setTransactions((prev) => [...prev, newTransaction]);
    setBalance((prev) => prev - amount);
    setExpenses((prev) => prev + amount);

    // Reset form
    setExpenseTitle("");
    setExpenseCategory("Food");
    setExpenseAmount("");
    setExpenseDate(getTodayDate());
  }

  // Delete Transaction
  function handleDeleteTransaction(id) {
    const transaction = transactions.find(
      (item) => item.id === id
    );

    if (!transaction) return;

    if (transaction.type === "income") {
      setBalance((prev) => prev - transaction.amount);
      setIncome((prev) => prev - transaction.amount);
    } else {
      setBalance((prev) => prev + transaction.amount);
      setExpenses((prev) => prev - transaction.amount);
    }

    setTransactions((prev) =>
      prev.filter((item) => item.id !== id)
    );
  }

  // Monthly Expense Calculation
  const monthlyExpenses = transactions
    .filter((transaction) => {
      if (
        transaction.type !== "expense" ||
        !transaction.date
      ) {
        return false;
      }

      return transaction.date.slice(0, 7) === currentMonth;
    })
    .reduce(
      (total, transaction) =>
        total + Number(transaction.amount || 0),
      0
    );

  // Budget Calculations
  const remainingBudget = monthlyBudget - monthlyExpenses;

  const budgetPercentage =
    monthlyBudget > 0
      ? (monthlyExpenses / monthlyBudget) * 100
      : 0;

  const progressPercentage = Math.min(budgetPercentage, 100);

  // Save Monthly Budget
  function handleBudgetSubmit(event) {
    event.preventDefault();

    const amount = Number(budgetInput);

    if (
      !budgetInput ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      setBudgetMessage("Please enter a valid budget amount.");
      return;
    }

    setMonthlyBudget(amount);

    localStorage.setItem(`budget_${currentMonth}`, amount);

    setBudgetMessage("Monthly budget updated successfully.");
  }

  // Filter Transactions
  const filteredTransactions = transactions
    .filter((transaction) => {
      if (filterType === "all") return true;
      return transaction.type === filterType;
    })
    .slice()
    .reverse();

  // Currency formatter
  const formatCurrency = (amount) =>
    `₹${Number(amount).toLocaleString("en-IN")}`;

  // Date formatter
  const formatDate = (date) => {
    if (!date) return "Older transaction";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <Wallet size={22} />
          </div>

          <span>
            Fin<span className="brand-highlight">Track</span>
          </span>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>

          <a href="#overview" className="nav-link active">
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </a>

          <a href="#transactions" className="nav-link">
            <ArrowLeftRight size={19} />
            <span>Transactions</span>
          </a>

          <a href="#analytics" className="nav-link">
            <TrendingUp size={19} />
            <span>Analytics</span>
          </a>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="profile-avatar">S</div>

            <div>
              <h4>My Account</h4>
              <p>Personal Finance</p>
            </div>
          </div>
        </div>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Header */}
        <header className="top-header" id="overview">

          <div className="header-title">
            <p className="breadcrumb">
              Workspace / Dashboard
            </p>

            <h1>Financial Overview</h1>

            <p className="header-subtitle">
              Track your money. Manage your future.
            </p>
          </div>

          <div className="header-date">
            <div className="date-icon">
              <CreditCard size={19} />
            </div>

            <div>
              <span>Today's Date</span>

              <strong>
                {new Date().toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </strong>
            </div>
          </div>

        </header>

        {/* Summary Cards */}
        <section className="summary-grid">

          <div className="summary-card balance-card">

            <div className="summary-top">
              <div className="summary-icon balance-icon">
                <Wallet size={21} />
              </div>

              <span className="card-tag">OVERVIEW</span>
            </div>

            <p>Total Balance</p>
            <h2>{formatCurrency(balance)}</h2>

            <div className="summary-footer">
              <span>Available balance</span>
              <Wallet size={17} />
            </div>

          </div>

          <div className="summary-card">

            <div className="summary-top">
              <div className="summary-icon income-icon">
                <TrendingUp size={21} />
              </div>

              <span className="trend-badge positive">
                <ArrowUpRight size={14} />
                Income
              </span>
            </div>

            <p>Total Income</p>
            <h2>{formatCurrency(income)}</h2>

            <div className="summary-footer">
              <span>Money received</span>
              <TrendingUp size={17} />
            </div>

          </div>

          <div className="summary-card">

            <div className="summary-top">
              <div className="summary-icon expense-icon">
                <TrendingDown size={21} />
              </div>

              <span className="trend-badge negative">
                <ArrowDownRight size={14} />
                Expense
              </span>
            </div>

            <p>Total Expenses</p>
            <h2>{formatCurrency(expenses)}</h2>

            <div className="summary-footer">
              <span>Money spent</span>
              <TrendingDown size={17} />
            </div>

          </div>

        </section>

        {/* Monthly Budget */}
        <section className="budget-section">

          <div className="section-heading">
            <div>
              <h2>Monthly Budget</h2>
              <p>Set your spending limit and stay in control.</p>
            </div>
          </div>

          <div className="panel budget-panel">

            <div className="budget-top">

              <div>
                <span className="budget-label">
                  {new Date().toLocaleDateString("en-IN", {
                    month: "long",
                    year: "numeric",
                  })} Budget
                </span>

                <h2>{formatCurrency(monthlyBudget)}</h2>
              </div>

              <div className="budget-icon">
                <Wallet size={24} />
              </div>

            </div>

            <form
              className="budget-form"
              onSubmit={handleBudgetSubmit}
            >

              <input
                type="number"
                min="1"
                placeholder="Enter monthly budget"
                value={budgetInput}
                onChange={(e) => {
                  setBudgetInput(e.target.value);
                  setBudgetMessage("");
                }}
              />

              <button
                type="submit"
                className="budget-save-btn"
              >
                Save Budget
              </button>

            </form>

            {budgetMessage && (
              <p className="budget-message">
                {budgetMessage}
              </p>
            )}

            {monthlyBudget > 0 ? (

              <>

                <div className="budget-progress-info">

                  <span>Budget Usage</span>

                  <strong>
                    {budgetPercentage.toFixed(1)}%
                  </strong>

                </div>

                <div className="budget-progress-track">

                  <div
                    className={`budget-progress-fill ${
                      budgetPercentage >= 100
                        ? "over-budget"
                        : budgetPercentage >= 80
                        ? "near-budget"
                        : ""
                    }`}
                    style={{
                      width: `${progressPercentage}%`,
                    }}
                  />

                </div>

                <div className="budget-stats">

                  <div>
                    <span>Spent This Month</span>

                    <strong>
                      {formatCurrency(monthlyExpenses)}
                    </strong>
                  </div>

                  <div>
                    <span>
                      {remainingBudget >= 0
                        ? "Remaining Budget"
                        : "Exceeded Amount"}
                    </span>

                    <strong
                      className={
                        remainingBudget < 0
                          ? "budget-danger"
                          : ""
                      }
                    >
                      {formatCurrency(
                        Math.abs(remainingBudget)
                      )}
                    </strong>
                  </div>

                </div>

                {budgetPercentage >= 100 ? (

                  <div className="budget-alert danger-alert">
                    ⚠️ You have exceeded your monthly budget!
                  </div>

                ) : budgetPercentage >= 80 ? (

                  <div className="budget-alert warning-alert">
                    ⚠️ You have used more than 80% of your budget.
                  </div>

                ) : (

                  <div className="budget-alert success-alert">
                    ✓ You are within your monthly budget. Keep it up!
                  </div>

                )}

              </>

            ) : (

              <div className="budget-empty">
                Set your monthly budget to start tracking your spending.
              </div>

            )}

          </div>

        </section>

        {/* Forms */}
        <section className="forms-section">

          <div className="section-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Manage your income and expenses.</p>
            </div>
          </div>

          <div className="forms-grid">

            {/* Income Form */}
            <div className="panel action-card">

              <div className="action-heading">

                <div className="action-icon income-icon">
                  <TrendingUp size={21} />
                </div>

                <div>
                  <h3>Add Income</h3>
                  <p>Record money received</p>
                </div>

              </div>

              <form onSubmit={handleIncomeSubmit}>

                <label>Income Title</label>

                <div className="input-wrapper">
                  <input
                    type="text"
                    placeholder="e.g. Monthly Salary"
                    value={incomeTitle}
                    onChange={(e) => setIncomeTitle(e.target.value)}
                    maxLength={50}
                  />
                </div>

                <label>Category</label>

                <div className="input-wrapper">
                  <select
                    value={incomeCategory}
                    onChange={(e) =>
                      setIncomeCategory(e.target.value)
                    }
                    className="form-control"
                  >
                    {incomeCategories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <label>Income Amount</label>

                <div className="input-wrapper">
                  <span>₹</span>

                  <input
                    type="number"
                    min="0"
                    placeholder="Enter amount"
                    value={incomeAmount}
                    onChange={(e) =>
                      setIncomeAmount(e.target.value)
                    }
                  />
                </div>

                <label>Income Date</label>

                <div className="input-wrapper">
                  <input
                    type="date"
                    value={incomeDate}
                    max={getTodayDate()}
                    onChange={(e) =>
                      setIncomeDate(e.target.value)
                    }
                  />
                </div>

                <p className="error-message">
                  {incomeError}
                </p>

                <button
                  type="submit"
                  className="action-btn income-btn"
                >
                  <Plus size={18} />
                  Add Income
                </button>

              </form>

            </div>

            {/* Expense Form */}
            <div className="panel action-card">

              <div className="action-heading">

                <div className="action-icon expense-icon">
                  <TrendingDown size={21} />
                </div>

                <div>
                  <h3>Add Expense</h3>
                  <p>Record money spent</p>
                </div>

              </div>

              <form onSubmit={handleExpenseSubmit}>

                <label>Expense Title</label>

                <div className="input-wrapper">
                  <input
                    type="text"
                    placeholder="e.g. Grocery Shopping"
                    value={expenseTitle}
                    onChange={(e) =>
                      setExpenseTitle(e.target.value)
                    }
                    maxLength={50}
                  />
                </div>

                <label>Category</label>

                <div className="input-wrapper">
                  <select
                    value={expenseCategory}
                    onChange={(e) =>
                      setExpenseCategory(e.target.value)
                    }
                    className="form-control"
                  >
                    {expenseCategories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <label>Expense Amount</label>

                <div className="input-wrapper">
                  <span>₹</span>

                  <input
                    type="number"
                    min="0"
                    placeholder="Enter amount"
                    value={expenseAmount}
                    onChange={(e) =>
                      setExpenseAmount(e.target.value)
                    }
                  />
                </div>

                <label>Expense Date</label>

                <div className="input-wrapper">
                  <input
                    type="date"
                    value={expenseDate}
                    max={getTodayDate()}
                    onChange={(e) =>
                      setExpenseDate(e.target.value)
                    }
                  />
                </div>

                <p className="error-message">
                  {expenseError}
                </p>

                <button
                  type="submit"
                  className="action-btn expense-btn"
                >
                  <Plus size={18} />
                  Add Expense
                </button>

              </form>

            </div>

          </div>

        </section>

        {/* Analytics */}
        <section
          className="analytics-section"
          id="analytics"
        >

          <div className="section-heading">
            <div>
              <h2>Financial Analytics</h2>
              <p>Understand where your money goes.</p>
            </div>
          </div>

          <div className="analytics-grid">

            <div className="panel chart-panel">

              <div className="chart-heading">
                <div>
                  <h3>Income vs Expenses</h3>
                  <p>Overall financial comparison</p>
                </div>
              </div>

              <ExpenseChart
                income={income}
                expenses={expenses}
              />

            </div>

            <div className="panel chart-panel">

              <div className="chart-heading">
                <div>
                  <h3>Monthly Activity</h3>
                  <p>Your monthly transaction trends</p>
                </div>
              </div>

              <MonthlyChart transactions={transactions} />

            </div>

          </div>

        </section>

        {/* Transactions */}
        <section
          className="panel transaction-panel"
          id="transactions"
        >

          <div className="transaction-heading">

            <div>
              <h2>Recent Transactions</h2>
              <p>Keep track of your financial activity.</p>
            </div>

            <div className="transaction-count">
              {transactions.length} Records
            </div>

          </div>

          {/* Filters */}
          <div className="filter-buttons">

            {["all", "income", "expense"].map((type) => (

              <button
                key={type}
                className={`filter-btn ${
                  filterType === type ? "active" : ""
                }`}
                onClick={() => setFilterType(type)}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>

            ))}

          </div>

          {/* Transaction List */}
          {filteredTransactions.length === 0 ? (

            <div className="empty-state">

              <div className="empty-icon">
                <ArrowLeftRight size={25} />
              </div>

              <h3>No transactions found</h3>
              <p>Your transactions will appear here.</p>

            </div>

          ) : (

            <div className="transaction-list">

              {filteredTransactions.map((transaction) => (

                <div
                  className="transaction-item"
                  key={transaction.id}
                >

                  <div className="transaction-left">

                    <div
                      className={`transaction-icon ${transaction.type}`}
                    >
                      {transaction.type === "income" ? (
                        <TrendingUp size={19} />
                      ) : (
                        <TrendingDown size={19} />
                      )}
                    </div>

                    <div className="transaction-info">

                      <h3>{transaction.title}</h3>

                      <p>
                        {transaction.category
                          ? `${transaction.category} • `
                          : ""}
                        {formatDate(transaction.date)}
                      </p>

                    </div>

                  </div>

                  <div className="transaction-right">

                    <strong className={transaction.type}>
                      {transaction.type === "income" ? "+" : "-"}
                      {formatCurrency(transaction.amount)}
                    </strong>

                    <button
                      className="delete-btn"
                      title="Delete transaction"
                      onClick={() =>
                        handleDeleteTransaction(transaction.id)
                      }
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>

        {/* Footer */}
        <footer className="dashboard-footer">
          <p>
            © 2026 FinTrack. Built for smarter money management.
          </p>
        </footer>

      </main>

    </div>
  );
}

export default App;
