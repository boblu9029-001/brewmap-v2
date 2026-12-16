export type PersonaAxis =
  | "acid"
  | "sweet"
  | "experiment"
  | "ritual"
  | "speed"
  | "balance"

export type PersonaId =
  | "green-fruit"
  | "honey-diver"
  | "experimenter"
  | "slow-morning"
  | "street-speed"
  | "tuner"

export type AxisScores = Record<PersonaAxis, number>

export type Persona = {
  id: PersonaId
  axis: PersonaAxis
  name: string
  tagline: string
  description: string
  brewTip: string
}

export type QuizOption = {
  id: string
  label: string
  axis: PersonaAxis
}

export type QuizQuestion = {
  id: string
  prompt: string
  options: QuizOption[]
}

/** Display order clockwise from top (matches mock radar). */
export const AXIS_ORDER: PersonaAxis[] = [
  "acid",
  "sweet",
  "experiment",
  "ritual",
  "speed",
  "balance",
]

export const AXIS_LABEL: Record<PersonaAxis, string> = {
  acid: "酸感",
  sweet: "甜厚",
  experiment: "實驗欲",
  ritual: "慢儀式",
  speed: "速沖",
  balance: "平衡",
}

export const PERSONAS: Persona[] = [
  {
    id: "green-fruit",
    axis: "acid",
    name: "青果浪人",
    tagline: "酸一下，世界就亮了。",
    description:
      "你追的是杯裡那一口清亮、帶果香的跳動感。偏愛淺焙、花果調，對「悶、厚、焦」比較有戒心。分享時喜歡講產區與風味筆記，勝過只講「好不好喝」。",
    brewTip: "水溫略降、研磨略粗一點，拉長乾香與果酸的舞台時間。",
  },
  {
    id: "honey-diver",
    axis: "sweet",
    name: "蜜糖深潛者",
    tagline: "厚一點，甜感才站得住。",
    description:
      "你要的是口感貼舌、甜感回甘、餘韻慢慢收。偏愛中深焙、堅果巧克力調，覺得「清到沒有重量」不太過癮。沖煮上你比較在意萃取是否到位，而不是一味追酸。",
    brewTip: "水溫穩、研磨略細，讓甜感與醇厚度完整泡出來。",
  },
  {
    id: "experimenter",
    axis: "experiment",
    name: "實驗沖煮家",
    tagline: "同一包豆，可以有一百種結局。",
    description:
      "你享受變數：換濾杯、改粉水比、試新豆、記筆記。穩定好喝是底線，但「這次又發現什麼」才是興奮點。朋友問你怎麼沖，你大概會先反問：你想玩哪一種結局？",
    brewTip: "一次只改一個變數，並寫下結果——實驗才有可重複的快樂。",
  },
  {
    id: "slow-morning",
    axis: "ritual",
    name: "晨間慢火人",
    tagline: "不趕，香氣才會跟著你走一整天。",
    description:
      "你把沖煮當成小型儀式：熱水、磨豆、等待、第一口。未必天天換花招，但很在意節奏與手感是否舒服。對你來說，一杯好咖啡常常等於「今天有好好開始」。",
    brewTip: "固定一套你喜歡的流程當日常版，週末再留一點空間玩變化。",
  },
  {
    id: "street-speed",
    axis: "speed",
    name: "街角速沖俠",
    tagline: "十分鐘內，也要一杯像樣的。",
    description:
      "你不討厭儀式，但更珍惜時間：鬧鐘響、出門前、會議空檔——你要的是可靠、乾淨、不囉嗦的好味道。工具與步驟能簡就簡，重點是「今天還喝得到」。分享卡上你大概會寫：忙也能喝好。",
    brewTip:
      "選一套固定快沖配方（粉量／水量／時間寫死），忙日只做微調不重開實驗。",
  },
  {
    id: "tuner",
    axis: "balance",
    name: "風味調音師",
    tagline: "不偏激，剛好才是本事。",
    description:
      "你聽的是整杯的平衡：酸不過火、甜有落點、苦有收束。別人追極端風味時，你在調「諧波」——研磨、水溫、比例各動一點，直到杯子安靜下來。你的人格卡適合寫：會把味道調到剛好。",
    brewTip:
      "先求中庸基準杯，再只改一個旋鈕微調；筆記寫「多／少了什麼」比寫分數更有用。",
  },
]

const PERSONA_BY_AXIS: Record<PersonaAxis, Persona> = Object.fromEntries(
  PERSONAS.map((p) => [p.axis, p]),
) as Record<PersonaAxis, Persona>

export const PERSONA_BY_ID: Record<PersonaId, Persona> = Object.fromEntries(
  PERSONAS.map((p) => [p.id, p]),
) as Record<PersonaId, Persona>

export const QUIZ_CTA = "測你嘅口味人格"
export const IDLE_SUBTITLE = "花兩分鐘，睇下你係邊種沖煮人"
export const QUIZ_HINT = "揀最啱你嘅感覺，冇對錯"
export const SAVE_SHARE_CTA = "儲存並分享"
export const RESULT_TITLE = (name: string) => `你係「${name}」`

export function progressLabel(n: number, total = 5) {
  return `第 ${n}／${total} 題`
}

