import { store } from '../store.js';
import { calculateInvoiceTotals, formatCurrency, formatDate } from '../utils.js';

export function renderDashboard(container) {
    const invoices = store.invoices;
    const settings = store.settings;
    
    // Calculate stats
    let totalRevenue = 0;
    let totalOutstanding = 0;
    let draftCount = 0;
    let overdueCount = 0;

    const today = new Date().toISOString().split('T')[0];

    invoices.forEach(inv => {
        const totals = calculateInvoiceTotals(inv.items, 0, 0, inv.shipping, inv.extraCharges);
        
        if (inv.status === 'issued') {
            totalRevenue += inv.paidAmount || 0;
            const due = totals.grandTotal - (inv.paidAmount || 0);
            if (due > 0) {
                totalOutstanding += due;
                if (inv.dueDate && inv.dueDate < today) {
                    overdueCount++;
                }
            }
        } else if (inv.status === 'draft') {
            draftCount++;
        }
    });

    const recentInvoices = [...invoices].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

    container.innerHTML = `
        <div class="flex justify-between items-center mb-6">
            <div>
                <h2 class="page-title">Dashboard</h2>
                <p class="text-muted mt-1">Welcome back to ${settings.companyName || 'InvoiceGen'}!</p>
            </div>
            <a href="#/invoices/new" class="btn btn-primary"><i class="ph ph-plus"></i> Quick Invoice</a>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div class="card">
                <div class="card-body">
                    <div class="text-muted text-sm font-medium mb-1 uppercase tracking-wider">Total Revenue</div>
                    <div class="text-2xl font-bold text-accent">${formatCurrency(totalRevenue, settings.currencySymbol)}</div>
                </div>
            </div>
            <div class="card">
                <div class="card-body">
                    <div class="text-muted text-sm font-medium mb-1 uppercase tracking-wider">Outstanding</div>
                    <div class="text-2xl font-bold text-warning">${formatCurrency(totalOutstanding, settings.currencySymbol)}</div>
                </div>
            </div>
            <div class="card">
                <div class="card-body">
                    <div class="text-muted text-sm font-medium mb-1 uppercase tracking-wider">Overdue Invoices</div>
                    <div class="text-2xl font-bold text-danger">${overdueCount}</div>
                </div>
            </div>
            <div class="card">
                <div class="card-body">
                    <div class="text-muted text-sm font-medium mb-1 uppercase tracking-wider">Draft Invoices</div>
                    <div class="text-2xl font-bold text-text-primary">${draftCount}</div>
                </div>
            </div>
        </div>

        <div class="card">
            <div class="card-header">
                <h3 class="card-title">Recent Invoices</h3>
                <a href="#/invoices" class="btn btn-ghost btn-sm">View All</a>
            </div>
            <div class="table-responsive">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Invoice #</th>
                            <th>Customer</th>
                            <th>Date</th>
                            <th>Amount</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${recentInvoices.length === 0 ? `<tr><td colspan="5" class="text-center text-muted">No recent invoices.</td></tr>` : ''}
                        ${recentInvoices.map(inv => {
                            const customer = store.customers.find(c => c.id === inv.customerId) || inv.customerDetails;
                            const totals = calculateInvoiceTotals(inv.items, 0, 0, inv.shipping, inv.extraCharges);
                            const isPaid = totals.grandTotal <= inv.paidAmount;
                            const statusClass = inv.status === 'draft' ? 'badge-warning' : (isPaid ? 'badge-success' : 'badge-danger');
                            const statusText = inv.status === 'draft' ? 'Draft' : (isPaid ? 'Paid' : 'Unpaid');

                            return `
                                <tr>
                                    <td><a href="#/invoices/preview/${inv.id}"><strong>${inv.invoiceNumber}</strong></a></td>
                                    <td>${customer ? customer.name : 'Unknown'}</td>
                                    <td>${formatDate(inv.date)}</td>
                                    <td><strong>${formatCurrency(totals.grandTotal, settings.currencySymbol)}</strong></td>
                                    <td><span class="badge ${statusClass}">${statusText}</span></td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}
