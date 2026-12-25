import { Module, Subject, Topic } from '../models';

interface TopicSeed {
  title: string;
  description: string;
  content: string[];
  objectives: string[];
}

interface ModuleSeed {
  name: string;
  description: string;
  resources: string[];
  topics: TopicSeed[];
}

interface SubjectSeed {
  name: string;
  description: string;
  icon: string;
  modules: ModuleSeed[];
}

const t = (title: string, description: string, content: string[], objectives: string[]): TopicSeed => ({
  title,
  description,
  content,
  objectives,
});

const SEEDS: SubjectSeed[] = [
  {
    name: 'Programming',
    description: 'Modern web and server-side development.',
    icon: 'code',
    modules: [
      {
        name: 'Angular',
        description: 'Build scalable single-page applications with Angular.',
        resources: ['https://angular.dev', 'https://angular.dev/tutorials'],
        topics: [
          t(
            'Introduction',
            'What Angular is and how an application is structured.',
            [
              'Angular is a TypeScript-based framework for building client-side applications. It ships with a component model, dependency injection, a router and a forms library.',
              'A modern Angular app is composed of <strong>standalone components</strong> that declare their own imports, bootstrapped with <code>bootstrapApplication</code>.',
            ],
            ['Explain what Angular provides out of the box', 'Describe the structure of a standalone application', 'Run a project with the Angular CLI'],
          ),
          t(
            'Components',
            'Templates, inputs, outputs and signals.',
            [
              'A component couples a TypeScript class with an HTML template and styles. Data flows down through <code>input()</code> and events flow up through <code>output()</code>.',
              '<strong>Signals</strong> provide fine-grained reactivity: <code>signal()</code> holds state, <code>computed()</code> derives values and <code>effect()</code> runs side effects.',
            ],
            ['Create a standalone component', 'Pass data with inputs and outputs', 'Use signals and computed values'],
          ),
          t(
            'Services',
            'Share logic and state using dependency injection.',
            [
              'Services are plain classes decorated with <code>@Injectable()</code>. They hold business logic, talk to APIs and share state across components.',
              "Use <code>inject(Type)</code> to request a dependency. Providing a service with <code>providedIn: 'root'</code> makes it a singleton.",
            ],
            ['Create an injectable service', 'Inject dependencies with inject()', 'Share state between components'],
          ),
          t(
            'Routing',
            'Navigate between views with the Angular router.',
            [
              'The router maps URLs to components. Routes are declared as an array and registered with <code>provideRouter</code>.',
              'Lazy loading with <code>loadComponent</code> and <code>loadChildren</code> splits the bundle so features download only when needed. Guards protect routes.',
            ],
            ['Define routes and navigate', 'Lazy load features', 'Protect routes with guards'],
          ),
        ],
      },
      {
        name: 'React',
        description: 'Declarative UI development with React.',
        resources: ['https://react.dev', 'https://react.dev/learn'],
        topics: [
          t(
            'JSX',
            'Describe UI with JavaScript and markup.',
            [
              'JSX is a syntax extension that lets you write markup inside JavaScript. Expressions go in curly braces.',
              'Components return JSX and must return a single root element or a fragment.',
            ],
            ['Write JSX expressions', 'Use fragments', 'Render lists with keys'],
          ),
          t(
            'Props and State',
            'Pass data down and manage local state.',
            [
              'Props are read-only inputs passed from a parent. State is data a component owns and updates with a setter.',
              'Calling a state setter schedules a re-render with the new value.',
            ],
            ['Pass props to components', 'Update state immutably', 'Lift state up'],
          ),
          t(
            'Hooks',
            'Reuse stateful logic in function components.',
            [
              '<code>useState</code> stores state, <code>useEffect</code> synchronises with external systems and <code>useMemo</code> caches expensive calculations.',
              'Hooks must be called at the top level of a component and never conditionally.',
            ],
            ['Use useState and useEffect', 'Follow the rules of hooks', 'Create a custom hook'],
          ),
          t(
            'Context',
            'Share values without prop drilling.',
            [
              'Context lets a parent provide a value to any descendant. Create it with <code>createContext</code> and read it with <code>useContext</code>.',
              'Use context for cross-cutting data such as theme or the signed-in user.',
            ],
            ['Create a context', 'Consume context in a child', 'Know when to avoid context'],
          ),
        ],
      },
      {
        name: 'NodeJS',
        description: 'Server-side JavaScript runtime and tooling.',
        resources: ['https://nodejs.org/docs/latest/api/', 'https://expressjs.com'],
        topics: [
          t(
            'Runtime Basics',
            'The event loop and the module system.',
            [
              'Node.js runs JavaScript outside the browser on the V8 engine. Its event loop handles asynchronous I/O without blocking.',
              'Code is organised into modules using ES modules or CommonJS.',
            ],
            ['Explain the event loop', 'Use modules', 'Run a script with Node'],
          ),
          t(
            'NPM',
            'Manage packages and scripts.',
            [
              'npm installs dependencies declared in <code>package.json</code> and runs scripts such as <code>npm run build</code>.',
              'Semantic versioning (major.minor.patch) describes how safe an upgrade is.',
            ],
            ['Install and update packages', 'Define npm scripts', 'Read semantic versions'],
          ),
          t(
            'Express',
            'Build HTTP servers with routing and middleware.',
            [
              "Express is a minimal web framework. Handlers receive a request and response and are attached to routes like <code>app.get('/items', ...)</code>.",
              'Middleware functions run in order and can modify the request, end the response or call <code>next()</code>.',
            ],
            ['Create a route', 'Write middleware', 'Return JSON responses'],
          ),
          t(
            'REST APIs',
            'Design resource-oriented HTTP APIs.',
            [
              'REST maps CRUD operations to HTTP verbs: GET reads, POST creates, PUT updates and DELETE removes a resource.',
              'Use meaningful status codes such as 201, 400, 401, 404 and 500, and validate input on the server.',
            ],
            ['Map CRUD to HTTP verbs', 'Choose status codes', 'Validate request bodies'],
          ),
        ],
      },
    ],
  },
  {
    name: 'Science',
    description: 'Explore the natural world from atoms to ecosystems.',
    icon: 'science',
    modules: [
      {
        name: 'Physics',
        description: 'Matter, motion, energy and waves.',
        resources: ['https://www.khanacademy.org/science/physics', 'https://phet.colorado.edu'],
        topics: [
          t(
            'Motion',
            'Describe how objects move.',
            [
              'Motion is described by displacement, velocity and acceleration. Velocity is the rate of change of position and acceleration is the rate of change of velocity.',
              'For constant acceleration: <code>v = u + at</code> and <code>s = ut + \u00bd at\u00b2</code>.',
            ],
            ['Define velocity and acceleration', 'Apply equations of motion', 'Interpret motion graphs'],
          ),
          t(
            'Force',
            "Newton's laws and the interactions that change motion.",
            [
              "A force is a push or pull. Newton's second law states <code>F = ma</code>: acceleration is proportional to net force and inversely proportional to mass.",
              "Newton's third law: every action has an equal and opposite reaction.",
            ],
            ["State Newton's three laws", 'Calculate net force', 'Draw free-body diagrams'],
          ),
          t(
            'Energy',
            'Kinetic, potential and conservation of energy.',
            [
              'Kinetic energy is <code>\u00bd mv\u00b2</code> and gravitational potential energy is <code>mgh</code>.',
              'Energy cannot be created or destroyed, only transformed from one form to another.',
            ],
            ['Calculate kinetic and potential energy', 'Apply conservation of energy', 'Define power'],
          ),
          t(
            'Waves',
            'Transfer energy without transferring matter.',
            [
              'Waves are characterised by wavelength, frequency, amplitude and speed, related by <code>v = f\u03bb</code>.',
              'Transverse waves oscillate perpendicular to travel; longitudinal waves oscillate parallel to it. Light is transverse; sound is longitudinal.',
            ],
            ['Identify wave properties', 'Use v = f\u03bb', 'Distinguish wave types'],
          ),
        ],
      },
      {
        name: 'Chemistry',
        description: 'Substances, reactions and the periodic table.',
        resources: ['https://www.khanacademy.org/science/chemistry', 'https://ptable.com'],
        topics: [
          t(
            'Atoms',
            'The building blocks of matter.',
            [
              'Atoms consist of protons and neutrons in a nucleus surrounded by electrons. The number of protons defines the element.',
              'Isotopes are atoms of the same element with different numbers of neutrons.',
            ],
            ['Describe atomic structure', 'Define isotopes', 'Read atomic numbers'],
          ),
          t(
            'Periodic Table',
            'Organising the elements.',
            [
              'Elements are arranged by atomic number. Columns are groups with similar chemical properties; rows are periods.',
              'Trends such as atomic radius and electronegativity change predictably across the table.',
            ],
            ['Locate groups and periods', 'Explain periodic trends', 'Predict properties'],
          ),
          t(
            'Bonding',
            'How atoms join together.',
            [
              'Ionic bonds transfer electrons, covalent bonds share electrons and metallic bonds pool electrons in a lattice.',
              'Bond type explains melting point, conductivity and solubility.',
            ],
            ['Compare bond types', 'Draw dot-and-cross diagrams', 'Relate bonding to properties'],
          ),
          t(
            'Reactions',
            'Rearranging atoms to form new substances.',
            [
              'Chemical equations must be balanced so that atoms are conserved. Common types are combination, decomposition, displacement and combustion.',
              'Rates of reaction depend on temperature, concentration, surface area and catalysts.',
            ],
            ['Balance equations', 'Classify reactions', 'Explain rate factors'],
          ),
        ],
      },
      {
        name: 'Biology',
        description: 'Living organisms and how they function.',
        resources: ['https://www.khanacademy.org/science/biology', 'https://www.ncbi.nlm.nih.gov/books/'],
        topics: [
          t(
            'Cells',
            'The basic unit of life.',
            [
              'All living things are made of cells. Eukaryotic cells have a nucleus and organelles such as mitochondria; prokaryotic cells do not.',
              'Plant cells also have a cell wall, chloroplasts and a large vacuole.',
            ],
            ['Label cell organelles', 'Compare plant and animal cells', 'Contrast prokaryotes and eukaryotes'],
          ),
          t(
            'Genetics',
            'Inheritance and DNA.',
            [
              'DNA carries genetic information in genes. Offspring inherit one allele from each parent.',
              'Dominant alleles mask recessive ones. Punnett squares predict the probability of offspring genotypes.',
            ],
            ['Define gene and allele', 'Complete a Punnett square', 'Describe DNA structure'],
          ),
          t(
            'Evolution',
            'Change in species over time.',
            [
              'Natural selection occurs when individuals with advantageous traits survive and reproduce more often.',
              'Over many generations this produces adaptation and, eventually, new species.',
            ],
            ['Explain natural selection', 'Give evidence for evolution', 'Define adaptation'],
          ),
          t(
            'Ecosystems',
            'Organisms and their environment.',
            [
              'Energy flows through food chains from producers to consumers while nutrients cycle between organisms and the environment.',
              'Biodiversity makes ecosystems more resilient to change.',
            ],
            ['Build a food web', 'Describe nutrient cycles', 'Explain biodiversity'],
          ),
        ],
      },
    ],
  },
  {
    name: 'Mathematics',
    description: 'The language of patterns, structure and change.',
    icon: 'calculate',
    modules: [
      {
        name: 'Algebra',
        description: 'Symbols and rules for manipulating equations.',
        resources: ['https://www.khanacademy.org/math/algebra', 'https://www.desmos.com/calculator'],
        topics: [
          t(
            'Expressions',
            'Simplify and expand algebraic expressions.',
            [
              'An expression combines numbers, variables and operations. Like terms can be collected: <code>3x + 2x = 5x</code>.',
              'Expand brackets by multiplying each term: <code>a(b + c) = ab + ac</code>.',
            ],
            ['Collect like terms', 'Expand brackets', 'Factorise simple expressions'],
          ),
          t(
            'Linear Equations',
            'Solve for an unknown in one variable.',
            [
              'Do the same operation to both sides to isolate the variable. For <code>2x + 3 = 11</code>, subtract 3 then divide by 2 to get <code>x = 4</code>.',
              'Straight-line graphs follow <code>y = mx + c</code> where m is the gradient and c the intercept.',
            ],
            ['Solve linear equations', 'Interpret gradient and intercept', 'Solve simultaneous equations'],
          ),
          t(
            'Quadratics',
            'Equations with a squared term.',
            [
              'A quadratic has the form <code>ax\u00b2 + bx + c = 0</code>. Solve by factoring, completing the square or using the formula.',
              'The discriminant <code>b\u00b2 - 4ac</code> reveals how many real roots exist.',
            ],
            ['Factorise quadratics', 'Use the quadratic formula', 'Interpret the discriminant'],
          ),
          t(
            'Functions',
            'Rules that map inputs to outputs.',
            [
              'A function assigns exactly one output to each input, written <code>f(x)</code>. The domain is the set of allowed inputs.',
              'Composite functions apply one function after another, and an inverse function reverses the mapping.',
            ],
            ['Evaluate functions', 'Find domain and range', 'Compose and invert functions'],
          ),
        ],
      },
      {
        name: 'Geometry',
        description: 'Shapes, space and measurement.',
        resources: ['https://www.khanacademy.org/math/geometry', 'https://www.geogebra.org/geometry'],
        topics: [
          t(
            'Angles',
            'Measure and reason about angles.',
            [
              'Angles on a straight line sum to 180\u00b0 and angles around a point sum to 360\u00b0. Vertically opposite angles are equal.',
              'Parallel lines create corresponding, alternate and co-interior angle pairs.',
            ],
            ['Calculate unknown angles', 'Identify angle pairs', 'Justify with reasons'],
          ),
          t(
            'Triangles',
            'Properties and theorems of triangles.',
            [
              "Interior angles of a triangle sum to 180\u00b0. Pythagoras' theorem states <code>a\u00b2 + b\u00b2 = c\u00b2</code> for right-angled triangles.",
              'Trigonometric ratios sin, cos and tan relate angles to side lengths.',
            ],
            ["Apply Pythagoras' theorem", 'Use SOH-CAH-TOA', 'Classify triangles'],
          ),
          t(
            'Circles',
            'Circumference, area and theorems.',
            [
              'Circumference is <code>2\u03c0r</code> and area is <code>\u03c0r\u00b2</code>. An arc is a fraction of the circumference.',
              'Circle theorems relate angles at the centre and at the circumference.',
            ],
            ['Calculate circumference and area', 'Find arc length', 'State basic circle theorems'],
          ),
          t(
            'Transformations',
            'Move and resize shapes.',
            [
              'Translations slide a shape, reflections flip it over a mirror line, rotations turn it about a point and enlargements scale it.',
              'Translations, reflections and rotations preserve size; enlargements do not.',
            ],
            ['Perform each transformation', 'Describe a transformation fully', 'Identify congruence and similarity'],
          ),
        ],
      },
      {
        name: 'Calculus',
        description: 'Rates of change and accumulation.',
        resources: ['https://www.khanacademy.org/math/calculus-1', 'https://www.3blue1brown.com/topics/calculus'],
        topics: [
          t(
            'Limits',
            'The idea of approaching a value.',
            [
              'The limit of f(x) as x approaches a is the value f(x) gets arbitrarily close to. Limits underpin both derivatives and integrals.',
              'A function is continuous at a point when its limit equals its value there.',
            ],
            ['Evaluate simple limits', 'Recognise continuity', 'Understand one-sided limits'],
          ),
          t(
            'Derivatives',
            'Instantaneous rate of change.',
            [
              'The derivative gives the gradient of a curve. For powers: <code>d/dx (x\u207f) = n x\u207f\u207b\u00b9</code>.',
              'The product, quotient and chain rules extend differentiation to more complex functions.',
            ],
            ['Differentiate polynomials', 'Apply the chain rule', 'Find tangent lines'],
          ),
          t(
            'Integrals',
            'Accumulation and area under a curve.',
            [
              'Integration reverses differentiation. For powers: <code>\u222b x\u207f dx = x\u207f\u207a\u00b9/(n+1) + C</code>.',
              'A definite integral gives the signed area between a curve and the x-axis.',
            ],
            ['Integrate polynomials', 'Evaluate definite integrals', 'Compute areas'],
          ),
          t(
            'Applications',
            'Use calculus to solve real problems.',
            [
              'Set the derivative to zero to find maxima and minima, enabling optimisation of cost, area or profit.',
              'Related-rates problems link how quantities change with time.',
            ],
            ['Optimise a quantity', 'Solve related-rates problems', 'Model motion with calculus'],
          ),
        ],
      },
    ],
  },
  {
    name: 'History',
    description: 'Civilisations, conflicts and the making of the modern world.',
    icon: 'history_edu',
    modules: [
      {
        name: 'Ancient',
        description: 'From early cities to the fall of Rome.',
        resources: ['https://www.worldhistory.org', 'https://www.britishmuseum.org/collection'],
        topics: [
          t(
            'Mesopotamia',
            'The cradle of civilisation.',
            [
              'Between the Tigris and Euphrates rivers, Sumerians built the first cities and invented cuneiform writing around 3200 BCE.',
              "Irrigation, codified law such as Hammurabi's Code and early mathematics emerged here.",
            ],
            ['Locate Mesopotamia', 'Explain the rise of cities', 'Describe cuneiform'],
          ),
          t(
            'Egypt',
            'Pharaohs, the Nile and monumental building.',
            [
              'The annual flooding of the Nile supported agriculture and a centralised state ruled by pharaohs.',
              'The pyramids, hieroglyphs and a complex religion shaped Egyptian culture for three millennia.',
            ],
            ['Describe the role of the Nile', 'Explain pharaonic rule', 'Identify major achievements'],
          ),
          t(
            'Greece',
            'Democracy, philosophy and the arts.',
            [
              'Greek city-states such as Athens and Sparta developed distinct political systems. Athens pioneered a form of direct democracy.',
              'Philosophers like Socrates, Plato and Aristotle laid foundations for Western thought.',
            ],
            ['Compare Athens and Sparta', 'Describe Athenian democracy', 'Name key philosophers'],
          ),
          t(
            'Rome',
            'From republic to empire.',
            [
              'Rome grew from a city-state into a republic and later an empire that dominated the Mediterranean.',
              'Roman law, engineering and the Latin language had lasting influence.',
            ],
            ['Outline the Republic and Empire', 'Describe Roman engineering', 'Explain causes of decline'],
          ),
        ],
      },
      {
        name: 'Medieval',
        description: 'Europe and the wider world from 500 to 1500.',
        resources: ['https://www.britannica.com/event/Middle-Ages', 'https://www.worldhistory.org/Middle_Ages/'],
        topics: [
          t(
            'Feudalism',
            'Land, lords and loyalty.',
            [
              'Feudalism organised society around land held in exchange for service. Kings granted land to nobles, who in turn were served by knights and peasants.',
              'Manors were largely self-sufficient agricultural estates.',
            ],
            ['Describe the feudal hierarchy', 'Explain the manor system', 'Understand obligations'],
          ),
          t(
            'The Crusades',
            'Religious wars between Europe and the Middle East.',
            [
              'Beginning in 1095, a series of campaigns aimed to capture Jerusalem and the Holy Land.',
              'They increased trade and cultural exchange but caused lasting conflict.',
            ],
            ['Identify causes', 'Summarise outcomes', 'Assess long-term effects'],
          ),
          t(
            'The Black Death',
            'The pandemic that reshaped Europe.',
            [
              'The plague arrived in Europe in 1347 and killed an estimated third of the population.',
              'Labour shortages gave surviving peasants bargaining power, weakening feudal ties.',
            ],
            ['Describe how plague spread', 'Explain social consequences', 'Evaluate medieval responses'],
          ),
          t(
            'The Renaissance',
            'A rebirth of art and learning.',
            [
              'Beginning in Italy in the 14th century, scholars revived classical learning and artists developed perspective and realism.',
              'The printing press accelerated the spread of new ideas across Europe.',
            ],
            ['Define humanism', 'Name key Renaissance figures', 'Explain the impact of printing'],
          ),
        ],
      },
      {
        name: 'Modern',
        description: 'Revolution, industry and global conflict.',
        resources: ['https://www.bbc.co.uk/history', 'https://www.history.com'],
        topics: [
          t(
            'Industrial Revolution',
            'Machines, factories and urbanisation.',
            [
              'Starting in 18th-century Britain, steam power and mechanisation transformed manufacturing and transport.',
              'Cities grew rapidly, creating new social classes and challenges.',
            ],
            ['Explain key inventions', 'Describe urbanisation', 'Assess social change'],
          ),
          t(
            'World War I',
            'The first global industrial war.',
            [
              'Triggered in 1914 by the assassination of Archduke Franz Ferdinand, alliances drew major powers into a four-year conflict.',
              'The war ended in 1918 and the Treaty of Versailles reshaped Europe.',
            ],
            ['Identify long- and short-term causes', 'Describe trench warfare', 'Evaluate the peace settlement'],
          ),
          t(
            'World War II',
            'Global conflict from 1939 to 1945.',
            [
              'The war began with the German invasion of Poland and expanded across Europe, Asia and Africa.',
              'It ended with the defeat of the Axis powers and led to the creation of the United Nations.',
            ],
            ["Outline major theatres", "Explain the Holocaust's significance", 'Describe post-war order'],
          ),
          t(
            'The Cold War',
            'Superpower rivalry without direct war.',
            [
              'The United States and Soviet Union competed ideologically, militarily and technologically from 1947 to 1991.',
              'Episodes such as the Berlin Blockade and Cuban Missile Crisis brought the world close to conflict.',
            ],
            ['Explain the ideological divide', 'Describe key crises', 'Understand why the Cold War ended'],
          ),
        ],
      },
    ],
  },
];

