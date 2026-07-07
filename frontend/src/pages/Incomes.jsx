import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, X, Search, DollarSign } from 'lucide-react';
import { transactionService } from '../services/api';

const Incomes = () => {
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('ADD'); // ADD or EDIT
  const [editingId, setEditingId] = useState(null);

  // Form states
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Salary'); // Category acts as the "Source"
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');

  const sources = [
    'Salary',
    'Freelancing',
    'Scholarship',
    'Investment',
    'Others'
  ];

  const fetchIncomes = async () => {
    setLoading(true);
    try {
      const data = await transactionService.getAll();
      // Filter for INCOME type only
      const filtered = data.filter(t => t.type === 'INCOME');
      setIncomes(filtered);
    } catch (err) {
      setError('Failed to fetch income logs');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncomes();
  }, []);

  const resetForm = () => {
    setAmount('');
    setCategory('Salary');
    setTransactionDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setEditingId(null);
  };

  const handleOpenAddModal = () => {
    setModalMode('ADD');
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (t) => {
    setModalMode('EDIT');
    setEditingId(t.id);
    setAmount(t.amount.toString());
    setCategory(t.category);
    setTransactionDate(t.transactionDate);
    setDescription(t.description || '');
    setIsModalOpen(true);
  };

  const handleSaveIncome = async (e) => {
    e.preventDefault();
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount greater than 0');
      return;
    }

    const payload = {
      amount: parseFloat(amount),
      type: 'INCOME',
      category,
      transactionDate,
      description
    };

    try {
      if (modalMode === 'ADD') {
        await transactionService.create(payload);
      } else {
        await transactionService.update(editingId, payload);
      }
      setIsModalOpen(false);
      fetchIncomes();
    } catch (err) {
      console.error('Failed to save income source', err);
      alert('Error saving income transaction');
    }
  };

  const handleDeleteIncome = async (id) => {
    if (!window.confirm('Are you sure you want to delete this income entry?')) return;
    try {
      await transactionService.delete(id);
      fetchIncomes();
    } catch (err) {
      console.error('Failed to delete income source', err);
      alert('Error deleting income log');
    }
  };

  const formatCurrency = (amt) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amt);
  };

  // Filtered income based on search
  const filteredIncomes = incomes.filter(inc => {
    const matchesSearch = 
      inc.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (inc.description && inc.description.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesSearch;
  });

  const totalIncomeAmount = incomes.reduce((sum, item) => sum + (item.amount || 0), 0);

  return (
    <div className="main-content">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Income Management</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Track, add, update, and manage your source income streams
          </p>
        </div>

        <button onClick={handleOpenAddModal} className="btn btn-primary">
          <Plus size={18} />
          <span>Add Income</span>
        </button>
      </div>

      {/* Summary Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.5rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)', display: 'flex' }}>
            <DollarSign size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Income Inflow</span>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-success)', marginTop: '0.25rem' }}>
              {formatCurrency(totalIncomeAmount)}
            </h2>
          </div>
        </div>
      </div>

      {/* Search Filter bar */}
      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItem: 'center', flex: 1, position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="glass-input"
            placeholder="Search by source description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>
      </div>

      {/* Main Logs Table */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          Loading income streams...
        </div>
      ) : error ? (
        <div style={{ color: 'var(--color-danger)', textAlign: 'center', padding: '2rem' }}>
          {error}
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
          <div className="table-responsive">
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Source (Category)</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Description</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredIncomes.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                      No income records found. Click "Add Income" to create one.
                    </td>
                  </tr>
                ) : (
                  filteredIncomes.map((inc) => (
                    <tr key={inc.id}>
                      <td style={{ fontWeight: 600 }}>{inc.category}</td>
                      <td style={{ color: 'var(--color-success)', fontWeight: 700 }}>
                        {formatCurrency(inc.amount)}
                      </td>
                      <td>{inc.transactionDate}</td>
                      <td style={{ color: 'var(--text-secondary)', fontStyle: inc.description ? 'normal' : 'italic' }}>
                        {inc.description || 'No description'}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => handleOpenEditModal(inc)}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.35rem', borderRadius: '4px', border: 'none', background: 'transparent' }}
                            title="Edit Income"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            onClick={() => handleDeleteIncome(inc.id)}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.35rem', borderRadius: '4px', color: 'var(--color-danger)', border: 'none', background: 'transparent' }}
                            title="Delete Income"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Income Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '420px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem' }}>
                {modalMode === 'ADD' ? 'Add Income Stream' : 'Update Income Stream'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="btn btn-secondary btn-sm"
                style={{ padding: '0.25rem', border: 'none', background: 'transparent' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveIncome}>
              <div className="form-group">
                <label className="form-label" htmlFor="income-category">Source</label>
                <select
                  id="income-category"
                  className="glass-input glass-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {sources.map((src) => (
                    <option key={src} value={src} style={{ background: 'var(--bg-surface-opaque)' }}>{src}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="income-amount">Amount (INR)</label>
                <input
                  type="number"
                  step="0.01"
                  id="income-amount"
                  className="glass-input"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="income-date">Date</label>
                <input
                  type="date"
                  id="income-date"
                  className="glass-input"
                  value={transactionDate}
                  onChange={(e) => setTransactionDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label className="form-label" htmlFor="income-desc">Description (Optional)</label>
                <input
                  type="text"
                  id="income-desc"
                  className="glass-input"
                  placeholder="e.g. Monthly stipend"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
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
                  {modalMode === 'ADD' ? 'Save Income' : 'Update Income'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Incomes;
