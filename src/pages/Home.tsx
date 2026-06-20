import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import "../App.css";
import "../animations.css";
import backAsset from "../svg/wbe-BACK.svg";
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
import coverBustupAsset from "../imgur/02-01.png";
import coverFullbodyAsset from "../imgur/03.png";
import coverCoupleAsset from "../imgur/04.png";
import coverDreamAsset from "../imgur/05-01.png";
import coverChibiAsset from "../imgur/01-2.png";
import commissionAsset from "../svg/web-COMMISSION01.svg";
import commissionSketchAsset from "../svg/web-COMMISSION02.svg";
import emailAsset from "../svg/web-email.svg";
import redDotAnimation from "../jitter/act-red.json";
import batteryAnimation from "../jitter/bertty.json";
import commissionDotLottieUrl from "../jitter/commisssion.lottie?url";
import Lottie from "lottie-react";
import mailBgAsset from "../svg/web-mail-bg.svg";
import mailPanelAsset from "../svg/web-mail-bg02.svg";
import mailCloseAsset from "../svg/web-mail-close.svg";
import mailIconAsset from "../svg/web-mail-icon.svg";
import mailOpenAsset from "../svg/web-mail-open.svg";
import mailTalkPintAnimation from "../jitter/talk-pint.json";
import titleStarAnimation from "../jitter/star.json";
import homeAsset from "../svg/home.svg";
import itemListAsset from "../svg/web-ITEMLIST.svg";
import front05Asset from "../svg/wbe-front05.svg";
import signatureAsset from "../svg/wbe-name01.svg";
import front03Asset from "../svg/wbe-front03.svg";
import starLargeAsset from "../svg/wbe-star01.svg";
import glowAsset from "../svg/web-glow01.svg";
import starSmallAsset from "../svg/wbe-star02.svg";
import wifiAnimation from "../jitter/wifi.json";
import albumClickSoundAsset from "../sound/m06.MP3";
import navClickSoundAsset from "../sound/m03.MP3";
import navHoverSoundAsset from "../sound/m08.MP3";
import panelClickSoundAsset from "../sound/m10.MP3";
import menuClickSoundAsset from "../sound/m02.MP3";
import systemClickSoundAsset from "../sound/SeBatteryRateIn.wav";
import backgroundMusicAsset from "../sound/m01.MP3";

type Screen = "home" | "projects" | "process" | "qa" | "commission";
type AlbumKey = "portrait" | "bustup" | "fullbody" | "couple" | "dream" | "chibi";
type UtilityModalKind = "about" | "contact" | "settings";
type LanguageOption = "zh-TW" | "en" | "ja";

const STAGE_WIDTH = 1680;
const STAGE_HEIGHT = 720;
const BG_GLOW_MAX_VISIBLE = 6;
const BG_GLOW_MIN_SIZE = 280;
const BG_GLOW_PATH_SAMPLES = [0, 0.28, 0.56, 0.74, 1];
const REDUCED_MOTION_STORAGE_KEY = "sanfumeee-reduced-motion-v1";
const homeAlbumKeys: AlbumKey[] = ["portrait", "bustup", "fullbody", "couple", "dream", "chibi"];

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
  const safeDistance = (a.maxSize + b.maxSize) * 0.25;

  return BG_GLOW_PATH_SAMPLES.some((progress) => {
    const pointA = getGlowCenterAtProgress(a, progress);
    const pointB = getGlowCenterAtProgress(b, progress);
    return Math.hypot(pointA.x - pointB.x, pointA.y - pointB.y) < safeDistance;
  });
}

function getStageScale(): number {
  if (typeof window === "undefined") return 1;
  return Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT) * 0.88;
}

function getInitialReducedMotion(): boolean {
  if (typeof window === "undefined") return false;

  const savedPreference = window.localStorage.getItem(REDUCED_MOTION_STORAGE_KEY);
  if (savedPreference === "true") return true;
  if (savedPreference === "false") return false;

  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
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

const statusMenuItems: Array<{ label: string; modal: UtilityModalKind }> = [
  { label: "個人介紹", modal: "about" },
  { label: "聯絡方式", modal: "contact" },
  { label: "設定", modal: "settings" },
];

const languageOptions: Array<{ label: string; value: LanguageOption }> = [
  { label: "繁中", value: "zh-TW" },
  { label: "EN", value: "en" },
  { label: "JP", value: "ja" },
];

const albumCovers: Record<AlbumKey, string> = {
  portrait: coverPortraitAsset,
  bustup: coverBustupAsset,
  fullbody: coverFullbodyAsset,
  couple: coverCoupleAsset,
  dream: coverDreamAsset,
  chibi: coverChibiAsset,
};

type ProjectDetail = {
  albumKey: AlbumKey;
  gallery: AlbumKey[];
  commissionId: AlbumKey;
};

const projectDetails: ProjectDetail[] = [
  { albumKey: "portrait", gallery: ["portrait", "bustup", "dream", "chibi"], commissionId: "portrait" },
  { albumKey: "bustup", gallery: ["bustup", "portrait", "couple", "dream"], commissionId: "bustup" },
  { albumKey: "fullbody", gallery: ["fullbody", "portrait", "bustup", "couple"], commissionId: "fullbody" },
  { albumKey: "couple", gallery: ["couple", "fullbody", "dream", "portrait"], commissionId: "couple" },
  { albumKey: "chibi", gallery: ["chibi", "portrait", "bustup", "dream"], commissionId: "chibi" },
  { albumKey: "dream", gallery: ["dream", "couple", "portrait", "chibi"], commissionId: "dream" },
];

const albumCoverPreloadCache = new Map<string, Promise<void>>();

function preloadAlbumCover(src: string) {
  if (typeof window === "undefined") return Promise.resolve();

  const cached = albumCoverPreloadCache.get(src);
  if (cached) return cached;

  const image = new Image();
  image.decoding = "async";
  image.src = src;

  const preload = image.decode
    ? image.decode().catch(() => undefined)
    : new Promise<void>((resolve) => {
        image.onload = () => resolve();
        image.onerror = () => resolve();
      });

  albumCoverPreloadCache.set(src, preload);
  return preload;
}

function preloadAlbumCovers() {
  return Promise.all(Object.values(albumCovers).map((src) => preloadAlbumCover(src))).then(() => undefined);
}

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

type SoundKey = "albumClick" | "navHover" | "navClick" | "panelClick" | "menuClick" | "systemClick";
type SoundMap = Record<SoundKey, string>;
type SoundPlayers = Record<SoundKey, () => void>;
type SoundEntry = {
  audio: HTMLAudioElement;
  gain?: GainNode;
};

const soundAssets: SoundMap = {
  albumClick: albumClickSoundAsset,
  navHover: navHoverSoundAsset,
  navClick: navClickSoundAsset,
  panelClick: panelClickSoundAsset,
  menuClick: menuClickSoundAsset,
  systemClick: systemClickSoundAsset,
};

const soundVolumes: Record<SoundKey, number> = {
  albumClick: 1.8,
  navHover: 1.8,
  navClick: 1.8,
  panelClick: 1.8,
  menuClick: 0.6,
  systemClick: 0.6,
};

function useSoundEffects(enabled: boolean): SoundPlayers {
  const audioRefs = useRef<Partial<Record<SoundKey, SoundEntry>>>({});
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const entries = Object.entries(soundAssets) as Array<[SoundKey, string]>;
    audioRefs.current = entries.reduce<Partial<Record<SoundKey, SoundEntry>>>((acc, [key, src]) => {
      const audio = new Audio(src);
      audio.preload = "auto";
      audio.volume = Math.min(soundVolumes[key], 1);
      acc[key] = { audio };
      return acc;
    }, {});

    return () => {
      void audioContextRef.current?.close();
      audioContextRef.current = null;
    };
  }, []);

  const playSound = useCallback((key: SoundKey) => {
    if (!enabled) return;

    const entry = audioRefs.current[key];
    if (!entry) return;

    const { audio } = entry;

    if (soundVolumes[key] > 1 && !entry.gain) {
      audioContextRef.current ??= new AudioContext();
      const source = audioContextRef.current.createMediaElementSource(audio);
      const gain = audioContextRef.current.createGain();
      gain.gain.value = soundVolumes[key];
      source.connect(gain).connect(audioContextRef.current.destination);
      entry.gain = gain;
    }

    if (audioContextRef.current?.state === "suspended") {
      void audioContextRef.current.resume();
    }

    audio.currentTime = 0;
    void audio.play().catch(() => {
      // Browser autoplay policy can block sound before the first user gesture.
    });
  }, [enabled]);

  return {
    albumClick: useCallback(() => playSound("albumClick"), [playSound]),
    navHover: useCallback(() => playSound("navHover"), [playSound]),
    navClick: useCallback(() => playSound("navClick"), [playSound]),
    panelClick: useCallback(() => playSound("panelClick"), [playSound]),
    menuClick: useCallback(() => playSound("menuClick"), [playSound]),
    systemClick: useCallback(() => playSound("systemClick"), [playSound]),
  };
}

