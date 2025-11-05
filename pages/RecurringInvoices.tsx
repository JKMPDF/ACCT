


import React, { useState, useContext, useMemo } from 'react';
import { CompanyDataContext } from '../context/CompanyDataContext';
import { RecurringInvoice, InvoiceItem as TInvoiceItem, StockItem } from '../types';
import Input from '../components/Input';
import Button from '../components/Button';
import Select from '../components/Select';
import { SaveIcon, TrashIcon, EditIcon, CreateIcon, SearchIcon } from '../components/Icon';
import { useNotifications } from '../context/NotificationContext';
import { useModal } from '../context/ModalContext';
import ConfirmationDialog from '../components/ConfirmationDialog';
import { formatDate } from '../utils/exportUtils';
import Textarea from '../components/Textarea';

interface InvoiceItem extends TInvoiceItem {
    id: string;
}

const RecurringInvoices: React.FC = () => {
    const context = useContext(CompanyDataContext);
    const { addNotification } = useNotifications();
    const { showModal, hideModal } = useModal();
    
    if (!context || !context.companyData) return null;
    const { companyData, addRecurringInvoice, editRecurringInvoice, deleteRecurringInvoice } = context;
    const { recurringInvoices, ledgers, stockItems } = companyData;
    
    // FIX: Remove explicit typing to allow for local 'id' property on items
    const initialFormState = {
        partyLedgerId: '', mainLedgerId: '', items: [{ id: `item_${Date.now()}`, stockItemId: '', quantity: 1, rate: 0 }],
        frequency: 'Monthly' as 'Daily' | 'Weekly' | 'Monthly' | 'Yearly', startDate: new Date().toISOString().split('T')[0], narration: '', transactionType: 'Intra-State' as 'Intra-State' | 'Inter-State',
    };

    const [formState, setFormState] = useState(initialFormState);
    const [editingTemplate, setEditingTemplate] = useState<RecurringInvoice | null>(null);

    const partyLedgerOptions = useMemo(() => ledgers.filter(l => l.group === 'Sundry Debtors').map(l => ({ value: l.id, label: l.name })), [ledgers]);
    const mainLedgerOptions = useMemo(() => ledgers.filter(l => l.group === 'Sales Accounts').map(l => ({ value: l.id, label: l.name })), [ledgers]);
    const stockItemOptions = useMemo(() => stockItems.map(s => ({ value: s.id, label: s.name })), [stockItems]);

    const handleFormChange = (field: keyof typeof initialFormState, value: any) => {
        setFormState(prev => ({ ...prev, [field]: value }));
    };

    const handleItemChange = (index: number, field: keyof InvoiceItem, value: any) => {
        const newItems = [...(formState.items as InvoiceItem[])];
        (newItems[index] as any)[field] = value;
        handleFormChange('items', newItems);
    };

    const addItemRow = () => handleFormChange('items', [...formState.items, { id: `item_${Date.now()}`, stockItemId: '', quantity: 1, rate: 0 }]);
    const removeItemRow = (index: number) => handleFormChange('items', (formState.items as InvoiceItem[]).filter((_, i) => i !== index));

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const nextDueDate = formState.startDate; // First due date is the start date
        
        // FIX: Strip temporary 'id' from items before saving.
        const itemsToSave = (formState.items as InvoiceItem[]).map(({ id, ...rest }) => rest);
        const templateData = { ...formState, items: itemsToSave, nextDueDate };
        
        let success = false;
        if (editingTemplate) {
            success = editRecurringInvoice(editingTemplate.id, templateData);
        } else {
            success = !!addRecurringInvoice(templateData);
        }
        
        if (success) {
            setEditingTemplate(null);
            setFormState(initialFormState);
        }
    };

    const handleEdit = (template: RecurringInvoice) => {
        setEditingTemplate(template);
        setFormState({ ...template, items: template.items.map(i => ({...i, id: `item_${Math.random()}`})) });
        window.scrollTo(0, 0);
    };

    const cancelEdit = () => {
        setEditingTemplate(null);
        setFormState(initialFormState);
    };
    
    const handleDelete = (template: RecurringInvoice) => {
        showModal(
            <ConfirmationDialog
                title="Delete Template"
                message="Are you sure you want to delete this recurring invoice template?"
                onConfirm={() => {
                    if (editingTemplate?.id === template.id) cancelEdit();
                    deleteRecurringInvoice(template.id);
                    hideModal();
                }}
                onCancel={hideModal}
                confirmVariant="danger"
            />
        );
    };
    
    const frequencyOptions = [{value: 'Daily', label: 'Daily'}, {value: 'Weekly', label: 'Weekly'}, {value: 'Monthly', label: 'Monthly'}, {value: 'Yearly', label: 'Yearly'}];
    const transactionTypeOptions = [{value: 'Intra-State', label: 'Intra-State'}, {value: 'Inter-State', label: 'Inter-State'}];

    return (
        <div className="container mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-6">{editingTemplate ? 'Edit Template' : 'Create Recurring Invoice Template'}</h1>
                <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Select label="Party" id="party" value={formState.partyLedgerId} onChange={val => handleFormChange('partyLedgerId', val)} options={[{value:'', label: 'Select Party'}, ...partyLedgerOptions]} required />
                        <Select label="Sales Ledger" id="sales-ledger" value={formState.mainLedgerId} onChange={val => handleFormChange('mainLedgerId', val)} options={[{value:'', label: 'Select Sales Ledger'}, ...mainLedgerOptions]} required />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">Items</h3>
                        <div className="space-y-2">
                           {(formState.items as InvoiceItem[]).map((item, index) => (
                               <div key={item.id} className="grid grid-cols-12 gap-2 items-start">
                                   <div className="col-span-6"><Select label="" id={`item-name-${index}`} value={item.stockItemId} onChange={val => handleItemChange(index, 'stockItemId', val)} options={[{value:'', label:'Select Item'}, ...stockItemOptions]} /></div>
                                   <div className="col-span-2"><Input label="" id={`item-qty-${index}`} type="number" value={item.quantity} onChange={e => handleItemChange(index, 'quantity', parseFloat(e.target.value) || 0)} /></div>
                                   <div className="col-span-3"><Input label="" id={`item-rate-${index}`} type="number" value={item.rate} onChange={e => handleItemChange(index, 'rate', parseFloat(e.target.value) || 0)} /></div>
                                   <div className="col-span-1 mt-1"><Button type="button" variant="danger" onClick={() => removeItemRow(index)} className="!p-2"><TrashIcon className="w-5 h-5"/></Button></div>
                               </div>
                           ))}
                           <Button type="button" variant="secondary" onClick={addItemRow}><CreateIcon className="w-4 h-4 mr-1"/>Add Item</Button>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Select label="Frequency" id="frequency" value={formState.frequency} onChange={val => handleFormChange('frequency', val)} options={frequencyOptions} required />
                        <Input label="Start Date" id="startDate" type="date" value={formState.startDate} onChange={e => handleFormChange('startDate', e.target.value)} required />
                        <Select label="Transaction Type" id="transactionType" value={formState.transactionType} onChange={val => handleFormChange('transactionType', val)} options={transactionTypeOptions} />
                    </div>
                     <Textarea label="Narration" id="narration" value={formState.narration} onChange={e => handleFormChange('narration', e.target.value)} />

                    <div className="flex justify-end items-center pt-4 gap-4">
                        {editingTemplate && <Button type="button" variant="secondary" onClick={cancelEdit}>Cancel</Button>}
                        <Button type="submit"><SaveIcon className="w-5 h-5 mr-2" />{editingTemplate ? 'Update Template' : 'Save Template'}</Button>
                    </div>
                </form>
            </div>
            <div className="lg:col-span-1">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-6">Existing Templates</h2>
                <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 max-h-[70vh] overflow-y-auto">
                    {recurringInvoices.length > 0 ? (
                        <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                            {recurringInvoices.map(t => (
                                <li key={t.id} className="py-3">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-semibold text-slate-800 dark:text-slate-200">{ledgers.find(l => l.id === t.partyLedgerId)?.name}</p>
                                            <p className="text-sm text-slate-500 dark:text-slate-400">Next Due: {formatDate(t.nextDueDate)} | {t.frequency}</p>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button onClick={() => handleEdit(t)} title="Edit" className="p-2 rounded-md text-slate-500 dark:text-slate-400 hover:text-sky-500"><EditIcon className="w-5 h-5"/></button>
                                            <button onClick={() => handleDelete(t)} title="Delete" className="p-2 rounded-md text-slate-500 dark:text-slate-400 hover:text-red-500"><TrashIcon className="w-5 h-5"/></button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : <p className="text-center text-slate-500 py-4">No templates created yet.</p>}
                </div>
            </div>
        </div>
    );
};

export default RecurringInvoices;
