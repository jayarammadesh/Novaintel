// Demo domain model for NOVAINTEL. These records are fictional but structured
// like the API objects a real intelligence service would provide.

export const dashboardPages = {
  canvas: { eyebrow: 'Decision canvas', title: 'Intelligence Canvas', description: 'A shared view of the signals shaping your next strategic move.', metric: '72', metricLabel: 'Signals synthesized', accent: 'Signal strength', cards: [['Field readiness', 'Advanced batteries', '+18% momentum'], ['Watch area', 'Solid-state electrolytes', '12 new filings'], ['Strategic question', 'Where should we place our next bet?', 'Open brief']] },
  research: { eyebrow: 'Research observatory', title: 'Research Observatory', description: 'Trace the ideas, institutions, and breakthroughs moving a field forward.', metric: '1,248', metricLabel: 'Papers in live watch', accent: 'Evidence velocity', cards: [['Breakthrough cluster', 'Lithium-metal interfaces', 'Rising fast'], ['Leading institution', 'Institute for Energy Systems', '37 papers'], ['Evidence gap', 'Cycle-life validation', 'Needs review']] },
  patents: { eyebrow: 'Patent radar', title: 'Patent Radar', description: 'Spot ownership shifts and white space before they become obvious.', metric: '386', metricLabel: 'Active patent families', accent: 'Filing intensity', cards: [['White space', 'Dry electrode processing', 'High potential'], ['Portfolio move', 'Meridian Materials', '9 new families'], ['Risk horizon', 'Separator coatings', 'Review 2027']] },
  competitors: { eyebrow: 'Competitor observatory', title: 'Competitor Observatory', description: 'Turn company actions into a legible competitive map.', metric: '28', metricLabel: 'Organizations tracked', accent: 'Competitive pressure', cards: [['Most active', 'Aurora Cellworks', '14 meaningful moves'], ['Partnership signal', 'Northstar Storage × VeloGrid', 'Pilot expansion'], ['Talent movement', '12 senior hires', 'Materials engineering']] },
  regulations: { eyebrow: 'Regulatory radar', title: 'Regulatory Radar', description: 'Monitor policy signals that could reshape market access and timing.', metric: '16', metricLabel: 'Items need attention', accent: 'Regulatory exposure', cards: [['Upcoming rule', 'EU battery passport', 'Effective 2027'], ['Standards update', 'UL 2580 revision', 'In consultation'], ['Trade signal', 'Critical minerals', 'Moderate impact']] },
  fusion: { eyebrow: 'Signal fusion', title: 'Signal Fusion', description: 'Connect weak signals across domains and test what they mean together.', metric: '8.7', metricLabel: 'Opportunity confidence', accent: 'Convergence score', cards: [['Converging now', 'Sodium-ion storage', 'Research + policy'], ['Emerging risk', 'Nickel supply constraints', '4 source types'], ['Recommended lens', 'Manufacturing readiness', 'Run scenario']] },
  graph: { eyebrow: 'Technology graph', title: 'Technology Graph', description: 'Explore the relationships between technologies, claims, people, and capital.', metric: '9,604', metricLabel: 'Connected entities', accent: 'Network density', cards: [['Bridge technology', 'Silicon anodes', '86 relationships'], ['Fast-growing node', 'Sulfide electrolyte', '+31%'], ['Hidden connection', 'Aviation + grid storage', 'Inspect path']] },
  timeline: { eyebrow: 'Intelligence timeline', title: 'Intelligence Timeline', description: 'A clear chronology of the moments changing your strategic landscape.', metric: '42', metricLabel: 'Material events this month', accent: 'Event impact', cards: [['Today', 'Patent grant: fast-charge cell', 'High impact'], ['2 days ago', 'New recycling mandate', 'Monitor'], ['Last week', 'Series C: electrode startup', 'Investigate']] },
  agents: { eyebrow: 'AI agent control room', title: 'AI Agent Control Room', description: 'Direct specialized agents and keep their investigation work auditable.', metric: '6', metricLabel: 'Agents operating now', accent: 'Agent activity', cards: [['Research scout', 'Reading 184 publications', 'Working'], ['Patent analyst', 'Comparing claim overlap', 'Working'], ['Policy sentinel', 'Scanning 7 jurisdictions', 'Ready']] },
  alerts: { eyebrow: 'Strategic alerts', title: 'Strategic Alerts', description: 'The few developments that deserve a decision, not just a notification.', metric: '5', metricLabel: 'Decision-ready alerts', accent: 'Priority index', cards: [['Urgent', 'Competitor patent cluster', 'Assign owner'], ['High', 'Subsidy eligibility shift', 'Review impact'], ['Medium', 'Research collaboration signal', 'Save for briefing']] },
}

