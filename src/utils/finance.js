/**
 * Centralized financial calculation layer for 2M — Money Management.
 *
 * Rules:
 * - All monetary amounts are stored as integers (smallest unit / whole FCFA).
 * - Never use floating-point arithmetic inside ledger additions/subtractions.
 * - Transfers and savings allocations do NOT affect total income or expenses.
 * - Percentage splits use integer floor math with remainder distributed so sum === total.
 */

export function toIntegerAmount(input) {
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return 0;
    return Math.round(input);
  }
  const cleaned = String(input ?? '')
    .replace(/\s/g, '')
    .replace(/,/g, '.');
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) return 0;
  return Math.round(parsed);
}

export function sumAmounts(items, selector = (x) => x) {
  let total = 0;
  for (let i = 0; i < items.length; i += 1) {
    const val = toIntegerAmount(selector(items[i]));
    total += val;
  }
  return total;
}

export function calculateTotalBalance(accounts = []) {
  return sumAmounts(accounts, (acc) => acc.balance);
}

export function calculateTotalSavings(vaults = []) {
  return sumAmounts(
    vaults.filter((v) => !v.archived),
    (v) => v.currentAmount
  );
}

export function calculateTotalSavingsTarget(vaults = []) {
  return sumAmounts(
    vaults.filter((v) => !v.archived),
    (v) => v.targetAmount
  );
}

export function isSameMonth(dateStr, refDate = new Date()) {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return false;
  return d.getFullYear() === refDate.getFullYear() && d.getMonth() === refDate.getMonth();
}

export function calculateMonthlyTotals(transactions = [], refDate = new Date()) {
  let income = 0;
  let expenses = 0;

  for (let i = 0; i < transactions.length; i += 1) {
    const tx = transactions[i];
    if (!isSameMonth(tx.date, refDate)) continue;
    // Internal transfers and savings allocations are excluded from income/expense totals
    if (tx.type === 'income') {
      income += toIntegerAmount(tx.amount);
    } else if (tx.type === 'expense') {
      expenses += toIntegerAmount(tx.amount);
    }
  }

  return {
    income,
    expenses,
    net: income - expenses,
  };
}

export function calculatePercentageInt(part, total) {
  const safePart = toIntegerAmount(part);
  const safeTotal = toIntegerAmount(total);
  if (safeTotal <= 0) return 0;
  return Math.min(999, Math.round((safePart * 100) / safeTotal));
}

/**
 * Splits an integer income amount according to allocation rules.
 * Ensures percentages never exceed 100% and integer amounts match the rule cleanly.
 */
export function calculateIncomeAllocation(totalIncome, rules = []) {
  const amount = Math.max(0, toIntegerAmount(totalIncome));
  let assignedSum = 0;

  const breakdown = rules.map((rule) => {
    let allocated = 0;
    if (rule.mode === 'fixed') {
      allocated = Math.max(0, toIntegerAmount(rule.value));
    } else {
      const pct = Math.max(0, Math.min(100, toIntegerAmount(rule.value)));
      allocated = Math.floor((amount * pct) / 100);
    }
    assignedSum += allocated;
    return {
      ruleId: rule.id,
      name: rule.name,
      mode: rule.mode,
      value: rule.value,
      targetType: rule.targetType || 'envelope',
      targetId: rule.targetId || null,
      color: rule.color || '#0D9488',
      amount: allocated,
    };
  });

  const unallocated = amount - assignedSum;

  return {
    totalIncome: amount,
    allocatedTotal: assignedSum,
    unallocated,
    breakdown,
  };
}

export function validateAllocationPercentages(rules = []) {
  const percentRules = rules.filter((r) => r.mode === 'percentage');
  const totalPct = sumAmounts(percentRules, (r) => r.value);
  return {
    totalPercentage: totalPct,
    isValid: totalPct <= 100,
    remainingPercentage: 100 - totalPct,
  };
}

/**
 * Calculates monthly and annualized subscription cost in integer units.
 */
export function calculateSubscriptionCosts(subscriptions = []) {
  let monthlyTotal = 0;
  let annualTotal = 0;
  let activeCount = 0;

  for (let i = 0; i < subscriptions.length; i += 1) {
    const sub = subscriptions[i];
    if (sub.status !== 'active') continue;
    activeCount += 1;
    const amt = toIntegerAmount(sub.amount);
    if (sub.frequency === 'weekly') {
      monthlyTotal += Math.round((amt * 52) / 12);
      annualTotal += amt * 52;
    } else if (sub.frequency === 'quarterly') {
      monthlyTotal += Math.round(amt / 3);
      annualTotal += amt * 4;
    } else if (sub.frequency === 'yearly') {
      monthlyTotal += Math.round(amt / 12);
      annualTotal += amt;
    } else {
      // monthly
      monthlyTotal += amt;
      annualTotal += amt * 12;
    }
  }

  return { monthlyTotal, annualTotal, activeCount };
}

export function calculateBudgetUsage(budgets = [], transactions = [], refDate = new Date()) {
  const spentByCategory = {};
  for (let i = 0; i < transactions.length; i += 1) {
    const tx = transactions[i];
    if (tx.type !== 'expense' || !isSameMonth(tx.date, refDate)) continue;
    const key = tx.category || 'other_expense';
    spentByCategory[key] = (spentByCategory[key] || 0) + toIntegerAmount(tx.amount);
  }

  return budgets.map((b) => {
    const limit = toIntegerAmount(b.limit);
    const spent = spentByCategory[b.category] || 0;
    const remaining = limit - spent;
    const percentage = calculatePercentageInt(spent, limit);
    let status = 'ok';
    if (percentage >= 100) status = 'exceeded';
    else if (percentage >= 80) status = 'warning';

    return {
      ...b,
      limit,
      spent,
      remaining,
      percentage,
      status,
    };
  });
}

