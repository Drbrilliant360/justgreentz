/**
 * Seed content for the DEV dataset (SPEC §9.5). Real content comes from SPEC §2.1, the
 * objectives JustGreenTz supplied, and the JustGreenTz 2025 Annual Report (quoted, not
 * paraphrased into new claims). Everything else is marked "TBC:" or left null so
 * `pnpm content:audit` lists it. Never add invented statistics, quotes, people or
 * contact details here. Kiswahili here is drafted and awaits native review.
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

/** Paragraphs (strings) and headings (`{ h2 }`, `{ quote }`) as Portable Text. */
const rich = (...blocks: (string | { h2: string } | { quote: string })[]) => ({
  en: blocks.map((item) => {
    const [style, text] =
      typeof item === "string"
        ? ["normal", item]
        : "h2" in item
          ? ["h2", item.h2]
          : ["blockquote", item.quote];
    return {
      _type: "block",
      _key: key(),
      style,
      markDefs: [],
      children: [{ _type: "span", _key: key(), text, marks: [] }],
    };
  }),
});

const REPORT_SOURCE = {
  en: "JustGreenTz 2025 Annual Report",
  sw: "Ripoti ya Mwaka 2025 ya JustGreenTz",
};

const BLUE_COMMUNITY_URL = "https://blue-community.net/justgreentz/";

