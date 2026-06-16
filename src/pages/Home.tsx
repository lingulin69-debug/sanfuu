import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import Lottie from "lottie-react";
import "../App.css";
import "../animations.css";
import backAsset from "../svg/wbe-BACK.svg";
import batteryAsset from "../svg/web-battery.svg";
import card01Asset from "../svg/web-card01.svg";
import card02Asset from "../svg/web-card02.svg";
import card03Asset from "../svg/web-card03.svg";
import card04Asset from "../svg/web-card04.svg";
import card05Asset from "../svg/web-card05.svg";
import card06Asset from "../svg/web-card06.svg";
import cdCaseBaseAsset from "../svg/cd/cd-case-base.svg";
import cdCaseShellAsset from "../svg/cd/cd-case-shell.svg";
import cdCaseOutsideColorAsset from "../svg/cd/cd-case-outsidecolor.svg";
import cdCaseOutsideLinAsset from "../svg/cd/cd-case-outsidelin.svg";
import cdDiscBaseAsset from "../svg/cd/cd-disc-base.svg";
import cdDiscLaserAsset from "../svg/cd/cd-disc-laser.svg";
import coverPortraitAsset from "../imgur/cover-portrait.webp";
import commissionAsset from "../svg/web-COMMISSION01.svg";
import commissionSketchAsset from "../svg/web-COMMISSION02.svg";
import emailAsset from "../svg/web-email.svg";
import emailUnreadAsset from "../imgur/email-01.png";
import emailExpandedAsset from "../imgur/email-02.png";
import homeAsset from "../svg/home.svg";
import itemListAsset from "../svg/web-ITEMLIST.svg";
import dataBadgeAsset from "../svg/wbe-data01.svg";
import signatureAsset from "../svg/wbe-name01.svg";
import starLargeAsset from "../svg/wbe-star01.svg";
import glowAsset from "../svg/web-glow01.svg";
import starSmallAsset from "../svg/wbe-star02.svg";
import wifiAsset from "../svg/web-wifi.svg";
import talkBgAnimation from "../jitter/talk-bg.json";
import talkPintAnimation from "../jitter/talk-pint.json";

type Screen = "home" | "projects" | "process" | "qa" | "commission";
type AlbumKey = "portrait" | "bustup" | "fullbody" | "couple" | "dream" | "chibi";

const STAGE_WIDTH = 1680;
const STAGE_HEIGHT = 720;
const BG_GLOW_MAX_VISIBLE = 6;
const BG_GLOW_MIN_SIZE = 90;
const BG_GLOW_MAX_SIZE = 580;
const BG_GLOW_PATH_SAMPLES = [0, 0.28, 0.56, 0.74, 1];

type BackgroundGlowParticle = {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  duration: number;
  delay: number;
  minSize: number;
  maxSize: number;
};

function getGlowCenterAtProgress(particle: BackgroundGlowParticle, progress: number) {
  return {
    x: particle.x + particle.tx * progress + particle.maxSize / 2,
    y: particle.y + particle.ty * progress + particle.maxSize / 2,
  };
}

function glowsOverlapOnPath(a: BackgroundGlowParticle, b: BackgroundGlowParticle) {
  const safeDistance = (a.maxSize + b.maxSize) * 0.52;

  return BG_GLOW_PATH_SAMPLES.some((progress) => {
    const pointA = getGlowCenterAtProgress(a, progress);
    const pointB = getGlowCenterAtProgress(b, progress);
    return Math.hypot(pointA.x - pointB.x, pointA.y - pointB.y) < safeDistance;
  });
}

function getStageScale(): number {
  if (typeof window === "undefined") return 1;
  return Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT);
}

function screenFromHash(): Screen {
  if (typeof window === "undefined") return "home";
  const hash = window.location.hash.replace("#", "");
  if (hash === "projects" || hash === "process" || hash === "qa" || hash === "commission") return hash;
  return "home";
}

const navItems: Array<{ label: string; screen: Screen }> = [
  { label: "委託項目", screen: "projects" },
  { label: "委託流程", screen: "process" },
  { label: "Q&A", screen: "qa" },
];

