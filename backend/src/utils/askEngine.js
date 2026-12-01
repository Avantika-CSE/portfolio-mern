// Answers visitor questions ONLY from the data in the database. It returns a structured result;
// the website turns it into a sentence in the visitor's language. Nothing is invented.
const IN = {
  edu: ['education', 'college', 'degree', 'studied'],
  learn: ['learning', 'learn'],
  cert: ['certificate', 'certification'],
  ach: ['achievement', 'award', 'hackathon'],
  proj: ['project', 'built'],
  skill: ['skill', 'technolog', 'tech stack'],
  contact: ['contact', 'email', 'reach'],
}
const any = (q, k) => IN[k].some((w) => q.includes(w))
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const id = (x) => String(x._id)
export function answerFrom(raw, { profile, education, skills, projects, certificates, achievements }) {
  const q = raw.toLowerCase()
  const lite = (a) => a.map((x) => ({ id: id(x), title: x.title }))
  const names = [...new Set([...skills.map((s) => s.name), ...projects.flatMap((p) => p.technologies || [])].flatMap((n) => n.split('/').map((x) => x.trim())).filter(Boolean))]
  const hit = names.find((n) => new RegExp('(^|[^a-z0-9+#.])' + esc(n.toLowerCase()) + '($|[^a-z0-9+#.])').test(q))
  if (hit) {
    const used = projects.filter((p) => (p.technologies || []).some((x) => x.toLowerCase().includes(hit.toLowerCase())))
    return used.length ? { intent: 'has', hit, projects: lite(used) } : { intent: 'hasOnly', hit }
  }
  const m = q.match(/do you (?:know|use|have experience (?:in|with)) ([a-z0-9+#.]{2,})/)
  if (m) return { intent: 'no', hit: m[1] }
  if (any(q, 'edu')) return { intent: 'edu', items: education.map((e) => ({ title: e.title, place: e.place, year: e.year })) }
  if (any(q, 'learn')) return { intent: 'learn', value: profile.learning }
  if (any(q, 'cert')) return { intent: 'cert', items: lite(certificates) }
  if (any(q, 'ach')) return { intent: 'ach', items: lite(achievements) }
  if (any(q, 'proj')) return { intent: 'proj', items: lite(projects) }
  if (any(q, 'skill')) return { intent: 'skill', items: skills.map((s) => s.name) }
  if (any(q, 'contact')) return { intent: 'contact', value: profile.email || '' }
  return { intent: 'fallback' }
}