export const signalFilters = ['All signals', 'Research', 'Patent', 'Market', 'Regulation', 'Competitor']

export const intelligenceSignals = [
  { id: 'solid', label: 'Solid-state\nelectrolytes', type: 'Research', confidence: 92, position: { x: 39, y: 41 }, status: 'accelerating', summary: 'Research momentum and manufacturing activity now converge around lower-temperature sulfide electrolyte systems.', evidence: [{ kind: 'Research', detail: '18 peer-reviewed studies indexed in 30 days' }, { kind: 'Patent', detail: '12 new patent families across 5 assignees' }, { kind: 'Market', detail: '3 pilot-scale manufacturing signals' }], action: 'Accelerate partner scan', linkedEntities: ['paper-001', 'patent-001', 'company-001'] },
  { id: 'dry', label: 'Dry electrode\nprocessing', type: 'Patent', confidence: 81, position: { x: 67, y: 24 }, status: 'emerging', summary: 'Claim concentration is increasing around solvent-free coating and calendering processes.', evidence: [{ kind: 'Patent', detail: '9 new patent families' }, { kind: 'Company', detail: 'Meridian Materials portfolio expansion' }, { kind: 'Technology', detail: 'Manufacturing readiness: medium' }], action: 'Open white-space brief', linkedEntities: ['patent-002', 'company-002'] },
  { id: 'sodium', label: 'Sodium-ion\nscale-up', type: 'Market', confidence: 76, position: { x: 70, y: 66 }, status: 'accelerating', summary: 'Policy incentives and commercial launches are turning sodium-ion into a credible complementary storage pathway.', evidence: [{ kind: 'Regulation', detail: '4 active policy incentives' }, { kind: 'Market', detail: '2 announced factory expansions' }, { kind: 'Trend', detail: 'Grid storage demand rising' }], action: 'Compare investment cases', linkedEntities: ['reg-001', 'company-003'] },
  { id: 'trace', label: 'Battery passport\nrequirements', type: 'Regulation', confidence: 71, position: { x: 19, y: 22 }, status: 'watch', summary: 'Traceability requirements are becoming a shared constraint across European market access strategies.', evidence: [{ kind: 'Regulation', detail: 'EU implementation window: 2027' }, { kind: 'Company', detail: '7 organizations updating disclosures' }, { kind: 'Risk', detail: 'Supplier data exposure: high' }], action: 'Review compliance posture', linkedEntities: ['reg-001', 'company-004'] },
  { id: 'recycle', label: 'Direct recycling\nchemistry', type: 'Research', confidence: 64, position: { x: 17, y: 69 }, status: 'watch', summary: 'New research is targeting recovery of cathode materials without full chemical breakdown.', evidence: [{ kind: 'Research', detail: '11 new academic studies' }, { kind: 'Funding', detail: '2 early-stage funding rounds' }, { kind: 'Technology', detail: 'Cost advantage not yet proven' }], action: 'Monitor validation data', linkedEntities: ['paper-002'] },
  { id: 'silicon', label: 'Silicon-rich\nanodes', type: 'Competitor', confidence: 69, position: { x: 48, y: 80 }, status: 'emerging', summary: 'Competitor hiring and new material partnerships indicate stronger near-term commercialization intent.', evidence: [{ kind: 'People', detail: '12 senior materials hires' }, { kind: 'Company', detail: '5 supply-chain partnerships' }, { kind: 'Technology', detail: 'Cycle-life remains limiting' }], action: 'Track competitor moves', linkedEntities: ['company-001', 'company-003'] },
]

export const researchPapers = [
  { id: 'paper-001', title: 'Low-temperature sulfide electrolytes for lithium-metal cells', publishedOn: '2026-09-24', authors: ['Elena Rao', 'M. Chen'], institution: 'Institute for Energy Systems', topic: 'Solid-state electrolytes', citations: 18, momentum: 'high' },
  { id: 'paper-002', title: 'Direct relithiation pathways for end-of-life cathodes', publishedOn: '2026-09-13', authors: ['Samir Basu', 'L. Meyer'], institution: 'Circular Materials Lab', topic: 'Direct recycling', citations: 7, momentum: 'emerging' },
]

