/**
 * Seed content for the DEV dataset (SPEC §9.5). Only facts confirmed in SPEC §2.1 are
 * real; everything else is marked "TBC:" or left null so `pnpm content:audit` lists it.
 * Never add invented statistics, quotes, people or contact details here.
 */
type Localized = { en: string; sw?: string };
type Doc = { _id: string; _type: string; [key: string]: unknown };

let keyCounter = 0;
const key = () => `k${(keyCounter++).toString(36).padStart(4, "0")}`;
const withKeys = <T extends object>(items: T[]) =>
  items.map((item) => ({ _key: key(), ...item }));
const ref = (id: string) => ({ _type: "reference", _ref: id });
const slug = (current: string) => ({ _type: "slug", current });
const tbc = (text: string): Localized => ({ en: `TBC: ${text}` });

/** One or more plain paragraphs as Portable Text. */
const rich = (...paragraphs: string[]) => ({
  en: paragraphs.map((text) => ({
    _type: "block",
    _key: key(),
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: key(), text, marks: [] }],
  })),
});

const BLUE_COMMUNITY_URL = "https://blue-community.net/justgreentz/";

const programs: {
  id: string;
  slug: string;
  title: Localized;
  summary: Localized;
  icon: string;
}[] = [
  {
    id: "program-plastic-free-communities",
    slug: "plastic-free-communities",
    icon: "recycle",
    title: {
      en: "TBC: Plastic-Free Communities",
      sw: "TBC: Jamii Bila Plastiki",
    },
    summary: {
      en: "TBC: Cleanups, waste management, sorting and recycling awareness.",
    },
  },
  {
    id: "program-water-justice",
    slug: "water-justice",
    icon: "droplets",
    title: { en: "TBC: Water Justice", sw: "TBC: Haki ya Maji" },
    summary: {
      en: "TBC: Blue Community, protecting water bodies, the right to safe water and sanitation.",
    },
  },
  {
    id: "program-climate-education",
    slug: "climate-education",
    icon: "book-open",
    title: { en: "TBC: Climate Education", sw: "TBC: Elimu ya Tabianchi" },
    summary: {
      en: "TBC: Schools and universities, climate literacy, youth clubs.",
    },
  },
  {
    id: "program-community-outreach",
    slug: "community-outreach",
    icon: "megaphone",
    title: { en: "TBC: Community Outreach", sw: "TBC: Kuifikia Jamii" },
    summary: { en: "TBC: Markets, hospitals and public spaces." },
  },
  {
    id: "program-youth-women-leadership",
    slug: "youth-women-leadership",
    icon: "sprout",
    title: {
      en: "TBC: Youth & Women Leadership",
      sw: "TBC: Uongozi wa Vijana na Wanawake",
    },
    summary: { en: "TBC: Training and leading change." },
  },
];

