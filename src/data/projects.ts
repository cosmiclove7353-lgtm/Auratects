import { media, type Media } from "./media";

/**
 * SAMPLE PROJECTS — demo content only.
 * Replace names, text, locations, drawing metadata and images with the studio's real work.
 */

export type Category =
  | "Contemporary Residential Architecture"
  | "Luxury Residential Architecture"
  | "Residential Interior Design"
  | "Commercial Architecture"
  | "Hospitality and Landscape Architecture"
  | "Corporate and Interior Architecture";

export type GalleryItem = {
  media: Media;
  layout: "wide" | "pair-a" | "pair-b" | "asym-a" | "asym-b" | "feature";
};

export type Project = {
  slug: string;
  title: string;
  shortTitle?: string;
  category: Category;
  typology: string;
  drawing: string;
  sheet: string;
  location: string;
  year: string;
  area: string;
  status: string;
  summary: string;
  overview: string[];
  concept: { title: string; text: string };
  hero: Media;
  exterior: Media[];
  interior: Media[];
  conceptImage: Media;
  studies?: Media[];
  materials: { name: string; note: string; swatch: Media; focus: string }[];
  gallery: GalleryItem[];
};

export const projects: Project[] = [
  {
    slug: "saltline-house",
    title: "Saltline House",
    category: "Contemporary Residential Architecture",
    typology: "Contemporary coastal residence",
    drawing: "Architectural Perspective",
    sheet: "A-01",
    location: "Coastal Site — Sample",
    year: "2025",
    area: "640 m²",
    status: "Concept Project",
    summary:
      "A contemporary luxury residence featuring clean horizontal forms, large glass openings, natural stone, and a strong relationship between indoor and outdoor spaces.",
    overview: [
      "Arranged as two horizontal volumes stepping toward the water, the ground level anchors into warm cross-cut stone while the white upper floor cantilevers forward to shade the living terrace.",
      "Expansive sliding glazing dissolves the boundary between the double-height living room, dining court, and the pool axis beyond.",
    ],
    concept: {
      title: "Weight below, light above",
      text: "Early concept sketches separated the residence into a grounded tactile stone plinth and a cantilevered upper horizon. Every slab edge, mullion depth, and terrace step was refined directly from that initial proportion study.",
    },
    hero: media("villa-pool-day", "Cantilevered contemporary residence overlooking a sunlit infinity pool"),
    exterior: [
      media("villa-pool-day", "Main south-west facade and infinity pool deck"),
      media("pool-city", "Infinity pool terrace facing the coastal horizon"),
      media("white-house", "Arrival court enclosed by lime-washed masonry walls"),
      media("house-modern-facade", "Street-side elevation with shaded upper balcony"),
    ],
    interior: [
      media("living-open", "Double-height living room opening directly onto the pool terrace"),
      media("dining-garden", "Dining room framed by timber joinery and garden daylight"),
      media("stair-living", "Open living volume anchored by a minimalist stair"),
      media("living-window", "Corner lounge washed in afternoon coastal light"),
    ],
    conceptImage: media("sketch-villa-pool-day", "Freehand architectural concept sketch of Saltline House"),
    studies: [
      media("stage-sketch", "Initial massing and roof overhang study"),
      media("stage-lines", "Resolved architectural elevation linework"),
      media("stage-form", "Volumetric light and shadow study"),
    ],
    materials: [
      { name: "Travertine", note: "Honed, cross-cut slabs", swatch: media("villa-pool-day"), focus: "30% 58%" },
      { name: "Lime Plaster", note: "Warm white, hand-trowelled", swatch: media("white-house"), focus: "40% 40%" },
      { name: "Oiled Oak", note: "Wide-plank flooring & ceiling", swatch: media("dining-garden"), focus: "50% 85%" },
      { name: "Bronze Glazing", note: "Slim-profile sliding frames", swatch: media("bronze-fins"), focus: "60% 50%" },
    ],
    gallery: [
      { media: media("villa-pool-day", "Primary architectural perspective across the lap pool"), layout: "wide" },
      { media: media("living-open", "Seamless indoor-outdoor threshold at the main living space"), layout: "pair-a" },
      { media: media("white-house", "Minimalist arrival court and monolithic entrance wall"), layout: "pair-b" },
      { media: media("pool-city", "Cantilevered deck and horizon water edge"), layout: "feature" },
      { media: media("dining-garden", "Garden-facing dining space with natural oak table"), layout: "asym-a" },
      { media: media("stair-living", "Sculpted stair spine inside the living volume"), layout: "asym-b" },
      { media: media("house-modern-facade", "Evening facade rhythm and recessed perimeter glazing"), layout: "wide" },
    ],
  },
  {
    slug: "the-courtyard-residence",
    title: "The Courtyard Residence",
    category: "Luxury Residential Architecture",
    typology: "Courtyard villa",
    drawing: "Courtyard Dusk Perspective",
    sheet: "A-02",
    location: "Hillside Plot — Sample",
    year: "2025",
    area: "880 m²",
    status: "Concept Project",
    summary:
      "A private residence designed around a central landscaped courtyard, natural ventilation, daylight, and warm architectural materials.",
    overview: [
      "Organised around a sheltered planted court, the house turns inward for privacy while opening cross-ventilation corridors and clerestory light paths across every living wing.",
      "Warm timber battens, dark basalt plinths, and shallow reflecting pools soften the evening light so the upper pavilion reads like a calm lantern over water.",
    ],
    concept: {
      title: "Architecture around a quiet court",
      text: "The central courtyard acts as both climate moderator and emotional heart of the plan. Living, dining, and private wings step around the planted basin so every circulation path stays connected to sky and water.",
    },
    hero: media("house-dusk-render", "Timber-lined upper pavilion glowing at dusk above a reflecting pool"),
    exterior: [
      media("house-dusk-render", "Dusk view across the reflecting court and cantilevered upper volume"),
      media("courtyard-pavilion", "Central landscaped courtyard with water court and greenery"),
      media("lodge-pool", "Evening pool terrace reflecting warm interior light"),
      media("house-night-timber", "Rear garden facade clad in vertical teak battens"),
    ],
    interior: [
      media("lounge-sunlit", "Sunlit courtyard lounge with warm linen and timber"),
      media("dining-pendant", "Private dining pavilion overlooking the garden court"),
      media("dining-daylight", "Morning light filtered across timber joinery"),
      media("suite-mountain", "Upper-level bedroom suite framed by quiet horizon views"),
    ],
    conceptImage: media("sketch-house-dusk-render", "Concept sketch of the courtyard lantern pavilion"),
    materials: [
      { name: "Burmese Teak", note: "Vertical battens, natural oil", swatch: media("house-night-timber"), focus: "70% 75%" },
      { name: "Flamed Basalt", note: "Dark courtyard plinth", swatch: media("cabin-night"), focus: "30% 85%" },
      { name: "Undyed Linen", note: "Heavy woven drapery", swatch: media("lounge-sunlit"), focus: "45% 55%" },
      { name: "Brushed Brass", note: "Warm unlacquered hardware", swatch: media("dining-pendant"), focus: "50% 20%" },
    ],
    gallery: [
      { media: media("house-dusk-render", "Dusk perspective of the illuminated timber upper pavilion"), layout: "wide" },
      { media: media("courtyard-pavilion", "Central landscaped courtyard and stepped stone walkway"), layout: "pair-a" },
      { media: media("lounge-sunlit", "Daylit sitting room opening onto the interior court"), layout: "pair-b" },
      { media: media("lodge-pool", "Evening reflection across the central water court"), layout: "feature" },
      { media: media("house-night-timber", "Warm timber facade screening private sleeping quarters"), layout: "asym-a" },
      { media: media("dining-pendant", "Sculptural dining room lit for evening gathering"), layout: "asym-b" },
      { media: media("suite-mountain", "Tranquil upper suite aligned with distant ridge lines"), layout: "wide" },
    ],
  },
  {
    slug: "stillwood-interiors",
    title: "Stillwood Interiors",
    category: "Residential Interior Design",
    typology: "Contemporary residential interior",
    drawing: "Interior Spatial Study",
    sheet: "A-03",
    location: "Private Residence — Sample",
    year: "2024",
    area: "340 m²",
    status: "Concept Project",
    summary:
      "A refined contemporary interior featuring timber, natural stone, soft neutral materials, and carefully considered lighting.",
    overview: [
      "Non-structural partitions were cleared away to let daylight sweep uninterrupted from the long window wall across chalk-white lime plaster and wide-plank oak.",
      "Storage, pocket doors, and architectural lighting channels are recessed cleanly into thickened walls so furniture, stone, and shadow remain calm and unhurried.",
    ],
    concept: {
      title: "Quiet proportion and tactile light",
      text: "Each room relies on a restrained triad of honest materials — hand-finished plaster, warm timber, and natural woven textiles — tuned to shift gently as daylight moves from morning to dusk.",
    },
    hero: media("living-white", "Calm residential living room with natural fibres and soft daylight"),
    exterior: [
      media("living-window", "Perimeter glazing wall bringing deep daylight into the apartment"),
      media("white-house", "Quiet lime-washed threshold at the residence entry"),
    ],
    interior: [
      media("living-white", "Primary living space with linen seating and travertine plinths"),
      media("living-minimal", "Sculpted plaster alcove with warm indirect illumination"),
      media("dining-daylight", "Oak dining table set in soft morning light"),
      media("stair-living", "Continuous living floor connected by a crisp timber stair"),
      media("chair-study", "Quiet reading corner finished in matte microcement and oak"),
    ],
    conceptImage: media("sketch-living-white", "Interior perspective concept sketch for Stillwood Interiors"),
    materials: [
      { name: "Chalk Lime Plaster", note: "Polished matte wall finish", swatch: media("living-minimal"), focus: "30% 30%" },
      { name: "White-Oiled Oak", note: "Bespoke joinery & flooring", swatch: media("dining-daylight"), focus: "50% 85%" },
      { name: "Stone-Washed Linen", note: "Soft neutral upholstery", swatch: media("living-white"), focus: "35% 70%" },
      { name: "Honed Travertine", note: "Carved low tables & hearth", swatch: media("dining-pendant"), focus: "50% 70%" },
    ],
    gallery: [
      { media: media("living-white", "Main living room composition in soft afternoon light"), layout: "wide" },
      { media: media("living-minimal", "Minimalist plaster niche and warm architectural lighting"), layout: "pair-a" },
      { media: media("chair-study", "Private study corner with sculpted oak chair and soft shadow"), layout: "pair-b" },
      { media: media("dining-daylight", "Minimalist dining room anchored by solid oak joinery"), layout: "feature" },
      { media: media("stair-living", "Double-aspect living volume and recessed stair detail"), layout: "asym-a" },
      { media: media("lounge-sunlit", "Sunlit reading lounge layered with warm neutral fabrics"), layout: "asym-b" },
    ],
  },
  {
    slug: "the-axis-pavilion",
    title: "The Axis Pavilion",
    category: "Commercial Architecture",
    typology: "Commercial building & workplace core",
    drawing: "Facade & Structural Rhythm",
    sheet: "A-04",
    location: "Business District — Sample",
    year: "2026",
    area: "14,500 m²",
    status: "Concept Project",
    summary:
      "A contemporary commercial environment emphasizing architectural geometry, transparency, spatial efficiency, and premium material finishes.",
    overview: [
      "A rhythmic structural bay organises the commercial envelope into crisp glazed spans and deep precast shading fins, balancing street-level civic presence with high thermal performance.",
      "Inside, column-free floor plates wrap a central acoustic timber core so light penetrates deep into collaborative zones and executive rooms alike.",
    ],
    concept: {
      title: "Geometry tuned to daylight",
      text: "The facade grid was generated directly from solar orientation and structural bay spacing — angling glazed facets away from harsh afternoon glare while opening clear north views across the district.",
    },
    hero: media("white-facade", "Crisp contemporary commercial facade defined by modular architectural geometry"),
    exterior: [
      media("white-facade", "Primary precast and glazed commercial elevation"),
      media("glass-tower", "Faceted low-iron glass curtain wall against the sky"),
      media("tower-grid", "Precision structural facade grid and recessed loggia"),
    ],
    interior: [
      media("open-office", "Column-free commercial floor plate bathed in perimeter daylight"),
      media("executive-office", "Acoustic ash-slatted executive suite and meeting room"),
      media("workspace-loft", "Double-aspect collaborative gallery and atrium terrace"),
    ],
    conceptImage: media("sketch-glass-tower", "Architectural concept sketch of the faceted commercial facade"),
    materials: [
      { name: "Low-Iron Glass", note: "High-clarity solar control", swatch: media("glass-tower"), focus: "50% 50%" },
      { name: "Precast Concrete", note: "Acid-etched architectural panels", swatch: media("white-facade"), focus: "40% 60%" },
      { name: "Anodised Bronze Fins", note: "Precision extruded louvres", swatch: media("bronze-fins"), focus: "40% 40%" },
      { name: "Thermal Granite", note: "Public plaza paving", swatch: media("tower-grid"), focus: "50% 80%" },
    ],
    gallery: [
      { media: media("white-facade", "Street elevation highlighting modular architectural proportions"), layout: "wide" },
      { media: media("glass-tower", "Angled glass envelope modulating sky reflections"), layout: "pair-a" },
      { media: media("tower-grid", "Detail of the structural grid and recessed glazing line"), layout: "pair-b" },
      { media: media("open-office", "Efficient open floor plate organized along the facade perimeter"), layout: "feature" },
      { media: media("executive-office", "Sculpted timber acoustic ceiling in the leadership boardroom"), layout: "asym-a" },
      { media: media("workspace-loft", "Flexible collaborative terrace inside the commercial core"), layout: "asym-b" },
    ],
  },
  {
    slug: "verdant-retreat",
    title: "Verdant Retreat",
    category: "Hospitality and Landscape Architecture",
    typology: "Coastal sanctuary & landscape resort",
    drawing: "Site & Landscape Perspective",
    sheet: "A-05",
    location: "Coastal Sanctuary — Sample",
    year: "2026",
    area: "6.4 ha",
    status: "Concept Project",
    summary:
      "An architectural retreat integrating contemporary design with natural landscapes, vegetation, outdoor spaces, and environmental sensitivity.",
    overview: [
      "Low-slung timber and stone pavilions sit lightly along existing site contours so native coastal planting, water channels, and shaded garden paths weave continuously through the property.",
      "Deep cantilevered eaves, dark reflecting basins, and low-glare pathway lighting preserve quiet night skies and keep indoor rooms naturally cool.",
    ],
    concept: {
      title: "Landscape as the primary architecture",
      text: "Rather than placing isolated buildings on cleared land, the masterplan treats gardens, water courts, and shaded outdoor walks as the primary rooms of the retreat — aligning every deck and horizon pool to a single datum.",
    },
    hero: media("infinity-deck", "Elevated teak pool deck aligned with the coastal horizon"),
    exterior: [
      media("infinity-deck", "Main infinity deck overlooking sea and coastal vegetation"),
      media("resort-garden", "Central botanical garden court with reflecting water feature"),
      media("garden-path-night", "Stepping-stone garden path illuminated softly at dusk"),
      media("terrace-dusk", "Shaded outdoor dining terrace framed by tropical canopy"),
      media("pool-garden", "Palms and native planting bordering the quiet garden pool"),
    ],
    interior: [
      media("beach-restaurant", "Open-air timber-roofed pavilion restaurant by the shore"),
      media("suite-sea", "Oceanfront sanctuary suite opening onto a private timber deck"),
      media("suite-mountain", "Garden sanctuary suite framed by panoramic landscape glazing"),
      media("cabin-night", "Secluded stone-and-timber pavilion glowing in the landscape"),
    ],
    conceptImage: media("sketch-infinity-deck", "Concept sketch of the horizon deck and coastal pavilion"),
    materials: [
      { name: "Reclaimed Teak", note: "Weathered exterior decking", swatch: media("infinity-deck"), focus: "20% 70%" },
      { name: "Kota Stone", note: "Natural cleft garden pavers", swatch: media("garden-path-night"), focus: "45% 75%" },
      { name: "Shell Terrazzo", note: "Cool honed interior flooring", swatch: media("suite-sea"), focus: "50% 90%" },
      { name: "Sand Lime Wash", note: "Breathable coastal render", swatch: media("terrace-dusk"), focus: "70% 30%" },
    ],
    gallery: [
      { media: media("infinity-deck", "Horizon-aligned pool deck and timber pavilion"), layout: "wide" },
      { media: media("resort-garden", "Botanical courtyard with water basin and shaded colonnade"), layout: "pair-a" },
      { media: media("garden-path-night", "Warm ankle-level lighting along natural stone stepping paths"), layout: "pair-b" },
      { media: media("beach-restaurant", "Timber-trussed dining pavilion open to sea breezes"), layout: "feature" },
      { media: media("terrace-dusk", "Evening hospitality terrace nestled within mature foliage"), layout: "asym-a" },
      { media: media("suite-sea", "Calm coastal suite opening directly toward the horizon"), layout: "asym-b" },
      { media: media("cabin-night", "Quiet evening pavilion integrated into rocky terrain"), layout: "wide" },
    ],
  },
  {
    slug: "the-urban-atelier",
    title: "The Urban Atelier",
    category: "Corporate and Interior Architecture",
    typology: "Design-led corporate workplace",
    drawing: "Workplace Spatial Section",
    sheet: "A-06",
    location: "Design District — Sample",
    year: "2025",
    area: "3,800 m²",
    status: "Concept Project",
    summary:
      "A sophisticated workplace featuring collaborative environments, refined material palettes, daylight, and architectural clarity.",
    overview: [
      "Conceived like an architectural studio rather than a conventional office, the floor plan clears every workstation to the daylight perimeter and gathers acoustic meeting rooms inside a sculpted ash-timber spine.",
      "Warm microcement floors, recessed linear lighting, and tactile felt panelling keep the open floor acoustically calm and visually legible.",
    ],
    concept: {
      title: "Clarity, daylight, and a quiet core",
      text: "Instead of fragmented corridors, one continuous central spine houses private rooms, material libraries, and focus booths — leaving the surrounding workspace open, flexible, and filled with natural light.",
    },
    hero: media("open-office", "Open-plan corporate atelier arranged along a daylit perimeter facade"),
    exterior: [
      media("tower-grid", "Urban commercial building envelope housing the atelier"),
      media("plan-drawing", "Spatial planning layout and workplace zoning diagram"),
    ],
    interior: [
      media("open-office", "Main studio floor with continuous perimeter daylight"),
      media("executive-office", "Curved acoustic timber ceiling in the main conference room"),
      media("workspace-loft", "Collaborative studio lounge and pin-up critique area"),
      media("chair-study", "Quiet acoustic focus corner with warm oak seating"),
    ],
    conceptImage: media("sketch-open-office", "Concept sketch of the daylit studio floor and timber core"),
    studies: [
      media("plan-drawing", "Spatial planning and circulation study"),
    ],
    materials: [
      { name: "Acoustic Ash Veneer", note: "Curved slatted wall & ceiling", swatch: media("executive-office"), focus: "30% 70%" },
      { name: "Matte Microcement", note: "Seamless mineral flooring", swatch: media("chair-study"), focus: "50% 50%" },
      { name: "Graphite Wool Carpet", note: "Acoustic floor inlay", swatch: media("open-office"), focus: "50% 90%" },
      { name: "Recycled PET Felt", note: "Warm grey baffle panelling", swatch: media("workspace-loft"), focus: "50% 50%" },
    ],
    gallery: [
      { media: media("open-office", "Primary workspace floor aligned with full-height daylight glazing"), layout: "wide" },
      { media: media("executive-office", "Sculpted acoustic timber ceiling over the main meeting table"), layout: "pair-a" },
      { media: media("workspace-loft", "Informal collaboration and studio review lounge"), layout: "pair-b" },
      { media: media("chair-study", "Quiet focus nook pairing microcement, timber, and soft light"), layout: "feature" },
      { media: media("plan-drawing", "Studio layout planning and spatial zoning study"), layout: "asym-a" },
      { media: media("tower-grid", "Architectural building grid framing the workplace levels"), layout: "asym-b" },
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