export const patentFamilies = [
  { id: 'patent-001', title: 'Composite sulfide separator architecture', jurisdiction: 'WO', filingDate: '2026-09-18', assigneeId: 'company-001', technology: 'Solid-state electrolytes', legalStatus: 'Published', overlapRisk: 'medium' },
  { id: 'patent-002', title: 'Solvent-free electrode coating method', jurisdiction: 'US', filingDate: '2026-09-08', assigneeId: 'company-002', technology: 'Dry electrode processing', legalStatus: 'Pending', overlapRisk: 'high' },
]

export const organizations = [
  { id: 'company-001', name: 'Aurora Cellworks', kind: 'Competitor', headquarters: 'Helsinki, Finland', focus: ['Lithium-metal', 'Silicon anodes'], activityScore: 88, employees: 420 },
  { id: 'company-002', name: 'Meridian Materials', kind: 'Competitor', headquarters: 'Austin, USA', focus: ['Dry electrodes', 'Manufacturing equipment'], activityScore: 81, employees: 270 },
  { id: 'company-003', name: 'Northstar Storage', kind: 'Manufacturer', headquarters: 'Seoul, South Korea', focus: ['Sodium-ion', 'Grid storage'], activityScore: 76, employees: 1100 },
  { id: 'company-004', name: 'VeloGrid', kind: 'Infrastructure partner', headquarters: 'Rotterdam, Netherlands', focus: ['Battery passports', 'Traceability'], activityScore: 68, employees: 180 },
]

export const regulatoryUpdates = [
  { id: 'reg-001', title: 'Battery passport implementation guidance', jurisdiction: 'European Union', stage: 'Implementation planning', effectiveDate: '2027-02-18', impact: 'high', topics: ['Traceability', 'Recycling content'] },
  { id: 'reg-002', title: 'Stationary storage safety test revision', jurisdiction: 'United States', stage: 'Consultation', effectiveDate: '2027-08-01', impact: 'medium', topics: ['Thermal safety', 'Grid storage'] },
]

export const aiAgents = [
  { id: 'agent-001', name: 'Research Scout', specialty: 'Literature synthesis', state: 'working', currentTask: 'Mapping sulfide electrolyte validation evidence', lastRun: '09:42' },
  { id: 'agent-002', name: 'Claim Analyst', specialty: 'Patent comparison', state: 'working', currentTask: 'Comparing dry-coating claim overlap', lastRun: '09:31' },
  { id: 'agent-003', name: 'Policy Sentinel', specialty: 'Regulatory monitoring', state: 'ready', currentTask: 'Watching 7 jurisdictions', lastRun: '09:18' },
]

export const strategicAlerts = [
  { id: 'alert-001', title: 'Competitor claim cluster identified', severity: 'urgent', signalId: 'dry', createdAt: '2026-10-03T08:18:00Z', recommendedAction: 'Assign patent counsel review' },
  { id: 'alert-002', title: 'Battery passport evidence gap', severity: 'high', signalId: 'trace', createdAt: '2026-10-02T16:06:00Z', recommendedAction: 'Assess supplier data readiness' },
]

// A compact index used by the global command search. In production this would
// be returned by a search endpoint; keeping it derived here prevents demo data
// from drifting between individual pages and search results.
export const searchableRecords = [
  ...intelligenceSignals.map((signal) => ({ id: signal.id, title: signal.label.replace('\n', ' '), type: 'Signal', category: signal.type, description: signal.summary, route: `/signals/${signal.id}` })),
  ...researchPapers.map((paper) => ({ id: paper.id, title: paper.title, type: 'Research', category: paper.topic, description: `${paper.institution} · ${paper.publishedOn}`, route: `/research/${paper.id}` })),
  ...patentFamilies.map((patent) => ({ id: patent.id, title: patent.title, type: 'Patent', category: patent.technology, description: `${patent.jurisdiction} · ${patent.legalStatus} · ${patent.filingDate}`, route: `/patents/${patent.id}` })),
  ...organizations.map((organization) => ({ id: organization.id, title: organization.name, type: 'Organization', category: organization.kind, description: `${organization.headquarters} · ${organization.focus.join(', ')}`, route: `/companies/${organization.id}` })),
  ...regulatoryUpdates.map((update) => ({ id: update.id, title: update.title, type: 'Regulation', category: update.jurisdiction, description: `${update.stage} · effective ${update.effectiveDate}`, route: `/regulations/${update.id}` })),
  ...strategicAlerts.map((alert) => ({ id: alert.id, title: alert.title, type: 'Alert', category: alert.severity, description: alert.recommendedAction, route: `/signals/${alert.signalId}` })),
]
