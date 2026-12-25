/**
 * Lumina means light, so each topic is an hour of the day, in order from before dawn to dusk.
 * The colour of each hour is in globals.css, under [data-topic].
 */
export const TOPICS = [
  { slug: "deen", name: "Deen" },
  { slug: "life", name: "Life" },
  { slug: "food", name: "Food" },
  { slug: "ideas", name: "Ideas" },
  { slug: "travel", name: "Travel" },
] as const;

export type Topic = (typeof TOPICS)[number]["slug"];

export const topicName = (slug: Topic) => TOPICS.find((topic) => topic.slug === slug)!.name;
export const isTopic = (slug: string): slug is Topic => TOPICS.some((topic) => topic.slug === slug);
