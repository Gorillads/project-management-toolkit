import type { Analysis, Lang, Lens, Project, Risk, Stakeholder } from "../model/types";
import { DEFAULT_R_DIMS, DEFAULT_S_DIMS, DEFAULT_TOOLS, L, TOOLS } from "./catalog";
import { tplById } from "./templates";

export const S_CATS = ["Internal", "Investors", "Customers", "Partners", "Authorities & reps"];
export const R_CATS = ["Technical", "Organisational", "Commercial", "Financial", "External"];
export const P_GROUPS = ["Project team", "Steering committee"];

let seq = 0;
export const uid = (p: string) => `${p}${Date.now().toString(36)}${(++seq).toString(36)}`;

export function defaultAnalyses(st: Stakeholder[], lang: Lang): Analysis[] {
  const ids = (cats?: string[]) => st.filter((s) => !cats || cats.includes(s.cat)).map((s) => s.id);
  const da = lang === "da";
  return [
    { id: "pi", name: da ? "Magt / interesse" : "Power / Interest", scope: da ? "Alle interessenter" : "All stakeholders", ids: ids(), x: "interest", y: "power", grid: 2, pinned: true,
      quads: da ? { hh: "Involvér tæt", hl: "Hold tilfreds", lh: "Hold informeret", ll: "Overvåg" } : { hh: "Manage closely", hl: "Keep satisfied", lh: "Keep informed", ll: "Monitor" } },
    { id: "inv", name: da ? "Investoranalyse" : "Investor analysis", scope: da ? "Kun investorer" : "Investors only", ids: ids(["Investors"]), x: "invest", y: "influence", grid: 2, pinned: true,
      quads: da ? { hh: "Kerneejere", hl: "Indflydelsesrig, lille andel", lh: "Stor andel, passiv", ll: "Mindre ejere" } : { hh: "Core owners", hl: "Influential, small stake", lh: "Large stake, passive", ll: "Minor holders" } },
    { id: "cust", name: da ? "Kundesegmenter" : "Customer segments", scope: da ? "Kun kunder" : "Customers only", ids: ids(["Customers"]), x: "revenue", y: "churn", grid: 2,
      quads: da ? { hh: "Beskyt for enhver pris", hl: "Let at miste, lav værdi", lh: "Værdifulde og loyale", ll: "Standardservice" } : { hh: "Protect at all cost", hl: "Easy to lose, low value", lh: "Valuable and loyal", ll: "Standard service" } },
    { id: "chg", name: da ? "Forandringsparathed" : "Change readiness", scope: da ? "Kun interne" : "Internal only", ids: ids(["Internal"]), x: "affected", y: "support", grid: 2,
      quads: da ? { hh: "Ambassadører", hl: "Allierede", lh: "Modstandere at vinde", ll: "Tilskuere" } : { hh: "Champions", hl: "Allies", lh: "Resisters to win over", ll: "Bystanders" } },
    { id: "sal", name: da ? "Salience" : "Salience", scope: da ? "Alle interessenter" : "All stakeholders", ids: ids(), x: "urgency", y: "legit", grid: 5 },
  ];
}
export function defaultLenses(lang: Lang): Lens[] {
  const da = lang === "da";
  return [
    { id: "pxi", name: da ? "Sandsynlighed × konsekvens" : "Probability × Impact", x: "i", y: "p", cats: [...R_CATS], sCat: "", pinned: true },
    { id: "fin", name: da ? "Økonomisk eksponering" : "Financial exposure", x: "fin", y: "p", cats: [...R_CATS], sCat: "", pinned: true },
    { id: "soon", name: da ? "Det der rammer snart" : "What hits soon", x: "i", y: "prox", cats: [...R_CATS], sCat: "" },
    { id: "blind", name: da ? "Blinde vinkler" : "Blind spots", x: "i", y: "detect", cats: [...R_CATS], sCat: "" },
    { id: "invr", name: da ? "Risici der rører investorer" : "Risks touching investors", x: "fin", y: "p", cats: [...R_CATS], sCat: "Investors" },
  ];
}
const scoreAll = (dims: { id: string }[], v = 3) => Object.fromEntries(dims.map((d) => [d.id, v]));

/** A new, nearly empty project, pre-filled with a template's typical
 *  stakeholders and risks so the analyses have something to show. */