const programs: {
  id: string;
  slug: string;
  title: Localized;
  summary: Localized;
  icon: string;
  problem: string[];
  approach: string[];
  activities: { icon: string; title: Localized; text: Localized }[];
  sdgs?: number[];
}[] = [
  {
    id: "program-community-environmental-action",
    slug: "community-environmental-action",
    icon: "recycle",
    title: {
      en: "Community-Based Environmental Actions",
      sw: "Hatua za Mazingira za Kijamii",
    },
    summary: {
      en: "Tree planting, environmental clean-up campaigns and waste management initiatives that improve local environmental conditions.",
      sw: "Upandaji miti, kampeni za usafi wa mazingira na mipango ya usimamizi wa taka inayoboresha hali ya mazingira ya eneo husika.",
    },
    problem: [
      "JustGreenTz was established to respond to the growing need for inclusive, community-driven solutions that address environmental challenges.",
      "Waste and environmental degradation harm both people and nature. Our objectives commit us to protecting natural resources, reducing waste and strengthening climate resilience.",
    ],
    activities: [
      {
        icon: "tree-pine",
        title: { en: "Tree planting", sw: "Upandaji miti" },
        text: {
          en: "Planting trees with schools and communities.",
          sw: "Kupanda miti pamoja na shule na jamii.",
        },
      },
      {
        icon: "trash-2",
        title: { en: "Clean-up campaigns", sw: "Kampeni za usafi" },
        text: {
          en: "Environmental clean-ups in the places people live, work and relax, including beaches.",
          sw: "Usafi wa mazingira katika maeneo watu wanapoishi, kufanya kazi na kupumzika, zikiwemo fukwe.",
        },
      },
      {
        icon: "recycle",
        title: { en: "Waste management", sw: "Usimamizi wa taka" },
        text: {
          en: "Initiatives that reduce waste and improve local environmental conditions.",
          sw: "Mipango inayopunguza taka na kuboresha hali ya mazingira ya eneo husika.",
        },
      },
    ],
    approach: [
      "The organization implemented activities such as tree planting, environmental clean-up campaigns, and waste management initiatives to improve local environmental conditions.",
    ],
  },
  {
    id: "program-climate-education",
    slug: "climate-education",
    icon: "book-open",
    title: {
      en: "Climate Education & Awareness",
      sw: "Elimu na Uelewa wa Tabianchi",
    },
    summary: {
      en: "Environmental and climate education in communities to increase awareness and promote responsible environmental practices.",
      sw: "Elimu ya mazingira na tabianchi katika jamii ili kuongeza uelewa na kuhimiza mienendo ya kuwajibika kwa mazingira.",
    },
    problem: [
      "Lasting environmental change begins with informed, engaged, and empowered communities.",
      "Our 2025 Annual Report names community awareness gaps in some areas as one of the challenges we met, which is why education sits at the centre of our work.",
    ],
    sdgs: [13],
    activities: [
      {
        icon: "school",
        title: { en: "School outreach", sw: "Kuzifikia shule" },
        text: {
          en: "Conversations with students about environmental responsibility and sustainability.",
          sw: "Mazungumzo na wanafunzi kuhusu uwajibikaji kwa mazingira na uendelevu.",
        },
      },
      {
        icon: "megaphone",
        title: { en: "Community awareness", sw: "Uelewa wa jamii" },
        text: {
          en: "Environmental and climate education activities in communities.",
          sw: "Shughuli za elimu ya mazingira na tabianchi katika jamii.",
        },
      },
    ],
    approach: [
      "JustGreenTz conducted environmental and climate education activities in communities to increase awareness and promote responsible environmental practices.",
      "This includes school outreach programs, where students are engaged in conversations around environmental responsibility and sustainability.",
    ],
  },
  {
    id: "program-youth-women-leadership",
    slug: "youth-women-leadership",
    icon: "sprout",
    title: {
      en: "Youth & Women Green Leadership",
      sw: "Uongozi wa Kijani wa Vijana na Wanawake",
    },
    summary: {
      en: "Engagement, mentorship and participation in environmental initiatives that promote leadership and innovation.",
      sw: "Ushirikishwaji, ulezi na ushiriki katika mipango ya mazingira inayokuza uongozi na ubunifu.",
    },
    problem: [
      "Meaningful and lasting environmental change is achieved when young people and women are empowered with knowledge, skills, and opportunities.",
      "Our vision is a world where young people and women actively help create safe, fair, and green communities for everyone.",
    ],
    sdgs: [13, 14],
    activities: [
      {
        icon: "users",
        title: { en: "Ambassadors", sw: "Mabalozi" },
        text: {
          en: "Ambassadors take part in school outreach and community events. Seven were recognised for outstanding dedication in 2025.",
          sw: "Mabalozi hushiriki katika kuzifikia shule na matukio ya kijamii. Saba walitambuliwa kwa kujituma kwao mwaka 2025.",
        },
      },
      {
        icon: "handshake",
        title: { en: "Mentorship", sw: "Ulezi" },
        text: {
          en: "Engagement and mentorship that promote leadership and innovation.",
          sw: "Ushirikishwaji na ulezi unaokuza uongozi na ubunifu.",
        },
      },
      {
        icon: "waves",
        title: { en: "Blue Beneath", sw: "Blue Beneath" },
        text: {
          en: "An ambassador-led campaign on climate action and life below water.",
          sw: "Kampeni inayoongozwa na balozi kuhusu hatua kwa tabianchi na uhai chini ya maji.",
        },
      },
    ],
    approach: [
      "Young people and women were supported through engagement, mentorship, and participation in environmental initiatives that promote leadership and innovation.",
      "Ambassadors are given space to develop their own ideas. One example is Blue Beneath, an ambassador-led campaign focused on climate action and life below water (SDGs 13 and 14).",
    ],
  },
  {
    id: "program-partnerships",
    slug: "partnerships",
    icon: "handshake",
    title: {
      en: "Partnerships & Stakeholder Engagement",
      sw: "Ushirikiano na Ushirikishwaji wa Wadau",
    },
    summary: {
      en: "Working with community groups, civil society organizations and partners to strengthen program delivery and sustainability.",
      sw: "Kufanya kazi na vikundi vya kijamii, asasi za kiraia na wadau ili kuimarisha utekelezaji na uendelevu wa programu.",
    },
    problem: [
      "Limited financial and logistical resources were among the challenges we faced in 2025.",
      "We learned that partnerships strengthen impact and sustainability, and that early community engagement improves outcomes.",
    ],
    sdgs: [17],
    activities: [
      {
        icon: "handshake",
        title: {
          en: "Kindness in Action, Season II",
          sw: "Kindness in Action, Msimu wa Pili",
        },
        text: {
          en: "A charity event presented with Mojafam, ImpactMakers and AfriNova.",
          sw: "Tukio la hisani lililoandaliwa pamoja na Mojafam, ImpactMakers na AfriNova.",
        },
      },
      {
        icon: "megaphone",
        title: {
          en: "Social media and personal branding",
          sw: "Mitandao ya kijamii na chapa binafsi",
        },
        text: {
          en: "A joint learning session with partner organizations.",
          sw: "Kipindi cha pamoja cha mafunzo na mashirika wadau.",
        },
      },
      {
        icon: "users",
        title: { en: "Working with partners", sw: "Kufanya kazi na wadau" },
        text: {
          en: "Community groups, civil society organizations and networks such as Blue Community.",
          sw: "Vikundi vya kijamii, asasi za kiraia na mitandao kama Blue Community.",
        },
      },
    ],
    approach: [
      "JustGreenTz collaborated with community groups, civil society organizations, and partners to strengthen program delivery and sustainability.",
      "In 2025 this included the Kindness in Action Season II charity event with Mojafam, ImpactMakers and AfriNova, and a joint session on social media use and personal branding.",
    ],
  },
  {
    id: "program-water-justice",
    slug: "water-justice",
    icon: "droplets",
    title: { en: "Water Justice", sw: "Haki ya Maji" },
    summary: {
      en: "A Blue Community since June 2026: protecting water as a human right and improving access to clean water and sanitation.",
      sw: "Blue Community tangu Juni 2026: kulinda maji kama haki ya binadamu na kuboresha upatikanaji wa maji safi na usafi wa mazingira.",
    },
    problem: [
      "Everyone should have equitable access to a safe, healthy and sustainable environment, clean water and sanitation. That is one of our objectives.",
      "Pollution also damages life below water, often without people being aware of it, as one of our ambassadors saw on the shore.",
    ],
    sdgs: [14],
    activities: [
      {
        icon: "droplets",
        title: { en: "Blue Community", sw: "Blue Community" },
        text: {
          en: "Since June 2026 JustGreenTz is a Blue Community, committed to water as a human right and a public good.",
          sw: "Tangu Juni 2026 JustGreenTz ni Blue Community, inayosimamia maji kama haki ya binadamu na mali ya umma.",
        },
      },
      {
        icon: "waves",
        title: { en: "Protecting water", sw: "Kulinda maji" },
        text: {
          en: "Beach clean-ups and the Blue Beneath campaign for life below water.",
          sw: "Usafi wa fukwe na kampeni ya Blue Beneath kwa ajili ya uhai chini ya maji.",
        },
      },
    ],
    approach: [
      "Our objectives are to protect natural resources, improve access to clean water and sanitation, and equip communities to drive water, sanitation and hygiene (WASH) initiatives.",
      "In June 2026 JustGreenTz was designated a Blue Community, committed to protecting water as a human right and a public good.",
    ],
  },
];

