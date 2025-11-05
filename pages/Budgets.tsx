


import React, { useState, useContext, useMemo } from 'react';
import { CompanyDataContext } from '../context/CompanyDataContext';
import { useDateRange } from '../context/DateRangeContext';
import { Budget } from '../types';
import Input from '../components/Input';
import Button from '../components/Button';
import Select from '../components/Select';
import { SaveIcon, TrashIcon, EditIcon } from '../components/Icon';
import { useNotifications } from '../context/NotificationContext';
import { useModal } from '../context/ModalContext';
import ConfirmationDialog from '../components/ConfirmationDialog';
import { GROUP_TYPES } from '../utils/accounting';

const Budgets: React.FC = () => {
    const context = useContext(CompanyDataContext);
    const { availableFYs } = useDateRange();
    const { addNotification } = useNotifications();
    const { showModal, hideModal } = useModal();
    
    if (!context || !context.companyData) return null;
    const { companyData, addBudget, editBudget, deleteBudget } = context;
    const { budgets, ledgers } = companyData;

    const initialFormState: Omit<Budget, 'id'> = {
        ledgerId: '', period: 'Yearly', year: availableFYs[0]?.value || '', monthlyAmounts: Array(12).fill(0),
    };

    const [formState, setFormState] = useState(initialFormState);
    const [yearlyAmount, setYearlyAmount] = useState<number | string>('');
    const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

    const budgetLedgerOptions = useMemo(() => ledgers.filter(l => [...GROUP_TYPES.INCOME, ...GROUP_TYPES.EXPENSE].includes(l.group)).map(l => ({ value: l.id, label: l.name })), [ledgers]);

    const handleFormChange = (field: keyof typeof initialFormState, value: any) => {
        setFormState(prev => ({ ...prev, [field]: value }));
    };

    const handleMonthlyAmountChange = (monthIndex: number, value: string) => {
        const newAmounts = [...formState.monthlyAmounts];
        newAmounts[monthIndex] = parseFloat(value) || 0;
        handleFormChange('monthlyAmounts', newAmounts);
    };

    const handleYearlyAmountChange = (value: string) => {
        setYearlyAmount(value);
        const yearly = parseFloat(value) || 0;
        const monthly = yearly > 0 ? yearly / 12 : 0;
        handleFormChange('monthlyAmounts', Array(12).fill(monthly));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        let success = false;
        if (editingBudget) {
            success = editBudget(editingBudget.id, formState);
        } else {
            success = !!addBudget(formState);
        }
        
        if (success) {
            setEditingBudget(null);
            setFormState(initialFormState);
            setYearlyAmount('');
        }
    };

    const handleEdit = (budget: Budget) => {
        setEditingBudget(budget);
        setFormState(budget);
        if (budget.period === 'Yearly') {
            setYearlyAmount(budget.monthlyAmounts.reduce((a, b) => a + b, 0));
        }
        window.scrollTo(0, 0);
    };

    const cancelEdit = () => {
        setEditingBudget(null);
        setFormState(initialFormState);
        setYearlyAmount('');
    };
    
    const handleDelete = (budget: Budget) => {
        showModal(<ConfirmationDialog title="Delete Budget" message="Are you sure?" onConfirm={() => { if (editingBudget?.id === budget.id) cancelEdit(); deleteBudget(budget.id); hideModal(); }} onCancel={hideModal} confirmVariant="danger"/>);
    };
    
    const periodOptions = [{value: 'Yearly', label: 'Yearly'}, {value: 'Monthly', label: 'Monthly'}];
    const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

    return (
        <div className="container mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-6">{editingBudget ? 'Edit Budget' : 'Create Budget'}</h1>
                <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Select label="Ledger" id="ledger" value={formState.ledgerId} onChange={val => handleFormChange('ledgerId', val)} options={[{value:'', label: 'Select Ledger'}, ...budgetLedgerOptions]} required />
                        <Select label="For F.Y." id="year" value={formState.year} onChange={val => handleFormChange('year', val)} options={availableFYs} required />
                    </div>
                     <Select label="Period" id="period" value={formState.period} onChange={val => handleFormChange('period', val)} options={periodOptions} />
                    {formState.period === 'Yearly' ? (
                        <Input label="Annual Budget Amount" type="number" value={yearlyAmount} onChange={e => handleYearlyAmountChange(e.target.value)} />
                    ) : (
                        <div>
                            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">Monthly Amounts</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {MONTHS.map((month, index) => (
                                    <Input key={month} label={month} type="number" value={formState.monthlyAmounts[index]} onChange={e => handleMonthlyAmountChange(index, e.target.value)} />
                                ))}
                            </div>
                        </div>
                    )}
                    <div className="flex justify-end items-center pt-4 gap-4">
                        {editingBudget && <Button type="button" variant="secondary" onClick={cancelEdit}>Cancel</Button>}
                        <Button type="submit"><SaveIcon className="w-5 h-5 mr-2" />{editingBudget ? 'Update Budget' : 'Save Budget'}</Button>
                    </div>
                </form>
            </div>
            <div className="lg:col-span-1">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-6">Existing Budgets</h2>
                <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 max-h-[70vh] overflow-y-auto">
                    {budgets.length > 0 ? (
                        <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                            {budgets.map(b => (
                                <li key={b.id} className="py-3">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-semibold text-slate-800 dark:text-slate-200">{ledgers.find(l => l.id === b.ledgerId)?.name}</p>
                                            <p className="text-sm text-slate-500 dark:text-slate-400">F.Y. {b.year} | {b.period}</p>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button onClick={() => handleEdit(b)} title="Edit" className="p-2 rounded-md text-slate-500 dark:text-slate-400 hover:text-sky-500"><EditIcon className="w-5 h-5"/></button>
                                            <button onClick={() => handleDelete(b)} title="Delete" className="p-2 rounded-md text-slate-500 dark:text-slate-400 hover:text-red-500"><TrashIcon className="w-5 h-5"/></button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : <p className="text-center text-slate-500 py-4">No budgets created yet.</p>}
                </div>
            </div>
        </div>
    );
};

export default Budgets;