import { ref } from 'vue'
import type { Component } from 'vue'

export interface BlogPostFrontmatter {
  title: string
  description: string
  date: string
  readTime: string
  tags?: string[]
  /** Link-preview image (JPG/PNG, served from public/) */
  image?: string
  /** Smaller, compressed image for the blog cards; falls back to `image` */
  thumbnail?: string
  /** Shorter title for search results, when `title` is long */
  seoTitle?: string
  /** Date of the last real edit (YYYY-MM-DD); defaults to `date` */
  updated?: string
}

export interface BlogPost {
  slug: string
  frontmatter: BlogPostFrontmatter
  component: Component
}

import fm from 'front-matter'
import { slugify } from '@/utils/slug'

// Dynamically import all markdown files from the blog directory for components
const components = import.meta.glob<{ default: Component }>(
  '../../content/blog/*.md',
  { eager: true }
)

// Dynamically import all markdown files as raw strings for frontmatter extraction
const rawFiles = import.meta.glob(
  '../../content/blog/*.md',
  { eager: true, query: '?raw', import: 'default' }
)

// Transform modules into an array of post objects
const rawPosts = Object.keys(components).map((path) => {
  // Extract filename from path (e.g., "../../content/blog/my-first-post.md" -> "my-first-post.md")
  const filename = path.split('/').pop() || ''
  // Create a URL-safe slug from the file name ("My Post.md" -> "my-post")
  const slug = slugify(filename.replace(/\.md$/, ''))

  const rawContent = rawFiles[path] as string
  const parsed = fm<BlogPostFrontmatter>(rawContent)

  return {
    slug,
    frontmatter: parsed.attributes || {},
    component: components[path]!.default,
  } as BlogPost
})

// Sort posts by date descending (newest first)
rawPosts.sort((a, b) => {
  const dateA = new Date(a.frontmatter?.date || 0).getTime()
  const dateB = new Date(b.frontmatter?.date || 0).getTime()
  return dateB - dateA
})

// Store posts in a reactive ref
const posts = ref<BlogPost[]>(rawPosts)

export function useBlog() {
  /**
   * Helper function to find a specific post's component and metadata by its slug
   */
  const getPostBySlug = (slug: string) => {
    // Slugify the incoming value too, so links shared before the switch to
    // clean slugs ("/blog/The%20Burden%20of%20the%20Pedestal") still resolve.
    const wanted = slugify(slug)
    return posts.value.find(post => post.slug === wanted)
  }

  /**
   * Get the previous (older) and next (newer) post for a given slug
   */
  const getAdjacentPosts = (slug: string) => {
    const wanted = slugify(slug)
    const index = posts.value.findIndex(post => post.slug === wanted)
    if (index === -1) return { prev: null, next: null }
    
    // Since posts are sorted newest first (descending):
    // The "next" post chronologically is the one before it in the array
    // The "prev" post chronologically is the one after it in the array
    const next = index > 0 ? posts.value[index - 1] : null
    const prev = index < posts.value.length - 1 ? posts.value[index + 1] : null

    return { prev, next }
  }

  return {
    posts,
    getPostBySlug,
    getAdjacentPosts
  }
}

