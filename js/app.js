/**
 * Main Application Entry Point
 */

 import { store } from './store.js';
 import { router } from './router.js';
 
 import { renderDashboard } from './pages/dashboard.js';
import { renderSettings } from './pages/settings.js';
import { renderItems } from './pages/items.js';
import { renderCustomers } from './pages/customers.js';
import { renderInvoiceEditor } from './pages/invoice-editor.js';
import { renderInvoices } from './pages/invoices.js';
import { renderInvoicePreview } from './pages/invoice-preview.js';
 
 // DOM Elements
 const mobileMenuBtn = document.getElementById('mobile-menu-btn');
 const sidebar = document.getElementById('sidebar');
 const themeToggleBtn = document.getElementById('theme-toggle');
 
 // Initialize App
 function init() {
     // 1. Apply Initial Theme from Store
     const settings = store.settings;
     if (settings.themeColor) {
         document.documentElement.style.setProperty('--color-accent', settings.themeColor);
     }
     if (settings.themeMode) {
         document.body.className = `theme-${settings.themeMode}`;
     }
 
     // 2. Setup Event Listeners
     setupEventListeners();
 
     // 3. Register Routes
     router.addRoute('/', renderDashboard, 'Dashboard');
     router.addRoute('/invoices', renderInvoices, 'Invoices');
     router.addRoute('/invoices/new', renderInvoiceEditor, 'New Invoice');
     router.addRoute('/invoices/edit/:id', renderInvoiceEditor, 'Edit Invoice');
     router.addRoute('/invoices/preview/:id', renderInvoicePreview, 'Invoice Preview');
     router.addRoute('/customers', renderCustomers, 'Customers');
     router.addRoute('/items', renderItems, 'Items');
     router.addRoute('/settings', renderSettings, 'Settings');
 
     // 4. Start Router
     router.handleRoute();
 }
 
 function setupEventListeners() {
     // Mobile Menu Toggle
     if (mobileMenuBtn && sidebar) {
         mobileMenuBtn.addEventListener('click', () => {
             sidebar.classList.toggle('open');
         });
     }
 
     // Theme Toggle (Quick action)
     if (themeToggleBtn) {
         themeToggleBtn.addEventListener('click', () => {
             const currentMode = store.settings.themeMode || 'light';
             const newMode = currentMode === 'light' ? 'dark' : 'light';
             store.updateSettings({ themeMode: newMode });
         });
     }
 
     // Close sidebar on mobile when navigating
     document.querySelectorAll('.nav-item').forEach(item => {
         item.addEventListener('click', () => {
             if (window.innerWidth <= 768 && sidebar) {
                 sidebar.classList.remove('open');
             }
         });
     });
 }
 
 // Run init on load
 document.addEventListener('DOMContentLoaded', init);
