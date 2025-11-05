

import React, { useState, useContext, useEffect, useMemo } from 'react';
import { CompanyDataContext } from '../context/CompanyDataContext';
import type { CostCentre } from '../types';
import Input from '../components/Input';
import Button from '../components/Button';
import { SaveIcon, TrashIcon, EditIcon, SearchIcon } from '../components/Icon';
import { useNotifications } from '../context/NotificationContext';
import { useModal } from '../context/ModalContext';
import ConfirmationDialog from '../components/ConfirmationDialog';

const CreateCostCentre: React.FC = () => {
  const context = useContext(CompanyDataContext);
  const { addNotification } = useNotifications();
  const { showModal, hideModal } = useModal();

  const initialCostCentreState: Omit<CostCentre, 'id'> = { name: '' };

  const [costCentreDetails, setCostCentreDetails] = useState(initialCostCentreState);
  const [editingCostCentre, setEditingCostCentre] = useState<CostCentre | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (editingCostCentre) {
      setCostCentreDetails(editingCostCentre);
    } else {
      setCostCentreDetails(initialCostCentreState);
    }
  }, [editingCostCentre]);

  if (!context || !context.companyData) return null;
  const { companyData, addCostCentre, editCostCentre, deleteCostCentre } = context;

  const filteredCostCentres = useMemo(() => {
    if (!companyData?.costCentres) return [];
    if (!searchTerm) return companyData.costCentres;
    return companyData.costCentres.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [companyData?.costCentres, searchTerm]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCostCentreDetails({ name: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!costCentreDetails.name) {
      addNotification('Cost Centre Name is required.', 'error');
      return;
    }

    let success = false;
    if (editingCostCentre) {
      success = editCostCentre(editingCostCentre.id, costCentreDetails);
    } else {
      success = !!addCostCentre(costCentreDetails);
    }
    
    if (success) {
      setEditingCostCentre(null);
    }
  };
  
  const handleEdit = (costCentre: CostCentre) => {
    setEditingCostCentre(costCentre);
    window.scrollTo(0, 0);
  };
  
  const cancelEdit = () => {
    setEditingCostCentre(null);
  };

  const handleDelete = (costCentre: CostCentre) => {
    showModal(
      <ConfirmationDialog
        title="Delete Cost Centre"
        message={`Are you sure you want to delete "${costCentre.name}"?`}
        onConfirm={() => {
          if (editingCostCentre?.id === costCentre.id) cancelEdit();
          deleteCostCentre(costCentre.id);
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
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-6">{editingCostCentre ? 'Edit Cost Centre' : 'Create Cost Centre'}</h1>
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 space-y-6">
            <Input label="Cost Centre Name" id="name" name="name" value={costCentreDetails.name} onChange={handleChange} required />
            <div className="flex justify-end items-center pt-4 gap-4">
                {editingCostCentre && <Button type="button" variant="secondary" onClick={cancelEdit}>Cancel</Button>}
                <Button type="submit"><SaveIcon className="w-5 h-5 mr-2" />{editingCostCentre ? 'Update Cost Centre' : 'Save Cost Centre'}</Button>
            </div>
        </form>
      </div>
      <div className="lg:col-span-1">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-6">Existing Cost Centres</h2>
        <div className="relative mb-4">
            <Input label="" id="search-cost-centre" type="text" placeholder="Search..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="!pl-10 w-full" />
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        </div>
        <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 max-h-[55vh] overflow-y-auto">
            {filteredCostCentres && filteredCostCentres.length > 0 ? (
                <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                    {filteredCostCentres.map(cc => (
                        <li key={cc.id} className="py-3 flex justify-between items-center">
                            <p className="font-semibold text-slate-800 dark:text-slate-200">{cc.name}</p>
                            <div className="flex items-center gap-1">
                                <button onClick={() => handleEdit(cc)} title="Edit" className="p-2 rounded-md text-slate-500 dark:text-slate-400 hover:text-sky-500"><EditIcon className="w-5 h-5" /></button>
                                <button onClick={() => handleDelete(cc)} title="Delete" className="p-2 rounded-md text-slate-500 dark:text-slate-400 hover:text-red-500"><TrashIcon className="w-5 h-5" /></button>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : <p className="text-center text-slate-500 py-4">No cost centres found.</p>}
        </div>
      </div>
    </div>
  );
};

export default CreateCostCentre;