const team: { name: string; role: Localized; group: string }[] = [
  {
    name: "Maria Mukami",
    role: {
      en: "Founder & Executive Director",
      sw: "Mwanzilishi na Mkurugenzi Mtendaji",
    },
    group: "leadership",
  },
  {
    name: "Peter Mhando",
    role: { en: "Co-Founder", sw: "Mwanzilishi Mwenza" },
    group: "leadership",
  },
  {
    name: "Tumaini Kimbisa",
    role: { en: "Chairperson", sw: "Mwenyekiti" },
    group: "leadership",
  },
  {
    name: "Mary Raphael",
    role: { en: "Finance Manager", sw: "Meneja wa Fedha" },
    group: "team",
  },
  {
    name: "Isihaka Zahiri",
    role: { en: "Program Lead", sw: "Kiongozi wa Programu" },
    group: "team",
  },
  {
    name: "Irene Fadhili",
    role: {
      en: "Program Lead Assistant",
      sw: "Msaidizi wa Kiongozi wa Programu",
    },
    group: "team",
  },
  {
    name: "Rahma Muhibu",
    role: { en: "Public Relations Officer", sw: "Afisa Uhusiano" },
    group: "team",
  },
  {
    name: "Veronica Mnonje",
    role: { en: "Project Manager", sw: "Meneja wa Mradi" },
    group: "team",
  },
  {
    name: "Rich Benedicto",
    role: {
      en: "IT & Media Lead",
      sw: "Kiongozi wa TEHAMA na Habari",
    },
    group: "team",
  },
  // The seven ambassadors recognised in the 2025 Annual Report.
  ...[
    "Anwar Ghusub Salum",
    "Ummy Ramadhan",
    "Brian Mapendo",
    "Noreen Arnold Kimaro",
    "Harrison Roman Mallya",
    "Debora Edward Saguda",
    "Luqmani Ally Seif",
  ].map((name) => ({
    name,
    role: { en: "Ambassador", sw: "Balozi" },
    group: "ambassadors",
  })),
];
const teamId = (name: string) =>
  `teamMember-${name.toLowerCase().replace(/[^a-z]+/g, "-")}`;

