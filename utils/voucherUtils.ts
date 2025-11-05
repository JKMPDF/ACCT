import type { Voucher, VoucherSeriesConfig } from '../types';

/**
 * Generates the next voucher number based on the series configuration.
 * @param existingVouchers All vouchers in the company data.
 * @param seriesConfig The configuration for the specific voucher type.
 * @param date The date of the new voucher, used for periodicity.
 * @returns The next voucher number as a string.
 */
export const generateNextVoucherNumber = (
  existingVouchers: Voucher[],
  seriesConfig: VoucherSeriesConfig,
  date: string
): string => {
  const { voucherType, prefix, suffix, startNumber, width, periodicity } = seriesConfig;
  const newVoucherDate = new Date(date);

  let relevantVouchers = existingVouchers.filter(v => v.type === voucherType);

  if (periodicity === 'Yearly') {
    const currentFiscalYearStartMonth = 3; // April
    const fiscalYear = newVoucherDate.getMonth() >= currentFiscalYearStartMonth
      ? newVoucherDate.getFullYear()
      : newVoucherDate.getFullYear() - 1;
    
    relevantVouchers = relevantVouchers.filter(v => {
      const vDate = new Date(v.date);
      const vFiscalYear = vDate.getMonth() >= currentFiscalYearStartMonth
        ? vDate.getFullYear()
        : vDate.getFullYear() - 1;
      return vFiscalYear === fiscalYear;
    });
  } else if (periodicity === 'Monthly') {
    relevantVouchers = relevantVouchers.filter(v => {
      const vDate = new Date(v.date);
      return vDate.getFullYear() === newVoucherDate.getFullYear() && vDate.getMonth() === newVoucherDate.getMonth();
    });
  }

  const extractNumber = (voucherNo: string): number => {
    const prefixToRemove = prefix || '';
    const suffixToRemove = suffix || '';
    
    let numStr = voucherNo;
    if (prefixToRemove && numStr.startsWith(prefixToRemove)) {
      numStr = numStr.substring(prefixToRemove.length);
    }
    if (suffixToRemove && numStr.endsWith(suffixToRemove)) {
      numStr = numStr.substring(0, numStr.length - suffixToRemove.length);
    }
    
    const num = parseInt(numStr, 10);
    return isNaN(num) ? 0 : num;
  };

  const maxNo = relevantVouchers.length > 0
    ? Math.max(...relevantVouchers.map(v => extractNumber(v.voucherNo)))
    : 0;
  
  const nextNumber = maxNo >= startNumber ? maxNo + 1 : startNumber;

  const paddedNumber = String(nextNumber).padStart(width, '0');
  
  return `${prefix}${paddedNumber}${suffix}`;
};
