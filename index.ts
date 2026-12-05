import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
Deno.serve(async (req) => {
  const auth = req.headers.get('Authorization');
  if (!auth) return new Response('Unauthorized', {status:401});
  const userClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: auth } }
  });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return new Response('Unauthorized', {status:401});
  const body = await req.json().catch(()=>({}));
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: membership } = await admin.from('tenant_members').select('tenant_id')
    .eq('user_id', user.id).eq('tenant_id', body.tenantId).maybeSingle();
  if (!membership) return new Response('Forbidden', {status:403});
  const { data, error } = await admin.from('bookings').select('id,customer_name,customer_phone,car_label,status,created_at')
    .eq('tenant_id', membership.tenant_id).order('created_at',{ascending:false}).limit(100);
  if (error) return Response.json({error:'query_failed'},{status:500});
  return Response.json({bookings:data});
});
