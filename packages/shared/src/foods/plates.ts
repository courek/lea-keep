import { foodsInGroup, findFood } from './catalog'
import { loggedFood, portionNutrients, sumTotals, type LoggedFood } from './portions'
import type { CatalogFood, FoodGroup, FoodTier } from './types'

export interface PlatePreset {
  id: string
  title: string
  items: Array<{ foodId: string; grams: number }>
}

export interface PlateLine {
  foodId: string
  name: string
  grams: number
  unit: CatalogFood['unit']
  portionLabel: string
  tier: FoodTier
  hint: string
  totals: ReturnType<typeof portionNutrients>
}

export interface ResolvedPlate {
  key: string
  title: string
  presetId: string | null
  lines: PlateLine[]
  totals: ReturnType<typeof sumTotals>
}

export const PRESET_PLATES: PlatePreset[] = [
  {
    id: 'chicken-broccoli-sweet',
    title: '鸡胸肉 + 西兰花 + 红薯',
    items: [
      { foodId: 'protein-chicken', grams: 150 },
      { foodId: 'veg-broccoli', grams: 200 },
      { foodId: 'staple-sweet-potato', grams: 200 },
    ],
  },
  {
    id: 'fish-greens-rice',
    title: '鱼 + 青菜 + 米饭',
    items: [
      { foodId: 'protein-fish', grams: 150 },
      { foodId: 'veg-greens', grams: 200 },
      { foodId: 'staple-rice', grams: 200 },
    ],
  },
  {
    id: 'shrimp-tomato-potato',
    title: '虾 + 番茄 + 土豆',
    items: [
      { foodId: 'protein-shrimp', grams: 150 },
      { foodId: 'veg-tomato', grams: 150 },
      { foodId: 'staple-potato', grams: 200 },
    ],
  },
  {
    id: 'beef-mushroom-grain',
    title: '牛肉 + 菌菇 + 杂粮',
    items: [
      { foodId: 'protein-beef', grams: 120 },
      { foodId: 'veg-mushroom', grams: 150 },
      { foodId: 'staple-mixed-rice', grams: 200 },
    ],
  },
  {
    id: 'egg-cucumber-bun',
    title: '鸡蛋 + 黄瓜 + 馒头',
    items: [
      { foodId: 'protein-egg', grams: 100 },
      { foodId: 'veg-cucumber', grams: 200 },
      { foodId: 'staple-bun', grams: 100 },
    ],
  },
]

function lineFrom(foodId: string, grams: number): PlateLine {
  const food = findFood(foodId)
  if (!food) throw new Error(`找不到食物：${foodId}`)
  const portion = food.portions.find((item) => item.grams === grams)
  return {
    foodId,
    name: food.name,
    grams,
    unit: food.unit,
    portionLabel: portion?.label ?? `${grams}${food.unit}`,
    tier: food.tier,
    hint: food.hint,
    totals: portionNutrients(food, grams),
  }
}

function finish(title: string, presetId: string | null, lines: PlateLine[]): ResolvedPlate {
  return {
    key: lines.map((line) => `${line.foodId}:${line.grams}`).join('|'),
    title,
    presetId,
    lines,
    totals: sumTotals(lines.map((line) => line.totals)),
  }
}

export function resolvePreset(preset: PlatePreset): ResolvedPlate {
  const lines = preset.items.map((item) => lineFrom(item.foodId, item.grams))
  return finish(preset.title, preset.id, lines)
}

function pool(group: FoodGroup): CatalogFood[] {
  const items = foodsInGroup(group)
  const recommended = items.filter((item) => item.tier === 'recommended')
  if (recommended.length > 0) return recommended
  const everyday = items.filter((item) => item.tier === 'everyday')
  return everyday.length > 0 ? everyday : items
}

function pick(list: CatalogFood[], rng: () => number): CatalogFood {
  const index = Math.min(list.length - 1, Math.floor(rng() * list.length))
  return list[index]
}

export function rollPlate(options: {
  kind: 'meal' | 'snack'
  excludeKey?: string
  rng?: () => number
}): ResolvedPlate {
  const rng = options.rng ?? Math.random
  const build = () => {
    if (options.kind === 'snack') {
      const snack = pick(foodsInGroup('snack'), rng)
      const grams = snack.portions[0].grams
      const line = lineFrom(snack.id, grams)
      return finish(snack.name, null, [line])
    }
    const lines = (['protein', 'vegetable', 'staple'] as const).map((group) => {
      const food = pick(pool(group), rng)
      return lineFrom(food.id, food.portions[0].grams)
    })
    return finish(lines.map((line) => line.name).join(' + '), null, lines)
  }

  let plate = build()
  for (let attempt = 0; attempt < 8 && plate.key === options.excludeKey; attempt += 1) {
    plate = build()
  }
  return plate
}

export function loggedFromPlate(plate: ResolvedPlate): LoggedFood[] {
  return plate.lines.map((line) => {
    const food = findFood(line.foodId)
    if (!food) throw new Error(`找不到食物：${line.foodId}`)
    return loggedFood(food, line.grams)
  })
}
