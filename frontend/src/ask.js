// "Ask My Portfolio": answers are built ONLY from the portfolio data. Nothing is invented; unknown questions get an honest fallback.
const IN = { // English, Hinglish (roman Hindi) and Marathi keywords
  edu: ['education', 'college', 'degree', 'studied', 'shiksha', 'padhai', 'शिक्षण'],
  learn: ['learning', 'learn', 'seekh', 'sikh', 'शिकत', 'शिकण'],
  cert: ['certificate', 'certification', 'pramanpatra', 'प्रमाणपत्र'],
  ach: ['achievement', 'award', 'hackathon', 'upalabdhi', 'उपलब्धी'],
  proj: ['project', 'built', 'banaye', 'प्रकल्प'],
  skill: ['skill', 'technolog', 'tech stack', 'kaushal', 'कौशल्य'],
  contact: ['contact', 'email', 'reach', 'sampark', 'संपर्क', 'ईमेल'],
}
const any = (q, k) => IN[k].some((w) => q.includes(w))
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
export function answer(raw, { t, L, profile, skills, projects, certificates, achievements }) {
  const q = raw.toLowerCase()
  const join = (a, f) => a.map(f).join(', ')
  const some = (a, k, f, links) => (a.length ? { text: t(k, { x: join(a, f) }), links } : { text: t('a_none') })
  const names = [...new Set([...skills.map((s) => L(s.name)), ...projects.flatMap((p) => p.technologies)].flatMap((n) => n.split('/').map((x) => x.trim())).filter(Boolean))]
  const hit = names.find((n) => new RegExp('(^|[^a-z0-9+#.])' + esc(n.toLowerCase()) + '($|[^a-z0-9+#.])').test(q))
  if (hit) {
    const used = projects.filter((p) => p.technologies.some((x) => x.toLowerCase().includes(hit.toLowerCase())))
    return used.length ? { text: t('a_has', { s: hit, x: join(used, (p) => L(p.title)) }), links: used.map((p) => ({ to: '/projects/' + p.id, label: L(p.title) })) } : { text: t('a_hasOnly', { s: hit }) }
  }
  const m = q.match(/do you (?:know|use|have experience (?:in|with)) ([a-z0-9+#.]{2,})/)
  if (m) return { text: t('a_no', { s: m[1] }) }
  if (any(q, 'edu')) return some(profile.education, 'a_edu', (e) => `${L(e.title)}, ${L(e.place)} (${L(e.year)})`, [{ to: '/about', label: t('n_about') }])
  if (any(q, 'learn')) return { text: t('a_learn', { x: L(profile.learning) }) }
  if (any(q, 'cert')) return some(certificates, 'a_certs', (c) => L(c.title), [{ to: '/certificates', label: t('n_certificates') }])
  if (any(q, 'ach')) return some(achievements, 'a_ach', (a) => L(a.title), [{ to: '/achievements', label: t('n_achievements') }])
  if (any(q, 'proj')) return some(projects, 'a_projects', (p) => L(p.title), projects.map((p) => ({ to: '/projects/' + p.id, label: L(p.title) })))
  if (any(q, 'skill')) return some(skills, 'a_skills', (s) => L(s.name), [{ to: '/skills', label: t('n_skills') }])
  if (any(q, 'contact')) return { text: t('a_contact', { x: profile.email }), links: [{ to: '/contact', label: t('n_contact') }] }
  return { text: t('a_fallback') }
}
