// SAMPLE DATA ONLY. Nothing here is real. Text fields can be a plain string or {en, hi, mr}; the admin panel will edit the same shape.
// Every list holds many entries; each has an id, order and published flag (add / edit / delete / reorder / hide later).
const tr = (en, hi, mr) => ({ en, hi, mr })
const n3 = [1, 2, 3]
export const sample = {
  profile: {
    name: 'Your Name', role: tr('Your role | Your focus area', 'Aapki bhoomika | Aapka focus area', 'तुमची भूमिका | तुमचे फोकस क्षेत्र'),
    tagline: tr('Your one-line tagline goes here.', 'Aapki ek line ki tagline yahan aayegi.', 'तुमची एका ओळीची टॅगलाइन इथे येईल.'),
    about: [tr('This is a sample paragraph about you. Replace it from the admin panel.', 'Ye aapke baare mein ek sample paragraph hai. Ise admin panel se badlein.', 'हा तुमच्याबद्दलचा नमुना परिच्छेद आहे. अॅडमिन पॅनेलमधून बदला.')],
    photo: '', email: 'you@example.com', github: 'https://github.com/', linkedin: 'https://linkedin.com/',
    status: tr('Open to opportunities', 'Opportunities ke liye available', 'संधींसाठी उपलब्ध'),
    learning: tr('What you are learning now', 'Aap abhi kya seekh rahi hain', 'तुम्ही सध्या काय शिकत आहात'),
    education: [{ id: 'e1', title: tr('Degree or course', 'Degree ya course', 'पदवी किंवा कोर्स'), place: tr('College name', 'College ka naam', 'कॉलेजचे नाव'), year: tr('Year', 'Saal', 'वर्ष') }],
  },
  skills: ['React', 'Node.js', 'MongoDB', 'JavaScript', 'Python', 'C', 'Git', 'HTML / CSS', 'Express', 'Figma'].map((name, i) => ({
    id: 's' + i, name, order: i, published: true,
    category: i < 2 || i === 7 || i === 9 ? tr('Frontend', 'Frontend', 'फ्रंटएंड') : i < 5 || i === 8 ? tr('Backend and data', 'Backend aur data', 'बॅकएंड आणि डेटा') : tr('Tools', 'Tools', 'टूल्स') })),
  projects: n3.map((n) => ({
    id: 'p' + n, title: tr('Sample Project ' + n, 'Sample project ' + n, 'नमुना प्रकल्प ' + n),
    summary: tr('One line about the problem this project solves.', 'Ye project kis problem ko solve karta hai, us par ek line.', 'हा प्रकल्प कोणती समस्या सोडवतो, यावर एक ओळ.'),
    description: tr('A longer description: the problem, your approach, what you built and what you learned.', 'Detail mein description: problem, aapka approach, aapne kya banaya aur kya seekha.', 'सविस्तर वर्णन: समस्या, तुमचा दृष्टिकोन, तुम्ही काय बनवले आणि काय शिकलात.'),
    technologies: ['React', 'Node.js', n === 2 ? 'Python' : 'MongoDB'], images: [], live: '#', github: '#', order: n, published: true })),
  certificates: n3.map((n) => ({
    id: 'c' + n, title: tr('Sample Certificate ' + n, 'Sample certificate ' + n, 'नमुना प्रमाणपत्र ' + n), issuer: tr('Issuer name', 'Jaari karne wale ka naam', 'जारी करणाऱ्याचे नाव'),
    date: '2026-0' + n + '-15', description: tr('What this certificate was for.', 'Ye certificate kis liye tha.', 'हे प्रमाणपत्र कशासाठी होते.'), image: '', order: n, published: true })),
  achievements: n3.map((n) => ({
    id: 'a' + n, title: tr('Sample Achievement ' + n, 'Sample achievement ' + n, 'नमुना उपलब्धी ' + n), date: '2026-0' + n + '-20',
    description: tr('What happened and why it mattered.', 'Kya hua aur ye kyon zaroori tha.', 'काय घडले आणि ते महत्त्वाचे का होते.'), images: [], order: n, published: true })),
  resume: { file: '/sample-resume.pdf', updatedAt: '2026-01-01' },
  // Sample statistics for layout only. Real counts will come from the backend.
  analytics: {
    total: 1280, days: [18, 22, 15, 30, 27, 35, 41, 33, 29, 38, 44, 40, 52, 47].map((v, i) => ({ d: new Date(Date.UTC(2026, 10, 13 + i)).toISOString().slice(0, 10), v })),
    pages: [['home', 420], ['projects', 310], ['resume', 190], ['certificates', 110], ['skills', 90]].map(([key, v]) => ({ key, v })), devices: { mobile: 58, desktop: 42 },
  },
}
