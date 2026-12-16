import type { BrewRecommendation } from "@/lib/coffee/types"

type RecommendInput = {
  origin: string
  process: string
  variety: string
}

const originRules: Record<
  string,
  { ratioMin: number; ratioMax: number; tempMin: number; tempMax: number; method: string }
> = {
  埃塞俄比亞: { ratioMin: 15, ratioMax: 16, tempMin: 90, tempMax: 93, method: "手沖" },
  肯亞: { ratioMin: 15, ratioMax: 16.5, tempMin: 91, tempMax: 94, method: "手沖" },
  哥倫比亞: { ratioMin: 14.5, ratioMax: 16, tempMin: 89, tempMax: 92, method: "手沖" },
  巴西: { ratioMin: 14, ratioMax: 15, tempMin: 88, tempMax: 91, method: "手沖" },
  瓜地馬拉: { ratioMin: 15, ratioMax: 16, tempMin: 90, tempMax: 93, method: "手沖" },
  巴拿馬: { ratioMin: 15.5, ratioMax: 17, tempMin: 90, tempMax: 92, method: "手沖" },
  印尼: { ratioMin: 14, ratioMax: 15, tempMin: 88, tempMax: 90, method: "法式濾壓" },
}

const defaultOriginRule = {
  ratioMin: 15,
  ratioMax: 16,
  tempMin: 90,
  tempMax: 92,
  method: "手沖",
}

const processTechniques: Record<string, { technique: string; tempAdjust: number; time: string }> = {
  日曬: {
    technique: "以穩定細流注水，減少過度攪拌，保留果香與甜感",
    tempAdjust: -1,
    time: "2:30–3:00",
  },
  水洗: {
    technique: "可稍提高萃取，分段注水並在最後輕微攪拌，突出乾淨酸質",
    tempAdjust: 0,
    time: "2:15–2:45",
  },
  蜜處理: {
    technique: "中等流速注水，兼顧甜感與清晰度，避免過度悶蒸",
    tempAdjust: 0,
    time: "2:30–3:00",
  },
  厭氧: {
    technique: "溫和萃取，細流慢注，避免過度攪拌以保留發酵香",
    tempAdjust: -2,
    time: "2:45–3:15",
  },
}

const defaultProcess = {
  technique: "以穩定細流注水，保持粉床平整",
  tempAdjust: 0,
  time: "2:30",
}

function varietyGrind(variety: string): string {
  const v = variety.toLowerCase()
  if (v.includes("藝妓") || v.includes("geisha")) {
    return "中細偏細（比平常手沖細半格），突出花香"
  }
  if (v.includes("原生") || v.includes("heirloom")) {
    return "中細（像細砂糖），兼顧果酸與甜感"
  }
  if (v.includes("卡杜") || v.includes("caturra") || v.includes("波旁")) {
    return "中細（標準手沖研磨）"
  }
  if (v.includes("羅布斯塔")) {
    return "中粗，避免過度苦澀"
  }
  return "中細（像細砂糖）"
}

/** 純規則引擎 — 不呼叫任何 LLM / DeepSeek */
export function recommendBrew(input: RecommendInput): BrewRecommendation {
  const originKey =
    Object.keys(originRules).find((key) => input.origin.includes(key)) ?? "其他"
  const base = originRules[originKey] ?? defaultOriginRule
  const processRule = processTechniques[input.process] ?? defaultProcess

  const tempMin = Math.max(85, base.tempMin + processRule.tempAdjust)
  const tempMax = Math.min(96, base.tempMax + processRule.tempAdjust)
  const ratio = `1:${base.ratioMin}–1:${base.ratioMax}`

  const summary = `${input.origin} × ${input.process}${input.variety ? `（${input.variety}）` : ""}：以 ${base.method} 呈現產地特色`

  return {
    method: base.method,
    ratio,
    temperature: `${tempMin}–${tempMax}°C`,
    grind: varietyGrind(input.variety),
    brew_time: processRule.time,
    technique: processRule.technique,
    summary,
  }
}
