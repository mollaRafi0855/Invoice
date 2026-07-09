import { store } from '../store.js';
import { showToast, showModal } from '../components/ui.js';
import { generateId } from '../utils.js';

export function renderCustomers(container) {
    let customers = [...store.customers];

    const renderTable = () => {
        return `
            <div class="card mt-4">
                <div class="table-responsive">
                    <table class="table" id="customers-table">
                        <thead>
                            <tr>
                                <th>Name / Company</th>
                                <th>Contact</th>
                                <th>Tax Number</th>
                                <th class="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${customers.length === 0 ? `<tr><td colspan="4" class="text-center text-muted">No customers found. Create one!</td></tr>` : ''}
                            ${customers.map(customer => `
                                <tr>
                                    <td>
                                        <strong>${customer.name}</strong>
                                        ${customer.company ? `<div class="text-muted" style="font-size: 0.75rem;">${customer.company}</div>` : ''}
                                    </td>
                                    <td>
                                        ${customer.email ? `<div><a href="mailto:${customer.email}">${customer.email}</a></div>` : ''}
                                        ${customer.phone ? `<div class="text-muted" style="font-size: 0.75rem;">${customer.phone}</div>` : ''}
                                        ${!customer.email && !customer.phone ? '-' : ''}
                                    </td>
                                    <td>${customer.taxNumber || '-'}</td>
                                    <td class="text-right">
                                        <div class="table-actions">
                                            <button class="btn btn-icon btn-ghost btn-edit-customer" data-id="${customer.id}" title="Edit"><i class="ph ph-pencil-simple"></i></button>
                                            <button class="btn btn-icon btn-ghost text-danger btn-delete-customer" data-id="${customer.id}" title="Delete"><i class="ph ph-trash"></i></button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    };

    container.innerHTML = `
        <div class="flex justify-between items-center">
            <div>
                <h2 class="page-title">Customers</h2>
                <p class="text-muted mt-1">Manage your clients and their billing details</p>
            </div>
            <button id="btn-add-customer" class="btn btn-primary"><i class="ph ph-plus"></i> Add Customer</button>
        </div>
        <div id="customers-table-container">
            ${renderTable()}
        </div>
    `;

    const attachListeners = () => {
        document.querySelectorAll('.btn-edit-customer').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                const customer = store.customers.find(c => c.id === id);
                if (customer) openCustomerModal(customer);
            });
        });

        document.querySelectorAll('.btn-delete-customer').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                showModal({
                    title: 'Delete Customer',
                    content: 'Are you sure you want to delete this customer? This action cannot be undone.',
                    type: 'danger',
                    confirmText: 'Delete',
                    onConfirm: () => {
                        store.deleteCustomer(id);
                        customers = [...store.customers];
                        document.getElementById('customers-table-container').innerHTML = renderTable();
                        attachListeners();
                        showToast('Customer deleted');
                    }
                });
            });
        });
    };

    document.getElementById('btn-add-customer').addEventListener('click', () => {
        openCustomerModal();
    });

    attachListeners();

    function openCustomerModal(existingCustomer = null) {
        const formHtml = `
            <form id="customer-form">
                <div class="grid grid-cols-2 gap-3 mb-3">
                    <div class="form-group">
                        <label class="form-label">Contact Name *</label>
                        <input type="text" class="form-control" name="name" required value="${existingCustomer ? existingCustomer.name : ''}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Company Name</label>
                        <input type="text" class="form-control" name="company" value="${existingCustomer ? existingCustomer.company : ''}">
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-3 mb-3">
                    <div class="form-group">
                        <label class="form-label">Email</label>
                        <input type="email" class="form-control" name="email" value="${existingCustomer ? existingCustomer.email : ''}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Phone</label>
                        <input type="text" class="form-control" name="phone" value="${existingCustomer ? existingCustomer.phone : ''}">
                    </div>
                </div>
                <div class="form-group mb-3">
                    <label class="form-label">Billing Address</label>
                    <textarea class="form-control" name="address" rows="2">${existingCustomer ? existingCustomer.address : ''}</textarea>
                </div>
                <div class="grid grid-cols-2 gap-3 mb-3">
                    <div class="form-group">
                        <label class="form-label">Tax / VAT Number</label>
                        <input type="text" class="form-control" name="taxNumber" value="${existingCustomer ? existingCustomer.taxNumber : ''}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Notes</label>
                        <input type="text" class="form-control" name="notes" value="${existingCustomer ? existingCustomer.notes : ''}">
                    </div>
                </div>
            </form>
        `;

        const wrapper = document.createElement('div');
        wrapper.innerHTML = formHtml;

        showModal({
            title: existingCustomer ? 'Edit Customer' : 'Add Customer',
            content: wrapper,
            confirmText: 'Save',
            onConfirm: () => {
                const form = document.getElementById('customer-form');
                if (!form.checkValidity()) {
                    showToast('Please fill in all required fields.', 'error');
                    return false;
                }

                const formData = new FormData(form);
                const data = Object.fromEntries(formData.entries());
                
                if (existingCustomer) {
                    store.updateCustomer(existingCustomer.id, data);
                    showToast('Customer updated');
                } else {
                    data.id = generateId();
                    store.addCustomer(data);
                    showToast('Customer created');
                }

                // Re-render
                customers = [...store.customers];
                document.getElementById('customers-table-container').innerHTML = renderTable();
                attachListeners();
            }
        });
    }
}