// The partner list JustGreenTz supplied in December 2026.
const partners = [
  "Ufaulu Project",
  "EmpowerHer",
  "Kilimo Smart",
  "Environmental Conservation Community of Tanzania (ECCT)",
  "Green Conservers",
  "Mo Dewji Foundation",
  "RePower Tanzania",
  "350",
  "SafeSip",
  "The Climate Hub",
];

// Describes what this website actually does with data and how it handles young people.
// Written from the site's own behaviour; JustGreenTz must approve the wording.
const legal = {
  privacy: rich(
    "This notice explains what information the JustGreenTz website collects, why, and what you can do about it.",
    { h2: "What we collect" },
    "We collect only what you give us in a form: your name and contact details when you send a message, sign up to volunteer, ask about a partnership or register for an event, and your email address when you subscribe to our newsletter.",
    "If you are under 18, the volunteer and event forms also ask for a parent or guardian's name and contact.",
    { h2: "How we use it" },
    "We use your information to reply to you, organize volunteers and events, and send the newsletter if you confirmed your subscription. We do not sell your information or use it for advertising.",
    { h2: "Security and spam protection" },
    "Forms are protected against spam. To limit repeated submissions we keep a scrambled (hashed) form of your internet address for up to 24 hours; we never store the address itself.",
    "Visitor statistics are collected without cookies and without identifying you.",
    { h2: "Who helps us run the site" },
    "Service providers that host the website, store form submissions and deliver email process information on our behalf, only for those purposes.",
    { h2: "Your choices" },
    "Every newsletter has an unsubscribe link. You can ask us to see, correct or delete the information we hold about you by writing to justgreentz@gmail.com.",
  ),
  safeguarding: rich(
    "JustGreenTz works with young people, schools and communities. Everyone who takes part in our activities should be safe and treated with respect.",
    { h2: "Children and young people" },
    "Anyone under 18 who signs up to volunteer or registers for an event must give a parent or guardian's name and contact, so that a responsible adult knows about and agrees to their participation.",
    { h2: "Names and photos" },
    "We do not publish the names of event participants on this website. Photos of people are published only where the people shown, or their guardians, have agreed.",
    { h2: "Raising a concern" },
    "If you are worried about the safety or treatment of anyone at a JustGreenTz activity, or want a photo removed, contact us at justgreentz@gmail.com or +255 755 875 506. We take every concern seriously.",
  ),
};

