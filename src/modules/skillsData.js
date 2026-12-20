export const SKILL_CATEGORIES = {
  technical: 'Technical skills',
  soft: 'Soft skills',
  professional: 'Professional skills',
}

// Each row: [name, aliases]
const GROUPS = [
  ['technical', 'Programming languages', [
    ['JavaScript', ['javascript', 'js', 'es6']], ['TypeScript', ['typescript']], ['Python', ['python']], ['Java', ['java']],
    ['C++', ['c++']], ['C#', ['c#', 'csharp']], ['PHP', ['php']], ['Swift', ['swift']], ['Kotlin', ['kotlin']],
    ['Go', ['golang']], ['Ruby', ['ruby']], ['R', ['r programming', 'rstudio']], ['MATLAB', ['matlab']],
    ['HTML', ['html', 'html5']], ['CSS', ['css', 'css3']], ['SQL', ['sql']], ['Bash', ['bash', 'shell scripting']],
  ]],
  ['technical', 'Frameworks and libraries', [
    ['React', ['react', 'react.js', 'reactjs']], ['Angular', ['angular']], ['Vue', ['vue', 'vue.js']], ['Node.js', ['node.js', 'nodejs', 'node js']],
    ['Express', ['express.js', 'expressjs']], ['Django', ['django']], ['Flask', ['flask']], ['Laravel', ['laravel']],
    ['Spring', ['spring boot', 'spring framework']], ['.NET', ['.net', 'asp.net']], ['Next.js', ['next.js', 'nextjs']],
    ['Bootstrap', ['bootstrap']], ['Tailwind CSS', ['tailwind', 'tailwind css']], ['jQuery', ['jquery']],
    ['Flutter', ['flutter']], ['React Native', ['react native']],
  ]],
  ['technical', 'Databases', [
    ['MySQL', ['mysql']], ['PostgreSQL', ['postgresql', 'postgres']], ['MongoDB', ['mongodb']], ['SQLite', ['sqlite']],
    ['Firebase', ['firebase']], ['Oracle', ['oracle']], ['Redis', ['redis']],
  ]],
  ['technical', 'Software and tools', [
    ['Git', ['git']], ['GitHub', ['github']], ['Docker', ['docker']], ['Linux', ['linux']], ['AWS', ['aws', 'amazon web services']],
    ['Azure', ['azure']], ['Figma', ['figma']], ['Photoshop', ['photoshop']], ['Jira', ['jira']], ['Postman', ['postman']],
    ['Excel', ['excel', 'microsoft excel', 'ms excel']], ['PowerPoint', ['powerpoint', 'ms powerpoint']],
    ['Microsoft Office', ['microsoft office', 'ms office']], ['Power BI', ['power bi', 'powerbi']], ['Tableau', ['tableau']],
    ['Google Workspace', ['google workspace', 'google docs', 'google sheets']], ['Canva', ['canva']], ['WordPress', ['wordpress']],
  ]],
  ['technical', 'Technologies', [
    ['REST APIs', ['rest api', 'rest apis', 'restful']], ['Machine Learning', ['machine learning']], ['Deep Learning', ['deep learning']],
    ['Artificial Intelligence', ['artificial intelligence']], ['NLP', ['nlp', 'natural language processing']],
    ['Data Analysis', ['data analysis', 'data analytics']], ['Data Structures', ['data structures']], ['Algorithms', ['algorithms']],
    ['Web Development', ['web development', 'web developer']], ['Mobile Development', ['mobile development', 'mobile app']],
    ['Cloud Computing', ['cloud computing']], ['Cybersecurity', ['cybersecurity', 'cyber security']], ['Networking', ['computer networks', 'networking']],
    ['UI/UX Design', ['ui/ux', 'ux design', 'ui design']], ['Agile', ['agile', 'scrum']], ['OOP', ['oop', 'object oriented', 'object-oriented']],
    ['Software Testing', ['software testing', 'unit testing', 'test automation']],
  ]],
  ['soft', 'Soft skills', [
    ['Communication', ['communication', 'communicator']], ['Leadership', ['leadership', 'team lead', 'team leader']],
    ['Teamwork', ['teamwork', 'team player', 'team work', 'collaboration', 'collaborative']],
    ['Problem Solving', ['problem solving', 'problem-solving', 'troubleshooting']], ['Time Management', ['time management', 'time-management', 'meeting deadlines']],
    ['Adaptability', ['adaptability', 'adaptable', 'flexible']], ['Creativity', ['creativity', 'creative thinking']],
    ['Critical Thinking', ['critical thinking']], ['Public Speaking', ['public speaking', 'presentation skills']],
    ['Interpersonal Skills', ['interpersonal']], ['Negotiation', ['negotiation']], ['Decision Making', ['decision making', 'decision-making']],
    ['Mentoring', ['mentoring', 'mentor', 'mentored']], ['Conflict Resolution', ['conflict resolution']],
  ]],
  ['professional', 'Professional skills', [
    ['Project Management', ['project management', 'project manager']], ['Research', ['research', 'researched']],
    ['Analytical Thinking', ['analytical', 'analytical thinking', 'analytical skills']], ['Teaching', ['teaching', 'teacher', 'taught', 'instructor', 'lecturer']],
    ['Tutoring', ['tutoring', 'tutor']], ['Curriculum Development', ['curriculum', 'syllabus']], ['Lesson Planning', ['lesson planning', 'lesson plans']],
    ['Classroom Management', ['classroom management']], ['Training', ['training sessions', 'trainer', 'workshops']],
    ['Customer Service', ['customer service', 'customer support']], ['Sales', ['sales']], ['Marketing', ['marketing', 'digital marketing', 'seo']],
    ['Content Writing', ['content writing', 'copywriting']], ['Report Writing', ['report writing', 'technical writing', 'academic writing']],
    ['Budgeting', ['budgeting', 'budget management']], ['Accounting', ['accounting', 'bookkeeping']], ['Business Analysis', ['business analysis', 'business analyst', 'requirements gathering']],
    ['Quality Assurance', ['quality assurance', 'qa']], ['Documentation', ['documentation']], ['Strategic Planning', ['strategic planning']],
    ['Event Management', ['event management', 'event planning']], ['Recruitment', ['recruitment', 'recruiting']],
    ['Stakeholder Management', ['stakeholder']], ['Student Assessment', ['assessment', 'grading', 'exam preparation']],
  ]],
]

const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Word-boundary pattern that also respects symbols such as c++ and c#
function buildPattern(aliases) {
  return new RegExp(`(?<![a-z0-9+#])(?:${aliases.map(escape).join('|')})(?![a-z0-9+#])`, 'i')
}

export const SKILLS = GROUPS.flatMap(([category, group, rows]) =>
  rows.map(([name, aliases]) => ({ name, category, group, pattern: buildPattern(aliases) })),
)
