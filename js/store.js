/**
 * Store - Local Storage State Manager
 * Handles persisting Settings, Items, Customers, Invoices, and Theme.
 */

 const STORE_PREFIX = 'invoice_gen_';

 // Initial default settings
 const defaultSettings = {
     companyName: 'Your Company',
     ownerName: '',
     address: '',
     phone: '',
     email: '',
     website: '',
     taxNumber: '',
     vatNumber: '',
     footerMessage: 'Thank you for your business!',
     logo: null, // Base64 image
     signature: null, // Base64 image
     currencySymbol: '$',
     currencyName: 'USD',
     invoicePrefix: 'INV-',
     startingInvoiceNumber: 1000,
     defaultTax: 0,
     defaultDiscount: 0,
     paperSize: 'A4',
     themeColor: '#2563eb', // Default blue accent
     themeMode: 'light', // light or dark
     dateFormat: 'YYYY-MM-DD',
     timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
     paymentTerms: 'Net 30',
     notes: ''
 };
 
 class Store {
     constructor() {
         this.settings = this.load('settings', defaultSettings);
         this.items = this.load('items', []);
         this.customers = this.load('customers', []);
         this.invoices = this.load('invoices', []);
         
         // Notify listeners when data changes
         this.listeners = [];
     }
 
     // Private helper to load from Local Storage
     load(key, defaultValue) {
         try {
             const stored = localStorage.getItem(STORE_PREFIX + key);
             return stored ? JSON.parse(stored) : defaultValue;
         } catch (e) {
             console.error(`Error loading ${key} from local storage`, e);
             return defaultValue;
         }
     }
 
     // Private helper to save to Local Storage
     save(key, value) {
         try {
             localStorage.setItem(STORE_PREFIX + key, JSON.stringify(value));
             this.notify();
         } catch (e) {
             console.error(`Error saving ${key} to local storage`, e);
         }
     }
 
     subscribe(listener) {
         this.listeners.push(listener);
         return () => {
             this.listeners = this.listeners.filter(l => l !== listener);
         };
     }
 
     notify() {
         this.listeners.forEach(listener => listener());
     }
 
     // --- Settings API ---
     updateSettings(newSettings) {
         this.settings = { ...this.settings, ...newSettings };
         this.save('settings', this.settings);
         
         // Apply theme changes immediately
         if (newSettings.themeColor) {
             document.documentElement.style.setProperty('--color-accent', newSettings.themeColor);
         }
         if (newSettings.themeMode) {
             document.body.className = `theme-${newSettings.themeMode}`;
         }
     }
 
     // --- Items API ---
     addItem(item) {
         this.items.push(item);
         this.save('items', this.items);
     }
 
     updateItem(id, updatedItem) {
         this.items = this.items.map(i => i.id === id ? { ...i, ...updatedItem } : i);
         this.save('items', this.items);
     }
 
     deleteItem(id) {
         this.items = this.items.filter(i => i.id !== id);
         this.save('items', this.items);
     }
 
     // --- Customers API ---
     addCustomer(customer) {
         this.customers.push(customer);
         this.save('customers', this.customers);
     }
 
     updateCustomer(id, updatedCustomer) {
         this.customers = this.customers.map(c => c.id === id ? { ...c, ...updatedCustomer } : c);
         this.save('customers', this.customers);
     }
 
     deleteCustomer(id) {
         this.customers = this.customers.filter(c => c.id !== id);
         this.save('customers', this.customers);
     }
 
     // --- Invoices API ---
     addInvoice(invoice) {
         this.invoices.push(invoice);
         this.save('invoices', this.invoices);
         
         // Auto-increment setting if it matches the current starting invoice number
         const currentNum = parseInt(invoice.invoiceNumber.replace(this.settings.invoicePrefix, ''), 10);
         if (!isNaN(currentNum) && currentNum >= this.settings.startingInvoiceNumber) {
             this.updateSettings({ startingInvoiceNumber: currentNum + 1 });
         }
     }
 
     updateInvoice(id, updatedInvoice) {
         this.invoices = this.invoices.map(inv => inv.id === id ? { ...inv, ...updatedInvoice } : inv);
         this.save('invoices', this.invoices);
     }
 
     deleteInvoice(id) {
         this.invoices = this.invoices.filter(inv => inv.id !== id);
         this.save('invoices', this.invoices);
     }
 
     // --- Utilities ---
     exportData() {
         return JSON.stringify({
             settings: this.settings,
             items: this.items,
             customers: this.customers,
             invoices: this.invoices
         }, null, 2);
     }
 
     importData(jsonData) {
         try {
             const data = JSON.parse(jsonData);
             if (data.settings) { this.settings = data.settings; this.save('settings', this.settings); }
             if (data.items) { this.items = data.items; this.save('items', this.items); }
             if (data.customers) { this.customers = data.customers; this.save('customers', this.customers); }
             if (data.invoices) { this.invoices = data.invoices; this.save('invoices', this.invoices); }
             
             // Apply themes
             this.updateSettings(this.settings);
             return true;
         } catch (e) {
             console.error("Failed to import data", e);
             return false;
         }
     }
 }
 
 // Export a single instance
 export const store = new Store();