const posts: {
  slug: string;
  category: string;
  title: Localized;
  excerpt: Localized;
  body: ReturnType<typeof rich>;
  program?: string;
}[] = [
  {
    slug: "annual-report-2025",
    category: "news",
    title: {
      en: "Our 2025 Annual Report",
      sw: "Ripoti yetu ya Mwaka 2025",
    },
    excerpt: {
      en: "An overview of our work, achievements and lessons learned during our first year.",
      sw: "Muhtasari wa kazi zetu, mafanikio na mafunzo tuliyopata katika mwaka wetu wa kwanza.",
    },
    body: rich(
      "Our 2025 Annual Impact Report presents an overview of our work, achievements, and lessons learned during 2025, the year JustGreenTz was founded. You can download the full report from the Impact page.",
      { h2: "What we did" },
      "We implemented tree planting, environmental clean-up campaigns, and waste management initiatives; conducted environmental and climate education in communities; supported young people and women through engagement, mentorship, and participation; and collaborated with community groups, civil society organizations, and partners.",
      { h2: "Impact highlights" },
      "Strong leadership representation of JustGreenTz at various platforms, where the organization's banner was proudly raised. Recognition through winning two awards, demonstrating excellence and commitment to youth- and women-led environmental action. Increased visibility, credibility, and trust among communities and partners.",
      { h2: "Building the organization" },
      "During the year we focused on strengthening internal systems, governance, and team capacity. Efforts included improving coordination, accountability, and planning to support sustainable growth and effective program implementation. We applied Monitoring, Evaluation, and Learning (MEL) practices to track progress, assess impact, and inform decision-making.",
      { h2: "Challenges and lessons learned" },
      "Our challenges were limited financial and logistical resources, climate-related uncertainties, and community awareness gaps in some areas.",
      "We learned that early community engagement improves outcomes, flexibility enhances program effectiveness, and partnerships strengthen impact and sustainability.",
      { h2: "Looking ahead" },
      "JustGreenTz aims to expand its reach to more communities, strengthen youth leadership, and scale up climate education and green initiatives. We remain committed to building strong partnerships and sustainable systems for long-term impact.",
      { h2: "A word from our Co-Founder" },
      {
        quote:
          "The year 2025 has been a defining moment in the journey of JustGreenTz. From its foundation, the organization has grown through shared vision, dedication, and strong community engagement led by young people and women.",
      },
      "Peter Mhando, Co-Founder",
      { h2: "Thank you" },
      "We extend sincere appreciation to all partners, supporters, community members, volunteers, ambassadors, and team members who contributed to the success of our work. Your trust and collaboration continue to inspire our mission.",
    ),
  },
  {
    slug: "two-awards-2025",
    category: "news",
    title: {
      en: "Two awards for our founder in 2025",
      sw: "Tuzo mbili kwa mwanzilishi wetu mwaka 2025",
    },
    excerpt: {
      en: "Maria Mukami was named Best Female Environmental Activist and Youth Champion in Environment.",
      sw: "Maria Mukami alitajwa Mwanaharakati Bora wa Kike wa Mazingira na Bingwa wa Vijana katika Mazingira.",
    },
    body: rich(
      "In 2025 our Founder and Executive Director, Maria Mukami, received two awards: Best Female Environmental Activist at the Ladies Connect Awards 2025, and Winner, Youth Champion in Environment, at the Tanzania Emerging Youth Awards 2025.",
      "The recognition demonstrates excellence and commitment to youth- and women-led environmental action, and has increased our visibility, credibility, and trust among communities and partners.",
    ),
    program: "program-youth-women-leadership",
  },
  {
    slug: "ambassador-spotlight-debora-saguda",
    category: "story",
    title: {
      en: "Ambassador spotlight: Debora Saguda",
      sw: "Balozi wetu: Debora Saguda",
    },
    excerpt: {
      en: "“JustGreenTz pushed me to move beyond ideas and into real action.” How an ambassador started the Blue Beneath campaign.",
      sw: "“JustGreenTz ilinisukuma kutoka kwenye mawazo hadi vitendo halisi.” Jinsi balozi alivyoanzisha kampeni ya Blue Beneath.",
    },
    body: rich(
      "Debora Saguda is a JustGreenTz ambassador. This is her story, in her own words, from our 2025 Annual Report.",
      {
        quote:
          "JustGreenTz pushed me to move beyond ideas and into real action.",
      },
      "From the time I began my ambassador journey, I took part in meaningful initiatives, including school outreach programs, where we engaged students in conversations around environmental responsibility and sustainability. I also participated in a charity event organized in collaboration with JustGreenTz, AfriNova, and other partners, which showed me how powerful collective action can be when people come together for a shared cause.",
      "It was through these experiences that something shifted in me. I have always loved the beach, the shore, and being close to water, but seeing how polluted some areas had become made me realize how much damage was being done to life below water, often without awareness. I found myself asking why I should only be concerned, instead of taking action.",
      "That reflection gave me the confidence to begin Blue Beneath, a campaign focused on climate action and life below water (SDGs 13 and 14). At the time, my friends and I had the vision and the idea, but we didn't know where to begin. JustGreenTz was there at that moment, creating space for my idea, supporting it, and allowing me to introduce and develop it as part of my ambassador journey.",
      "JustGreenTz didn't just inspire me; it believed in my idea when it was still forming. That support showed me that with effort, consistency, and the right people around you, ideas can grow into meaningful impact. I am proud to be part of a community that uplifts youth voices and helps new initiatives find their footing.",
    ),
    program: "program-youth-women-leadership",
  },
  {
    slug: "kindness-in-action-season-2",
    category: "story",
    title: {
      en: "Kindness in Action, Season II",
      sw: "Kindness in Action, Msimu wa Pili",
    },
    excerpt: {
      en: "A charity event with Mojafam, ImpactMakers and AfriNova.",
      sw: "Tukio la hisani pamoja na Mojafam, ImpactMakers na AfriNova.",
    },
    body: rich(
      "In 2025 JustGreenTz joined Mojafam, ImpactMakers and AfriNova to present Kindness in Action, Season II, a charity event.",
      "It is one example of how we collaborate with community groups, civil society organizations, and partners to strengthen program delivery and sustainability.",
    ),
    program: "program-partnerships",
  },
];

