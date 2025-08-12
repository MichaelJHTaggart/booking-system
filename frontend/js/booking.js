// Booking Service Module
export class BookingService {
    async createCheckout(bookingData) {
        try {
            const response = await fetch('/api/create-checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(bookingData)
            });
            
            if (!response.ok) throw new Error('Failed to create checkout');
            
            const data = await response.json();
            return data.checkoutUrl;
        } catch (error) {
            console.error('Error creating checkout:', error);
            throw error;
        }
    }
    
    async reserveSlot(date, time, duration) {
        try {
            const response = await fetch('/api/reserve-slot', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ date, time, duration })
            });
            
            if (!response.ok) throw new Error('Failed to reserve slot');
            
            const data = await response.json();
            return data.reservationId;
        } catch (error) {
            console.error('Error reserving slot:', error);
            throw error;
        }
    }
}
