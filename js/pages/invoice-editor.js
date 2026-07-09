import { store } from '../store.js';
import { showToast } from '../components/ui.js';
import { generateId, calculateInvoiceTotals, formatCurrency, formatDate } from '../utils.js';

export function renderInvoiceEditor(container, params) {
    const isEditing = params && params.id;
    let currentInvoice = isEditing ? store.invoices.find(i => i.id === params.id) : null;
    
    // Default structure for new invoice
    if (!currentInvoice) {
        currentInvoice = {
            id: generateId(),
            invoiceNumber: store.settings.invoicePrefix + store.settings.startingInvoiceNumber,
            date: new Date().toISOString().split('T')[0],
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            customerId: '',
            customerDetails: {}, // snapshot
            items: [], // Array of line items
            notes: store.settings.notes,
            paymentTerms: store.settings.paymentTerms,
            shipping: 0,
            extraCharges: 0,
            paidAmount: 0
        };
    }

    // State for the editor
    let lineItems = currentInvoice.items.length > 0 ? [...currentInvoice.items] : [createEmptyLineItem()];

    function createEmptyLineItem() {
        return {
            id: generateId(),
            name: '',
            description: '',
            quantity: 1,
            price: 0,
            tax: store.settings.defaultTax,
            discount: store.settings.defaultDiscount
        };
    }

    // Main layout
    container.innerHTML = `
        <div class="flex justify-between items-center mb-4">
            <div>
                <h2 class="page-title">${isEditing ? 'Edit Invoice' : 'New Invoice'}</h2>
                <div class="text-muted text-sm mt-1">Invoice #${currentInvoice.invoiceNumber}</div>
            </div>
            <div class="flex gap-2">
                <button id="btn-cancel" class="btn btn-ghost">Cancel</button>
                <button id="btn-save-draft" class="btn btn-secondary"><i class="ph ph-floppy-disk"></i> Save Draft</button>
                <button id="btn-save-invoice" class="btn btn-primary"><i class="ph ph-check"></i> Save & Issue</button>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <!-- Left Side: Form -->
            <div class="md:col-span-2 flex flex-col gap-4">
                <!-- Meta Info -->
                <div class="card">
                    <div class="card-body">
                        <div class="grid grid-cols-2 gap-4">
                            <div class="form-group">
                                <label class="form-label">Customer</label>
                                <select id="invoice-customer" class="form-control">
                                    <option value="">-- Select Customer --</option>
                                    ${store.customers.map(c => `<option value="${c.id}" ${c.id === currentInvoice.customerId ? 'selected' : ''}>${c.name} ${c.company ? `(${c.company})` : ''}</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Invoice Number</label>
                                <input type="text" id="invoice-number" class="form-control" value="${currentInvoice.invoiceNumber}">
                            </div>
                            <div class="form-group">
                                <label class="form-label">Date</label>
                                <input type="date" id="invoice-date" class="form-control" value="${currentInvoice.date}">
                            </div>
                            <div class="form-group">
                                <label class="form-label">Due Date</label>
                                <input type="date" id="invoice-due-date" class="form-control" value="${currentInvoice.dueDate}">
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Line Items -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">Items</h3>
                    </div>
                    <div class="card-body" style="padding: 0;">
                        <div class="table-responsive">
                            <table class="table" style="min-width: 800px;">
                                <thead>
                                    <tr>
                                        <th style="width: 30%">Item</th>
                                        <th style="width: 10%">Qty</th>
                                        <th style="width: 15%">Rate</th>
                                        <th style="width: 15%">Tax/Disc %</th>
                                        <th style="width: 20%">Amount</th>
                                        <th style="width: 10%"></th>
                                    </tr>
                                </thead>
                                <tbody id="line-items-container">
                                    <!-- Rendered dynamically -->
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="card-footer">
                        <div class="flex gap-2">
                            <button id="btn-add-line" class="btn btn-secondary"><i class="ph ph-plus"></i> Add Empty Line</button>
                            <select id="select-preset-item" class="form-control" style="width: auto; display: inline-block;">
                                <option value="">+ Add from Item List</option>
                                ${store.items.map(i => `<option value="${i.id}">${i.name}</option>`).join('')}
                            </select>
                        </div>
                    </div>
                </div>

                <!-- Extras & Notes -->
                <div class="card">
                    <div class="card-body">
                        <div class="grid grid-cols-2 gap-4">
                            <div class="form-group">
                                <label class="form-label">Shipping</label>
                                <input type="number" id="invoice-shipping" class="form-control invoice-calc-trigger" value="${currentInvoice.shipping}">
                            </div>
                            <div class="form-group">
                                <label class="form-label">Extra Charges</label>
                                <input type="number" id="invoice-extra" class="form-control invoice-calc-trigger" value="${currentInvoice.extraCharges}">
                            </div>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Notes</label>
                            <textarea id="invoice-notes" class="form-control" rows="3">${currentInvoice.notes}</textarea>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Terms & Conditions</label>
                            <textarea id="invoice-terms" class="form-control" rows="3">${currentInvoice.paymentTerms}</textarea>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right Side: Totals -->
            <div class="md:col-span-1">
                <div class="card sticky" style="top: 24px;">
                    <div class="card-header">
                        <h3 class="card-title">Summary</h3>
                    </div>
                    <div class="card-body">
                        <div class="flex justify-between mb-2">
                            <span class="text-muted">Subtotal</span>
                            <span id="summary-subtotal" class="font-medium">$0.00</span>
                        </div>
                        <div class="flex justify-between mb-2">
                            <span class="text-muted">Discount</span>
                            <span id="summary-discount" class="font-medium text-danger">-$0.00</span>
                        </div>
                        <div class="flex justify-between mb-2">
                            <span class="text-muted">Tax</span>
                            <span id="summary-tax" class="font-medium">$0.00</span>
                        </div>
                        <div class="flex justify-between mb-2">
                            <span class="text-muted">Shipping & Extras</span>
                            <span id="summary-extras" class="font-medium">$0.00</span>
                        </div>
                        <hr class="my-4" style="border: 0; border-top: 1px solid var(--color-border);">
                        <div class="flex justify-between items-center mb-4">
                            <span class="font-medium text-lg">Total</span>
                            <span id="summary-total" class="font-bold text-xl text-accent">$0.00</span>
                        </div>
                        
                        <div class="form-group mt-4">
                            <label class="form-label">Amount Paid</label>
                            <input type="number" id="invoice-paid" class="form-control invoice-calc-trigger" value="${currentInvoice.paidAmount}">
                        </div>
                        <div class="flex justify-between items-center mt-2 p-3 bg-red-50 rounded" style="background-color: rgba(239, 68, 68, 0.05); border-radius: var(--radius-sm);">
                            <span class="font-medium text-danger">Balance Due</span>
                            <span id="summary-due" class="font-bold text-danger">$0.00</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // References
    const tbody = document.getElementById('line-items-container');
    const custSelect = document.getElementById('invoice-customer');

    // Rendering line items
    function renderLineItems() {
        tbody.innerHTML = '';
        lineItems.forEach((item, index) => {
            const tr = document.createElement('tr');
            
            const lineTotal = (item.quantity * item.price);
            const lineDiscount = lineTotal * (item.discount / 100);
            const lineAfterDiscount = lineTotal - lineDiscount;
            const lineTax = lineAfterDiscount * (item.tax / 100);
            const finalLineTotal = lineAfterDiscount + lineTax;

            tr.innerHTML = `
                <td>
                    <input type="text" class="form-control mb-1 line-name" data-index="${index}" placeholder="Item Name" value="${item.name}">
                    <input type="text" class="form-control text-sm text-muted line-desc" data-index="${index}" placeholder="Description (optional)" value="${item.description}">
                </td>
                <td>
                    <input type="number" class="form-control line-qty" data-index="${index}" value="${item.quantity}" min="1">
                </td>
                <td>
                    <input type="number" step="0.01" class="form-control line-price" data-index="${index}" value="${item.price}">
                </td>
                <td>
                    <div class="flex gap-1 mb-1 items-center">
                        <span class="text-muted text-xs w-8">Tax</span>
                        <input type="number" step="0.01" class="form-control text-sm p-1 line-tax" data-index="${index}" value="${item.tax}">
                    </div>
                    <div class="flex gap-1 items-center">
                        <span class="text-muted text-xs w-8">Disc</span>
                        <input type="number" step="0.01" class="form-control text-sm p-1 line-disc" data-index="${index}" value="${item.discount}">
                    </div>
                </td>
                <td class="font-medium">
                    ${formatCurrency(finalLineTotal, store.settings.currencySymbol)}
                </td>
                <td class="text-right">
                    <button class="btn btn-icon btn-ghost text-danger btn-remove-line" data-index="${index}"><i class="ph ph-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        attachLineListeners();
        updateTotals();
    }

    function attachLineListeners() {
        document.querySelectorAll('.line-name').forEach(el => el.addEventListener('input', e => { lineItems[e.target.dataset.index].name = e.target.value; }));
        document.querySelectorAll('.line-desc').forEach(el => el.addEventListener('input', e => { lineItems[e.target.dataset.index].description = e.target.value; }));
        document.querySelectorAll('.line-qty').forEach(el => el.addEventListener('input', e => { lineItems[e.target.dataset.index].quantity = parseFloat(e.target.value) || 0; updateTotals(); renderLineItems(); }));
        document.querySelectorAll('.line-price').forEach(el => el.addEventListener('input', e => { lineItems[e.target.dataset.index].price = parseFloat(e.target.value) || 0; updateTotals(); renderLineItems(); }));
        document.querySelectorAll('.line-tax').forEach(el => el.addEventListener('input', e => { lineItems[e.target.dataset.index].tax = parseFloat(e.target.value) || 0; updateTotals(); renderLineItems(); }));
        document.querySelectorAll('.line-disc').forEach(el => el.addEventListener('input', e => { lineItems[e.target.dataset.index].discount = parseFloat(e.target.value) || 0; updateTotals(); renderLineItems(); }));
        
        document.querySelectorAll('.btn-remove-line').forEach(el => el.addEventListener('click', e => {
            const idx = parseInt(e.currentTarget.dataset.index);
            lineItems.splice(idx, 1);
            if (lineItems.length === 0) lineItems.push(createEmptyLineItem());
            renderLineItems();
        }));
    }

    function updateTotals() {
        const shipping = parseFloat(document.getElementById('invoice-shipping').value) || 0;
        const extra = parseFloat(document.getElementById('invoice-extra').value) || 0;
        const paid = parseFloat(document.getElementById('invoice-paid').value) || 0;
        const sym = store.settings.currencySymbol;

        const totals = calculateInvoiceTotals(lineItems, 0, 0, shipping, extra); // global tax/disc handled per line here for simplicity, or we can use global.

        document.getElementById('summary-subtotal').textContent = formatCurrency(totals.subtotal, sym);
        document.getElementById('summary-discount').textContent = '-' + formatCurrency(totals.totalDiscount, sym);
        document.getElementById('summary-tax').textContent = formatCurrency(totals.totalTax, sym);
        document.getElementById('summary-extras').textContent = formatCurrency(shipping + extra, sym);
        
        const totalEl = document.getElementById('summary-total');
        totalEl.textContent = formatCurrency(totals.grandTotal, sym);
        totalEl.style.color = 'var(--color-accent)';

        const due = totals.grandTotal - paid;
        document.getElementById('summary-due').textContent = formatCurrency(Math.max(0, due), sym);
    }

    // Init lines
    renderLineItems();

    // Listeners for global triggers
    document.querySelectorAll('.invoice-calc-trigger').forEach(el => el.addEventListener('input', updateTotals));

    document.getElementById('btn-add-line').addEventListener('click', () => {
        lineItems.push(createEmptyLineItem());
        renderLineItems();
    });

    document.getElementById('select-preset-item').addEventListener('change', (e) => {
        const itemId = e.target.value;
        if (!itemId) return;
        
        const preset = store.items.find(i => i.id === itemId);
        if (preset) {
            lineItems.push({
                id: generateId(),
                name: preset.name,
                description: preset.description || '',
                quantity: 1,
                price: preset.price,
                tax: preset.tax,
                discount: preset.discount
            });
            renderLineItems();
        }
        e.target.value = ''; // Reset select
    });

    // Save Logic
    const saveInvoice = (status = 'draft') => {
        const customerId = custSelect.value;
        let customerDetails = {};
        if (customerId) {
            const c = store.customers.find(x => x.id === customerId);
            if (c) customerDetails = { ...c };
        }

        const invoiceData = {
            ...currentInvoice,
            invoiceNumber: document.getElementById('invoice-number').value,
            date: document.getElementById('invoice-date').value,
            dueDate: document.getElementById('invoice-due-date').value,
            customerId,
            customerDetails,
            items: lineItems.filter(i => i.name.trim() !== '' || i.price > 0), // Filter empty rows
            notes: document.getElementById('invoice-notes').value,
            paymentTerms: document.getElementById('invoice-terms').value,
            shipping: parseFloat(document.getElementById('invoice-shipping').value) || 0,
            extraCharges: parseFloat(document.getElementById('invoice-extra').value) || 0,
            paidAmount: parseFloat(document.getElementById('invoice-paid').value) || 0,
            status
        };

        if (isEditing) {
            store.updateInvoice(currentInvoice.id, invoiceData);
        } else {
            store.addInvoice(invoiceData);
        }
        
        showToast(`Invoice saved as ${status}!`);
        window.location.hash = '#/invoices';
    };

    document.getElementById('btn-save-draft').addEventListener('click', () => saveInvoice('draft'));
    document.getElementById('btn-save-invoice').addEventListener('click', () => saveInvoice('issued'));
    document.getElementById('btn-cancel').addEventListener('click', () => { window.location.hash = '#/invoices'; });
}
