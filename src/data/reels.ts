export type CoffeeReelStatus = "published" | "coming_soon"

export interface CoffeeReelFaq {
  question: string
  answer: string
}

export interface CoffeeReelEpisode {
  id: string
  ep: string
  status: CoffeeReelStatus
  publishedAt: string
  durationIso?: string
  question: string
  myth: string
  mechanism: string
  takeaway: string
  faqs: CoffeeReelFaq[]
  references?: string[]
  igUrl: string
  posterSrc?: string
  videoSrc?: string
  relatedHref: string
  relatedLabel: string
}

export const SITE_URL = "https://brewmaplab.com"
export const IG_HANDLE = "@brewmaplab.mo"
export const IG_PROFILE_URL = "https://www.instagram.com/brewmaplab.mo/"

/**
 * 咖啡迷思實驗室（Coffee Myth Lab）短片與 SEO 解析資料清單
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
    publishedAt: "2026-12-25",
    durationIso: "PT30S",
    question: "悶蒸到底在做什麼？排氣越久越好嗎？",
    myth: "許多人以為悶蒸越久、排氣越徹底，後續萃取就一定越均勻越甜。",
    mechanism:
      "新鮮烘焙的咖啡豆內部留存大量二氧化碳，初次注入熱水時，氣體外逸會阻礙水流均勻滲透粉粒孔隙。適當悶蒸能先完成潤濕與初期排氣，讓後續注水更穩定；但若無限拉長等待時間，粉床溫度會持續下降，且前段溶出比例拉高，容易造成風味悶鈍或前中段失衡。",
    takeaway:
      "悶蒸核心是讓粉層均勻浸濕並釋放初期氣體；過度拉長時間反而容易降溫與前段失衡，一般新鮮豆控制在穩定浸濕即可。",
    faqs: [
      {
        question: "手沖咖啡悶蒸通常要等幾秒最合適？",
        answer:
          "一般新鮮淺中焙豆使用約 2 至 3 倍粉重的水量，悶蒸 30 至 45 秒即可完成均勻浸濕與主要排氣；若豆子烘焙超過兩週且排氣減弱，可縮短至 25 至 30 秒。",
      },
      {
        question: "如果不做悶蒸直接注水會怎樣？",
        answer:
          "對剛烘焙不久的新鮮豆直接大幅注水，二氧化碳氣泡容易推開水流形成局部通道，導致粉層受水不均、萃取率偏低且酸質尖銳。",
      },
      {
        question: "悶蒸時間拉長到 60 秒以上會更甜嗎？",
        answer:
          "不一定。拉長至 60 秒以上雖能排出更多氣體，但同時也會造成粉床失溫；只有在極新鮮、高排氣量的深焙或厭氧豆上，才值得視口感微調延長。",
      },
    ],
    references: [
      "Smrke et al. (2018), Journal of Agricultural and Food Chemistry — 烘焙咖啡豆二氧化碳釋放動力學研究",
    ],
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
    publishedAt: "2026-12-25",
    durationIso: "PT30S",
    question: "手沖用滾水還是 85°C 好？",
    myth: "許多人以為滾水會「燙焦」咖啡粉導致焦苦，所以無論什麼豆子都一定要降溫到 85°C 才沖。",
    mechanism:
      "咖啡豆在烘焙過程中早已歷經超過 200°C 的高溫梅納與焦糖化反應，96°C 至 100°C 的熱水物理上不可能把咖啡粉「燙焦」。水溫真正改變的是可溶性物質的擴散速度與萃取率：淺焙豆細胞壁緻密、孔隙小，需要較高熱能才能充分萃出甜感與花果香；深焙豆結構疏鬆、可溶物質釋放快，用 85°C 至 88°C 反而能抑制尾段苦澀物質過量溶出。",
    takeaway:
      "滾水並不會把已烘焙的咖啡豆燙焦，而是大幅提高萃取率。淺焙豆結構緊實，適合用較高水溫充分萃取；深焙豆孔隙疏鬆，調低水溫更能避免苦澀過萃。",
    faqs: [
      {
        question: "用 100°C 滾水手沖真的不會把咖啡燙焦嗎？",
        answer:
          "不會。咖啡烘焙溫度通常高達 195°C 至 225°C，沸水無法造成額外焦化；覺得滾水沖起來偏苦，實際上是因為水溫高導致萃取率過高或豆子本身烘焙度較深。",
      },
      {
        question: "淺焙豆與深焙豆各自建議用幾度水溫手沖？",
        answer:
          "淺焙豆建議從 92°C 至 96°C（甚至剛沸騰的水）起手；中焙豆可抓 89°C 至 92°C；中深焙至深焙豆則建議降至 84°C 至 88°C，口感會更圓潤乾淨。",
      },
      {
        question: "同一支豆子降低水溫後味道變酸淡怎麼辦？",
        answer:
          "水溫降低會直接減少萃取率，若出現尖酸或水感，可以先調細 1 至 2 格研磨度，或把水溫回升 2°C 至 3°C 再以萃取計算機核對表現。",
      },
    ],
    references: [
      "Batali et al. (2020), Scientific Reports — Brew Temperature, at Fixed Brew Strength and Extraction, Has Little Impact on the Sensory Profile of Drip Brew Coffee (doi:10.1038/s41598-020-73341-4)",
    ],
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
    publishedAt: "2026-12-25",
    durationIso: "PT30S",
    question: "手沖細粉到底該不該篩掉？",
    myth: "許多人以為把細粉全部篩乾淨，流速變快又不會苦澀，萃取率與甜度一定更高。",
    mechanism:
      "細粉表面積大、萃取速度極快，且容易在濾紙底部堆積拖慢流速；適量篩除極細粉確實能讓粒徑分布更集中、杯中乾淨度提升。不過細粉同時也提供部分粉床阻力與醇厚度，若把粒徑篩得過窄、過於單一，水流阻力驟降反而容易在粉床中形成局部通道，導致總萃取量不升反降、口感單薄。",
    takeaway:
      "篩粉能讓粒徑更集中、萃取更均勻，但萃取總量未必增加，篩得過窄還可能引發通道效應。追求乾淨平衡時，只需篩去極端細粉、保留一段集中的粒徑即可。",
    faqs: [
      {
        question: "手沖篩走細粉後，為什麼有時反而覺得變淡？",
        answer:
          "細粉比表面積大且能維持適當濾床阻力；全部篩掉後水流通過時間大幅縮短，加上少了細粉貢獻的溶出量，若沒有相應調細研磨度或增加注水段數，就容易萃取不足。",
      },
      {
        question: "什麼情況下最值得使用篩粉器？",
        answer:
          "當使用入門級磨豆機、沖煮容易產生大量極細粉的深焙或高密度非洲日曬豆，且經常發生後段堵塞滴不動時，輕篩走最細的一小部分能明顯改善流速與雜味。",
      },
      {
        question: "日常手沖一定要買篩粉器嗎？",
        answer:
          "不一定。透過穩定低位注水、減少劇烈攪動避免細粉過度遷移，往往就能在日常沖煮中獲得相當乾淨的表現；篩粉屬於進一步微調粒徑分布的進階手段。",
      },
    ],
    references: [
      "Uman et al. (2016), Scientific Reports — The effect of bean origin and temperature on grinding roasted coffee (doi:10.1038/srep24483)",
    ],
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
    publishedAt: "2026-12-25",
    durationIso: "PT30S",
    question: "金杯標準還要照著沖嗎？",
    myth: "許多人把 SCA 18–22% 金杯理想區間當成唯一標準答案，以為只要落進中間方框就一定最好喝。",
    mechanism:
      "經典 SCA 金杯理論源自 1950 年代針對美國大眾過濾咖啡的統計平均區間（萃取率 18%–22%、濃度 TDS 1.15%–1.35%）。然而近代大樣本消費者感官研究發現，飲用者的偏好並非集中在單一中心點，而是明顯分裂為喜歡「偏濃厚」與「偏清爽茶感」兩大族群，中間值反而未必是所有人的最愛。",
    takeaway:
      "消費者盲測顯示偏好明顯分成偏濃與偏淡兩派，並沒有一個點適合所有人。把金杯當作校準起點而非終點，再往自己喜歡的濃淡方向微調更實用。",
    faqs: [
      {
        question: "SCA 金杯標準的 18–22% 萃取率還有參考價值嗎？",
        answer:
          "非常有價值，它是最可靠的「起點座標」。剛接觸一支新豆子時先對準 18%–22% 區間，可以快速排除明顯的萃取不足或過度萃取，再往個人喜好延伸。",
      },
      {
        question: "如果我喜歡喝起來像茶一樣清爽，TDS 低於 1.15% 算沖壞嗎？",
        answer:
          "完全不算。現代淺焙精品手沖經常落在較高的萃取率搭配 1.10%–1.25% 的輕盈濃度，只要風味乾淨、甜感清晰且沒有尖酸空洞，就是適合你的理想參數。",
      },
      {
        question: "沒有光學濃度計（TDS 計）要怎麼運用金杯概念？",
        answer:
          "可以先固定粉水比（例如 1:15 偏濃、1:16 均衡、1:17 偏清爽）作為濃度基準，再透過研磨粗細與水溫單一變因調整萃取深淺，並搭配 BrewMap 萃取計算機記錄每次體感。",
      },
    ],
    references: [
      "Cotter et al. (2021), Journal of Food Science — Consumer preferences for drip-brewed coffee across strength and extraction levels",
    ],
    igUrl: IG_PROFILE_URL,
    posterSrc: "/reels/ep04.jpg",
    videoSrc: "/reels/ep04.mp4",
    relatedHref: "/calculator",
    relatedLabel: "前往金杯計算機校準",
  },
]

export function getReelById(id: string): CoffeeReelEpisode | undefined {
  return COFFEE_REELS.find((episode) => episode.id === id)
}