export const seedDocuments: Doc[] = [
  {
    _id: "siteSettings",
    _type: "siteSettings",
    orgName: "JustGreenTz",
    shortName: "JGTZ",
    tagline: tbc("Tagline"),
    mission: {
      en: "To promote environmental protection, climate action and sustainable community development through inclusive, community-driven solutions that empower young people and women.",
    },
    vision: tbc("Vision statement"),
    values: withKeys([
      { _type: "value", title: tbc("Value"), text: tbc("Value description") },
    ]),
    // Supplied by JustGreenTz (English). Kiswahili drafted, awaiting native review.
    objectives: withKeys([
      {
        _type: "objective",
        title: { en: "Empower Communities", sw: "Kuwezesha Jamii" },
        text: {
          en: "Equip youth, women, persons with disabilities, and people from all backgrounds with the skills, knowledge, and resources needed to drive environmental, WASH, climate, and sustainable development initiatives in their communities.",
          sw: "Kuwapa vijana, wanawake, watu wenye ulemavu na watu wa asili zote ujuzi, maarifa na rasilimali wanazohitaji ili kuongoza mipango ya mazingira, WASH, tabianchi na maendeleo endelevu katika jamii zao.",
        },
      },
      {
        _type: "objective",
        title: { en: "Promote Sustainability", sw: "Kukuza Uendelevu" },
        text: {
          en: "Protect natural resources, improve access to clean water and sanitation, support renewable energy solutions, reduce waste and environmental degradation, and strengthen climate resilience.",
          sw: "Kulinda maliasili, kuboresha upatikanaji wa maji safi na usafi wa mazingira, kuunga mkono suluhisho za nishati jadidifu, kupunguza taka na uharibifu wa mazingira, na kuimarisha ustahimilivu dhidi ya mabadiliko ya tabianchi.",
        },
      },
      {
        _type: "objective",
        title: {
          en: "Advocate for Environmental and Social Justice",
          sw: "Kutetea Haki ya Mazingira na ya Kijamii",
        },
        text: {
          en: "Champion policies and actions that ensure equitable access to a safe, healthy, and sustainable environment, clean water, sanitation, clean energy, and opportunities for all.",
          sw: "Kupigania sera na hatua zinazohakikisha upatikanaji wa haki wa mazingira salama, yenye afya na endelevu, maji safi, usafi wa mazingira, nishati safi na fursa kwa wote.",
        },
      },
      {
        _type: "objective",
        title: {
          en: "Foster Collaboration and Inclusion",
          sw: "Kukuza Ushirikiano na Ujumuishi",
        },
        text: {
          en: "Build strong partnerships among communities, organizations, institutions, and stakeholders while ensuring meaningful participation of all people, regardless of gender, age, race, ethnicity, ability, or background.",
          sw: "Kujenga ushirikiano imara kati ya jamii, mashirika, taasisi na wadau, huku tukihakikisha ushiriki wenye maana wa watu wote bila kujali jinsia, umri, rangi, kabila, uwezo au asili.",
        },
      },
      {
        _type: "objective",
        title: {
          en: "Advance Circular Economy and Creative Innovation",
          sw: "Kuendeleza Uchumi Mzunguko na Ubunifu",
        },
        text: {
          en: "Promote waste reduction, recycling, upcycling, and waste-to-art initiatives that transform waste into valuable resources, create livelihoods, and encourage environmental stewardship.",
          sw: "Kuhamasisha upunguzaji wa taka, urejelezaji, uongezaji thamani wa taka na mipango ya kugeuza taka kuwa sanaa, inayobadilisha taka kuwa rasilimali zenye thamani, kuunda ajira na kuhimiza utunzaji wa mazingira.",
        },
      },
      {
        _type: "objective",
        title: {
          en: "Inspire Environmental Responsibility",
          sw: "Kuhamasisha Uwajibikaji kwa Mazingira",
        },
        text: {
          en: "Raise awareness and encourage individuals, communities, and institutions to adopt sustainable practices that protect the environment, conserve water resources, reduce waste, and support renewable energy adoption.",
          sw: "Kuongeza uelewa na kuwahimiza watu binafsi, jamii na taasisi kufuata mienendo endelevu inayolinda mazingira, kuhifadhi vyanzo vya maji, kupunguza taka na kuunga mkono matumizi ya nishati jadidifu.",
        },
      },
    ]),
    foundedDate: "2025-05-01",
    socials: { instagram: "https://www.instagram.com/justgreentz/" },
    blueCommunity: {
      designatedDate: "2026-06-01",
      profileUrl: BLUE_COMMUNITY_URL,
    },
    volunteerRoles: withKeys([
      {
        _type: "role",
        title: tbc("Volunteer role"),
        text: tbc("Role description"),
      },
    ]),
    announcementBar: { enabled: false },
  },
  {
    _id: "teamMember-maria-mukami",
    _type: "teamMember",
    name: "Maria Mukami",
    role: { en: "Founder & Executive Director" },
    bio: tbc("Founder bio"),
    group: "leadership",
    order: 1,
    // Photo and consent to publish are pending (SPEC §23), so the profile stays hidden.
    showOnSite: false,
  },
  {
    _id: "homePage",
    _type: "homePage",
    hero: {
      eyebrow: { en: "TBC: Youth- & women-led · Tanzania" },
      title: {
        en: "TBC: Keeping Tanzania green — and its waters clean.",
        sw: "TBC: Tuilinde Tanzania iwe kijani — na maji yetu yawe safi.",
      },
      lede: {
        en: "TBC: JustGreenTz brings young people and women together to fight plastic pollution, protect our water and lead climate action in our communities.",
      },
      primaryCta: {
        label: { en: "Join a Cleanup", sw: "Shiriki Usafi" },
        href: "/events",
      },
      secondaryCta: {
        label: { en: "See our work", sw: "Tazama kazi zetu" },
        href: "/our-work",
      },
    },
    missionStatement: tbc("One-sentence mission statement for the home page"),
    pillars: withKeys([
      {
        _type: "pillar",
        icon: "recycle",
        title: tbc("Clean Land"),
        text: tbc("Cleanups & waste"),
      },
      {
        _type: "pillar",
        icon: "droplets",
        title: tbc("Clean Water"),
        text: tbc("Protecting water bodies, water as a human right"),
      },
      {
        _type: "pillar",
        icon: "sprout",
        title: tbc("Climate Action"),
        text: tbc("Education & advocacy"),
      },
    ]),
    featuredProgramsHeading: { en: "What we do", sw: "Tunachofanya" },
    blueCommunityBand: {
      title: tbc("Blue Community band title"),
      text: {
        en: "TBC: Since June 2026, JustGreenTz is a proud Blue Community — committed to protecting water as a human right and a public good, and to clean, accessible water and sanitation for everyone.",
      },
    },
    founderQuote: {
      quote: tbc("Founder quote"),
      person: ref("teamMember-maria-mukami"),
    },
    getInvolved: withKeys([
      {
        _type: "card",
        title: { en: "Volunteer", sw: "Jitolee" },
        text: tbc("Volunteer card text"),
      },
      {
        _type: "card",
        title: { en: "Join a Cleanup", sw: "Shiriki Usafi" },
        text: tbc("Cleanup card text"),
      },
      {
        _type: "card",
        title: { en: "Partner with us", sw: "Shirikiana nasi" },
        text: tbc("Partner card text"),
      },
    ]),
  },
  {
    _id: "aboutPage",
    _type: "aboutPage",
    hero: {
      title: { en: "About JustGreenTz", sw: "Kuhusu JustGreenTz" },
      lede: tbc("About page introduction"),
    },
    story: rich("TBC: How and why JustGreenTz started."),
    milestones: withKeys([
      {
        _type: "milestone",
        date: "2025-05-01",
        title: { en: "JustGreenTz founded", sw: "JustGreenTz yaanzishwa" },
      },
      {
        _type: "milestone",
        date: "2026-06-01",
        title: {
          en: "Designated a Blue Community",
          sw: "Yatambuliwa kuwa Blue Community",
        },
      },
    ]),
    founderMessage: rich("TBC: Founder's message from Maria Mukami."),
  },
  ...programs.map((program, index) => ({
    _id: program.id,
    _type: "program",
    title: program.title,
    slug: slug(program.slug),
    summary: program.summary,
    icon: program.icon,
    problem: rich("TBC: The problem this program addresses."),
    approach: rich("TBC: What we do in this program."),
    featured: true,
    order: (index + 1) * 10,
  })),
  ...[
    "Cleanups held",
    "Waste collected",
    "People reached",
    "Schools and universities visited",
  ].map((label, index) => ({
    _id: `impactStat-${index + 1}`,
    _type: "impactStat",
    label: tbc(label),
    value: null,
    featured: true,
    order: (index + 1) * 10,
  })),
  {
    _id: "partner-blue-community",
    _type: "partner",
    name: "Blue Community",
    url: BLUE_COMMUNITY_URL,
    type: "network",
    order: 1,
  },
  {
    _id: "event-sample",
    _type: "event",
    title: tbc("Sample cleanup event"),
    slug: slug("tbc-sample-cleanup"),
    type: "cleanup",
    program: ref("program-plastic-free-communities"),
    summary: tbc("Sample event summary — replace with a real event."),
    startDateTime: "2027-03-06T06:00:00.000Z",
    endDateTime: "2027-03-06T09:00:00.000Z",
    locationName: tbc("Place"),
    meetingPoint: tbc("Meeting point"),
    whatToBring: withKeys([{ _type: "localeString", ...tbc("What to bring") }]),
    capacity: 30,
    registrationOpen: true,
    featured: false,
  },
  ...[1, 2].map((n) => ({
    _id: `post-sample-${n}`,
    _type: "post",
    title: tbc(`Sample news post ${n}`),
    slug: slug(`tbc-sample-post-${n}`),
    excerpt: tbc("Sample excerpt — replace with a real story."),
    body: rich("TBC: Sample article body."),
    category: n === 1 ? "news" : "story",
    publishedAt: `2026-12-0${n}T09:00:00.000Z`,
  })),
  ...(["privacy", "safeguarding"] as const).map((page) => ({
    _id: `legalPage-${page}`,
    _type: "legalPage",
    title:
      page === "privacy"
        ? { en: "Privacy Notice", sw: "Taarifa ya Faragha" }
        : { en: "Safeguarding", sw: "Ulinzi na Usalama" },
    slug: slug(page),
    body: rich(
      `TBC: ${page === "privacy" ? "Privacy notice" : "Safeguarding statement"} text, to be approved by JustGreenTz.`,
    ),
  })),
];
