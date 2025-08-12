// Products Handler - Fetches from Stripe
export async function handleProducts(request, env) {
    // Check cache first
    const cached = await env.CACHE.get('products', { type: 'json' });
    if (cached) {
        return new Response(JSON.stringify(cached), {
            headers: { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            }
        });
    }
    
    try {
        // Fetch from Stripe
        const response = await fetch('https://api.stripe.com/v1/products?active=true&expand[]=data.default_price', {
            headers: {
                'Authorization': `Bearer ${env.STRIPE_SECRET_KEY}`,
            }
        });
        
        const data = await response.json();
        
        // Format products
        const products = data.data.map(product => ({
            id: product.id,
            name: product.name,
            description: product.description,
            price: product.default_price?.unit_amount || 0,
            currency: product.default_price?.currency || 'usd',
            metadata: product.metadata
        }));
        
        // Cache for 5 minutes
        await env.CACHE.put('products', JSON.stringify({ products }), {
            expirationTtl: 300
        });
        
        return new Response(JSON.stringify({ products }), {
            headers: { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            }
        });
    } catch (error) {
        console.error('Error fetching products:', error);
        return new Response(JSON.stringify({ error: 'Failed to fetch products' }), {
            status: 500,
            headers: { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            }
        });
    }
}
