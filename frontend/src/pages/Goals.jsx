import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, X, CircleDollarSign } from 'lucide-react';
import { goalService } from '../services/api';

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form Modals
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [goalModalMode, setGoalModalMode] = useState('ADD'); // ADD or EDIT
  const [editingId, setEditingId] = useState(null);

  // Goal Form state
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState(new Date().toISOString().split('T')[0]);

  // Contribution Modal
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [depositGoalId, setDepositGoalId] = useState(null);
  const [depositAmount, setDepositAmount] = useState('');

  const fetchGoals = async () => {
    setLoading(true);
    try {
      const data = await goalService.getAll();
      setGoals(data);
    } catch (err) {
      console.error('Failed to fetch goals', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleOpenAddModal = () => {
    setGoalModalMode('ADD');
    setName('');
    setTargetAmount('');
    setTargetDate(new Date().toISOString().split('T')[0]);
    setEditingId(null);
    setIsGoalModalOpen(true);
  };

  const handleOpenEditModal = (g) => {
    setGoalModalMode('EDIT');
    setEditingId(g.id);
    setName(g.name);
    setTargetAmount(g.targetAmount.toString());
    setTargetDate(g.targetDate);
    setIsGoalModalOpen(true);
  };

  const handleOpenDepositModal = (id) => {
    setDepositGoalId(id);
    setDepositAmount('');
    setIsDepositModalOpen(true);
  };

  const handleSaveGoal = async (e) => {
    e.preventDefault();
    if (!name || !targetAmount || isNaN(targetAmount) || parseFloat(targetAmount) <= 0) {
      alert('Please fill in valid target goal information');
      return;
    }

    const payload = {
      name,
      targetAmount: parseFloat(targetAmount),
      targetDate
    };

    try {
      if (goalModalMode === 'ADD') {
        await goalService.create(payload);
      } else {
        await goalService.update(editingId, payload);
      }
      setIsGoalModalOpen(false);
      fetchGoals();
    } catch (err) {
      console.error('Failed to save goal', err);
      alert('Error saving savings goal');
    }
  };

  const handleDeposit = async (e) => {
    e.preventDefault();
    if (!depositAmount || isNaN(depositAmount) || parseFloat(depositAmount) <= 0) {
      alert('Please enter a valid deposit amount');
      return;
    }

    try {
      await goalService.deposit(depositGoalId, parseFloat(depositAmount));
      setIsDepositModalOpen(false);
      fetchGoals();
    } catch (err) {
      console.error('Failed to deposit to goal', err);
      alert('Error processing deposit');
    }
  };

  const handleDeleteGoal = async (id) => {
    if (!window.confirm('Are you sure you want to delete this savings goal?')) return;
    try {
      await goalService.delete(id);
      fetchGoals();
    } catch (err) {
      console.error('Failed to delete goal', err);
      alert('Error deleting goal');
    }
  };

  // Math Projections: required monthly savings to hit target
  const calculateMonthlyProjection = (targetAmt, currentAmt, targetDateStr) => {
    const target = parseFloat(targetAmt);
    const current = parseFloat(currentAmt);
    if (current >= target) return 0;

    const targetDate = new Date(targetDateStr);
    const today = new Date();
    
    // Calculate difference in months
    let months = (targetDate.getFullYear() - today.getFullYear()) * 12;
    months += targetDate.getMonth() - today.getMonth();
    
    // If target date is this month or in past, treat as 1 month remaining
    if (months <= 0) {
      const diffDays = Math.ceil((targetDate - today) / (1000 * 60 * 60 * 24));
      return diffDays <= 0 ? 0 : (target - current);
    }

    const needed = target - current;
    return needed / months;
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
          <h1 className="page-title">Savings Goals</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Plan and allocate assets to target savings goals
          </p>
        </div>

        <button onClick={handleOpenAddModal} className="btn btn-primary">
          <Plus size={18} />
          <span>New Goal</span>
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          Loading goals...
        </div>
      ) : (
        <div>
          {goals.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-secondary)' }}>
              No savings goals found. Set a target to start saving!
              <br />
              <button 
                onClick={handleOpenAddModal} 
                className="btn btn-primary btn-sm"
                style={{ marginTop: '1rem' }}
              >
                Set a Savings Goal
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
              {goals.map((g) => {
                const target = g.targetAmount || 1;
                const current = g.currentAmount || 0;
                let pct = (current / target) * 100;
                const completed = current >= target;
                
                const monthlyRequired = calculateMonthlyProjection(target, current, g.targetDate);

                return (
                  <div key={g.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                        <div>
                          <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{g.name}</h3>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            Target Date: {g.targetDate}
                          </span>
                        </div>
                        <div style={{ display: 'inline-flex', gap: '0.25rem' }}>
                          <button 
                            onClick={() => handleOpenEditModal(g)}
                            className="btn btn-secondary btn-sm" 
                            style={{ padding: '0.35rem', borderRadius: '4px', border: 'none', background: 'transparent' }}
                            title="Edit Goal"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button 
                            onClick={() => handleDeleteGoal(g.id)}
                            className="btn btn-secondary btn-sm" 
                            style={{ padding: '0.35rem', borderRadius: '4px', color: 'var(--color-danger)', border: 'none', background: 'transparent' }}
                            title="Delete Goal"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Saved so far:</span>
                        <span style={{ fontWeight: 700, color: 'var(--color-success)' }}>{formatCurrency(current)}</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Target Value:</span>
                        <span style={{ fontWeight: 700 }}>{formatCurrency(target)}</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Remaining:</span>
                        <span style={{ fontWeight: 700 }}>
                          {formatCurrency(Math.max(0, target - current))}
                        </span>
                      </div>

                      {/* Smart Monthly Projection Info */}
                      {!completed && monthlyRequired > 0 && (
                        <div style={{ 
                          background: 'rgba(99, 102, 241, 0.08)', 
                          border: '1px solid rgba(99, 102, 241, 0.15)',
                          borderRadius: 'var(--border-radius-sm)', 
                          padding: '0.75rem', 
                          fontSize: '0.85rem',
                          marginBottom: '1.25rem'
                        }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Recommended Savings:</span>{' '}
                          <strong style={{ color: 'var(--color-accent)' }}>
                            {formatCurrency(monthlyRequired)}/month
                          </strong>{' '}
                          to hit your goal by the deadline.
                        </div>
                      )}

                      {completed && (
                        <div style={{ 
                          background: 'var(--color-success-light)', 
                          border: '1px solid rgba(16, 185, 129, 0.2)',
                          color: 'var(--color-success)',
                          borderRadius: 'var(--border-radius-sm)', 
                          padding: '0.75rem', 
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          textAlign: 'center',
                          marginBottom: '1.25rem'
                        }}>
                          🎉 Savings Goal Achieved!
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="progress-container" style={{ height: '10px', marginBottom: '1rem' }}>
                        <div 
                          className="progress-bar" 
                          style={{ 
                            width: `${Math.min(pct, 100)}%`, 
                            backgroundColor: 'var(--color-success)' 
                          }}
                        />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                          {Math.round(pct)}% Saved
                        </span>
                        
                        <button 
                          onClick={() => handleOpenDepositModal(g.id)} 
                          className="btn btn-secondary btn-sm"
                          style={{ gap: '0.25rem', padding: '0.35rem 0.75rem' }}
                          disabled={completed}
                        >
                          <CircleDollarSign size={14} />
                          <span>Contribute</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Goal Add/Edit Modal */}
      {isGoalModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem' }}>
                {goalModalMode === 'ADD' ? 'Create Savings Goal' : 'Edit Savings Goal'}
              </h3>
              <button 
                onClick={() => setIsGoalModalOpen(false)} 
                className="btn btn-secondary btn-sm"
                style={{ padding: '0.25rem', border: 'none', background: 'transparent' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveGoal}>
              <div className="form-group">
                <label className="form-label" htmlFor="goal-name">Goal Name</label>
                <input
                  type="text"
                  id="goal-name"
                  className="glass-input"
                  placeholder="e.g. New Laptop, Vacation"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="goal-target">Target Amount (INR)</label>
                <input
                  type="number"
                  step="0.01"
                  id="goal-target"
                  className="glass-input"
                  placeholder="0.00"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label className="form-label" htmlFor="goal-date">Target Date</label>
                <input
                  type="date"
                  id="goal-date"
                  className="glass-input"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setIsGoalModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {goalModalMode === 'ADD' ? 'Save Goal' : 'Update Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Deposit/Contribution Modal */}
      {isDepositModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '360px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem' }}>Contribute Savings</h3>
              <button 
                onClick={() => setIsDepositModalOpen(false)} 
                className="btn btn-secondary btn-sm"
                style={{ padding: '0.25rem', border: 'none', background: 'transparent' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleDeposit}>
              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label className="form-label" htmlFor="deposit-amount">Amount (INR)</label>
                <input
                  type="number"
                  step="0.01"
                  id="deposit-amount"
                  className="glass-input"
                  placeholder="0.00"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setIsDepositModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Contribute
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Goals;
