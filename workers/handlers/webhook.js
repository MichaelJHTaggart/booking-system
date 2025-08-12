// Stripe Webhook Handler
export async function handleWebhook(request, env) {
    try {
        // Verify webhook signature
        const signature = request.headers.get('stripe-signature');
        const body = await request.text();
        
        // TODO: Verify signature with Stripe webhook secret
        // const event = stripe.webhooks.constructEvent(body, signature, env.STRIPE_WEBHOOK_SECRET);
        
        const event = JSON.parse(body);
        
        if (event.type === 'checkout.session.completed') {
            const session = event.data.object;
            
            // Create booking in database
            const bookingId = crypto.randomUUID();
            await env.DB.prepare(`
                INSERT INTO bookings (
                    id, stripe_session_id, stripe_product_id, 
                    customer_email, booking_date, start_time, 
                    end_time, duration_hours, status, amount
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).bind(
                bookingId,
                session.id,
                session.metadata.product_id,
                session.customer_email,
                session.metadata.booking_date,
                session.metadata.booking_time,
                calculateEndTime(session.metadata.booking_time, session.metadata.duration_hours),
                session.metadata.duration_hours,
                'confirmed',
                session.amount_total
            ).run();
            
            // Queue Google Calendar event creation
            await env.BOOKING_QUEUE.send({
                type: 'create_calendar_event',
                bookingId,
                date: session.metadata.booking_date,
                startTime: session.metadata.booking_time,
                duration: session.metadata.duration_hours,
                customerEmail: session.customer_email
            });
        }
        
        return new Response(JSON.stringify({ received: true }), {
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('Webhook error:', error);
        return new Response(JSON.stringify({ error: 'Webhook processing failed' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

function calculateEndTime(startTime, durationHours) {
    const [hours, minutes] = startTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + (durationHours * 60);
    const endHours = Math.floor(totalMinutes / 60);
    const endMinutes = totalMinutes % 60;
    return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
}
