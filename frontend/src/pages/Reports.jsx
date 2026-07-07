import React, { useState, useEffect } from 'react';
import { FileText, Printer, ArrowUpRight, ArrowDownRight, Wallet, Award } from 'lucide-react';
import { analyticsService } from '../services/api';

const Reports = () => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    netSavings: 0,
    savingsRate: 0
  });
  const [topCategory, setTopCategory] = useState('N/A');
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

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const [sumData, distData] = await Promise.all([
        analyticsService.getSummary(selectedMonth, selectedYear),
        analyticsService.getDistribution(selectedMonth, selectedYear)
      ]);

      setSummary(sumData);

      // Determine Top Category (highest expense category)
      if (distData && distData.length > 0) {
        // Sort descending by amount
        const sorted = [...distData].sort((a, b) => b.amount - a.amount);
        setTopCategory(sorted[0].category);
      } else {
        setTopCategory('None');
      }
    } catch (err) {
      console.error('Failed to generate report data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [selectedMonth, selectedYear]);

  const formatCurrency = (amt) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amt);
  };

  const handlePrint = () => {
    window.print();
  };

  const currentMonthLabel = monthsList.find(m => m.value === selectedMonth)?.label || '';

  return (
    <div className="main-content printable-area">
      {/* Header */}
      <div className="page-header no-print">
        <div>
          <h1 className="page-title">Monthly Reports</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Generate, review, and print detailed monthly financial sheets
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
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

          <button onClick={handlePrint} className="btn btn-secondary" style={{ padding: '0.5rem 0.75rem' }}>
            <Printer size={18} />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem', color: 'var(--text-secondary)' }} className="no-print">
          Compiling monthly sheets...
        </div>
      ) : (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
          {/* Statement Report Card */}
          <div className="glass-card print-report-container" style={{ width: '100%', maxWidth: '640px', padding: '2.5rem', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
            
            {/* Document Title Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px dashed rgba(255, 255, 255, 0.12)', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-accent)' }}>
                  <FileText size={20} />
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Financial Statement</span>
                </div>
                <h2 style={{ fontSize: '1.8rem', marginTop: '0.5rem' }}>
                  {currentMonthLabel} {selectedYear}
                </h2>
              </div>
              <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <span>Smart Spend API</span>
                <br />
                <span>Generated: {new Date().toLocaleDateString()}</span>
              </div>
            </div>

            {/* Income and Expenses Section */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ padding: '0.4rem', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)', display: 'flex' }}>
                    <ArrowUpRight size={16} />
                  </div>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Income</span>
                </div>
                <span style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-success)' }}>
                  {formatCurrency(summary.totalIncome)}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ padding: '0.4rem', borderRadius: '50%', background: 'rgba(244, 63, 94, 0.1)', color: 'var(--color-danger)', display: 'flex' }}>
                    <ArrowDownRight size={16} />
                  </div>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Expenses</span>
                </div>
                <span style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-danger)' }}>
                  {formatCurrency(summary.totalExpense)}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 0', borderBottom: '2px solid rgba(255,255,255,0.08)', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ padding: '0.4rem', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--color-accent)', display: 'flex' }}>
                    <Wallet size={16} />
                  </div>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Savings</span>
                </div>
                <span style={{ fontSize: '1.4rem', fontWeight: 800, color: summary.netSavings >= 0 ? 'var(--text-primary)' : 'var(--color-danger)' }}>
                  {formatCurrency(summary.netSavings)}
                </span>
              </div>
            </div>

            {/* Key Observations Section */}
            <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: '12px', padding: '1.25rem' }}>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
                Key Details
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Top Spending Category:</span>
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Award size={16} style={{ color: 'var(--color-warning)' }} />
                    {topCategory}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Savings Rate:</span>
                  <span style={{ fontWeight: 600, color: 'var(--color-success)' }}>
                    {summary.savingsRate}%
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Financial Health:</span>
                  <span style={{ 
                    fontWeight: 700, 
                    color: summary.netSavings >= 0 ? 'var(--color-success)' : 'var(--color-danger)' 
                  }}>
                    {summary.netSavings >= 0 ? 'SURPLUS' : 'DEFICIT'}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer stamp */}
            <div style={{ marginTop: '2.5rem', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              <p>This statement represents records fetched directly from the Smart Spend secure database.</p>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
