import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
type Ctx={params:Promise<{slug:string}>};export async function GET(_:Request,{params}:Ctx){const{slug}=await params;const s=await createClient();const{data,error}=await s.rpc("gallery_public_context_v1",{p_slug:slug});if(error)return NextResponse.json({ok:false,error:error.message},{status:400});return NextResponse.json(data,{headers:{"Cache-Control":"no-store"}})}
