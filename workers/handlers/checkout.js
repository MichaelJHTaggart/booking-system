// Checkout Handler - Creates Stripe checkout session
export async function handleCheckout(request, env) {
    try {
        const data = await request.json();
        const { productId, date, time, duration } = data;
        
        // Create checkout session
        const session = await createStripeCheckoutSession({
            productId,
            metadata: {
                booking_date: date,
                booking_time: time,
                duration_hours: duration
            },
            successUrl: `${env.FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
            cancelUrl: `${env.FRONTEND_URL}/cancel`
        }, env);
        
        return new Response(JSON.stringify({ checkoutUrl: session.url }), {
            headers: { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            }
        });
    } catch (error) {
        console.error('Checkout error:', error);
        return new Response(JSON.stringify({ error: 'Failed to create checkout' }), {
            status: 500,
            headers: { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            }
        });
    }
}

async function createStripeCheckoutSession(params, env) {
    const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${env.STRIPE_SECRET_KEY}`,
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
            'payment_method_types[]': 'card',
            'mode': 'payment',
            'success_url': params.successUrl,
            'cancel_url': params.cancelUrl,
            'line_items[0][price_data][product]': params.productId,
            'line_items[0][quantity]': '1',
            'metadata[booking_date]': params.metadata.booking_date,
            'metadata[booking_time]': params.metadata.booking_time,
            'metadata[duration_hours]': params.metadata.duration_hours,
        })
    });
    
    if (!response.ok) {
        throw new Error('Failed to create checkout session');
    }
    
    return response.json();
}