const albums: Record<AlbumKey, { label: string; title: string; themeColor: string; cover: string; tags: string[] }> = {
  portrait: {
    label: "Portrait",
    title: "頭像委託",
    themeColor: "#AFC7E6",
    cover: coverPortraitAsset,
    tags: ["#頭像", "#單人", "#柔光"],
  },
  bustup: {
    label: "Bust Up",
    title: "半身委託",
    themeColor: "#D8C4B5",
    cover: coverPortraitAsset,
    tags: ["#半身", "#角色", "#氣氛"],
  },
  fullbody: {
    label: "Full Body",
    title: "全身立繪",
    themeColor: "#C8D8A8",
    cover: coverPortraitAsset,
    tags: ["#全身", "#立繪", "#設定"],
  },
  couple: {
    label: "Couple",
    title: "雙人委託",
    themeColor: "#DCCEB5",
    cover: coverPortraitAsset,
    tags: ["#雙人", "#CP", "#互動"],
  },
  dream: {
    label: "Dream",
    title: "夢向委託",
    themeColor: "#E9C6D7",
    cover: coverPortraitAsset,
    tags: ["#夢向", "#情境", "#收藏"],
  },
  chibi: {
    label: "Chibi",
    title: "Q版委託",
    themeColor: "#C9DDE2",
    cover: coverPortraitAsset,
    tags: ["#Q版", "#可愛", "#小物"],
  },
};

function useCdTilt() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (event.beta == null || event.gamma == null) return;
      const x = Math.max(-5, Math.min(5, event.beta / 9));
      const y = Math.max(-5, Math.min(5, event.gamma / 6));
      setTilt({ x, y });
    };

    window.addEventListener("deviceorientation", handleOrientation);
    return () => window.removeEventListener("deviceorientation", handleOrientation);
  }, []);

  return {
    tilt,
    setTilt,
    resetTilt: () => setTilt({ x: 0, y: 0 }),
  };
}

const tags = ["#頭像", "#半身", "#全身", "#Q版", "#雙人", "#夢向", "#百合", "#立繪", "#期間限定"];

const projectCards = [
  {
    eyebrow: "ICON",
    title: "頭像",
    body: ["單人角色", "肩膀以上構圖", "簡易背景或純色背景"],
    foot: ["不包含:", "複雜背景", "多人構圖"],
    tags: ["#動態", "#單人"],
  },
  {
    eyebrow: "BUST UP",
    title: "半身插畫",
    body: ["單人角色", "胸口以上構圖", "簡易背景", "基礎光影與氛圍效果"],
    foot: ["不包含:", "複雜背景", "多角色互動"],
    tags: ["#單人", "#多人", "#差分"],
  },
  {
    eyebrow: "CHARACTER SHEET",
    title: "全身立繪",
    body: ["單人角色", "完整構圖", "基礎場景"],
    foot: ["可加購:", "人物"],
    tags: ["#單人", "#差分"],
  },
];

const processItems = [
  {
    index: "01",
    label: "提交委託",
    body: ["提供角色人設圖與需求文字敘述", "風格、構圖、氛圍、用途(商業/非商業)確認"],
  },
  {
    index: "02",
    label: "正式排單",
    body: ["支付訂金、正式排單", "確認委託，提供報價工期"],
    note: "需3日內支付報價30%訂金，才算正式委託，超過時限則預設棄單",
  },
  {
    index: "03",
    label: "確認草稿",
    body: ["提供草稿確認構圖、動態、比例方向", "(限 2 次,此階段可以大改)"],
    note: "△ 過此階段想返回改草圖或構圖，則需酌收修改費用",
  },
  {
    index: "04",
    label: "細化光影",
    body: ["確認草稿後進行細化(線稿、色塊、光影),", "細化階段可微調「色調」與「光影」"],
    note: "此階段 無法更改「構圖」",
  },
  {
    index: "05",
    label: "完成交付",
    body: ["尾款確認後交付完整檔案", "提供可公開展示版本與個人保存檔"],
  },
];

const faqItems = [
  {
    question: "第一次委託也可以嗎？",
    answer: "當然可以！我會一步一步協助你整理需求，不用擔心沒有委託經驗。",
  },
  {
    question: "還沒有完整設定的角色可以委託嗎？",
    answer: "可以，我能協助整理角色性格、氛圍方向與參考資料。",
  },
  {
    question: "想委託表單上沒有列出的項目可以嗎？",
    answer: "歡迎先詢問，我會依照內容與用途評估是否能承接。",
  },
  {
    question: "可以修改作品嗎？",
    answer: "草稿階段可調整大方向，完稿後則以細節修正為主。",
  },
  {
    question: "可以商業使用嗎？",
    answer: "可以討論，將依照授權範圍與使用方式另外報價。",
  },
];

