import { media } from "./media";

/** Editable copy for the homepage sections. */

export const transformation = {
  kicker: "From line to light",
  stages: [
    { label: "Lines", caption: "Construction axes and structural alignments fix the architecture in space." },
    { label: "Sketch", caption: "Freehand pencil linework develops depth, massing and proportion." },
    { label: "Monochrome", caption: "Light, shadow and surface grain resolve before a single colour arrives." },
    { label: "Colour", caption: "Natural daylight restores the warmth of stone, timber, sky and water." },
    { label: "Threshold", caption: "Stepping beyond the drawing sheet toward the open glass entrance." },
    { label: "Inhabit", caption: "And finally, moving calmly through the lived-in rooms." },
  ],
  sketch: media("stage-sketch", "Pencil sketch of a contemporary villa"),
  lines: media("stage-lines", "Technical line drawing of the villa"),
  form: media("stage-form", "Massing model of the villa"),
  photo: media("villa-pool-day", "Completed contemporary residence with pool"),
  interior: media("living-open", "Light-filled open living room beyond the sliding glass doors"),
  walkthrough: [
    {
      room: "Living Room",
      line: "Spaces shaped around the way you live.",
      note: "Daylight sweeps across the threshold from the pool terrace.",
      image: media("living-open", "Open-plan contemporary living room facing a sunlit courtyard terrace"),
    },
    {
      room: "Dining Area",
      line: "Gathering framed by glass and garden.",
      note: "Natural oak joinery and full-height views into surrounding greenery.",
      image: media("dining-garden", "Bright dining room with oak table and floor-to-ceiling garden glazing"),               
    },
    {
      room: "Kitchen",
      line: "Monolithic stone and fluted timber.",
      note: "A honed travertine island opening directly onto the coastal terrace.",
      image: media("walk-kitchen", "Minimalist contemporary kitchen with honed travertine island and fluted oak cabinetry"),
    },
    {
      room: "Primary Suite",
      line: "Quiet proportion at the end of the day.",
      note: "Soft linen, travertine stone, and calm coastal light.",
      image: media("walk-bedroom", "Sunlit primary bedroom suite opening onto a private travertine terrace"),
    },
    {
      room: "Material & Stair Detail",
      line: "Where timber, stone and shadow meet.",
      note: "Cantilevered oak treads catching late-afternoon light.",
      image: media("walk-detail", "Floating warm oak and honed travertine staircase beside coastal corner glazing"),
    },
  ],
};

export const intro = {
  photo: media("house-dusk-render", "Contemporary residence at dusk"),
  statement: "An architecture and interior design studio building calm, precise and deeply human places.",
};

export const philosophy = {
  statement: ["Space is felt", "before it is seen."],
  words: ["Light", "Stone", "Proportion", "Shadow", "Timber", "Threshold", "Glass", "Silence", "Concrete", "Horizon"],
  principles: [
    {
      key: "purpose",
      title: "Purpose",
      line: "Every line has a reason.",
      text: "We begin with the site, the climate and the people who will live with the building. Form follows from what a place needs to do — and how it should feel while doing it.",
      image: media("cabin-night", "Pavilion glowing on a rocky site at night"),
    },
    {
      key: "precision",
      title: "Precision",
      line: "Details carry the idea.",
      text: "Junctions, tolerances and alignments are resolved early and drawn carefully, so the clarity of the concept survives all the way to site.",
      image: media("bronze-fins", "Bronze fins casting precise shadows"),
    },
    {
      key: "experience",
      title: "Experience",
      line: "Architecture is lived, not looked at.",
      text: "Light moving across a wall, the temperature of stone underfoot, the view held by a window — we design the moments people remember.",
      image: media("suite-mountain", "Bedroom with panoramic mountain view"),
    },
  ],
};

export const approach = {
  title: ["From an idea", "to an inhabited place"],
  intro: "Six moments in the life of a project — glimpses of how a first intuition becomes a building you can walk into.",
  stages: [
    { n: "01", title: "Conceptual sketches", text: "Freehand studies of mass, light and approach. Fast, loose and plentiful.", kind: "sketch", image: media("stage-sketch", "Concept sketch") },
    { n: "02", title: "Spatial planning", text: "Adjacencies, movement and orientation are organised into a clear plan.", kind: "plan", image: media("plan-drawing", "Floor plan on a desk") },
    { n: "03", title: "Architectural drawings", text: "Plans, sections and elevations fix the design in precise, buildable lines.", kind: "lines", image: media("stage-lines", "Elevation linework") },
    { n: "04", title: "Material exploration", text: "Stone, timber, metal and plaster are tested together in real light.", kind: "materials", image: media("bronze-fins", "Material study") },
    { n: "05", title: "Structural considerations", text: "Grids, spans and cantilevers are coordinated so structure and space agree.", kind: "structure", image: media("white-facade", "Structural facade rhythm") },
    { n: "06", title: "Completed visualisation", text: "Photoreal views let clients walk through the building before it exists.", kind: "render", image: media("house-dusk-render", "Visualisation of the completed residence") },
  ],
  materials: [
    { name: "Bronze", image: media("bronze-fins"), focus: "40% 50%" },
    { name: "Oak", image: media("dining-garden"), focus: "50% 88%" },
    { name: "Travertine", image: media("villa-pool-day"), focus: "28% 60%" },
    { name: "Plaster", image: media("living-minimal"), focus: "30% 30%" },
  ],
};

