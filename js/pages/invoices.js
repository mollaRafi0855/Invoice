import { store } from '../store.js';
import { showToast, showModal } from '../components/ui.js';
import { formatCurrency, formatDate, calculateInvoiceTotals } from '../utils.js';

export function renderInvoices(container) {
    let invoices = [...store.invoices];

    const renderTable = () => {
        return `
            <div class="card mt-4">
                <div class="table-responsive">
                    <table class="table" id="invoices-table">
                        <thead>
                            <tr>
                                <th>Invoice</th>
                                <th>Customer</th>
                                <th>Date</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th class="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${invoices.length === 0 ? `<tr><td colspan="6" class="text-center text-muted">No invoices found. Create one!</td></tr>` : ''}
                            ${invoices.sort((a,b) => new Date(b.date) - new Date(a.date)).map(inv => {
                                const customer = store.customers.find(c => c.id === inv.customerId) || inv.customerDetails;
                                const totals = calculateInvoiceTotals(inv.items, 0, 0, inv.shipping, inv.extraCharges);
                                const isPaid = totals.grandTotal <= inv.paidAmount;
                                const statusClass = inv.status === 'draft' ? 'badge-warning' : (isPaid ? 'badge-success' : 'badge-danger');
                                const statusText = inv.status === 'draft' ? 'Draft' : (isPaid ? 'Paid' : 'Unpaid');

                                return `
                                    <tr>
                                        <td>
                                            <strong>${inv.invoiceNumber}</strong>
                                        </td>
                                        <td>
                                            ${customer ? customer.name : 'Unknown Customer'}
                                        </td>
                                        <td>
                                            ${formatDate(inv.date)}
                                            <div class="text-muted text-xs">Due: ${formatDate(inv.dueDate)}</div>
                                        </td>
                                        <td>
                                            <strong>${formatCurrency(totals.grandTotal, store.settings.currencySymbol)}</strong>
                                        </td>
                                        <td>
                                            <span class="badge ${statusClass}">${statusText}</span>
                                        </td>
                                        <td class="text-right">
                                            <div class="table-actions">
                                                <a href="#/invoices/preview/${inv.id}" class="btn btn-icon btn-ghost text-accent" title="Preview/Print"><i class="ph ph-printer"></i></a>
                                                <a href="#/invoices/edit/${inv.id}" class="btn btn-icon btn-ghost" title="Edit"><i class="ph ph-pencil-simple"></i></a>
                                                <button class="btn btn-icon btn-ghost text-danger btn-delete-invoice" data-id="${inv.id}" title="Delete"><i class="ph ph-trash"></i></button>
                                            </div>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    };

    container.innerHTML = `
        <div class="flex justify-between items-center">
            <div>
                <h2 class="page-title">Invoices</h2>
                <p class="text-muted mt-1">Manage your invoices and payments</p>
            </div>
            <a href="#/invoices/new" class="btn btn-primary"><i class="ph ph-plus"></i> New Invoice</a>
        </div>
        <div id="invoices-table-container">
            ${renderTable()}
        </div>
    `;

    const attachListeners = () => {
        document.querySelectorAll('.btn-delete-invoice').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                showModal({
                    title: 'Delete Invoice',
                    content: 'Are you sure you want to delete this invoice? This action cannot be undone.',
                    type: 'danger',
                    confirmText: 'Delete',
                    onConfirm: () => {
                        store.deleteInvoice(id);
                        invoices = [...store.invoices];
                        document.getElementById('invoices-table-container').innerHTML = renderTable();
                        attachListeners();
                        showToast('Invoice deleted');
                    }
                });
            });
        });
    };

    attachListeners();
}