const notes = [
  "提供清晰的參考圖與詳細的需求敘述，有助於提升完成品質與效率",
  "委託開始後恕不接受取消，若需取消將不退還訂金",
  "版權歸創作者所有，完成品可能會公開於作品集或社群媒體（可協商）",
  "商業用途請務必選擇對應的授權範圍，未經授權請勿商用",
];

const commissionCards = [card01Asset, card02Asset, card03Asset, card04Asset, card05Asset, card06Asset];

const summaryRows = ["委託項目", "聯絡方式", "需求描述", "參考圖"];

const submitSteps = ["收到您的申請後，我會盡快與您聯繫", "討論需求細節與報價", "確認後安排排程與付款流程", "依流程進行創作與交付"];

function EmailModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const dotsLottieRef = useRef<any>(null);

  useEffect(() => {
    if (isOpen) {
      setIsExpanded(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isExpanded && dotsLottieRef.current) {
      // 展開時無限循環播放白點動畫
      dotsLottieRef.current.setLoop(true);
      dotsLottieRef.current.play();
    }
  }, [isExpanded]);

  const handleHeaderClick = () => {
    setIsExpanded(!isExpanded);
  };

  if (!isOpen) return null;

  return (
    <div className="email-modal-overlay" onClick={onClose}>
      <div className="email-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* 信件標題（可點擊展開） */}
        <div className="email-modal-header" onClick={handleHeaderClick}>
          <img src={isExpanded ? emailExpandedAsset : emailUnreadAsset} alt="Email" />
        </div>

        {/* 信件內容（展開時顯示） */}
        <div className={`email-modal-body ${isExpanded ? 'expanded' : ''}`}>
          <div className="email-modal-content">
            {/* 黑色對話框背景動畫（第一段） */}
            <div className="email-lottie-bg">
              <Lottie animationData={talkBgAnimation} loop={false} />
            </div>

            {/* 白色點點動畫（第二段，無限循環） */}
            <div className="email-lottie-dots">
              <Lottie animationData={talkPintAnimation} loop={true} lottieRef={dotsLottieRef} />
            </div>
          </div>
        </div>

        {/* 關閉按鈕 */}
        <button className="email-close-button" onClick={onClose}>
          ×
        </button>
      </div>
    </div>
  );
}

function StatusBar({ onBack, onEmailClick }: { onBack: () => void; onEmailClick: () => void }) {
  return (
    <>
      <button className="status-back-button" type="button" onClick={onBack}>
        <img src={backAsset} alt="BACK" />
      </button>
      <div className="status-icons">
        <img className="status-email" src={emailAsset} alt="Email" onClick={onEmailClick} />
        <img src={batteryAsset} alt="" />
        <img src={wifiAsset} alt="" />
        <img className="item-list" src={itemListAsset} alt="ITEM LIST" />
      </div>
    </>
  );
}

function SideNav({ active, onNavigate }: { active: Screen; onNavigate: (screen: Screen) => void }) {
  return (
    <nav className="side-nav animate-fade-in-up delay-300" aria-label="委託導覽">
      {navItems.map((item, i) => (
        <button
          className={`${active === item.screen ? "is-current" : ""} animate-fade-in-scale gpu-accelerate`}
          style={{ animationDelay: `${0.4 + i * 0.1}s` }}
          key={item.screen}
          type="button"
          onClick={() => onNavigate(item.screen)}
        >
          {active === item.screen && item.screen === "projects" ? <span aria-hidden="true" className="nav-play" /> : null}
          {item.label}
        </button>
      ))}
    </nav>
  );
}

function createGyroStyle(album: { themeColor: string }, tilt: { x: number; y: number }) {
  return {
    "--tilt-x": `${tilt.x}deg`,
    "--tilt-y": `${tilt.y}deg`,
    "--shift-x": `${tilt.y * 4.35}px`,
    "--shift-y": `${tilt.x * -4.35}px`,
    "--album-color": album.themeColor,
  } as CSSProperties;
}

