import { createDefaultProfile } from './defaults'
import { isISODate } from './dates'
import { roundTo } from './format'
import { LIMITS } from './limits'
import type {
  ActivityLevel,
  Gender,
  Goal,
  MacroPreset,
  MealEntry,
  MainMealCount,
  MealType,
  Profile,
  Snapshot,
  WeightEntry,
} from './types'

const GENDERS: Gender[] = ['male', 'female']
const ACTIVITIES: ActivityLevel[] = ['sedentary', 'light', 'moderate', 'high', 'extreme']
const GOALS: Goal[] = ['cut', 'maintain', 'bulk']
const PRESETS: MacroPreset[] = ['balanced', 'highProtein', 'lowCarb', 'custom']
const MEALS: MealType[] = ['breakfast', 'lunch', 'dinner', 'meal4', 'meal5', 'snack']

export type ParseResult = { ok: true; snapshot: Snapshot } | { ok: false; message: string }

export function parseSnapshot(input: unknown): ParseResult {
  if (!isRecord(input)) return fail('这个文件不是 LEA 的备份。')
  if (input.version !== 1) {
    return fail(typeof input.version === 'number' ? '这份备份的版本当前程序还不能读取。' : '这个文件不是 LEA 的备份。')
  }

  const profile = parseProfile(input.profile)
  if (typeof profile === 'string') return fail(profile)

  const weights = parseWeights(input.weights)
  if (typeof weights === 'string') return fail(weights)

  const meals = parseMeals(input.meals)
  if (typeof meals === 'string') return fail(meals)

  const freeDays = parseDayList(input.freeDays, '放纵日')
  if (typeof freeDays === 'string') return fail(freeDays)

  const plans = input.plans === undefined ? [] : parseMeals(input.plans, '饮食计划')
  if (typeof plans === 'string') return fail(plans)

  const customDays = parseDayList(input.customDays, '改过的日期')
  if (typeof customDays === 'string') return fail(customDays)

  return { ok: true, snapshot: { version: 1, profile, weights, meals, freeDays, plans, customDays } }
}

function parseProfile(input: unknown): Profile | string {
  if (!isRecord(input)) return '备份里的个人资料不完整。'
  const gender = readEnum(input.gender, GENDERS)
  const activity = readEnum(input.activity, ACTIVITIES)
  const goal = readEnum(input.goal, GOALS)
  const macroPreset = readEnum(input.macroPreset, PRESETS)
  const age = readInt(input.age, LIMITS.age.min, LIMITS.age.max)
  const heightCm = readInt(input.heightCm, LIMITS.heightCm.min, LIMITS.heightCm.max)
  const weightKg = readDecimal(input.weightKg, LIMITS.weightKg.min, LIMITS.weightKg.max, 1)
  const targetWeightKg = readDecimal(input.targetWeightKg, LIMITS.weightKg.min, LIMITS.weightKg.max, 1)
  const calorieAdjustment = readInt(input.calorieAdjustment, LIMITS.calorieAdjustment.min, LIMITS.calorieAdjustment.max)
  const proteinGPerKg = readDecimal(input.proteinGPerKg, LIMITS.proteinGPerKg.min, LIMITS.proteinGPerKg.max, 1)
  const carbShareOfRemaining = readInt(input.carbShareOfRemaining, LIMITS.carbShare.min, LIMITS.carbShare.max)
  const fallback = createDefaultProfile()
  const bodyFatPercent = input.bodyFatPercent === undefined
    ? fallback.bodyFatPercent
    : readDecimal(input.bodyFatPercent, LIMITS.bodyFat.min, LIMITS.bodyFat.max, 1)
  if (
    !gender ||
    !activity ||
    !goal ||
    !macroPreset ||
    age === null ||
    heightCm === null ||
    weightKg === null ||
    targetWeightKg === null ||
    calorieAdjustment === null ||
    proteinGPerKg === null ||
    carbShareOfRemaining === null ||
    bodyFatPercent === null
  ) {
    return '备份里的个人资料有无法识别的数值。'
  }


  const mainMealCount = input.mainMealCount === undefined ? fallback.mainMealCount : readMainCount(input.mainMealCount)
  if (!mainMealCount) return '备份里的主餐顿数无法识别。'
  return {
    gender,
    activity,
    goal,
    macroPreset,
    age,
    heightCm,
    weightKg,
    targetWeightKg,
    calorieAdjustment,
    proteinGPerKg,
    carbShareOfRemaining,
    bodyFatPercent,
    customized: input.customized === true ? true : input.customized === false ? false : fallback.customized,
    mainMealCount,
  }
}

