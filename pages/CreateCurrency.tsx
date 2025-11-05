

import React, { useState, useContext, useEffect, useMemo } from 'react';
import { CompanyDataContext } from '../context/CompanyDataContext';
import type { Currency } from '../types';
import Input from '../components/Input';
import Button from '../components/Button';
import { SaveIcon, TrashIcon, EditIcon, SearchIcon } from '../components/Icon';
import { useNotifications } from '../context/NotificationContext';
import { useModal } from '../context/ModalContext';
import ConfirmationDialog from '../components/ConfirmationDialog';

const CreateCurrency: React.FC = () => {
  const context = useContext(CompanyDataContext);
  const { addNotification } = useNotifications();
  const { showModal, hideModal } = useModal();

  const initialCurrencyState: Omit<Currency, 'id'> = { name: '', symbol: '', code: '' };

  const [currencyDetails, setCurrencyDetails] = useState<Omit<Currency, 'id'>>(initialCurrencyState);
  const [editingCurrency, setEditingCurrency] = useState<Currency | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (editingCurrency) {
      setCurrencyDetails(editingCurrency);
    } else {
      setCurrencyDetails(initialCurrencyState);
    }
  }, [editingCurrency]);

  if (!context || !context.companyData) return null;
  const { companyData, addCurrency, editCurrency, deleteCurrency } = context;

  const filteredCurrencies = useMemo(() => {
    if (!companyData?.currencies) return [];
    if (!searchTerm) return companyData.currencies;
    return companyData.currencies.filter(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.code.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [companyData?.currencies, searchTerm]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCurrencyDetails(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currencyDetails.name || !currencyDetails.symbol || !currencyDetails.code) {
      addNotification('All fields are required.', 'error');
      return;
    }

    let success = false;
    if (editingCurrency) {
      success = editCurrency(editingCurrency.id, currencyDetails);
    } else {
      success = !!addCurrency(currencyDetails);
    }
    
    if (success) {
      setEditingCurrency(null);
    }
  };
  
  const handleEdit = (currency: Currency) => {
    setEditingCurrency(currency);
    window.scrollTo(0, 0);
  };
  
  const cancelEdit = () => {
    setEditingCurrency(null);
  };

  const handleDelete = (currency: Currency) => {
    showModal(
      <ConfirmationDialog
        title="Delete Currency"
        message={`Are you sure you want to delete "${currency.name}"?`}
        onConfirm={() => {
          if (editingCurrency?.id === currency.id) cancelEdit();
          deleteCurrency(currency.id);
          hideModal();
        }}
        onCancel={hideModal}
        confirmText="Delete"
        confirmVariant="danger"
      />
    );
  };

  return (
    <div className="container mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-6">{editingCurrency ? 'Edit Currency' : 'Create Currency'}</h1>
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 space-y-6">
            <Input label="Currency Name" id="name" name="name" value={currencyDetails.name} onChange={handleChange} required placeholder="e.g. US Dollar" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input label="Symbol" id="symbol" name="symbol" value={currencyDetails.symbol} onChange={handleChange} required placeholder="e.g. $" />
                <Input label="Code" id="code" name="code" value={currencyDetails.code} onChange={handleChange} required placeholder="e.g. USD" />
            </div>
            <div className="flex justify-end items-center pt-4 gap-4">
                {editingCurrency && <Button type="button" variant="secondary" onClick={cancelEdit}>Cancel</Button>}
                <Button type="submit"><SaveIcon className="w-5 h-5 mr-2" />{editingCurrency ? 'Update Currency' : 'Save Currency'}</Button>
            </div>
        </form>
      </div>
      <div className="lg:col-span-1">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-6">Existing Currencies</h2>
        <div className="relative mb-4">
            <Input label="" id="search-currency" type="text" placeholder="Search..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="!pl-10 w-full" />
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        </div>
        <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 max-h-[55vh] overflow-y-auto">
            {filteredCurrencies && filteredCurrencies.length > 0 ? (
                <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                    {filteredCurrencies.map(currency => (
                        <li key={currency.id} className="py-3 flex justify-between items-center">
                            <div>
                                <p className="font-semibold text-slate-800 dark:text-slate-200">{currency.name} ({currency.code})</p>
                                <p className="text-lg text-slate-500 dark:text-slate-400">{currency.symbol}</p>
                            </div>
                            <div className="flex items-center gap-1">
                                <button onClick={() => handleEdit(currency)} title="Edit" className="p-2 rounded-md text-slate-500 dark:text-slate-400 hover:text-sky-500"><EditIcon className="w-5 h-5" /></button>
                                <button onClick={() => handleDelete(currency)} title="Delete" className="p-2 rounded-md text-slate-500 dark:text-slate-400 hover:text-red-500"><TrashIcon className="w-5 h-5" /></button>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : <p className="text-center text-slate-500 py-4">No currencies found.</p>}
        </div>
      </div>
    </div>
  );
};

export default CreateCurrency;