const tags = ["#頭像", "#半身", "#全身", "#Q版", "#雙人", "#夢向", "#盲盒", "#立繪", "#期間限定"];

const recentActivities = [
  { date: "06.20", title: "委託單開放填寫", meta: "FORM READY" },
  { date: "06.20", title: "近期排程整理中", meta: "SCHEDULE" },
  { date: "06.19", title: "新增期間限定項目", meta: "ITEM UPDATE" },
];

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
    body: ["單人角色", "全身站姿", "透明背景", "基礎角色設定"],
    foot: ["不包含:", "複雜場景", "多角色互動", "大型道具"],
    tags: ["#立繪", "#設定", "#差分"],
  },
  {
    eyebrow: "ILLUSTRATION",
    title: "全身插畫",
    body: ["單人角色", "完整構圖", "基礎場景"],
    foot: ["可加購:", "人物"],
    tags: ["#多人", "#動態"],
  },
  {
    eyebrow: "CHIBI",
    title: "Q版",
    body: ["單人Q版角色", "簡易動作", "簡易配件"],
    foot: ["不包含:", "複雜背景", "多角色", "表情包整套"],
    tags: ["#單人", "#動態", "#多人", "#表情包"],
  },
  {
    eyebrow: "SURPRISE",
    title: "驚喜包",
    body: ["根據當期內容為主"],
    note: "※ 驚喜包不提供大幅修改。",
    foot: ["不包含:", "指定構圖", "指定鏡頭", "多次修改", "商業授權"],
    tags: ["#盲盒", "#期間限定"],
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

const commissionCards = [
  { id: "portrait", image: card01Asset, label: "頭像" },
  { id: "bustup", image: card02Asset, label: "半身" },
  { id: "fullbody", image: card03Asset, label: "全身" },
  { id: "couple", image: card04Asset, label: "雙人" },
  { id: "dream", image: card05Asset, label: "夢向" },
  { id: "chibi", image: card06Asset, label: "Q版" },
] as const;

const submitSteps = ["收到您的申請後，我會盡快與您聯繫", "討論需求細節與報價", "確認後安排排程與付款流程", "依流程進行創作與交付"];

type CommissionFormState = {
  nickname: string;
  contactId: string;
  details: string;
};

type CommissionFieldName = keyof CommissionFormState | "commissionType";
type CommissionSubmitStatus = "idle" | "missing" | "copied" | "failed";

const COMMISSION_DRAFT_STORAGE_KEY = "sanfumeee-commission-draft-v1";
const commissionFieldScrollTarget: Record<CommissionFieldName, number> = {
  nickname: 0,
  contactId: 0,
  commissionType: 148,
  details: 596,
};

const emptyCommissionForm: CommissionFormState = {
  nickname: "",
  contactId: "",
  details: "",
};

function loadCommissionDraft(): { form: CommissionFormState; selectedCommissionType: string | null } | null {
  if (typeof window === "undefined") return null;

  try {
    const rawDraft = window.localStorage.getItem(COMMISSION_DRAFT_STORAGE_KEY);
    if (!rawDraft) return null;

    const draft = JSON.parse(rawDraft) as Partial<CommissionFormState & { selectedCommissionType: string | null }>;
    const selectedCommissionType =
      typeof draft.selectedCommissionType === "string" && commissionCards.some((card) => card.label === draft.selectedCommissionType)
        ? draft.selectedCommissionType
        : null;

    return {
      form: {
        nickname: typeof draft.nickname === "string" ? draft.nickname : "",
        contactId: typeof draft.contactId === "string" ? draft.contactId : "",
        details: typeof draft.details === "string" ? draft.details : "",
      },
      selectedCommissionType,
    };
  } catch {
    return null;
  }
}

function saveSelectedCommissionType(selectedCommissionType: string) {
  if (typeof window === "undefined") return;

  const currentDraft = loadCommissionDraft();

  try {
    window.localStorage.setItem(
      COMMISSION_DRAFT_STORAGE_KEY,
      JSON.stringify({
        ...(currentDraft?.form ?? emptyCommissionForm),
        selectedCommissionType,
      })
    );
  } catch {
    // Preselection is a shortcut only; the commission form remains usable without it.
  }
}

function formatSummaryValue(value: string, maxLength = 18) {
  const normalized = value.trim();
  if (!normalized) return "未填寫";
  return normalized.length > maxLength ? `${normalized.slice(0, maxLength)}...` : normalized;
}

function getMissingCommissionFields(form: CommissionFormState, selectedCommissionType: string | null): CommissionFieldName[] {
  const missingFields: CommissionFieldName[] = [];
  if (!form.nickname.trim()) missingFields.push("nickname");
  if (!form.contactId.trim()) missingFields.push("contactId");
  if (!selectedCommissionType) missingFields.push("commissionType");
  if (!form.details.trim()) missingFields.push("details");
  return missingFields;
}

function createCommissionSubmissionText(form: CommissionFormState, selectedCommissionType: string) {
  return [
    "【委託申請】",
    `暱稱：${form.nickname.trim()}`,
    `聯絡方式：Discord / ${form.contactId.trim()}`,
    `委託項目：${selectedCommissionType}`,
    "",
    "需求描述：",
    form.details.trim(),
    "",
    "參考圖：請於 Discord 對話中補充 JPG/PNG 參考圖。",
  ].join("\n");
}

async function copyTextToClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  textarea.style.top = "-9999px";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  try {
    if (!document.execCommand("copy")) {
      throw new Error("Copy command failed");
    }
  } finally {
    document.body.removeChild(textarea);
  }
}

const orderButtonParticles = [
  { x: 14, y: 18, size: 0.18, duration: 2.8, delay: 0.2, alpha: 0.8, originX: 120, originY: 40 },
  { x: 24, y: 76, size: 0.22, duration: 3.3, delay: 1.1, alpha: 0.65, originX: 140, originY: 20 },
  { x: 39, y: 14, size: 0.16, duration: 2.9, delay: 0.6, alpha: 0.75, originX: 130, originY: 0 },
  { x: 62, y: 82, size: 0.24, duration: 3.6, delay: 0.9, alpha: 0.7, originX: 80, originY: 130 },
  { x: 78, y: 12, size: 0.18, duration: 2.7, delay: 0.4, alpha: 0.72, originX: 50, originY: 0 },
  { x: 88, y: 68, size: 0.2, duration: 3.1, delay: 1.3, alpha: 0.68, originX: 40, originY: 130 },
  { x: 112, y: 26, size: 0.17, duration: 2.8, delay: 0.1, alpha: 0.8, originX: -10, originY: 20 },
  { x: 124, y: 78, size: 0.21, duration: 3.5, delay: 1.7, alpha: 0.62, originX: -20, originY: 120 },
] as const;

