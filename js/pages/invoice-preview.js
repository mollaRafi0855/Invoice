import { store } from '../store.js';
import { calculateInvoiceTotals, formatCurrency, formatDate } from '../utils.js';

export function renderInvoicePreview(container, params) {
    if (!params || !params.id) {
        container.innerHTML = '<div class="error">Invoice ID missing.</div>';
        return;
    }

    const invoice = store.invoices.find(i => i.id === params.id);
    if (!invoice) {
        container.innerHTML = '<div class="error">Invoice not found.</div>';
        return;
    }

    const customer = store.customers.find(c => c.id === invoice.customerId) || invoice.customerDetails;
    const settings = store.settings;
    const totals = calculateInvoiceTotals(invoice.items, 0, 0, invoice.shipping, invoice.extraCharges);
    const sym = settings.currencySymbol;

    // Build line items rows
    const lineItemRows = invoice.items.map(item => {
        const lineTotal = (item.quantity * item.price);
        const lineDiscount = lineTotal * (item.discount / 100);
        const lineAfterDiscount = lineTotal - lineDiscount;
        const lineTax = lineAfterDiscount * (item.tax / 100);
        const finalLineTotal = lineAfterDiscount + lineTax;

        return `
            <tr>
                <td>
                    <div style="font-weight: 600; color: #0f172a;">${item.name}</div>
                    ${item.description ? `<div style="font-size: 0.8rem; color: #64748b;">${item.description}</div>` : ''}
                </td>
                <td style="text-align: center;">${item.quantity}</td>
                <td style="text-align: right;">${formatCurrency(item.price, sym)}</td>
                <td style="text-align: right;">${formatCurrency(finalLineTotal, sym)}</td>
            </tr>
        `;
    }).join('');

    container.innerHTML = `
        <!-- Print Control Bar (Hidden on print) -->
        <div class="flex justify-between items-center mb-6" style="padding-bottom: 16px; border-bottom: 1px solid var(--color-border);" data-print-hide>
            <div>
                <a href="#/invoices" class="btn btn-ghost"><i class="ph ph-arrow-left"></i> Back to Invoices</a>
            </div>
            <div class="flex gap-2">
                <a href="#/invoices/edit/${invoice.id}" class="btn btn-secondary"><i class="ph ph-pencil-simple"></i> Edit</a>
                <button id="btn-print" class="btn btn-primary"><i class="ph ph-printer"></i> Print / Save PDF</button>
            </div>
        </div>

        <!-- A4 Invoice Container -->
        <div class="invoice-print-container" style="
            background: white; 
            color: #0f172a; 
            max-width: 800px; 
            margin: 0 auto; 
            padding: 40px; 
            box-shadow: 0 10px 25px rgba(0,0,0,0.1); 
            border-radius: 8px;
            font-family: 'Inter', sans-serif;">
            
            <!-- Header section -->
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px;">
                <!-- Company Info -->
                <div style="flex: 1;">
                    ${settings.logo ? `<img src="${settings.logo}" alt="Logo" style="max-height: 80px; margin-bottom: 16px;">` : `<div style="font-size: 24px; font-weight: 700; color: ${settings.themeColor}; margin-bottom: 8px;">${settings.companyName || 'Your Company'}</div>`}
                    
                    ${!settings.logo && settings.companyName ? '' : `<div style="font-size: 18px; font-weight: 600;">${settings.companyName}</div>`}
                    <div style="color: #64748b; font-size: 14px; margin-top: 4px; line-height: 1.4;">
                        ${settings.address ? settings.address.replace(/\n/g, '<br>') + '<br>' : ''}
                        ${settings.phone ? `Phone: ${settings.phone}<br>` : ''}
                        ${settings.email ? `${settings.email}<br>` : ''}
                        ${settings.website ? `${settings.website}<br>` : ''}
                        ${settings.taxNumber ? `Tax ID: ${settings.taxNumber}` : ''}
                    </div>
                </div>

                <!-- Invoice Details -->
                <div style="text-align: right; flex: 1;">
                    <h1 style="font-size: 36px; font-weight: 300; margin-bottom: 8px; color: #cbd5e1; text-transform: uppercase; letter-spacing: 2px;">Invoice</h1>
                    <div style="font-size: 18px; font-weight: 600; margin-bottom: 16px;">#${invoice.invoiceNumber}</div>
                    
                    <table style="width: auto; margin-left: auto; font-size: 14px;">
                        <tr>
                            <td style="color: #64748b; padding-right: 16px; text-align: left; padding-bottom: 4px;">Date:</td>
                            <td style="font-weight: 500; text-align: right; padding-bottom: 4px;">${formatDate(invoice.date)}</td>
                        </tr>
                        <tr>
                            <td style="color: #64748b; padding-right: 16px; text-align: left;">Due Date:</td>
                            <td style="font-weight: 500; text-align: right;">${formatDate(invoice.dueDate)}</td>
                        </tr>
                    </table>
                </div>
            </div>

            <!-- Bill To -->
            <div style="margin-bottom: 40px;">
                <div style="font-size: 12px; font-weight: 600; color: #94a3b8; text-transform: uppercase; margin-bottom: 8px; letter-spacing: 1px;">Bill To</div>
                <div style="font-size: 16px; font-weight: 600;">${customer ? customer.name : 'Unknown Customer'}</div>
                ${customer && customer.company ? `<div style="font-size: 14px; margin-top: 2px;">${customer.company}</div>` : ''}
                <div style="color: #64748b; font-size: 14px; margin-top: 4px; line-height: 1.4;">
                    ${customer && customer.address ? customer.address.replace(/\n/g, '<br>') + '<br>' : ''}
                    ${customer && customer.email ? `${customer.email}<br>` : ''}
                    ${customer && customer.phone ? `${customer.phone}<br>` : ''}
                    ${customer && customer.taxNumber ? `Tax ID: ${customer.taxNumber}` : ''}
                </div>
            </div>

            <!-- Table -->
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 32px;">
                <thead>
                    <tr style="border-bottom: 2px solid #e2e8f0;">
                        <th style="padding: 12px 8px; text-align: left; font-size: 12px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 1px;">Item Description</th>
                        <th style="padding: 12px 8px; text-align: center; font-size: 12px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 1px;">Qty</th>
                        <th style="padding: 12px 8px; text-align: right; font-size: 12px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 1px;">Rate</th>
                        <th style="padding: 12px 8px; text-align: right; font-size: 12px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 1px;">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${lineItemRows}
                </tbody>
            </table>

            <!-- Totals -->
            <div style="display: flex; justify-content: flex-end; margin-bottom: 40px;">
                <div style="width: 300px;">
                    <div style="display: flex; justify-content: space-between; padding: 6px 8px; font-size: 14px;">
                        <span style="color: #64748b;">Subtotal:</span>
                        <span style="font-weight: 500;">${formatCurrency(totals.subtotal, sym)}</span>
                    </div>
                    ${totals.totalDiscount > 0 ? `
                        <div style="display: flex; justify-content: space-between; padding: 6px 8px; font-size: 14px;">
                            <span style="color: #64748b;">Discount:</span>
                            <span style="font-weight: 500; color: #ef4444;">-${formatCurrency(totals.totalDiscount, sym)}</span>
                        </div>
                    ` : ''}
                    ${totals.totalTax > 0 ? `
                        <div style="display: flex; justify-content: space-between; padding: 6px 8px; font-size: 14px;">
                            <span style="color: #64748b;">Tax:</span>
                            <span style="font-weight: 500;">${formatCurrency(totals.totalTax, sym)}</span>
                        </div>
                    ` : ''}
                    ${totals.shipping > 0 ? `
                        <div style="display: flex; justify-content: space-between; padding: 6px 8px; font-size: 14px;">
                            <span style="color: #64748b;">Shipping:</span>
                            <span style="font-weight: 500;">${formatCurrency(totals.shipping, sym)}</span>
                        </div>
                    ` : ''}
                    ${totals.extraCharges > 0 ? `
                        <div style="display: flex; justify-content: space-between; padding: 6px 8px; font-size: 14px;">
                            <span style="color: #64748b;">Extra Charges:</span>
                            <span style="font-weight: 500;">${formatCurrency(totals.extraCharges, sym)}</span>
                        </div>
                    ` : ''}
                    <div style="display: flex; justify-content: space-between; padding: 12px 8px; font-size: 18px; font-weight: 700; border-top: 2px solid #e2e8f0; border-bottom: 2px solid #e2e8f0; margin-top: 8px; margin-bottom: 8px;">
                        <span>Total:</span>
                        <span>${formatCurrency(totals.grandTotal, sym)}</span>
                    </div>
                    ${invoice.paidAmount > 0 ? `
                        <div style="display: flex; justify-content: space-between; padding: 6px 8px; font-size: 14px;">
                            <span style="color: #64748b;">Amount Paid:</span>
                            <span style="font-weight: 500;">${formatCurrency(invoice.paidAmount, sym)}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 12px 8px; font-size: 16px; font-weight: 600; color: #ef4444; background: rgba(239, 68, 68, 0.05); border-radius: 6px; margin-top: 8px;">
                            <span>Balance Due:</span>
                            <span>${formatCurrency(Math.max(0, totals.grandTotal - invoice.paidAmount), sym)}</span>
                        </div>
                    ` : ''}
                </div>
            </div>

            <!-- Notes & Terms -->
            ${invoice.notes || invoice.paymentTerms ? `
                <div style="border-top: 1px solid #e2e8f0; padding-top: 24px; font-size: 13px; color: #64748b;">
                    ${invoice.notes ? `
                        <div style="margin-bottom: 16px;">
                            <div style="font-weight: 600; color: #0f172a; margin-bottom: 4px;">Notes</div>
                            <div style="white-space: pre-wrap;">${invoice.notes}</div>
                        </div>
                    ` : ''}
                    ${invoice.paymentTerms ? `
                        <div>
                            <div style="font-weight: 600; color: #0f172a; margin-bottom: 4px;">Terms & Conditions</div>
                            <div style="white-space: pre-wrap;">${invoice.paymentTerms}</div>
                        </div>
                    ` : ''}
                </div>
            ` : ''}
            
            <!-- Footer Message -->
            ${settings.footerMessage ? `
                <div style="text-align: center; margin-top: 40px; font-size: 13px; color: #94a3b8; font-style: italic;">
                    ${settings.footerMessage}
                </div>
            ` : ''}
        </div>
    `;

    // Ensure we hide the print bar from CSS when printing
    // This is handled by .btn:not(.print-visible) in print.css, but we added inline styles or data attributes to make it cleaner
    const printStyles = document.createElement('style');
    printStyles.innerHTML = `
        @media print {
            [data-print-hide] { display: none !important; }
            .invoice-print-container {
                box-shadow: none !important;
                padding: 0 !important;
            }
        }
    `;
    document.head.appendChild(printStyles);

    // Print logic
    document.getElementById('btn-print').addEventListener('click', () => {
        window.print();
    });
}
