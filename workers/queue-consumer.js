// Queue Consumer for Async Tasks
import { GoogleCalendar } from './google-calendar.js';

export default {
    async queue(batch, env) {
        for (const message of batch.messages) {
            try {
                const data = message.body;
                
                if (data.type === 'create_calendar_event') {
                    const calendar = new GoogleCalendar(env);
                    
                    // Calculate end time
                    const [hours, minutes] = data.startTime.split(':').map(Number);
                    const totalMinutes = hours * 60 + minutes + (data.duration * 60);
                    const endHours = Math.floor(totalMinutes / 60);
                    const endMinutes = totalMinutes % 60;
                    const endTime = `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
                    
                    // Create calendar event
                    const eventId = await calendar.createEvent({
                        date: data.date,
                        startTime: data.startTime,
                        endTime: endTime,
                        customerEmail: data.customerEmail,
                        serviceName: 'Service Booking'
                    });
                    
                    // Update booking with Google event ID
                    await env.DB.prepare(
                        'UPDATE bookings SET google_event_id = ? WHERE id = ?'
                    ).bind(eventId, data.bookingId).run();
                    
                    // Acknowledge message
                    message.ack();
                }
            } catch (error) {
                console.error('Queue processing error:', error);
                // Retry the message
                message.retry();
            }
        }
    }
};
