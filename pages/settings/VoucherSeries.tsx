
import React, { useState, useContext } from 'react';
import { CompanyDataContext } from '../../context/CompanyDataContext';
import { VoucherSeriesConfig, VOUCHER_TYPES } from '../../types';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Button from '../../components/Button';
import { SaveIcon } from '../../components/Icon';

const VoucherSeriesEditor: React.FC<{ series: VoucherSeriesConfig; onChange: (updatedSeries: VoucherSeriesConfig) => void; }> = ({ series, onChange }) => {
    const periodicityOptions = [
        { value: 'Yearly', label: 'Restarts Yearly' },
        { value: 'Monthly', label: 'Restarts Monthly' },
        { value: 'Never', label: 'Continuous' },
    ];
    
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-700">
            <div className="lg:col-span-1">
                <Input label="Prefix" value={series.prefix} onChange={e => onChange({ ...series, prefix: e.target.value })} />
            </div>
            <div className="lg:col-span-1">
                <Input label="Start No." type="number" value={series.startNumber} onChange={e => onChange({ ...series, startNumber: parseInt(e.target.value, 10) || 1 })} />
            </div>
             <div className="lg:col-span-1">
                <Input label="Width" type="number" min="1" max="10" value={series.width} onChange={e => onChange({ ...series, width: parseInt(e.target.value, 10) || 4 })} />
            </div>
            <div className="lg:col-span-1">
                <Input label="Suffix" value={series.suffix} onChange={e => onChange({ ...series, suffix: e.target.value })} />
            </div>
            <div className="lg:col-span-1">
                 <Select label="Periodicity" id={`periodicity-${series.voucherType}`} value={series.periodicity} onChange={val => onChange({ ...series, periodicity: val as any })} options={periodicityOptions} />
            </div>
        </div>
    );
};

const VoucherSeries: React.FC = () => {
    const context = useContext(CompanyDataContext);
    if (!context || !context.companyData) return null;

    const { companyData, updateVoucherSeries } = context;
    const [series, setSeries] = useState<VoucherSeriesConfig[]>(companyData.voucherSeries);
    
    const handleSeriesChange = (updatedSeries: VoucherSeriesConfig) => {
        setSeries(prev => prev.map(s => s.voucherType === updatedSeries.voucherType ? updatedSeries : s));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateVoucherSeries(series);
    };

    return (
         <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Voucher Numbering Series</h2>
            <form className="space-y-8" onSubmit={handleSubmit}>
                {VOUCHER_TYPES.map(type => {
                    const currentSeries = series.find(s => s.voucherType === type);
                    if(!currentSeries) return null;
                    
                    return (
                        <div key={type}>
                            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">{type} Series</h3>
                            <VoucherSeriesEditor series={currentSeries} onChange={handleSeriesChange} />
                        </div>
                    )
                })}

                 <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-700">
                    <Button type="submit">
                        <SaveIcon className="w-5 h-5 mr-2" />
                        Save All Series
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default VoucherSeries;