import type { AmountUnit, CatalogFood, FoodGroup, FoodPortion, FoodTier } from './types'

/**
 * 家用取整参考，方便估算，不是实验室检测值。
 * 液态油和猪油都按每 100 克约 899 千卡（大约每克 9 千卡）；黄油含水，单独按约 720。
 * 熟食按吃进去的熟重，燕麦和方便面按干重。
 */

const spoon: FoodPortion[] = [
  { label: '一汤匙', grams: 10 },
  { label: '一茶匙', grams: 5 },
]

function food(input: {
  id: string
  name: string
  group: FoodGroup
  tier: FoodTier
  hint: string
  kcal: number
  protein?: number
  carb?: number
  fat: number
  unit?: AmountUnit
  portions: FoodPortion[]
}): CatalogFood {
  return {
    id: input.id,
    name: input.name,
    group: input.group,
    tier: input.tier,
    hint: input.hint,
    unit: input.unit ?? '克',
    per100: {
      kcal: input.kcal,
      protein: input.protein ?? 0,
      carb: input.carb ?? 0,
      fat: input.fat,
    },
    portions: input.portions,
  }
}

export const FOODS: CatalogFood[] = [
  food({ id: 'oil-canola', name: '菜籽油', group: 'oil', tier: 'recommended', hint: '日常炒菜用这个就行', kcal: 899, fat: 99.9, portions: spoon }),
  food({ id: 'oil-olive', name: '橄榄油', group: 'oil', tier: 'recommended', hint: '凉拌或小火，别拿去高温爆炒', kcal: 899, fat: 99.9, portions: spoon }),
  food({ id: 'oil-peanut', name: '花生油', group: 'oil', tier: 'everyday', hint: '家常炒菜可以用', kcal: 899, fat: 99.9, portions: spoon }),
  food({ id: 'oil-soy', name: '大豆油', group: 'oil', tier: 'everyday', hint: '家常炒菜可以用', kcal: 899, fat: 99.9, portions: spoon }),
  food({ id: 'oil-corn', name: '玉米油', group: 'oil', tier: 'everyday', hint: '家常炒菜可以用', kcal: 899, fat: 99.9, portions: spoon }),
  food({ id: 'oil-sesame', name: '香油', group: 'oil', tier: 'everyday', hint: '只淋几克提香', kcal: 899, fat: 99.9, portions: [{ label: '几滴', grams: 3 }, { label: '一小勺', grams: 5 }] }),
  food({ id: 'oil-lard', name: '猪油', group: 'oil', tier: 'sparing', hint: '别当每天的炒菜油，偶尔提香可以', kcal: 899, fat: 99.9, portions: spoon }),
  food({ id: 'oil-coconut', name: '椰子油', group: 'oil', tier: 'sparing', hint: '饱和脂肪高，少用', kcal: 899, fat: 99.9, portions: spoon }),
  food({ id: 'oil-palm', name: '棕榈油', group: 'oil', tier: 'sparing', hint: '饱和脂肪高，少用', kcal: 899, fat: 99.9, portions: spoon }),
  food({ id: 'oil-butter', name: '黄油', group: 'oil', tier: 'sparing', hint: '含水分，大约每克 7 千卡，和植物油不是同一个数', kcal: 720, protein: 0.9, carb: 0.1, fat: 81, portions: [{ label: '一小块', grams: 10 }, { label: '一汤匙', grams: 15 }] }),

  food({ id: 'staple-sweet-potato', name: '红薯', group: 'staple', tier: 'recommended', hint: '按蒸熟的算', kcal: 86, protein: 1.6, carb: 20, fat: 0.1, portions: [{ label: '一个', grams: 200 }, { label: '半个', grams: 100 }] }),
  food({ id: 'staple-potato', name: '土豆', group: 'staple', tier: 'recommended', hint: '按蒸或煮熟的算，不是薯条', kcal: 77, protein: 2, carb: 17, fat: 0.1, portions: [{ label: '一个', grams: 200 }, { label: '半个', grams: 100 }] }),
  food({ id: 'staple-oats', name: '燕麦', group: 'staple', tier: 'recommended', hint: '按干燕麦片，40 克大约一小碗', kcal: 377, protein: 13.5, carb: 66, fat: 6.7, portions: [{ label: '一小碗', grams: 40 }] }),
  food({ id: 'staple-corn', name: '玉米', group: 'staple', tier: 'recommended', hint: '按煮熟的玉米', kcal: 112, protein: 4, carb: 22.8, fat: 1.2, portions: [{ label: '一根', grams: 180 }, { label: '半根', grams: 90 }] }),
  food({ id: 'staple-mixed-rice', name: '杂粮饭', group: 'staple', tier: 'recommended', hint: '按煮熟的一碗', kcal: 120, protein: 3.2, carb: 25, fat: 0.8, portions: [{ label: '一碗', grams: 200 }, { label: '半碗', grams: 100 }] }),
  food({ id: 'staple-rice', name: '米饭', group: 'staple', tier: 'everyday', hint: '按蒸熟的白米饭，记一下克数就行', kcal: 116, protein: 2.6, carb: 25.9, fat: 0.3, portions: [{ label: '一碗', grams: 200 }, { label: '半碗', grams: 100 }] }),
  food({ id: 'staple-bun', name: '馒头', group: 'staple', tier: 'everyday', hint: '一个大约 100 克', kcal: 223, protein: 7, carb: 47, fat: 1.1, portions: [{ label: '一个', grams: 100 }, { label: '半个', grams: 50 }] }),
  food({ id: 'staple-noodles', name: '面条', group: 'staple', tier: 'everyday', hint: '按煮熟后的重量', kcal: 110, protein: 3.5, carb: 22, fat: 0.5, portions: [{ label: '一碗', grams: 200 }, { label: '半碗', grams: 100 }] }),
  food({ id: 'staple-bread', name: '面包', group: 'staple', tier: 'everyday', hint: '普通面包，两片大约 60 克', kcal: 260, protein: 8.5, carb: 50, fat: 3.5, portions: [{ label: '两片', grams: 60 }, { label: '一片', grams: 30 }] }),
  food({ id: 'staple-youtiao', name: '油条', group: 'staple', tier: 'sparing', hint: '偶尔解馋可以，别当每天的主食', kcal: 388, protein: 6.9, carb: 51, fat: 17.6, portions: [{ label: '一根', grams: 80 }, { label: '半根', grams: 40 }] }),
  food({ id: 'staple-sweet-bread', name: '甜面包', group: 'staple', tier: 'sparing', hint: '糖和油都高', kcal: 320, protein: 7, carb: 52, fat: 9, portions: [{ label: '一个', grams: 80 }] }),
  food({ id: 'staple-instant', name: '方便面', group: 'staple', tier: 'sparing', hint: '只算面饼，调料包另算', kcal: 470, protein: 9.5, carb: 60, fat: 21, portions: [{ label: '一包面饼', grams: 100 }] }),

  food({ id: 'veg-greens', name: '绿叶菜', group: 'vegetable', tier: 'recommended', hint: '菠菜、小白菜这类，按炒熟或焯熟', kcal: 25, protein: 2.2, carb: 3, fat: 0.4, portions: [{ label: '一盘', grams: 200 }] }),
  food({ id: 'veg-broccoli', name: '西兰花', group: 'vegetable', tier: 'recommended', hint: '按焯熟或清炒', kcal: 35, protein: 2.4, carb: 7, fat: 0.4, portions: [{ label: '一盘', grams: 200 }] }),
  food({ id: 'veg-tomato', name: '番茄', group: 'vegetable', tier: 'recommended', hint: '生吃也按这个', kcal: 20, protein: 0.9, carb: 3.9, fat: 0.2, portions: [{ label: '一个', grams: 150 }] }),
  food({ id: 'veg-cucumber', name: '黄瓜', group: 'vegetable', tier: 'recommended', hint: '生吃', kcal: 16, protein: 0.8, carb: 2.9, fat: 0.2, portions: [{ label: '一根', grams: 200 }] }),
  food({ id: 'veg-mushroom', name: '菌菇', group: 'vegetable', tier: 'recommended', hint: '香菇、平菇这类，按熟的', kcal: 30, protein: 2.5, carb: 4.5, fat: 0.4, portions: [{ label: '一盘', grams: 150 }] }),
  food({ id: 'veg-pickle', name: '咸菜', group: 'vegetable', tier: 'sparing', hint: '热量不高，钠很高，一小碟就够', kcal: 35, protein: 1.5, carb: 6, fat: 0.3, portions: [{ label: '一小碟', grams: 30 }] }),
  food({ id: 'veg-fried', name: '油炸蔬菜', group: 'vegetable', tier: 'sparing', hint: '油占了大头，数字只是大概', kcal: 180, protein: 2, carb: 15, fat: 12, portions: [{ label: '一小份', grams: 80 }] }),

  food({ id: 'protein-fish', name: '白肉鱼', group: 'protein', tier: 'recommended', hint: '鳕鱼、龙利鱼这类，去皮熟重', kcal: 100, protein: 20, carb: 0, fat: 2, portions: [{ label: '一份', grams: 150 }, { label: '小份', grams: 100 }] }),
  food({ id: 'protein-shrimp', name: '虾', group: 'protein', tier: 'recommended', hint: '去壳后的重量，虾皮去不去差别很小', kcal: 95, protein: 20, carb: 0.5, fat: 1, portions: [{ label: '一份', grams: 150 }] }),
  food({ id: 'protein-chicken', name: '鸡胸肉', group: 'protein', tier: 'recommended', hint: '去皮熟重', kcal: 165, protein: 31, carb: 0, fat: 3.6, portions: [{ label: '一份', grams: 150 }, { label: '小份', grams: 100 }] }),
  food({ id: 'protein-beef', name: '瘦牛肉', group: 'protein', tier: 'recommended', hint: '去肥的熟肉', kcal: 170, protein: 26, carb: 0, fat: 7, portions: [{ label: '一份', grams: 120 }] }),
  food({ id: 'protein-pork', name: '瘦猪肉', group: 'protein', tier: 'recommended', hint: '里脊这类瘦肉，熟重', kcal: 143, protein: 26, carb: 0, fat: 4, portions: [{ label: '一份', grams: 120 }] }),
  food({ id: 'protein-drumstick', name: '鸡腿', group: 'protein', tier: 'everyday', hint: '去皮熟重，比鸡胸多一点脂肪', kcal: 170, protein: 24, carb: 0, fat: 8, portions: [{ label: '一只', grams: 120 }] }),
  food({ id: 'protein-salmon', name: '三文鱼', group: 'protein', tier: 'everyday', hint: '皮可以留，脂肪里有鱼油', kcal: 180, protein: 20, carb: 0, fat: 11, portions: [{ label: '一份', grams: 120 }] }),
  food({ id: 'protein-egg', name: '鸡蛋', group: 'protein', tier: 'everyday', hint: '一个大约 50 克', kcal: 144, protein: 13, carb: 1.5, fat: 9, portions: [{ label: '两个', grams: 100 }, { label: '一个', grams: 50 }] }),
  food({ id: 'protein-tofu', name: '北豆腐', group: 'protein', tier: 'everyday', hint: '一块大约 150 克', kcal: 80, protein: 8, carb: 2, fat: 4, portions: [{ label: '一块', grams: 150 }] }),
  food({ id: 'protein-milk', name: '牛奶', group: 'protein', tier: 'everyday', hint: '按毫升算', kcal: 54, protein: 3, carb: 4.8, fat: 3.2, unit: '毫升', portions: [{ label: '一杯', grams: 250 }] }),
  food({ id: 'protein-yogurt', name: '原味酸奶', group: 'protein', tier: 'everyday', hint: '看配料，加糖的会更高', kcal: 70, protein: 3.5, carb: 8, fat: 2.5, portions: [{ label: '一杯', grams: 200 }] }),
  food({ id: 'protein-belly', name: '五花肉', group: 'protein', tier: 'sparing', hint: '别当每天的主菜', kcal: 350, protein: 14, carb: 0, fat: 32, portions: [{ label: '几片', grams: 50 }] }),
  food({ id: 'protein-skin', name: '鸡皮', group: 'protein', tier: 'sparing', hint: '饱和脂肪高，少许调味就行', kcal: 450, protein: 14, carb: 0, fat: 43, portions: [{ label: '少许', grams: 20 }] }),
  food({ id: 'protein-sausage', name: '香肠', group: 'protein', tier: 'sparing', hint: '加工肉，偶尔可以', kcal: 320, protein: 13, carb: 4, fat: 28, portions: [{ label: '一根', grams: 40 }] }),
  food({ id: 'protein-luncheon', name: '午餐肉', group: 'protein', tier: 'sparing', hint: '加工肉，钠也高', kcal: 280, protein: 12, carb: 5, fat: 24, portions: [{ label: '两片', grams: 40 }] }),
  food({ id: 'protein-bacon', name: '腊肉', group: 'protein', tier: 'sparing', hint: '脂肪和钠都高', kcal: 380, protein: 16, carb: 2, fat: 34, portions: [{ label: '几片', grams: 30 }] }),

  food({ id: 'snack-chips', name: '薯片', group: 'snack', tier: 'sparing', hint: '一小包大约 40 克', kcal: 540, protein: 6, carb: 52, fat: 34, portions: [{ label: '一小包', grams: 40 }] }),
  food({ id: 'snack-biscuit', name: '饼干', group: 'snack', tier: 'sparing', hint: '两片大约 15 克', kcal: 430, protein: 7, carb: 70, fat: 14, portions: [{ label: '两片', grams: 15 }] }),
  food({ id: 'snack-chocolate', name: '巧克力', group: 'snack', tier: 'sparing', hint: '两小块大约 10 克', kcal: 550, protein: 6, carb: 55, fat: 34, portions: [{ label: '两小块', grams: 10 }] }),
  food({ id: 'snack-nuts', name: '坚果', group: 'snack', tier: 'everyday', hint: '一小把大约 15 克，别按整袋', kcal: 600, protein: 18, carb: 18, fat: 52, portions: [{ label: '一小把', grams: 15 }] }),
  food({ id: 'snack-cola', name: '可乐', group: 'snack', tier: 'sparing', hint: '一罐 330 毫升。奶茶不固定，看杯子上的表', kcal: 43, protein: 0, carb: 10.6, fat: 0, unit: '毫升', portions: [{ label: '一罐', grams: 330 }] }),
]