function readMainCount(value: unknown): MainMealCount | null {
  if (value === 3 || value === 4 || value === 5) return value
  return null
}

function parseDayList(input: unknown, label: string): string[] | string {
  if (input === undefined) return []
  if (!Array.isArray(input)) return `备份里的${label}格式不对。`
  if (input.length > 4000) return `${label}太多，当前程序无法一次导入。`
  const days = new Set<string>()
  for (const item of input) {
    if (typeof item !== 'string' || !isISODate(item)) return `备份里有无法识别的${label}。`
    days.add(item)
  }
  return [...days].sort()
}

function parseWeights(input: unknown): WeightEntry[] | string {
  if (!Array.isArray(input)) return '备份里的体重记录格式不对。'
  if (input.length > 4000) return '体重记录太多，当前程序无法一次导入。'
  const byDate = new Map<string, WeightEntry>()
  for (const item of input) {
    const entry = parseWeight(item)
    if (typeof entry === 'string') return entry
    byDate.set(entry.date, entry)
  }
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date))
}

function parseWeight(input: unknown): WeightEntry | string {
  if (!isRecord(input)) return '有一条体重记录无法读取。'
  const id = readId(input.id)
  const date = typeof input.date === 'string' && isISODate(input.date) ? input.date : null
  const weightKg = readDecimal(input.weightKg, LIMITS.weightKg.min, LIMITS.weightKg.max, 1)
  if (!id || !date || weightKg === null) return '有一条体重记录缺少日期或体重。'
  const entry: WeightEntry = { id, date, weightKg }
  if (input.bodyFatPercent !== undefined && input.bodyFatPercent !== null) {
    const bodyFat = readDecimal(input.bodyFatPercent, LIMITS.bodyFat.min, LIMITS.bodyFat.max, 1)
    if (bodyFat === null) return '有一条体重记录的体脂率不在合理范围。'
    entry.bodyFatPercent = bodyFat
  }
  if (input.waistCm !== undefined && input.waistCm !== null) {
    const waist = readDecimal(input.waistCm, LIMITS.waistCm.min, LIMITS.waistCm.max, 1)
    if (waist === null) return '有一条体重记录的腰围不在合理范围。'
    entry.waistCm = waist
  }
  return entry
}

function parseMeals(input: unknown, label = '饮食记录'): MealEntry[] | string {
  if (!Array.isArray(input)) return `备份里的${label}格式不对。`
  if (input.length > 8000) return `${label}太多，当前程序无法一次导入。`
  const meals: MealEntry[] = []
  const seen = new Set<string>()
  for (const item of input) {
    const entry = parseMeal(item)
    if (typeof entry === 'string') return entry
    if (seen.has(entry.id)) return '备份里有重复的饮食记录。'
    seen.add(entry.id)
    meals.push(entry)
  }
  return meals
}

function parseMeal(input: unknown): MealEntry | string {
  if (!isRecord(input)) return '有一条饮食记录无法读取。'
  const id = readId(input.id)
  const date = typeof input.date === 'string' && isISODate(input.date) ? input.date : null
  const meal = readEnum(input.meal, MEALS)
  const name = typeof input.name === 'string' ? input.name.trim() : ''
  const kcal = readDecimal(input.kcal, LIMITS.kcal.min, LIMITS.kcal.max, 0)
  const protein = readDecimal(input.protein, LIMITS.macro.min, LIMITS.macro.max, 1)
  const carb = readDecimal(input.carb, LIMITS.macro.min, LIMITS.carb.max, 1)
  const fat = readDecimal(input.fat, LIMITS.macro.min, LIMITS.macro.max, 1)
  if (!id || !date || !meal || !name || name.length > LIMITS.name.max || kcal === null || protein === null || carb === null || fat === null) {
    return '有一条饮食记录的名称或营养数值无法识别。'
  }
  return { id, date, meal, name, kcal, protein, carb, fat }
}

function readId(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const id = value.trim()
  if (id.length < 1 || id.length > 80) return null
  return id
}

function readEnum<T extends string>(value: unknown, allowed: readonly T[]): T | null {
  return typeof value === 'string' && allowed.includes(value as T) ? (value as T) : null
}

function readInt(value: unknown, min: number, max: number): number | null {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) return null
  return value
}

function readDecimal(value: unknown, min: number, max: number, digits: number): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  const rounded = roundTo(value, digits)
  if (rounded < min || rounded > max) return null
  return rounded
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function fail(message: string): ParseResult {
  return { ok: false, message }
}
