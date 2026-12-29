import fs from 'node:fs'
import path from 'node:path'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BlogBody } from '@/components/blog/BlogBody'

const makeText = (text: string) => ({
  detail: 0,
  format: 0,
  mode: 'normal',
  style: '',
  text,
  type: 'text',
  version: 1,
})

const makeListItem = (text: string, value: number) => ({
  children: [makeText(text)],
  direction: 'ltr',
  format: '',
  indent: 0,
  type: 'listitem',
  value,
  version: 1,
})

const sampleBody = {
  root: {
    children: [
      {
        children: [makeListItem('First step', 1), makeListItem('Second step', 2)],
        direction: 'ltr',
        format: '',
        indent: 0,
        listType: 'number',
        start: 1,
        tag: 'ol',
        type: 'list',
        version: 1,
      },
      {
        children: [makeListItem('Bullet one', 1), makeListItem('Bullet two', 2)],
        direction: 'ltr',
        format: '',
        indent: 0,
        listType: 'bullet',
        start: 1,
        tag: 'ul',
        type: 'list',
        version: 1,
      },
    ],
    direction: 'ltr',
    format: '',
    indent: 0,
    type: 'root',
    version: 1,
  },
}

describe('BlogBody list markers', () => {
  it('renders ordered and unordered lists inside the blog post body', () => {
    const { container } = render(BlogBody({ content: sampleBody }))

    const ol = container.querySelector('article ol')
    const ul = container.querySelector('article ul')
    expect(ol).not.toBeNull()
    expect(ul).not.toBeNull()
    expect(ol?.querySelectorAll('li')).toHaveLength(2)
    expect(ul?.querySelectorAll('li')).toHaveLength(2)
  })

  it('restores disc and decimal list markers over Tailwind Preflight while keeping takeaways unstyled', () => {
    const cssPath = path.resolve(process.cwd(), 'src/components/blog/BlogPost.module.css')
    const css = fs.readFileSync(cssPath, 'utf8')

    expect(css).toMatch(/\.postBody\s+ul\s*\{[^}]*list-style(?:-type)?:\s*disc\b/s)
    expect(css).toMatch(/\.postBody\s+ol\s*\{[^}]*list-style(?:-type)?:\s*decimal\b/s)
    expect(css).toMatch(/:global\(\.takeaways\)\s+ol\s*\{[^}]*list-style(?:-type)?:\s*none\b/s)
  })
})
