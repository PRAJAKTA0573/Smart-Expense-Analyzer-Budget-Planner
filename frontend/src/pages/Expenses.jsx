import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, X, Search, CreditCard } from 'lucide-react';
import { transactionService } from '../services/api';

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('ADD'); // ADD or EDIT
  const [editingId, setEditingId] = useState(null);

  // Form states
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');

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

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const data = await transactionService.getAll();
      // Filter for EXPENSE type only
      const filtered = data.filter(t => t.type === 'EXPENSE');
      setExpenses(filtered);
    } catch (err) {
      setError('Failed to fetch expense logs');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const resetForm = () => {
    setAmount('');
    setCategory('Food');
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

  const handleSaveExpense = async (e) => {
    e.preventDefault();
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount greater than 0');
      return;
    }

    const payload = {
      amount: parseFloat(amount),
      type: 'EXPENSE',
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
      fetchExpenses();
    } catch (err) {
      console.error('Failed to save expense', err);
      alert('Error saving expense transaction');
    }
  };

  const handleDeleteExpense = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense entry?')) return;
    try {
      await transactionService.delete(id);
      fetchExpenses();
    } catch (err) {
      console.error('Failed to delete expense', err);
      alert('Error deleting expense log');
    }
  };

  const formatCurrency = (amt) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amt);
  };

  // Filtered expenses based on search
  const filteredExpenses = expenses.filter(exp => {
    const matchesSearch = 
      exp.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (exp.description && exp.description.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesSearch;
  });

  const totalExpenseAmount = expenses.reduce((sum, item) => sum + (item.amount || 0), 0);

  return (
    <div className="main-content">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Expense Management</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Track, add, edit, and view your category-wise expenses
          </p>
        </div>

        <button onClick={handleOpenAddModal} className="btn btn-primary" style={{ background: 'var(--color-danger)', borderColor: 'var(--color-danger)' }}>
          <Plus size={18} />
          <span>Add Expense</span>
        </button>
      </div>

      {/* Summary Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.5rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(244, 63, 94, 0.1)', color: 'var(--color-danger)', display: 'flex' }}>
            <CreditCard size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Expense Outflow</span>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-danger)', marginTop: '0.25rem' }}>
              {formatCurrency(totalExpenseAmount)}
            </h2>
          </div>
        </div>
      </div>

      {/* Search Filter bar */}
      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', flex: 1, position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="glass-input"
            placeholder="Search by category or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>
      </div>

      {/* Main Logs Table */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          Loading expense logs...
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
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Description</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                      No expense records found. Click "Add Expense" to create one.
                    </td>
                  </tr>
                ) : (
                  filteredExpenses.map((exp) => (
                    <tr key={exp.id}>
                      <td style={{ fontWeight: 600 }}>{exp.category}</td>
                      <td style={{ color: 'var(--color-danger)', fontWeight: 700 }}>
                        {formatCurrency(exp.amount)}
                      </td>
                      <td>{exp.transactionDate}</td>
                      <td style={{ color: 'var(--text-secondary)', fontStyle: exp.description ? 'normal' : 'italic' }}>
                        {exp.description || 'No description'}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => handleOpenEditModal(exp)}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.35rem', borderRadius: '4px', border: 'none', background: 'transparent' }}
                            title="Edit Expense"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            onClick={() => handleDeleteExpense(exp.id)}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.35rem', borderRadius: '4px', color: 'var(--color-danger)', border: 'none', background: 'transparent' }}
                            title="Delete Expense"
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

      {/* Add / Edit Expense Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '420px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem' }}>
                {modalMode === 'ADD' ? 'Add Expense' : 'Update Expense'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="btn btn-secondary btn-sm"
                style={{ padding: '0.25rem', border: 'none', background: 'transparent' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveExpense}>
              <div className="form-group">
                <label className="form-label" htmlFor="expense-category">Category</label>
                <select
                  id="expense-category"
                  className="glass-input glass-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat} style={{ background: 'var(--bg-surface-opaque)' }}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="expense-amount">Amount (INR)</label>
                <input
                  type="number"
                  step="0.01"
                  id="expense-amount"
                  className="glass-input"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="expense-date">Date</label>
                <input
                  type="date"
                  id="expense-date"
                  className="glass-input"
                  value={transactionDate}
                  onChange={(e) => setTransactionDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label className="form-label" htmlFor="expense-desc">Description (Optional)</label>
                <input
                  type="text"
                  id="expense-desc"
                  className="glass-input"
                  placeholder="e.g. Pizza"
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
                <button type="submit" className="btn btn-primary" style={{ background: 'var(--color-danger)', borderColor: 'var(--color-danger)' }}>
                  {modalMode === 'ADD' ? 'Save Expense' : 'Update Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;