export interface StudySeed {
  subjects: Subject[];
  modules: Module[];
  topics: Topic[];
}

export function buildStudySeed(): StudySeed {
  const subjects: Subject[] = [];
  const modules: Module[] = [];
  const topics: Topic[] = [];
  let moduleId = 1;
  let topicId = 1;

  SEEDS.forEach((s, si) => {
    const subjectId = si + 1;
    subjects.push({
      id: subjectId,
      name: s.name,
      description: s.description,
      icon: s.icon,
      displayOrder: si + 1,
      active: true,
    });

    s.modules.forEach((m, mi) => {
      const currentModuleId = moduleId++;
      modules.push({
        id: currentModuleId,
        subjectId,
        name: m.name,
        description: m.description,
        resources: m.resources,
        displayOrder: mi + 1,
        active: true,
      });

      m.topics.forEach((tp, ti) => {
        topics.push({
          id: topicId++,
          moduleId: currentModuleId,
          title: tp.title,
          description: tp.description,
          content: tp.content.map((p) => `<p>${p}</p>`).join(''),
          objectives: tp.objectives,
          resources: m.resources,
          displayOrder: ti + 1,
          active: true,
        });
      });
    });
  });

  return { subjects, modules, topics };
}

export interface MockUserRecord {
  id: number;
  username: string;
  fullName: string;
  email: string;
  role: 'Admin' | 'Student';
  active: boolean;
  password: string;
}

export function buildUserSeed(): MockUserRecord[] {
  return [
    { id: 1, username: 'admin', fullName: 'Portal Administrator', email: 'admin@studyportal.dev', role: 'Admin', active: true, password: 'admin' },
    { id: 2, username: 'student', fullName: 'Sam Student', email: 'student@studyportal.dev', role: 'Student', active: true, password: 'student' },
    { id: 3, username: 'alice', fullName: 'Alice Johnson', email: 'alice@studyportal.dev', role: 'Student', active: true, password: 'alice123' },
    { id: 4, username: 'bob', fullName: 'Bob Smith', email: 'bob@studyportal.dev', role: 'Student', active: true, password: 'bob12345' },
    { id: 5, username: 'carol', fullName: 'Carol Martinez', email: 'carol@studyportal.dev', role: 'Student', active: false, password: 'carol123' },
  ];
}
