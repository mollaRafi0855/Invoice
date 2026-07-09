/**
 * Utilities
 * Helpers for math, formatting, and generating IDs
 */

 // Generate a unique ID (UUID v4 approximation)
 export function generateId() {
     return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
         var r = Math.random() * 16 | 0,
             v = c == 'x' ? r : (r & 0x3 | 0x8);
         return v.toString(16);
     });
 }
 
 // Format currency based on store settings
 export function formatCurrency(amount, currencySymbol = '$') {
     // Ensures amount is a number and formats to 2 decimal places
     const numericAmount = parseFloat(amount) || 0;
     return `${currencySymbol}${numericAmount.toFixed(2)}`;
 }
 
 // Format date
 export function formatDate(dateString) {
     if (!dateString) return '';
     const d = new Date(dateString);
     // Defaulting to YYYY-MM-DD for simplicity, can be expanded based on settings
     const year = d.getFullYear();
     const month = String(d.getMonth() + 1).padStart(2, '0');
     const day = String(d.getDate()).padStart(2, '0');
     return `${year}-${month}-${day}`;
 }
 
 // Calculate Invoice Totals
 export function calculateInvoiceTotals(items, defaultTax = 0, defaultDiscount = 0, shipping = 0, extraCharges = 0) {
     let subtotal = 0;
     let totalTax = 0;
     let totalDiscount = 0;
 
     items.forEach(item => {
         const qty = parseFloat(item.quantity) || 0;
         const price = parseFloat(item.price) || 0;
         const taxRate = parseFloat(item.tax) || 0;
         const discountRate = parseFloat(item.discount) || 0;
         
         const lineTotal = qty * price;
         const lineDiscount = lineTotal * (discountRate / 100);
         const lineAfterDiscount = lineTotal - lineDiscount;
         const lineTax = lineAfterDiscount * (taxRate / 100);
         
         subtotal += lineTotal;
         totalDiscount += lineDiscount;
         totalTax += lineTax;
     });
 
     // Add global discount if needed (can be % or flat, assuming % for now)
     const globalDiscountAmt = (subtotal - totalDiscount) * (defaultDiscount / 100);
     totalDiscount += globalDiscountAmt;
 
     // Add global tax
     const taxableAmount = subtotal - totalDiscount;
     const globalTaxAmt = taxableAmount * (defaultTax / 100);
     totalTax += globalTaxAmt;
 
     const grandTotal = (subtotal - totalDiscount) + totalTax + parseFloat(shipping || 0) + parseFloat(extraCharges || 0);
 
     return {
         subtotal,
         totalTax,
         totalDiscount,
         shipping: parseFloat(shipping || 0),
         extraCharges: parseFloat(extraCharges || 0),
         grandTotal
     };
 }
