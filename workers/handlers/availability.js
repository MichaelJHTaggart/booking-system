// Availability Handler
export async function handleAvailability(request, env) {
    const url = new URL(request.url);
    const date = url.searchParams.get('date');
    const hours = parseFloat(url.searchParams.get('hours') || '1');
    
    if (!date) {
        return new Response(JSON.stringify({ error: 'Date parameter required' }), {
            status: 400,
            headers: { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            }
        });
    }
    
    try {
        // Get day of week (0 = Sunday, 6 = Saturday)
        const dateObj = new Date(date);
        const dayOfWeek = dateObj.getDay();
        
        // Get default availability for this day
        const defaultSlots = await env.DB.prepare(
            'SELECT * FROM default_availability WHERE day_of_week = ? AND is_available = 1'
        ).bind(dayOfWeek).all();
        
        // Get existing bookings for this date
        const bookings = await env.DB.prepare(
            'SELECT start_time, end_time FROM bookings WHERE booking_date = ? AND status != ?'
        ).bind(date, 'cancelled').all();
        
        // Get temporary reservations
        const reservations = await env.DB.prepare(
            'SELECT start_time, end_time FROM slot_reservations WHERE booking_date = ? AND expires_at > datetime("now")'
        ).bind(date).all();
        
        // TODO: Fetch Google Calendar events
        // const googleEvents = await fetchGoogleCalendarEvents(date, env);
        
        // Generate available time slots
        const slots = generateTimeSlots(
            defaultSlots.results,
            [...bookings.results, ...reservations.results],
            hours
        );
        
        return new Response(JSON.stringify({ slots }), {
            headers: { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            }
        });
    } catch (error) {
        console.error('Error checking availability:', error);
        return new Response(JSON.stringify({ error: 'Failed to check availability' }), {
            status: 500,
            headers: { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            }
        });
    }
}

function generateTimeSlots(defaultSlots, busySlots, duration) {
    const slots = [];
    const slotDuration = duration * 60; // Convert hours to minutes
    
    defaultSlots.forEach(defaultSlot => {
        const startTime = parseTime(defaultSlot.start_time);
        const endTime = parseTime(defaultSlot.end_time);
        
        for (let time = startTime; time + slotDuration <= endTime; time += 30) {
            const slotStart = formatTime(time);
            const slotEnd = formatTime(time + slotDuration);
            
            // Check if this slot overlaps with any busy periods
            const isAvailable = !busySlots.some(busy => {
                return timesOverlap(slotStart, slotEnd, busy.start_time, busy.end_time);
            });
            
            slots.push({
                time: slotStart,
                endTime: slotEnd,
                available: isAvailable
            });
        }
    });
    
    return slots;
}

function parseTime(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

function formatTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

function timesOverlap(start1, end1, start2, end2) {
    return start1 < end2 && end1 > start2;
}