function EmailModal({
  isOpen,
  onClose,
  onToggleSound,
  hasUnreadEmail,
  onMarkRead,
  reducedMotionEnabled,
}: {
  isOpen: boolean;
  onClose: () => void;
  onToggleSound: () => void;
  hasUnreadEmail: boolean;
  onMarkRead: () => void;
  reducedMotionEnabled: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleHeaderClick = () => {
    onToggleSound();
    const willExpand = !isExpanded;
    if (willExpand) {
      onMarkRead();
    }
    setIsExpanded(willExpand);
  };

  if (!isOpen) return null;

  return (
    <div className="email-modal-overlay" onClick={onClose}>
      <div className="email-modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="email-modal-frame">
          <div className="email-modal-content-shell">
            <img className="email-modal-frame-bg" src={mailPanelAsset} alt="" aria-hidden="true" />

            <div className={`email-modal-card ${isExpanded ? "is-expanded" : ""}`}>
              <div className="email-modal-header-shell">
                <img className="email-modal-header-bg" src={mailBgAsset} alt="" aria-hidden="true" />
                <div className="email-modal-header-content">
                  <img className="email-modal-header-icon" src={mailIconAsset} alt="" aria-hidden="true" />
                  <span className="email-modal-header-copy">你有一封信未讀！</span>
                  <button type="button" className="email-modal-toggle" onClick={handleHeaderClick}>
                    <img
                      className="email-modal-toggle-icon"
                      src={isExpanded ? mailCloseAsset : mailOpenAsset}
                      alt={isExpanded ? "收起信件" : "展開信件"}
                    />
                  </button>
                  {hasUnreadEmail && (
                    <div className="email-message-unread-dot" aria-hidden="true">
                      <Lottie animationData={redDotAnimation} loop={!reducedMotionEnabled} autoplay={!reducedMotionEnabled} />
                    </div>
                  )}
                </div>
              </div>

              <div className="email-modal-body">
                <section className="email-modal-message email-modal-message-combined" aria-label="信件內容">
                  <div className="email-modal-message-row">
                    <div className="email-modal-message-bg">
                      <Lottie className="email-modal-lottie" animationData={mailTalkPintAnimation} loop={!reducedMotionEnabled} autoplay={!reducedMotionEnabled} />
                    </div>
                    <p className="email-modal-copy">
                      <span className="email-modal-copy-first">請記得閱讀注意事項/Q&amp;A</span>
                      <span className="email-modal-copy-second">有相關問題都能來信問^U^</span>
                    </p>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function UtilityModal({
  kind,
  onClose,
  soundEnabled,
  musicEnabled,
  reducedMotionEnabled,
  language,
  onToggleSound,
  onToggleMusic,
  onToggleReducedMotion,
  onLanguageChange,
  onPanelSound,
}: {
  kind: UtilityModalKind;
  onClose: () => void;
  soundEnabled: boolean;
  musicEnabled: boolean;
  reducedMotionEnabled: boolean;
  language: LanguageOption;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onToggleReducedMotion: () => void;
  onLanguageChange: (language: LanguageOption) => void;
  onPanelSound: () => void;
}) {
  const titleMap: Record<UtilityModalKind, { eyebrow: string; title: string }> = {
    about: { eyebrow: "PROFILE", title: "個人介紹" },
    contact: { eyebrow: "CONTACT", title: "聯絡方式" },
    settings: { eyebrow: "SYSTEM", title: "設定" },
  };

  const handleClose = () => {
    onPanelSound();
    onClose();
  };

  return (
    <div className="utility-modal-overlay" role="presentation" onClick={handleClose}>
      <article
        className={`utility-modal utility-modal-${kind}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="utility-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="utility-modal-close" type="button" aria-label="關閉彈窗" onClick={handleClose}>×</button>
        <small className="utility-modal-kicker">{titleMap[kind].eyebrow}</small>
        <h2 id="utility-modal-title">{titleMap[kind].title}</h2>

        {kind === "about" ? (
          <div className="utility-modal-body">
            <p>三伏鳴，主要承接角色插畫、頭像、半身、全身立繪、雙人互動與夢向相關委託。</p>
            <p>畫面偏好柔和光影、乾淨角色輪廓與帶有收藏感的氛圍表現。若你有明確角色設定、故事片段或想保留的情緒，我會協助整理成可執行的構圖方向。</p>
          </div>
        ) : null}

        {kind === "contact" ? (
          <div className="utility-modal-body">
            <dl className="utility-contact-list">
              <div>
                <dt>委託聯絡</dt>
                <dd>請先填寫右側「委託單」，送出後可將整理好的內容貼到 Discord 與我聯繫。</dd>
              </div>
              <div>
                <dt>詢問前建議</dt>
                <dd>可先準備角色參考圖、委託項目、用途、預算範圍與希望完成時間。</dd>
              </div>
            </dl>
          </div>
        ) : null}

        {kind === "settings" ? (
          <div className="utility-modal-body utility-settings">
            <div className="settings-row">
              <div>
                <strong>音效</strong>
                <span>{soundEnabled ? "介面點擊音開啟" : "介面點擊音關閉"}</span>
              </div>
              <button
                className={`settings-toggle${soundEnabled ? " is-on" : ""}`}
                type="button"
                aria-pressed={soundEnabled}
                onClick={onToggleSound}
              >
                <span>{soundEnabled ? "ON" : "OFF"}</span>
              </button>
            </div>
            <div className="settings-row">
              <div>
                <strong>背景音樂</strong>
                <span>{musicEnabled ? "背景音樂播放中" : "背景音樂暫停"}</span>
              </div>
              <button
                className={`settings-toggle${musicEnabled ? " is-on" : ""}`}
                type="button"
                aria-pressed={musicEnabled}
                onClick={() => {
                  onPanelSound();
                  onToggleMusic();
                }}
              >
                <span>{musicEnabled ? "ON" : "OFF"}</span>
              </button>
            </div>
            <div className="settings-row">
              <div>
                <strong>減少動效</strong>
                <span>{reducedMotionEnabled ? "停用背景粒子與循環動畫" : "保留完整動態效果"}</span>
              </div>
              <button
                className={`settings-toggle${reducedMotionEnabled ? " is-on" : ""}`}
                type="button"
                aria-pressed={reducedMotionEnabled}
                onClick={() => {
                  onPanelSound();
                  onToggleReducedMotion();
                }}
              >
                <span>{reducedMotionEnabled ? "ON" : "OFF"}</span>
              </button>
            </div>
            <div className="settings-language">
              <strong>語言</strong>
              <div className="language-options" role="group" aria-label="語言設定">
                {languageOptions.map((option) => (
                  <button
                    className={language === option.value ? "is-current" : ""}
                    type="button"
                    key={option.value}
                    aria-pressed={language === option.value}
                    onClick={() => {
                      onPanelSound();
                      onLanguageChange(option.value);
                    }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </article>
    </div>
  );
}

function StatusBar({
  onBack,
  onEmailClick,
  onOpenUtilityModal,
  onBackSound,
  onPanelSound,
  onMenuClickSound,
  onSystemSound,
  hasUnreadEmail = false,
  reducedMotionEnabled,
}: {
  onBack: () => void;
  onEmailClick: () => void;
  onOpenUtilityModal: (kind: UtilityModalKind) => void;
  onBackSound: () => void;
  onPanelSound: () => void;
  onMenuClickSound: () => void;
  onSystemSound: () => void;
  hasUnreadEmail?: boolean;
  reducedMotionEnabled: boolean;
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleDocumentMouseDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    const handleDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleDocumentMouseDown);
    document.addEventListener("keydown", handleDocumentKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleDocumentMouseDown);
      document.removeEventListener("keydown", handleDocumentKeyDown);
    };
  }, [isMenuOpen]);

  const handleMenuSelect = (kind: UtilityModalKind) => {
    onMenuClickSound();
    onOpenUtilityModal(kind);
    setIsMenuOpen(false);
  };

  const handleMenuToggle = () => {
    onMenuClickSound();
    setIsMenuOpen((current) => !current);
  };

  return (
    <>
      <button
        className="status-back-button"
        type="button"
        onClick={() => {
          onBackSound();
          onBack();
        }}
      >
        <img src={backAsset} alt="BACK" />
      </button>
      <div className="status-icons">
        <button
          className="status-email-button"
          type="button"
          onClick={() => {
            onSystemSound();
            onEmailClick();
          }}
          aria-label="打開信件"
        >
          <img className={`status-email${hasUnreadEmail ? " has-unread" : ""}`} src={emailAsset} alt="" aria-hidden="true" />
          {hasUnreadEmail && (
            <div className="email-unread-dot">
              <Lottie animationData={redDotAnimation} loop={!reducedMotionEnabled} autoplay={!reducedMotionEnabled} />
            </div>
          )}
        </button>
        <button className="status-icon-button status-battery-button" type="button" onClick={onSystemSound} aria-label="Battery status">
          <Lottie className="status-lottie-icon status-battery-lottie" animationData={batteryAnimation} loop={!reducedMotionEnabled} autoplay={!reducedMotionEnabled} aria-hidden="true" />
        </button>
        <button className="status-icon-button status-wifi-button" type="button" onClick={onSystemSound} aria-label="Wi-Fi status">
          <Lottie className="status-lottie-icon status-wifi-lottie" animationData={wifiAnimation} loop={!reducedMotionEnabled} autoplay={!reducedMotionEnabled} aria-hidden="true" />
        </button>
        <div className={`status-menu${isMenuOpen ? " is-open" : ""}`} ref={menuRef}>
          <button
            className="status-menu-trigger"
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls="status-menu-panel"
            onClick={handleMenuToggle}
          >
            <img className="status-menu-trigger-art" src={itemListAsset} alt="ITEM LIST" />
            <span className="status-menu-trigger-glow" aria-hidden="true" />
          </button>
          {isMenuOpen ? (
            <div className="status-menu-panel" id="status-menu-panel" role="menu">
              {statusMenuItems.map((item) => (
                <button
                  key={item.modal}
                  type="button"
                  role="menuitem"
                  onPointerEnter={onPanelSound}
                  onClick={() => handleMenuSelect(item.modal)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}

function SideNav({
  active,
  onNavigate,
  onHoverSound,
  onClickSound,
}: {
  active: Screen;
  onNavigate: (screen: Screen) => void;
  onHoverSound: () => void;
  onClickSound: () => void;
}) {
  return (
    <nav className="side-nav animate-fade-in-up delay-300" aria-label="委託導覽">
      {navItems.map((item, i) => (
        <button
          className={`${active === item.screen ? "is-current" : ""} animate-fade-in-scale gpu-accelerate`}
          style={{ animationDelay: `${0.4 + i * 0.1}s` }}
          key={item.screen}
          type="button"
          onPointerEnter={onHoverSound}
          onClick={() => {
            onClickSound();
            onNavigate(item.screen);
          }}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}

async function loadDotLottieAnimation(url: string): Promise<object> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to load dotLottie: ${response.status}`);

  const bytes = new Uint8Array(await response.arrayBuffer());
  let offset = 0;

  while (offset + 30 <= bytes.length) {
    const signature =
      bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24);
    if (signature !== 0x04034b50) break;

    const compression = bytes[offset + 8] | (bytes[offset + 9] << 8);
    const compressedSize =
      bytes[offset + 18] |
      (bytes[offset + 19] << 8) |
      (bytes[offset + 20] << 16) |
      (bytes[offset + 21] << 24);
    const fileNameLength = bytes[offset + 26] | (bytes[offset + 27] << 8);
    const extraLength = bytes[offset + 28] | (bytes[offset + 29] << 8);
    const nameStart = offset + 30;
    const dataStart = nameStart + fileNameLength + extraLength;
    const fileName = new TextDecoder().decode(bytes.slice(nameStart, nameStart + fileNameLength));
    const data = bytes.slice(dataStart, dataStart + compressedSize);

    if (fileName.endsWith(".json") && fileName !== "manifest.json") {
      const jsonBytes = compression === 8
        ? new Uint8Array(
            await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer(),
          )
        : data;
      return JSON.parse(new TextDecoder().decode(jsonBytes)) as object;
    }

    offset = dataStart + compressedSize;
  }

  throw new Error("dotLottie animation JSON not found");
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

function CdGyroDisplay({
  className,
  albumKey = "portrait",
  transitionKey,
  onDiscClickSound,
}: {
  className: string;
  albumKey?: AlbumKey;
  transitionKey?: number;
  onDiscClickSound?: () => void;
}) {
  const album = albums[albumKey];
  const cover = albumCovers[albumKey];
  const { tilt, setTilt, resetTilt } = useCdTilt();
  const style = createGyroStyle(album, tilt);
  const isTilting = Math.abs(tilt.x) > 0.01 || Math.abs(tilt.y) > 0.01;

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

  const handleSoundHit = () => {
    onDiscClickSound?.();
  };

  return (
    <div
      className={`cd-gyro-display ${className}${isTilting ? " is-tilting" : ""}${transitionKey ? " is-switching" : ""}`}
      style={style}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      aria-label={`${album.title} CD 收藏盒`}
    >
      <div className="cdg-tilt-shell">
        <img className="cdg-layer cdg-disc-base" src={cdDiscBaseAsset} alt="" />
        <img className="cdg-layer cdg-disc-laser" src={cdDiscLaserAsset} alt="" />
        <img className="cdg-layer cdg-disc-laser cdg-disc-laser-extra" src={cdDiscLaserAsset} alt="" />
        <img className="cdg-layer cdg-case-base" src={cdCaseBaseAsset} alt="" />
        <img className="cdg-layer cdg-outside-color" src={cdCaseOutsideColorAsset} alt="" />
        <img className="cdg-layer cdg-outside-lin" src={cdCaseOutsideLinAsset} alt="" />
        <img className="cdg-layer cdg-cover" src={cover} alt={album.title} loading="eager" decoding="sync" />
        <img className="cdg-layer cdg-case-shell" src={cdCaseShellAsset} alt="" />
      </div>
      <div className="cdg-sound-hitbox" aria-hidden="true" onPointerDown={handleSoundHit} />
    </div>
  );
}

function BrandTitle({ variant = "", reducedMotionEnabled = false }: { variant?: string; reducedMotionEnabled?: boolean }) {
  const [starHidden, setStarHidden] = useState(false);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reappearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
      if (reappearTimerRef.current) clearTimeout(reappearTimerRef.current);
    };
  }, []);

  const handleStarClick = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setStarHidden(true);

    // 3 秒後重新出現
    reappearTimerRef.current = setTimeout(() => {
      setStarHidden(false);
    }, 3000);
  };

  const handleStarHover = () => {
    if (starHidden) return;
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      handleStarClick();
    }, 260);
  };

  return (
    <>
      <h1 className={`brand-title ${variant} animate-fade-in-scale gpu-accelerate`}>三伏鳴</h1>
      <Lottie
        className={`star star-title animate-pulse gpu-accelerate ${starHidden ? "is-hidden" : "is-visible"}`}
        animationData={titleStarAnimation}
        loop={!reducedMotionEnabled}
        autoplay={!reducedMotionEnabled}
        aria-hidden="true"
        onClick={handleStarClick}
        onPointerEnter={handleStarHover}
      />
    </>
  );
}

