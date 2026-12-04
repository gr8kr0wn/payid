// Supabase Edge Function: Official Email Code Delivery
// Deploy with: supabase functions deploy send-code-email
// Set secret: supabase secrets set RESEND_API_KEY=re_xxxxxxxxx

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { orderId, customerEmail, senderEmail, regionCode, deliveredCodes } = await req.json();
    const resendApiKey = Deno.env.get('RESEND_API_KEY');

    if (!resendApiKey) {
      return new Response(
        JSON.stringify({
          success: true,
          simulated: true,
          message: `Simulated dispatch from ${senderEmail} to ${customerEmail} (Set RESEND_API_KEY for live email).`
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    const codesHtml = deliveredCodes
      .map(
        (c: { productTitle: string; code: string; regionCode: string }) =>
          `<div style="padding:12px;margin:8px 0;background:#15102b;border:1px solid #7c3aed;border-radius:8px;">
            <div style="color:#cbd5e1;font-size:12px;">${c.productTitle} (${c.regionCode})</div>
            <div style="color:#a78bfa;font-size:20px;font-weight:bold;letter-spacing:2px;font-family:monospace;">${c.code}</div>
          </div>`
      )
      .join('');

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: `V-Buy Official Delivery <${senderEmail || 'delivery@v-buy.gg'}>`,
        to: [customerEmail],
        subject: `Your Fortnite V-Bucks Code(s) — Order ${orderId}`,
        html: `
          <div style="font-family:sans-serif;background:#070510;color:#f8fafc;padding:24px;border-radius:12px;">
            <h2 style="color:#a78bfa;">Thank you for your V-Buy order (${orderId})!</h2>
            <p>Your ${regionCode} digital code(s) have been verified and dispatched:</p>
            ${codesHtml}
            <p style="margin-top:16px;font-size:13px;color:#94a3b8;">
              Redeem at <a href="https://www.fortnite.com/vbuckscard" style="color:#38bdf8;">fortnite.com/vbuckscard</a>
            </p>
          </div>
        `,
      }),
    });

    const data = await res.json();
    return new Response(JSON.stringify({ success: res.ok, data }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: res.ok ? 200 : 400,
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});
