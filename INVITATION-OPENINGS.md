# Deschiderea invitațiilor

Cele 12 modele din catalog folosesc `useInvitationOpening` și `InvitationPlayback` în cele trei renderere: NewRomance, Trilogy și StoryCollection. Componentele sunt sincronizate cu velora-app-integration.

- Conținutul invitației rămâne montat în spatele copertei, cu `inert` până la deschidere. Nu se montează după animație și nu se navighează spre o pagină goală.
- `start()` se apelează direct din evenimentul click; pornește muzica înainte de timer sau animație. Redarea cu sunet la încărcarea linkului nu este garantată de browsere.
- `finish()` / `skip()` dezvăluie conținutul fără să oprească muzica. `replay()` oprește și readuce pista la început. Cleanup-ul anulează rampele de volum și oprește redarea la ieșirea din pagină.
- Mișcarea redusă omite animația. Butonul „Omite animația” apare în timpul deschiderii; după 8 secunde pe copertă există și „Intră fără animație”, inclusiv dacă un asset nu s-a încărcat.
- Nu aștepta un fișier audio pentru a afișa invitația. Dacă redarea e refuzată, butonul oferă reîncercare. Preferința fără sunet se păstrează per colecție.
- Un film de deschidere viitor trebuie să fie `muted`, `playsInline`, cu `data-invitation-opening`, poster imediat și fallback. Nu introduce numele/data în film; rămân HTML editabil. Ultimul cadru trebuie aliniat cu hero-ul real.

## Muzică

`src/lib/velora/collection-soundtracks.ts` este registrul unic. Numai Aria are momentan o piesă furnizată și integrată. Nu se atribuie automat aceeași melodie celorlalte colecții.

Aria MP3: export din WAV-ul furnizat de utilizator, 160 kbps, 1.781.595 bytes (original 15.717.660). Gain 0,24 inclus în fișier pentru dispozitivele care ignoră `audio.volume`; atac de 80 ms, ieșire de 500 ms. Componenta pornește la volum audibil și folosește o rampă suplimentară de 350 ms unde browserul o permite. Originalul WAV rămâne păstrat.

Pentru o colecție viitoare: folosește același hook și componenta de control, înregistrează doar pista aprobată pentru model, încarcă/decodează hero-ul înaintea deschiderii și păstrează decorul și coregrafia proprii.

## Randări locale gratuite: Aria și Bloom

Aria folosește filmul local `public/velora/video/aria-opening-free.{webm,mp4}`. Bloom folosește `bloom-opening-free.{webm,mp4}`: 4,5 secunde, 720×1080, fără sunet și fără texte personale. Ambele păstrează alternativa CSS dacă redarea video eșuează.

Bloom începe cu imaginea aprobată, eliberează sigiliul, retrage două benzi continue de mătase modelată 3D și deschide foile spre decorul hero. Mișcarea este construită prin keyframes în Blender; nu este o simulare fizică de țesătură și nici o reproducere exactă a nodului dintr-o filmare reală. Materialul 3D aproximează panglica fotografiată. Culorile decorului folosesc transformarea Standard, fără reinterpretare AgX.

Sursa reproductibilă Bloom: `tools/render-bloom-opening.py`, rulată cu Blender 5.2.2 LTS. Variabila `VELORA_RENDER_OUTPUT` poate selecta folderul de ieșire. Scena `.blend` și cadrele sunt în `outputs/bloom-blender` în workspace, nu în repository. Exporturile web folosesc H.264 MP4 și VP9 WebM; cadrul final conține numai decorul. Numele, data și butoanele rămân HTML editabil în invitație.

Regula pentru fiecare model existent și viitor: aceeași pornire la gest, preîncărcare, omitere, reluare și conținut montat în spate; decor, gest și coregrafie proprii. Se finalizează câte un model: Aria → Bloom → Maison → Sage Voyage, apoi restul catalogului. Nu se aplică filmul Bloom altor teme. Pista audio se adaugă numai după alegerea unei melodii pentru model; Bloom nu are încă o pistă atribuită în registrul colecțiilor.

## Istoric: limita generării externe

Fallback-ul în cod eliberează sigiliul, rotește/retrage separat panglicile și deschide foile pe balamale. Hârtia statică de sub foi are decupaj, astfel încât să nu acopere hero-ul deja încărcat. Hero-ul și coperta sunt centrate în aceeași scenă; ilustrația și textele nu sunt întinse.

Fallback-ul este un efect în straturi, nu o simulare de țesătură. Generarea Kling 3.0 Pro aprobată la 8,75 credite a fost refuzată de Higgsfield cu „Requires plus plan or higher”. Soldul verificat ulterior a rămas 10 credite. Încercarea în modul standard, cotată la 7,5 credite în același buget, a fost și ea refuzată: „Requires basic plan or higher”. Niciun job/video extern creat; filmele integrate ulterior au fost randate local cu Blender.

## Verificare

`node --test tests/invitation-audio.test.mjs` verifică pornirea sincronă, oprirea/reluarea, promisiunile întârziate, erorile reale și anularea fade-ului la demontare. Pentru QA vizual: 390×844 și desktop, deschidere completă, omitere, fără sunet, reluare, preferință păstrată după reload. Testarea într-un viewport mobil desktop nu înlocuiește Safari iPhone / Chrome Android pe dispozitive reale.
