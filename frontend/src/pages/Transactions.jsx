import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Download, 
  Trash2, 
  Edit2, 
  X,
  Search,
  Filter
} from 'lucide-react';
import { transactionService } from '../services/api';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Date range filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  // Search & Category Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('ALL');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('ADD'); // ADD or EDIT
  const [editingId, setEditingId] = useState(null);

  // Form states
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('EXPENSE');
  const [category, setCategory] = useState('Food');
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');

  const categories = [
    'Food',
    'Rent',
    'Salary',
    'Entertainment',
    'Utilities',
    'Transport',
    'Shopping',
    'Investment',
    'Others'
  ];

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const data = await transactionService.getAll(startDate || null, endDate || null);
      setTransactions(data);
    } catch (err) {
      setError('Failed to fetch transactions');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [startDate, endDate]);

  const resetForm = () => {
    setAmount('');
    setType('EXPENSE');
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
    setType(t.type);
    setCategory(t.category);
    setTransactionDate(t.transactionDate);
    setDescription(t.description || '');
    setIsModalOpen(true);
  };

  const handleSaveTransaction = async (e) => {
    e.preventDefault();
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount greater than 0');
      return;
    }

    const payload = {
      amount: parseFloat(amount),
      type,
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
      resetForm();
      fetchTransactions();
    } catch (err) {
      console.error('Failed to save transaction', err);
      alert('Error saving transaction. Check your fields.');
    }
  };

  const handleDeleteTransaction = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return;
    try {
      await transactionService.delete(id);
      fetchTransactions();
    } catch (err) {
      console.error('Failed to delete transaction', err);
      alert('Error deleting transaction');
    }
  };

  const handleExportCSV = async () => {
    try {
      const blob = await transactionService.exportCSV();
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `transactions_export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      console.error('Failed to export CSV', err);
      alert('Error exporting CSV file');
    }
  };

  const handleClearFilters = () => {
    setStartDate('');
    setEndDate('');
    setSearchTerm('');
    setSelectedCategoryFilter('ALL');
  };

  // Filter local state based on client filters (search, category select)
  const filteredTransactions = transactions.filter((t) => {
    const matchesCategory = selectedCategoryFilter === 'ALL' || t.category === selectedCategoryFilter;
    const matchesSearch = 
      t.category.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (t.description && t.description.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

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
          <h1 className="page-title">Transactions</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Record and manage your monetary flows
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={handleExportCSV} className="btn btn-secondary">
            <Download size={18} />
            <span>Export CSV</span>
          </button>
          <button onClick={handleOpenAddModal} className="btn btn-primary">
            <Plus size={18} />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      {/* Filter Options */}
      <div className="glass-card" style={{ marginBottom: '2rem', display: 'flex', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'flex-end' }}>
        <div style={{ flex: '1 1 200px' }}>
          <label className="form-label">Search Description / Category</label>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              className="glass-input"
              style={{ paddingLeft: '2.5rem' }}
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          </div>
        </div>

        <div style={{ width: '160px' }}>
          <label className="form-label">Category</label>
          <select
            className="glass-input glass-select"
            value={selectedCategoryFilter}
            onChange={(e) => setSelectedCategoryFilter(e.target.value)}
          >
            <option value="ALL" style={{ background: 'var(--bg-surface-opaque)' }}>All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c} style={{ background: 'var(--bg-surface-opaque)' }}>{c}</option>
            ))}
          </select>
        </div>

        <div style={{ width: '150px' }}>
          <label className="form-label">Start Date</label>
          <input
            type="date"
            className="glass-input"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div style={{ width: '150px' }}>
          <label className="form-label">End Date</label>
          <input
            type="date"
            className="glass-input"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <button 
          onClick={handleClearFilters} 
          className="btn btn-secondary btn-sm"
          style={{ height: '42px', padding: '0 1rem' }}
        >
          Clear
        </button>
      </div>

      {/* Transactions Table */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          Fetching transactions list...
        </div>
      ) : (
        <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
          {filteredTransactions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-secondary)' }}>
              No transactions match your search criteria.
            </div>
          ) : (
            <div className="table-container">
              <table className="glass-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Amount</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((t) => (
                    <tr key={t.id}>
                      <td>{t.transactionDate}</td>
                      <td>
                        <span className={`badge badge-${t.type.toLowerCase()}`}>
                          {t.type}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{t.category}</td>
                      <td style={{ color: 'var(--text-secondary)', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {t.description || '-'}
                      </td>
                      <td style={{ fontWeight: 700, color: t.type === 'INCOME' ? 'var(--color-success)' : 'var(--text-primary)' }}>
                        {formatCurrency(t.amount)}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                          <button 
                            onClick={() => handleOpenEditModal(t)}
                            className="btn btn-secondary btn-sm" 
                            style={{ padding: '0.4rem', borderRadius: '4px' }}
                            title="Edit"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button 
                            onClick={() => handleDeleteTransaction(t.id)}
                            className="btn btn-secondary btn-sm" 
                            style={{ padding: '0.4rem', borderRadius: '4px', color: 'var(--color-danger)' }}
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Transaction Modal (Add/Edit) */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '460px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem' }}>
                {modalMode === 'ADD' ? 'Add Transaction' : 'Edit Transaction'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="btn btn-secondary btn-sm"
                style={{ padding: '0.25rem', border: 'none', background: 'transparent' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveTransaction}>
              <div className="form-group">
                <label className="form-label">Transaction Type</label>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button
                    type="button"
                    className={`btn ${type === 'EXPENSE' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ flex: 1 }}
                    onClick={() => setType('EXPENSE')}
                  >
                    Expense
                  </button>
                  <button
                    type="button"
                    className={`btn ${type === 'INCOME' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ flex: 1 }}
                    onClick={() => setType('INCOME')}
                  >
                    Income
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="amount">Amount (INR)</label>
                <input
                  type="number"
                  step="0.01"
                  id="amount"
                  className="glass-input"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="category">Category</label>
                <select
                  id="category"
                  className="glass-input glass-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c} value={c} style={{ background: 'var(--bg-surface-opaque)' }}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="date">Date</label>
                <input
                  type="date"
                  id="date"
                  className="glass-input"
                  value={transactionDate}
                  onChange={(e) => setTransactionDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label className="form-label" htmlFor="description">Description (Optional)</label>
                <input
                  type="text"
                  id="description"
                  className="glass-input"
                  placeholder="e.g. Weekly groceries"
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
                  {modalMode === 'ADD' ? 'Save' : 'Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
