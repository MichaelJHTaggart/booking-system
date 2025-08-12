// Main Application JavaScript
import { Calendar } from './calendar.js';
import { ProductService } from './products.js';
import { BookingService } from './booking.js';

class BookingApp {
    constructor() {
        this.state = {
            selectedProduct: null,
            selectedDate: null,
            selectedTime: null,
            serviceDuration: null
        };
        
        this.init();
    }
    
    async init() {
        console.log('Initializing booking app...');
        
        // Initialize services
        this.productService = new ProductService();
        this.calendar = new Calendar();
        this.bookingService = new BookingService();
        
        // Load products
        await this.loadProducts();
        
        // Setup event listeners
        this.setupEventListeners();
    }
    
    async loadProducts() {
        try {
            const products = await this.productService.fetchProducts();
            this.displayProducts(products);
        } catch (error) {
            console.error('Failed to load products:', error);
            this.showError('Failed to load products. Please refresh the page.');
        }
    }
    
    displayProducts(products) {
        const container = document.getElementById('products-container');
        container.innerHTML = '';
        
        products.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';
            card.dataset.productId = product.id;
            card.dataset.duration = product.metadata?.service_hours || 1;
            
            card.innerHTML = `
                <h3>${product.name}</h3>
                <p>${product.description || ''}</p>
                <div class="product-price">$${(product.price / 100).toFixed(2)}</div>
                <div class="product-duration">${product.metadata?.service_hours || 1} hours</div>
            `;
            
            card.addEventListener('click', () => this.selectProduct(product));
            container.appendChild(card);
        });
    }
    
    selectProduct(product) {
        // Update UI
        document.querySelectorAll('.product-card').forEach(card => {
            card.classList.remove('selected');
        });
        event.currentTarget.classList.add('selected');
        
        // Update state
        this.state.selectedProduct = product;
        this.state.serviceDuration = product.metadata?.service_hours || 1;
        
        // Show calendar
        this.showStep('calendar-section');
        this.calendar.init(this.state.serviceDuration);
    }
    
    showStep(stepId) {
        document.querySelectorAll('.step').forEach(step => {
            step.classList.remove('active');
        });
        document.getElementById(stepId).classList.add('active');
    }
    
    setupEventListeners() {
        document.getElementById('back-to-products').addEventListener('click', () => {
            this.showStep('products-section');
        });
        
        document.getElementById('confirm-booking').addEventListener('click', async () => {
            await this.proceedToCheckout();
        });
    }
    
    async proceedToCheckout() {
        this.showStep('loading-section');
        
        try {
            const checkoutUrl = await this.bookingService.createCheckout({
                productId: this.state.selectedProduct.id,
                date: this.state.selectedDate,
                time: this.state.selectedTime,
                duration: this.state.serviceDuration
            });
            
            window.location.href = checkoutUrl;
        } catch (error) {
            console.error('Checkout failed:', error);
            this.showError('Failed to create checkout session.');
            this.showStep('calendar-section');
        }
    }
    
    showError(message) {
        // TODO: Implement proper error display
        alert(message);
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new BookingApp();
});
