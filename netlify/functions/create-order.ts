import { createClient } from '@supabase/supabase-js';

interface CreateOrderItemInput {
  productId: string;
  categorySlug: string;
  quantity: number;
}

interface CreateOrderPayload {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  city?: string;
  postalCode?: string;
  deliveryNotes?: string;
  paymentMethod?: 'cod' | 'card';
  items: CreateOrderItemInput[];
}

function getCorsHeaders(requestOrigin: string | undefined) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN || '';
  const origin = allowedOrigin && requestOrigin === allowedOrigin ? requestOrigin : allowedOrigin || 'null';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
  };
}

export const handler = async (event: {
  httpMethod: string;
  headers: Record<string, string | undefined>;
  body: string | null;
}) => {
  const headers = getCorsHeaders(event.headers.origin || event.headers.Origin);

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Server database configuration is missing.' }),
    };
  }

  let payload: CreateOrderPayload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid JSON request body.' }) };
  }

  if (
    !payload.customerName?.trim() ||
    !payload.customerEmail?.trim() ||
    !payload.customerPhone?.trim() ||
    !payload.deliveryAddress?.trim() ||
    !Array.isArray(payload.items) ||
    payload.items.length === 0
  ) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: 'Missing required customer details or order items.' }),
    };
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const { data, error } = await supabaseAdmin.rpc('place_order', {
      p_customer_name: payload.customerName.trim(),
      p_customer_email: payload.customerEmail.trim().toLowerCase(),
      p_customer_phone: payload.customerPhone.trim(),
      p_delivery_address: payload.deliveryAddress.trim(),
      p_city: (payload.city || 'Karachi').trim(),
      p_postal_code: (payload.postalCode || '').trim(),
      p_delivery_notes: (payload.deliveryNotes || '').trim(),
      p_payment_method: payload.paymentMethod === 'card' ? 'card' : 'cod',
      p_items: payload.items.map((item) => ({
        productId: item.productId,
        categorySlug: item.categorySlug,
        quantity: Number(item.quantity),
      })),
    });

    if (error) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: error.message }) };
    }

    return { statusCode: 201, headers, body: JSON.stringify({ order: data }) };
  } catch {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Unable to process order right now. Please try again.' }),
    };
  }
};
