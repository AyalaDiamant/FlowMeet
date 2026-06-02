export const TOPICS: Record<string, { price: number; recommended: number }> = {
  'ייעוץ כללי': { price: 120, recommended: 1 },
  'ייעוץ פיתוח קריירה': { price: 200, recommended: 3 },
  'ייעוץ עסקי': { price: 350, recommended: 4 },
};

export function getTopicPrice(topic: string) {
  return TOPICS[topic]?.price ?? 0;
}