export const services = [
  { title: "Architecture", text: "New buildings from first sketch to completion — residences, villas, commercial and mixed-use.", points: ["Feasibility & site strategy", "Concept & design development", "Statutory drawings", "Construction documentation"], image: media("white-facade", "Architectural facade") },
  { title: "Interior Design", text: "Interiors that are calm, tactile and made to last, for homes, workplaces and hospitality.", points: ["Space planning", "Material & lighting design", "Bespoke joinery", "Furniture & styling"], image: media("living-white", "Calm residential interior") },
  { title: "Construction", text: "Site execution managed with the same care as the drawings that precede it.", points: ["Contractor coordination", "Quality control", "Site supervision", "Snagging & handover"], image: media("plan-drawing", "Drawings on site") },
  { title: "Design & Build", text: "A single, accountable team from concept to keys — one contract, one vision.", points: ["Integrated cost planning", "Programme management", "Procurement", "Turnkey delivery"], image: media("cabin-night", "Completed pavilion") },
  { title: "Landscape Design", text: "Gardens, courtyards and outdoor rooms that complete the architecture.", points: ["Masterplanning", "Planting design", "Water features", "Exterior lighting"], image: media("courtyard-pavilion", "Courtyard garden") },
  { title: "Project Management", text: "Clear programmes, honest budgets and steady communication throughout.", points: ["Budget & schedule control", "Consultant coordination", "Risk management", "Reporting"], image: media("executive-office", "Project meeting space") },
  { title: "Architectural Visualization", text: "Photoreal stills and walkthroughs that make decisions easy and confident.", points: ["Photoreal renders", "Animated walkthroughs", "Material boards", "Presentation sets"], image: media("house-dusk-render", "Architectural visualisation") },
];

export const process = [
  { n: "01", title: "Discover", text: "We listen first — to you, to the site and to its context. Brief, constraints, budget and ambitions are documented together.", details: ["Site visit & survey review", "Brief workshop", "Feasibility & regulations", "Initial budget framework"], image: media("plan-drawing", "Site plan review") },
  { n: "02", title: "Conceptualize", text: "Freehand sketches and simple models explore several directions before one is chosen and developed.", details: ["Concept sketches", "Massing options", "Mood & material direction", "Concept presentation"], image: media("stage-sketch", "Concept sketch") },
  { n: "03", title: "Design", text: "The chosen concept becomes plans, sections and elevations, coordinated with structure and services.", details: ["Design development", "3D visualisation", "Consultant coordination", "Approvals drawings"], image: media("stage-lines", "Technical drawing") },
  { n: "04", title: "Develop", text: "Details, specifications and samples are finalised so that what is drawn can be built precisely.", details: ["Working drawings", "Detail design", "Material sampling", "Tender documentation"], image: media("bronze-fins", "Detail study") },
  { n: "05", title: "Execute", text: "On site, we protect the design intent through regular supervision, quality checks and clear communication.", details: ["Site supervision", "Quality inspections", "Progress reporting", "Change management"], image: media("house-modern-facade", "Building under completion") },
  { n: "06", title: "Deliver", text: "Final finishes, styling and a careful handover — the space is ready to be lived in.", details: ["Snagging", "Styling & furnishing", "Handover documentation", "Post-occupancy visit"], image: media("living-white", "Finished interior") },
];

export const studio = {
  kicker: "The Studio",
  statement:
    "Auratects is a studio of architects and interior designers who believe that good buildings are quiet, generous and built to last. We work across scales — from a single room to a complete estate — with the same attention to light, material and proportion.",
  paragraphs: [
    "Our approach is collaborative and hands-on. We sketch by hand, model early, and visit site often. Clients are part of the design conversation from the first meeting to the final walkthrough.",
    "We draw on a wide range of expertise — architecture, interiors, landscape, visualisation and construction management — so that every project is considered as one continuous whole.",
  ],
  values: [
    { title: "Hand & screen", text: "Ideas start as pencil sketches and are refined in precise digital models." },
    { title: "Material honesty", text: "We prefer natural materials, used simply, that age well." },
    { title: "Open studio", text: "Pin-ups and critiques are shared across the team — every project benefits from many eyes." },
    { title: "Long view", text: "We design for decades of use, not for a photograph." },
  ],
  images: {
    main: media("chair-study", "Quiet corner in the studio"),
    drawing: media("plan-drawing", "Plan drawing on a studio desk"),
    space: media("living-window", "Studio-designed interior with large windows"),
  },
};
