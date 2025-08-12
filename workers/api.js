// Main API Worker
import { handleProducts } from './handlers/products.js';
import { handleAvailability } from './handlers/availability.js';
import { handleCheckout } from './handlers/checkout.js';
import { handleWebhook } from './handlers/webhook.js';

export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);
        const path = url.pathname;
        
        // CORS headers
        const corsHeaders = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
        };
        
        // Handle OPTIONS request
        if (request.method === 'OPTIONS') {
            return new Response(null, { headers: corsHeaders });
        }
        
        try {
            // Route handling
            if (path === '/api/products' && request.method === 'GET') {
                return await handleProducts(request, env);
            }
            
            if (path === '/api/availability' && request.method === 'GET') {
                return await handleAvailability(request, env);
            }
            
            if (path === '/api/create-checkout' && request.method === 'POST') {
                return await handleCheckout(request, env);
            }
            
            if (path === '/api/stripe-webhook' && request.method === 'POST') {
                return await handleWebhook(request, env);
            }
            
            if (path === '/api/reserve-slot' && request.method === 'POST') {
                return await handleReserveSlot(request, env);
            }
            
            // 404 for unmatched routes
            return new Response('Not Found', { status: 404, headers: corsHeaders });
            
        } catch (error) {
            console.error('Worker error:', error);
            return new Response(
                JSON.stringify({ error: 'Internal Server Error' }),
                { 
                    status: 500, 
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
                }
            );
        }
    }
};

async function handleReserveSlot(request, env) {
    const data = await request.json();
    const { date, time, duration } = data;
    
    // Generate reservation ID
    const reservationId = crypto.randomUUID();
    
    // Store reservation temporarily (expires in 10 minutes)
    await env.SESSIONS.put(
        `reservation:${reservationId}`,
        JSON.stringify({ date, time, duration }),
        { expirationTtl: 600 }
    );
    
    return new Response(
        JSON.stringify({ reservationId }),
        { 
            headers: { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            }
        }
    );
}
