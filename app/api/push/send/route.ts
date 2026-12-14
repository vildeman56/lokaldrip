import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import webpush from "web-push";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publicKey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const secret=process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  const vapidPublic=process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const vapidPrivate=process.env.VAPID_PRIVATE_KEY;
  const vapidSubject=process.env.VAPID_SUBJECT;
  if(!url||!publicKey||!secret||!vapidPublic||!vapidPrivate||!vapidSubject)return NextResponse.json({error:"Notifications push non configurées."},{status:503});
  const token=request.headers.get("authorization")?.replace(/^Bearer\s+/i,"");
  if(!token)return NextResponse.json({error:"Authentification requise."},{status:401});
  const auth=createClient(url,publicKey,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:{user},error:authError}=await auth.auth.getUser(token);
  if(authError||!user)return NextResponse.json({error:"Session invalide."},{status:401});
  const body=await request.json().catch(()=>null);
  if(typeof body?.messageId!=="string")return NextResponse.json({error:"Message invalide."},{status:400});
  const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:message,error:messageError}=await admin.from("messages").select("id,conversation_id,sender_id,body").eq("id",body.messageId).single();
  if(messageError||!message||message.sender_id!==user.id)return NextResponse.json({error:"Message introuvable ou non autorisé."},{status:403});
  const {data:conversation,error:conversationError}=await admin.from("conversations").select("buyer_id,seller_id").eq("id",message.conversation_id).single();
  if(conversationError||!conversation||(conversation.buyer_id!==user.id&&conversation.seller_id!==user.id))return NextResponse.json({error:"Conversation non autorisée."},{status:403});
  const recipient=conversation.buyer_id===user.id?conversation.seller_id:conversation.buyer_id;
  const [{data:profile},{data:subscriptions}]=await Promise.all([
    admin.from("profiles").select("display_name,username").eq("id",user.id).maybeSingle(),
    admin.from("push_subscriptions").select("id,subscription").eq("user_id",recipient)
  ]);
  const sender=profile?.display_name||profile?.username||"Un membre";
  webpush.setVapidDetails(vapidSubject,vapidPublic,vapidPrivate);
  const payload=JSON.stringify({title:"Nouveau message de "+sender,body:String(message.body).slice(0,140),url:"/messages",tag:"lokaldrip-"+message.conversation_id});
  const results=await Promise.all((subscriptions||[]).map(async item=>{try{await webpush.sendNotification(item.subscription,payload);return null;}catch(error:any){if(error?.statusCode===404||error?.statusCode===410){await admin.from("push_subscriptions").delete().eq("id",item.id);}return error?.statusCode===404||error?.statusCode===410?null:"failed";}}));
  return NextResponse.json({ok:true,sent:(subscriptions||[]).length-results.filter(Boolean).length});
}
