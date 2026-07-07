import React, { useState, useEffect } from 'react';
import { Plus, Trash2, X, AlertTriangle } from 'lucide-react';
import { budgetService } from '../services/api';

const Budgets = () => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  
  const [budgetReport, setBudgetReport] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [category, setCategory] = useState('Food');
  const [limitAmount, setLimitAmount] = useState('');

  const categories = [
    'Food',
    'Travel',
    'Shopping',
    'Bills',
    'Education',
    'Entertainment',
    'Health',
    'Others'
  ];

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

  const fetchBudgetReport = async () => {
    setLoading(true);
    try {
      const data = await budgetService.getReport(selectedMonth, selectedYear);
      setBudgetReport(data);
    } catch (err) {
      console.error('Failed to fetch budget report', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgetReport();
  }, [selectedMonth, selectedYear]);

  const handleOpenAddModal = () => {
    setLimitAmount('');
    setCategory('Food');
    setIsModalOpen(true);
  };

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    if (!limitAmount || isNaN(limitAmount) || parseFloat(limitAmount) <= 0) {
      alert('Please enter a valid budget limit');
      return;
    }

    const payload = {
      category,
      limitAmount: parseFloat(limitAmount),
      month: selectedMonth,
      year: selectedYear
    };

    try {
      await budgetService.createOrUpdate(payload);
      setIsModalOpen(false);
      fetchBudgetReport();
    } catch (err) {
      console.error('Failed to save budget', err);
      alert('Error saving budget limit');
    }
  };

  const handleDeleteBudget = async (id) => {
    if (!window.confirm('Are you sure you want to delete this budget limit?')) return;
    try {
      await budgetService.delete(id);
      fetchBudgetReport();
    } catch (err) {
      console.error('Failed to delete budget', err);
      alert('Error deleting budget');
    }
  };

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
          <h1 className="page-title">Budgets</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Establish monthly spending limits per category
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

          <button onClick={handleOpenAddModal} className="btn btn-primary">
            <Plus size={18} />
            <span>Set Limit</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          Loading budgets track...
        </div>
      ) : (
        <div>
          {budgetReport.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-secondary)' }}>
              No budget limits have been configured for this month. 
              <br />
              <button 
                onClick={handleOpenAddModal} 
                className="btn btn-primary btn-sm"
                style={{ marginTop: '1rem' }}
              >
                Create One Now
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
              {budgetReport.map((b) => {
                const limit = b.limitAmount || 1;
                const spent = b.actualSpent || 0;
                let pct = (spent / limit) * 100;
                
                const isOverBudget = spent > limit;
                const isWarning = pct >= 90 && !isOverBudget;
                
                const barColor = isOverBudget 
                  ? 'var(--color-danger)' 
                  : isWarning 
                  ? 'var(--color-warning)' 
                  : 'var(--color-success)';

                return (
                  <div key={b.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                        <div>
                          <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{b.category}</h3>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {monthsList.find(m => m.value === b.month).label} {b.year}
                          </span>
                        </div>
                        <button 
                          onClick={() => handleDeleteBudget(b.id)}
                          className="btn btn-secondary btn-sm" 
                          style={{ padding: '0.35rem', borderRadius: '4px', color: 'var(--color-danger)', border: 'none', background: 'transparent' }}
                          title="Delete Limit"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      {/* Display Alert indicators */}
                      {isOverBudget && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-danger)', fontSize: '0.85rem', marginBottom: '0.75rem', fontWeight: 600 }}>
                          <AlertTriangle size={16} />
                          <span>Budget Limit Exceeded!</span>
                        </div>
                      )}
                      {isWarning && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-warning)', fontSize: '0.85rem', marginBottom: '0.75rem', fontWeight: 600 }}>
                          <AlertTriangle size={16} />
                          <span>Approaching limit (90%+)</span>
                        </div>
                      )}

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Spent:</span>
                        <span style={{ fontWeight: 700 }}>{formatCurrency(spent)}</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Limit:</span>
                        <span style={{ fontWeight: 700, color: 'var(--color-accent)' }}>{formatCurrency(limit)}</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '1rem' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Remaining:</span>
                        <span style={{ fontWeight: 700, color: b.remaining >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                          {formatCurrency(b.remaining)}
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="progress-container" style={{ height: '10px' }}>
                        <div 
                          className="progress-bar" 
                          style={{ 
                            width: `${Math.min(pct, 100)}%`, 
                            backgroundColor: barColor 
                          }}
                        />
                      </div>
                      <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        {Math.round(pct)}% Used
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Budget Limit Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem' }}>Set Budget Limit</h3>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="btn btn-secondary btn-sm"
                style={{ padding: '0.25rem', border: 'none', background: 'transparent' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveBudget}>
              <div className="form-group">
                <label className="form-label" htmlFor="budget-category">Category</label>
                <select
                  id="budget-category"
                  className="glass-input glass-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c} value={c} style={{ background: 'var(--bg-surface-opaque)' }}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label className="form-label" htmlFor="budget-amount">Limit Amount (INR)</label>
                <input
                  type="number"
                  step="0.01"
                  id="budget-amount"
                  className="glass-input"
                  placeholder="0.00"
                  value={limitAmount}
                  onChange={(e) => setLimitAmount(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Apply Limit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Budgets;
