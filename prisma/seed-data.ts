// The stories that were on the first version of Lumina, word for word.
import type { Topic } from "../src/lib/topics";

export const WRITERS = [
  { id: "lumina", name: "Lumina", bio: "" },
  { id: "amina", name: "Amina Ziani", bio: "Culinary researcher and essayist documenting North African gastronomy, ancient spices, and slow food traditions." },
  { id: "yassine", name: "Yassine Mansouri", bio: "Writer on mindfulness, architecture, and contemporary Mediterranean lifestyle." },
  { id: "sofia", name: "Sofia Belkacem", bio: "Reflections on spirituality, intentional living, and classic literature." },
  { id: "tariq", name: "Tariq Benali", bio: "Documentarian exploring desert topography, Saharan architecture, and ancient caravans." },
];

type SeedStory = {
  id: string; writer: string; topic: Topic; image: string; title: string; coverAlt: string; publishedAt: string; body: string;
};

export const STORIES: SeedStory[] = [
  {
    id: "94196eef-6a70-4be1-bfeb-b1dff46d909e",
    writer: "lumina",
    topic: "food",
    image: "healthy-breakfast-ideas.webp",
    title: "Healthy Breakfast Ideas",
    coverAlt: "Bowls of berries, yogurt and avocado on a white wooden table",
    publishedAt: "2026-08-09T13:46:47.766656+00:00",
    body: "Start your day with energy by incorporating oats, fresh fruits, and nuts into your breakfast. A healthy meal sets the tone for the day."
  },
  {
    id: "ae1345e3-e800-4a31-bdd6-2b33049592e7",
    writer: "lumina",
    topic: "food",
    image: "best-moroccan-tagine.webp",
    title: "Best Moroccan Tagine",
    coverAlt: "A vegetable tagine in a painted clay dish, seen from above",
    publishedAt: "2026-08-09T13:46:47.766656+00:00",
    body: "The secret to a perfect Tagine lies in the slow cooking process and a well-balanced blend of spices like turmeric, cumin, and ginger."
  },
  {
    id: "f7a23ff0-5d02-4509-97ff-753b5cd2100c",
    writer: "lumina",
    topic: "life",
    image: "the-art-of-minimalism.webp",
    title: "The Art of Minimalism",
    coverAlt: "A black desk lamp against a plain green wall",
    publishedAt: "2026-08-09T13:46:47.766656+00:00",
    body: "Living with less can bring more joy. It allows us to focus on experiences and relationships rather than material possessions."
  },
  {
    id: "7ae468e0-b5b1-4c54-91fd-024e70cec613",
    writer: "lumina",
    topic: "life",
    image: "finding-balance.webp",
    title: "Finding Balance",
    coverAlt: "A person with open arms in front of the rising sun",
    publishedAt: "2026-08-09T13:46:47.766656+00:00",
    body: "Balancing work and life is crucial for mental and physical well-being. Set boundaries and prioritize self-care to avoid burnout."
  },
  {
    id: "094e841f-619e-4330-9598-5433883909eb",
    writer: "lumina",
    topic: "deen",
    image: "fasting-in-ramadan.webp",
    title: "Fasting in Ramadan",
    coverAlt: "Dates, figs and a lit lantern on a terrace table at sunset",
    publishedAt: "2026-08-09T13:46:47.766656+00:00",
    body: "Ramadan is a month of reflection, spiritual growth, and increased devotion. It teaches us patience, empathy, and gratitude."
  },
  {
    id: "4bcf82e7-2c24-4f39-8d18-6b8efc472ff1",
    writer: "lumina",
    topic: "deen",
    image: "the-importance-of-prayer.webp",
    title: "The Importance of Prayer",
    coverAlt: "A blue Quran with silver lettering on a dark table",
    publishedAt: "2026-08-09T13:46:47.766656+00:00",
    body: "Prayer is the pillar of religion and a direct connection to our Creator. It helps us maintain focus and tranquility throughout our busy days."
  },
  {
    id: "b6666666-6666-6666-6666-666666666666",
    writer: "sofia",
    topic: "deen",
    image: "cultivating-barakah-daily-habits.webp",
    title: "Cultivating Barakah: How Intentional Habits Transform Daily Labor",
    coverAlt: "A man in a dark suit fastening his jacket in front of a staircase",
    publishedAt: "2026-08-11T14:57:25.111916+00:00",
    body: "In modern economics, productivity is calculated as output divided by time. In Islamic tradition, however, there exists a metaphysical multiplier: Barakah—divine blessing that allows a small amount of time or effort to yield an abundance of goodness.\n\nBarakah is not passive; it is attracted through specific intentional practices: starting the morning early after Fajr, keeping clean business transactions, practicing radical gratitude (Shukr), and maintaining truthfulness in speech.\n\nWhen we shift our paradigm from frantic hustle to seeking Barakah, work ceases to be an exhausting grind. Even modest achievements become deeply meaningful, and our time stretches with peace."
  },
  {
    id: "b5555555-5555-5555-5555-555555555555",
    writer: "tariq",
    topic: "travel",
    image: "ghardaia-and-the-mzab-lessons-in-urban-harmony.webp",
    title: "Ghardaïa and the M'zab: Lessons in Urban Harmony from the Algerian Desert",
    coverAlt: "The tops of pine trees in thick mist",
    publishedAt: "2026-08-13T14:57:25.111916+00:00",
    body: "Nearly a thousand years ago, the Mozabite people built five fortified hilltop cities in the arid limestone valleys of northern Sahara. Recognized by UNESCO and studied by modern architects like Le Corbusier, the pentapolis of the M'zab represents one of the world's purest examples of egalitarian, climate-responsive design.\n\nEvery house is built to identical modest proportions so no neighbor casts an unwanted shadow over another. Narrow winding alleys catch the cool night air and channel natural drafts through mud-brick arcades.\n\nIn Ghardaïa, sustainability was not an environmental buzzword; it was a daily spiritual discipline. Water was distributed through sophisticated subterranean channels where every palm tree had an assigned share of rain. Walking these earthen streets teaches us that the best solutions to our future are often buried in our heritage."
  },
  {
    id: "b4444444-4444-4444-4444-444444444444",
    writer: "amina",
    topic: "food",
    image: "makroudh-orange-blossom-and-mint.webp",
    title: "Makroudh, Orange Blossom and Mint: The Sacred Geometry of Algerian Pastry",
    coverAlt: "A brass tray of makroudh covered in sesame, next to a glass of mint tea",
    publishedAt: "2026-08-15T14:57:25.111916+00:00",
    body: "To watch a master baker shape Makroudh in the desert oasis of Ghardaïa or the historic ovens of Tlemcen is to witness sacred geometry applied to dough.\n\nCoarse semolina is bound with clarified butter, scented with orange blossom water distilled during the brief spring flowering, and stuffed with a fragrant paste of Deglet Nour dates and crushed cloves. Diamond-shaped scores are carved into each piece before it is fried to a golden hue and plunged directly into warm honey.\n\nServed alongside a freshly brewed glass of mint tea poured from a height to create a crown of foam, Makroudh is not a mere dessert. It is an emblem of hospitality that has welcomed travelers across the Sahara for centuries."
  },
  {
    id: "b3333333-3333-3333-3333-333333333333",
    writer: "yassine",
    topic: "life",
    image: "timeless-wisdom-of-mediterranean-courtyards.webp",
    title: "The Timeless Wisdom of Mediterranean Courtyards: Shaded Stillness and Light",
    coverAlt: "A quiet white room with a plant, a dark sofa and a lamp",
    publishedAt: "2026-08-16T14:57:25.111916+00:00",
    body: "Walk through the Casbah of Algiers, the riads of Marrakech, or the historic villas of Andalusia, and you will notice an architectural philosophy completely opposite to modern building trends: introverted design.\n\nThe traditional courtyard home turns its back on the chaotic street, offering blind whitewashed walls to the outside world, while opening up its entire heart to a central open-air patio filled with orange trees, jasmine, and tiled fountains. Here, temperature regulates naturally through microclimates of shade and breeze.\n\nMore than an engineering marvel, the courtyard is a metaphor for how we ought to live. In our personal lives, we often expose everything to the outside world while neglecting our interior sanctuary. Rebuilding our inner courtyard means creating mental boundaries: spaces where quiet thoughts can grow undisturbed beneath the open sky."
  },
  {
    id: "b2222222-2222-2222-2222-222222222222",
    writer: "sofia",
    topic: "deen",
    image: "the-architecture-of-night-prayer.webp",
    title: "The Architecture of Night Prayer: Finding Stillness in an Overstimulated World",
    coverAlt: "The white domes of a mosque at dusk, reflected in water",
    publishedAt: "2026-08-18T14:57:25.111916+00:00",
    body: "There is a quiet hour before dawn when the noise of the digital world finally recedes into darkness. It is during this stillness that the practice of Qiyam al-Layl (the night prayer) offers a profound psychological and spiritual sanctuary.\n\nIn a modern culture dominated by relentless notifications and the pressure of constant productivity, standing in silent contemplation in the dark hours provides something rare: undistracted presence before the Creator. The prostration at 4:00 AM carries no performance, no audience, and no vanity. It is an intimate dialogue where words unspoken during the day find gentle release.\n\nWhen we reclaim the quiet of the night, we restore balance to our waking hours. The heart leaves the prayer mat anchored, ready to navigate the turbulence of daily life with clarity, gratitude, and unshakeable serenity."
  },
  {
    id: "b1111111-1111-1111-1111-111111111111",
    writer: "amina",
    topic: "food",
    image: "the-alchemy-of-algerian-gastronomy.webp",
    title: "The Alchemy of Algerian Gastronomy: From Friday Couscous to Fragrant Rechta",
    coverAlt: "A clay dish of couscous with lamb, chickpeas and vegetables on a wooden table",
    publishedAt: "2026-08-20T14:57:25.111916+00:00",
    body: "In every Algerian household, Friday possesses its own distinctive rhythm and aroma. Long before the midday prayer calls echo across the white rooftops of Algiers or the historic alleys of Constantine, the kitchen comes alive with the hiss of steam rising from the kiskas.\n\nAlgerian cuisine is not merely food; it is an enduring conversation between Berber heritage, Ottoman subtlety, Andalusian grace, and French colonial nuance. Consider the venerated Couscous: rolled by hand from durum semolina, rubbed with fresh olive oil, and steamed three distinct times until each grain separates like morning dew. In the central plains, it is graced with tender lamb, zucchini, and chickpeas in a fragrant red tomato broth. In the Kabyle mountains, it is dressed with wild mountain herbs, dried fava beans, and cold pressed oil from ancient groves.\n\nAnd then there is Rechta: delicate handmade noodles rolled paper-thin, steamed until silky, and crowned with sweet white turnips, tender chicken, and a pinch of cinnamon that perfumes the entire room. To eat in Algeria is to be welcomed into an ancient genealogy of hospitality—where a meal is never hurried, and every plate tells a story of survival, celebration, and familial love."
  }
];
