


import React, { useContext, useState } from 'react';
import { CompanyDataContext } from '../../context/CompanyDataContext';
import { UserIcon, SaveIcon, EditIcon, TrashIcon, CreateIcon } from '../../components/Icon';
import type { User } from '../../types';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { useModal } from '../../context/ModalContext';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import { useNotifications } from '../../context/NotificationContext';

const UserManagement: React.FC = () => {
    const context = useContext(CompanyDataContext);
    if (!context || !context.companyData) return null;
    
    const { companyData, activeUser, setActiveUser, addUser, editUser, deleteUser } = context;
    const { users } = companyData;
    const { showModal, hideModal } = useModal();
    const { addNotification } = useNotifications();

    const [newUserName, setNewUserName] = useState('');
    const [editingUser, setEditingUser] = useState<{ id: string; name: string } | null>(null);

    const handleAddUser = () => {
        if (!newUserName.trim()) {
            addNotification('User name cannot be empty.', 'error');
            return;
        }
        addUser({ name: newUserName });
        setNewUserName('');
    };
    
    const handleUpdateUser = () => {
        if (!editingUser || !editingUser.name.trim()) {
            addNotification('User name cannot be empty.', 'error');
            return;
        }
        editUser(editingUser.id, { name: editingUser.name });
        setEditingUser(null);
    };

    const handleDeleteUser = (user: { id: string, name: string }) => {
        if (users.length <= 1) {
            addNotification('Cannot delete the last user.', 'error');
            return;
        }
        showModal(
            <ConfirmationDialog
                title="Delete User"
                message={`Are you sure you want to delete user "${user.name}"?`}
                onConfirm={() => {
                    if (activeUser?.id === user.id) {
                        setActiveUser(users.find(u => u.id !== user.id) || null);
                    }
                    deleteUser(user.id);
                    hideModal();
                }}
                onCancel={hideModal}
                confirmVariant="danger"
            />
        );
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">User Management</h2>

             <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-700">
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Add New User</h3>
                <div className="flex gap-2">
                    <Input label="" id="new-user-name" placeholder="Enter user name" value={newUserName} onChange={e => setNewUserName(e.target.value)} />
                    <Button onClick={handleAddUser}><CreateIcon className="w-5 h-5 mr-2" />Add User</Button>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-3">Manage Users</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Select the active user for audit trail purposes. All actions will be logged under this user's name.</p>
                <div className="space-y-3">
                    {users.map(user => (
                        <div key={user.id} className="flex items-center p-3 bg-slate-100 dark:bg-slate-700/50 rounded-md gap-4">
                            <input
                                type="radio"
                                id={`user-${user.id}`}
                                name="activeUser"
                                value={user.id}
                                checked={activeUser?.id === user.id}
                                onChange={() => setActiveUser(user)}
                                className="h-5 w-5 text-sky-600 focus:ring-sky-500 border-slate-400"
                            />
                            <div className="flex-grow">
                                {editingUser?.id === user.id ? (
                                    <Input label="" id="edit-user-name" value={editingUser.name} onChange={e => setEditingUser({ ...editingUser, name: e.target.value })} />
                                ) : (
                                    <label htmlFor={`user-${user.id}`} className="font-medium text-slate-800 dark:text-slate-200 cursor-pointer">{user.name}</label>
                                )}
                            </div>
                            <div className="flex items-center gap-1">
                                {editingUser?.id === user.id ? (
                                     <Button onClick={handleUpdateUser} variant="secondary" className="!p-2"><SaveIcon className="w-5 h-5"/></Button>
                                ) : (
                                    <Button onClick={() => setEditingUser(user)} variant="secondary" className="!p-2"><EditIcon className="w-5 h-5"/></Button>
                                )}
                                <Button onClick={() => handleDeleteUser(user)} variant="danger" className="!p-2" disabled={users.length <= 1}><TrashIcon className="w-5 h-5"/></Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default UserManagement;