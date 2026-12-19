import fs from 'node:fs/promises'
import { NextRequest, NextResponse } from 'next/server'
import { GATED_DOWNLOADS, verifyDownloadToken } from '@/lib/gatedDownloads'

export async function GET(req: NextRequest, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params
  const asset = Object.prototype.hasOwnProperty.call(GATED_DOWNLOADS, slug)
    ? GATED_DOWNLOADS[slug]
    : undefined

  if (!asset) {
    return NextResponse.json({ message: 'Download not found.' }, { status: 404 })
  }

  const token = req.nextUrl.searchParams.get('token')
  if (!verifyDownloadToken(slug, token)) {
    return NextResponse.json(
      {
        message: 'A valid download token is required. Please submit the form to access this guide.',
      },
      { status: 403, headers: { 'Cache-Control': 'private, no-store' } },
    )
  }

  try {
    const bytes = await fs.readFile(asset.filePath)
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        'Content-Type': asset.contentType,
        'Content-Disposition': `attachment; filename="${asset.filename}"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (err) {
    console.error('[downloads] Failed to read gated asset', err)
    return NextResponse.json({ message: 'Download unavailable.' }, { status: 500 })
  }
}
