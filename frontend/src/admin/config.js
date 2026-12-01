// Describes every admin form. Add a field here and it appears in the admin panel. [key, type, label, required]
const L3 = () => ({ en: '', hi: '', mr: '' })
const common = [['order', 'number', 'Order (smaller number shows first)'], ['published', 'bool', 'Show on website']]
export const CFG = {
  projects: { title: 'Projects', one: 'project', label: (x) => x.title?.en, blank: () => ({ title: L3(), summary: L3(), description: L3(), technologies: [], images: [], live: '', github: '', order: 0, published: true }),
    fields: [['title', 'loc', 'Title', 1], ['summary', 'loc', 'Short summary'], ['description', 'locArea', 'Description'], ['technologies', 'tags', 'Technologies (comma separated)'], ['images', 'images', 'Screenshots (add as many as you like)'], ['live', 'url', 'Live link (https://...)'], ['github', 'url', 'GitHub link (https://...)'], ...common] },
  certificates: { title: 'Certificates', one: 'certificate', label: (x) => x.title?.en, blank: () => ({ title: L3(), issuer: L3(), date: '', description: L3(), image: '', file: '', order: 0, published: true }),
    fields: [['title', 'loc', 'Title', 1], ['issuer', 'loc', 'Issued by'], ['date', 'date', 'Date'], ['description', 'locArea', 'Description'], ['image', 'image', 'Certificate image'], ['file', 'file', 'Certificate PDF (optional)'], ...common] },
  achievements: { title: 'Achievements', one: 'achievement', label: (x) => x.title?.en, blank: () => ({ title: L3(), date: '', description: L3(), images: [], order: 0, published: true }),
    fields: [['title', 'loc', 'Title', 1], ['date', 'date', 'Date'], ['description', 'locArea', 'Details'], ['images', 'images', 'Images'], ...common] },
  skills: { title: 'Skills', one: 'skill', label: (x) => x.name, blank: () => ({ name: '', category: L3(), order: 0, published: true }),
    fields: [['name', 'text', 'Skill name', 1], ['category', 'loc', 'Category (e.g. Frontend)'], ...common] },
  education: { title: 'Education', one: 'education entry', label: (x) => x.title?.en, blank: () => ({ title: L3(), place: L3(), year: L3(), order: 0, published: true }),
    fields: [['title', 'loc', 'Degree / course', 1], ['place', 'loc', 'College / school'], ['year', 'loc', 'Year'], ...common] },
  socials: { title: 'Social links', one: 'link', label: (x) => `${x.platform} - ${x.url}`, blank: () => ({ platform: '', url: '', order: 0, published: true }),
    fields: [['platform', 'text', 'Platform (GitHub, LinkedIn, Instagram...)', 1], ['url', 'url', 'Link (https://...)', 1], ...common] },
}
export const PROFILE = [['name', 'text', 'Your name', 1], ['role', 'loc', 'Role / headline'], ['tagline', 'loc', 'Tagline'], ['about', 'locArea', 'About me (leave a blank line between paragraphs)'], ['status', 'loc', 'Status (e.g. Open to internships)'], ['learning', 'loc', 'Currently learning'], ['email', 'text', 'Public contact email'], ['photo', 'image', 'Profile photo']]
