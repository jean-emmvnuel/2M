import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createInitialFinanceState } from '../data/mockData';
import { readStorage, STORAGE_KEYS, writeStorage } from '../services/storage';
import {
  calculateBudgetUsage,
  calculateDebtSummary,
  calculateMonthlyTotals,
  calculateSubscriptionCosts,
  calculateTotalBalance,
  calculateTotalSavings,
  calculateTotalSavingsTarget,
  canAffordExpense,
  toIntegerAmount,
  validateAllocationPercentages,
} from '../utils/finance';
import { generateId } from '../utils/formatters';

const FinanceContext = createContext(null);

function advanceDate(dateStr, frequency) {
  const d = dateStr ? new Date(dateStr) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toISOString();
  if (frequency === 'weekly') d.setDate(d.getDate() + 7);
  else if (frequency === 'quarterly') d.setMonth(d.getMonth() + 3);
  else if (frequency === 'yearly') d.setFullYear(d.getFullYear() + 1);
  else d.setMonth(d.getMonth() + 1);
  return d.toISOString();
}

export function FinanceProvider({ children }) {
  const [state, setState] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.STATE, null);
    if (saved && Array.isArray(saved.accounts) && Array.isArray(saved.transactions)) {
      return {
        ...createInitialFinanceState(),
        ...saved,
        prefs: {
          ...createInitialFinanceState().prefs,
          ...(saved.prefs || {}),
        },
      };
    }
    return createInitialFinanceState();
  });

  // Global quick-add transaction sheet state so FAB & dashboard buttons can open it anywhere
  const [quickTxModal, setQuickTxModal] = useState({ open: false, defaultType: 'expense', editTx: null });

  useEffect(() => {
    writeStorage(STORAGE_KEYS.STATE, state);
  }, [state]);

  const openQuickTx = useCallback((options = {}) => {
    setQuickTxModal({
      open: true,
      defaultType: options.defaultType || 'expense',
      editTx: options.editTx || null,
    });
  }, []);

  const closeQuickTx = useCallback(() => {
    setQuickTxModal({ open: false, defaultType: 'expense', editTx: null });
  }, []);

  const pushNotification = useCallback((prev, type, title, message) => {
    const newItem = {
      id: generateId('not'),
      type,
      title,
      message,
      date: new Date().toISOString(),
      read: false,
    };
    return [newItem, ...prev.notifications].slice(0, 40);
  }, []);

  // --- TRANSACTIONS ---
  const addTransaction = useCallback(
    (payload) => {
      const amount = toIntegerAmount(payload.amount);
      if (amount <= 0) return { ok: false, error: 'Amount must be greater than zero.' };

      const type = payload.type === 'income' ? 'income' : 'expense';
      const account = state.accounts.find((a) => a.id === payload.accountId);
      if (!account) return { ok: false, error: 'Please select a valid account.' };

      if (type === 'expense' && !canAffordExpense(account, amount)) {
        return {
          ok: false,
          error: `Insufficient balance in ${account.name}. Available: ${account.balance.toLocaleString()} FCFA.`,
        };
      }

      const newTx = {
        id: generateId('tx'),
        title: payload.title.trim(),
        amount,
        type,
        category: payload.category || (type === 'income' ? 'other_income' : 'other_expense'),
        accountId: account.id,
        date: payload.date ? new Date(payload.date).toISOString() : new Date().toISOString(),
        description: (payload.description || '').trim(),
        note: (payload.note || '').trim(),
      };

      setState((prev) => {
        const accounts = prev.accounts.map((acc) => {
          if (acc.id !== account.id) return acc;
          const delta = type === 'income' ? amount : -amount;
          return { ...acc, balance: toIntegerAmount(acc.balance) + delta };
        });

        let notifications = prev.notifications;
        // Budget warning check when recording an expense
        if (type === 'expense') {
          const updatedTxs = [newTx, ...prev.transactions];
          const usage = calculateBudgetUsage(prev.budgets, updatedTxs).find(
            (b) => b.category === newTx.category
          );
          if (usage && usage.status === 'exceeded') {
            notifications = pushNotification(
              prev,
              'budget',
              `${newTx.category.charAt(0).toUpperCase() + newTx.category.slice(1)} budget exceeded`,
              `You have spent ${usage.percentage}% of your monthly limit.`
            );
          } else if (usage && usage.status === 'warning') {
            notifications = pushNotification(
              prev,
              'budget',
              `${newTx.category.charAt(0).toUpperCase() + newTx.category.slice(1)} budget at ${usage.percentage}%`,
              `Approaching your monthly spending limit.`
            );
          }
        }

        return {
          ...prev,
          accounts,
          transactions: [newTx, ...prev.transactions],
          notifications,
        };
      });

      return { ok: true, transaction: newTx };
    },
    [state.accounts, pushNotification]
  );

  const updateTransaction = useCallback(
    (id, payload) => {
      const existing = state.transactions.find((t) => t.id === id);
      if (!existing) return { ok: false, error: 'Transaction not found.' };
      if (existing.type === 'transfer' || existing.type === 'allocation') {
        return { ok: false, error: 'Internal transfers cannot be edited directly.' };
      }

      const newAmount = toIntegerAmount(payload.amount);
      if (newAmount <= 0) return { ok: false, error: 'Amount must be greater than zero.' };

      const newType = payload.type === 'income' ? 'income' : 'expense';
      const oldAccount = state.accounts.find((a) => a.id === existing.accountId);
      const targetAccount = state.accounts.find((a) => a.id === payload.accountId);
      if (!targetAccount) return { ok: false, error: 'Select a valid account.' };

      // Recompute simulated balance after reversing existing transaction
      const revertedBalance = (acc) => {
        if (!oldAccount || acc.id !== oldAccount.id) return toIntegerAmount(acc.balance);
        return (
          toIntegerAmount(acc.balance) +
          (existing.type === 'income' ? -toIntegerAmount(existing.amount) : toIntegerAmount(existing.amount))
        );
      };

      const availableOnTarget = revertedBalance(targetAccount);
      if (newType === 'expense' && !targetAccount.allowOverdraft && availableOnTarget < newAmount) {
        return {
          ok: false,
          error: `Insufficient balance in ${targetAccount.name} for this update.`,
        };
      }

      const updatedTx = {
        ...existing,
        title: payload.title.trim(),
        amount: newAmount,
        type: newType,
        category: payload.category || existing.category,
        accountId: targetAccount.id,
        date: payload.date ? new Date(payload.date).toISOString() : existing.date,
        description: (payload.description || '').trim(),
        note: (payload.note || '').trim(),
      };

      setState((prev) => {
        const accounts = prev.accounts.map((acc) => {
          let bal = revertedBalance(acc);
          if (acc.id === targetAccount.id) {
            bal += newType === 'income' ? newAmount : -newAmount;
          }
          return { ...acc, balance: bal };
        });
        return {
          ...prev,
          accounts,
          transactions: prev.transactions.map((t) => (t.id === id ? updatedTx : t)),
        };
      });

      return { ok: true, transaction: updatedTx };
    },
    [state.transactions, state.accounts]
  );

  const deleteTransaction = useCallback(
    (id) => {
      const existing = state.transactions.find((t) => t.id === id);
      if (!existing) return { ok: false, error: 'Transaction not found.' };

      setState((prev) => {
        const amt = toIntegerAmount(existing.amount);
        const accounts = prev.accounts.map((acc) => {
          if (existing.type === 'income' && acc.id === existing.accountId) {
            return { ...acc, balance: toIntegerAmount(acc.balance) - amt };
          }
          if (existing.type === 'expense' && acc.id === existing.accountId) {
            return { ...acc, balance: toIntegerAmount(acc.balance) + amt };
          }
          if (existing.type === 'transfer') {
            if (acc.id === existing.accountId) return { ...acc, balance: toIntegerAmount(acc.balance) + amt };
            if (acc.id === existing.toAccountId) return { ...acc, balance: toIntegerAmount(acc.balance) - amt };
          }
          return acc;
        });

        return {
          ...prev,
          accounts,
          transactions: prev.transactions.filter((t) => t.id !== id),
        };
      });

      return { ok: true };
    },
    [state.transactions]
  );

  // --- ACCOUNTS & TRANSFERS ---
  const addAccount = useCallback((payload) => {
    const newAcc = {
      id: generateId('acc'),
      name: payload.name.trim(),
      type: payload.type || 'custom',
      balance: Math.max(0, toIntegerAmount(payload.balance)),
      currency: payload.currency || 'XOF',
      accountNumber: (payload.accountNumber || 'Custom wallet').trim(),
      allowOverdraft: Boolean(payload.allowOverdraft),
      color: payload.color || '#9810e6',
    };
    setState((prev) => ({ ...prev, accounts: [...prev.accounts, newAcc] }));
    return { ok: true, account: newAcc };
  }, []);

  const updateAccount = useCallback((id, payload) => {
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) =>
        a.id === id
          ? {
              ...a,
              name: payload.name?.trim() || a.name,
              type: payload.type || a.type,
              accountNumber: payload.accountNumber ?? a.accountNumber,
              allowOverdraft: payload.allowOverdraft ?? a.allowOverdraft,
            }
          : a
      ),
    }));
    return { ok: true };
  }, []);

  const deleteAccount = useCallback(
    (id) => {
      if (state.accounts.length <= 1) {
        return { ok: false, error: 'You must keep at least one active account.' };
      }
      setState((prev) => ({
        ...prev,
        accounts: prev.accounts.filter((a) => a.id !== id),
      }));
      return { ok: true };
    },
    [state.accounts.length]
  );

  const transferBetweenAccounts = useCallback(
    ({ fromAccountId, toAccountId, amount, note = '' }) => {
      const amt = toIntegerAmount(amount);
      if (amt <= 0) return { ok: false, error: 'Transfer amount must be greater than zero.' };
      if (fromAccountId === toAccountId) {
        return { ok: false, error: 'Choose two different accounts for a transfer.' };
      }
      const fromAcc = state.accounts.find((a) => a.id === fromAccountId);
      const toAcc = state.accounts.find((a) => a.id === toAccountId);
      if (!fromAcc || !toAcc) return { ok: false, error: 'Select valid source and destination accounts.' };
      if (!canAffordExpense(fromAcc, amt)) {
        return { ok: false, error: `Insufficient balance in ${fromAcc.name}.` };
      }

      const transferTx = {
        id: generateId('trf'),
        title: `Transfer to ${toAcc.name}`,
        amount: amt,
        type: 'transfer',
        category: 'transfer',
        accountId: fromAcc.id,
        toAccountId: toAcc.id,
        date: new Date().toISOString(),
        description: `From ${fromAcc.name} to ${toAcc.name}`,
        note: note.trim() || 'Internal transfer',
      };

      setState((prev) => ({
        ...prev,
        accounts: prev.accounts.map((acc) => {
          if (acc.id === fromAcc.id) return { ...acc, balance: toIntegerAmount(acc.balance) - amt };
          if (acc.id === toAcc.id) return { ...acc, balance: toIntegerAmount(acc.balance) + amt };
          return acc;
        }),
        transactions: [transferTx, ...prev.transactions],
      }));

      return { ok: true, transaction: transferTx };
    },
    [state.accounts]
  );

  // --- SAVINGS VAULTS ---
  const addVault = useCallback((payload) => {
    const targetAmount = toIntegerAmount(payload.targetAmount);
    if (targetAmount <= 0) return { ok: false, error: 'Target amount must be greater than zero.' };
    const newVault = {
      id: generateId('vault'),
      name: payload.name.trim(),
      description: (payload.description || '').trim(),
      category: payload.category || 'Personal',
      targetAmount,
      currentAmount: 0,
      targetDate: payload.targetDate ? new Date(payload.targetDate).toISOString() : null,
      icon: payload.icon || 'ShieldCheck',
      color: payload.color || '#9810e6',
      archived: false,
      contributions: [],
    };
    setState((prev) => ({ ...prev, vaults: [newVault, ...prev.vaults] }));
    return { ok: true, vault: newVault };
  }, []);

  const updateVault = useCallback((id, payload) => {
    setState((prev) => ({
      ...prev,
      vaults: prev.vaults.map((v) =>
        v.id === id
          ? {
              ...v,
              name: payload.name?.trim() || v.name,
              description: payload.description ?? v.description,
              category: payload.category || v.category,
              targetAmount: payload.targetAmount ? toIntegerAmount(payload.targetAmount) : v.targetAmount,
              targetDate: payload.targetDate ? new Date(payload.targetDate).toISOString() : v.targetDate,
              icon: payload.icon || v.icon,
              color: payload.color || v.color,
            }
          : v
      ),
    }));
    return { ok: true };
  }, []);

  const toggleArchiveVault = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      vaults: prev.vaults.map((v) => (v.id === id ? { ...v, archived: !v.archived } : v)),
    }));
  }, []);

  const contributeToVault = useCallback(
    ({ vaultId, accountId, amount, note = '' }) => {
      const amt = toIntegerAmount(amount);
      if (amt <= 0) return { ok: false, error: 'Deposit amount must be greater than zero.' };
      const vault = state.vaults.find((v) => v.id === vaultId);
      const account = state.accounts.find((a) => a.id === accountId);
      if (!vault || !account) return { ok: false, error: 'Select a valid vault and account.' };
      if (!canAffordExpense(account, amt)) {
        return { ok: false, error: `Insufficient balance in ${account.name}.` };
      }

      const contribution = {
        id: generateId('vc'),
        type: 'deposit',
        amount: amt,
        date: new Date().toISOString(),
        accountId: account.id,
        note: note.trim() || 'Manual deposit',
      };

      const allocTx = {
        id: generateId('alloc'),
        title: `Saved to ${vault.name}`,
        amount: amt,
        type: 'allocation',
        category: 'savings',
        accountId: account.id,
        vaultId: vault.id,
        date: new Date().toISOString(),
        description: `Internal savings allocation`,
        note: note.trim(),
      };

      setState((prev) => {
        const newCurrent = toIntegerAmount(vault.currentAmount) + amt;
        const reachedGoal =
          toIntegerAmount(vault.currentAmount) < toIntegerAmount(vault.targetAmount) &&
          newCurrent >= toIntegerAmount(vault.targetAmount);

        const notifications = reachedGoal
          ? pushNotification(
              prev,
              'milestone',
              `Goal achieved: ${vault.name}`,
              `Congratulations! You reached 100% of your savings goal.`
            )
          : prev.notifications;

        return {
          ...prev,
          accounts: prev.accounts.map((a) =>
            a.id === account.id ? { ...a, balance: toIntegerAmount(a.balance) - amt } : a
          ),
          vaults: prev.vaults.map((v) =>
            v.id === vault.id
              ? {
                  ...v,
                  currentAmount: newCurrent,
                  contributions: [contribution, ...(v.contributions || [])],
                }
              : v
          ),
          transactions: [allocTx, ...prev.transactions],
          notifications,
        };
      });

      return { ok: true };
    },
    [state.vaults, state.accounts, pushNotification]
  );

  const withdrawFromVault = useCallback(
    ({ vaultId, accountId, amount, note = '' }) => {
      const amt = toIntegerAmount(amount);
      if (amt <= 0) return { ok: false, error: 'Withdrawal amount must be greater than zero.' };
      const vault = state.vaults.find((v) => v.id === vaultId);
      const account = state.accounts.find((a) => a.id === accountId);
      if (!vault || !account) return { ok: false, error: 'Select a valid vault and account.' };
      if (toIntegerAmount(vault.currentAmount) < amt) {
        return { ok: false, error: `Insufficient balance inside ${vault.name}.` };
      }

      const withdrawal = {
        id: generateId('vc'),
        type: 'withdrawal',
        amount: amt,
        date: new Date().toISOString(),
        accountId: account.id,
        note: note.trim() || 'Vault withdrawal',
      };

      const allocTx = {
        id: generateId('alloc'),
        title: `Withdrawn from ${vault.name}`,
        amount: amt,
        type: 'allocation',
        category: 'savings',
        accountId: account.id,
        vaultId: vault.id,
        date: new Date().toISOString(),
        description: `Internal return to ${account.name}`,
        note: note.trim(),
      };

      setState((prev) => ({
        ...prev,
        accounts: prev.accounts.map((a) =>
          a.id === account.id ? { ...a, balance: toIntegerAmount(a.balance) + amt } : a
        ),
        vaults: prev.vaults.map((v) =>
          v.id === vault.id
            ? {
                ...v,
                currentAmount: toIntegerAmount(v.currentAmount) - amt,
                contributions: [withdrawal, ...(v.contributions || [])],
              }
            : v
        ),
        transactions: [allocTx, ...prev.transactions],
      }));

      return { ok: true };
    },
    [state.vaults, state.accounts]
  );

  // --- ALLOCATION RULES ---
  const saveAllocationRules = useCallback((rules) => {
    const check = validateAllocationPercentages(rules);
    if (!check.isValid) {
      return { ok: false, error: `Total percentage cannot exceed 100% (currently ${check.totalPercentage}%).` };
    }
    setState((prev) => ({ ...prev, allocationRules: rules }));
    return { ok: true };
  }, []);

  const applyAllocationToVaults = useCallback(
    ({ sourceAccountId, allocations }) => {
      const account = state.accounts.find((a) => a.id === sourceAccountId);
      if (!account) return { ok: false, error: 'Select a valid source account.' };

      const vaultMoves = allocations.filter((a) => a.targetType === 'vault' && a.targetId && a.amount > 0);
      const totalVaultMove = vaultMoves.reduce((sum, m) => sum + toIntegerAmount(m.amount), 0);

      if (totalVaultMove > 0 && !canAffordExpense(account, totalVaultMove)) {
        return {
          ok: false,
          error: `Insufficient balance in ${account.name} to fund selected vaults.`,
        };
      }

      setState((prev) => {
        let updatedAccounts = prev.accounts.map((acc) =>
          acc.id === account.id
            ? { ...acc, balance: toIntegerAmount(acc.balance) - totalVaultMove }
            : acc
        );

        let updatedVaults = prev.vaults.map((v) => {
          const matching = vaultMoves.filter((m) => m.targetId === v.id);
          if (matching.length === 0) return v;
          const addSum = matching.reduce((s, m) => s + toIntegerAmount(m.amount), 0);
          const newContribs = matching.map((m) => ({
            id: generateId('vc'),
            type: 'deposit',
            amount: toIntegerAmount(m.amount),
            date: new Date().toISOString(),
            accountId: account.id,
            note: `Income allocation: ${m.name}`,
          }));
          return {
            ...v,
            currentAmount: toIntegerAmount(v.currentAmount) + addSum,
            contributions: [...newContribs, ...(v.contributions || [])],
          };
        });

        const newTxs = vaultMoves.map((m) => ({
          id: generateId('alloc'),
          title: `Allocation: ${m.name}`,
          amount: toIntegerAmount(m.amount),
          type: 'allocation',
          category: 'savings',
          accountId: account.id,
          vaultId: m.targetId,
          date: new Date().toISOString(),
          description: `Auto-split internal envelope assignment`,
          note: '',
        }));

        const notifications = pushNotification(
          prev,
          'savings',
          'Income allocation confirmed',
          `${vaultMoves.length} vault transfer(s) executed as internal allocations.`
        );

        return {
          ...prev,
          accounts: updatedAccounts,
          vaults: updatedVaults,
          transactions: [...newTxs, ...prev.transactions],
          notifications,
        };
      });

      return { ok: true, movedCount: vaultMoves.length };
    },
    [state.accounts, pushNotification]
  );

  // --- DEBTS ---
  const addDebt = useCallback((payload) => {
    const totalAmount = toIntegerAmount(payload.totalAmount);
    if (totalAmount <= 0) return { ok: false, error: 'Total amount must be greater than zero.' };
    const newDebt = {
      id: generateId('debt'),
      person: payload.person.trim(),
      direction: payload.direction === 'lent' ? 'lent' : 'borrowed',
      title: payload.title.trim(),
      totalAmount,
      paidAmount: 0,
      interestRate: Number(payload.interestRate) || 0,
      dueDate: payload.dueDate ? new Date(payload.dueDate).toISOString() : null,
      schedule: (payload.schedule || '').trim(),
      note: (payload.note || '').trim(),
      payments: [],
    };
    setState((prev) => ({ ...prev, debts: [newDebt, ...prev.debts] }));
    return { ok: true, debt: newDebt };
  }, []);

  const recordDebtPayment = useCallback(
    ({ debtId, accountId, amount, note = '' }) => {
      const amt = toIntegerAmount(amount);
      if (amt <= 0) return { ok: false, error: 'Payment amount must be greater than zero.' };
      const debt = state.debts.find((d) => d.id === debtId);
      const account = state.accounts.find((a) => a.id === accountId);
      if (!debt || !account) return { ok: false, error: 'Select a valid debt and account.' };

      const remaining = Math.max(0, toIntegerAmount(debt.totalAmount) - toIntegerAmount(debt.paidAmount));
      if (amt > remaining) {
        return { ok: false, error: 'Payment exceeds remaining balance.' };
      }

      if (debt.direction === 'borrowed' && !canAffordExpense(account, amt)) {
        return { ok: false, error: `Insufficient balance in ${account.name}.` };
      }

      const payment = {
        id: generateId('dp'),
        amount: amt,
        date: new Date().toISOString(),
        accountId: account.id,
        note: note.trim() || (debt.direction === 'borrowed' ? 'Debt repayment' : 'Loan reimbursement'),
      };

      const tx = {
        id: generateId('tx'),
        title: debt.direction === 'borrowed' ? `Repaid ${debt.person}` : `Received from ${debt.person}`,
        amount: amt,
        type: debt.direction === 'borrowed' ? 'expense' : 'income',
        category: debt.direction === 'borrowed' ? 'debt' : 'other_income',
        accountId: account.id,
        date: new Date().toISOString(),
        description: debt.title,
        note: note.trim(),
      };

      setState((prev) => {
        const newPaid = toIntegerAmount(debt.paidAmount) + amt;
        const settled = newPaid >= toIntegerAmount(debt.totalAmount);
        const notifications = settled
          ? pushNotification(
              prev,
              'milestone',
              `Debt settled: ${debt.title}`,
              `Balance with ${debt.person} is now fully cleared.`
            )
          : prev.notifications;

        return {
          ...prev,
          accounts: prev.accounts.map((a) =>
            a.id === account.id
              ? {
                  ...a,
                  balance:
                    toIntegerAmount(a.balance) + (debt.direction === 'borrowed' ? -amt : amt),
                }
              : a
          ),
          debts: prev.debts.map((d) =>
            d.id === debt.id
              ? { ...d, paidAmount: newPaid, payments: [payment, ...(d.payments || [])] }
              : d
          ),
          transactions: [tx, ...prev.transactions],
          notifications,
        };
      });

      return { ok: true };
    },
    [state.debts, state.accounts, pushNotification]
  );

  const deleteDebt = useCallback((id) => {
    setState((prev) => ({ ...prev, debts: prev.debts.filter((d) => d.id !== id) }));
  }, []);

  // --- SUBSCRIPTIONS ---
  const addSubscription = useCallback((payload) => {
    const amount = toIntegerAmount(payload.amount);
    if (amount <= 0) return { ok: false, error: 'Subscription amount must be greater than zero.' };
    const newSub = {
      id: generateId('sub'),
      name: payload.name.trim(),
      amount,
      category: payload.category || 'other',
      frequency: payload.frequency || 'monthly',
      nextPaymentDate: payload.nextPaymentDate
        ? new Date(payload.nextPaymentDate).toISOString()
        : new Date().toISOString(),
      accountId: payload.accountId,
      status: payload.status || 'active',
      note: (payload.note || '').trim(),
    };
    setState((prev) => ({ ...prev, subscriptions: [newSub, ...prev.subscriptions] }));
    return { ok: true, subscription: newSub };
  }, []);

  const updateSubscription = useCallback((id, payload) => {
    setState((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((s) =>
        s.id === id
          ? {
              ...s,
              name: payload.name?.trim() || s.name,
              amount: payload.amount ? toIntegerAmount(payload.amount) : s.amount,
              category: payload.category || s.category,
              frequency: payload.frequency || s.frequency,
              nextPaymentDate: payload.nextPaymentDate
                ? new Date(payload.nextPaymentDate).toISOString()
                : s.nextPaymentDate,
              accountId: payload.accountId || s.accountId,
              status: payload.status || s.status,
              note: payload.note ?? s.note,
            }
          : s
      ),
    }));
    return { ok: true };
  }, []);

  const toggleSubscriptionStatus = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((s) =>
        s.id === id ? { ...s, status: s.status === 'active' ? 'paused' : 'active' } : s
      ),
    }));
  }, []);

  const deleteSubscription = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.filter((s) => s.id !== id),
    }));
  }, []);

  const paySubscriptionNow = useCallback(
    (id) => {
      const sub = state.subscriptions.find((s) => s.id === id);
      if (!sub) return { ok: false, error: 'Subscription not found.' };
      const account = state.accounts.find((a) => a.id === sub.accountId);
      if (!account) return { ok: false, error: 'Linked payment account not found.' };
      const amt = toIntegerAmount(sub.amount);
      if (!canAffordExpense(account, amt)) {
        return { ok: false, error: `Insufficient balance in ${account.name} to pay ${sub.name}.` };
      }

      const tx = {
        id: generateId('tx'),
        title: `${sub.name} Subscription`,
        amount: amt,
        type: 'expense',
        category: 'subscriptions',
        accountId: account.id,
        date: new Date().toISOString(),
        description: `Simulated recurring payment (${sub.frequency})`,
        note: sub.note || '',
      };

      setState((prev) => ({
        ...prev,
        accounts: prev.accounts.map((a) =>
          a.id === account.id ? { ...a, balance: toIntegerAmount(a.balance) - amt } : a
        ),
        transactions: [tx, ...prev.transactions],
        subscriptions: prev.subscriptions.map((s) =>
          s.id === sub.id ? { ...s, nextPaymentDate: advanceDate(s.nextPaymentDate, s.frequency) } : s
        ),
        notifications: pushNotification(
          prev,
          'subscription',
          `${sub.name} payment recorded`,
          `Debited ${amt.toLocaleString()} FCFA from ${account.name}.`
        ),
      }));

      return { ok: true, transaction: tx };
    },
    [state.subscriptions, state.accounts, pushNotification]
  );

  // --- BUDGETS ---
  const upsertBudget = useCallback(({ category, limit }) => {
    const amt = toIntegerAmount(limit);
    if (amt <= 0) return { ok: false, error: 'Budget limit must be greater than zero.' };
    setState((prev) => {
      const exists = prev.budgets.some((b) => b.category === category);
      const budgets = exists
        ? prev.budgets.map((b) => (b.category === category ? { ...b, limit: amt } : b))
        : [...prev.budgets, { id: generateId('bud'), category, limit: amt }];
      return { ...prev, budgets };
    });
    return { ok: true };
  }, []);

  const deleteBudget = useCallback((id) => {
    setState((prev) => ({ ...prev, budgets: prev.budgets.filter((b) => b.id !== id) }));
  }, []);

  // --- NOTIFICATIONS ---
  const markNotificationRead = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const deleteNotification = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  }, []);

  // --- PREFS & RESET ---
  const updatePrefs = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      prefs: {
        ...prev.prefs,
        ...patch,
        notifications: {
          ...prev.prefs.notifications,
          ...(patch.notifications || {}),
        },
        security: {
          ...prev.prefs.security,
          ...(patch.security || {}),
        },
      },
    }));
  }, []);

  const toggleHideBalance = useCallback(() => {
    setState((prev) => ({
      ...prev,
      prefs: { ...prev.prefs, hideBalance: !prev.prefs.hideBalance },
    }));
  }, []);

  const resetAllData = useCallback(() => {
    const fresh = createInitialFinanceState();
    setState(fresh);
    writeStorage(STORAGE_KEYS.STATE, fresh);
  }, []);

  // --- DERIVED METRICS (centralized) ---
  const derived = useMemo(() => {
    const totalBalance = calculateTotalBalance(state.accounts);
    const totalSavings = calculateTotalSavings(state.vaults);
    const totalSavingsTarget = calculateTotalSavingsTarget(state.vaults);
    const monthly = calculateMonthlyTotals(state.transactions);
    const subscriptionCosts = calculateSubscriptionCosts(state.subscriptions);
    const budgetUsage = calculateBudgetUsage(state.budgets, state.transactions);
    const debtSummary = calculateDebtSummary(state.debts);
    const unreadNotifications = state.notifications.filter((n) => !n.read).length;

    return {
      totalBalance,
      totalSavings,
      totalSavingsTarget,
      monthlyIncome: monthly.income,
      monthlyExpenses: monthly.expenses,
      monthlyNet: monthly.net,
      subscriptionCosts,
      budgetUsage,
      debtSummary,
      unreadNotifications,
    };
  }, [state.accounts, state.vaults, state.transactions, state.subscriptions, state.budgets, state.debts, state.notifications]);

  const value = useMemo(
    () => ({
      ...state,
      ...derived,
      quickTxModal,
      openQuickTx,
      closeQuickTx,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addAccount,
      updateAccount,
      deleteAccount,
      transferBetweenAccounts,
      addVault,
      updateVault,
      toggleArchiveVault,
      contributeToVault,
      withdrawFromVault,
      saveAllocationRules,
      applyAllocationToVaults,
      addDebt,
      recordDebtPayment,
      deleteDebt,
      addSubscription,
      updateSubscription,
      toggleSubscriptionStatus,
      deleteSubscription,
      paySubscriptionNow,
      upsertBudget,
      deleteBudget,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      updatePrefs,
      toggleHideBalance,
      resetAllData,
    }),
    [
      state,
      derived,
      quickTxModal,
      openQuickTx,
      closeQuickTx,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addAccount,
      updateAccount,
      deleteAccount,
      transferBetweenAccounts,
      addVault,
      updateVault,
      toggleArchiveVault,
      contributeToVault,
      withdrawFromVault,
      saveAllocationRules,
      applyAllocationToVaults,
      addDebt,
      recordDebtPayment,
      deleteDebt,
      addSubscription,
      updateSubscription,
      toggleSubscriptionStatus,
      deleteSubscription,
      paySubscriptionNow,
      upsertBudget,
      deleteBudget,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      updatePrefs,
      toggleHideBalance,
      resetAllData,
    ]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used within FinanceProvider');
  return ctx;
}