export function calculateDebtSummary(debts = []) {
  let totalBorrowed = 0;
  let totalLent = 0;
  let remainingBorrowed = 0;
  let remainingLent = 0;

  for (let i = 0; i < debts.length; i += 1) {
    const d = debts[i];
    const principal = toIntegerAmount(d.totalAmount);
    const paid = toIntegerAmount(d.paidAmount);
    const remaining = Math.max(0, principal - paid);

    if (d.direction === 'borrowed') {
      totalBorrowed += principal;
      remainingBorrowed += remaining;
    } else {
      totalLent += principal;
      remainingLent += remaining;
    }
  }

  return {
    totalBorrowed,
    remainingBorrowed,
    totalLent,
    remainingLent,
    netDebtPosition: remainingLent - remainingBorrowed,
  };
}

export function calculateEstimatedCompletion(currentAmount, targetAmount, monthlyPace = 0) {
  const current = toIntegerAmount(currentAmount);
  const target = toIntegerAmount(targetAmount);
  if (current >= target) return { completed: true, label: 'Objectif atteint', monthsLeft: 0 };
  const remaining = target - current;
  const pace = toIntegerAmount(monthlyPace);
  if (pace <= 0) return { completed: false, label: 'Définir un rythme', monthsLeft: null };
  const monthsLeft = Math.ceil(remaining / pace);
  const date = new Date();
  date.setMonth(date.getMonth() + monthsLeft);
  const label = date.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
  return { completed: false, label, monthsLeft };
}

export function buildMonthlySeries(transactions = [], monthsCount = 6) {
  const now = new Date();
  const buckets = [];

  for (let offset = monthsCount - 1; offset >= 0; offset -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('fr-FR', { month: 'short' });
    buckets.push({
      key,
      label,
      income: 0,
      expenses: 0,
      net: 0,
    });
  }

  const map = new Map(buckets.map((b) => [b.key, b]));

  for (let i = 0; i < transactions.length; i += 1) {
    const tx = transactions[i];
    const d = new Date(tx.date);
    if (Number.isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const bucket = map.get(key);
    if (!bucket) continue;
    const amt = toIntegerAmount(tx.amount);
    if (tx.type === 'income') bucket.income += amt;
    if (tx.type === 'expense') bucket.expenses += amt;
    bucket.net = bucket.income - bucket.expenses;
  }

  return buckets;
}

export function buildCategoryBreakdown(transactions = [], type = 'expense', refDate = new Date()) {
  const totals = {};
  for (let i = 0; i < transactions.length; i += 1) {
    const tx = transactions[i];
    if (tx.type !== type || !isSameMonth(tx.date, refDate)) continue;
    const key = tx.category || (type === 'income' ? 'other_income' : 'other_expense');
    totals[key] = (totals[key] || 0) + toIntegerAmount(tx.amount);
  }
  return Object.entries(totals)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

/**
 * Builds autocomplete suggestions from previously entered descriptions/titles.
 */
export function buildDescriptionSuggestions(transactions = [], type = null) {
  const map = new Map();
  for (let i = 0; i < transactions.length; i += 1) {
    const tx = transactions[i];
    if (type && tx.type !== type) continue;
    const label = (tx.description || tx.title || '').trim();
    if (!label) continue;
    const key = label.toLowerCase();
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
      if (new Date(tx.date) > new Date(existing.lastDate)) {
        existing.lastDate = tx.date;
        existing.category = tx.category;
        existing.lastAmount = toIntegerAmount(tx.amount);
      }
    } else {
      map.set(key, {
        label,
        count: 1,
        lastDate: tx.date,
        category: tx.category,
        lastAmount: toIntegerAmount(tx.amount),
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => b.count - a.count || new Date(b.lastDate) - new Date(a.lastDate));
}

/**
 * Aggregates financial statistics grouped by transaction description/title.
 */
export function buildDescriptionStats(transactions = [], type = 'expense') {
  const map = new Map();
  let grandTotal = 0;

  for (let i = 0; i < transactions.length; i += 1) {
    const tx = transactions[i];
    if (type && tx.type !== type) continue;
    const rawLabel = (tx.description || tx.title || '').trim();
    if (!rawLabel) continue;
    const key = rawLabel.toLowerCase();
    const amt = toIntegerAmount(tx.amount);
    grandTotal += amt;

    const existing = map.get(key);
    if (existing) {
      existing.total += amt;
      existing.count += 1;
      if (new Date(tx.date) > new Date(existing.lastDate)) {
        existing.lastDate = tx.date;
      }
    } else {
      map.set(key, {
        label: rawLabel,
        total: amt,
        count: 1,
        lastDate: tx.date,
        category: tx.category,
      });
    }
  }

  return Array.from(map.values())
    .map((item) => ({
      ...item,
      average: Math.round(item.total / item.count),
      share: calculatePercentageInt(item.total, grandTotal),
    }))
    .sort((a, b) => b.total - a.total);
}

export function canAffordExpense(account, amount) {
  if (!account) return false;
  const amt = toIntegerAmount(amount);
  if (amt <= 0) return false;
  if (account.allowOverdraft) return true;
  return toIntegerAmount(account.balance) >= amt;
}