function HomeScreen({
  onAlbumDiscClick,
  onTagHoverSound,
  onSlideSound,
  reducedMotionEnabled,
}: {
  onAlbumDiscClick: () => void;
  onTagHoverSound: () => void;
  onSlideSound: () => void;
  reducedMotionEnabled: boolean;
}) {
  const [albumIndex, setAlbumIndex] = useState(0);
  const [visibleAlbumIndex, setVisibleAlbumIndex] = useState(0);
  const [isAlbumChanging, setIsAlbumChanging] = useState(false);
  const [isAlbumVisible, setIsAlbumVisible] = useState(true);
  const [commissionAnimation, setCommissionAnimation] = useState<object | null>(null);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const albumTransitionIdRef = useRef(0);

  useEffect(() => {
    let mounted = true;

    void preloadAlbumCovers();

    void loadDotLottieAnimation(commissionDotLottieUrl)
      .then((animationData) => {
        if (mounted) setCommissionAnimation(animationData);
      })
      .catch(() => {
        if (mounted) setCommissionAnimation(null);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      albumTransitionIdRef.current += 1;
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
      if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
    };
  }, []);

  const changeAlbum = (nextIndex: number) => {
    if (nextIndex === albumIndex || isAlbumChanging) return;

    const nextAlbumKey = homeAlbumKeys[nextIndex];
    const nextCover = albumCovers[nextAlbumKey];
    const transitionId = albumTransitionIdRef.current + 1;
    albumTransitionIdRef.current = transitionId;
    onSlideSound();
    setAlbumIndex(nextIndex);
    setIsAlbumChanging(true);
    setIsAlbumVisible(false);

    transitionTimerRef.current = setTimeout(() => {
      void preloadAlbumCover(nextCover).then(() => {
        if (albumTransitionIdRef.current !== transitionId) return;
        setVisibleAlbumIndex(nextIndex);
        setIsAlbumVisible(true);
        fadeTimerRef.current = setTimeout(() => setIsAlbumChanging(false), 380);
      });
    }, 420);
  };

  const moveAlbum = (direction: -1 | 1) => {
    changeAlbum((albumIndex + direction + homeAlbumKeys.length) % homeAlbumKeys.length);
  };

  const visibleAlbumKey = homeAlbumKeys[visibleAlbumIndex];
  return (
    <>
      <div className="guide-circle home-circle-large" />
      <div className="guide-circle home-circle-small" />
      <div className="guide-line guide-line-title" />

      <section className="home-left" aria-label="首頁資訊">
        <BrandTitle reducedMotionEnabled={reducedMotionEnabled} />
        <img className="home-signature animate-fade-in-up delay-300" src={signatureAsset} alt="Sanfumeee signature" />
        <p className="brand-ghost home-ghost animate-fade-in-up delay-400">SANFUMEEE</p>

        <section className="tags-panel animate-fade-in-up delay-500" aria-label="作品標籤">
          <h2>作品標籤</h2>
          <div className="tag-grid">
            {tags.map((tag, i) => (
              <span
                key={tag}
                className="animate-fade-in-scale"
                style={{ animationDelay: `${0.6 + i * 0.05}s` }}
                onPointerEnter={onTagHoverSound}
              >
                {tag}
              </span>
            ))}
          </div>
        </section>

        <section className="recent-panel animate-fade-in-up delay-700" aria-label="最近活動">
          <h2>最近活動</h2>
          <div className="recent-box">
            {recentActivities.map((activity) => (
              <article className="recent-item" key={`${activity.date}-${activity.title}`}>
                <time>{activity.date}</time>
                <span>{activity.title}</span>
                <small>{activity.meta}</small>
              </article>
            ))}
          </div>
        </section>
      </section>

      <section className="home-art" aria-label="作品展示">
        <CdGyroDisplay
          className={`home-cd-display${isAlbumVisible ? "" : " is-album-hidden"}`}
          albumKey={visibleAlbumKey}
          transitionKey={visibleAlbumIndex}
          onDiscClickSound={onAlbumDiscClick}
        />
        <div className="home-cd-stickers" aria-hidden="true">
          {commissionAnimation ? (
            <Lottie
              className="home-cd-commission-mark animate-fade-in-up delay-600"
              animationData={commissionAnimation}
              loop={!reducedMotionEnabled}
              autoplay={!reducedMotionEnabled}
            />
          ) : null}
        </div>
        <div className="carousel-ui" aria-label="Album carousel">
          <button className="carousel-arrow carousel-arrow-prev" type="button" aria-label="Previous album" onClick={() => moveAlbum(-1)} />
          <div className="carousel-dots" role="tablist" aria-label="Albums">
            {homeAlbumKeys.map((key, index) => (
              <button
                key={key}
                className={index === albumIndex ? "is-active" : ""}
                type="button"
                role="tab"
                aria-selected={index === albumIndex}
                aria-label={`Show ${albums[key].label}`}
                onClick={() => changeAlbum(index)}
              />
            ))}
          </div>
          <button className="carousel-arrow carousel-arrow-next" type="button" aria-label="Next album" onClick={() => moveAlbum(1)} />
        </div>
      </section>
    </>
  );
}

function ProjectDetailModal({
  card,
  detail,
  onClose,
  onSelectCover,
  onRequestCommission,
}: {
  card: (typeof projectCards)[number];
  detail: ProjectDetail;
  onClose: () => void;
  onSelectCover: (albumKey: AlbumKey) => void;
  onRequestCommission: (commissionId: AlbumKey) => void;
}) {
  const commissionLabel = commissionCards.find((item) => item.id === detail.commissionId)?.label ?? card.title;

  return (
    <div className="project-detail-overlay" role="presentation" onClick={onClose}>
      <article className="project-detail-modal" role="dialog" aria-modal="true" aria-label={`${card.title} 委託詳情`} onClick={(event) => event.stopPropagation()}>
        <button className="project-detail-close" type="button" aria-label="關閉委託詳情" onClick={onClose}>×</button>
        <div className="project-detail-media">
          <img src={albumCovers[detail.albumKey]} alt="" aria-hidden="true" />
        </div>
        <div className="project-detail-copy">
          <small>{card.eyebrow}</small>
          <h3>{card.title}</h3>
          <div className="project-detail-columns">
            <section>
              <h4>適合內容</h4>
              {card.body.map((line) => <p key={line}>{line}</p>)}
            </section>
            <section>
              <h4>不包含 / 注意</h4>
              {card.foot.map((line) => <p key={line}>{line}</p>)}
            </section>
          </div>
          {card.note ? <p className="project-detail-note">{card.note}</p> : null}
          <div className="project-detail-gallery" aria-label="作品預覽縮圖">
            {detail.gallery.map((albumKey) => (
              <button type="button" key={albumKey} onClick={() => onSelectCover(albumKey)} aria-label={`預覽 ${albums[albumKey].label}`}>
                <img src={albumCovers[albumKey]} alt="" aria-hidden="true" />
              </button>
            ))}
          </div>
          <button className="project-detail-cta" type="button" onClick={() => onRequestCommission(detail.commissionId)}>
            我要委託這類
            <span>{commissionLabel}</span>
          </button>
        </div>
      </article>
    </div>
  );
}

function ProjectsScreen({
  onAlbumDiscClick,
  onRequestCommission,
}: {
  onAlbumDiscClick: () => void;
  onRequestCommission: (commissionId: AlbumKey) => void;
}) {
  const projectCardsRef = useRef<HTMLDivElement>(null);
  const projectDragRef = useRef<{ pointerId: number; startX: number; scrollLeft: number; didDrag: boolean } | null>(null);
  const suppressProjectClickRef = useRef(false);
  const [activeProjectPage, setActiveProjectPage] = useState(0);
  const [isProjectDragging, setIsProjectDragging] = useState(false);
  const [selectedProjectAlbum, setSelectedProjectAlbum] = useState<AlbumKey>("bustup");
  const [selectedProjectIndex, setSelectedProjectIndex] = useState(1);
  const [openProjectIndex, setOpenProjectIndex] = useState<number | null>(null);
  const cardsPerProjectPage = 3;
  const projectPageCount = Math.ceil(projectCards.length / cardsPerProjectPage);
  const selectedProjectDetail = projectDetails[selectedProjectIndex] ?? projectDetails[0];
  const openProjectCard = openProjectIndex == null ? null : projectCards[openProjectIndex];
  const openProjectDetail = openProjectIndex == null ? null : projectDetails[openProjectIndex];

  const updateProjectPageFromScroll = useCallback(() => {
    const row = projectCardsRef.current;
    if (!row) return;

    const maxScrollLeft = row.scrollWidth - row.clientWidth;
    const nextPage = maxScrollLeft <= 0 ? 0 : Math.round((row.scrollLeft / maxScrollLeft) * (projectPageCount - 1));
    setActiveProjectPage(nextPage);
  }, [projectPageCount]);

  const moveProjects = (direction: -1 | 1) => {
    const row = projectCardsRef.current;
    const firstCard = row?.querySelector<HTMLElement>(".project-card");
    if (!row || !firstCard) return;

    const gap = Number.parseFloat(getComputedStyle(row).columnGap || getComputedStyle(row).gap) || 0;
    const cardStep = firstCard.getBoundingClientRect().width + gap;
    row.scrollBy({ left: direction * cardStep, behavior: "smooth" });
  };

  const jumpProjects = (nextPageIndex: number) => {
    const row = projectCardsRef.current;
    if (!row) return;

    const maxScrollLeft = row.scrollWidth - row.clientWidth;
    const targetLeft = projectPageCount <= 1 ? 0 : (maxScrollLeft * nextPageIndex) / (projectPageCount - 1);
    row.scrollTo({ left: targetLeft, behavior: "smooth" });
  };

  const startProjectDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    if ((event.target as HTMLElement).closest(".project-card")) return;
    const row = event.currentTarget;
    projectDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      scrollLeft: row.scrollLeft,
      didDrag: false,
    };
    suppressProjectClickRef.current = false;
    setIsProjectDragging(true);
    row.setPointerCapture(event.pointerId);
  };

  const moveProjectDrag = (event: PointerEvent<HTMLDivElement>) => {
    const dragState = projectDragRef.current;
    if (!dragState || dragState.pointerId !== event.pointerId) return;

    event.preventDefault();
    if (Math.abs(event.clientX - dragState.startX) > 6) {
      dragState.didDrag = true;
      suppressProjectClickRef.current = true;
    }
    event.currentTarget.scrollLeft = dragState.scrollLeft - (event.clientX - dragState.startX);
  };

  const endProjectDrag = (event: PointerEvent<HTMLDivElement>) => {
    const dragState = projectDragRef.current;
    if (dragState?.pointerId === event.pointerId) {
      projectDragRef.current = null;
      setIsProjectDragging(false);
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      if (dragState.didDrag) {
        window.setTimeout(() => {
          suppressProjectClickRef.current = false;
        }, 0);
      }
    }
  };

  const showProjectDetail = (index: number) => {
    if (suppressProjectClickRef.current) return;
    const detail = projectDetails[index] ?? projectDetails[0];
    setSelectedProjectIndex(index);
    setSelectedProjectAlbum(detail.albumKey);
    setOpenProjectIndex(index);
    onAlbumDiscClick();
  };

  const selectProjectCover = (albumKey: AlbumKey) => {
    setSelectedProjectAlbum(albumKey);
    onAlbumDiscClick();
  };

  return (
    <>
      <div className="glow glow-left" />
      <div className="glow projects-glow-top" />
      <div className="glow glow-right" />
      <div className="guide-circle projects-circle-large" />
      <div className="guide-circle projects-circle-small" />
      <div className="guide-line projects-guide-line" />

      <section className="projects-left" aria-label="委託項目展示">
        <img className="projects-front-edge" src={front03Asset} alt="" aria-hidden="true" />
        <img className="projects-star" src={starLargeAsset} alt="" />
        <CdGyroDisplay className="projects-cd-display" albumKey={selectedProjectAlbum} onDiscClickSound={onAlbumDiscClick} />
        <div className="project-placeholders" aria-label="CD 封面預覽">
          {selectedProjectDetail.gallery.map((albumKey) => (
            <button
              className={`project-cover-thumb${selectedProjectAlbum === albumKey ? " is-active" : ""}`}
              key={albumKey}
              type="button"
              aria-label={`顯示 ${albums[albumKey].label} CD 封面`}
              aria-pressed={selectedProjectAlbum === albumKey}
              onClick={() => selectProjectCover(albumKey)}
            >
              <img src={albumCovers[albumKey]} alt="" aria-hidden="true" loading="eager" decoding="async" />
            </button>
          ))}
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

        <button className="slide-arrow slide-left" type="button" aria-label="上一頁" onClick={() => moveProjects(-1)} />
        <div
          ref={projectCardsRef}
          className={`project-card-row${isProjectDragging ? " is-dragging" : ""}`}
          onScroll={updateProjectPageFromScroll}
          onPointerDown={startProjectDrag}
          onPointerMove={moveProjectDrag}
          onPointerUp={endProjectDrag}
          onPointerCancel={endProjectDrag}
          onPointerLeave={endProjectDrag}
        >
          {projectCards.map((card, index) => (
            <button
              className={`project-card${selectedProjectIndex === index ? " is-active" : ""}`}
              key={card.title}
              type="button"
              aria-label={`查看 ${card.title} 詳情`}
              onClick={() => showProjectDetail(index)}
            >
              <small>{card.eyebrow}</small>
              <h3>{card.title}</h3>
              <div className="project-card-body">
                {card.body.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              {card.note ? <p className="project-card-note">{card.note}</p> : null}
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
            </button>
          ))}
        </div>
        <button className="slide-arrow slide-right" type="button" aria-label="下一頁" onClick={() => moveProjects(1)} />
        <div className="pager-dots" role="tablist" aria-label="委託項目卡片輪播">
          {Array.from({ length: projectPageCount }, (_, index) => (
            <button
              key={`project-page-${index + 1}`}
              className={index === activeProjectPage ? "is-active" : ""}
              type="button"
              role="tab"
              aria-selected={index === activeProjectPage}
              aria-label={`顯示第 ${index + 1} 組委託項目`}
              onClick={() => jumpProjects(index)}
            />
          ))}
        </div>
      </section>
      {openProjectCard && openProjectDetail ? (
        <ProjectDetailModal
          card={openProjectCard}
          detail={openProjectDetail}
          onClose={() => setOpenProjectIndex(null)}
          onSelectCover={selectProjectCover}
          onRequestCommission={onRequestCommission}
        />
      ) : null}
    </>
  );
}

