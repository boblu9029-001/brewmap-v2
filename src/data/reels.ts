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
    id: "ep03-particle-stratification",
    ep: "EP03",
    status: "coming_soon",
    question: "粗粉與細粉在濕粉床裡會上下分層嗎？",
    myth: "網路常把乾燥顆粒的「巴西堅果效應」直接套用在手沖濕粉床，認為細粉一定沉底、粗粉浮頂。",
    takeaway:
      "濕粉床中的顆粒受水流、浮力與附著力共同影響，並非簡單的乾粉分層；控制攪動強度與注水節奏，比擔心自然分層更有實際意義。",
    igUrl: IG_PROFILE_URL,
    relatedHref: "/course",
    relatedLabel: "進入手沖課深入學習",
  },
  {
    id: "ep04-cool-bloom",
    ep: "EP04",
    status: "coming_soon",
    question: "悶蒸用 60°C 還是滾水好？",
    myth: "低溫慢悶蒸常被說成能鎖住香氣、讓咖啡一定更甜，但現有盲測數據並不支持這個定論。",
    takeaway:
      "水溫主要改變前段排氣與萃取速度。淺焙日常想求穩，直接用滾水最可靠；中深焙、極新鮮豆或擔心前段過萃時，才值得嘗試 60°C 低溫悶蒸。",
    references: [
      "Batali et al. (2020), Scientific Reports (doi:10.1038/s41598-020-73341-4)",
      "Smrke et al. (2017), J. Agric. Food Chem. (doi:10.1021/acs.jafc.7b03310)",
    ],
    igUrl: IG_PROFILE_URL,
    relatedHref: "/calculator",
    relatedLabel: "前往萃取工具實測",
  },
]