function CdGyroDisplay({ className, albumKey = "portrait" }: { className: string; albumKey?: AlbumKey }) {
  const album = albums[albumKey];
  const { tilt, setTilt, resetTilt } = useCdTilt();
  const style = createGyroStyle(album, tilt);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const hitPad = Number.parseFloat(getComputedStyle(event.currentTarget).getPropertyValue("--gyro-hit-pad")) || 0;
    const expandedLeft = rect.left - hitPad;
    const expandedTop = rect.top - hitPad;
    const expandedWidth = rect.width + hitPad * 2;
    const expandedHeight = rect.height + hitPad * 2;
    const x = (event.clientX - expandedLeft) / expandedWidth - 0.5;
    const y = (event.clientY - expandedTop) / expandedHeight - 0.5;
    setTilt({
      x: Math.max(-21, Math.min(21, y * -42)),
      y: Math.max(-21, Math.min(21, x * 42)),
    });
  };

  return (
    <div
      className={`cd-gyro-display ${className}`}
      style={style}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      aria-label={`${album.title} CD 收藏盒`}
    >
      <div className="cdg-tilt-shell">
        <img className="cdg-layer cdg-disc-base" src={cdDiscBaseAsset} alt="" />
        <img className="cdg-layer cdg-disc-laser" src={cdDiscLaserAsset} alt="" />
        <img className="cdg-layer cdg-case-base" src={cdCaseBaseAsset} alt="" />
        <img className="cdg-layer cdg-outside-color" src={cdCaseOutsideColorAsset} alt="" />
        <img className="cdg-layer cdg-outside-lin" src={cdCaseOutsideLinAsset} alt="" />
        <img className="cdg-layer cdg-cover" src={album.cover} alt={album.title} />
        <img className="cdg-layer cdg-case-shell" src={cdCaseShellAsset} alt="" />
      </div>
    </div>
  );
}

function BrandTitle({ variant = "" }: { variant?: string }) {
  const [sparkles, setSparkles] = useState<Array<{ id: number; x: number; y: number; size: number }>>([]);
  const [starHidden, setStarHidden] = useState(false);
  const timerRef = useRef<NodeJS.Timeout>();
  const reappearTimerRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    let count = 0;
    const MAX_SPARKLES = 8;
    const INTERVAL = 3750;

    const addSparkle = () => {
      if (count >= MAX_SPARKLES) {
        count = 0;
        return;
      }

      const id = Date.now();
      setSparkles((prev) => {
        const active = prev.filter((s) => Date.now() - s.id < 1500);
        if (active.length >= 2) return prev;

        return [
          ...active,
          {
            id,
            x: Math.random() * 400 - 50,
            y: Math.random() * 200 - 50,
            size: 40 + Math.random() * 40,
          },
        ];
      });

      count++;
      setTimeout(() => setSparkles((prev) => prev.filter((s) => s.id !== id)), 1500);
    };

    timerRef.current = setInterval(addSparkle, INTERVAL);
    return () => {
      clearInterval(timerRef.current);
      if (reappearTimerRef.current) clearTimeout(reappearTimerRef.current);
    };
  }, []);

  const handleStarClick = () => {
    setStarHidden(true);

    // 3 秒後重新出現
    reappearTimerRef.current = setTimeout(() => {
      setStarHidden(false);
    }, 3000);
  };

  return (
    <>
      <h1 className={`brand-title ${variant} animate-fade-in-scale gpu-accelerate`}>三伏鳴</h1>
      <img
        className={`star star-title animate-pulse gpu-accelerate ${starHidden ? 'fade-out' : 'reappear'}`}
        src={starLargeAsset}
        alt=""
        onClick={handleStarClick}
        style={{ display: starHidden ? 'none' : 'block' }}
      />
      {sparkles.map((s) => (
        <img
          key={s.id}
          className="title-sparkle sparkle gpu-accelerate"
          src={starLargeAsset}
          alt=""
          style={{
            left: `${76 + s.x}px`,
            top: `${86 + s.y}px`,
            width: `${s.size}px`,
            height: `${s.size}px`,
          }}
        />
      ))}
    </>
  );
}

function HomeScreen() {
  return (
    <>
      <div className="guide-circle home-circle-large" />
      <div className="guide-circle home-circle-small" />
      <div className="guide-line guide-line-title" />

      <section className="home-left" aria-label="首頁資訊">
        <BrandTitle />
        <img className="home-signature animate-fade-in-up delay-300" src={signatureAsset} alt="Sanfumeee signature" />
        <p className="brand-ghost home-ghost animate-fade-in-up delay-400">SANFUMEEE</p>

        <section className="tags-panel animate-fade-in-up delay-500" aria-label="作品標籤">
          <h2>作品標籤 <span>TAGS</span></h2>
          <div className="tag-grid">
            {tags.map((tag, i) => (
              <span key={tag} className="animate-fade-in-scale" style={{ animationDelay: `${0.6 + i * 0.05}s` }}>
                {tag}
              </span>
            ))}
          </div>
        </section>

        <section className="recent-panel animate-fade-in-up delay-700" aria-label="最近活動">
          <h2>最近活動</h2>
          <img className="recent-badge animate-pulse" src={dataBadgeAsset} alt="期間限定" />
          <div className="recent-box" />
        </section>
      </section>

      <section className="home-art" aria-label="作品展示">
        <CdGyroDisplay className="home-cd-display animate-fade-in-scale delay-400" albumKey="portrait" />
        <div className="home-cd-stickers" aria-hidden="true">
          <img className="home-cd-commission-mark animate-fade-in-up delay-600" src={commissionAsset} alt="" />
        </div>
        <div className="carousel-ui" aria-hidden="true">
          <span />
          <strong />
          <i />
          <i />
          <i />
          <i />
          <span />
        </div>
      </section>
    </>
  );
}

