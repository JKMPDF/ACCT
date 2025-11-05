

import React, { useState, useContext, useMemo } from 'react';
import { CompanyDataContext } from '../context/CompanyDataContext';
import { useDateRange } from '../context/DateRangeContext';
import { calculateLedgerBalancesForPeriod } from '../utils/accounting';
import Select from '../components/Select';

const BudgetVarianceReport: React.FC = () => {
    const { companyData } = useContext(CompanyDataContext)!;
    const { startDate, endDate } = useDateRange();
    const { budgets, ledgers, vouchers } = companyData!;
    
    const [selectedBudgetId, setSelectedBudgetId] = useState('');
    
    const budgetOptions = useMemo(() => budgets.map(b => ({ value: b.id, label: `${ledgers.find(l => l.id === b.ledgerId)?.name} (F.Y. ${b.year})` })), [budgets, ledgers]);

    const reportData = useMemo(() => {
        if (!selectedBudgetId) return null;
        
        const budget = budgets.find(b => b.id === selectedBudgetId);
        if (!budget) return null;

        const { transactions } = calculateLedgerBalancesForPeriod(ledgers, vouchers, startDate, endDate);
        const actualAmount = Math.abs(transactions.get(budget.ledgerId) || 0);
        
        const budgetTotal = budget.monthlyAmounts.reduce((sum, amount) => sum + amount, 0);
        const variance = actualAmount - budgetTotal;
        const variancePercent = budgetTotal > 0 ? (variance / budgetTotal) * 100 : (actualAmount > 0 ? 100 : 0);
        
        return {
            ledgerName: ledgers.find(l => l.id === budget.ledgerId)?.name,
            budgeted: budgetTotal,
            actual: actualAmount,
            variance: variance,
            variancePercent: variancePercent
        };
    }, [selectedBudgetId, budgets, ledgers, vouchers, startDate, endDate]);

    return (
        <div className="container mx-auto">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-6">Budget Variance Report</h1>
             <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 mb-8 max-w-lg">
                <Select label="Select Budget" id="budget-select" value={selectedBudgetId} onChange={setSelectedBudgetId} options={[{value: '', label: 'Select a budget to view report'}, ...budgetOptions]} />
            </div>
            
            {reportData && (
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden border border-slate-200 dark:border-slate-700">
                     <div className="p-4"><h2 className="text-xl font-bold text-sky-500 dark:text-sky-400">Variance for: {reportData.ledgerName}</h2></div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="text-left text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-900/50">
                                <tr>
                                    <th className="p-3 font-medium">Particulars</th>
                                    <th className="p-3 font-medium text-right">Budgeted Amount</th>
                                    <th className="p-3 font-medium text-right">Actual Amount</th>
                                    <th className="p-3 font-medium text-right">Variance</th>
                                    <th className="p-3 font-medium text-right">Variance (%)</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="border-b border-slate-200 dark:border-slate-700/50">
                                    <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">{reportData.ledgerName}</td>
                                    <td className="p-3 text-right font-mono">{reportData.budgeted.toFixed(2)}</td>
                                    <td className="p-3 text-right font-mono">{reportData.actual.toFixed(2)}</td>
                                    <td className={`p-3 text-right font-mono font-semibold ${reportData.variance > 0 ? 'text-red-500' : 'text-green-500'}`}>{reportData.variance.toFixed(2)}</td>
                                    <td className={`p-3 text-right font-mono font-semibold ${reportData.variance > 0 ? 'text-red-500' : 'text-green-500'}`}>{reportData.variancePercent.toFixed(2)}%</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BudgetVarianceReport;