function ProcessScreen({ onAlbumDiscClick, reducedMotionEnabled }: { onAlbumDiscClick: () => void; reducedMotionEnabled: boolean }) {
  const [showDownCue, setShowDownCue] = useState(false);
  const trackListRef = useRef<HTMLDivElement>(null);

  const checkScroll = useCallback(() => {
    const list = trackListRef.current;
    if (!list) return;

    const isOverflowing = list.scrollHeight > list.clientHeight;
    const isAtBottom = Math.abs(list.scrollHeight - list.clientHeight - list.scrollTop) < 5;

    setShowDownCue(isOverflowing && !isAtBottom);
  }, []);

  useEffect(() => {
    const list = trackListRef.current;
    if (!list) return;

    const frameId = window.requestAnimationFrame(checkScroll);
    list.addEventListener('scroll', checkScroll);
    window.addEventListener('resize', checkScroll);

    return () => {
      window.cancelAnimationFrame(frameId);
      list.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [checkScroll]);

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
        <BrandTitle reducedMotionEnabled={reducedMotionEnabled} />
        <img className="process-signature" src={signatureAsset} alt="Sanfumeee signature" />
        <CdGyroDisplay className="process-cd-display" albumKey="fullbody" onDiscClickSound={onAlbumDiscClick} />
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

function QaScreen({ onAlbumDiscClick, reducedMotionEnabled }: { onAlbumDiscClick: () => void; reducedMotionEnabled: boolean }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [showDownCue, setShowDownCue] = useState(false);
  const faqPanelRef = useRef<HTMLDivElement>(null);

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const checkScroll = useCallback(() => {
    const panel = faqPanelRef.current;
    if (!panel) return;

    // 檢查內容是否超出可視區域
    const isOverflowing = panel.scrollHeight > panel.clientHeight;
    // 檢查是否已滾動到底部
    const isAtBottom = Math.abs(panel.scrollHeight - panel.clientHeight - panel.scrollTop) < 5;

    setShowDownCue(isOverflowing && !isAtBottom);
  }, []);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(checkScroll);
    return () => window.cancelAnimationFrame(frameId);
  }, [checkScroll, openIndex]);

  useEffect(() => {
    const panel = faqPanelRef.current;
    if (!panel) return;

    const frameId = window.requestAnimationFrame(checkScroll);
    panel.addEventListener('scroll', checkScroll);
    window.addEventListener('resize', checkScroll);

    return () => {
      window.cancelAnimationFrame(frameId);
      panel.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [checkScroll]);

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
        <BrandTitle reducedMotionEnabled={reducedMotionEnabled} />
        <img className="qa-signature" src={signatureAsset} alt="Sanfumeee signature" />
        <CdGyroDisplay className="qa-cd-display" albumKey="dream" onDiscClickSound={onAlbumDiscClick} />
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
                aria-controls={`faq-answer-${index}`}
              >
                <p>Q. {item.question}</p>
                <strong aria-hidden="true">{openIndex === index ? "−" : "+"}</strong>
              </button>
              <div className="faq-answer" id={`faq-answer-${index}`} hidden={openIndex !== index}>
                <span>A.</span>
                <p>{item.answer}</p>
              </div>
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
  const [commissionForm, setCommissionForm] = useState<CommissionFormState>(() => loadCommissionDraft()?.form ?? emptyCommissionForm);
  const [selectedCommissionType, setSelectedCommissionType] = useState<string | null>(() => loadCommissionDraft()?.selectedCommissionType ?? null);
  const [missingFields, setMissingFields] = useState<CommissionFieldName[]>([]);
  const [submitStatus, setSubmitStatus] = useState<CommissionSubmitStatus>("idle");
  const commissionCenterRef = useRef<HTMLElement>(null);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) window.clearTimeout(scrollTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        COMMISSION_DRAFT_STORAGE_KEY,
        JSON.stringify({
          ...commissionForm,
          selectedCommissionType,
        })
      );
    } catch {
      // Draft persistence is a convenience only; form submission still works without it.
    }
  }, [commissionForm, selectedCommissionType]);

  const handleCenterScroll = () => {
    setIsCenterScrolling(true);
    if (scrollTimeoutRef.current) window.clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = window.setTimeout(() => setIsCenterScrolling(false), 3000);
  };

  const handleCommissionFieldChange = (field: "nickname" | "contactId" | "details", value: string) => {
    setSubmitStatus("idle");
    setMissingFields((current) => current.filter((missingField) => missingField !== field));
    setCommissionForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCommissionTypeChange = (label: string) => {
    setSubmitStatus("idle");
    setMissingFields((current) => current.filter((missingField) => missingField !== "commissionType"));
    setSelectedCommissionType(label);
  };

  const handleSubmitCommission = async () => {
    const nextMissingFields = getMissingCommissionFields(commissionForm, selectedCommissionType);
    setMissingFields(nextMissingFields);

    if (nextMissingFields.length > 0 || !selectedCommissionType) {
      setSubmitStatus("missing");
      commissionCenterRef.current?.scrollTo({
        top: commissionFieldScrollTarget[nextMissingFields[0] ?? "nickname"],
        behavior: "smooth",
      });
      return;
    }

    try {
      await copyTextToClipboard(createCommissionSubmissionText(commissionForm, selectedCommissionType));
      setSubmitStatus("copied");
    } catch {
      setSubmitStatus("failed");
    }
  };

  const hasMissingField = (field: CommissionFieldName) => missingFields.includes(field);
  const stepHasMissingField = (...fields: CommissionFieldName[]) => fields.some((field) => hasMissingField(field));
  const summaryItems = [
    { label: "委託項目", value: selectedCommissionType ?? "未填寫" },
    { label: "聯絡方式", value: commissionForm.contactId.trim() ? `Discord / ${formatSummaryValue(commissionForm.contactId, 12)}` : "未填寫" },
    { label: "需求描述", value: commissionForm.details.trim() ? `${commissionForm.details.trim().length}/500 字` : "未填寫" },
    { label: "參考圖", value: "可後續補圖" },
  ];
  const submitStatusText =
    submitStatus === "missing"
      ? "請先補齊必填欄位，再提交委託。"
      : submitStatus === "copied"
        ? "已複製委託內容，請貼到 Discord 與我聯繫。"
        : submitStatus === "failed"
          ? "無法自動複製，請手動複製表單內容。"
          : "送出後即可開始討論您的專屬委託";

  return (
    <>
      <div className="glow glow-left" />
      <div className="glow commission-glow-top" />
      <div className="glow glow-right" />
      <section className="commission-left" aria-label="委託單主視覺">
        <h1 className="commission-title">
          <img src={front05Asset} alt="委託單" />
        </h1>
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
        ref={commissionCenterRef}
        aria-label="委託單內容框架"
        onScroll={handleCenterScroll}
      >
        <article className={`commission-step commission-step-01${stepHasMissingField("nickname", "contactId") ? " has-missing-field" : ""}`}>
          <div className="commission-step-index">01</div>
          <div className="commission-step-label">
            <strong>基本資訊</strong>
            <span>CLIENT INFO</span>
          </div>
          <div className="commission-fields commission-fields-top">
            <label>
              <span className="commission-nickname-label">暱稱 / NICKNAME</span>
              <input
                type="text"
                placeholder="請填寫您的暱稱"
                value={commissionForm.nickname}
                required
                aria-invalid={hasMissingField("nickname")}
                onChange={(e) => handleCommissionFieldChange("nickname", e.target.value)}
              />
              {hasMissingField("nickname") ? <em className="commission-field-error">請填寫暱稱</em> : null}
            </label>
            <label>
              <span className="commission-contact-method-label">聯絡方式 / CONTACT METHOD</span>
              <div className="commission-contact-row">
                <button type="button">Discord</button>
                <input
                  type="text"
                  placeholder="請填寫您的 DiscordID"
                  value={commissionForm.contactId}
                  required
                  aria-invalid={hasMissingField("contactId")}
                  onChange={(e) => handleCommissionFieldChange("contactId", e.target.value)}
                />
              </div>
              {hasMissingField("contactId") ? <em className="commission-field-error">請填寫 Discord ID</em> : null}
            </label>
          </div>
        </article>

        <article className={`commission-step commission-step-02${hasMissingField("commissionType") ? " has-missing-field" : ""}`}>
          <div className="commission-step-index">02</div>
          <div className="commission-step-label">
            <strong>委託項目</strong>
            <span>COMMISSION TYPE</span>
          </div>
          <div className="commission-card-row" aria-label="委託項目圖示">
            {commissionCards.map((card) => (
              <label className="commission-card" key={card.id} htmlFor={`commission-card-${card.id}`}>
                <input
                  className="commission-card-input"
                  id={`commission-card-${card.id}`}
                  type="radio"
                  name="commissionType"
                  value={card.label}
                  checked={selectedCommissionType === card.label}
                  aria-invalid={hasMissingField("commissionType")}
                  onChange={() => handleCommissionTypeChange(card.label)}
                />
                <span className="commission-card-tile">
                  <span className="commission-card-indicator" aria-hidden="true" />
                  <img src={card.image} alt={card.label} />
                  <span className="commission-card-label">{card.label}</span>
                </span>
              </label>
            ))}
          </div>
          <p className="commission-step-hint">{hasMissingField("commissionType") ? "＊必填：請先選擇一個委託項目" : "＊點選上方選擇委託項目"}</p>
        </article>

        <article className={`commission-step commission-step-03${hasMissingField("details") ? " has-missing-field" : ""}`}>
          <div className="commission-step-index">03</div>
          <div className="commission-step-label">
            <strong>需求描述</strong>
            <span>MISSION DETAILS</span>
          </div>
          <div className="commission-fields commission-fields-bottom">
            <label>
              <span className="commission-details-label">
                請詳細描述您的需求
                <br />
                <span className="commission-details-subtext">（角色設定、構圖、動作、表情、氛圍、用途、參考作品...等）</span>
              </span>
              <textarea
                placeholder="越詳細越能幫助我理解您的需求！"
                rows={5}
                maxLength={500}
                value={commissionForm.details}
                required
                aria-invalid={hasMissingField("details")}
                onChange={(e) => handleCommissionFieldChange("details", e.target.value)}
              />
            </label>
            <span className="commission-counter">{commissionForm.details.length}/500</span>
            {hasMissingField("details") ? <em className="commission-field-error commission-details-error">請補上需求描述</em> : null}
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
        <div className="commission-scroll-space" aria-hidden="true" />
      </section>

      <aside className="commission-summary" aria-label="申請摘要">
        <header>
          <h2>申請摘要</h2>
          <img className="commission-summary-accent" src={commissionSketchAsset} alt="" aria-hidden="true" />
        </header>
        <ul>
          {summaryItems.map((item) => (
            <li key={item.label}>
              <span className="commission-summary-label">✦ {item.label}</span>
              <em>{item.value}</em>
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
        <button className="commission-submit" type="button" onClick={handleSubmitCommission}>提交委託</button>
        <p className={`commission-summary-foot commission-summary-foot-${submitStatus}`} role="status" aria-live="polite">{submitStatusText}</p>
      </aside>
    </>
  );
}

function CurrentScreen({
  screen,
  onAlbumDiscClick,
  onTagHoverSound,
  onSlideSound,
  onRequestCommission,
  reducedMotionEnabled,
}: {
  screen: Screen;
  onAlbumDiscClick: () => void;
  onTagHoverSound: () => void;
  onSlideSound: () => void;
  onRequestCommission: (commissionId: AlbumKey) => void;
  reducedMotionEnabled: boolean;
}) {
  if (screen === "projects") return <ProjectsScreen onAlbumDiscClick={onAlbumDiscClick} onRequestCommission={onRequestCommission} />;
  if (screen === "process") return <ProcessScreen onAlbumDiscClick={onAlbumDiscClick} reducedMotionEnabled={reducedMotionEnabled} />;
  if (screen === "qa") return <QaScreen onAlbumDiscClick={onAlbumDiscClick} reducedMotionEnabled={reducedMotionEnabled} />;
  if (screen === "commission") return <CommissionScreen />;
  return (
    <HomeScreen
      onAlbumDiscClick={onAlbumDiscClick}
      onTagHoverSound={onTagHoverSound}
      onSlideSound={onSlideSound}
      reducedMotionEnabled={reducedMotionEnabled}
    />
  );
}

function BackgroundGlows({ reducedMotionEnabled }: { reducedMotionEnabled: boolean }) {
  const [particles, setParticles] = useState<BackgroundGlowParticle[]>([]);
  const particlesRef = useRef<BackgroundGlowParticle[]>([]);

  useEffect(() => {
    if (reducedMotionEnabled) {
      particlesRef.current = [];
      return undefined;
    }

    const removalTimeouts: number[] = [];

    const createParticle = () => {
      if (particlesRef.current.length >= BG_GLOW_MAX_VISIBLE) return;

      let nextParticle: BackgroundGlowParticle | null = null;

      for (let attempt = 0; attempt < 36; attempt++) {
        // 決定粒子類型：70% 大粒子 (貼近螢幕), 30% 小粒子 (遠處)
        const isLargeParticle = Math.random() > 0.3;
        const maxSize = isLargeParticle
          ? Math.round(650 + Math.random() * 150)  // 650~800px
          : Math.round(280 + Math.random() * 120); // 280~400px

        // 速度與大小相關：大粒子慢 (10~15s), 小粒子快 (5~8s)
        const duration = isLargeParticle
          ? 10 + Math.random() * 5
          : 5 + Math.random() * 3;

        const candidate: BackgroundGlowParticle = {
          id: Date.now() + Math.random(),
          x: 50 + Math.random() * 200,  // 左邊 50~250px（避免超出左邊界）
          y: STAGE_HEIGHT - 200 + Math.random() * 100,  // 底部 520~620px（靠近底部）
          tx: STAGE_WIDTH - 300 - Math.random() * 200,  // 終點 1180~1380px（避免超出右邊界）
          ty: 100 + Math.random() * 100,  // 終點 100~200px（導覽欄下方）
          duration,
          delay: Math.random() * 0.9,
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
      if (Math.random() > 0.25) createParticle();
    }, 1800);

    return () => {
      clearInterval(interval);
      removalTimeouts.forEach((timeoutId) => window.clearTimeout(timeoutId));
      particlesRef.current = [];
    };
  }, [reducedMotionEnabled]);

  const visibleParticles = reducedMotionEnabled ? [] : particles;

  return (
    <div className="bg-glow-container">
      {visibleParticles.map((p) => (
        <div
          key={p.id}
          className="bg-glow"
          style={{
            width: `${p.maxSize}px`,
            height: `${p.maxSize}px`,
            left: `${p.x}px`,
            top: `${p.y}px`,
            opacity: 0,
            animation: `glowFloat ${p.duration}s linear ${p.delay}s forwards`,
            '--tx': `${p.tx - p.x}px`,
            '--ty': `${p.ty - p.y}px`,
          } as React.CSSProperties}
        >
          <img src={glowAsset} alt="" style={{ width: '100%', height: '100%' }} />
        </div>
      ))}
      <style>{`
        @keyframes glowFloat {
          0% {
            opacity: 0;
            transform: translate(0, 0) scale(0.4);
          }
          10% {
            opacity: 0.7;
            transform: translate(calc(var(--tx) * 0.1), calc(var(--ty) * 0.1)) scale(0.6);
          }
          25% {
            opacity: 0.85;
            transform: translate(calc(var(--tx) * 0.25), calc(var(--ty) * 0.25)) scale(0.9);
          }
          40% {
            opacity: 0.85;
            transform: translate(calc(var(--tx) * 0.4), calc(var(--ty) * 0.4)) scale(1.1);
          }
          55% {
            opacity: 0.85;
            transform: translate(calc(var(--tx) * 0.55), calc(var(--ty) * 0.55)) scale(1.0);
          }
          70% {
            opacity: 0.6;
            transform: translate(calc(var(--tx) * 0.7), calc(var(--ty) * 0.7)) scale(0.8);
          }
          85% {
            opacity: 0.3;
            transform: translate(calc(var(--tx) * 0.85), calc(var(--ty) * 0.85)) scale(0.6);
          }
          100% {
            opacity: 0;
            transform: translate(var(--tx), var(--ty)) scale(0.5);
          }
        }
      `}</style>
    </div>
  );
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>(() => screenFromHash());
  const [stageScale, setStageScale] = useState<number>(() => getStageScale());
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailRead, setEmailRead] = useState(false);
  const [utilityModal, setUtilityModal] = useState<UtilityModalKind | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [reducedMotionEnabled, setReducedMotionEnabled] = useState<boolean>(() => getInitialReducedMotion());
  const [language, setLanguage] = useState<LanguageOption>("zh-TW");
  const backgroundMusicRef = useRef<HTMLAudioElement | null>(null);
  const sounds = useSoundEffects(soundEnabled);

  useEffect(() => {
    const updateScale = () => setStageScale(getStageScale());

    updateScale();
    window.addEventListener("resize", updateScale);

    return () => window.removeEventListener("resize", updateScale);
  }, []);

  useEffect(() => {
    const blockDefault = (event: Event) => {
      event.preventDefault();
    };
    const blockRightMouse = (event: MouseEvent) => {
      if (event.button !== 2) return;
      event.preventDefault();
      event.stopPropagation();
    };

    document.addEventListener("contextmenu", blockDefault, true);
    document.addEventListener("dragstart", blockDefault, true);
    document.addEventListener("selectstart", blockDefault, true);
    document.addEventListener("auxclick", blockDefault, true);
    document.addEventListener("mousedown", blockRightMouse, true);
    document.addEventListener("mouseup", blockRightMouse, true);

    return () => {
      document.removeEventListener("contextmenu", blockDefault, true);
      document.removeEventListener("dragstart", blockDefault, true);
      document.removeEventListener("selectstart", blockDefault, true);
      document.removeEventListener("auxclick", blockDefault, true);
      document.removeEventListener("mousedown", blockRightMouse, true);
      document.removeEventListener("mouseup", blockRightMouse, true);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(REDUCED_MOTION_STORAGE_KEY, String(reducedMotionEnabled));
    } catch {
      // Reduced motion still works for the current session without persistence.
    }
  }, [reducedMotionEnabled]);

  useEffect(() => {
    if (!backgroundMusicRef.current) {
      const audio = new Audio(backgroundMusicAsset);
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 0.22;
      backgroundMusicRef.current = audio;
    }

    const audio = backgroundMusicRef.current;

    if (musicEnabled) {
      void audio.play().catch(() => {
        setMusicEnabled(false);
      });
    } else {
      audio.pause();
      audio.currentTime = 0;
    }

    return () => {
      audio.pause();
    };
  }, [musicEnabled]);

  const navigate = (nextScreen: Screen) => {
    setScreen(nextScreen);
    const nextHash = nextScreen === "home" ? "" : `#${nextScreen}`;
    window.history.replaceState(null, "", `${window.location.pathname}${nextHash}`);
  };

  const requestCommission = (commissionId: AlbumKey) => {
    const commissionLabel = commissionCards.find((card) => card.id === commissionId)?.label;
    if (commissionLabel) {
      saveSelectedCommissionType(commissionLabel);
    }
    sounds.navClick();
    navigate("commission");
  };

  const stageStyle = { "--stage-scale": stageScale } as CSSProperties;

  return (
    <main className="portfolio-shell" aria-label="三伏鳴委託靜態網站">
      <div className="stage-viewport" style={stageStyle}>
        <section className={`figma-stage ${screen}-stage${reducedMotionEnabled ? " is-reduced-motion" : ""}`}>
          <BackgroundGlows reducedMotionEnabled={reducedMotionEnabled} />
          <img className="base-window" src={homeAsset} alt="" />
          <StatusBar
            onBack={() => navigate("home")}
            onEmailClick={() => {
              setEmailModalOpen(true);
            }}
            onOpenUtilityModal={setUtilityModal}
            onBackSound={sounds.navClick}
            onPanelSound={sounds.panelClick}
            onMenuClickSound={sounds.menuClick}
            onSystemSound={sounds.systemClick}
            hasUnreadEmail={!emailRead}
            reducedMotionEnabled={reducedMotionEnabled}
          />
          <EmailModal
            key={emailModalOpen ? "email-open" : "email-closed"}
            isOpen={emailModalOpen}
            onClose={() => setEmailModalOpen(false)}
            onToggleSound={sounds.panelClick}
            hasUnreadEmail={!emailRead}
            onMarkRead={() => setEmailRead(true)}
            reducedMotionEnabled={reducedMotionEnabled}
          />
          {utilityModal ? (
            <UtilityModal
              kind={utilityModal}
              onClose={() => setUtilityModal(null)}
              soundEnabled={soundEnabled}
              musicEnabled={musicEnabled}
              reducedMotionEnabled={reducedMotionEnabled}
              language={language}
              onToggleSound={() => {
                sounds.panelClick();
                setSoundEnabled((current) => !current);
              }}
              onToggleMusic={() => setMusicEnabled((current) => !current)}
              onToggleReducedMotion={() => setReducedMotionEnabled((current) => !current)}
              onLanguageChange={setLanguage}
              onPanelSound={sounds.panelClick}
            />
          ) : null}
          <CurrentScreen
            screen={screen}
            onAlbumDiscClick={sounds.albumClick}
            onTagHoverSound={sounds.navHover}
            onSlideSound={sounds.panelClick}
            onRequestCommission={requestCommission}
            reducedMotionEnabled={reducedMotionEnabled}
          />
          {screen !== "commission" ? (
            <SideNav active={screen} onNavigate={navigate} onHoverSound={sounds.navHover} onClickSound={sounds.navClick} />
          ) : null}
          {screen !== "commission" ? (
            <button
              className="order-button"
              type="button"
              onPointerEnter={sounds.navHover}
              onClick={() => {
                sounds.navClick();
                navigate("commission");
              }}
            >
              <span className="spark" aria-hidden="true" />
              <span className="backdrop" aria-hidden="true" />
              <span className="order-button-text">委託單</span>
              <span className="particle-pen" aria-hidden="true">
                {orderButtonParticles.map((particle, index) => (
                  <span
                    className="particle"
                    key={`${particle.x}-${particle.y}-${index}`}
                    style={
                      {
                        "--x": particle.x,
                        "--y": particle.y,
                        "--size": particle.size,
                        "--duration": particle.duration,
                        "--delay": particle.delay,
                        "--alpha": particle.alpha,
                        "--origin-x": `${particle.originX}%`,
                        "--origin-y": `${particle.originY}%`,
                      } as CSSProperties
                    }
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2.5l1.65 5.35 5.35 1.65-4.25 3.3 1.52 5.2-4.27-3.14-4.25 3.14 1.5-5.2-4.23-3.3 5.33-1.65L12 2.5z" />
                    </svg>
                  </span>
                ))}
              </span>
            </button>
          ) : null}
        </section>
      </div>
    </main>
  );
}
