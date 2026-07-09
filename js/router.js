/**
 * Router
 * Minimal hash-based router for Single Page Application
 */

 class Router {
     constructor() {
         this.routes = {};
         this.currentRoute = null;
         
         // Listen for hash changes
         window.addEventListener('hashchange', () => this.handleRoute());
     }
 
     // Register a route
     addRoute(path, renderFunction, title) {
         this.routes[path] = { renderFunction, title };
     }
 
     // Handle the current route
     async handleRoute() {
         let path = window.location.hash.slice(1) || '/';
         
         // Basic param matching (e.g., /invoices/123)
         let matchedRoute = this.routes[path];
         let params = null;
 
         if (!matchedRoute) {
             // Check for dynamic routes like /invoices/:id
             for (const routePath in this.routes) {
                 if (routePath.includes(':')) {
                     const routeParts = routePath.split('/');
                     const pathParts = path.split('/');
                     
                     if (routeParts.length === pathParts.length) {
                         let match = true;
                         let tempParams = {};
                         
                         for (let i = 0; i < routeParts.length; i++) {
                             if (routeParts[i].startsWith(':')) {
                                 tempParams[routeParts[i].slice(1)] = pathParts[i];
                             } else if (routeParts[i] !== pathParts[i]) {
                                 match = false;
                                 break;
                             }
                         }
                         
                         if (match) {
                             matchedRoute = this.routes[routePath];
                             params = tempParams;
                             break;
                         }
                     }
                 }
             }
         }
 
         if (!matchedRoute) {
             // Fallback to home
             path = '/';
             matchedRoute = this.routes['/'];
         }
 
         this.currentRoute = path;
 
         // Update Title
         const pageTitleEl = document.getElementById('page-title');
         if (pageTitleEl && matchedRoute.title) {
             pageTitleEl.textContent = matchedRoute.title;
         }
 
         // Update Sidebar active state
         document.querySelectorAll('.nav-item').forEach(el => {
             el.classList.remove('active');
             const route = el.getAttribute('data-route');
             if (route && (path === route || (route !== '/' && path.startsWith(route)))) {
                 el.classList.add('active');
             }
         });
 
         // Render the view
         const viewContainer = document.getElementById('view-container');
         if (viewContainer) {
             viewContainer.innerHTML = '<div class="loading">Loading...</div>'; // Simple loader
             try {
                 await matchedRoute.renderFunction(viewContainer, params);
             } catch (e) {
                 console.error('Error rendering route:', e);
                 viewContainer.innerHTML = '<div class="error">Failed to load view.</div>';
             }
         }
     }
 
     // Navigate to a specific route programmatically
     navigate(path) {
         window.location.hash = path;
     }
 }
 
 export const router = new Router();
