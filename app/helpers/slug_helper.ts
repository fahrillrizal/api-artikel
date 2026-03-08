import Article from '#models/article/article'

export async function generateUniqueSlug(title: string, excludeId?: string | number) {
  let slug = title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')

  const query = Article.query()
    .where('slug', slug)
    .whereNull('deleted_at')

  if (excludeId !== undefined) {
    query.whereNot('id', excludeId)
  }

  const existing = await query.first()

  if (existing) {
    slug = `${slug}-${Date.now().toString(36)}`
  }

  return slug
}