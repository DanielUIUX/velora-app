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

## Aria și limita video

Fallback-ul în cod eliberează sigiliul, rotește/retrage separat panglicile și deschide foile pe balamale. Hârtia statică de sub foi are decupaj, astfel încât să nu acopere hero-ul deja încărcat. Hero-ul și coperta sunt centrate în aceeași scenă; ilustrația și textele nu sunt întinse.

Acesta este un efect în straturi, nu o simulare de țesătură și nu o replică fizică exactă a referinței video. Generarea Kling 3.0 Pro aprobată la 8,75 credite a fost refuzată de Higgsfield cu „Requires plus plan or higher”. Soldul verificat ulterior a rămas 10 credite. Încercarea în modul standard, cotată la 7,5 credite în același buget, a fost și ea refuzată: „Requires basic plan or higher”. Niciun job/video creat. Nu se afirmă că există un film final.

## Verificare

`node --test tests/invitation-audio.test.mjs` verifică pornirea sincronă, oprirea/reluarea, promisiunile întârziate, erorile reale și anularea fade-ului la demontare. Pentru QA vizual: 390×844 și desktop, deschidere completă, omitere, fără sunet, reluare, preferință păstrată după reload. Testarea într-un viewport mobil desktop nu înlocuiește Safari iPhone / Chrome Android pe dispozitive reale.
