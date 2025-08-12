// Calendar Module
export class Calendar {
    constructor() {
        this.selectedDate = null;
        this.selectedTime = null;
        this.serviceDuration = 1;
    }
    
    init(serviceDuration) {
        this.serviceDuration = serviceDuration;
        this.renderDatePicker();
    }
    
    renderDatePicker() {
        const container = document.getElementById('date-picker');
        container.innerHTML = '<h3>Select Date</h3>';
        
        // Simple date picker - replace with a proper calendar library
        const today = new Date();
        const datesGrid = document.createElement('div');
        datesGrid.className = 'dates-grid';
        
        for (let i = 0; i < 30; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            
            const dateBtn = document.createElement('button');
            dateBtn.className = 'date-btn';
            dateBtn.textContent = date.toLocaleDateString();
            dateBtn.dataset.date = date.toISOString().split('T')[0];
            
            dateBtn.addEventListener('click', (e) => {
                this.selectDate(e.target.dataset.date);
            });
            
            datesGrid.appendChild(dateBtn);
        }
        
        container.appendChild(datesGrid);
    }
    
    async selectDate(date) {
        this.selectedDate = date;
        
        // Fetch available times for this date
        const times = await this.fetchAvailableTimes(date);
        this.renderTimeSlots(times);
    }
    
    async fetchAvailableTimes(date) {
        try {
            const response = await fetch(`/api/availability?date=${date}&hours=${this.serviceDuration}`);
            const data = await response.json();
            return data.slots || [];
        } catch (error) {
            console.error('Failed to fetch availability:', error);
            return [];
        }
    }
    
    renderTimeSlots(slots) {
        const container = document.getElementById('time-slots');
        container.innerHTML = '<h3>Select Time</h3>';
        
        if (slots.length === 0) {
            container.innerHTML += '<p>No available times for this date</p>';
            return;
        }
        
        slots.forEach(slot => {
            const btn = document.createElement('button');
            btn.className = `time-slot ${!slot.available ? 'unavailable' : ''}`;
            btn.textContent = slot.time;
            btn.disabled = !slot.available;
            
            if (slot.available) {
                btn.addEventListener('click', () => this.selectTime(slot.time));
            }
            
            container.appendChild(btn);
        });
    }
    
    selectTime(time) {
        // Update UI
        document.querySelectorAll('.time-slot').forEach(slot => {
            slot.classList.remove('selected');
        });
        event.target.classList.add('selected');
        
        // Update state
        this.selectedTime = time;
        
        // Enable confirm button
        document.getElementById('confirm-booking').disabled = false;
        
        // Store in parent app state
        if (window.bookingApp) {
            window.bookingApp.state.selectedDate = this.selectedDate;
            window.bookingApp.state.selectedTime = this.selectedTime;
        }
    }
}