export const seedDocuments: Doc[] = [
  {
    _id: "siteSettings",
    _type: "siteSettings",
    orgName: "JustGreenTz",
    shortName: "JGTZ",
    mission: {
      en: "To support young people and women to take action for the environment and to build strong, healthy, and green communities.",
      sw: "Kuwawezesha vijana na wanawake kuchukua hatua kwa ajili ya mazingira na kujenga jamii imara, zenye afya na za kijani.",
    },
    vision: {
      en: "A world where young people and women actively help create safe, fair, and green communities for everyone.",
      sw: "Dunia ambayo vijana na wanawake wanashiriki kikamilifu kujenga jamii salama, zenye haki na za kijani kwa kila mtu.",
    },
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
    // Contact details as printed in the 2025 Annual Report.
    email: "justgreentz@gmail.com",
    phone: "+255 755 875 506",
    address: { en: "Tanzania" },
    socials: { instagram: "https://www.instagram.com/justgreentz/" },
    blueCommunity: {
      designatedDate: "2026-06-01",
      profileUrl: BLUE_COMMUNITY_URL,
    },
    // Ways people took part in 2025, as described in the annual report.
    volunteerRoles: withKeys([
      {
        _type: "role",
        title: {
          en: "Clean-ups and tree planting",
          sw: "Usafi na upandaji miti",
        },
        text: {
          en: "Join a clean-up campaign or a tree-planting day in your community.",
          sw: "Shiriki kampeni ya usafi au siku ya kupanda miti katika jamii yako.",
        },
      },
      {
        _type: "role",
        title: { en: "School outreach", sw: "Kuzifikia shule" },
        text: {
          en: "Help lead conversations with students about environmental responsibility and sustainability.",
          sw: "Saidia kuongoza mazungumzo na wanafunzi kuhusu uwajibikaji kwa mazingira na uendelevu.",
        },
      },
      {
        _type: "role",
        title: { en: "Ambassador", sw: "Balozi" },
        text: {
          en: "Represent JustGreenTz, take part in our initiatives and grow your own idea, as the Blue Beneath campaign did.",
          sw: "Wakilisha JustGreenTz, shiriki katika mipango yetu na ukuze wazo lako, kama ilivyofanya kampeni ya Blue Beneath.",
        },
      },
      {
        _type: "role",
        title: { en: "Community events", sw: "Matukio ya kijamii" },
        text: {
          en: "Lend a hand at events we run with partners, such as Kindness in Action.",
          sw: "Saidia katika matukio tunayoandaa na wadau, kama Kindness in Action.",
        },
      },
    ]),
    announcementBar: { enabled: false },
  },
  ...team.map((member, index) => ({
    _id: teamId(member.name),
    _type: "teamMember",
    name: member.name,
    role: member.role,
    group: member.group,
    order: index + 1,
    // Named and pictured in the published 2025 Annual Report.
    showOnSite: true,
  })),
  {
    _id: "homePage",
    _type: "homePage",
    hero: {
      eyebrow: {
        en: "Youth- & women-led · Tanzania",
        sw: "Inaongozwa na vijana na wanawake · Tanzania",
      },
      title: {
        en: "Safe, fair and green communities for everyone.",
        sw: "Jamii salama, zenye haki na za kijani kwa kila mtu.",
      },
      lede: {
        en: "JustGreenTz is a youth- and women-led environmental organization dedicated to promoting environmental protection, climate action, and sustainable community development in Tanzania.",
        sw: "JustGreenTz ni shirika la mazingira linaloongozwa na vijana na wanawake, linalojikita katika kulinda mazingira, kuchukua hatua dhidi ya mabadiliko ya tabianchi na maendeleo endelevu ya jamii nchini Tanzania.",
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
    missionStatement: {
      en: "Through education, advocacy, innovation, and practical action, JustGreenTz works with communities to build safe, fair, and green environments that support both people and nature.",
      sw: "Kupitia elimu, utetezi, ubunifu na vitendo, JustGreenTz inafanya kazi na jamii kujenga mazingira salama, yenye haki na ya kijani yanayowanufaisha watu na asili.",
    },
    // The three investments named in the annual report's theory of change.
    pillars: withKeys([
      {
        _type: "pillar",
        icon: "book-open",
        title: { en: "Climate education", sw: "Elimu ya tabianchi" },
        text: {
          en: "Building awareness and responsible environmental practices in schools and communities.",
          sw: "Kujenga uelewa na mienendo ya kuwajibika kwa mazingira shuleni na katika jamii.",
        },
      },
      {
        _type: "pillar",
        icon: "sprout",
        title: { en: "Green innovations", sw: "Ubunifu wa kijani" },
        text: {
          en: "Supporting young people and women to lead and to grow their own ideas.",
          sw: "Kuwaunga mkono vijana na wanawake kuongoza na kukuza mawazo yao.",
        },
      },
      {
        _type: "pillar",
        icon: "recycle",
        title: { en: "Community action", sw: "Hatua za kijamii" },
        text: {
          en: "Tree planting, clean-up campaigns and waste management with local communities.",
          sw: "Upandaji miti, kampeni za usafi na usimamizi wa taka pamoja na jamii.",
        },
      },
    ]),
    featuredProgramsHeading: { en: "What we do", sw: "Tunachofanya" },
    blueCommunityBand: {
      text: {
        en: "Since June 2026, JustGreenTz is a proud Blue Community — committed to protecting water as a human right and a public good, and to clean, accessible water and sanitation for everyone.",
      },
    },
    founderQuote: {
      // From the founder's letter in the 2025 Annual Report.
      quote: {
        en: "With faith, collaboration, and a shared purpose, we move forward with hope and renewed commitment to serve.",
        sw: "Kwa imani, ushirikiano na lengo la pamoja, tunasonga mbele kwa matumaini na ari mpya ya kuhudumu.",
      },
      person: ref("teamMember-maria-mukami"),
    },
    getInvolved: withKeys([
      {
        _type: "card",
        title: { en: "Volunteer", sw: "Jitolee" },
      },
      {
        _type: "card",
        title: { en: "Join a Cleanup", sw: "Shiriki Usafi" },
      },
      {
        _type: "card",
        title: { en: "Partner with us", sw: "Shirikiana nasi" },
      },
    ]),
  },
  {
    _id: "aboutPage",
    _type: "aboutPage",
    hero: {
      title: { en: "About JustGreenTz", sw: "Kuhusu JustGreenTz" },
      lede: {
        en: "A grassroots environmental organization that empowers young people and women to take action for the environment and contribute to sustainable development.",
        sw: "Shirika la mazingira la ngazi ya jamii linalowawezesha vijana na wanawake kuchukua hatua kwa ajili ya mazingira na kuchangia maendeleo endelevu.",
      },
    },
    story: rich(
      "JustGreenTz is a youth- and women-led environmental organization dedicated to promoting environmental protection, climate action, and sustainable community development in Tanzania.",
      "Founded in May 2025, the organization was established to respond to the growing need for inclusive, community-driven solutions that address environmental challenges while empowering young people and women.",
      "We believe that lasting environmental change begins with informed, engaged, and empowered communities. By promoting green innovations, climate education, and community-based initiatives, JustGreenTz aims to strengthen resilience, protect natural resources, and improve livelihoods across Tanzania.",
      { h2: "Our theory of change" },
      "Meaningful and lasting environmental change is achieved when young people and women are empowered with knowledge, skills, and opportunities. By investing in climate education, green innovations, and community-based environmental action, we strengthen local capacity to address climate and environmental challenges.",
      "Through partnerships, youth leadership development, and inclusive participation, these efforts lead to increased environmental awareness, sustainable practices, and resilient communities.",
    ),
    milestones: withKeys([
      {
        _type: "milestone",
        date: "2025-05-01",
        title: { en: "JustGreenTz founded", sw: "JustGreenTz yaanzishwa" },
        text: {
          en: "Established to respond to the growing need for inclusive, community-driven solutions to environmental challenges.",
          sw: "Ilianzishwa kukidhi hitaji linalokua la suluhisho jumuishi zinazoongozwa na jamii kwa changamoto za mazingira.",
        },
      },
      {
        _type: "milestone",
        date: "2026-06-01",
        title: {
          en: "Designated a Blue Community",
          sw: "Yatambuliwa kuwa Blue Community",
        },
        text: {
          en: "A commitment to protecting water as a human right and a public good.",
          sw: "Ahadi ya kulinda maji kama haki ya binadamu na mali ya umma.",
        },
      },
    ]),
    founderMessage: rich(
      "To our valued partners, supporters, and friends of JustGreenTz: from the very beginning of JustGreenTz in May 2025, your belief in our vision and your willingness to walk alongside us have shaped our journey in profound ways. Your support, encouragement, and trust have been instrumental in transforming an idea into a growing movement for environmental and social change.",
      "This year marked an important season of growth, collaboration, and learning. Through youth-led initiatives and community engagement, we advanced environmental awareness, promoted climate action, and supported sustainable solutions across Tanzania. While we encountered challenges and moments of uncertainty, each experience strengthened our resilience and clarified our purpose as an organization.",
      "As we look ahead, JustGreenTz remains committed to empowering communities, nurturing youth leadership, and building a greener, more resilient future for all. With faith, collaboration, and a shared purpose, we move forward with hope and renewed commitment to serve.",
    ),
  },
  ...programs.map((program, index) => ({
    _id: program.id,
    _type: "program",
    title: program.title,
    slug: slug(program.slug),
    summary: program.summary,
    icon: program.icon,
    problem: rich(...program.problem),
    approach: rich(...program.approach),
    activities: withKeys(
      program.activities.map((activity) => ({
        _type: "activity",
        ...activity,
      })),
    ),
    ...(program.sdgs ? { sdgs: program.sdgs } : {}),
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
  // Counts stated or shown in the 2025 Annual Report.
  ...[
    {
      label: { en: "Awards won in 2025", sw: "Tuzo tulizoshinda 2025" },
      value: 2,
    },
    {
      label: { en: "Ambassadors recognised", sw: "Mabalozi waliotambuliwa" },
      value: 7,
    },
    {
      // Counts the partner list JustGreenTz supplied in December 2026.
      label: { en: "Partner organizations", sw: "Mashirika wadau" },
      value: partners.length,
      asOfDate: "2026-12-16",
      sourceNote: { en: "JustGreenTz", sw: "JustGreenTz" },
    },
  ].map((stat, index) => ({
    _id: `impactStat-report-${index + 1}`,
    _type: "impactStat",
    asOfDate: "2025-12-31",
    sourceNote: REPORT_SOURCE,
    ...stat,
    featured: true,
    order: index + 1,
  })),
  ...partners.map((name, index) => ({
    _id: `partner-${index + 1}`,
    _type: "partner",
    name,
    type: "partner",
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
    slug: slug("sample-cleanup"),
    type: "cleanup",
    program: ref("program-community-environmental-action"),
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
  ...posts.map((post, index) => ({
    _id: `post-${post.slug}`,
    _type: "post",
    title: post.title,
    slug: slug(post.slug),
    excerpt: post.excerpt,
    body: post.body,
    category: post.category,
    // The day these stories went on the website; the report gives no event dates.
    publishedAt: `2026-12-13T0${9 - index}:00:00.000Z`,
    ...(post.program ? { programs: withKeys([ref(post.program)]) } : {}),
  })),
  ...(["privacy", "safeguarding"] as const).map((page) => ({
    _id: `legalPage-${page}`,
    _type: "legalPage",
    title:
      page === "privacy"
        ? { en: "Privacy Notice", sw: "Taarifa ya Faragha" }
        : { en: "Safeguarding", sw: "Ulinzi na Usalama" },
    slug: slug(page),
    body: legal[page],
  })),
];
