import type { PersonaId } from "@/lib/coffee/persona"
import type { ChampionRecipe } from "@/lib/coffee/types"

/** BrewMap：人格結果 → 推 2 條冠軍曲線（文案鎖稿） */
export const RECIPES_SECTION_TITLE = "適合你嘅冠軍曲線"
export const RECIPES_SECTION_SUBTITLE =
  "按你嘅口味，呢兩條冠軍曲線可能啱你"
export const RECIPES_CTA = "用呢條方案"
export const RECIPES_EMPTY = "暫未有對應方案——去上面揀冠軍方案"

/**
 * 人格 → 冠軍方案 title（對照 live API；id 僅作核對用）。
 * 解析時用 title 對 fetch 到嘅 recipes，唔硬綁 id。
 */
export const PERSONA_RECIPE_TITLES: Record<PersonaId, readonly [string, string]> =
  {
    "green-fruit": ["Tim Wendelboe 手沖", "2017 WBrC 冠軍手沖"],
    "honey-diver": ["James Hoffmann 愛樂壓", "日本虹吸經典"],
    experimenter: ["4:6 手沖法", "2019 World AeroPress Championship"],
    "slow-morning": ["Ultimate V60 手沖", "虹吸標準沖煮"],
    "street-speed": ["Matt Perger 愛樂壓", "James Hoffmann 愛樂壓"],
    tuner: ["Scott Rao V60", "Lance Hedrick V60"],
  }

/**
 * 按人格揀最多 2 條冠軍方案。
 * 先 title 對照；唔夠 2 條就用列表前面（API 已按年份 desc）補齊，並去重。
 */
export function pickRecipesForPersona(
  personaId: PersonaId,
  recipes: ChampionRecipe[],
): ChampionRecipe[] {
  if (!recipes.length) return []

  const wanted = PERSONA_RECIPE_TITLES[personaId] ?? []
  const byTitle = new Map(recipes.map((r) => [r.title, r]))
  const picked: ChampionRecipe[] = []
  const seen = new Set<string>()

  for (const title of wanted) {
    const hit = byTitle.get(title)
    if (hit && !seen.has(hit.id)) {
      picked.push(hit)
      seen.add(hit.id)
    }
    if (picked.length >= 2) break
  }

  if (picked.length < 2) {
    for (const r of recipes) {
      if (seen.has(r.id)) continue
      picked.push(r)
      seen.add(r.id)
      if (picked.length >= 2) break
    }
  }

  return picked.slice(0, 2)
}
