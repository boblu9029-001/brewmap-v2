export type CoffeeReelStatus = "published" | "coming_soon"

export interface CoffeeReelEpisode {
  id: string
  ep: string
  status: CoffeeReelStatus
  question: string
  myth: string
  takeaway: string
  references?: string[]
  igUrl: string
  posterSrc?: string
  videoSrc?: string
  relatedHref: string
  relatedLabel: string
}

export const IG_HANDLE = "@brewmaplab.mo"
export const IG_PROFILE_URL = "https://www.instagram.com/brewmaplab.mo/"

/**
 * 咖啡迷思實驗室（Coffee Myth Lab）短片資料清單
 *
 * 更新上線步驟：
 * 1. 將對應集數的 status 由 "coming_soon" 改為 "published"
 * 2. 將 igUrl 換成該集 Instagram Reel 的真實網址
 * 3. （選填）放入封面圖至 public/reels/epXX.jpg，並設定 posterSrc: "/reels/epXX.jpg"
 * 4. （選填）若需站內播放預覽短片，可設定 videoSrc: "/reels/epXX.mp4"
 */
export const COFFEE_REELS: CoffeeReelEpisode[] = [
  {
    id: "ep01-bloom-degassing",
    ep: "EP01",
    status: "published",
    question: "悶蒸到底在做什麼？排氣越久越好嗎？",
    myth: "許多人以為悶蒸越久、排氣越徹底，後續萃取就一定越均勻越甜。",
    takeaway:
      "悶蒸核心是讓粉層均勻浸濕並釋放初期氣體；過度拉長時間反而容易降溫與前段失衡，一般新鮮豆控制在穩定浸濕即可。",
    igUrl: IG_PROFILE_URL,
    posterSrc: "/reels/ep01.jpg",
    videoSrc: "/reels/ep01.mp4",
    relatedHref: "/beginner",
    relatedLabel: "查看悶蒸起始配方",
  },
  {
    id: "ep02-water-temp",
    ep: "EP02",
    status: "published",
    question: "手沖用滾水還是 85°C 好？",
    myth: "許多人以為滾水會「燙焦」咖啡粉導致焦苦，所以無論什麼豆子都一定要降溫到 85°C 才沖。",
    takeaway:
      "滾水並不會把已烘焙的咖啡豆燙焦，而是大幅提高萃取率。淺焙豆結構緊實，適合用較高水溫充分萃取；深焙豆孔隙疏鬆，調低水溫更能避免苦澀過萃。",
    igUrl: IG_PROFILE_URL,
    posterSrc: "/reels/ep02.jpg",
    videoSrc: "/reels/ep02.mp4",
    relatedHref: "/calculator",
    relatedLabel: "前往萃取工具實測",
  },
  {
    id: "ep03-sifting-fines",
    ep: "EP03",
    status: "published",
    question: "手沖細粉到底該不該篩掉？",
    myth: "許多人以為把細粉全部篩乾淨，流速變快又不會苦澀，萃取率與甜度一定更高。",
    takeaway:
      "篩粉能讓粒徑更集中、萃取更均勻，但萃取總量未必增加，篩得過窄還可能引發通道效應。追求乾淨平衡時，只需篩去極端細粉、保留一段集中的粒徑即可。",
    igUrl: IG_PROFILE_URL,
    posterSrc: "/reels/ep03.jpg",
    videoSrc: "/reels/ep03.mp4",
    relatedHref: "/course",
    relatedLabel: "進入手沖課深入學習",
  },
  {
    id: "ep04-golden-cup",
    ep: "EP04",
    status: "published",
    question: "金杯標準還要照著沖嗎？",
    myth: "許多人把 SCA 18–22% 金杯理想區間當成唯一標準答案，以為只要落進中間方框就一定最好喝。",
    takeaway:
      "消費者盲測顯示偏好明顯分成偏濃與偏淡兩派，並沒有一個點適合所有人。把金杯當作校準起點而非終點，再往自己喜歡的濃淡方向微調更實用。",
    igUrl: IG_PROFILE_URL,
    posterSrc: "/reels/ep04.jpg",
    videoSrc: "/reels/ep04.mp4",
    relatedHref: "/calculator",
    relatedLabel: "前往金杯計算機校準",
  },
]
