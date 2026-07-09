import { store } from '../store.js';
import { showToast } from '../components/ui.js';

export function renderSettings(container) {
    const settings = store.settings;

    container.innerHTML = `
        <div class="card max-w-4xl mx-auto">
            <div class="card-header">
                <h2 class="card-title">Settings</h2>
                <button id="btn-save-settings" class="btn btn-primary"><i class="ph ph-floppy-disk"></i> Save Settings</button>
            </div>
            <div class="card-body">
                <form id="form-settings">
                    <div class="grid grid-cols-2 gap-3 mb-4">
                        <div class="form-group">
                            <label class="form-label">Company Name</label>
                            <input type="text" class="form-control" name="companyName" value="${settings.companyName || ''}">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Owner Name</label>
                            <input type="text" class="form-control" name="ownerName" value="${settings.ownerName || ''}">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Email</label>
                            <input type="email" class="form-control" name="email" value="${settings.email || ''}">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Phone</label>
                            <input type="text" class="form-control" name="phone" value="${settings.phone || ''}">
                        </div>
                        <div class="form-group" style="grid-column: span 2;">
                            <label class="form-label">Address</label>
                            <textarea class="form-control" name="address" rows="2">${settings.address || ''}</textarea>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Website</label>
                            <input type="text" class="form-control" name="website" value="${settings.website || ''}">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Tax Number</label>
                            <input type="text" class="form-control" name="taxNumber" value="${settings.taxNumber || ''}">
                        </div>
                    </div>

                    <h3 class="mb-2 mt-4">Invoice Defaults</h3>
                    <div class="grid grid-cols-3 gap-3 mb-4">
                        <div class="form-group">
                            <label class="form-label">Currency Symbol</label>
                            <input type="text" class="form-control" name="currencySymbol" value="${settings.currencySymbol || '$'}">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Currency Name</label>
                            <input type="text" class="form-control" name="currencyName" value="${settings.currencyName || 'USD'}">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Invoice Prefix</label>
                            <input type="text" class="form-control" name="invoicePrefix" value="${settings.invoicePrefix || 'INV-'}">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Starting Invoice #</label>
                            <input type="number" class="form-control" name="startingInvoiceNumber" value="${settings.startingInvoiceNumber || 1000}">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Default Tax (%)</label>
                            <input type="number" step="0.01" class="form-control" name="defaultTax" value="${settings.defaultTax || 0}">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Default Discount (%)</label>
                            <input type="number" step="0.01" class="form-control" name="defaultDiscount" value="${settings.defaultDiscount || 0}">
                        </div>
                    </div>

                    <h3 class="mb-2 mt-4">Theme & Appearance</h3>
                    <div class="grid grid-cols-2 gap-3 mb-4">
                        <div class="form-group">
                            <label class="form-label">Theme Color</label>
                            <input type="color" class="form-control" name="themeColor" value="${settings.themeColor || '#2563eb'}" style="height: 42px; padding: 4px;">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Theme Mode</label>
                            <select class="form-control" name="themeMode">
                                <option value="light" ${settings.themeMode === 'light' ? 'selected' : ''}>Light</option>
                                <option value="dark" ${settings.themeMode === 'dark' ? 'selected' : ''}>Dark</option>
                            </select>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    `;

    document.getElementById('btn-save-settings').addEventListener('click', () => {
        const form = document.getElementById('form-settings');
        const formData = new FormData(form);
        const newSettings = Object.fromEntries(formData.entries());
        
        // Parse numbers
        newSettings.startingInvoiceNumber = parseInt(newSettings.startingInvoiceNumber) || 1000;
        newSettings.defaultTax = parseFloat(newSettings.defaultTax) || 0;
        newSettings.defaultDiscount = parseFloat(newSettings.defaultDiscount) || 0;

        store.updateSettings(newSettings);
        showToast('Settings saved successfully!');
    });
}
