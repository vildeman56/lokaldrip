import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publicKey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const secret=process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if(!url||!publicKey||!secret)return NextResponse.json({error:"Configuration serveur incomplète."},{status:503});
  const token=request.headers.get("authorization")?.replace(/^Bearer\s+/i,"");
  if(!token)return NextResponse.json({error:"Authentification requise."},{status:401});
  const auth=createClient(url,publicKey,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:{user},error:authError}=await auth.auth.getUser(token);
  if(authError||!user)return NextResponse.json({error:"Session invalide."},{status:401});
  const body=await request.json().catch(()=>null);
  const subscription=body?.subscription;
  if(!subscription?.endpoint||!subscription?.keys?.p256dh||!subscription?.keys?.auth)return NextResponse.json({error:"Abonnement push invalide."},{status:400});
  const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
  const {error}=await admin.from("push_subscriptions").upsert({user_id:user.id,endpoint:subscription.endpoint,subscription,updated_at:new Date().toISOString()},{onConflict:"endpoint"});
  if(error)return NextResponse.json({error:"Enregistrement de l'abonnement impossible."},{status:500});
  return NextResponse.json({ok:true});
}
