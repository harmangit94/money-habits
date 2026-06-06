'use client';

import { useState } from 'react';
import { useBudgetStore } from '@/lib/store';
import { formatCurrency, getNextDueDate, isThisWeekEntry, formatDate, getCardGradient, getDaysUntilDue } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import SpendingPieChart from './SpendingPieChart';
import { CreditCard, TrendingUp, CalendarDays, ArrowUpDown, AlertCircle, Plus, PiggyBank, Pencil, Target } from 'lucide-react';
import type { ActiveSection } from '@/types';
import { isSameMonth, parseISO, isThisWeek } from 'date-fns';
import { format } from 'date-fns';

function WeeklyBudgetCard() {
  const { transactions, weeklyBudget, setWeeklyBudget } = useBudgetStore();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');

  const thisWeekSpent = transactions
    .filter((t) => t.type === 'expense' && isThisWeekEntry(t.date))
    .reduce((s, t) => s + t.amount, 0);

  const remaining = weeklyBudget !== null ? weeklyBudget - thisWeekSpent : null;
  const pct = weeklyBudget ? Math.min((thisWeekSpent / weeklyBudget) * 100, 100) : 0;
  const isOver = remaining !== null && remaining < 0;
  const barColor = pct >= 90 ? 'bg-rose-500' : pct >= 70 ? 'bg-orange-400' : 'bg-emerald-500';

  function openEdit() {
    setInput(weeklyBudget ? String(weeklyBudget) : '');
    setOpen(true);
  }

  function save() {
    const amt = parseFloat(input);
    if (isNaN(amt) || amt <= 0) return;
    setWeeklyBudget(amt);
    setOpen(false);
  }

  return (
    <>
      <Card className={isOver ? 'border-rose-300 dark:border-rose-800' : ''}>
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-violet-50 dark:bg-violet-950/30">
                <Target className="w-4 h-4 text-violet-600" />
              </div>
              <div>
                <p className="text-sm font-semibold">Weekly Budget</p>
                {weeklyBudget ? (
                  <p className={`text-xs ${isOver ? 'text-rose-500 font-semibold' : 'text-muted-foreground'}`}>
                    {isOver
                      ? `Over budget by ${formatCurrency(Math.abs(remaining!))}`
                      : `${formatCurrency(remaining!)} remaining`}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">No budget set</p>
                )}
              </div>
            </div>
            <Button variant="ghost" size="sm" className="h-8 gap-1.5" onClick={openEdit}>
              <Pencil className="w-3.5 h-3.5" />
              {weeklyBudget ? 'Edit' : 'Set Budget'}
            </Button>
          </div>

          {weeklyBudget ? (
            <>
              <div className="h-2 rounded-full bg-muted overflow-hidden mb-2">
                <div
                  className={`h-full rounded-full transition-all ${barColor}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Spent {formatCurrency(thisWeekSpent)}</span>
                <span>Budget {formatCurrency(weeklyBudget)}</span>
              </div>
            </>
          ) : (
            <button
              onClick={openEdit}
              className="w-full h-2 rounded-full bg-muted hover:bg-muted/70 transition-colors cursor-pointer"
            />
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{weeklyBudget ? 'Edit' : 'Set'} Weekly Budget</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="weekly-budget">Weekly spending limit (AUD)</Label>
              <Input
                id="weekly-budget"
                type="number"
                min="1"
                step="any"
                placeholder="e.g. 500"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && save()}
                autoFocus
              />
            </div>
            <p className="text-xs text-muted-foreground">
              All expenses this week (Mon–Sun) count toward this limit.
            </p>
          </div>
          <DialogFooter className="gap-2">
            {weeklyBudget && (
              <Button variant="ghost" className="text-rose-500 hover:text-rose-600 mr-auto" onClick={() => { setWeeklyBudget(null); setOpen(false); }}>
                Remove
              </Button>
            )}
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function DashboardSummary({ onNavigate }: { onNavigate: (s: ActiveSection) => void }) {
  const { creditCards, accounts, transactions, bills, incomeEntries } = useBudgetStore();
  const now = new Date();

  const totalDebt = creditCards.reduce((s, c) => s + c.balance, 0);
  const totalAvailable = creditCards.reduce((s, c) => s + Math.max(0, c.limit - c.balance), 0);
  const totalSavings = accounts.reduce((s, a) => s + a.balance, 0);

  const thisWeekIncome = incomeEntries
    .filter((e) => isThisWeekEntry(e.date))
    .reduce((s, e) => s + e.amount, 0);

  const billsDueThisWeek = bills.filter((b) => isThisWeek(getNextDueDate(b), { weekStartsOn: 1 }));
  const billsDueMonth = bills.filter((b) => isSameMonth(getNextDueDate(b), now));
  const billsDueTotal = billsDueMonth.reduce((s, b) => s + b.amount, 0);

  const thisMonthExpenses = transactions
    .filter((t) => t.type === 'expense' && isSameMonth(parseISO(t.date), now))
    .reduce((s, t) => s + t.amount, 0);
  const thisMonthIncome = incomeEntries
    .filter((e) => isSameMonth(parseISO(e.date), now))
    .reduce((s, e) => s + e.amount, 0);
  const cashFlow = thisMonthIncome - thisMonthExpenses;

  const recent = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  const summaryCards = [
    {
      label: 'Total Debt',
      value: formatCurrency(totalDebt),
      sub: `${creditCards.length} card${creditCards.length !== 1 ? 's' : ''}`,
      icon: CreditCard,
      iconCls: 'text-rose-500',
      bgCls: 'bg-rose-50 dark:bg-rose-950/30',
    },
    {
      label: 'This Week Income',
      value: formatCurrency(thisWeekIncome),
      sub: `${incomeEntries.filter((e) => isThisWeekEntry(e.date)).length} entries`,
      icon: TrendingUp,
      iconCls: 'text-emerald-500',
      bgCls: 'bg-emerald-50 dark:bg-emerald-950/30',
    },
    {
      label: 'Bills This Month',
      value: String(billsDueMonth.length),
      sub: formatCurrency(billsDueTotal),
      icon: CalendarDays,
      iconCls: 'text-orange-500',
      bgCls: 'bg-orange-50 dark:bg-orange-950/30',
    },
    {
      label: 'Monthly Cash Flow',
      value: formatCurrency(Math.abs(cashFlow)),
      sub: cashFlow >= 0 ? 'Positive this month' : 'Negative this month',
      icon: ArrowUpDown,
      iconCls: cashFlow >= 0 ? 'text-blue-500' : 'text-rose-500',
      bgCls: cashFlow >= 0 ? 'bg-blue-50 dark:bg-blue-950/30' : 'bg-rose-50 dark:bg-rose-950/30',
    },
    {
      label: 'Total Savings',
      value: formatCurrency(totalSavings),
      sub: `${accounts.length} account${accounts.length !== 1 ? 's' : ''}`,
      icon: PiggyBank,
      iconCls: 'text-violet-500',
      bgCls: 'bg-violet-50 dark:bg-violet-950/30',
    },
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl">
      <div>
        <h2 className="text-2xl font-bold">Dashboard</h2>
        <p className="text-muted-foreground text-sm mt-0.5">Your financial overview</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {summaryCards.map((c) => (
          <Card key={c.label}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground truncate">{c.label}</p>
                  <p className="text-2xl font-bold mt-1 leading-none">{c.value}</p>
                  <p className="text-xs text-muted-foreground mt-1.5">{c.sub}</p>
                </div>
                <div className={`p-2.5 rounded-xl shrink-0 ${c.bgCls}`}>
                  <c.icon className={`w-5 h-5 ${c.iconCls}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Weekly Budget */}
      <WeeklyBudgetCard />

      {/* Bills due this week */}
      {billsDueThisWeek.length > 0 && (
        <Card className="border-orange-200 dark:border-orange-900">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-semibold text-orange-600">Bills Due This Week</CardTitle>
              <Badge variant="secondary" className="text-[10px]">{billsDueThisWeek.length}</Badge>
            </div>
            <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => onNavigate('bills')}>
              View all
            </Button>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="divide-y divide-border">
              {billsDueThisWeek.map((bill) => {
                const days = getDaysUntilDue(bill);
                return (
                  <div key={bill.id} className="flex items-center justify-between py-2 gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{bill.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Due {format(getNextDueDate(bill), 'EEE, MMM d')}
                        {days <= 0 ? ' · Overdue' : days <= 3 ? ` · ${days}d left` : ''}
                      </p>
                    </div>
                    <span className={`text-sm font-bold shrink-0 ${days <= 3 ? 'text-rose-500' : ''}`}>
                      {formatCurrency(bill.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Credit cards summary */}
      {creditCards.length > 0 && (
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">Credit Cards</CardTitle>
            <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => onNavigate('credit-cards')}>
              Manage
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-4 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Total owed</p>
                <p className="font-bold text-rose-500">{formatCurrency(totalDebt)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total available</p>
                <p className="font-bold text-emerald-600">{formatCurrency(totalAvailable)}</p>
              </div>
            </div>
            <div className="space-y-2">
              {creditCards.map((card) => {
                const available = Math.max(0, card.limit - card.balance);
                const remainingPct = card.limit > 0 ? (available / card.limit) * 100 : 0;
                return (
                  <div key={card.id} className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full bg-gradient-to-br ${getCardGradient(card.color)} shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium truncate">{card.name}</span>
                        <span className="text-muted-foreground shrink-0 ml-2">{Math.round(remainingPct)}% left</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all"
                          style={{ width: `${remainingPct}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-rose-500 shrink-0">{formatCurrency(card.balance)}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Accounts summary */}
      {accounts.length > 0 && (
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">Accounts</CardTitle>
            <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => onNavigate('accounts')}>
              Manage
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {accounts.map((account) => (
                <div key={account.id} className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full bg-gradient-to-br ${getCardGradient(account.color)} shrink-0`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{account.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{account.accountType}</p>
                  </div>
                  <span className="text-sm font-semibold text-emerald-600 shrink-0">{formatCurrency(account.balance)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Charts + transactions */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-0">
            <CardTitle className="text-sm font-semibold">Spending by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <SpendingPieChart />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold">Recent Expenses</CardTitle>
            <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => onNavigate('expenses')}>
              View all
            </Button>
          </CardHeader>
          <CardContent>
            {recent.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-muted-foreground gap-2">
                <AlertCircle className="w-8 h-8 opacity-25" />
                <p className="text-sm">No expenses yet</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {recent.map((t) => (
                  <div key={t.id} className="flex items-center justify-between py-2.5 gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${t.type === 'expense' ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{t.description}</p>
                        <p className="text-xs text-muted-foreground">{t.category} · {formatDate(t.date)}</p>
                      </div>
                    </div>
                    <span className={`text-sm font-semibold shrink-0 ${t.type === 'expense' ? 'text-rose-500' : 'text-emerald-500'}`}>
                      {t.type === 'expense' ? '−' : '+'}{formatCurrency(t.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {([
              ['Add Credit Card', 'credit-cards'],
              ['Add Account',     'accounts'],
              ['Add Expense',     'expenses'],
              ['Add Bill',        'bills'],
              ['Add Income',      'income'],
            ] as [string, ActiveSection][]).map(([label, section]) => (
              <Button key={label} variant="outline" size="sm" onClick={() => onNavigate(section)}>
                <Plus className="w-3.5 h-3.5 mr-1.5" />
                {label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
