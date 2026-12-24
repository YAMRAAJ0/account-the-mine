import fs from 'node:fs'
import path from 'node:path'
import { NextResponse, type NextRequest } from 'next/server'

interface SubDistrictEntry {
  subDistrict: string
  villages: string[]
}

interface DistrictEntry {
  district: string
  subDistricts: SubDistrictEntry[]
}

interface StateEntry {
  state: string
  districts: DistrictEntry[]
}

interface LocationIndex {
  states: string[]
  districtsByState: Map<string, string[]>
  tehsilsByKey: Map<string, string[]>
  villagesByKey: Map<string, string[]>
}

const globalCache = globalThis as unknown as { __indiaLocationIndex?: LocationIndex }

function getIndex(): LocationIndex {
  if (globalCache.__indiaLocationIndex) return globalCache.__indiaLocationIndex

  const filePath = path.join(process.cwd(), 'data', 'india-locations.json')
  const raw = fs.readFileSync(filePath, 'utf8')
  const data = JSON.parse(raw) as StateEntry[]

  const states: string[] = []
  const districtsByState = new Map<string, string[]>()
  const tehsilsByKey = new Map<string, string[]>()
  const villagesByKey = new Map<string, string[]>()

  for (const s of data) {
    states.push(s.state)
    const dists: string[] = []
    for (const d of s.districts || []) {
      dists.push(d.district)
      const tehs: string[] = []
      for (const t of d.subDistricts || []) {
        tehs.push(t.subDistrict)
        villagesByKey.set(`${s.state}||${d.district}||${t.subDistrict}`, t.villages || [])
      }
      tehsilsByKey.set(`${s.state}||${d.district}`, tehs)
    }
    districtsByState.set(s.state, dists)
  }

  const index: LocationIndex = { states, districtsByState, tehsilsByKey, villagesByKey }
  globalCache.__indiaLocationIndex = index
  return index
}

const CACHE_HEADERS = {
  'Cache-Control': 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800',
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl
    const state = searchParams.get('state')?.trim()
    const district = searchParams.get('district')?.trim()
    const tehsil = searchParams.get('tehsil')?.trim()

    const idx = getIndex()

    if (!state) {
      return NextResponse.json({ states: idx.states }, { headers: CACHE_HEADERS })
    }
    if (!district) {
      return NextResponse.json(
        { districts: idx.districtsByState.get(state) || [] },
        { headers: CACHE_HEADERS },
      )
    }
    if (!tehsil) {
      return NextResponse.json(
        { tehsils: idx.tehsilsByKey.get(`${state}||${district}`) || [] },
        { headers: CACHE_HEADERS },
      )
    }
    return NextResponse.json(
      { villages: idx.villagesByKey.get(`${state}||${district}||${tehsil}`) || [] },
      { headers: CACHE_HEADERS },
    )
  } catch (err) {
    console.error('GET /api/locations failed:', err)
    return NextResponse.json({ error: 'Failed to load locations' }, { status: 500 })
  }
}