export function projectFromTemplate(templateId: string, lang: Lang, name?: string): Project {
  const tpl = tplById(templateId);
  const stakeholders: Stakeholder[] = tpl.groups.map(([n, cat, type], i) => ({
    id: `S${i + 1}`, title: n[lang], cat, type, org: "", need: "", links: [], sc: scoreAll(DEFAULT_S_DIMS),
  }));
  const risks: Risk[] = tpl.risks.map(([n, cat, cause, [fin, sched, res]], i) => ({
    id: `R${i + 1}`, title: n[lang], cat, cause: cause[lang], consequence: "", mit: "", status: "Open", owners: [], links: [], sc: { ...scoreAll(DEFAULT_R_DIMS), fin, sched, res },
  }));
  return {
    id: uid("prj"),
    name: name ?? (lang === "da" ? "Nyt projekt" : "New project"),
    org: "",
    templateId: tpl.id,
    phase: 0,
    currency: "DKK",
    charter: { purpose: "", inScope: "", outScope: "", budgetNote: "", goLive: "", links: [] },
    stakeholders, people: [], risks, issues: [], decisions: [], assumptions: [], changes: [], milestones: [], tasks: [], benefits: [], lessons: [], wbs: [],
    goals: [], criteria: [], deliverables: [],
    budget: [], files: [], raci: [], raciPeople: [], swot: { s: [], w: [], o: [], t: [] },
    sDims: [...DEFAULT_S_DIMS], rDims: [...DEFAULT_R_DIMS], sCats: [...S_CATS], rCats: [...R_CATS], pGroups: [...P_GROUPS],
    analyses: defaultAnalyses(stakeholders, lang), lenses: defaultLenses(lang),
    enabled: [...DEFAULT_TOOLS],
  };
}

const sd = (a: number[]) => Object.fromEntries(DEFAULT_S_DIMS.map((d, i) => [d.id, a[i]]));
const rd = (a: number[]) => Object.fromEntries(DEFAULT_R_DIMS.map((d, i) => [d.id, a[i]]));

