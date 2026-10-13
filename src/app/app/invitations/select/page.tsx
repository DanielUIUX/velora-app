import Link from "next/link";
import {redirect,notFound} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {isStoryCollection,storyCollections} from "@/lib/velora/story-collections";
export default async function SelectInvitation({searchParams}:{searchParams:Promise<{model?:string}>}){
 const {model}=await searchParams;
 if(!model||!isStoryCollection(model))notFound();
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect(`/login?next=${encodeURIComponent(`/app/invitations/select?model=${model}`)}`);
 const {data:weddings,error}=await supabase.from("weddings").select("id,title,partner_one_name,partner_two_name").order("created_at",{ascending:false});
 if(error)throw new Error("Nu am putut încărca nunțile tale.");
 return <main className="mx-auto w-full max-w-3xl p-6 text-[#24231d]"><p className="text-sm tracking-widest">VELORA · {storyCollections[model].name}</p><h1 className="my-6 font-serif text-4xl">Pentru ce nuntă pregătim invitația?</h1><p>Alegi modelul în editor. Numele și fotografiile existente se păstrează.</p><div className="my-8 grid gap-4">{weddings?.map(w=><Link className="rounded-2xl border border-[#d6cebf] p-6" key={w.id} href={`/app/weddings/${w.id}/invitation?model=${model}`}>{w.title||[w.partner_one_name,w.partner_two_name].filter(Boolean).join(" & ")} →</Link>)}</div><Link href={`/app/weddings/new?model=${model}`} className="inline-block rounded-xl bg-[#24231d] p-4 text-white">Creează o nuntă</Link></main>;
}
