import { getCollection, getEntry, type CollectionEntry, type CollectionKey } from 'astro:content';

/** A whole collection, in the order it is written. */
export const list = async <C extends CollectionKey>(name: C): Promise<CollectionEntry<C>[]> =>
  (await getCollection(name)).sort((a, b) => a.data.order - b.data.order);

/** One entry. A link to something that does not exist stops the build. */
export async function entry<C extends CollectionKey>({ collection, id }: { collection: C; id: string }): Promise<CollectionEntry<C>> {
  const found = await getEntry(collection as any, id);
  if (!found) throw new Error(`There is no "${id}" in ${collection}`);
  return found as CollectionEntry<C>;
}
