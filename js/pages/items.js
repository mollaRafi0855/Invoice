import { store } from '../store.js';
import { showToast, showModal } from '../components/ui.js';
import { formatCurrency, generateId } from '../utils.js';

export function renderItems(container) {
    let items = [...store.items];

    const renderTable = () => {
        return `
            <div class="card mt-4">
                <div class="table-responsive">
                    <table class="table" id="items-table">
                        <thead>
                            <tr>
                                <th>Item Name</th>
                                <th>SKU</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Tax / Discount</th>
                                <th class="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${items.length === 0 ? `<tr><td colspan="6" class="text-center text-muted">No items found. Create one!</td></tr>` : ''}
                            ${items.map(item => `
                                <tr>
                                    <td><strong>${item.name}</strong></td>
                                    <td>${item.sku || '-'}</td>
                                    <td><span class="badge badge-success">${item.category || 'General'}</span></td>
                                    <td>${formatCurrency(item.price, store.settings.currencySymbol)}</td>
                                    <td>${item.tax}% / ${item.discount}%</td>
                                    <td class="text-right">
                                        <div class="table-actions">
                                            <button class="btn btn-icon btn-ghost btn-edit-item" data-id="${item.id}" title="Edit"><i class="ph ph-pencil-simple"></i></button>
                                            <button class="btn btn-icon btn-ghost text-danger btn-delete-item" data-id="${item.id}" title="Delete"><i class="ph ph-trash"></i></button>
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
                <h2 class="page-title">Items</h2>
                <p class="text-muted mt-1">Manage your products and services</p>
            </div>
            <button id="btn-add-item" class="btn btn-primary"><i class="ph ph-plus"></i> Add Item</button>
        </div>
        <div id="items-table-container">
            ${renderTable()}
        </div>
    `;

    const attachListeners = () => {
        document.querySelectorAll('.btn-edit-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                const item = store.items.find(i => i.id === id);
                if (item) openItemModal(item);
            });
        });

        document.querySelectorAll('.btn-delete-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                showModal({
                    title: 'Delete Item',
                    content: 'Are you sure you want to delete this item? This action cannot be undone.',
                    type: 'danger',
                    confirmText: 'Delete',
                    onConfirm: () => {
                        store.deleteItem(id);
                        items = [...store.items];
                        document.getElementById('items-table-container').innerHTML = renderTable();
                        attachListeners();
                        showToast('Item deleted');
                    }
                });
            });
        });
    };

    document.getElementById('btn-add-item').addEventListener('click', () => {
        openItemModal();
    });

    attachListeners();

    function openItemModal(existingItem = null) {
        const formHtml = `
            <form id="item-form">
                <div class="form-group">
                    <label class="form-label">Item Name *</label>
                    <input type="text" class="form-control" name="name" required value="${existingItem ? existingItem.name : ''}">
                </div>
                <div class="grid grid-cols-2 gap-3 mb-3">
                    <div class="form-group">
                        <label class="form-label">SKU</label>
                        <input type="text" class="form-control" name="sku" value="${existingItem ? existingItem.sku : ''}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Category</label>
                        <input type="text" class="form-control" name="category" value="${existingItem ? existingItem.category : 'General'}">
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Description</label>
                    <textarea class="form-control" name="description" rows="2">${existingItem ? existingItem.description : ''}</textarea>
                </div>
                <div class="grid grid-cols-3 gap-3 mb-3">
                    <div class="form-group">
                        <label class="form-label">Price</label>
                        <input type="number" step="0.01" class="form-control" name="price" required value="${existingItem ? existingItem.price : '0'}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Tax %</label>
                        <input type="number" step="0.01" class="form-control" name="tax" value="${existingItem ? existingItem.tax : store.settings.defaultTax}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Discount %</label>
                        <input type="number" step="0.01" class="form-control" name="discount" value="${existingItem ? existingItem.discount : store.settings.defaultDiscount}">
                    </div>
                </div>
            </form>
        `;

        const wrapper = document.createElement('div');
        wrapper.innerHTML = formHtml;

        showModal({
            title: existingItem ? 'Edit Item' : 'Add Item',
            content: wrapper,
            confirmText: 'Save',
            onConfirm: () => {
                const form = document.getElementById('item-form');
                if (!form.checkValidity()) {
                    showToast('Please fill in all required fields.', 'error');
                    return false; // Prevent close (not supported by simple modal yet, assume valid for now)
                }

                const formData = new FormData(form);
                const data = Object.fromEntries(formData.entries());
                
                const itemData = {
                    name: data.name,
                    sku: data.sku,
                    category: data.category,
                    description: data.description,
                    price: parseFloat(data.price) || 0,
                    tax: parseFloat(data.tax) || 0,
                    discount: parseFloat(data.discount) || 0,
                };

                if (existingItem) {
                    store.updateItem(existingItem.id, itemData);
                    showToast('Item updated');
                } else {
                    itemData.id = generateId();
                    store.addItem(itemData);
                    showToast('Item created');
                }

                // Re-render
                items = [...store.items];
                document.getElementById('items-table-container').innerHTML = renderTable();
                attachListeners();
            }
        });
    }
}
