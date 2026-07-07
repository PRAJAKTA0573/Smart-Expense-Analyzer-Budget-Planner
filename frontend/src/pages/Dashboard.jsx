import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Percent, 
  AlertTriangle,
  ArrowRight,
  Plus
} from 'lucide-react';
import { analyticsService, budgetService, transactionService, goalService } from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    netSavings: 0,
    savingsRate: 0
  });
  
  const [budgetReport, setBudgetReport] = useState([]);
  const [totalBudgetRemaining, setTotalBudgetRemaining] = useState(0);
  const [hasBudgets, setHasBudgets] = useState(false);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [budgetAlerts, setBudgetAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const monthsList = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ];

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [sumData, budgetData, txnData, goalData, alertData] = await Promise.all([
        analyticsService.getSummary(selectedMonth, selectedYear),
        budgetService.getReport(selectedMonth, selectedYear),
        transactionService.getAll(),
        goalService.getAll(),
        analyticsService.getAlerts()
      ]);
      
      setSummary(sumData);
      setBudgetReport(budgetData.slice(0, 3)); // Display top 3 category budgets
      
      // Calculate total remaining budget across all configured budgets
      const remainingVal = budgetData.reduce((sum, item) => sum + (item.remaining || 0), 0);
      setTotalBudgetRemaining(remainingVal);
      setHasBudgets(budgetData.length > 0);

      // Generate budget alerts
      const generatedBudgetAlerts = budgetData
        .map(b => {
          const limit = b.limitAmount || 1;
          const spent = b.actualSpent || 0;
          const pct = (spent / limit) * 100;
          if (pct >= 100) {
            return {
              type: 'danger',
              message: `You have exceeded your ${b.category} Budget!`
            };
          } else if (pct >= 90) {
            return {
              type: 'warning',
              message: `You have used ${Math.round(pct)}% of your ${b.category} Budget.`
            };
          }
          return null;
        })
        .filter(Boolean);
      setBudgetAlerts(generatedBudgetAlerts);

      setRecentTransactions(txnData.slice(0, 5)); // Recent 5 transactions
      setGoals(goalData.slice(0, 3)); // Top 3 goals
      setAlerts(alertData.slice(0, 3)); // Top 3 alerts
    } catch (err) {
      console.error('Failed to fetch dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [selectedMonth, selectedYear]);

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  return (
    <div className="main-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Real-time financial overview and health check
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <select
            className="glass-input glass-select"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            style={{ width: '130px', padding: '0.5rem 2rem 0.5rem 1rem' }}
          >
            {monthsList.map((m) => (
              <option key={m.value} value={m.value} style={{ background: 'var(--bg-surface-opaque)' }}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            className="glass-input glass-select"
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            style={{ width: '100px', padding: '0.5rem 2rem 0.5rem 1rem' }}
          >
            {[2024, 2025, 2026, 2027].map((y) => (
              <option key={y} value={y} style={{ background: 'var(--bg-surface-opaque)' }}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          Loading dashboard metrics...
        </div>
      ) : (
        <>
          {/* Budget Alerts Notification */}
          {budgetAlerts.length > 0 && (
            <div className="anomaly-alerts-container" style={{ marginBottom: '1.25rem' }}>
              {budgetAlerts.map((ba, idx) => (
                <div key={idx} className={`budget-alert-item ${ba.type}`}>
                  <AlertTriangle 
                    size={20} 
                    style={{ 
                      color: ba.type === 'danger' ? 'var(--color-danger)' : 'var(--color-warning)', 
                      flexShrink: 0, 
                      marginTop: '2px' 
                    }} 
                  />
                  <div>
                    <p style={{ margin: 0 }}>{ba.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Anomaly Alerts Notification */}
          {alerts.length > 0 && (
            <div className="anomaly-alerts-container">
              {alerts.map((a, idx) => (
                <div key={idx} className="anomaly-alert-item">
                  <AlertTriangle size={20} style={{ color: 'var(--color-danger)', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <p style={{ margin: 0, fontWeight: 500 }}>{a.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Current Balance Section */}
          <div className="glass-card" style={{ marginBottom: '1.5rem', padding: '1.75rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '1.25rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Current Balance
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem' }}>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Balance</span>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: summary.netSavings >= 0 ? 'var(--text-primary)' : 'var(--color-danger)', marginTop: '0.25rem' }}>
                  {formatCurrency(summary.netSavings)}
                </h1>
              </div>
              <div style={{ display: 'flex', gap: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ padding: '0.5rem', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', display: 'flex' }}>
                    <TrendingUp size={20} style={{ color: 'var(--color-success)' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-success)' }}>
                      {formatCurrency(summary.totalIncome)}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Income</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ padding: '0.5rem', borderRadius: '50%', background: 'rgba(244, 63, 94, 0.1)', display: 'flex' }}>
                    <TrendingDown size={20} style={{ color: 'var(--color-danger)' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-danger)' }}>
                      {formatCurrency(summary.totalExpense)}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Expense</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Monthly Overview Heading */}
          <div style={{ marginBottom: '1.25rem', marginTop: '1.75rem' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Monthly Overview
            </h3>
          </div>

          {/* Monthly Overview Cards */}
          <div className="summary-grid" style={{ marginBottom: '1.75rem' }}>
            <div className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <span>TOTAL INCOME</span>
                <TrendingUp size={18} style={{ color: 'var(--color-success)' }} />
              </div>
              <div className="stat-value" style={{ color: 'var(--color-success)', fontSize: '1.8rem', marginTop: '0.5rem' }}>
                {formatCurrency(summary.totalIncome)}
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Cash inflows recorded
              </span>
            </div>

            <div className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <span>TOTAL EXPENSE</span>
                <TrendingDown size={18} style={{ color: 'var(--color-danger)' }} />
              </div>
              <div className="stat-value" style={{ color: 'var(--color-danger)', fontSize: '1.8rem', marginTop: '0.5rem' }}>
                {formatCurrency(summary.totalExpense)}
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Cash outflows recorded
              </span>
            </div>

            <div className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <span>SAVINGS</span>
                <Wallet size={18} style={{ color: 'var(--color-accent)' }} />
              </div>
              <div className="stat-value" style={{ color: summary.netSavings >= 0 ? 'var(--text-primary)' : 'var(--color-danger)', fontSize: '1.8rem', marginTop: '0.5rem' }}>
                {formatCurrency(summary.netSavings)}
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Net monthly savings
              </span>
            </div>

            <div className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <span>BUDGET REMAINING</span>
                <Percent size={18} style={{ color: 'var(--color-warning)' }} />
              </div>
              <div className="stat-value" style={{ 
                color: !hasBudgets ? 'var(--text-muted)' : totalBudgetRemaining >= 0 ? 'var(--color-accent)' : 'var(--color-danger)', 
                fontSize: hasBudgets ? '1.8rem' : '1.15rem', 
                marginTop: '0.5rem',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
                {hasBudgets ? formatCurrency(totalBudgetRemaining) : 'No Budgets Configured'}
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {hasBudgets ? 'Remaining limit across categories' : 'Establish limits in Budgets tab'}
              </span>
            </div>
          </div>

          {/* Lower Grid split */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
            
            {/* Left: Recent Transactions */}
            <div className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.1rem' }}>Recent Transactions</h3>
                <button 
                  onClick={() => navigate('/transactions')} 
                  className="btn btn-secondary btn-sm"
                  style={{ padding: '0.25rem 0.5rem', gap: '0.25rem' }}
                >
                  <span>View All</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              {recentTransactions.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  No transactions recorded.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {recentTransactions.map((t) => (
                    <div 
                      key={t.id} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        paddingBottom: '0.85rem', 
                        borderBottom: '1px solid var(--border-color)' 
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.category}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                          {t.transactionDate} {t.description && `• ${t.description}`}
                        </div>
                      </div>
                      <div 
                        style={{ 
                          fontSize: '0.95rem', 
                          fontWeight: 700, 
                          color: t.type === 'INCOME' ? 'var(--color-success)' : 'var(--color-danger)' 
                        }}
                      >
                        {t.type === 'INCOME' ? '+' : '-'}{formatCurrency(t.amount)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Budgets and Savings Goals */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Budgets Progress */}
              <div className="glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.1rem' }}>Active Budgets (Top 3)</h3>
                  <button 
                    onClick={() => navigate('/budgets')} 
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '0.25rem 0.5rem', gap: '0.25rem' }}
                  >
                    <span>Manage</span>
                    <ArrowRight size={14} />
                  </button>
                </div>

                {budgetReport.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    No budgets set for this month.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {budgetReport.map((b) => {
                      const limit = b.limitAmount || 1;
                      const spent = b.actualSpent || 0;
                      let pct = (spent / limit) * 100;
                      if (pct > 100) pct = 100;
                      
                      const barColor = pct >= 90 
                        ? 'var(--color-danger)' 
                        : pct >= 75 
                        ? 'var(--color-warning)' 
                        : 'var(--color-accent)';

                      return (
                        <div key={b.id}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                            <span style={{ fontWeight: 600 }}>{b.category}</span>
                            <span style={{ color: 'var(--text-secondary)' }}>
                              {formatCurrency(spent)} / {formatCurrency(limit)} ({b.percentageUsed}%)
                            </span>
                          </div>
                          <div className="progress-container">
                            <div 
                              className="progress-bar" 
                              style={{ 
                                width: `${pct}%`, 
                                backgroundColor: barColor 
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Savings Goals */}
              <div className="glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.1rem' }}>Savings Goals</h3>
                  <button 
                    onClick={() => navigate('/goals')} 
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '0.25rem 0.5rem', gap: '0.25rem' }}
                  >
                    <span>Track Goals</span>
                    <ArrowRight size={14} />
                  </button>
                </div>

                {goals.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    No savings goals set.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {goals.map((g) => {
                      const target = g.targetAmount || 1;
                      const current = g.currentAmount || 0;
                      let pct = (current / target) * 100;
                      if (pct > 100) pct = 100;

                      return (
                        <div key={g.id}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                            <span style={{ fontWeight: 600 }}>{g.name}</span>
                            <span style={{ color: 'var(--text-secondary)' }}>
                              {formatCurrency(current)} / {formatCurrency(target)} ({Math.round(pct)}%)
                            </span>
                          </div>
                          <div className="progress-container">
                            <div 
                              className="progress-bar" 
                              style={{ 
                                width: `${pct}%`, 
                                backgroundColor: 'var(--color-success)' 
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>

          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