function ProjectsScreen() {
  return (
    <>
      <div className="glow glow-left" />
      <div className="glow projects-glow-top" />
      <div className="glow glow-right" />
      <div className="guide-circle projects-circle-large" />
      <div className="guide-circle projects-circle-small" />
      <div className="guide-line projects-guide-line" />

      <section className="projects-left" aria-label="委託項目展示">
        <h1 className="projects-vertical-title">
          <span>三</span>
          <span>伏</span>
          <span>鳴</span>
        </h1>
        <img className="projects-star" src={starLargeAsset} alt="" />
        <CdGyroDisplay className="projects-cd-display" albumKey="bustup" />
        <div className="project-placeholders" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
      </section>

      <section className="projects-board" aria-label="委託項目">
        <header className="section-heading projects-heading">
          <h2>委託項目</h2>
          <p>COMMISSION PROJECTS</p>
        </header>
        <div className="heading-rule" />
        <span className="heading-star-left" aria-hidden="true">✦</span>
        <span className="heading-star-right" aria-hidden="true">✦</span>

        <button className="slide-arrow slide-left" type="button" aria-label="上一頁" />
        <div className="project-card-row">
          {projectCards.map((card) => (
            <article className="project-card" key={card.title}>
              <small>{card.eyebrow}</small>
              <h3>{card.title}</h3>
              <div className="project-card-body">
                {card.body.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              <div className="project-card-foot">
                {card.foot.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              <div className="project-tags">
                {card.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
        <button className="slide-arrow slide-right" type="button" aria-label="下一頁" />
        <div className="pager-dots" aria-hidden="true">
          <strong />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
      </section>
    </>
  );
}

function ProcessScreen() {
  const [showDownCue, setShowDownCue] = useState(false);
  const trackListRef = useRef<HTMLDivElement>(null);

  const checkScroll = () => {
    const list = trackListRef.current;
    if (!list) return;

    const isOverflowing = list.scrollHeight > list.clientHeight;
    const isAtBottom = Math.abs(list.scrollHeight - list.clientHeight - list.scrollTop) < 5;

    setShowDownCue(isOverflowing && !isAtBottom);
  };

  useEffect(() => {
    const list = trackListRef.current;
    if (!list) return;

    checkScroll();
    list.addEventListener('scroll', checkScroll);
    window.addEventListener('resize', checkScroll);

    return () => {
      list.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, []);

  return (
    <>
      <div className="glow glow-left" />
      <div className="glow process-glow-top" />
      <div className="glow glow-right" />
      <div className="guide-circle process-circle-large" />
      <div className="guide-circle process-circle-small" />
      <div className="guide-line guide-line-title" />
      <div className="guide-line process-guide-line" />
      <p className="brand-ghost process-ghost">SANFUMEEE</p>

      <section className="process-left" aria-label="委託作品展示">
        <BrandTitle />
        <img className="process-signature" src={signatureAsset} alt="Sanfumeee signature" />
        <CdGyroDisplay className="process-cd-display" albumKey="fullbody" />
        <img className="process-commission-mark" src={commissionAsset} alt="COMMISSION ART WORKS" />
        <div className="notice-card" aria-label="委託注意事項">
          {notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>
      </section>

      <section className="process-board" aria-label="委託流程">
        <header className="process-heading">
          <div>
            <h2>委託流程</h2>
            <p>COMMISSION PROCESS</p>
          </div>
          <aside>
            <span>感謝支持，為確保雙方權益與創作品質，</span>
            <span>請詳閱以下委託流程內容。</span>
          </aside>
        </header>
        <div className="timeline" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="track-list" ref={trackListRef}>
          {processItems.map((item) => (
            <article className="track-card" key={item.index}>
              <div className="track-index">
                <strong>{item.index}</strong>
                <span>TRACK</span>
                <small>{item.label}</small>
              </div>
              <div className="track-copy">
                {item.body.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                {item.note ? <em>{item.note}</em> : null}
              </div>
            </article>
          ))}
        </div>
        {showDownCue && <span className="down-cue process-down-cue" aria-hidden="true" />}
        <img className="star star-process-one" src={starSmallAsset} alt="" />
        <img className="star star-process-two" src={starSmallAsset} alt="" />
      </section>
    </>
  );
}

function QaScreen() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [showDownCue, setShowDownCue] = useState(false);
  const faqPanelRef = useRef<HTMLDivElement>(null);

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const checkScroll = () => {
    const panel = faqPanelRef.current;
    if (!panel) return;

    // 檢查內容是否超出可視區域
    const isOverflowing = panel.scrollHeight > panel.clientHeight;
    // 檢查是否已滾動到底部
    const isAtBottom = Math.abs(panel.scrollHeight - panel.clientHeight - panel.scrollTop) < 5;

    setShowDownCue(isOverflowing && !isAtBottom);
  };

  useEffect(() => {
    checkScroll();
  }, [openIndex]);

  useEffect(() => {
    const panel = faqPanelRef.current;
    if (!panel) return;

    checkScroll();
    panel.addEventListener('scroll', checkScroll);
    window.addEventListener('resize', checkScroll);

    return () => {
      panel.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, []);

  return (
    <>
      <div className="glow glow-left" />
      <div className="glow qa-glow-top" />
      <div className="glow glow-right" />
      <div className="guide-circle qa-circle-large" />
      <div className="guide-circle qa-circle-small" />
      <div className="guide-line qa-guide-line" />
      <p className="brand-ghost qa-ghost">SANFUMEEE</p>

      <section className="qa-left" aria-label="委託作品展示">
        <BrandTitle />
        <img className="qa-signature" src={signatureAsset} alt="Sanfumeee signature" />
        <CdGyroDisplay className="qa-cd-display" albumKey="dream" />
        <img className="qa-commission-mark" src={commissionAsset} alt="COMMISSION ART WORKS" />
      </section>

      <section className="qa-board" aria-label="常見問題">
        <header className="qa-heading">
          <h2>Q&amp;A</h2>
          <span aria-hidden="true">Q&amp;A</span>
        </header>
        <div className="qa-rule" />
        <div className="faq-panel" ref={faqPanelRef}>
          {faqItems.map((item, index) => (
            <article className={openIndex === index ? "faq-row faq-row-open" : "faq-row"} key={item.question}>
              <button
                className="faq-question"
                type="button"
                onClick={() => toggleFaq(index)}
                aria-expanded={openIndex === index}
              >
                <p>Q. {item.question}</p>
                <strong aria-hidden="true">+</strong>
              </button>
              {openIndex === index && item.answer ? <p className="faq-answer">A. {item.answer}</p> : null}
            </article>
          ))}
        </div>
        {showDownCue && <span className="down-cue qa-down-cue" aria-hidden="true" />}
      </section>
    </>
  );
}

function CommissionScreen() {
  const [isCenterScrolling, setIsCenterScrolling] = useState(false);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) window.clearTimeout(scrollTimeoutRef.current);
    };
  }, []);

  const handleCenterScroll = () => {
    setIsCenterScrolling(true);
    if (scrollTimeoutRef.current) window.clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = window.setTimeout(() => setIsCenterScrolling(false), 3000);
  };

  return (
    <>
      <div className="glow glow-left" />
      <div className="glow commission-glow-top" />
      <div className="glow glow-right" />
      <section className="commission-left" aria-label="委託單主視覺">
        <h1 className="commission-title">委託單</h1>
        <img className="commission-script" src={commissionAsset} alt="Commission" />
        <div className="commission-art-stage">
          <img className="commission-art-image" src="/assets/figma/figma-raw-1.png" alt="委託單示意插圖" />
          <img className="commission-rim commission-rim-left" src="/screw.png" alt="" aria-hidden="true" />
          <img className="commission-rim commission-rim-right" src="/screw.png" alt="" aria-hidden="true" />
          <img className="commission-rim commission-rim-bottom-left" src="/screw.png" alt="" aria-hidden="true" />
          <img className="commission-rim commission-rim-bottom-right" src="/screw.png" alt="" aria-hidden="true" />
        </div>
        <div className="commission-note-card">
          <h2>NOTE</h2>
          <p>委託申請送出後，會透過您選擇的聯絡方式與您聯繫，進行細節討論。</p>
          <p>商業用途、加急、多角色、差分、背景複雜度等需求，將於討論階段確認。</p>
          <p>若有任何問題，歡迎先至 Q&amp;A 頁面查看，或聯絡我詢問。</p>
        </div>
      </section>

      <section
        className={`commission-center${isCenterScrolling ? " is-scrolling" : ""}`}
        aria-label="委託單內容框架"
        onScroll={handleCenterScroll}
      >
        <article className="commission-step commission-step-01">
          <div className="commission-step-index">01</div>
          <div className="commission-step-label">
            <strong>基本資訊</strong>
            <span>CLIENT INFO</span>
          </div>
          <div className="commission-fields commission-fields-top">
            <label>
              <span className="commission-nickname-label">暱稱 / NICKNAME</span>
              <input type="text" placeholder="請填寫您的暱稱" readOnly />
            </label>
            <label>
              <span className="commission-contact-method-label">聯絡方式 / CONTACT METHOD</span>
              <div className="commission-contact-row" aria-hidden="true">
                <button type="button">Discord</button>
                <input type="text" placeholder="請填寫您的 DiscordID" readOnly />
              </div>
            </label>
          </div>
        </article>

        <article className="commission-step commission-step-02">
          <div className="commission-step-index">02</div>
          <div className="commission-step-label">
            <strong>委託項目</strong>
            <span>COMMISSION TYPE</span>
          </div>
          <div className="commission-card-row" aria-label="委託項目圖示">
            {commissionCards.map((card, index) => (
              <figure className="commission-card" key={card}>
                <img src={card} alt={`委託項目 ${index + 1}`} />
              </figure>
            ))}
          </div>
          <p className="commission-step-hint">＊點選上方選擇委託項目</p>
        </article>

        <article className="commission-step commission-step-03">
          <div className="commission-step-index">03</div>
          <div className="commission-step-label">
            <strong>需求描述</strong>
            <span>MISSION DETAILS</span>
          </div>
          <div className="commission-fields commission-fields-bottom">
            <label>
              <span className="commission-details-label">請詳細描述您的需求（角色設定、構圖、動作、表情、氛圍、用途、參考作品...等）</span>
              <textarea placeholder="越詳細越能幫助我理解您的需求！" readOnly rows={5} />
            </label>
            <span className="commission-counter">0/500</span>
          </div>
        </article>

        <article className="commission-step commission-step-04">
          <div className="commission-step-index">04</div>
          <div className="commission-step-spark" aria-hidden="true">✦</div>
          <div className="commission-step-label commission-step-label-reference">
            <strong>參考圖</strong>
            <span>REFERENCE</span>
          </div>
          <div className="commission-reference-box" aria-hidden="true">
            <strong>上傳參考圖</strong>
            <span>支援JPG/PNG，最多10張</span>
          </div>
          <p className="commission-reference-hint">＊提供參考圖能幫助我更準確理解您的需求！</p>
        </article>
      </section>

      <aside className="commission-summary" aria-label="申請摘要">
        <header>
          <h2>申請摘要</h2>
          <img className="commission-summary-accent" src={commissionSketchAsset} alt="" aria-hidden="true" />
        </header>
        <ul>
          {summaryRows.map((row) => (
            <li key={row}>
              <span className="commission-summary-label">✦ {row}</span>
              <em>未填寫</em>
            </li>
          ))}
        </ul>
        <div className="commission-summary-divider" />
        <h3>接下來會怎麼進行？</h3>
        <ol>
          {submitSteps.map((step, index) => (
            <li key={step}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <p>{step}</p>
            </li>
          ))}
        </ol>
        <button className="commission-submit" type="button">提交委託</button>
        <p className="commission-summary-foot">送出後即可開始討論您的專屬委託</p>
      </aside>
    </>
  );
}

function CurrentScreen({ screen }: { screen: Screen }) {
  if (screen === "projects") return <ProjectsScreen />;
  if (screen === "process") return <ProcessScreen />;
  if (screen === "qa") return <QaScreen />;
  if (screen === "commission") return <CommissionScreen />;
  return <HomeScreen />;
}

function BackgroundGlows() {
  const [particles, setParticles] = useState<BackgroundGlowParticle[]>([]);
  const particlesRef = useRef<BackgroundGlowParticle[]>([]);

  useEffect(() => {
    const removalTimeouts: number[] = [];

    const createParticle = () => {
      if (particlesRef.current.length >= BG_GLOW_MAX_VISIBLE) return;

      let nextParticle: BackgroundGlowParticle | null = null;

      for (let attempt = 0; attempt < 36; attempt++) {
        const maxSize = Math.round(
          BG_GLOW_MIN_SIZE + Math.pow(Math.random(), 1.7) * (BG_GLOW_MAX_SIZE - BG_GLOW_MIN_SIZE)
        );
        const candidate: BackgroundGlowParticle = {
          id: Date.now() + Math.random(),
          x: -150 + Math.random() * 430 - maxSize * 0.12,
          y: 430 + Math.random() * 190 - maxSize * 0.08,
          tx: 1200 + Math.random() * 680,  // 延伸到右上角
          ty: -620 - Math.random() * 350,   // 延伸到右上角
          duration: 14 + Math.random() * 6,  // 延長持續時間
          delay: Math.random() * 1.2,
          minSize: BG_GLOW_MIN_SIZE,
          maxSize,
        };

        if (!particlesRef.current.some((particle) => glowsOverlapOnPath(candidate, particle))) {
          nextParticle = candidate;
          break;
        }
      }

      if (!nextParticle) return;

      particlesRef.current = [...particlesRef.current, nextParticle];
      setParticles(particlesRef.current);

      const removalId = window.setTimeout(() => {
        particlesRef.current = particlesRef.current.filter((particle) => particle.id !== nextParticle?.id);
        setParticles(particlesRef.current);
      }, (nextParticle.duration + nextParticle.delay) * 1000);

      removalTimeouts.push(removalId);
    };

    for (let i = 0; i < 3; i++) {
      setTimeout(createParticle, i * 800);
    }

    const interval = setInterval(() => {
      if (Math.random() > 0.35) createParticle();
    }, 2200);

    return () => {
      clearInterval(interval);
      removalTimeouts.forEach((timeoutId) => window.clearTimeout(timeoutId));
      particlesRef.current = [];
    };
  }, []);

  return (
    <div className="bg-glow-container">
      {particles.map((p) => (
        <img
          key={p.id}
          className="bg-glow particle gpu-accelerate"
          src={glowAsset}
          alt=""
          style={{
            left: `${p.x}px`,
            top: `${p.y}px`,
            "--tx": `${p.tx}px`,
            "--ty": `${p.ty}px`,
            "--glow-max-size": `${p.maxSize}px`,
            "--glow-min-scale": `${p.minSize / p.maxSize}`,
            "--glow-rise-scale": `${(p.minSize + (p.maxSize - p.minSize) * 0.26) / p.maxSize}`,
            "--glow-cruise-scale": `${(p.minSize + (p.maxSize - p.minSize) * 0.48) / p.maxSize}`,
            "--glow-exit-scale": `${(p.minSize + (p.maxSize - p.minSize) * 0.74) / p.maxSize}`,
            "--duration": `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          } as CSSProperties}
        />
      ))}
    </div>
  );
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>(() => screenFromHash());
  const [stageScale, setStageScale] = useState<number>(() => getStageScale());
  const [emailModalOpen, setEmailModalOpen] = useState(false);

  useEffect(() => {
    const updateScale = () => setStageScale(getStageScale());

    updateScale();
    window.addEventListener("resize", updateScale);

    return () => window.removeEventListener("resize", updateScale);
  }, []);

  const navigate = (nextScreen: Screen) => {
    setScreen(nextScreen);
    const nextHash = nextScreen === "home" ? "" : `#${nextScreen}`;
    window.history.replaceState(null, "", `${window.location.pathname}${nextHash}`);
  };

  const stageStyle = { "--stage-scale": stageScale } as CSSProperties;

  return (
    <main className="portfolio-shell" aria-label="三伏鳴委託靜態網站">
      <div className="stage-viewport" style={stageStyle}>
        <section className={`figma-stage ${screen}-stage`}>
          <BackgroundGlows />
          <img className="base-window" src={homeAsset} alt="" />
          <StatusBar onBack={() => navigate("home")} onEmailClick={() => setEmailModalOpen(true)} />
          <CurrentScreen screen={screen} />
          {screen !== "commission" ? <SideNav active={screen} onNavigate={navigate} /> : null}
          {screen !== "commission" ? (
            <button className="order-button" type="button" onClick={() => navigate("commission")}>
              委託單
            </button>
          ) : null}
        </section>
      </div>

      {/* 信件彈窗 */}
      <EmailModal isOpen={emailModalOpen} onClose={() => setEmailModalOpen(false)} />
    </main>
  );
}
