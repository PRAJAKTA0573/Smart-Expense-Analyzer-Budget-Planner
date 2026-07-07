import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  TrendingUp, 
  AlertOctagon, 
  HelpCircle, 
  Sparkles,
  Info
} from 'lucide-react';
import { analyticsService } from '../services/api';

const Analytics = () => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  
  const [distribution, setDistribution] = useState([]);
  const [trends, setTrends] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [forecast, setForecast] = useState({
    predictedExpense: 0,
    predictedIncome: 0,
    confidence: 'Low',
    historicalMonthsEvaluated: 0
  });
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

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      const [distData, trendData, alertData, forecastData] = await Promise.all([
        analyticsService.getDistribution(selectedMonth, selectedYear),
        analyticsService.getTrends(6),
        analyticsService.getAlerts(),
        analyticsService.getForecast()
      ]);

      setDistribution(distData);
      setTrends(trendData);
      setAlerts(alertData);
      setForecast(forecastData);
    } catch (err) {
      console.error('Failed to fetch analytics data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalyticsData();
  }, [selectedMonth, selectedYear]);

  // Color Palette for Pie Chart Cells
  const COLORS = [
    '#6366f1', // Indigo
    '#10b981', // Emerald
    '#3b82f6', // Blue
    '#f59e0b', // Amber
    '#ec4899', // Pink
    '#8b5cf6', // Violet
    '#f43f5e', // Rose
    '#06b6d4', // Cyan
    '#14b8a6'  // Teal
  ];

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
          <h1 className="page-title">Advanced Analytics</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Data insights, projections, and mathematical anomaly checks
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
          Computing analytical charts...
        </div>
      ) : (
        <>
          {/* Smart Predictions Card (Top Banner) */}
          <div className="glass-card" style={{ marginBottom: '2rem', borderLeft: '4px solid var(--color-accent)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Sparkles size={20} style={{ color: 'var(--color-accent)' }} />
              <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Smart Forecast: Next Month</h3>
            </div>
            
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              Using a historical rolling moving average model to forecast your next month's spending patterns.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>PREDICTED OUTFLOW</span>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-danger)', marginTop: '0.25rem' }}>
                  {formatCurrency(forecast.predictedExpense)}
                </div>
              </div>

              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>PREDICTED INFLOW</span>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-success)', marginTop: '0.25rem' }}>
                  {formatCurrency(forecast.predictedIncome)}
                </div>
              </div>

              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>MODEL CONFIDENCE</span>
                <div style={{ 
                  fontSize: '1.1rem', 
                  fontWeight: 700, 
                  color: forecast.confidence === 'High' 
                    ? 'var(--color-success)' 
                    : forecast.confidence === 'Medium' 
                    ? 'var(--color-warning)' 
                    : 'var(--text-muted)',
                  marginTop: '0.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}>
                  <span>{forecast.confidence}</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--text-muted)' }}>
                    ({forecast.historicalMonthsEvaluated}m evaluated)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Visualizations Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            
            {/* Monthly Expenses Bar Chart */}
            <div className="glass-card">
              <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Monthly Expenses</h3>
              <div style={{ width: '100%', height: 300 }}>
                {trends.length === 0 ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-secondary)' }}>
                    Add transactions over multiple months to view the bar chart.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={trends}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                      <YAxis stroke="var(--text-muted)" fontSize={12} />
                      <Tooltip 
                        contentStyle={{ background: 'var(--bg-surface-opaque)', borderColor: 'var(--border-color)', borderRadius: 'var(--border-radius-sm)', color: '#fff' }}
                        formatter={(value) => [formatCurrency(value), 'Expenses']}
                      />
                      <Bar 
                        name="Expenses" 
                        dataKey="expense" 
                        fill="var(--color-danger)" 
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Expense Distribution Pie Chart */}
            <div className="glass-card">
              <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Expense Distribution</h3>
              <div style={{ width: '100%', height: 300, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                {distribution.length === 0 ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-secondary)', width: '100%' }}>
                    No expenses recorded for this month.
                  </div>
                ) : (
                  <>
                    <div style={{ width: '100%', height: '70%' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={distribution}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={3}
                            dataKey="amount"
                            nameKey="category"
                          >
                            {distribution.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ background: 'var(--bg-surface-opaque)', borderColor: 'var(--border-color)', borderRadius: 'var(--border-radius-sm)', color: '#fff' }}
                            formatter={(value) => {
                              const total = distribution.reduce((sum, item) => sum + (item.amount || 0), 0);
                              const pct = total > 0 ? Math.round((value / total) * 100) : 0;
                              return [`${formatCurrency(value)} (${pct}%)`, 'Amount'];
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    {/* Distribution Legend List (Food → 40%) */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center', fontSize: '0.8rem', marginTop: '1rem' }}>
                      {distribution.map((d, index) => {
                        const total = distribution.reduce((sum, item) => sum + (item.amount || 0), 0);
                        const pct = total > 0 ? Math.round((d.amount / total) * 100) : 0;
                        return (
                          <div key={d.category} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: COLORS[index % COLORS.length] }} />
                            <span style={{ fontWeight: 500 }}>{d.category} → {pct}%</span>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>

          </div>

          {/* Anomaly Alerts Log */}
          <div className="glass-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <AlertOctagon size={22} style={{ color: 'var(--color-warning)' }} />
              <h3 style={{ fontSize: '1.2rem' }}>Smart Anomaly Alerts Log</h3>
            </div>

            {alerts.length === 0 ? (
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', padding: '1rem 0' }}>
                No unusual spending patterns detected. The system evaluates categories where you have at least 3 transactions.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {alerts.map((a) => (
                  <div 
                    key={a.id} 
                    style={{ 
                      background: 'rgba(245, 158, 11, 0.06)', 
                      border: '1px solid rgba(245, 158, 11, 0.15)', 
                      borderRadius: 'var(--border-radius-sm)', 
                      padding: '1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, color: 'var(--color-warning)', fontSize: '0.95rem' }}>
                        Anomaly Flagged: {a.category}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Date evaluated: {a.date}
                      </span>
                    </div>
                    <p style={{ color: 'var(--text-primary)', fontSize: '0.9rem', margin: 0 }}>
                      {a.message}
                    </p>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', gap: '1rem', marginTop: '0.25rem' }}>
                      <span>Spent: <strong>{formatCurrency(a.amount)}</strong></span>
                      <span>Category Average: <strong>{formatCurrency(a.average)}</strong></span>
                      <span>Multiplier: <strong style={{ color: 'var(--color-danger)' }}>{a.multiplier}x</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