export const QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    prompt: "第一口你最想感受到什麼？",
    options: [
      {
        id: "q1a",
        label: "明亮酸感、像咬開新鮮水果",
        axis: "acid",
      },
      {
        id: "q1b",
        label: "厚實甜感、像融化的焦糖",
        axis: "sweet",
      },
      {
        id: "q1c",
        label: "剛好平衡、什麼都不搶戲",
        axis: "balance",
      },
      {
        id: "q1d",
        label: "熟悉、安心、像日常暗號對上了",
        axis: "ritual",
      },
    ],
  },
  {
    id: "q2",
    prompt: "平日早晨，你比較像哪一種？",
    options: [
      {
        id: "q2a",
        label: "願意花時間走完整套儀式",
        axis: "ritual",
      },
      {
        id: "q2b",
        label: "十分鐘內搞定、好喝就行",
        axis: "speed",
      },
      {
        id: "q2c",
        label: "邊沖邊想今天改哪個變數",
        axis: "experiment",
      },
      {
        id: "q2d",
        label: "先聞香，決定今天要亮一點還是甜一點",
        axis: "balance",
      },
    ],
  },
  {
    id: "q3",
    prompt: "選豆子時你的直覺？",
    options: [
      {
        id: "q3a",
        label: "淺焙果香、想聽產區故事",
        axis: "acid",
      },
      {
        id: "q3b",
        label: "中深焙、甜感與厚度優先",
        axis: "sweet",
      },
      {
        id: "q3c",
        label: "沒試過的處理法／產區，先買再說",
        axis: "experiment",
      },
      {
        id: "q3d",
        label: "看說明能不能快速判斷適不適合自己",
        axis: "speed",
      },
    ],
  },
  {
    id: "q4",
    prompt: "你更受不了哪一種「翻車」？",
    options: [
      {
        id: "q4a",
        label: "悶、平、沒有香氣層次",
        axis: "acid",
      },
      {
        id: "q4b",
        label: "淡、薄、喝完沒有餘韻",
        axis: "sweet",
      },
      {
        id: "q4c",
        label: "流程太繁、忙到沒心情喝",
        axis: "speed",
      },
      {
        id: "q4d",
        label: "酸甜苦各走各的、整杯太吵",
        axis: "balance",
      },
    ],
  },
  {
    id: "q5",
    prompt: "如果 BrewMap 給你一張「口味人格卡」，你最想上面寫什麼氣質？",
    options: [
      {
        id: "q5a",
        label: "好奇、敢試、筆記控",
        axis: "experiment",
      },
      {
        id: "q5b",
        label: "穩定、儀式、日日可續",
        axis: "ritual",
      },
      {
        id: "q5c",
        label: "乾淨利落、不囉嗦",
        axis: "speed",
      },
      {
        id: "q5d",
        label: "會把味道調到剛好",
        axis: "balance",
      },
    ],
  },
]

export function emptyScores(): AxisScores {
  return {
    acid: 0,
    sweet: 0,
    experiment: 0,
    ritual: 0,
    speed: 0,
    balance: 0,
  }
}

/** answers = axis picked per question, in order. Tie → last selected axis. */
export function scoreAnswers(answers: PersonaAxis[]): {
  scores: AxisScores
  winnerAxis: PersonaAxis
  persona: Persona
} {
  const scores = emptyScores()
  let lastAxis: PersonaAxis = "balance"
  for (const axis of answers) {
    scores[axis] += 1
    lastAxis = axis
  }

  let winnerAxis = lastAxis
  let best = -1
  for (const axis of AXIS_ORDER) {
    const v = scores[axis]
    if (v > best) {
      best = v
      winnerAxis = axis
    } else if (v === best && axis === lastAxis) {
      winnerAxis = lastAxis
    }
  }

  // Explicit tie-break: among axes tied at best, pick the one that appears last in answers
  const tied = AXIS_ORDER.filter((a) => scores[a] === best)
  if (tied.length > 1) {
    for (let i = answers.length - 1; i >= 0; i--) {
      if (tied.includes(answers[i])) {
        winnerAxis = answers[i]
        break
      }
    }
  }

  return {
    scores,
    winnerAxis,
    persona: PERSONA_BY_AXIS[winnerAxis],
  }
}

/** Doc v0.3 六句獨立 SHARE（書面標語語氣） */
export const SHARE_LINE_BY_ID: Record<PersonaId, string> = {
  "green-fruit":
    "我是「青果浪人」——酸一下，世界就亮了。#BrewMap",
  "honey-diver":
    "我是「蜜糖深潛者」——厚一點，甜感才站得住。#BrewMap",
  experimenter:
    "我是「實驗沖煮家」——同一包豆，可以有一百種結局。#BrewMap",
  "slow-morning":
    "我是「晨間慢火人」——不趕，香氣才會跟著你走一整天。#BrewMap",
  "street-speed":
    "我是「街角速沖俠」——十分鐘內，也要一杯像樣的。#BrewMap",
  tuner: "我是「風味調音師」——不偏激，剛好才是本事。#BrewMap",
}

export function shareLine(persona: Persona): string {
  return SHARE_LINE_BY_ID[persona.id]
}

/** Map raw 0–5 counts to radar display 1–5 (zeros get a soft floor of 1). */
export function displayScores(scores: AxisScores): AxisScores {
  const out = emptyScores()
  for (const axis of AXIS_ORDER) {
    const raw = scores[axis] ?? 0
    out[axis] = Math.max(1, Math.min(5, raw === 0 ? 1 : raw))
  }
  return out
}
