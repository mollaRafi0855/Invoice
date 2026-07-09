/**
 * UI Components
 * Handles Toasts and Modals
 */

 // Toast Notifications
 export function showToast(message, type = 'success', title = '') {
     const container = document.getElementById('toast-container');
     if (!container) return;
 
     const toast = document.createElement('div');
     toast.className = `toast toast-${type}`;
     
     let icon = 'ph-check-circle';
     if (type === 'error') icon = 'ph-x-circle';
     if (type === 'warning') icon = 'ph-warning-circle';
 
     toast.innerHTML = `
         <i class="ph ${icon} toast-icon"></i>
         <div class="toast-content">
             ${title ? `<div class="toast-title">${title}</div>` : ''}
             <div class="toast-message">${message}</div>
         </div>
         <button class="toast-close"><i class="ph ph-x"></i></button>
     `;
 
     container.appendChild(toast);
 
     // Setup close button
     const closeBtn = toast.querySelector('.toast-close');
     
     const removeToast = () => {
         toast.classList.add('removing');
         toast.addEventListener('animationend', () => {
             if (toast.parentElement) {
                 toast.remove();
             }
         });
     };
 
     closeBtn.addEventListener('click', removeToast);
 
     // Auto remove after 3 seconds
     setTimeout(removeToast, 3000);
 }
 
 // Modal Dialog
 export function showModal({ title, content, onConfirm, onCancel, confirmText = 'Confirm', cancelText = 'Cancel', type = 'default' }) {
     // Create overlay
     const overlay = document.createElement('div');
     overlay.className = 'modal-overlay';
 
     // Determine confirm button class
     const confirmBtnClass = type === 'danger' ? 'btn-danger' : 'btn-primary';
 
     overlay.innerHTML = `
         <div class="modal">
             <div class="modal-header">
                 <h2 class="modal-title">${title}</h2>
                 <button class="modal-close"><i class="ph ph-x"></i></button>
             </div>
             <div class="modal-body">
                 ${typeof content === 'string' ? content : ''}
             </div>
             <div class="modal-footer">
                 <button class="btn btn-ghost modal-btn-cancel">${cancelText}</button>
                 <button class="btn ${confirmBtnClass} modal-btn-confirm">${confirmText}</button>
             </div>
         </div>
     `;
 
     // If content is an element, append it
     if (typeof content !== 'string') {
         overlay.querySelector('.modal-body').appendChild(content);
     }
 
     document.body.appendChild(overlay);
 
     // Force reflow
     overlay.offsetHeight;
     overlay.classList.add('active');
 
     const closeModal = () => {
         overlay.classList.remove('active');
         setTimeout(() => {
             if (overlay.parentElement) {
                 overlay.remove();
             }
         }, 150); // Matches transition time
     };
 
     // Event listeners
     overlay.querySelector('.modal-close').addEventListener('click', () => {
         if (onCancel) onCancel();
         closeModal();
     });
 
     overlay.querySelector('.modal-btn-cancel').addEventListener('click', () => {
         if (onCancel) onCancel();
         closeModal();
     });
 
     overlay.querySelector('.modal-btn-confirm').addEventListener('click', () => {
         if (onConfirm) onConfirm();
         closeModal();
     });
 
     // Close on click outside
     overlay.addEventListener('click', (e) => {
         if (e.target === overlay) {
             if (onCancel) onCancel();
             closeModal();
         }
     });
 }
