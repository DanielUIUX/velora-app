export const trilogy = {
 serata: {
  name: "Serata", label: "O VIAȚĂ ÎN DUET", tagline: "O seară. Două inimi. O poveste.",
  intro: "Primul act al unei vieți împreună.", opening: "Ridică draperiile",
  storyTitle: "Primul act: noi doi",
  story: "Ne-am întâlnit într-o lume grăbită și am ales, în fiecare zi, să rămânem. Acum scriem împreună cel mai frumos capitol: căsătoria noastră. Vă invităm să ne fiți alături la începutul unei vieți în duet.",
  scheduleTitle: "Programul serii", galleryTitle: "Scene din viața noastră", locationTitle: "Scena promisiunii noastre", rsvpTitle: "Un loc în povestea noastră", guestbookTitle: "Cuvinte după aplauze",
  accent: "#6d1022", paper: "#f3e7d3", text: "#49151b", collection: "Cinematică",
  openingDescription: "Catifeaua se retrage și dezvăluie primul act al nunții noastre.", duration: 2800,
 },
 limona: {
  name: "Limona", label: "ACELAȘI DRUM, ÎMPREUNĂ", tagline: "Ne întâlnim acolo unde începe pentru totdeauna.",
  intro: "Unde marea întâlnește cerul, ne spunem DA.", opening: "Deschide porțile",
  storyTitle: "Drumul nostru spre DA",
  story: "Uneori, viața ne poartă pe drumuri diferite, ca mai apoi să ne aducă exact acolo unde trebuie. Printre orașe, planuri, visuri și mii de momente, am construit o poveste simplă și frumoasă: noi. Iar acum, alegem să o sărbătorim împreună, acolo unde marea întâlnește cerul.",
  scheduleTitle: "O zi sub soarele nostru", galleryTitle: "Priveliști de păstrat", locationTitle: "Acolo unde spunem DA", rsvpTitle: "Ne întâlnim la malul mării?", guestbookTitle: "O carte poștală cu drag",
  accent: "#123d66", paper: "#f5eddf", text: "#101d39", collection: "Cinematică",
  openingDescription: "Obloanele albastre se deschid spre o ceremonie printre lămâi și mare.", duration: 2900,
 },
 perla: {
  name: "Perla", label: "O PROMISIUNE DE PĂSTRAT", tagline: "O promisiune pentru toate zilele.",
  intro: "Dragostea rămâne.", opening: "Deschide promisiunea",
  storyTitle: "Ce păstrăm pentru totdeauna",
  story: "Nu este doar o zi, ci începutul unei povești pe care o vom trăi mereu împreună. Promitem să ne alegem în fiecare zi, să ne fim sprijin, inspirație și acasă, indiferent de drumurile pe care viața ni le va așeza în față.",
  scheduleTitle: "Clipele promisiunii", galleryTitle: "Amintiri de familie", locationTitle: "Locul începutului nostru", rsvpTitle: "Vă păstrăm aproape", guestbookTitle: "Gânduri de păstrat peste ani",
  accent: "#745333", paper: "#f7efe3", text: "#35251e", collection: "Clasică & editorială",
  openingDescription: "Închizătoarea cu perlă se desprinde, iar filele de dantelă dezvăluie invitația.", duration: 3300,
 },
} as const;
export type TrilogyKey = keyof typeof trilogy;
export function isTrilogy(value: string): value is TrilogyKey { return Object.hasOwn(trilogy, value); }