const byId = new Map(FOODS.map((item) => [item.id, item]))

export function findFood(id: string): CatalogFood | undefined {
  return byId.get(id)
}

export interface PlateSeed {
  proteinId: string
  proteinGrams: number
  stapleId: string
  stapleGrams: number
  vegetableId: string
  vegetableGrams: number
}

const EMPTY_PLATE: PlateSeed = {
  proteinId: 'protein-chicken',
  proteinGrams: 150,
  stapleId: 'staple-sweet-potato',
  stapleGrams: 200,
  vegetableId: 'veg-broccoli',
  vegetableGrams: 200,
}

/** 把已经记上的「虾 150克」认回食物库里的一项。 */
export function matchLoggedName(name: string): { id: string; group: FoodGroup; grams: number } | null {
  const foods = [...FOODS].sort((a, b) => b.name.length - a.name.length)
  const hit = foods.find((food) => name.startsWith(`${food.name} `) && name.endsWith(food.unit))
  if (!hit) return null
  const grams = Number(name.slice(hit.name.length + 1, name.length - hit.unit.length))
  if (!Number.isInteger(grams) || grams < 1) return null
  return { id: hit.id, group: hit.group, grams }
}

/** 把已经记上的「虾 150克」认回食物库，方便再次进去改。 */
export function plateSeed(names: string[]): PlateSeed {
  const seed = { ...EMPTY_PLATE }
  for (const name of names) {
    const hit = matchLoggedName(name)
    if (!hit || (hit.group !== 'protein' && hit.group !== 'staple' && hit.group !== 'vegetable')) continue
    if (hit.group === 'protein') {
      seed.proteinId = hit.id
      seed.proteinGrams = hit.grams
    } else if (hit.group === 'staple') {
      seed.stapleId = hit.id
      seed.stapleGrams = hit.grams
    } else {
      seed.vegetableId = hit.id
      seed.vegetableGrams = hit.grams
    }
  }
  return seed
}

export function foodsInGroup(group: FoodGroup): CatalogFood[] {
  const rank: Record<FoodTier, number> = { recommended: 0, everyday: 1, sparing: 2 }
  return FOODS.filter((item) => item.group === group).sort((a, b) => rank[a.tier] - rank[b.tier])
}
