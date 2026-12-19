import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'

const ALLOWED = new Set(['1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19'])

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    if (!ALLOWED.has(id)) return new NextResponse('Not found', { status: 404 })

    const r2Base = process.env.R2_PUBLIC_URL
    if (!r2Base) return new NextResponse('Server error: R2_PUBLIC_URL missing', { status: 500 })

    let r2Response: Response
    try {
      r2Response = await fetch(`${r2Base}/muestra/muestra-${id}.jpg`)
    } catch (fetchErr) {
      return new NextResponse(`Fetch error: ${String(fetchErr)}`, { status: 502 })
    }

    if (!r2Response.ok) {
      return new NextResponse(`R2 error: ${r2Response.status} ${r2Response.statusText}`, { status: r2Response.status })
    }

    const buffer = await r2Response.arrayBuffer()
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'image/jpeg',
        'Content-Disposition': 'inline',
        'Cache-Control': 'public, s-maxage=604800, stale-while-revalidate=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (err) {
    return new NextResponse(`Unhandled error: ${String(err)}`, { status: 500 })
  }
}