/** The worked example: an ERP rollout at a fictional trading company. */
export function exampleProject(): Project {
  const S: Stakeholder[] = ([
    ["S1", "CFO / project sponsor", "Internal", "Internal", "Executive board", "Go-live before fiscal year end, budget held", [5, 4, 1, 5, 5, 3, 4, 5, 5, 1, 1, 3], 4, 4],
    ["S2", "IT Operations", "Internal", "Internal", "Internal IT", "Stable integrations, clear handover to support", [4, 5, 1, 4, 3, 5, 4, 4, 3, 1, 1, 5], 2, 3],
    ["S3", "Finance key users", "Internal", "Internal", "Finance dept.", "Training before month-end close", [3, 5, 1, 3, 2, 5, 4, 4, 4, 1, 1, 4], 3, 4],
    ["S4", "Warehouse staff", "Internal", "Internal", "Logistics", "Scanner workflow no slower than today", [2, 4, 1, 2, 1, 5, 3, 4, 1, 1, 1, 3], 1, 3],
    ["S5", "Sales team", "Internal", "Internal", "Sales", "Correct prices and stock in the new system", [2, 3, 1, 2, 1, 3, 2, 3, 3, 1, 1, 2], 2, 3],
    ["S6", "Pension fund (majority owner)", "Investors", "External", "Owner, 58%", "Return on the 5.9M DKK programme", [5, 2, 5, 4, 4, 2, 2, 5, 3, 1, 1, 1], 2, 3],
    ["S7", "Founding family", "Investors", "External", "Owner, 30%", "Company culture kept, no layoffs", [4, 4, 4, 3, 4, 3, 2, 5, 4, 1, 1, 2], 3, 3],
    ["S8", "Bank (credit facility)", "Investors", "External", "Lender", "Covenants met through the switch-over", [3, 2, 4, 2, 2, 1, 3, 4, 3, 1, 1, 1], 2, 3],
    ["S9", "Venture fund (minority)", "Investors", "External", "Owner, 12%", "Better reporting for exit planning", [2, 3, 3, 2, 2, 2, 2, 4, 4, 1, 1, 2], 3, 3],
    ["S10", "Key accounts (top 20)", "Customers", "External", "62% of revenue", "No invoicing or delivery errors", [3, 3, 1, 2, 1, 4, 4, 4, 3, 5, 2, 2], 0, 2],
    ["S11", "Wholesale customers", "Customers", "External", "21% of revenue", "EDI ordering keeps working", [2, 2, 1, 1, 1, 3, 2, 3, 3, 3, 3, 1], 0, 2],
    ["S12", "Webshop consumers", "Customers", "External", "11% of revenue", "Accurate stock and delivery dates", [1, 1, 1, 1, 1, 3, 2, 3, 3, 2, 4, 1], 0, 0],
    ["S13", "Public-sector buyers", "Customers", "External", "6% of revenue", "E-invoicing format compliance", [2, 2, 1, 1, 1, 2, 1, 5, 3, 2, 2, 1], 0, 2],
    ["S14", "ERP vendor", "Partners", "External", "Supplier", "Signed scope, timely test feedback", [4, 3, 2, 3, 1, 3, 3, 4, 3, 1, 1, 5], 2, 3],
    ["S15", "3PL logistics partner", "Partners", "External", "Supplier", "Label and booking API on time", [2, 3, 1, 2, 1, 4, 3, 3, 3, 1, 1, 3], 2, 3],
    ["S16", "Works council", "Authorities & reps", "Internal", "Employee rep.", "Consulted on scanner logging", [4, 2, 1, 3, 3, 4, 2, 5, 3, 1, 1, 2], 2, 3],
    ["S17", "External auditor", "Authorities & reps", "External", "Audit firm", "Traceable data migration", [3, 2, 1, 2, 3, 2, 3, 5, 3, 1, 1, 4], 2, 2],
    ["S18", "Tax authority", "Authorities & reps", "External", "Public body", "VAT reporting without gaps", [4, 1, 1, 2, 4, 1, 2, 5, 3, 1, 1, 2], 2, 2],
  ] as const).map(([id, title, cat, type, org, need, sc, c, d]) => ({ id, title, cat, type, org, need, links: [], sc: sd([...sc]), engCurrent: c, engDesired: d }));

  const P = (([
    ["P1", "Mette Lund", "Project manager", "Project team", "Example Trading", "Plan, budget and steering reports", ""],
    ["P2", "Jonas Berg", "Tech lead", "Project team", "Example Trading", "Configuration, integrations, data migration", "S2"],
    ["P3", "Sara Nielsen", "Change lead", "Project team", "Example Trading", "Training, super-users and adoption", ""],
    ["P4", "Karim Haddad", "Finance lead", "Project team", "Example Trading", "Finance processes and reconciliation", "S3"],
    ["P5", "Line Holm", "HR partner", "Project team", "Example Trading", "Works council dialogue", ""],
    ["P6", "Anders Kjær", "Sales lead", "Project team", "Example Trading", "Customer communication", "S5"],
    ["P7", "Ida Vestergaard", "Logistics lead", "Project team", "Example Trading", "Warehouse and 3PL", "S4"],
    ["P8", "Omar Said", "E-commerce lead", "Project team", "Example Trading", "Webshop integration", ""],
    ["P9", "Hanne Juhl", "CFO", "Steering committee", "Example Trading", "Project sponsor and budget owner", "S1"],
    ["P10", "Peter Friis", "CEO", "Steering committee", "Example Trading", "Chairs steering committee, owner relations", ""],
    ["P11", "Lisbeth Krog", "Investment director", "Steering committee", "Pension fund", "Board member, approves programme budget", "S6"],
    ["P12", "Niels Bach", "Family representative", "Stakeholder contacts", "Founding family", "Board member", "S7"],
    ["P13", "Maria Thomsen", "Account manager", "Stakeholder contacts", "Bank", "Covenant reporting", "S8"],
    ["P14", "Erik Strand", "Partner", "Stakeholder contacts", "Venture fund", "Board observer", "S9"],
    ["P15", "Jens Olsen", "Purchasing manager", "Stakeholder contacts", "Largest key account", "Voice of the top 20 accounts", "S10"],
    ["P16", "Tobias Weiss", "Delivery lead", "Stakeholder contacts", "ERP vendor", "Vendor team and configuration", "S14"],
    ["P17", "Camilla Dahl", "Integration manager", "Stakeholder contacts", "3PL partner", "Label and booking API", "S15"],
    ["P18", "Bo Mikkelsen", "Chair", "Stakeholder contacts", "Works council", "Employee consultation", "S16"],
    ["P19", "Rikke Sand", "Audit partner", "Stakeholder contacts", "Audit firm", "Signs off migration", "S17"],
    ["P20", "Sofie Lind", "Finance key user", "Key users", "Example Trading", "Tests finance processes, trains colleagues", "S3"],
    ["P21", "Mads Krogh", "Warehouse super-user", "Key users", "Example Trading", "Tests the scanner flow, coaches the night shift", "S4"],
    ["P22", "Nadia Berg", "Sales key user", "Key users", "Example Trading", "Tests order handling and invoicing", "S5"],
  ]) as string[][]).map(([id, title, role, group, org, resp, s]) => ({ id, title, role, group, org, resp, links: [], stakeholder: s || undefined }));

  const R: Risk[] = ([
    ["R1", "Vendor delivers configuration late", "External", ["S14", "S2"], "P1", "Weekly vendor checkpoint, penalty clause", "Open", [4, 4, 3, 5, 1, 2, 4, 2, 4]],
    ["R2", "Key users unavailable during month-end close", "Organisational", ["S3", "S1"], "P3", "Test windows outside close; sponsor approves backfill", "Open", [3, 4, 2, 4, 1, 3, 3, 2, 2]],
    ["R3", "Warehouse staff resist new scanner workflow", "Organisational", ["S4", "S16"], "P3", "Super-users on each shift, time trial", "Open", [4, 3, 1, 2, 2, 3, 2, 3, 2]],
    ["R4", "Data migration errors in open ledgers", "Technical", ["S2", "S3", "S17", "S18"], "P2", "Three dry runs, auditor signs reconciliation", "Mitigating", [3, 5, 4, 3, 3, 5, 2, 4, 2]],
    ["R5", "Business units keep adding requirements during design", "Financial", ["S1", "S14", "S6"], "P1", "Change board, 10% contingency", "Open", [2, 4, 5, 2, 1, 1, 3, 2, 3]],
    ["R6", "Invoicing disruption at go-live", "Commercial", ["S10", "S11", "S3"], "P4", "Parallel invoicing for two weeks", "Open", [2, 5, 4, 1, 5, 3, 1, 3, 2]],
    ["R7", "Works council approval comes late", "Organisational", ["S16"], "P5", "Early briefing on scanner logging", "Open", [2, 3, 1, 3, 1, 1, 3, 1, 4]],
    ["R8", "Webshop integration fails in test", "Technical", ["S2", "S14", "S12"], "P8", "Mock API in sprint 2, CSV fallback", "Open", [3, 3, 2, 3, 2, 3, 4, 2, 3]],
    ["R9", "Sponsor attention shifts elsewhere", "Organisational", ["S1"], "P1", "Monthly 20-minute steering slot", "Watching", [2, 3, 1, 2, 1, 1, 2, 4, 3]],
    ["R10", "Loan covenant breach if go-live slips to Q3", "Financial", ["S8", "S1"], "P9", "Agree waiver window with bank now", "Open", [2, 5, 5, 1, 3, 1, 1, 2, 4]],
    ["R11", "3PL label API not ready", "Technical", ["S15", "S2"], "P7", "Manual label fallback for 4 weeks", "Open", [3, 3, 2, 4, 2, 2, 3, 2, 4]],
    ["R12", "Key accounts leave after delivery errors", "Commercial", ["S10", "S5"], "P6", "Account managers call top 20 in go-live week", "Open", [2, 4, 4, 1, 5, 2, 1, 4, 3]],
    ["R13", "Owners demand cost cuts mid-project", "Financial", ["S6", "S7"], "P10", "Quarterly benefits report to the board", "Watching", [2, 4, 4, 3, 1, 2, 2, 2, 5]],
  ] as [string, string, string, string[], string, string, string, number[]][]).map(([id, title, cat, links, owner, mit, status, sc]) => ({ id, title, cat, links, owners: [owner], owner, mit, status, sc: rd(sc) }));
  // Some risks are shared: data migration has a primary owner and a second
  // owner from finance; invoicing is shared with no one in charge.
  const shared: Record<string, [string[], string | undefined]> = {
    R2: [["P4", "group:Key users"], "P4"], R3: [["P3", "P7", "P21"], "P3"], R4: [["P2", "P4"], "P2"], R6: [["P4", "P6"], undefined],
    R9: [["group:Steering committee", "P1"], "group:Steering committee"], R10: [["P9", "P1"], "P9"], R13: [["P10", "P9"], "P10"],
  };
  for (const r of R) { const s = shared[r.id]; if (s) { r.owners = s[0]; r.owner = s[1]; } }

  // Why each risk could happen, and how hard it would hit resources (price
  // and time come from the scores above).
  const why: Record<string, [string, number, string]> = {
    R1: ["The vendor runs several go-lives in the same quarter", 3, "Configuration complete slips 4–6 weeks"],
    R2: ["Testing is planned in the same weeks as month-end close", 4, "Test cycles stretch, finance works overtime"],
    R3: ["The new scanners add steps for night-shift staff", 3, "Lower picking speed in the first months"],
    R4: ["Old ledgers hold years of manual corrections", 4, "Extra dry run and auditor hours"],
    R5: ["There is no change board until design is signed off", 2, "Contingency used up before build starts"],
    R6: ["Invoice templates and VAT codes are rebuilt from scratch", 2, "Late invoices to key accounts in the first weeks"],
    R7: ["Scanner logging touches employee monitoring rules", 1, "Warehouse rollout waits for approval"],
    R8: ["The webshop API is undocumented", 3, "Manual order entry until fixed"],
    R9: ["A merger project starts on the same board agenda", 2, "Slower decisions on scope and budget"],
    R10: ["The covenant test date falls right after go-live", 1, "Bank waiver costs and owner scrutiny"],
    R11: ["The 3PL builds a new label API in parallel", 2, "Manual labels for 4 weeks"],
    R12: ["Delivery dates are wrong while stock data settles", 2, "Account managers spend weeks on recovery calls"],
    R13: ["Group results are weak this year", 3, "Scope cut mid-project"],
  };
  for (const r of R) { const w = why[r.id]; if (w) { r.cause = w[0]; r.sc.res = w[1]; r.consequence = w[2]; } }
  const base = projectFromTemplate("it", "en", "ERP rollout");
  return {
    ...base,
    id: "example",
    name: "ERP rollout (example)",
    org: "Example Trading A/S",
    phase: 2,
    charter: {
      purpose: "Replace the 14-year-old ERP with one system for finance, warehouse and sales, so the company can close books faster and grow online without adding staff.",
      inScope: "Finance, warehouse, sales orders, webshop and 3PL integration, data migration, training.",
      outScope: "Payroll, CRM replacement, EDI for wholesale customers.",
      budgetNote: "5.9M DKK including 0.5M contingency.",
      goLive: "2027-05-03",
      links: ["P9", "P10", "S6", "S7", "B1", "B2", "B3", "B4", "M1", "M5"],
    },
    stakeholders: S,
    people: P,
    risks: R,
    issues: [
      { id: "I1", title: "Test environment down for 4 days", prio: "High", status: "Open", owners: ["P2"], from: "R1", links: ["S14", "S2"] },
      { id: "I2", title: "Chart of accounts mapping disputed", prio: "High", status: "In progress", owners: ["P4", "P19"], owner: "P4", from: "R4", links: ["S3", "S17"] },
      { id: "I3", title: "Night shift missed scanner training", prio: "Medium", status: "Open", owners: ["P3"], from: "R3", links: ["S4"] },
      { id: "I4", title: "Vendor invoices 12 extra configuration days", prio: "Medium", status: "Escalated", owners: ["P1"], from: "R5", links: ["S14", "D3"] },
    ],
    decisions: [
      { id: "D1", title: "Big bang or phased go-live?", status: "Decided", date: "2026-10-02", owners: ["P9"], links: ["R3", "R6", "M5"],
        options: [
          { id: "o1", text: "Big bang: everything goes live on one weekend", pro: "One cut-over, no temporary interfaces", con: "Month-end close and warehouse change at the same time", tri: { fin: 0, sched: 0, res: 3 } },
          { id: "o2", text: "Phased: finance first, warehouse 4 weeks later", pro: "Spreads the load on key users; invoicing keeps running if the warehouse slips", con: "Four weeks of temporary interfaces", tri: { fin: 1, sched: 1, res: 1 } },
        ], chosen: "o2", why: "Key users cannot carry both changes in the same month. The extra interface work is cheaper than a failed close." },
      { id: "D2", title: "Which integrations go live on day one?", status: "Decided", date: "2026-10-21", owners: ["P2"], links: ["R8", "S12"],
        options: [
          { id: "o1", text: "Full webshop API integration from day one", pro: "No manual steps", con: "The webshop API is undocumented", tri: { fin: 1, sched: 3, res: 2 } },
          { id: "o2", text: "Keep the webshop on CSV export until Q3", pro: "Removes the webshop from the critical path", con: "Orders arrive in batches", tri: { fin: 0, sched: 0, res: 1 } },
        ], chosen: "o2", why: "Takes the riskiest integration off the critical path." },
      { id: "D3", title: "Pay for 12 extra vendor days?", status: "Decided", date: "2026-11-12", owners: ["P9"], links: ["R5", "C2"],
        options: [{ id: "o1", text: "Yes, from contingency", pro: "Keeps configuration on time", con: "Uses a third of the contingency", tri: { fin: 2, sched: 0, res: 0 } }, { id: "o2", text: "No, cut scope instead", pro: "Budget untouched", con: "Finance loses two reports", tri: { fin: 0, sched: 0, res: 1 } }],
        chosen: "o1", why: "Cheaper than slipping configuration complete." },
      { id: "D4", title: "When to involve the works council?", status: "Decided", date: "2026-11-18", owners: ["P10"], links: ["R7", "S16"],
        options: [{ id: "o1", text: "Brief them before the scanner rollout", pro: "No surprises on monitoring rules", con: "", tri: { fin: 0, sched: 1, res: 0 } }], chosen: "o1", why: "Scanner logging touches employee monitoring rules." },
      { id: "D5", title: "Which data do we migrate, and what do we archive?", status: "Open", date: "", owners: ["group:Steering committee", "P9"], owner: "group:Steering committee", due: "2026-12-15", links: ["R4", "SC2", "DL2"],
        options: [
          { id: "o1", text: "Migrate all open items plus two years of history", pro: "Users find old orders in the new system", con: "Two more dry runs", tri: { fin: 1, sched: 2, res: 2 } },
          { id: "o2", text: "Migrate open items only; archive the rest read-only", pro: "Smaller, cleaner migration", con: "Two systems to look in for a while", tri: { fin: 1, sched: 0, res: 1 } },
        ] },
      { id: "D6", title: "Buy or lease the warehouse scanners?", status: "Open", date: "", owners: ["P7", "P9"], owner: "P9", due: "2027-01-10", links: ["DL3", "R13", "SC4"],
        options: [
          { id: "o1", text: "Buy 40 scanners", pro: "Cheapest over five years", con: "380k DKK up front, in the year owners want cost cuts", tri: { fin: 2, sched: 0, res: 0 } },
          { id: "o2", text: "Lease for three years with service", pro: "No up-front cost; broken units swapped next day", con: "About 15% more over five years", tri: { fin: 1, sched: 0, res: 0 } },
        ] },
    ],
    assumptions: [
      { id: "A1", kind: "Assumption", title: "Vendor keeps the same consultant team", status: "Unverified", links: ["R1", "S14"] },
      { id: "A2", kind: "Assumption", title: "Finance can release 2 key users at 50%", status: "Confirmed", links: ["R2", "S3"] },
      { id: "A3", kind: "Dependency", title: "3PL delivers new label API by February", status: "At risk", links: ["R11", "S15", "M2"] },
      { id: "A4", kind: "Dependency", title: "Bank resets covenant test date before go-live", status: "In talks", links: ["R10", "S8"] },
    ],
    changes: [
      { id: "C1", title: "Add EDI ordering for wholesale customers", by: "S11", cost: 180, weeks: 3, status: "Under review", links: ["R5"] },
      { id: "C2", title: "12 extra configuration days", by: "S14", cost: 144, weeks: 0, status: "Approved", links: ["R5"] },
      { id: "C3", title: "Mobile approval app for CFO", by: "S1", cost: 60, weeks: 2, status: "Rejected", links: [] },
    ],
    milestones: [
      { id: "M1", title: "Scope signed", date: "2026-09-15", done: true, links: ["R5"] },
      { id: "M2", title: "Configuration complete", date: "2027-01-20", done: false, links: ["R1", "R8", "R11"] },
      { id: "M3", title: "Migration dry run 3", date: "2027-03-05", done: false, links: ["R4"] },
      { id: "M4", title: "Training finished", date: "2027-04-10", done: false, links: ["R2", "R3", "R7"] },
      { id: "M5", title: "Go-live (finance)", date: "2027-05-03", done: false, links: ["R6", "R4", "R10", "R12"] },
    ],
    tasks: [
      { id: "T1", title: "Weekly vendor checkpoint", col: "doing", owners: ["P1"], links: ["R1", "S14"] },
      { id: "T2", title: "Book test windows outside close", col: "done", owners: ["P4"], links: ["R2"] },
      { id: "T3", title: "Appoint super-users per shift", col: "doing", owners: ["P3", "group:Key users"], owner: "P3", links: ["R3"] },
      { id: "T4", title: "Migration dry run 2", col: "todo", owners: ["P2"], links: ["R4", "M3"] },
      { id: "T5", title: "Set up change board", col: "done", owners: ["P1"], links: ["R5"] },
      { id: "T6", title: "Plan parallel invoicing", col: "todo", owners: ["P4"], links: ["R6", "M5"] },
      { id: "T7", title: "Brief works council", col: "todo", owners: ["P5"], links: ["R7", "D4"] },
      { id: "T8", title: "Build mock webshop API", col: "doing", owners: ["P8"], links: ["R8"] },
      { id: "T9", title: "Covenant waiver meeting with bank", col: "todo", owners: ["P9", "P13"], owner: "P9", links: ["R10", "A4"] },
      { id: "T10", title: "Call plan for top 20 accounts", col: "todo", owners: ["P6"], links: ["R12", "S10"] },
    ],
    benefits: [
      { id: "B1", title: "Month-end close from 8 to 4 days", kpi: "Days to close", owners: ["P4", "P9"], owner: "P4", links: ["M5", "S3"] },
      { id: "B2", title: "Inventory accuracy from 92% to 99%", kpi: "Cycle count match", owners: ["P7"], links: ["R3", "S4"] },
      { id: "B3", title: "Invoice errors halved", kpi: "Credit notes per month", owners: ["P6"], links: ["R6", "S10"] },
      { id: "B4", title: "Licence and hosting cost down 15%", kpi: "Annual IT run cost", owners: ["group:Steering committee", "P9"], owner: "P9", links: ["S6", "R13"] },
    ],
    lessons: [
      { id: "L1", title: "Book key users before the vendor contract is signed", source: "Previous CRM project", links: ["R2"] },
      { id: "L2", title: "Involve the works council already at scoping", source: "Warehouse move 2024", links: ["R7", "S16"] },
      { id: "L3", title: "Run invoicing in parallel; it is cheaper than one bad month", source: "Industry peer", links: ["R6", "B3"] },
    ],
    wbs: [
      { id: "W1", code: "1", title: "Project management", owners: ["P1"], start: "2026-09-01", end: "2027-06-30", progress: 30, links: ["R9"] },
      { id: "W2", code: "2", title: "Design and configuration", owners: ["P2"], start: "2026-09-15", end: "2027-01-20", progress: 60, links: ["R1", "S14"] },
      { id: "W3", code: "3", title: "Data", owners: ["P2", "P4", "group:Project team"], owner: "P2", start: "2026-11-01", end: "2027-04-15", progress: 20, links: ["R4", "M3"] },
      { id: "W4", code: "4", title: "Integrations", owners: ["P8"], start: "2026-11-15", end: "2027-03-01", progress: 15, links: ["R8", "R11", "D2"] },
      { id: "W5", code: "5", title: "Change and training", owners: ["P3", "group:Key users"], owner: "P3", start: "2027-01-01", end: "2027-04-10", progress: 0, links: ["R3", "M4"] },
      { id: "W6", code: "6", title: "Go-live and hypercare", owners: ["P1"], start: "2027-04-25", end: "2027-06-30", progress: 0, links: ["M5", "D1", "R12"] },
    ],
    goals: [
      { id: "G1", title: "One system for finance, warehouse and sales that lets the company grow online without adding staff", links: [] },
    ],
    criteria: [
      { id: "SC1", title: "Month-end close in 4 working days", target: "≤ 4 days (today 8)", status: "Agreed", owners: ["P4"], serves: ["G1"], links: ["B1"] },
      { id: "SC2", title: "Migrated balances reconcile to the cent", target: "0 unexplained differences", status: "Agreed", owners: ["P2", "P19"], owner: "P2", parent: "SC1", serves: [], links: ["R4"] },
      { id: "SC3", title: "Invoice errors halved", target: "≤ 15 credit notes / month", status: "Agreed", owners: ["P6", "P4"], serves: ["G1"], links: ["B3"] },
      { id: "SC5", title: "Orders flow without manual re-entry", target: "100% of webshop and EDI orders", status: "Agreed", owners: ["P8"], serves: ["G1"], links: [] },
      { id: "SC4", title: "Inventory accuracy 99%", target: "≥ 99% cycle-count match", status: "Agreed", owners: ["P7"], serves: ["G1"], links: ["B2"] },
    ],
    deliverables: [
      { id: "DL1", title: "Configured finance module", owners: ["P2", "P4"], owner: "P2", due: "2027-01-20", status: "Agreed", serves: ["SC1", "SC3"], links: ["R1"] },
      { id: "DL2", title: "Migrated and reconciled ledgers", owners: ["P2", "P4"], owner: "P2", due: "2027-03-05", status: "Agreed", serves: ["SC2"], links: ["R4", "M3"] },
      { id: "DL5", title: "Trained super-users on every shift", owners: ["P3", "group:Key users"], owner: "P3", due: "2027-04-10", status: "Agreed", serves: ["SC3", "SC4"], links: ["R2"] },
      { id: "DL6", title: "Training material and quick guides", owners: ["P3", "P20", "P21"], owner: "P3", due: "2027-03-20", status: "Agreed", parent: "DL5", serves: [], links: [] },
      { id: "DL4", title: "Webshop and 3PL integrations", owners: ["P8"], due: "2027-02-28", status: "Agreed", serves: ["SC5", "SC4"], links: ["R8", "R11"] },
      { id: "DL3", title: "Scanner workflow in the warehouse", owners: ["P7", "P21"], owner: "P7", due: "2027-04-10", status: "Agreed", serves: ["SC4"], links: ["R3"] },
    ],
    budget: [
      { id: "BU1", area: "Licences", plan: 1200, act: 1200, fc: 1200, fileId: "F1", range: "Summary!C4", links: [] },
      { id: "BU2", area: "Vendor services", plan: 2400, act: 1900, fc: 2544, fileId: "F2", range: "all rows", links: ["C2", "R1"] },
      { id: "BU3", area: "Internal staff", plan: 1100, act: 700, fc: 1150, fileId: "F3", range: "Priced!F2:F40", links: ["R2"] },
      { id: "BU4", area: "Training", plan: 300, act: 50, fc: 300, fileId: "F1", range: "Training!B3:E12", links: ["R3"] },
      { id: "BU5", area: "Scanners and hardware", plan: 400, act: 380, fc: 380, fileId: "F1", range: "Hardware!B3:E9", links: [] },
      { id: "BU6", area: "Contingency", plan: 500, act: 144, fc: 500, fileId: "F1", range: "Contingency!B2:D8", links: ["R5", "D3"] },
    ],
    files: [
      { id: "F1", name: "ERP_budget_2027.xlsx", ext: "XLSX", where: "SharePoint › Projects › ERP rollout", synced: "2026-11-24", note: "Master budget, 4 sheets" },
      { id: "F2", name: "Vendor_invoices_2026.csv", ext: "CSV", where: "Finance system export", synced: "2026-11-23", note: "Actuals for vendor services" },
      { id: "F3", name: "Timesheets_Q4.xlsx", ext: "XLSX", where: "HR system export", synced: "2026-11-22", note: "Internal hours, priced" },
    ],
    raci: [
      { id: "X1", task: "Approve scope and budget", a: { "group:Steering committee": "A", P9: "R", P1: "R", P2: "C" } },
      { id: "X2", task: "Agree success criteria and deliverables", a: { P9: "A", P1: "R", P4: "C", P7: "C", "group:Key users": "C", "group:Steering committee": "I" } },
      { id: "X3", task: "Configure ERP", a: { P16: "R", P2: "A", P4: "C", "group:Key users": "C", P1: "I" } },
      { id: "X4", task: "Migrate data", a: { P2: "A", P4: "R", P16: "R", P19: "C" } },
      { id: "X5", task: "Train users", a: { P3: "A", "group:Key users": "R", P7: "R", P18: "C", P9: "I" } },
      { id: "X6", task: "Go-live decision", a: { "group:Steering committee": "A", P9: "R", P1: "R", P2: "C", P4: "C" } },
    ],
    raciPeople: ["group:Steering committee", "P9", "P1", "P2", "P3", "P4", "P7", "group:Key users", "P16", "P18", "P19"],
    swot: {
      s: [{ id: "sw1", text: "Committed sponsor with budget authority", links: ["P9"] }, { id: "sw2", text: "Finance team already trained in process design", links: ["S3"] }],
      w: [{ id: "sw3", text: "Warehouse staff sceptical of scanners", links: ["R3", "S4"] }, { id: "sw4", text: "Thin internal IT bench", links: ["S2", "R2"] }],
      o: [{ id: "sw5", text: "Faster month-end close", links: ["B1"] }, { id: "sw6", text: "Better data for the owners’ exit planning", links: ["S9", "B4"] }],
      t: [{ id: "sw7", text: "Vendor capacity", links: ["R1"] }, { id: "sw8", text: "Loan covenant timing", links: ["R10"] }, { id: "sw9", text: "Key account churn", links: ["R12"] }],
    },
    analyses: defaultAnalyses(S, "en"),
    pGroups: ["Project team", "Steering committee", "Key users", "Stakeholder contacts"],
    // The example shows every tool, filled in.
    enabled: TOOLS.map((t) => t.id),
  };
}

export const EXAMPLE_NOTE = L("Example data. All names are fictional.", "Eksempeldata. Alle navne er fiktive.");
