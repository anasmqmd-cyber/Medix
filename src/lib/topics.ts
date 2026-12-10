import type { MedixDB } from './sync/db';

export type TopicHit = { title: string; topicId: string | null };

// Topic titles and aliases (for example "SOB") that contain the text typed after [[.
export async function lookupTopics(db: MedixDB, query: string, limit = 8): Promise<TopicHit[]> {
  const needle = query.trim().toLowerCase();
  const topics = await db.topics.filter((r) => !r.deleted_at).toArray();
  const hits = new Map<string, TopicHit>();
  for (const r of topics) {
    const title = String(r.title);
    if (!needle || title.toLowerCase().includes(needle)) hits.set(r.id, { title, topicId: r.id });
  }
  if (needle) {
    const aliases = await db.aliases.filter((a) => !a.deleted_at && String(a.alias).toLowerCase().includes(needle)).toArray();
    for (const a of aliases) {
      const topic = topics.find((r) => r.id === a.topic_id);
      if (topic) hits.set(topic.id, { title: String(topic.title), topicId: topic.id });
    }
  }
  return Array.from(hits.values()).slice(0, limit);
}

export async function titleIndex(db: MedixDB): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  for (const r of await db.topics.filter((x) => !x.deleted_at).toArray()) map.set(String(r.title).trim().toLowerCase(), r.id);
  return map;
}
