(() => {
  "use strict";

  const PLAYER_COLORS = ["#e76f51", "#2a9d8f", "#5777c4", "#9b5de5"];
  const DEFAULT_STARTING_CASH = 20000000;
  const DEFAULT_START_BONUS = 1000000;
  const DEFAULT_CASINO_MAX_BET = 1000000;
  const PRISON_PENALTY = 500000;
  const SAVE_KEY = "macau-property-dominion-save-v1";
  const ZOOM_KEY = "macau-property-game-zoom-v1";
  const SAVE_SCHEMA = 1;
  const SAVEABLE_PHASES = new Set(["ready", "finished", "decision", "casino", "prison", "mortgage", "auction", "trade-review"]);
  const CHARACTERS = [
    { id: "egret", name: "小白鷺", icon: "🐦" },
    { id: "lion", name: "舞獅仔", icon: "🦁" },
    { id: "panda", name: "熊貓仔", icon: "🐼" },
    { id: "tart", name: "葡撻仔", icon: "🥧" },
    { id: "captain", name: "小船長", icon: "⛵" },
    { id: "racer", name: "賽車手", icon: "🏎️" },
    { id: "fisher", name: "小漁夫", icon: "🎣" },
    { id: "lotus", name: "金蓮花", icon: "🪷" }
  ];

  const property = (name, group, color, price, rent, buildCost, houseFees) => ({ name, type: "property", group, color, price, rent, buildCost, houseFees });
  const TILES = [
    { name: "起點・關閘", type: "start", icon: "⛵" },
    property("青洲", "翠玉", "#43AA8B", 800000, 80000, 640000, [512000, 1024000, 2048000, 4096000]),
    property("台山", "翠玉", "#43AA8B", 1000000, 100000, 800000, [640000, 1280000, 2560000, 5120000]),
    property("祐漢", "翠玉", "#43AA8B", 1200000, 120000, 960000, [768000, 1536000, 3072000, 6144000]),
    { name: "時事卡", type: "event", icon: "📰" },
    { name: "朱古力娛樂場", type: "special", icon: "骰", casinoGame: "sicbo" },
    property("黑沙環", "紅寶", "#E85D75", 2000000, 200000, 1600000, [1280000, 2560000, 5120000, 10240000]),
    property("東方明珠", "紅寶", "#E85D75", 3500000, 350000, 2800000, [2240000, 4480000, 8960000, 17920000]),
    { name: "命運卡", type: "fortune", icon: "🔮" },
    property("筷子基", "紅寶", "#E85D75", 2500000, 250000, 2000000, [1600000, 3200000, 6400000, 12800000]),
    { name: "塞車", type: "delay", icon: "", skipTurns: 1, note: "暫停一回合" },
    property("三盞燈", "蔚藍", "#3A86C7", 1500000, 150000, 1200000, [960000, 1920000, 3840000, 7680000]),
    property("新橋", "蔚藍", "#3A86C7", 1200000, 120000, 960000, [768000, 1536000, 3072000, 6144000]),
    property("林茂塘", "蔚藍", "#3A86C7", 2500000, 250000, 2000000, [1600000, 3200000, 6400000, 12800000]),
    property("沙梨頭", "蔚藍", "#3A86C7", 1800000, 180000, 1440000, [1152000, 2304000, 4608000, 9216000]),
    { name: "M&M娛樂場", type: "special", icon: "輪", casinoGame: "roulette" },
    { name: "時事卡", type: "event", icon: "📰" },
    property("高士德", "紫霞", "#8D6CAB", 4000000, 400000, 3200000, [2560000, 5120000, 10240000, 20480000]),
    property("荷蘭園", "紫霞", "#8D6CAB", 2800000, 280000, 2240000, [1792000, 3584000, 7168000, 14336000]),
    property("水坑尾", "紫霞", "#8D6CAB", 2000000, 200000, 1600000, [1280000, 2560000, 5120000, 10240000]),
    { name: "入獄", type: "delay", icon: "⛓️", effect: "prison", note: "可擲兩骰求釋放；兩骰同點即可於下回合獲釋，三次失敗或主動付款須支付 HK$0.5M" },
    property("南灣", "珊瑚", "#F07C59", 3500000, 350000, 2800000, [2240000, 4480000, 8960000, 17920000]),
    property("新馬路", "珊瑚", "#F07C59", 2800000, 280000, 2240000, [1792000, 3584000, 7168000, 14336000]),
    property("新口岸", "珊瑚", "#F07C59", 2500000, 250000, 2000000, [1600000, 3200000, 6400000, 12800000]),
    property("皇朝", "珊瑚", "#F07C59", 3000000, 300000, 2400000, [1920000, 3840000, 7680000, 15360000]),
    { name: "辛勞娛樂場", type: "special", icon: "牌", casinoGame: "highcard" },
    property("西灣", "潟湖", "#00A6A6", 4000000, 400000, 3200000, [2560000, 5120000, 10240000, 20480000]),
    property("司打口", "潟湖", "#00A6A6", 1500000, 150000, 1200000, [960000, 1920000, 3840000, 7680000]),
    property("下環", "潟湖", "#00A6A6", 1000000, 100000, 800000, [640000, 1280000, 2560000, 5120000]),
    property("媽閣", "潟湖", "#00A6A6", 1500000, 150000, 1200000, [960000, 1920000, 3840000, 7680000]),
    { name: "輕軌", type: "delay", icon: "🚈", effect: "extraRoll", note: "可擲多一次骰子" },
    { name: "命運卡", type: "fortune", icon: "🔮" },
    property("花城區", "松綠", "#4D908E", 4000000, 400000, 3200000, [2560000, 5120000, 10240000, 20480000]),
    property("氹仔舊城區", "松綠", "#4D908E", 2800000, 280000, 2240000, [1792000, 3584000, 7168000, 14336000]),
    property("路氹城", "松綠", "#4D908E", 5000000, 500000, 4000000, [3200000, 6400000, 12800000, 25600000]),
    { name: "宇宙娛樂場", type: "special", icon: "百", casinoGame: "baccarat" },
    property("路環市區", "銀湖", "#577590", 1000000, 100000, 800000, [640000, 1280000, 2560000, 5120000]),
    property("石排灣", "銀湖", "#577590", 1200000, 120000, 960000, [768000, 1536000, 3072000, 6144000]),
    property("竹灣", "銀湖", "#577590", 5000000, 500000, 4000000, [3200000, 6400000, 12800000, 25600000]),
    property("黑沙", "銀湖", "#577590", 4000000, 400000, 3200000, [2560000, 5120000, 10240000, 20480000])
  ];

  const EVENTS = [
    { text: "新冠疫情突然反覆，防疫及停工造成損失。支付 HK$0.8M，並停留一回合。", amount: -800000, skipTurns: 1, skipSource: "疫情停工" },
    { text: "疫後旅遊全面復甦，旅客再次重臨。獲得 HK$0.8M。", amount: 800000 },
    { text: "博彩稅收超出預期，城市收益與居民共享。所有玩家各獲 HK$0.25M。", allPlayersAmount: 250000, tone: "positive", effectLabel: "全體 +HK$0.25M" },
    { text: "博彩收入突然下跌，市場轉淡。支付 HK$0.5M。", amount: -500000 },
    { text: "北區消費嘉年華帶旺社區。獲得 HK$0.3M，並前進兩格。", amount: 300000, moveForward: 2 },
    { text: "電子消費優惠推出，刺激本地消費。所有玩家各獲 HK$0.2M。", allPlayersAmount: 200000, tone: "positive", effectLabel: "全體 +HK$0.2M" },
    { text: "橫琴合作區帶來新商機。獲得 HK$0.3M，並隨機前往一幅地產。", amount: 300000, moveRandom: true, effectLabel: "隨機前往地產" },
    { text: "澳琴跨境政策便利化。獲得 HK$0.4M，並前進三格。", amount: 400000, moveForward: 3 },
    { text: "澳門房地產爆破：每間屋須支付 HK$0.25M，罰款不設上限。", perHousePenalty: 250000 },
    { text: "樓市交投突然回暖：每幅未抵押地產獲 HK$0.12M，獎金最高 HK$1.5M。", perPropertyReward: 120000, rewardCap: 1500000 },
    { text: "四厘利息補貼重推。有地產者獲 HK$0.5M，沒有地產者獲 HK$0.2M。", ownedPropertyAmount: 500000, noPropertyAmount: 200000 },
    { text: "銀行進入加息週期：每幅已抵押地產支付 HK$0.15M，罰款不設上限。", perMortgagedPenalty: 150000 },
    { text: "市場減息：每幅已抵押地產獲 HK$0.2M利息減免，獎金最高 HK$1.5M。", perMortgagedReward: 200000, rewardCap: 1500000 },
    { text: "環球股災波及市場。支付 HK$1M。", amount: -1000000 },
    { text: "股市大幅反彈，投資錄得收益。獲得 HK$0.8M。", amount: 800000 },
    { text: "通脹升溫，生活及營運成本增加。支付 HK$0.4M。", amount: -400000 },
    { text: "政府推出臨時生活補貼。獲得 HK$0.3M。", amount: 300000 },
    { text: "訪澳旅客量創新高：每幅未抵押地產獲 HK$0.15M，每間屋再獲 HK$0.1M，最高 HK$1.5M。", perPropertyReward: 150000, perHouseReward: 100000, rewardCap: 1500000 },
    { text: "零售市道轉弱，店舖收入下降。支付 HK$0.3M。", amount: -300000 },
    { text: "國際會展旺季帶來商務旅客。獲得 HK$0.45M。", amount: 450000 },
    { text: "黃金周旅客逼爆澳門：每幅未抵押地產獲 HK$0.2M，最高 HK$1.5M。", perPropertyReward: 200000, rewardCap: 1500000 },
    { text: "超強颱風正面吹襲：每幅地產支付 HK$0.1M，每間屋再付 HK$0.15M，罰款不設上限。", perPropertyPenalty: 100000, perHousePenalty: 150000 },
    { text: "大型公共工程超支，需要分擔成本。支付 HK$0.5M。", amount: -500000 },
    { text: "輕軌新線通車。前往輕軌站，抵達後可即時再擲骰。", moveToEffect: "extraRoll", tone: "positive", effectLabel: "前往輕軌" },
    { text: "港珠澳大橋客流上升。直接前往起點並領取起點獎金。", moveToStart: true, tone: "positive", effectLabel: "前往起點" },
    { text: "國際航線增加。獲得 HK$0.35M，並前進三格。", amount: 350000, moveForward: 3 },
    { text: "中小企援助計劃：只有零至兩幅地產可獲 HK$0.4M，否則獲 HK$0.15M。", smallPortfolioAmount: 400000, largePortfolioAmount: 150000 },
    { text: "城市更新計劃啟動，獲得樓宇維修補貼 HK$0.6M。", amount: 600000 },
    { text: "博彩企業增加非博彩投資，獲得投資收益 HK$0.5M。", amount: 500000 },
    { text: "外圍經濟衰退，出口及消費受壓。支付 HK$0.7M。", amount: -700000 }
  ];

  const FORTUNES = [
    { text: "澳門大賽車封路，遇上嚴重塞車。停留一回合。", skipTurns: 1, skipSource: "大賽車封路", effectLabel: "暫停 1 回合" },
    { text: "山頂醫院急診爆滿。支付醫療費 HK$0.1M，並停留一回合。", amount: -100000, skipTurns: 1, skipSource: "急診輪候" },
    { text: "忘記帶重要文件。擲一顆骰，隨機退後1至6格；如停在其他玩家地產，支付雙倍訪客費。", moveBackwardRandom: true, rentMultiplier: 2, effectLabel: "隨機退後・雙倍訪客費" },
    { text: "過馬路時被車撞倒，需要休養。停留兩回合。", skipTurns: 2, skipSource: "交通意外", effectLabel: "暫停 2 回合" },
    { text: "突然被派往外地公幹。隨機前往一幅地產，途經起點照常領獎金。", moveRandom: true, effectLabel: "隨機前往地產" },
    { text: "泊車咪錶過時，收到告票。支付 HK$0.1M。", amount: -100000 },
    { text: "車胎在友誼大橋爆裂。擲一顆骰，隨機退後1至6格。", moveBackwardRandom: true, effectLabel: "隨機退後" },
    { text: "港澳船航班取消，行程受阻。停留一回合。", skipTurns: 1, skipSource: "航班取消", effectLabel: "暫停 1 回合" },
    { text: "飛機嚴重延誤。支付改票費 HK$0.1M，並停留一回合。", amount: -100000, skipTurns: 1, skipSource: "航班延誤" },
    { text: "搭錯巴士方向。擲一顆骰，隨機退後1至6格。", moveBackwardRandom: true, effectLabel: "隨機退後" },
    { text: "的士兜路，需要支付額外車資 HK$0.1M。", amount: -100000 },
    { text: "遇到熱心的士司機，抄捷徑前進兩格。", moveForward: 2, tone: "positive", effectLabel: "前進 2 格" },
    { text: "在議事亭前地遺失銀包。損失 HK$0.15M。", amount: -150000 },
    { text: "拾獲失物並交給警方，獲得好市民獎金 HK$0.1M。", amount: 100000 },
    { text: "手機跌落西灣湖，需要購買新手機。支付 HK$0.15M。", amount: -150000 },
    { text: "公司發放加班補薪。獲得 HK$0.2M。", amount: 200000 },
    { text: "工作表現出色獲升職。獲得花紅 HK$0.35M。", amount: 350000 },
    { text: "公司突然裁員。損失收入 HK$0.3M，並停留一回合尋找工作。", amount: -300000, skipTurns: 1, skipSource: "尋找工作" },
    { text: "生日收到朋友祝福及禮物。獲得 HK$0.3M。", amount: 300000 },
    { text: "請所有朋友食飯。支付 HK$0.3M。", amount: -300000 },
    { text: "農曆新年收到大利是。獲得 HK$0.12M。", amount: 120000 },
    { text: "商場大抽獎中獎。獲得 HK$0.25M。", amount: 250000 },
    { text: "葡撻店請你做宣傳。獲得 HK$0.1M，然後立即再擲骰一次。", amount: 100000, extraRoll: true },
    { text: "澳門美食節食得太多。支付 HK$0.1M，並停留一回合休息。", amount: -100000, skipTurns: 1, skipSource: "美食節後休息" },
    { text: "到媽閣廟祈福。前往媽閣，途經起點可領獎金，並獲 HK$0.1M好運金。", amount: 100000, moveToName: "媽閣", tone: "positive", effectLabel: "前往媽閣" },
    { text: "行東望洋山扭傷腳。擲一顆骰，隨機退後1至6格。", moveBackwardRandom: true, effectLabel: "隨機退後" },
    { text: "到熊貓館放鬆心情。立即額外擲骰一次。", extraRoll: true, tone: "positive", effectLabel: "立即再擲骰" },
    { text: "家中突然爆水喉：每間屋支付維修費 HK$0.15M，罰款不設上限。", perHousePenalty: 150000 },
    { text: "租客提前交租：每幅未抵押地產獲 HK$0.1M，最高 HK$1M。", perPropertyReward: 100000, rewardCap: 1000000 },
    { text: "抽中演唱會門票並成功轉售。獲得 HK$0.25M。", amount: 250000 }
  ];

  const state = { mode: "local", players: [], current: 0, round: 1, diceCount: 2, endCondition: "bankruptcy", roundLimit: 15, startingCash: DEFAULT_STARTING_CASH, startBonus: DEFAULT_START_BONUS, casinoMaxBet: DEFAULT_CASINO_MAX_BET, options: { auction: true, trade: true, missions: false }, casinoChoice: null, casinoGame: null, casinoDeck: null, auction: null, trade: null, phase: "setup", pendingTile: null, pendingPurchaseMode: null, pendingDebt: null, log: [] };
  const $ = (id) => document.getElementById(id);
  let networkApplying = false;
  const AUDIO_KEY = "macau-property-audio-v1";
  const audioSettings = { bgm: true, sfx: true, volume: .45 };
  let audioContext = null, masterGain = null, sfxGain = null, bgmGain = null;
  let bgmSource = null, bgmBuffer = null, bgmLoading = null, bgmWanted = false;
  let noiseBuffer = null, lastMoneySfx = -Infinity, stepVariant = 0;
  const BGM_FILE = "audio/macau-city-walk.mp3?v=87";

  function loadAudioSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(AUDIO_KEY) || "null");
      if (saved) {
        audioSettings.bgm = saved.bgm !== false;
        audioSettings.sfx = saved.sfx !== false;
        audioSettings.volume = Math.min(1, Math.max(0, Number(saved.volume) || 0));
      }
    } catch (_) {}
  }
  function persistAudioSettings() {
    try { localStorage.setItem(AUDIO_KEY, JSON.stringify(audioSettings)); } catch (_) {}
  }
  // Gesture-safe Web Audio graph. Sound design is deliberately independent
  // of the game's random generator and cannot alter a dice or card outcome.
  function ensureAudioContext() {
    const Engine = window.AudioContext || window.webkitAudioContext;
    if (!Engine) return null;
    if (!audioContext) {
      try {
        audioContext = new Engine();
        masterGain = audioContext.createGain();
        sfxGain = audioContext.createGain();
        bgmGain = audioContext.createGain();
        sfxGain.connect(masterGain); bgmGain.connect(masterGain);
        masterGain.connect(audioContext.destination);
        masterGain.gain.value = audioSettings.volume;
        sfxGain.gain.value = audioSettings.sfx ? .85 : 0;
        bgmGain.gain.value = audioSettings.bgm ? .65 : 0;
        updateAudioGain();
      } catch (_) { audioContext = null; return null; }
    }
    if (audioContext.state === "suspended" || audioContext.state === "interrupted")
      audioContext.resume().catch(() => {});
    return audioContext;
  }
  function updateAudioGain() {
    if (!audioContext || !masterGain) return;
    const t = audioContext.currentTime;
    masterGain.gain.setTargetAtTime(audioSettings.volume, t, .018);
    sfxGain.gain.setTargetAtTime(audioSettings.sfx ? .85 : 0, t, .018);
    // The soundtrack is a background layer, never competing with the dice.
    bgmGain.gain.setTargetAtTime(audioSettings.bgm ? .65 : 0, t, .035);
  }
  function getNoise(context) {
    if (!noiseBuffer) {
      noiseBuffer = context.createBuffer(1, Math.ceil(context.sampleRate * .6), context.sampleRate);
      const pcm = noiseBuffer.getChannelData(0);
      let seed = 0x904311, smooth = 0;
      for (let i = 0; i < pcm.length; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const white = seed / 2147483648 - 1;
        smooth = smooth * .7 + white * .3;
        pcm[i] = white * .72 + smooth * .28;
      }
    }
    return noiseBuffer;
  }
  function impact(context, frequency, duration, level, delay = 0, type = "bandpass", q = .9) {
    const start = context.currentTime + delay;
    const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
    source.buffer = getNoise(context); filter.type = type; filter.frequency.value = frequency; filter.Q.value = q;
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(level, start + .003);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    source.connect(filter); filter.connect(gain); gain.connect(sfxGain);
    const offset = (stepVariant % 7) * .018;
    source.start(start, offset, duration + .006);
  }
  function resonance(context, frequency, duration, level, delay = 0, endFrequency = frequency) {
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator(), gain = context.createGain();
    oscillator.type = "sine"; oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(level, start + .002);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(gain); gain.connect(sfxGain); oscillator.start(start); oscillator.stop(start + duration + .006);
  }
  function playSfx(name) {
    if (!audioSettings.sfx || audioSettings.volume <= 0) return;
    const context = ensureAudioContext();
    if (!context || context.state !== "running") return;
    stepVariant++;
    if (name === "dice") {
      // Hard resin dice skittering on wood: separate sharp impacts and body.
      impact(context, 2200 + (stepVariant % 4) * 230, .034, .17);
      impact(context, 710, .048, .10, .008);
      impact(context, 3300, .026, .08, .028);
    } else if (name === "step") {
      impact(context, 1200 + (stepVariant % 2) * 230, .048, .13);
      resonance(context, 285, .048, .032, 0, 230);
    } else if (name === "turn") {
      impact(context, 1850, .085, .11);
      resonance(context, 880, .17, .045, .012, 795);
    } else if (name === "card") {
      impact(context, 2100, .12, .09, 0, "highpass");
      impact(context, 800, .07, .08, .105);
    } else if (name === "income" || name === "trade") {
      if (context.currentTime - lastMoneySfx < .12) return;
      lastMoneySfx = context.currentTime;
      for (const delay of [0, .046, .103]) {
        impact(context, 3900, .042, .07, delay, "highpass");
        resonance(context, 2190, .125, .048, delay);
        resonance(context, 3820, .078, .014, delay);
      }
    } else if (name === "expense") {
      if (context.currentTime - lastMoneySfx < .12) return;
      lastMoneySfx = context.currentTime;
      impact(context, 920, .12, .14);
      impact(context, 2100, .075, .07, .067, "highpass");
      resonance(context, 190, .12, .03, .04, 120);
    } else if (name === "build") {
      impact(context, 680, .09, .17);
      resonance(context, 195, .15, .05, .015, 125);
      impact(context, 1500, .055, .10, .09);
    } else if (name === "auction") {
      impact(context, 1350, .08, .14);
      resonance(context, 500, .105, .045, .01, 360);
    } else if (name === "roulette") {
      impact(context, 3100, .032, .055);
    } else if (name === "win") {
      impact(context, 3600, .24, .06, 0, "highpass");
      impact(context, 2200, .064, .12, .08);
      resonance(context, 1930, .24, .035, .08);
    }
  }
  function startBgm() {
    if (!audioSettings.bgm || $("gameScreen").classList.contains("hidden") || document.hidden)
      return;
    bgmWanted = true;
    const context = ensureAudioContext();
    if (!context || bgmSource || bgmLoading) return;
    if (!bgmBuffer) {
      bgmLoading = fetch(BGM_FILE)
        .then(response => { if (!response.ok) throw Error("Soundtrack unavailable"); return response.arrayBuffer(); })
        .then(data => context.decodeAudioData(data))
        .then(buffer => { bgmBuffer = buffer; })
        .catch(() => {})
        .finally(() => { bgmLoading = null; if (bgmBuffer && bgmWanted) startBgm(); });
      return;
    }
    if (!bgmWanted || context.state !== "running") {
      // A page restored from a saved game may not yet have a user gesture.
      // Retrying on the resume promise and the next pointer/key gesture is safe.
      if (context.state === "suspended" || context.state === "interrupted")
        context.resume().then(() => { if (bgmWanted && context.state === "running") startBgm(); }).catch(() => {});
      return;
    }
    bgmSource = context.createBufferSource();
    bgmSource.buffer = bgmBuffer; bgmSource.loop = true;
    bgmSource.connect(bgmGain); bgmSource.start();
  }
  function stopBgm() {
    bgmWanted = false;
    if (bgmSource) { try { bgmSource.stop(); bgmSource.disconnect(); } catch (_) {} bgmSource = null; }
  }
  function syncAudioControls() {
    updateAudioGain();
    $("bgmOption").checked = audioSettings.bgm;
    $("sfxOption").checked = audioSettings.sfx;
    $("audioVolume").value = String(Math.round(audioSettings.volume * 100));
    $("audioVolumeValue").value = `${Math.round(audioSettings.volume * 100)}%`;
    const muted = !audioSettings.bgm && !audioSettings.sfx;
    $("soundBtn").textContent = muted ? "♩" : "♫";
    $("soundBtn").classList.toggle("muted", muted);
    $("soundBtn").setAttribute("aria-label", muted ? "聲音已關閉；開啟聲音設定" : "聲音設定");
  }

  function controllingPlayerId() {
    if (state.phase === "auction" && state.auction && state.auction.currentId !== null) return state.auction.currentId;
    if (state.phase === "mortgage" && state.pendingDebt) return state.pendingDebt.playerId;
    if (state.phase === "trade-review" && state.trade) return state.trade.targetId;
    return state.current;
  }
  function canControl(playerId = controllingPlayerId()) {
    if (state.mode !== "online") return true;
    return state.players[playerId]?.controllerId === window.Multiplayer?.session.clientId;
  }
  function applyControlAuthority() {
    const observer = state.mode === "online" && !canControl();
    document.body.classList.toggle("online-observer", observer);
    const controls = document.querySelectorAll("#turnCard button, .property-dialog .decision-buttons button, .house-dialog .decision-buttons button, .casino-dialog button, .prison-dialog .decision-buttons button, .mortgage-dialog input, .mortgage-dialog #mortgagePayBtn, .auction-dialog .decision-buttons button, .trade-dialog button, .trade-dialog input, .trade-dialog select");
    controls.forEach(control => {
      if (observer && !control.disabled) { control.disabled = true; control.dataset.networkDisabled = "true"; }
      else if (!observer && control.dataset.networkDisabled === "true") { control.disabled = false; delete control.dataset.networkDisabled; }
    });
    if (observer && state.players[controllingPlayerId()]) setMessage(`等待${state.players[controllingPlayerId()].name}完成操作……`);
  }

  function savedGameSnapshot() {
    return {
      schema: SAVE_SCHEMA,
      savedAt: new Date().toISOString(),
      state: JSON.parse(JSON.stringify(state)),
      tiles: TILES.map(tile => tile.type === "property" ? {
        owner: tile.owner ?? null,
        houses: tile.houses || 0,
        houseInvestment: tile.houseInvestment || 0,
        mortgaged: Boolean(tile.mortgaged)
      } : null)
    };
  }

  function saveGame(forceOnlineSync = false) {
    if (!state.players.length || !SAVEABLE_PHASES.has(state.phase)) return false;
    try {
      const snapshot = savedGameSnapshot();
      if (state.mode === "online") {
        // The player ending a turn is still authorised by the server's previous
        // snapshot, but the new local snapshot already points at the next player.
        // Allow that one final hand-off sync so the next device can take control.
        if (!networkApplying && (canControl() || forceOnlineSync)) window.Multiplayer?.broadcast(snapshot);
        if ($("saveStatus")) $("saveStatus").textContent = `房間 ${window.Multiplayer?.session.roomCode || "-----"}・即時同步`;
        return true;
      }
      localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
      if ($("saveStatus")) {
        const time = new Date(snapshot.savedAt).toLocaleTimeString("zh-HK", { hour: "2-digit", minute: "2-digit" });
        $("saveStatus").textContent = `已自動儲存 ${time}`;
      }
      return true;
    } catch (error) {
      if ($("saveStatus")) $("saveStatus").textContent = "此裝置未能儲存遊戲";
      return false;
    }
  }

  function readSavedGame() {
    try {
      const snapshot = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      const validPlayers = Array.isArray(snapshot?.state?.players) && snapshot.state.players.length >= 2 && snapshot.state.players.length <= 4;
      if (snapshot?.schema !== SAVE_SCHEMA || !validPlayers || !Array.isArray(snapshot.tiles) || snapshot.tiles.length !== TILES.length) return null;
      return snapshot;
    } catch (error) { return null; }
  }

  function clearSavedGame() {
    try { localStorage.removeItem(SAVE_KEY); } catch (error) { /* Storage can be unavailable in private mode. */ }
    $("resumePanel")?.classList.add("hidden");
  }

  function renderResumePanel() {
    const snapshot = readSavedGame();
    if (!snapshot) { $("resumePanel").classList.add("hidden"); return; }
    const active = snapshot.state.players[snapshot.state.current] || snapshot.state.players[0];
    const date = new Date(snapshot.savedAt);
    const timeText = Number.isNaN(date.getTime()) ? "最近的存檔" : date.toLocaleString("zh-HK", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
    $("resumeTitle").textContent = `第 ${snapshot.state.round || 1} 回合・${active.characterIcon || ""} ${active.name}`;
    $("resumeDetails").textContent = `${snapshot.state.players.length} 位玩家・${timeText} 自動儲存・可從目前回合繼續`;
    $("resumePanel").classList.remove("hidden");
  }

  function restoreSavedGame() {
    const snapshot = readSavedGame();
    if (!snapshot) { clearSavedGame(); renderSetup(); return; }
    restoreSnapshot(snapshot);
  }

  function restoreSnapshot(snapshot, fromNetwork = false) {
    const previousPlayerId = state.current;
    document.querySelectorAll("dialog[open]").forEach(dialog => dialog.close());
    Object.assign(state, snapshot.state);
    if (!state.mode) state.mode = "local";
    state.options = { ...(state.options || {}), missions: false };
    state.players = state.players.map(player => ({ ...player, mission: null }));
    snapshot.tiles.forEach((savedTile, index) => {
      const tile = TILES[index]; if (!savedTile || tile.type !== "property") return;
      if (savedTile.owner === null || savedTile.owner === undefined) delete tile.owner; else tile.owner = savedTile.owner;
      tile.houses = Number(savedTile.houses) || 0;
      tile.houseInvestment = Number(savedTile.houseInvestment) || 0;
      tile.mortgaged = Boolean(savedTile.mortgaged);
    });
    showGameView();
    buildBoard(); renderAll(); hideActions();
    if (fromNetwork && previousPlayerId !== state.current) playSfx("turn");
    const player = state.players[state.current], tile = TILES[state.pendingTile];
    setMessage(`${fromNetwork ? "已同步房間最新進度" : "已載入自動存檔"}，輪到${player.name}。`);
    if (state.phase === "decision" && tile) {
      if (state.pendingPurchaseMode) openPropertyOffer(tile, player, state.pendingPurchaseMode);
      else openBuildOffer(tile, player);
    } else if (state.phase === "casino" && tile) openCasinoDialog(tile, player);
    else if (state.phase === "prison") openPrisonDialog(player);
    else if (state.phase === "mortgage" && state.pendingDebt) openMortgageDialog();
    else if (state.phase === "auction" && state.auction) {
      $("auctionTitle").textContent = `${TILES[state.auction.tileIndex].name}公開拍賣`;
      $("auctionIncrement").textContent = money(state.auction.increment);
      $("auctionDialog").showModal();
      if (state.auction.currentId === null) nextAuctionTurn();
      else {
        renderAuction();
        if (state.players[state.auction.currentId].type.startsWith("ai") && canControl(state.auction.currentId)) setTimeout(aiAuctionChoice, 550);
      }
    } else if (state.phase === "trade-review" && state.trade) {
      const target = state.players[state.trade.targetId];
      if (canControl(state.trade.targetId)) {
        $("tradeReviewTitle").textContent = `${target.characterIcon} ${target.name}，請確認交易`;
        $("tradeSummary").innerHTML = tradeSummaryHtml(state.trade);
        $("tradeBuilder").classList.add("hidden"); $("tradeReview").classList.remove("hidden");
        $("tradeDialog").showModal();
      } else setMessage(`等待${target.name}接受或拒絕交易……`);
    } else if (state.phase === "finished") {
      if (player.type.startsWith("ai") && canControl()) setTimeout(endTurn, 700);
      else {
        $("endTurnBtn").classList.remove("hidden");
        scheduleOnlineTurnHandoff();
      }
    } else {
      state.phase = "ready";
      $("rollBtn").classList.remove("hidden");
      if (state.options.trade && player.type === "human") $("tradeBtn").classList.remove("hidden");
      if (player.type.startsWith("ai") && canControl()) { $("rollBtn").disabled = true; setTimeout(rollDice, 650); }
    }
    applyControlAuthority();
    saveGame();
  }

  function renderSetup() {
    const count = Number($("playerCount").value);
    const old = [...document.querySelectorAll(".player-row")].map(row => ({
      name: row.querySelector("input").value,
      type: row.querySelector(".player-type-select").value,
      character: row.querySelector(".character-select").value
    }));
    $("playerSetup").innerHTML = "";
    const assignedCharacters = new Set();
    for (let i = 0; i < count; i++) {
      const preferredCharacter = old[i]?.character || CHARACTERS[i].id;
      const characterId = assignedCharacters.has(preferredCharacter)
        ? CHARACTERS.find(character => !assignedCharacters.has(character.id)).id
        : preferredCharacter;
      assignedCharacters.add(characterId);
      const character = CHARACTERS.find(candidate => candidate.id === characterId) || CHARACTERS[i];
      const row = document.createElement("div");
      row.className = "player-row";
      row.innerHTML = `<span class="color-dot piece-preview" style="--piece-color:${PLAYER_COLORS[i]}" aria-hidden="true"><span>${character.icon}</span></span>
        <div class="player-identity">
          <input maxlength="16" aria-label="玩家 ${i + 1} 名稱" placeholder="名稱（選填）" value="${escapeHtml(old[i]?.name || "")}" />
          <div class="player-selects">
            <label><span>角色</span><select class="character-select" aria-label="玩家 ${i + 1} 角色">
              ${CHARACTERS.map(option => `<option value="${option.id}" ${option.id === characterId ? "selected" : ""}>${option.icon} ${option.name}</option>`).join("")}
            </select></label>
            <label><span>玩家</span><select class="player-type-select" aria-label="玩家 ${i + 1} 類型">
              <option value="human" ${old[i]?.type !== "ai-easy" && old[i]?.type !== "ai-smart" ? "selected" : ""}>真人</option>
              <option value="ai-easy" ${old[i]?.type === "ai-easy" ? "selected" : ""}>電腦・簡單</option>
              <option value="ai-smart" ${old[i]?.type === "ai-smart" ? "selected" : ""}>電腦・智能</option>
            </select></label>
          </div>
        </div>`;
      $("playerSetup").append(row);
    }
    updateCharacterChoices();
  }

  function updateCharacterChoices() {
    const selects = [...document.querySelectorAll(".character-select")];
    selects.forEach(select => {
      const usedByOthers = new Set(selects.filter(other => other !== select).map(other => other.value));
      [...select.options].forEach(option => { option.disabled = option.value !== select.value && usedByOthers.has(option.value); });
      const character = CHARACTERS.find(candidate => candidate.id === select.value) || CHARACTERS[0];
      const row = select.closest(".player-row");
      const preview = row.querySelector(".piece-preview span");
      preview.textContent = character.icon;
    });
  }

  function startGame() {
    const online = $("gameMode").value === "online";
    const roomParticipants = online ? window.Multiplayer?.session.participants || [] : [];
    if (online && (!window.Multiplayer?.isHost() || roomParticipants.length < 2)) return;
    if (online && $("tradeOption").checked && (window.Multiplayer?.session.serverProtocol || 0) < 76) {
      alert("多人伺服器仍是舊版本，未能啟用跨裝置地產交易。請關閉舊 Terminal，再重新執行 v84 的 start_multiplayer.command。");
      return;
    }
    if (online) {
      const offlinePlayers = roomParticipants.filter(participant => !participant.isAI && !participant.connected);
      if (offlinePlayers.length) {
        const names = offlinePlayers.map(participant => participant.name).join("、");
        const shouldStart = confirm(`${names} 目前離線，仍要開始遊戲？\n\n離線玩家稍後用原本裝置重新連接，仍可返回自己的座位。`);
        if (!shouldStart) return;
      }
    }
    state.mode = online ? "online" : "local";
    state.endCondition = $("endCondition").value;
    state.roundLimit = Number($("roundLimit").value);
    state.diceCount = Number($("diceCount").value) === 1 ? 1 : 2;
    $("die2").classList.toggle("hidden", state.diceCount === 1);
    state.startingCash = clampMillionInput($("startingCash"), DEFAULT_STARTING_CASH);
    state.startBonus = clampMillionInput($("startBonus"), DEFAULT_START_BONUS);
    state.casinoMaxBet = clampMoneyInput($("casinoMaxBet"), DEFAULT_CASINO_MAX_BET);
    state.options = {
      auction: $("auctionOption").checked,
      trade: $("tradeOption").checked,
      missions: false
    };
    const playerSources = online ? roomParticipants : [...document.querySelectorAll(".player-row")];
    state.players = playerSources.map((source, i) => {
      const characterId = online ? source.character : source.querySelector(".character-select").value;
      const character = CHARACTERS.find(candidate => candidate.id === characterId) || CHARACTERS[i];
      return {
        id: i, name: online ? source.name : source.querySelector("input").value.trim() || character.name,
        type: online ? (source.type || "human") : source.querySelector(".player-type-select").value, color: PLAYER_COLORS[i], coins: state.startingCash,
        controllerId: online ? (source.isAI ? window.Multiplayer.session.hostId : source.clientId) : null,
        characterId: character.id, characterName: character.name, characterIcon: character.icon,
        position: 0, properties: [], skip: 0, bankrupt: false,
        stats: { passStart: 0, casinoVisits: 0, cardDraws: 0 },
        mission: null
      };
    });
    state.current = 0; state.round = 1; state.phase = "ready"; state.pendingTile = null; state.pendingPurchaseMode = null; state.pendingDebt = null; state.casinoChoice = null; state.casinoGame = null; state.casinoDeck = null; state.auction = null; state.trade = null; state.log = [];
    TILES.forEach(t => { delete t.owner; if (t.type === "property") { t.houses = 0; t.houseInvestment = 0; t.mortgaged = false; } });
    const activeOptions = [[state.options.auction, "拍賣"], [state.options.trade, "交易"]].filter(([enabled]) => enabled).map(([, label]) => label);
    addLog(`澳門地產霸權爭霸戰開始，共有 ${state.players.length} 位玩家，每位擁有 ${money(state.startingCash)}，使用 ${state.diceCount} 顆移動骰子。${state.endCondition === "rounds" ? `完成 ${state.roundLimit} 回合後決定勝方。` : "最後未破產的玩家勝出。"}${activeOptions.length ? ` 已開啟：${activeOptions.join("、")}。` : " 附加玩法全部關閉。"}`);
    showGameView();
    buildBoard(); renderAll(); beginTurn(true);
    if (online) window.Multiplayer.start(savedGameSnapshot());
  }

  function buildBoard() {
    const board = $("board"); board.innerHTML = "";
    const positions = [];
    for (let c = 11; c >= 1; c--) positions.push([11, c]);
    for (let r = 10; r >= 1; r--) positions.push([r, 1]);
    for (let c = 2; c <= 11; c++) positions.push([1, c]);
    for (let r = 2; r <= 10; r++) positions.push([r, 11]);
    TILES.forEach((tile, i) => {
      const el = document.createElement("div"); el.className = `tile ${tile.type}`; el.dataset.index = i;
      el.style.gridRow = positions[i][0]; el.style.gridColumn = positions[i][1];
      const band = tile.type === "property" ? `<div class="band" style="--tile-color:${tile.color}"></div>` : "";
      const meta = tile.type === "property"
        ? `<span class="tile-price">${money(tile.price)}</span>`
        : tile.type === "start"
          ? `<span class="start-reward">經過 +${money(state.startBonus)}</span>${tileIconHtml(tile)}`
          : tileIconHtml(tile);
      const tileName = `<span class="tile-name">${tile.name}</span>`;
      el.innerHTML = `${band}${tileName}${meta}<div class="owner-ribbon"></div><div class="set-bonus"></div><div class="houses"></div><div class="tokens"></div>`;
      if (tile.type === "property") {
        el.setAttribute("role", "button"); el.setAttribute("tabindex", "0"); el.setAttribute("aria-label", `查看${tile.name}地產資料`);
        el.addEventListener("click", () => openLandInfo(tile));
        el.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openLandInfo(tile); } });
      }
      board.append(el);
    });
  }

  function tileIconHtml(tile) {
    if (tile.type === "start") return '<span class="tile-icon border-gate-icon" role="img" aria-label="澳門關閘拱門"><span class="border-gate-mark"><i class="gate-wing wing-left"></i><i class="gate-center"></i><i class="gate-wing wing-right"></i></span></span>';
    if (tile.type === "delay" && tile.name === "塞車") return '<span class="tile-icon symbol-icon" role="img" aria-label="紅燈前的交通車龍"><span class="traffic-light-mark"><span class="traffic-signal-mini"><i></i><i></i><i></i></span><span class="traffic-car-mini car-a"></span><span class="traffic-car-mini car-b"></span></span></span>';
    if (tile.type === "delay" && tile.effect === "prison") return '<span class="tile-icon symbol-icon" role="img" aria-label="囚犯雙手抓住監獄鐵欄"><span class="prison-grip-mark"><span class="prison-face-mini"></span><span class="prison-body-mini"></span><span class="prison-bars-mini"></span><i class="prison-hand-mini hand-left"></i><i class="prison-hand-mini hand-right"></i></span></span>';
    if (tile.type === "delay" && tile.effect === "extraRoll") return '<span class="tile-icon light-rail-icon" role="img" aria-label="兩節相連並印有LRT標誌的澳門輕軌列車"><span class="light-rail-dual-mark"><i class="lrt-car"><b>LRT</b></i><i class="lrt-car"><b>LRT</b></i><span class="dual-rail-track"></span></span></span>';
    if (tile.type !== "special") return `<span class="tile-icon symbol-icon" role="img" aria-label="${escapeHtml(tile.name)}圖示">${tile.icon}</span>`;
    const symbols = {
      sicbo: { label: "骰寶骰子", html: '<span class="casino-dice-mark"><i>⚄</i><i>⚂</i></span>' },
      roulette: { label: "輪盤", html: '<span class="casino-roulette-mark"><i></i></span>' },
      highcard: { label: "二十一點牌章", html: '<span class="casino-blackjack-mark"><i>A♠</i><i>J♥</i></span>' },
      baccarat: { label: "百家樂紙牌", html: '<span class="casino-cards-mark"><i>♠</i><i>♥</i></span>' }
    };
    const symbol = symbols[tile.casinoGame] || symbols.sicbo;
    return `<span class="tile-icon casino-symbol ${tile.casinoGame}" role="img" aria-label="${symbol.label}">${symbol.html}</span>`;
  }

  function updateRoundDisplay() {
    const roundText = state.endCondition === "rounds" ? `第 ${Math.min(state.round, state.roundLimit)}／${state.roundLimit} 回合` : `第 ${state.round} 回合・最後玩家制`;
    const period = boardPeriod();
    const periodLabel = { day: "☀️ 白晝", dusk: "🌇 黃昏", night: "🌙 夜景", dawn: "🌅 清晨" }[period];
    $("roundLabel").textContent = roundText;
    $("topRoundBadge").textContent = `目前${roundText}・${periodLabel}`;
    $("gameScreen").dataset.time = period;
  }

  function boardPeriod() {
    return ["day", "day", "dusk", "night", "night", "dawn"][(Math.max(1, state.round) - 1) % 6];
  }

  function renderAll() {
    updateRoundDisplay();
    const active = state.players[state.current];
    $("turnLabel").textContent = `${active.characterIcon} ${active.name}的回合`;
    $("activeLocation").textContent = `📍 位置：${TILES[active.position]?.name || "未知地點"}`;
    const playerStripHtml = state.players.map((p, i) => `<button type="button" class="player-card ${i === state.current ? "active" : ""} ${p.bankrupt ? "bankrupt" : ""}" style="--player-color:${p.color}" data-player-id="${p.id}" aria-label="查看${escapeHtml(p.name)}（${escapeHtml(p.characterName)}）的資產"><strong><b class="player-character-icon" aria-hidden="true">${p.characterIcon}</b>${escapeHtml(p.name)} ${p.type.startsWith("ai") ? "・電腦" : ""}</strong><span class="player-balance">${money(p.coins)}・${p.properties.length} 份業權</span><small>${escapeHtml(p.characterName)}・按此查看資產</small></button>`).join("");
    if ($("playerStrip").innerHTML !== playerStripHtml) $("playerStrip").innerHTML = playerStripHtml;
    document.querySelectorAll(".token[data-player-id]").forEach(token => {
      const player = state.players.find(candidate => String(candidate.id) === token.dataset.playerId);
      if (!player || player.bankrupt) token.remove();
    });
    state.players.filter(player => !player.bankrupt).forEach(player => {
      const destination = document.querySelector(`.tile[data-index="${player.position}"] .tokens`);
      if (!destination) return;
      const token = document.querySelector(`.token[data-player-id="${player.id}"]`) || createPlayerToken(player);
      token.classList.toggle("active-token", player.id === active.id);
      if (player.id === active.id) token.setAttribute("aria-current", "true"); else token.removeAttribute("aria-current");
      if (token.parentElement !== destination) destination.append(token);
    });
    document.querySelectorAll(".tile").forEach((el, i) => {
      const tile = TILES[i];
      const houses = el.querySelector(".houses");
      const housesHtml = tile.type === "property" ? Array.from({length: tile.houses || 0}, () => "<i><span></span></i>").join("") : "";
      if (houses.innerHTML !== housesHtml) houses.innerHTML = housesHtml;
      el.classList.toggle("owner", tile.owner !== undefined);
      el.classList.toggle("mortgaged", Boolean(tile.mortgaged));
      const completedSet = tile.type === "property" && tile.owner !== undefined && ownsGroup(state.players[tile.owner], tile.group);
      el.classList.toggle("completed-set", completedSet);
      el.classList.toggle("moving-stop", state.phase === "moving" && active.position === i);
      el.classList.toggle("active-player-tile", active.position === i);
      const ownerRibbon = el.querySelector(".owner-ribbon"), setBonus = el.querySelector(".set-bonus");
      if (tile.owner !== undefined) {
        const owner = state.players[tile.owner];
        el.style.setProperty("--owner-color", owner.color);
        ownerRibbon.textContent = owner.characterIcon;
        ownerRibbon.title = `${owner.name}的業權`;
      } else if (ownerRibbon) ownerRibbon.textContent = "";
      if (setBonus) setBonus.textContent = completedSet ? "套裝 ×2" : "";
    });
    const logHtml = state.log.slice(0, 10).map(x => `<li>${escapeHtml(x)}</li>`).join("");
    if ($("gameLog").innerHTML !== logHtml) $("gameLog").innerHTML = logHtml;
    applyControlAuthority();
    saveGame();
  }

  function createPlayerToken(player) {
    const token = document.createElement("span");
    token.className = "token"; token.dataset.playerId = player.id; token.style.setProperty("--piece-color", player.color);
    token.title = `${player.name}・${player.characterName}`; token.setAttribute("aria-label", `${player.name}的角色：${player.characterName}`); token.innerHTML = `<span>${player.characterIcon}</span>`;
    return token;
  }

  function moveTokenOnly(player) {
    document.querySelectorAll(".tile.moving-stop").forEach(tile => tile.classList.remove("moving-stop"));
    const destination = document.querySelector(`.tile[data-index="${player.position}"]`);
    if (!destination) return;
    let token = document.querySelector(`.token[data-player-id="${player.id}"]`);
    if (!token) token = createPlayerToken(player);
    destination.querySelector(".tokens").append(token);
    destination.classList.add("moving-stop");
  }

  function renderPlayerCashOnly(player) {
    const card = document.querySelector(`.player-card[data-player-id="${player.id}"] .player-balance`);
    if (card) card.textContent = `${money(player.coins)}・${player.properties.length} 份業權`;
  }

  function beginTurn(first = false) {
    const p = state.players[state.current];
    state.pendingTile = null; state.pendingPurchaseMode = null; hideActions(); hideCenterEvent();
    if (p.jail?.releaseNext) {
      addLog(`${p.name}已從監獄獲釋。`); setMessage(`${p.name}已獲釋，可以正常擲骰。`); delete p.jail;
    } else if (p.jail) {
      state.phase = "prison"; setMessage(`${p.name}正在監獄，可擲雙骰或支付 ${money(PRISON_PENALTY)}。`);
      renderAll(); openPrisonDialog(p);
      if (p.type.startsWith("ai") && canControl()) setTimeout(aiPrisonChoice, 650);
      return;
    }
    if (p.skip > 0) {
      p.skip--;
      const source = p.skipSource || "行程延誤", remaining = p.skip;
      addLog(`${p.name}因${source}暫停本回合${remaining ? `，尚餘 ${remaining} 回合` : ""}。`);
      setMessage(`${p.name}因${source}暫停本回合${remaining ? `，尚餘 ${remaining} 回合` : ""}。`);
      if (remaining === 0) delete p.skipSource;
      renderAll(); if (canControl()) setTimeout(endTurn, p.type.startsWith("ai") ? 900 : 500); return;
    }
    state.phase = "ready"; setMessage(`${p.name}，準備好後請擲骰子。`); $("rollBtn").classList.remove("hidden");
    if (state.options.trade && p.type === "human" && state.players.some(other => other.id !== p.id && !other.bankrupt)) $("tradeBtn").classList.remove("hidden");
    renderAll();
    applyControlAuthority();
    if (p.type.startsWith("ai") && canControl()) { $("rollBtn").disabled = true; setTimeout(rollDice, first ? 800 : 650); }
  }

  async function rollDice(forcedRoll = null) {
    if (state.phase !== "ready" || (!forcedRoll && !canControl())) return;
    state.phase = "rolling"; $("rollBtn").disabled = true;
    let officialRoll = forcedRoll;
    if (state.mode === "online" && !officialRoll) {
      setMessage("正在向房間伺服器擲骰子……");
      officialRoll = await window.Multiplayer?.requestRoll();
      if (!officialRoll) {
        state.phase = "ready"; $("rollBtn").disabled = false;
        setMessage("未能取得伺服器骰子結果，請再試一次。");
        applyControlAuthority(); return;
      }
    } else setMessage("正在擲骰子……");
    const useTwoDice = (officialRoll?.diceCount ?? state.diceCount) === 2;
    $("die2").classList.toggle("hidden", !useTwoDice);
    showCenterDice(useTwoDice);
    const activeDice = useTwoDice ? [$("die1"), $("die2"), $("centerDie1"), $("centerDie2")] : [$("die1"), $("centerDie1")];
    activeDice.forEach(die => die.classList.add("rolling"));
    for (let frame = 0; frame < 11; frame++) {
      playSfx("dice");
      const previewA = rand(1, 6), previewB = useTwoDice ? rand(1, 6) : 0;
      renderDie($("die1"), previewA); renderDie($("centerDie1"), previewA);
      if (useTwoDice) { renderDie($("die2"), previewB); renderDie($("centerDie2"), previewB); }
      await wait(70 + frame * 6);
    }
    const a = officialRoll ? Number(officialRoll.a) : rand(1, 6);
    const b = useTwoDice ? (officialRoll ? Number(officialRoll.b) : rand(1, 6)) : 0;
    const rolledTotal = a + b;
    const total = rolledTotal;
    renderDie($("die1"), a); renderDie($("centerDie1"), a);
    if (useTwoDice) { renderDie($("die2"), b); renderDie($("centerDie2"), b); }
    activeDice.forEach(die => die.classList.remove("rolling"));
    $("centerDiceTotal").textContent = useTwoDice ? `${a} + ${b} = ${rolledTotal}` : `點數 ${a}`;
    setMessage(`${useTwoDice ? `${a} + ${b} = ${rolledTotal}` : `擲出 ${a} 點`}，前進 ${total} 格……`);
    await wait(700); hideCenterDice();

    const p = state.players[state.current];
    await movePlayerBy(p, total, { awardStart: true, label: "前進" });
    addLog(`${p.name}以 ${state.diceCount} 顆骰子擲出 ${total} 點並到達${TILES[p.position].name}。`);
    setMessage(`${p.name}到達${TILES[p.position].name}。`); renderAll();
    await wait(300); await resolveLanding();
  }

  async function movePlayerBy(player, steps, { awardStart = true, label = steps >= 0 ? "前進" : "退後" } = {}) {
    state.phase = "moving";
    const direction = steps >= 0 ? 1 : -1, distance = Math.abs(steps);
    for (let step = 1; step <= distance; step++) {
      player.position = (player.position + direction + TILES.length) % TILES.length;
      playSfx("step");
      setMessage(`正在${label}第 ${step}／${distance} 格……`); moveTokenOnly(player);
      if (direction > 0 && awardStart && player.position === 0) {
        const reward = startReward(player);
        player.stats.passStart++;
        player.coins += reward;
        addLog(`${player.name}途經起點並獲得 ${money(reward)}。`);
        showCenterStartBonus(player, reward);
        showMoneyFlow("城市基金", player.name, reward, "income");
        renderPlayerCashOnly(player);
        await wait(700);
        hideCenterEvent();
      }
      await wait(190);
    }
  }

  async function resolveCard(player, tile) {
    const deck = tile.type === "event" ? EVENTS : FORTUNES;
    const card = deck[rand(0, deck.length - 1)];
    playSfx("card");
    player.stats.cardDraws++;
    const ownedTiles = player.properties.map(index => TILES[index]).filter(Boolean);
    const activePropertyCount = ownedTiles.filter(property => !property.mortgaged).length;
    const mortgagedCount = ownedTiles.filter(property => property.mortgaged).length;
    const houseCount = ownedTiles.reduce((total, property) => total + (property.houses || 0), 0);

    if (Number.isFinite(card.allPlayersAmount)) {
      const rewards = [];
      state.players.filter(candidate => !candidate.bankrupt).forEach(candidate => {
        const reward = Math.min(1500000, card.allPlayersAmount);
        candidate.coins += reward; rewards.push(`${candidate.name} ${money(reward)}`);
        showMoneyFlow("城市基金", candidate.name, reward, "income");
      });
      const resultText = `${card.text} 實際派發：${rewards.join("、")}。`;
      addLog(resultText); setMessage(resultText);
      showCenterEvent(tile.name, { ...card, text: resultText, amount: card.allPlayersAmount });
      renderAll(); finishAction(); return;
    }

    let originalAmount = null;
    if (Number.isFinite(card.amount)) originalAmount = card.amount;
    else if (Number.isFinite(card.ownedPropertyAmount)) originalAmount = ownedTiles.length ? card.ownedPropertyAmount : card.noPropertyAmount;
    else if (Number.isFinite(card.smallPortfolioAmount)) originalAmount = ownedTiles.length <= 2 ? card.smallPortfolioAmount : card.largePortfolioAmount;
    else {
      const originalPenalty = ownedTiles.length * (card.perPropertyPenalty || 0)
        + houseCount * (card.perHousePenalty || 0)
        + mortgagedCount * (card.perMortgagedPenalty || 0);
      const originalReward = activePropertyCount * (card.perPropertyReward || 0)
        + houseCount * (card.perHouseReward || 0)
        + mortgagedCount * (card.perMortgagedReward || 0);
      if (originalPenalty > 0 || card.perPropertyPenalty || card.perHousePenalty || card.perMortgagedPenalty) originalAmount = -originalPenalty;
      else if (originalReward > 0 || card.perPropertyReward || card.perHouseReward || card.perMortgagedReward) originalAmount = originalReward;
    }

    let appliedAmount = originalAmount;
    let amountNote = "";
    if (Number.isFinite(originalAmount) && originalAmount < 0) {
      appliedAmount = originalAmount;
    } else if (Number.isFinite(originalAmount) && originalAmount > 0) {
      const rewardCap = Number.isFinite(card.rewardCap) ? card.rewardCap : 1500000;
      const cappedBase = Math.min(rewardCap, originalAmount);
      appliedAmount = cappedBase;
    }

    const backwardSteps = card.moveBackwardRandom ? rand(1, 6) : null;
    const effectLabel = backwardSteps ? `退後 ${backwardSteps} 格${card.rentMultiplier > 1 ? "・雙倍訪客費" : ""}` : card.effectLabel;
    const resultText = amountNote ? `${card.text} ${amountNote}。` : card.text;
    addLog(`${player.name}：${resultText}`); setMessage(resultText);
    const formulaPenalty = Boolean(card.perPropertyPenalty || card.perHousePenalty || card.perMortgagedPenalty);
    showCenterEvent(tile.name, { ...card, tone: card.tone || (formulaPenalty ? "negative" : undefined), text: resultText, amount: appliedAmount, effectLabel });

    if (card.skipTurns) {
      player.skip = Math.max(player.skip || 0, card.skipTurns);
      player.skipSource = card.skipSource || tile.name;
      addLog(`${player.name}將暫停 ${player.skip} 回合。`);
    }

    if (Number.isFinite(appliedAmount) && appliedAmount > 0) {
      player.coins += appliedAmount;
      addLog(`${player.name}獲得 ${money(appliedAmount)}${amountNote ? "（已計算角色加成及獎金上限）" : ""}。`);
      showMoneyFlow("城市基金", player.name, appliedAmount, "income"); renderPlayerCashOnly(player);
    } else if (Number.isFinite(appliedAmount) && appliedAmount < 0) {
      const penalty = Math.abs(appliedAmount);
      requestPayment(player, penalty, resultText, null, `${player.name}支付卡牌罰款 ${money(penalty)}${amountNote ? `（${amountNote}）` : ""}。`);
      return;
    }

    const hasMovement = backwardSteps || card.moveForward || card.moveRandom || card.moveToStart || card.moveToName || card.moveToEffect;
    if (!hasMovement && !card.extraRoll) { finishAction(); return; }

    await wait(1050); hideCenterEvent();
    if (backwardSteps) {
      await movePlayerBy(player, -backwardSteps, { awardStart: false, label: "退後" });
      addLog(`${player.name}隨機退後 ${backwardSteps} 格，到達${TILES[player.position].name}。`);
      setMessage(`${player.name}到達${TILES[player.position].name}。`); renderAll();
      await wait(300); await resolveLanding({ rentMultiplier: card.rentMultiplier || 1 }); return;
    }
    if (card.moveForward) {
      await movePlayerBy(player, card.moveForward, { awardStart: true, label: "前進" });
      addLog(`${player.name}前進 ${card.moveForward} 格，到達${TILES[player.position].name}。`);
      setMessage(`${player.name}到達${TILES[player.position].name}。`); renderAll();
      await wait(300); await resolveLanding(); return;
    }

    let target = null, travelLabel = "前往";
    if (card.moveRandom) {
      const destinations = TILES.map((destination, index) => ({ destination, index })).filter(({ destination, index }) => destination.type === "property" && index !== player.position);
      target = destinations[rand(0, destinations.length - 1)].index; travelLabel = "前往公幹";
    } else if (card.moveToStart) target = 0;
    else if (card.moveToName) target = TILES.findIndex(destination => destination.name === card.moveToName);
    else if (card.moveToEffect) {
      for (let distance = 1; distance <= TILES.length; distance++) {
        const index = (player.position + distance) % TILES.length;
        if (TILES[index].effect === card.moveToEffect) { target = index; break; }
      }
    }
    if (Number.isInteger(target) && target >= 0) {
      const distance = (target - player.position + TILES.length) % TILES.length;
      setMessage(`${player.name}${travelLabel}${TILES[target].name}……`);
      await movePlayerBy(player, distance, { awardStart: true, label: travelLabel });
      addLog(`${player.name}${travelLabel}${TILES[target].name}並已抵達。`); renderAll();
      await wait(300); await resolveLanding(); return;
    }
    grantCardExtraRoll(player);
  }

  function grantCardExtraRoll(player) {
    hideCenterEvent(); state.phase = "ready";
    setMessage(`${player.name}獲得額外一次擲骰機會。`); addLog(`${player.name}可立即再擲骰一次。`);
    renderAll(); $("rollBtn").disabled = false; $("rollBtn").classList.remove("hidden");
    applyControlAuthority(); saveGame();
    if (player.type.startsWith("ai") && canControl()) { $("rollBtn").disabled = true; setTimeout(rollDice, 650); }
  }

  async function resolveLanding(options = {}) {
    const p = state.players[state.current], tile = TILES[p.position];
    if (tile.type === "property") {
      if (tile.owner === undefined) {
        state.pendingTile = p.position; state.pendingPurchaseMode = "buy"; setMessage(`${tile.name}售價為 ${money(tile.price)}，請選擇是否購買業權。`);
        if (p.type.startsWith("ai")) return setTimeout(aiPurchase, 650);
        state.phase = "decision"; saveGame(); openPropertyOffer(tile, p, "buy");
      } else if (tile.owner === p.id) {
        if (tile.mortgaged) {
          state.pendingTile = p.position; state.pendingPurchaseMode = "reclaim"; state.phase = "decision";
          setMessage(`${tile.name}已抵押，你可支付原價 80%（${money(purchaseCost(tile, "reclaim"))}）贖回。`);
          if (p.type.startsWith("ai")) return setTimeout(aiPurchase, 650);
          saveGame(); openPropertyOffer(tile, p, "reclaim");
        }
        else if ((tile.houses || 0) >= 4) {
          setMessage(`${tile.name}已建滿四間屋。`); finishAction();
        }
        else {
          state.pendingTile = p.position; state.phase = "decision"; setMessage(`你擁有${tile.name}，請選擇是否興建房屋。`);
          if (p.type.startsWith("ai")) setTimeout(aiBuild, 600); else { saveGame(); openBuildOffer(tile, p); }
        }
      }
      else {
        const owner = state.players[tile.owner];
        if (tile.mortgaged) {
          state.pendingTile = p.position; state.pendingPurchaseMode = "takeover"; state.phase = "decision";
          setMessage(`${tile.name}已抵押，你可按原價 ${money(tile.price)} 向銀行購入。`);
          if (p.type.startsWith("ai")) return setTimeout(aiPurchase, 650);
          saveGame(); openPropertyOffer(tile, p, "takeover");
        }
        else {
          const rentMultiplier = Math.max(1, options.rentMultiplier || 1);
          const grossRent = visitorFee(tile, owner) * rentMultiplier;
          const rent = grossRent;
          showCenterVisitorFee(tile, p, owner, rent);
          const multiplierText = rentMultiplier > 1 ? `（命運卡 ${rentMultiplier} 倍）` : rent > tile.rent ? "（包括房屋或同色地區加成）" : "";
          requestPayment(p, rent, `${p.name}停在${tile.name}，須向${owner.name}支付 ${money(rent)}${multiplierText}。`, owner.id,
            `${p.name}向${owner.name}支付${tile.name}訪客費 ${money(rent)}${multiplierText}。`);
        }
      }
    } else if (tile.type === "special") {
      p.stats.casinoVisits++;
      state.pendingTile = p.position; state.phase = "casino"; setMessage(`${p.name}進入${tile.name}，請選擇「大」或「小」並下注。`);
      if (p.type.startsWith("ai")) setTimeout(aiCasino, 650); else { saveGame(); openCasinoDialog(tile, p); }
    } else if (tile.type === "fortune" || tile.type === "event") {
      await resolveCard(p, tile);
    } else if (tile.type === "delay" && tile.effect === "prison") {
      p.jail = { attempts: 0, releaseNext: false };
      setMessage(`${p.name}入獄。下個回合可擲雙骰求釋放，或支付 ${money(PRISON_PENALTY)}。`);
      addLog(`${p.name}入獄，最多有三次擲出兩骰同點的機會。`); finishAction();
    } else if (tile.type === "delay" && tile.effect === "extraRoll") {
      state.phase = "ready"; setMessage(`${p.name}到達${tile.name}，可以再擲一次骰子。`); addLog(`${p.name}獲得額外一次擲骰機會。`);
      $("rollBtn").disabled = false;
      $("rollBtn").classList.remove("hidden");
      applyControlAuthority(); saveGame();
      if (p.type.startsWith("ai") && canControl()) { $("rollBtn").disabled = true; setTimeout(rollDice, 650); }
    } else if (tile.type === "delay") {
      p.skip = tile.skipTurns || 1; p.skipSource = tile.name;
      setMessage(`${tile.name}：接下來暫停 ${p.skip} 回合。`); addLog(`${p.name}因${tile.name}將暫停 ${p.skip} 回合。`); finishAction();
    } else if (tile.type === "rest") { p.coins += 40000; setMessage(`悠閒休息後精神回復，並獲得 ${money(40000)}。`); addLog(`${p.name}休憩期間獲得 ${money(40000)}。`); finishAction();
    } else { setMessage(`歡迎回到${tile.name}。經過或停在這裡可獲得 ${money(state.startBonus)}。`); finishAction(); }
    renderAll();
  }

  function aiPurchase() {
    const p = state.players[state.current], tile = TILES[state.pendingTile];
    const mode = state.pendingPurchaseMode || "buy", cost = purchaseCost(tile, mode);
    const completesGroup = mode !== "reclaim" && TILES.filter(t => t.group === tile.group && t.owner === p.id).length === TILES.filter(t => t.group === tile.group).length - 1;
    const reserve = p.type === "ai-smart" ? state.startingCash * (completesGroup ? .06 : .15) : state.startingCash * .09;
    const reclaimBoost = mode === "reclaim" ? state.startingCash * .075 : 0;
    const desire = p.type === "ai-smart" ? (p.coins - cost >= Math.max(0, reserve - reclaimBoost)) : (p.coins - cost >= Math.max(0, reserve - reclaimBoost) && Math.random() > .25);
    if (desire) buyProperty(); else declineProperty(false);
  }

  function buyProperty() {
    const p = state.players[state.current], index = state.pendingTile, tile = TILES[index], mode = state.pendingPurchaseMode || "buy";
    if (!tile) return;
    const cost = purchaseCost(tile, mode);
    if (p.coins < cost) return;
    if (mode === "buy" && tile.owner === undefined) {
      p.coins -= cost; p.properties.push(index); tile.owner = p.id; tile.houses = 0; tile.mortgaged = false;
      addLog(`${p.name}以 ${money(cost)} 購買${tile.name}業權。`); setMessage(`${tile.name}現在由${p.name}擁有。`);
    } else if (mode === "reclaim" && tile.owner === p.id && tile.mortgaged) {
      p.coins -= cost; tile.mortgaged = false;
      addLog(`${p.name}以 ${money(cost)} 贖回${tile.name}。`); setMessage(`${tile.name}已贖回，可再次收取訪客費及重新興建房屋。`);
    } else if (mode === "takeover" && tile.owner !== undefined && tile.owner !== p.id && tile.mortgaged) {
      const formerOwner = state.players[tile.owner];
      p.coins -= cost; formerOwner.properties = formerOwner.properties.filter(propertyIndex => propertyIndex !== index);
      if (!p.properties.includes(index)) p.properties.push(index);
      tile.owner = p.id; tile.mortgaged = false;
      addLog(`${p.name}以 ${money(cost)} 向銀行購入${tile.name}，業權由${formerOwner.name}轉移。`);
      setMessage(`${tile.name}現在由${p.name}擁有；抵押前的房屋已被拆除。`);
    } else return;
    showMoneyFlow(p.name, "城市銀行", cost, "expense");
    state.pendingTile = null; state.pendingPurchaseMode = null; renderAll(); finishAction();
  }

  function purchaseCost(tile, mode = state.pendingPurchaseMode || "buy") {
    return mode === "reclaim" ? Math.round(tile.price * .8) : tile.price;
  }

  function openPropertyOffer(tile, player, mode = "buy") {
    const cost = purchaseCost(tile, mode);
    $("propertyEyebrow").textContent = mode === "reclaim" ? "贖回抵押地產" : mode === "takeover" ? "銀行放售抵押地產" : "可購買地標業權";
    $("propertyTitle").textContent = tile.name;
    $("propertyPrice").textContent = money(cost);
    $("propertyRent").textContent = money(tile.rent);
    $("propertyBuildCost").textContent = money(houseCost(tile, player));
    $("propertyFeeSchedule").innerHTML = feeScheduleHtml(tile);
    $("propertyArt").style.setProperty("--property-color", tile.color);
    const canAfford = player.coins >= cost;
    $("dialogBuyBtn").disabled = !canAfford;
    $("dialogBuyBtn").textContent = canAfford ? `以 ${money(cost)} ${mode === "reclaim" ? "贖回" : "購買"}` : "現金不足";
    $("propertyHint").textContent = canAfford
      ? mode === "reclaim"
        ? `贖回價為原價 80%；付款後尚餘 ${money(player.coins - cost)}。抵押前房屋已拆除，可贖回後重新興建。`
        : mode === "takeover"
          ? `按原價向銀行購入；付款後尚餘 ${money(player.coins - cost)}。抵押前房屋已拆除。`
          : `購買後尚餘 ${money(player.coins - cost)}。集齊「${tile.group}」同色地區可令訪客費加倍。`
      : `尚欠 ${money(cost - player.coins)}。你可以免費放棄這次機會。`;
    $("propertyDialog").showModal();
  }

  function feeScheduleHtml(tile) {
    return Array.from({length: 5}, (_, houses) => `<div class="${houses === (tile.houses || 0) ? "current" : ""}"><span>${houses === 0 ? "空地" : `${houses} 間屋`}</span><strong>${money(baseVisitorFee(tile, houses))}</strong></div>`).join("");
  }

  function openLandInfo(tile) {
    if (tile.type !== "property" || $("propertyDialog").open || $("houseDialog").open) return;
    $("landInfoTitle").textContent = tile.name;
    $("landInfoBand").style.setProperty("--property-color", tile.color);
    $("landInfoPrice").textContent = money(tile.price);
    const owner = tile.owner === undefined ? null : state.players[tile.owner];
    $("landInfoBuildCost").textContent = money(houseCost(tile, owner));
    $("landInfoFees").innerHTML = feeScheduleHtml(tile);
    if (tile.owner === undefined) $("landInfoStatus").textContent = "可供購買・尚未建屋";
    else {
      const owner = state.players[tile.owner], fee = visitorFee(tile, owner);
      $("landInfoStatus").textContent = tile.mortgaged
        ? `${owner.name}已抵押給銀行・原業主落地可付原價 80% 贖回・其他玩家可付原價 100% 購入`
        : `${owner.name}擁有・已建 ${tile.houses || 0}／4 間屋・目前訪客費 ${money(fee)}${ownsGroup(owner, tile.group) ? "・區域套裝 ×2" : ""}`;
    }
    $("landInfoDialog").showModal();
  }

  function passProperty() {
    declineProperty(true);
  }

  function declineProperty(closeDialog) {
    const tile = TILES[state.pendingTile], p = state.players[state.current], mode = state.pendingPurchaseMode || "buy";
    const action = mode === "reclaim" ? "贖回" : "購買";
    if (tile) addLog(`${p.name}決定不${action}${tile.name}。`);
    if (tile && mode === "buy" && tile.owner === undefined && state.options.auction) {
      const tileIndex = state.pendingTile;
      state.pendingTile = null; state.pendingPurchaseMode = null;
      if (closeDialog && $("propertyDialog").open) $("propertyDialog").close();
      startAuction(tileIndex);
      return;
    }
    state.pendingTile = null; state.pendingPurchaseMode = null;
    if (closeDialog && $("propertyDialog").open) $("propertyDialog").close();
    setMessage(`你放棄${action}業權，沒有支出任何款項。`); finishAction();
  }

  function buyFromDialog() {
    $("propertyDialog").close(); buyProperty();
  }

  function startAuction(tileIndex) {
    const tile = TILES[tileIndex], participants = state.players.filter(player => !player.bankrupt).map(player => player.id);
    state.auction = { tileIndex, participants, currentId: null, highBidder: null, highBid: 0, minimum: Math.max(10000, Math.round(tile.price * .5 / 10000) * 10000), increment: Math.max(50000, Math.round(tile.price * .1 / 10000) * 10000) };
    state.phase = "auction"; hideActions();
    $("auctionTitle").textContent = `${tile.name}公開拍賣`;
    $("auctionIncrement").textContent = money(state.auction.increment);
    if (!$("auctionDialog").open) $("auctionDialog").showModal();
    nextAuctionTurn();
  }

  function nextAuctionTurn() {
    const auction = state.auction; if (!auction) return;
    if (!auction.participants.length) { finishAuction(null); return; }
    const challengers = auction.participants.filter(id => id !== auction.highBidder);
    if (auction.highBidder !== null && challengers.length === 0) { finishAuction(auction.highBidder); return; }
    const order = state.players.map(player => player.id), previousIndex = order.indexOf(auction.currentId);
    let nextId = null;
    for (let offset = 1; offset <= order.length; offset++) {
      const candidate = order[(previousIndex + offset + order.length) % order.length];
      if (auction.participants.includes(candidate) && candidate !== auction.highBidder) { nextId = candidate; break; }
    }
    if (nextId === null) { finishAuction(auction.highBidder); return; }
    auction.currentId = nextId; renderAuction();
    const bidder = state.players[nextId];
    if (bidder.type.startsWith("ai")) setTimeout(aiAuctionChoice, 550);
  }

  function renderAuction() {
    const auction = state.auction, bidder = state.players[auction.currentId];
    const nextBid = auction.highBid ? auction.highBid + auction.increment : auction.minimum;
    $("auctionBid").textContent = auction.highBid ? money(auction.highBid) : `底價 ${money(auction.minimum)}`;
    $("auctionStatus").textContent = auction.highBidder === null ? "目前尚未有人出價。" : `${state.players[auction.highBidder].name}暫時領先；尚餘 ${auction.participants.length} 位競投者。`;
    $("auctionBidder").textContent = `${bidder.characterIcon} 輪到${bidder.name}・現金 ${money(bidder.coins)}`;
    $("auctionBidBtn").disabled = bidder.coins < nextBid || bidder.type.startsWith("ai") || !canControl(bidder.id);
    $("auctionPassBtn").disabled = bidder.type.startsWith("ai") || !canControl(bidder.id);
    $("auctionBidBtn").textContent = bidder.coins >= nextBid ? `出價 ${money(nextBid)}` : "現金不足";
    // The outgoing bidder must be allowed to publish the hand-off snapshot
    // after currentId has already moved to the next device. The server still
    // validates this update against the previous authoritative bidder.
    saveGame(true);
  }

  function auctionBid() {
    const auction = state.auction; if (!auction) return;
    const bidder = state.players[auction.currentId], nextBid = auction.highBid ? auction.highBid + auction.increment : auction.minimum;
    if (bidder.coins < nextBid) return;
    auction.highBid = nextBid; auction.highBidder = bidder.id; playSfx("auction");
    addLog(`${bidder.name}為${TILES[auction.tileIndex].name}叫價 ${money(nextBid)}。`); nextAuctionTurn();
  }

  function auctionPass() {
    const auction = state.auction; if (!auction) return;
    const bidder = state.players[auction.currentId];
    auction.participants = auction.participants.filter(id => id !== bidder.id);
    addLog(`${bidder.name}退出${TILES[auction.tileIndex].name}的拍賣。`); nextAuctionTurn();
  }

  function aiAuctionChoice() {
    const auction = state.auction; if (!auction) return;
    const bidder = state.players[auction.currentId], tile = TILES[auction.tileIndex];
    const nextBid = auction.highBid ? auction.highBid + auction.increment : auction.minimum;
    const maxRate = bidder.type === "ai-smart" ? 1.2 : .9, maxBid = Math.min(bidder.coins * .72, tile.price * maxRate);
    if (nextBid <= maxBid && (bidder.type === "ai-smart" || Math.random() > .24)) auctionBid(); else auctionPass();
  }

  function finishAuction(winnerId) {
    const auction = state.auction; if (!auction) return;
    const tile = TILES[auction.tileIndex];
    if (winnerId !== null && auction.highBid > 0) {
      const winner = state.players[winnerId];
      winner.coins -= auction.highBid; winner.properties.push(auction.tileIndex); tile.owner = winner.id; tile.houses = 0; tile.houseInvestment = 0; tile.mortgaged = false;
      addLog(`${winner.name}以 ${money(auction.highBid)} 投得${tile.name}。`); setMessage(`${winner.name}投得${tile.name}。`);
      showMoneyFlow(winner.name, "城市銀行", auction.highBid, "expense"); checkMission(winner);
    } else { addLog(`${tile.name}本次流拍。`); setMessage(`${tile.name}沒有玩家出價，本次流拍。`); }
    if ($("auctionDialog").open) $("auctionDialog").close();
    // Do not publish the impossible transient combination `phase: auction`
    // with no auction payload. It can strand every other device in a room.
    state.auction = null; state.phase = "finished"; renderAll(); finishAction();
    // The last auction bidder may differ from the player whose normal turn is
    // still active. Publish the completed auction before authority returns.
    if (state.mode === "online") saveGame(true);
  }

  function houseCost(tile, player = null) {
    const base = tile.buildCost ?? Math.ceil((tile.price * .5) / 10) * 10;
    return Math.round(base);
  }
  function houseFeeMultiplier(houses) { return houses === 0 ? 1 : 2 ** houses; }
  function baseVisitorFee(tile, houses = tile.houses || 0) {
    return houses === 0 ? tile.rent : (tile.houseFees?.[houses - 1] ?? tile.rent * houseFeeMultiplier(houses));
  }
  function visitorFee(tile, owner, extraHouses = 0) {
    if (tile.mortgaged) return 0;
    const houses = Math.min(4, (tile.houses || 0) + extraHouses);
    const setRate = ownsGroup(owner, tile.group) ? 2 : 1;
    return Math.round(baseVisitorFee(tile, houses) * setRate);
  }

  function openBuildOffer(tile, player) {
    const cost = houseCost(tile, player), nextLevel = (tile.houses || 0) + 1;
    $("houseTitle").textContent = `在${tile.name}興建房屋？`;
    $("houseCash").textContent = money(player.coins);
    $("houseCost").textContent = money(cost);
    $("houseCashAfter").textContent = money(player.coins - cost);
    $("houseCashAfter").classList.toggle("negative", player.coins < cost);
    $("currentRent").textContent = money(visitorFee(tile, player));
    $("nextRent").textContent = money(visitorFee(tile, player, 1));
    $("houseArt").style.setProperty("--property-color", tile.color);
    $("houseLevel").innerHTML = Array.from({length: 4}, (_, i) => `<i class="${i < nextLevel ? "built" : ""}">⌂</i>`).join("");
    const canAfford = player.coins >= cost;
    $("buildHouseBtn").disabled = !canAfford;
    $("buildHouseBtn").textContent = canAfford ? `興建第 ${nextLevel}／4 間屋` : "現金不足";
    $("houseHint").textContent = canAfford
      ? `確認興建後，你會剩下 ${money(player.coins - cost)}。`
      : `尚欠 ${money(cost - player.coins)} 才能興建這間屋。`;
    $("houseDialog").showModal();
  }

  function buildHouse() {
    const tile = TILES[state.pendingTile], player = state.players[state.current];
    if (!tile || tile.owner !== player.id || tile.mortgaged || (tile.houses || 0) >= 4) return;
    const cost = houseCost(tile, player); if (player.coins < cost) return;
    player.coins -= cost; tile.houses = (tile.houses || 0) + 1; tile.houseInvestment = (tile.houseInvestment || 0) + cost;
    $("houseDialog").close(); state.pendingTile = null;
    addLog(`${player.name}以 ${money(cost)} 在${tile.name}興建第 ${tile.houses}／4 間屋。`);
    setMessage(`${tile.name}現有 ${tile.houses} 間屋，訪客費為 ${money(visitorFee(tile, player))}。`);
    playSfx("build");
    showMoneyFlow(player.name, "建築基金", cost, "expense"); renderAll(); finishAction();
  }

  function skipBuild() {
    const tile = TILES[state.pendingTile], player = state.players[state.current];
    if (tile) addLog(`${player.name}選擇不在${tile.name}建屋。`);
    state.pendingTile = null; $("houseDialog").close(); setMessage("沒有興建房屋，也沒有支出任何款項。"); finishAction();
  }

  function aiBuild() {
    const tile = TILES[state.pendingTile], player = state.players[state.current], cost = houseCost(tile, player);
    const reserve = player.type === "ai-smart" ? state.startingCash * .16 : state.startingCash * .1;
    const shouldBuild = player.coins - cost >= reserve && (player.type === "ai-smart" || Math.random() > .35);
    if (shouldBuild) buildHouse(); else { addLog(`${player.name}選擇不在${tile.name}建屋。`); state.pendingTile = null; finishAction(); }
  }

  function casinoConfig(game) {
    return {
      sicbo: { label: "骰寶大小", icon: "骰", choices: [["small", "小", "總和 4–10"], ["big", "大", "總和 11–17"]], hint: "三粒骰總和 4–10 為小、11–17 為大；任何圍骰大、小均輸。", odds: "勝出獲利 1:1・勝率 105／216（48.61%）・莊家優勢 2.78%" },
      roulette: { label: "輪盤單雙", icon: "輪", choices: [["odd", "單", "奇數"], ["even", "雙", "偶數"]], hint: "歐式單零輪盤；紅黑格相隔排列，本遊戲只接受單、雙投注。開出 0 時單雙均輸。", odds: "單／雙 1:1 賠率・18／37 勝率・莊家優勢 2.70%" },
      highcard: { label: "26 張牌鬥大", icon: "牌", choices: [], hint: "先設定投注，再從 26 張牌中親自選一張；揭牌後電腦會從餘下 25 張牌替莊家抽牌。A 最大，同點數由莊家勝。", odds: "勝出獲利 1:1・同點數莊家勝" },
      baccarat: { label: "免佣百家樂", icon: "百", choices: [["banker", "莊", "買莊"], ["player", "閒", "買閒"]], hint: "按正式百家樂規例逐張派牌，並依點數決定是否補第三張；派牌完成後才公布結果。", odds: "免佣規則：莊家以 6 點勝只賠 1:2；其他莊、閒勝按 1:1；和局退回投注" }
    }[game] || casinoConfig("sicbo");
  }

  function makeHighCardDeck() {
    const suits = [{ suit: "♥", red: true }, { suit: "♠", red: false }], deck = [];
    for (let rank = 1; rank <= 13; rank++) suits.forEach(({ suit, red }) => deck.push({ rank, suit, red, label: ({1:"A",11:"J",12:"Q",13:"K"})[rank] || String(rank) }));
    for (let i = deck.length - 1; i > 0; i--) { const j = rand(0, i); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    return deck;
  }

  function casinoInitialVisual(game) {
    if (game === "sicbo") return `<div class="casino-dice" aria-label="三粒骰子"><div id="casinoDie1" class="die casino-die empty-die">?</div><div id="casinoDie2" class="die casino-die empty-die">?</div><div id="casinoDie3" class="die casino-die empty-die">?</div></div>`;
    if (game === "roulette") return `<div class="roulette-stage" aria-label="輪盤與輪盤珠"><div id="rouletteWheel" class="roulette-wheel">?</div><div id="rouletteBallTrack" class="roulette-ball-track" aria-hidden="true"><i></i></div></div>`;
    if (game === "highcard") return `<div class="highcard-deck" aria-label="26 張背面牌">${Array.from({length: 26}, (_, index) => `<button type="button" class="deck-card" data-card-index="${index}" aria-label="抽第 ${index + 1} 張牌"><span>澳</span></button>`).join("")}</div>`;
    return `<div class="card-table"><div class="card-hand"><span>閒家</span><div class="playing-cards"><i class="playing-card">?</i><i class="playing-card">?</i></div></div><div class="card-hand"><span>莊家</span><div class="playing-cards"><i class="playing-card">?</i><i class="playing-card">?</i></div></div></div>`;
  }

  function casinoMoney(amount) { return `HK$${Math.round(Number(amount) / 1000)}K`; }
  function readCasinoBet(maxBet) {
    const input = $("casinoBet"), maxK = Math.min(1000, Math.floor(maxBet / 10000) * 10);
    if (maxK < 10) return 0;
    const enteredK = Number(input.value), safeK = Number.isFinite(enteredK) ? enteredK : 100;
    const betK = Math.min(maxK, Math.max(10, Math.round(safeK / 10) * 10));
    input.value = betK;
    return betK * 1000;
  }

  function openCasinoDialog(tile, player) {
    const maxBet = Math.min(state.casinoMaxBet, Math.max(0, player.coins));
    state.casinoGame = tile.casinoGame || "sicbo"; state.casinoChoice = state.casinoGame === "highcard" ? "draw" : null; state.casinoDeck = state.casinoGame === "highcard" ? makeHighCardDeck() : null;
    const config = casinoConfig(state.casinoGame);
    $("casinoChip").textContent = config.icon; $("casinoGameLabel").textContent = `特殊設施・${config.label}`; $("casinoTitle").textContent = tile.name;
    $("casinoGameVisual").innerHTML = casinoInitialVisual(state.casinoGame);
    $("casinoChoices").className = `casino-choices ${config.choices.length === 4 ? "four-way" : ""} ${config.choices.length ? "" : "hidden"}`;
    const canBet = maxBet >= 10000, maxK = Math.min(1000, Math.floor(maxBet / 10000) * 10);
    $("casinoChoices").innerHTML = config.choices.map(([value, title, detail]) => `<button type="button" data-choice="${value}" ${!canBet ? "disabled" : ""}><strong>${title}</strong><span>${detail}</span></button>`).join("");
    $("casinoCash").textContent = money(player.coins); $("casinoLimit").textContent = canBet ? `10K–${maxK}K` : "不足 10K";
    $("casinoBet").max = Math.min(1000, maxK); $("casinoBet").value = canBet ? Math.min(100, maxK) : 0; $("casinoBet").disabled = !canBet;
    $("casinoHint").textContent = canBet ? config.hint : "現金不足 HK$10K，本次不能下注。"; $("casinoOdds").textContent = config.odds;
    $("casinoRollBtn").classList.toggle("hidden", state.casinoGame === "highcard" && canBet);
    $("casinoSkipBtn").disabled = false;
    $("casinoRollBtn").disabled = canBet ? !state.casinoChoice : false;
    $("casinoRollBtn").textContent = !canBet ? "現金不足 10K・離開娛樂場" : "選擇投注項目";
    $("casinoDialog").showModal();
  }

  function skipCasino() {
    if (state.phase !== "casino") return;
    const player = state.players[state.current], tile = TILES[state.pendingTile];
    $("casinoDialog").close();
    addLog(`${player.name}在${tile?.name || "娛樂場"}選擇不投注。`);
    setMessage(`${player.name}選擇不投注並離開娛樂場。`);
    state.pendingTile = null; state.casinoChoice = null; state.casinoGame = null; state.casinoDeck = null;
    renderAll();
    finishAction();
  }

  function casinoChoiceText(choice) {
    return ({ small: "小", big: "大", odd: "單", even: "雙", red: "紅", black: "黑", banker: "莊", player: "閒", draw: "鬥大" })[choice] || choice;
  }

  function selectCasinoChoice(choice) {
    state.casinoChoice = choice;
    document.querySelectorAll("#casinoChoices button").forEach(button => button.classList.toggle("selected", button.dataset.choice === choice));
    const player = state.players[state.current], maxBet = Math.min(state.casinoMaxBet, Math.max(0, player.coins));
    $("casinoRollBtn").disabled = maxBet < 10000;
    $("casinoRollBtn").textContent = maxBet >= 10000 ? `投注「${casinoChoiceText(choice)}」並開始` : "現金不足 10K・離開娛樂場";
  }

  function drawCard() {
    const rank = rand(1, 13), suits = ["♥", "♦", "♣", "♠"], suit = suits[rand(0, suits.length - 1)];
    return { rank, suit, label: ({1:"A",11:"J",12:"Q",13:"K"})[rank] || String(rank), red: suit === "♥" || suit === "♦", baccarat: rank >= 10 ? 0 : rank };
  }
  function cardHtml(card) { return `<i class="playing-card ${card.red ? "red" : ""}">${card.label}${card.suit}</i>`; }
  function handHtml(label, cards, totalText = "") { return `<div class="card-hand"><span>${label}</span><div class="playing-cards">${cards.map(cardHtml).join("")}</div>${totalText ? `<strong>${totalText}</strong>` : ""}</div>`; }

  function resolveSicbo(choice) {
    const dice = [rand(1, 6), rand(1, 6), rand(1, 6)], total = dice.reduce((sum, value) => sum + value, 0), triple = dice[0] === dice[1] && dice[1] === dice[2];
    const result = triple ? "triple" : total >= 11 ? "big" : "small", resultText = triple ? "圍骰" : result === "big" ? "大" : "小";
    return { won: !triple && result === choice, push: false, title: resultText, summary: `${dice.join("・")}（總和 ${total}，${resultText}）`, dice };
  }

  function resolveRoulette(choice) {
    const number = rand(0, 36), redNumbers = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
    const color = number === 0 ? "green" : redNumbers.has(number) ? "red" : "black";
    const parity = number === 0 ? "zero" : number % 2 ? "odd" : "even";
    const won = choice === color || choice === parity;
    return { won, push: false, title: number === 0 ? "綠色 0" : `${number}・${color === "red" ? "紅" : "黑"}・${parity === "odd" ? "單" : "雙"}`, summary: `輪盤開出 ${number}${number === 0 ? "（綠色）" : `（${color === "red" ? "紅" : "黑"}、${parity === "odd" ? "單" : "雙"}）`}`, number, color };
  }

  function resolveHighCard(playerCard = null, bankerCard = null) {
    const deck = makeHighCardDeck();
    if (!playerCard) playerCard = deck.shift();
    if (!bankerCard) bankerCard = deck.shift();
    const score = card => card.rank === 1 ? 14 : card.rank, won = score(playerCard) > score(bankerCard);
    return { won, push: false, title: won ? "閒贏" : "莊贏", summary: `閒家 ${playerCard.label}${playerCard.suit}；莊家 ${bankerCard.label}${bankerCard.suit}${score(playerCard) === score(bankerCard) ? "（同點莊勝）" : ""}`, playerCards: [playerCard], bankerCards: [bankerCard] };
  }

  async function drawHighCard(cardIndex) {
    if (state.phase !== "casino" || state.casinoGame !== "highcard" || !state.casinoDeck) return;
    const player = state.players[state.current], maxBet = Math.min(state.casinoMaxBet, Math.max(0, player.coins));
    if (maxBet < 10000) return;
    const index = Number(cardIndex); if (!Number.isInteger(index) || index < 0 || index >= state.casinoDeck.length) return;
    const input = $("casinoBet"), bet = readCasinoBet(maxBet);
    input.disabled = true; state.phase = "casino-rolling";
    $("casinoSkipBtn").disabled = true;
    document.querySelectorAll(".deck-card").forEach(card => { card.disabled = true; card.classList.toggle("selected", Number(card.dataset.cardIndex) === index); });
    const playerCard = state.casinoDeck[index]; playSfx("card");
    $("casinoHint").textContent = `你選了第 ${index + 1} 張牌，正在揭牌……`;
    await wait(550);
    const remaining = state.casinoDeck.filter((_, deckIndex) => deckIndex !== index), bankerCard = remaining.splice(rand(0, remaining.length - 1), 1)[0];
    $("casinoGameVisual").innerHTML = `<div class="card-table">${handHtml("閒家", [playerCard])}${handHtml("莊家・電腦代抽", [], "正在抽牌……")}</div>`;
    await wait(650);
    const outcome = resolveHighCard(playerCard, bankerCard); renderCasinoOutcome("highcard", outcome); settleCasinoOutcome(player, "draw", bet, "highcard", outcome);
    await wait(1400); $("casinoDialog").close(); finishAction();
  }

  function baccaratTotal(cards) { return cards.reduce((sum, card) => sum + card.baccarat, 0) % 10; }
  function resolveBaccarat(choice) {
    const playerCards = [drawCard()], bankerCards = [drawCard()]; playerCards.push(drawCard()); bankerCards.push(drawCard());
    let playerTotal = baccaratTotal(playerCards), bankerTotal = baccaratTotal(bankerCards), playerThird = null;
    if (playerTotal < 8 && bankerTotal < 8) {
      if (playerTotal <= 5) { playerThird = drawCard(); playerCards.push(playerThird); }
      const third = playerThird?.baccarat;
      const bankerDraws = playerThird === null ? bankerTotal <= 5 : bankerTotal <= 2 || (bankerTotal === 3 && third !== 8) || (bankerTotal === 4 && third >= 2 && third <= 7) || (bankerTotal === 5 && third >= 4 && third <= 7) || (bankerTotal === 6 && third >= 6 && third <= 7);
      if (bankerDraws) bankerCards.push(drawCard());
    }
    playerTotal = baccaratTotal(playerCards); bankerTotal = baccaratTotal(bankerCards);
    const winner = playerTotal === bankerTotal ? "tie" : playerTotal > bankerTotal ? "player" : "banker";
    const halfPay = winner === "banker" && bankerTotal === 6;
    return { won: winner === choice, push: winner === "tie", payoutMultiplier: halfPay ? .5 : 1, halfPay, title: winner === "tie" ? "和局" : winner === "player" ? "閒贏" : "莊贏", summary: `閒家 ${playerTotal} 點；莊家 ${bankerTotal} 點${halfPay ? "（莊 6 點半賠）" : ""}`, playerCards, bankerCards, playerTotal, bankerTotal };
  }

  async function animateBaccaratDeal(outcome) {
    const shownPlayer = [], shownBanker = [];
    const render = message => {
      $("casinoGameVisual").innerHTML = `<div class="card-table">${handHtml("閒家", shownPlayer, shownPlayer.length ? `${baccaratTotal(shownPlayer)} 點` : "等待派牌")}${handHtml("莊家", shownBanker, shownBanker.length ? `${baccaratTotal(shownBanker)} 點` : "等待派牌")}</div>`;
      $("casinoHint").textContent = message;
    };
    const deal = async (hand, card, message) => { playSfx("card"); hand.push(card); render(message); await wait(560); };
    render("開始派牌……"); await wait(360);
    await deal(shownPlayer, outcome.playerCards[0], "閒家第一張牌");
    await deal(shownBanker, outcome.bankerCards[0], "莊家第一張牌");
    await deal(shownPlayer, outcome.playerCards[1], "閒家第二張牌");
    await deal(shownBanker, outcome.bankerCards[1], "莊家第二張牌");
    if (outcome.playerCards[2]) await deal(shownPlayer, outcome.playerCards[2], "按規例：閒家補第三張牌");
    if (outcome.bankerCards[2]) await deal(shownBanker, outcome.bankerCards[2], "按規例：莊家補第三張牌");
    render("派牌完成，現在公布結果……"); await wait(500);
  }

  function resolveCasinoOutcome(game, choice) {
    if (game === "roulette") return resolveRoulette(choice);
    if (game === "highcard") return resolveHighCard();
    if (game === "baccarat") return resolveBaccarat(choice);
    return resolveSicbo(choice);
  }

  function renderCasinoOutcome(game, outcome) {
    if (game === "sicbo") {
      outcome.dice.forEach((value, index) => { const die = $(`casinoDie${index + 1}`); renderDie(die, value); die.classList.remove("rolling"); });
    } else if (game === "roulette") {
      const resultColor = outcome.color === "red" ? "#a62938" : outcome.color === "black" ? "#272e31" : "#196847";
      $("casinoGameVisual").innerHTML = `<div class="roulette-stage stopped"><div class="roulette-wheel roulette-result" style="--roulette-result:${resultColor}">${outcome.number}</div><div class="roulette-ball-track roulette-ball-stopped" aria-hidden="true"><i></i></div></div>`;
    } else {
      $("casinoGameVisual").innerHTML = `<div class="card-table">${handHtml("閒家", outcome.playerCards, outcome.playerTotal === undefined ? "" : `${outcome.playerTotal} 點`)}${handHtml("莊家", outcome.bankerCards, outcome.bankerTotal === undefined ? "" : `${outcome.bankerTotal} 點`)}</div>`;
    }
    $("casinoHint").textContent = outcome.summary;
  }

  function settleCasinoOutcome(player, choice, bet, game, outcome) {
    const winnings = Math.round(bet * (outcome.payoutMultiplier ?? 1));
    if (!outcome.push) player.coins += outcome.won ? winnings : -bet;
    const resultText = outcome.push ? "和局，退回投注" : outcome.won ? `贏得 ${casinoMoney(winnings)}${outcome.halfPay ? "（莊 6 點半賠）" : ""}` : `輸掉 ${casinoMoney(bet)}`;
    addLog(`${player.name}在${casinoConfig(game).label}投注${casinoChoiceText(choice)} ${casinoMoney(bet)}；${outcome.summary}，${resultText}。`);
    setMessage(`${outcome.summary}，${resultText}。`);
    showCenterCasinoOutcome(casinoConfig(game).label, outcome.title, outcome.summary, outcome.won ? winnings : bet, outcome.won, outcome.push);
    if (!outcome.push) showMoneyFlow(outcome.won ? "娛樂場" : player.name, outcome.won ? player.name : "娛樂場", outcome.won ? winnings : bet, outcome.won ? "income" : "expense");
    state.pendingTile = null; state.casinoChoice = null; state.casinoGame = null; state.casinoDeck = null; renderAll();
  }

  async function playCasino() {
    const player = state.players[state.current], maxBet = Math.min(state.casinoMaxBet, Math.max(0, player.coins));
    if (maxBet < 10000) { $("casinoDialog").close(); addLog(`${player.name}現金不足 HK$10K，離開娛樂場。`); state.pendingTile = null; finishAction(); return; }
    if (!state.casinoChoice) return;
    const bet = readCasinoBet(maxBet);
    $("casinoRollBtn").disabled = true; $("casinoSkipBtn").disabled = true; state.phase = "casino-rolling";
    const game = state.casinoGame, choice = state.casinoChoice;
    let outcome;
    if (game === "sicbo") {
      const diceElements = [$("casinoDie1"), $("casinoDie2"), $("casinoDie3")]; diceElements.forEach(die => die.classList.add("rolling"));
      for (let frame = 0; frame < 10; frame++) { playSfx("dice"); diceElements.forEach(die => renderDie(die, rand(1, 6))); await wait(70 + frame * 6); }
    } else if (game === "roulette") {
      $("rouletteWheel").classList.add("spinning");
      $("rouletteBallTrack").classList.add("spinning");
      $("casinoHint").textContent = "輪盤與輪盤珠正在高速轉動……";
      const spinDuration = 5000 + rand(0, 1000), frames = 38, frameDelay = Math.round(spinDuration / frames);
      for (let frame = 0; frame < frames; frame++) {
        playSfx("roulette");
        $("rouletteWheel").textContent = rand(0, 36);
        if (frame === 27) $("casinoHint").textContent = "輪盤珠正在減速，準備停定……";
        await wait(frameDelay);
      }
      outcome = resolveRoulette(choice);
    } else if (game === "baccarat") {
      outcome = resolveBaccarat(choice);
      await animateBaccaratDeal(outcome);
    } else { $("casinoGameVisual").innerHTML = `<div class="casino-draw-note">正在洗牌及派牌……</div>`; await wait(850); }
    outcome ||= resolveCasinoOutcome(game, choice); renderCasinoOutcome(game, outcome); settleCasinoOutcome(player, choice, bet, game, outcome);
    await wait(1250); $("casinoDialog").close(); finishAction();
  }

  function aiCasino() {
    const player = state.players[state.current], tile = TILES[state.pendingTile], game = tile?.casinoGame || "sicbo", config = casinoConfig(game);
    const maxBet = Math.min(state.casinoMaxBet, Math.max(0, player.coins));
    if (maxBet < 10000) { addLog(`${player.name}現金不足 HK$10K，離開娛樂場。`); state.pendingTile = null; finishAction(); return; }
    const target = player.type === "ai-smart" ? player.coins * .1 : player.coins * .2;
    const bet = Math.min(maxBet, Math.max(10000, Math.round(target / 10000) * 10000));
    const choices = config.choices.map(([value]) => value), choice = game === "highcard" ? "draw" : choices[rand(0, choices.length - 1)];
    settleCasinoOutcome(player, choice, bet, game, resolveCasinoOutcome(game, choice)); finishAction();
  }

  function openPrisonDialog(player) {
    const attempts = player.jail?.attempts || 0, remaining = Math.max(0, 3 - attempts);
    $("prisonTitle").textContent = `${player.name}的監獄回合`;
    $("prisonAttempts").textContent = `已嘗試 ${attempts}／3 次・尚餘 ${remaining} 次機會`;
    $("prisonCash").textContent = money(player.coins);
    $("prisonPayBtn").textContent = `支付 ${money(PRISON_PENALTY)}`;
    $("prisonRollBtn").disabled = false; $("prisonPayBtn").disabled = false;
    [$("prisonDie1"), $("prisonDie2")].forEach(die => { die.className = "die prison-die empty-die"; die.textContent = "?"; });
    if (!$("prisonDialog").open) $("prisonDialog").showModal();
  }

  async function rollPrisonDice() {
    const player = state.players[state.current];
    if (state.phase !== "prison" || !player.jail) return;
    state.phase = "prison-rolling"; $("prisonRollBtn").disabled = true; $("prisonPayBtn").disabled = true;
    const diceElements = [$("prisonDie1"), $("prisonDie2")];
    diceElements.forEach(die => die.classList.add("rolling")); showCenterDice(true);
    for (let frame = 0; frame < 10; frame++) {
      playSfx("dice");
      const preview = [rand(1, 6), rand(1, 6)];
      diceElements.forEach((die, index) => renderDie(die, preview[index]));
      renderDie($("centerDie1"), preview[0]); renderDie($("centerDie2"), preview[1]);
      await wait(70 + frame * 6);
    }
    const dice = [rand(1, 6), rand(1, 6)], doubles = dice[0] === dice[1];
    diceElements.forEach((die, index) => { renderDie(die, dice[index]); die.classList.remove("rolling"); });
    renderDie($("centerDie1"), dice[0]); renderDie($("centerDie2"), dice[1]);
    $("centerDiceTotal").textContent = `${dice[0]} + ${dice[1]}${doubles ? "・同點！" : "・未能配對"}`;
    player.jail.attempts++;
    if (doubles) {
      player.jail.releaseNext = true;
      setMessage(`${player.name}擲出 ${dice[0]}・${dice[1]} 同點，下個回合獲釋。`);
      addLog(`${player.name}在第 ${player.jail.attempts} 次嘗試擲出兩骰同點，下個回合獲釋。`);
      await wait(1000); $("prisonDialog").close(); hideCenterDice(); renderAll(); finishAction();
    } else if (player.jail.attempts >= 3) {
      player.jail.releaseNext = true;
      setMessage(`${player.name}三次未能擲出兩骰同點，須支付 ${money(PRISON_PENALTY)}。`);
      addLog(`${player.name}三次嘗試失敗，須支付監獄罰款 ${money(PRISON_PENALTY)}，下個回合獲釋。`);
      await wait(1000); $("prisonDialog").close(); hideCenterDice(); renderAll();
      requestPayment(player, PRISON_PENALTY, "三次未能擲出兩骰同點，須支付監獄罰款。", null, `${player.name}支付監獄罰款 ${money(PRISON_PENALTY)}，下個回合獲釋。`);
    } else {
      const remaining = 3 - player.jail.attempts;
      setMessage(`${player.name}未擲出兩骰同點，尚餘 ${remaining} 次機會。`);
      addLog(`${player.name}第 ${player.jail.attempts} 次出獄擲骰失敗，尚餘 ${remaining} 次。`);
      await wait(1000); $("prisonDialog").close(); hideCenterDice(); renderAll(); finishAction();
    }
  }

  function payPrisonPenalty() {
    const player = state.players[state.current];
    if (state.phase !== "prison" || !player.jail) return;
    $("prisonDialog").close(); player.jail.releaseNext = true;
    addLog(`${player.name}選擇支付監獄罰款 ${money(PRISON_PENALTY)}，下個回合獲釋。`);
    requestPayment(player, PRISON_PENALTY, `支付 ${money(PRISON_PENALTY)} 可於下個回合獲釋。`, null, `${player.name}支付監獄罰款 ${money(PRISON_PENALTY)}，下個回合獲釋。`);
  }

  function aiPrisonChoice() {
    const player = state.players[state.current];
    if (!player.jail || state.phase !== "prison") return;
    const shouldPay = player.coins >= PRISON_PENALTY && (player.type === "ai-smart" ? player.jail.attempts >= 1 : Math.random() < .2);
    if (shouldPay) payPrisonPenalty(); else rollPrisonDice();
  }

  function mortgageValue(tile) { return Math.floor((tile.price + (tile.houseInvestment || 0)) * .5); }
  function mortgageProperty(player, tile) {
    const housesRemoved = tile.houses || 0;
    // Calculate proceeds before demolition so the player still receives 50%
    // of the land purchase price plus all construction investment.
    const proceeds = mortgageValue(tile);
    tile.mortgaged = true;
    tile.houses = 0;
    tile.houseInvestment = 0;
    player.coins += proceeds;
    const demolition = housesRemoved ? `，該地產的 ${housesRemoved} 間房屋已全部拆除` : "";
    addLog(`${player.name}向銀行抵押${tile.name}並獲得 ${money(proceeds)}${demolition}。`);
    return proceeds;
  }
  function mortgageableProperties(player) { return player.properties.filter(i => TILES[i].owner === player.id && !TILES[i].mortgaged); }
  function propertyAssetValue(player) { return player.properties.reduce((sum, i) => sum + (TILES[i].mortgaged ? 0 : TILES[i].price + (TILES[i].houseInvestment || 0)), 0); }
  function totalAssetValue(player) { return player.coins + propertyAssetValue(player); }
  function mortgageableAssetValue(player) { return mortgageableProperties(player).reduce((sum, i) => sum + mortgageValue(TILES[i]), 0); }

  function openPlayerScore(playerId) {
    const player = state.players.find(candidate => candidate.id === Number(playerId));
    if (!player) return;
    const mortgageableCount = mortgageableProperties(player).length;
    $("playerScoreName").textContent = `${player.characterIcon} ${player.name}`;
    $("playerScoreCash").textContent = money(player.coins);
    $("playerScoreProperty").textContent = money(propertyAssetValue(player));
    $("playerScoreTotal").textContent = money(totalAssetValue(player));
    $("playerScoreMortgage").textContent = money(mortgageableAssetValue(player));
    const completedGroups = [...new Set(player.properties.map(index => TILES[index].group).filter(group => ownsGroup(player, group)))];
    $("playerScoreNote").textContent = `${player.properties.length} 份業權，其中 ${mortgageableCount} 份目前可抵押。${completedGroups.length ? `已完成區域套裝：${completedGroups.join("、")}（訪客費 ×2）。` : "尚未完成區域套裝。"}總資產按現金、未抵押地產購入價及實際房屋投資計算；可抵押價值為相關總投資額的 50%。`;
    $("playerBonusInfo").innerHTML = "";
    $("playerScoreDialog").showModal();
  }

  function openTradeDialog() {
    if (!state.options.trade || state.phase !== "ready") return;
    const proposer = state.players[state.current], targets = state.players.filter(player => player.id !== proposer.id && !player.bankrupt);
    if (!targets.length) return;
    state.trade = { proposerId: proposer.id, targetId: targets[0].id, offerIndex: null, requestIndex: null, cash: 0 };
    $("tradeTarget").innerHTML = targets.map(player => `<option value="${player.id}">${player.characterIcon} ${escapeHtml(player.name)}</option>`).join("");
    $("tradeBuilder").classList.remove("hidden"); $("tradeReview").classList.add("hidden");
    $("tradeHint").textContent = "雙方至少需要交換一份地產，或加入現金條件。";
    $("tradeCash").value = 0; $("tradeCash").max = Math.max(0, proposer.coins);
    state.phase = "trade"; hideActions(); renderTradePropertyChoices();
    $("tradeDialog").showModal();
  }

  function renderTradePropertyChoices() {
    const trade = state.trade; if (!trade) return;
    trade.targetId = Number($("tradeTarget").value);
    const proposer = state.players[trade.proposerId], target = state.players[trade.targetId];
    const propertyOptions = player => `<option value="">不交換地產</option>${player.properties.filter(index => !TILES[index].mortgaged).map(index => `<option value="${index}">${escapeHtml(TILES[index].name)}・${money(TILES[index].price + (TILES[index].houseInvestment || 0))}</option>`).join("")}`;
    $("tradeOfferProperty").innerHTML = propertyOptions(proposer);
    $("tradeRequestProperty").innerHTML = propertyOptions(target);
  }

  function proposeTrade() {
    const trade = state.trade; if (!trade) return;
    const proposer = state.players[trade.proposerId], target = state.players[Number($("tradeTarget").value)];
    trade.targetId = target.id;
    trade.offerIndex = $("tradeOfferProperty").value === "" ? null : Number($("tradeOfferProperty").value);
    trade.requestIndex = $("tradeRequestProperty").value === "" ? null : Number($("tradeRequestProperty").value);
    trade.cash = Math.min(proposer.coins, Math.max(0, Math.floor(Number($("tradeCash").value) || 0)));
    if (trade.offerIndex === null && trade.requestIndex === null) { $("tradeHint").textContent = "請至少選擇一份地產作交換；現金可用來補足差價。"; return; }
    const summary = tradeSummaryHtml(trade);
    if (target.type.startsWith("ai")) {
      const received = (trade.offerIndex === null ? 0 : tradePropertyValue(trade.offerIndex)) + trade.cash;
      const surrendered = trade.requestIndex === null ? 0 : tradePropertyValue(trade.requestIndex);
      const accepts = received >= surrendered * (target.type === "ai-smart" ? .95 : .85);
      if (accepts) applyTrade(); else rejectTrade(`${target.name}認為條件不合適，拒絕交易。`);
      return;
    }
    if (state.mode === "online") {
      state.phase = "trade-review";
      if ($("tradeDialog").open) $("tradeDialog").close();
      setMessage(`交易提案已送出，等待${target.name}接受或拒絕……`);
      addLog(`${proposer.name}向${target.name}提出地產交易。`);
      renderAll(); applyControlAuthority();
      saveGame(true);
      return;
    }
    $("tradeReviewTitle").textContent = `${target.characterIcon} ${target.name}，請確認交易`;
    $("tradeSummary").innerHTML = summary;
    $("tradeBuilder").classList.add("hidden"); $("tradeReview").classList.remove("hidden");
  }

  function tradePropertyValue(index) { const tile = TILES[index]; return tile.price + (tile.houseInvestment || 0); }
  function tradeSummaryHtml(trade) {
    const proposer = state.players[trade.proposerId], target = state.players[trade.targetId];
    const offer = trade.offerIndex === null ? "沒有地產" : `${TILES[trade.offerIndex].name}（${money(tradePropertyValue(trade.offerIndex))}）`;
    const request = trade.requestIndex === null ? "沒有地產" : `${TILES[trade.requestIndex].name}（${money(tradePropertyValue(trade.requestIndex))}）`;
    return `<div><b>${escapeHtml(proposer.name)}交出</b><br>${escapeHtml(offer)}${trade.cash ? `＋${money(trade.cash)} 現金` : ""}</div><div><b>${escapeHtml(target.name)}交出</b><br>${escapeHtml(request)}</div>`;
  }

  function transferProperty(index, from, to) {
    if (index === null) return;
    from.properties = from.properties.filter(propertyIndex => propertyIndex !== index);
    if (!to.properties.includes(index)) to.properties.push(index);
    TILES[index].owner = to.id;
  }

  function applyTrade() {
    const trade = state.trade; if (!trade) return;
    if (state.mode === "online" && state.phase === "trade-review" && !canControl(trade.targetId)) return;
    const proposer = state.players[trade.proposerId], target = state.players[trade.targetId];
    if (trade.cash > proposer.coins || (trade.offerIndex !== null && TILES[trade.offerIndex].owner !== proposer.id) || (trade.requestIndex !== null && TILES[trade.requestIndex].owner !== target.id)) { rejectTrade("交易條件已經改變，交易取消。"); return; }
    transferProperty(trade.offerIndex, proposer, target); transferProperty(trade.requestIndex, target, proposer);
    proposer.coins -= trade.cash; target.coins += trade.cash;
    const logText = `${proposer.name}與${target.name}完成交易：${trade.offerIndex === null ? "沒有地產" : TILES[trade.offerIndex].name}${trade.cash ? `及 ${money(trade.cash)}` : ""}，交換${trade.requestIndex === null ? "沒有地產" : TILES[trade.requestIndex].name}。`;
    addLog(logText); setMessage(logText);
    if (trade.cash) showMoneyFlow(proposer.name, target.name, trade.cash, "expense");
    if ($("tradeDialog").open) $("tradeDialog").close(); state.trade = null; state.phase = "ready";
    checkMission(proposer); checkMission(target); renderAll(); $("rollBtn").classList.remove("hidden"); $("tradeBtn").classList.remove("hidden"); applyControlAuthority();
    playSfx("trade");
    if (state.mode === "online") saveGame(true);
  }

  function rejectTrade(message = "交易被拒絕，雙方資產沒有改變。") {
    if (state.mode === "online" && state.phase === "trade-review" && state.trade && !canControl(state.trade.targetId)) return;
    addLog(message); setMessage(message); if ($("tradeDialog").open) $("tradeDialog").close();
    state.trade = null; state.phase = "ready"; renderAll(); $("rollBtn").classList.remove("hidden"); if (state.options.trade) $("tradeBtn").classList.remove("hidden"); applyControlAuthority();
    if (state.mode === "online") saveGame(true);
  }

  function closeTradeDialog() {
    if (state.mode === "online" && state.phase === "trade-review") {
      if (canControl(state.trade?.targetId)) rejectTrade(`${state.players[state.trade.targetId].name}拒絕了交易。`);
      return;
    }
    if ($("tradeDialog").open) $("tradeDialog").close(); state.trade = null; state.phase = "ready";
    setMessage(`${state.players[state.current].name}，準備好後請擲骰子。`); $("rollBtn").classList.remove("hidden"); if (state.options.trade) $("tradeBtn").classList.remove("hidden");
  }

  function requestPayment(player, amount, reason, creditorId, successLog) {
    if (player.coins >= amount) {
      player.coins -= amount;
      if (creditorId !== null) state.players[creditorId].coins += amount;
      addLog(successLog); setMessage(successLog); renderAll();
      showMoneyFlow(player.name, creditorId !== null ? state.players[creditorId].name : "城市銀行", amount, "expense");
      if (creditorId !== null) { $("turnCard").classList.add("penalty-flash"); setTimeout(() => $("turnCard").classList.remove("penalty-flash"), 900); }
      finishAction(); return;
    }
    state.pendingDebt = { playerId: player.id, amount, reason, creditorId, successLog, selectedMortgages: [] };
    state.phase = "mortgage";
    if (mortgageableProperties(player).length === 0) { settlePendingDebt(); return; }
    if (player.type.startsWith("ai")) setTimeout(aiMortgage, 500); else { saveGame(); openMortgageDialog(); }
  }

  function openMortgageDialog() {
    const debt = state.pendingDebt, player = state.players[debt.playerId];
    $("mortgageReason").textContent = debt.reason;
    renderMortgageDialog(player, debt);
    if (!$("mortgageDialog").open) $("mortgageDialog").showModal();
  }

  function renderMortgageDialog(player, debt) {
    const available = mortgageableProperties(player);
    debt.selectedMortgages = (debt.selectedMortgages || []).filter(index => available.includes(index));
    const selectedProceeds = debt.selectedMortgages.reduce((sum, index) => sum + mortgageValue(TILES[index]), 0);
    const projectedCash = player.coins + selectedProceeds;
    $("mortgageCash").textContent = debt.selectedMortgages.length ? `${money(player.coins)} → ${money(projectedCash)}` : money(player.coins);
    $("mortgageDue").textContent = money(debt.amount);
    $("mortgageShortfall").textContent = money(Math.max(0, debt.amount - projectedCash));
    $("mortgageChoices").innerHTML = "";
    available.forEach(index => {
      const tile = TILES[index], label = document.createElement("label");
      label.className = "mortgage-choice";
      label.innerHTML = `<input type="checkbox" data-mortgage-index="${index}" ${debt.selectedMortgages.includes(index) ? "checked" : ""}><span style="--property-color:${tile.color}"></span><div><strong>${escapeHtml(tile.name)}</strong><small>購入價 ${money(tile.price)}・${tile.houses || 0} 間屋${tile.houses ? "（抵押後全部拆除）" : ""}</small></div><b>+${money(mortgageValue(tile))}</b>`;
      label.querySelector("input").addEventListener("change", event => {
        debt.selectedMortgages = event.target.checked
          ? [...new Set([...debt.selectedMortgages, index])]
          : debt.selectedMortgages.filter(selectedIndex => selectedIndex !== index);
        renderMortgageDialog(player, debt);
      });
      $("mortgageChoices").append(label);
    });
    const enough = projectedCash >= debt.amount, selectedAll = debt.selectedMortgages.length === available.length;
    $("mortgagePayBtn").disabled = debt.selectedMortgages.length === 0 || (!enough && !selectedAll);
    $("mortgagePayBtn").textContent = enough
      ? `確認抵押 ${debt.selectedMortgages.length} 項並支付 ${money(debt.amount)}`
      : selectedAll ? "確認抵押全部地產並結算" : "請繼續選擇地產";
  }

  function confirmMortgageSelection() {
    const debt = state.pendingDebt; if (!debt) return;
    const player = state.players[debt.playerId], selected = debt.selectedMortgages || [];
    if (!selected.length) return;
    selected.forEach(index => {
      const tile = TILES[index];
      if (!tile || tile.owner !== player.id || tile.mortgaged) return;
      mortgageProperty(player, tile);
    });
    settlePendingDebt();
  }

  function settlePendingDebt() {
    const debt = state.pendingDebt; if (!debt) return;
    const player = state.players[debt.playerId];
    player.coins -= debt.amount;
    if (debt.creditorId !== null) state.players[debt.creditorId].coins += debt.amount;
    if ($("mortgageDialog").open) $("mortgageDialog").close();
    state.pendingDebt = null;
    if (player.coins >= 0) {
      addLog(debt.successLog); setMessage(`${debt.successLog} 抵押所得已足夠付款。`);
      showMoneyFlow(player.name, debt.creditorId !== null ? state.players[debt.creditorId].name : "城市銀行", debt.amount, "expense");
    }
    else { addLog(`${player.name}結餘跌至 ${money(player.coins)}，宣告破產。`); setMessage(`${player.name}的結餘為 ${money(player.coins)}，已破產出局。`); checkBankruptcy(player); }
    renderAll();
    if (state.players.filter(p => !p.bankrupt).length <= 1) { finishGame(); return; }
    finishAction();
  }

  function aiMortgage() {
    const debt = state.pendingDebt, player = state.players[debt.playerId];
    const choices = mortgageableProperties(player).sort((a, b) => mortgageValue(TILES[a]) - mortgageValue(TILES[b]));
    while (player.coins < debt.amount && choices.length) {
      const index = choices.shift(), tile = TILES[index];
      mortgageProperty(player, tile);
    }
    settlePendingDebt();
  }

  function finishAction() {
    hideActions(); state.phase = "finished"; const p = state.players[state.current]; if (checkMission(p)) renderAll();
    saveGame();
    applyControlAuthority();
    if (p.type.startsWith("ai") && canControl()) setTimeout(endTurn, 700);
    else {
      $("endTurnBtn").classList.remove("hidden");
      scheduleOnlineTurnHandoff();
    }
  }

  function scheduleOnlineTurnHandoff() {
    if (state.mode !== "online" || !canControl() || state.phase !== "finished") return;
    setTimeout(() => {
      if (state.mode === "online" && canControl() && state.phase === "finished") endTurn();
    }, 2500);
  }

  function endTurn() {
    if (!canControl() || state.phase !== "finished") return;
    playSfx("turn");
    hideActions();
    const previous = state.current; let next = previous;
    do { next = (next + 1) % state.players.length; if (next === 0) state.round++; } while (state.players[next].bankrupt && next !== previous);
    state.current = next;
    updateRoundDisplay();
    if (state.players.filter(p => !p.bankrupt).length <= 1 || (state.endCondition === "rounds" && state.round > state.roundLimit)) return finishGame();
    const p = state.players[state.current];
    if (state.mode !== "online" && p.type === "human" && state.players[previous].type === "human") {
      $("handoffTitle").textContent = `${p.name}，輪到你了`;
      $("handoffDot").style.background = p.color; $("handoffDot").textContent = p.characterIcon;
      $("handoffDot").setAttribute("aria-label", `${p.characterName}`); $("handoffDialog").showModal();
    } else {
      beginTurn();
      // beginTurn() now sees the next player's controller, so its normal save is
      // intentionally read-only on this device. Send the completed hand-off using
      // the authority held by the player who just ended the turn.
      if (state.mode === "online") saveGame(true);
    }
  }

  function finishGame() {
    state.phase = "ended";
    clearSavedGame();
    const scores = state.players.filter(p => !p.bankrupt).map(p => ({ ...p, score: totalAssetValue(p) })).sort((a,b) => b.score - a.score);
    $("winnerTitle").textContent = `${scores[0].characterIcon} ${scores[0].name}成為澳門最佳主人！`;
    $("winnerDetails").textContent = `${state.endCondition === "rounds" ? `${state.roundLimit} 回合賽事完成。` : "最後未破產的玩家勝出。"}最終總資產：${money(scores[0].score)}（現金 ${money(scores[0].coins)}、${scores[0].properties.length} 份地標業權）。`;
    playSfx("win");
    $("winnerDialog").showModal();
  }

  function checkBankruptcy(p) {
    if (p.coins >= 0) return;
    p.bankrupt = true; p.properties.forEach(i => { delete TILES[i].owner; TILES[i].houses = 0; TILES[i].houseInvestment = 0; TILES[i].mortgaged = false; }); p.properties = []; addLog(`${p.name}已離開旅程，其業權交回城市。`);
  }
  function ownsGroup(p, group) { const groupTiles = TILES.filter(t => t.group === group); return groupTiles.length > 0 && groupTiles.every(t => t.owner === p.id && !t.mortgaged); }
  function startReward() { return state.startBonus; }
  function checkMission(player) {
    return false;
  }
  function renderDie(element, value) {
    const positions = { 1:[5], 2:[1,9], 3:[1,5,9], 4:[1,3,7,9], 5:[1,3,5,7,9], 6:[1,3,4,6,7,9] };
    element.classList.remove("empty-die"); element.setAttribute("aria-label", `${value}`);
    element.innerHTML = Array.from({length: 9}, (_, i) => `<i class="pip ${positions[value].includes(i + 1) ? "on" : ""}"></i>`).join("");
  }
  function hideActions() { $("rollBtn").classList.add("hidden"); $("endTurnBtn").classList.add("hidden"); $("tradeBtn").classList.add("hidden"); $("rollBtn").disabled = false; }
  function setMessage(text) { $("actionMessage").textContent = text; }
  function showCenterEvent(type, card) {
    const hasAmount = Number.isFinite(card.amount);
    const positiveMovement = card.moveRandom || card.moveForward || card.moveToStart || card.moveToName || card.moveToEffect || card.extraRoll;
    const tone = card.tone || (hasAmount ? (card.amount >= 0 ? "positive" : "negative") : positiveMovement ? "positive" : "negative");
    $("centerBrand").classList.add("hidden");
    $("centerEvent").className = `center-event ${tone}`;
    $("centerEventIcon").textContent = type === "時事卡" ? "時" : type === "命運卡" ? "命" : "景";
    $("centerEventType").textContent = type;
    $("centerEventTitle").textContent = hasAmount ? (tone === "positive" ? "澳門好消息！" : "意外支出") : positiveMovement ? "旅程有變" : "突發情況";
    $("centerEventText").textContent = card.text.replace(/\s*(獲得|支付) HK\$[\d,.]+M?。$/, "");
    $("centerEventAmount").textContent = hasAmount ? (card.amount > 0 ? `+${money(card.amount)}` : card.amount < 0 ? `−${money(Math.abs(card.amount))}` : money(0)) : card.effectLabel;
  }
  function showCenterVisitorFee(tile, visitor, owner, amount) {
    $("centerBrand").classList.add("hidden");
    $("centerEvent").className = "center-event negative";
    $("centerEventIcon").textContent = "HK$";
    $("centerEventType").textContent = "訪客費";
    $("centerEventTitle").textContent = `${tile.name}付款`;
    $("centerEventText").textContent = `${visitor.name}支付給${owner.name}`;
    $("centerEventAmount").textContent = `−${money(amount)}`;
  }
  function showCenterStartBonus(player, amount = state.startBonus) {
    $("centerBrand").classList.add("hidden");
    $("centerEvent").className = "center-event positive";
    $("centerEventIcon").textContent = "+";
    $("centerEventType").textContent = "經過起點";
    $("centerEventTitle").textContent = "起點獎金";
    $("centerEventText").textContent = `${player.name}途經起點・關閘`;
    $("centerEventAmount").textContent = `+${money(amount)}`;
  }
  function showMoneyFlow(from, to, amount, tone = "expense") {
    const boardWrap = document.querySelector(".board-wrap"); if (!boardWrap || !Number.isFinite(amount) || amount <= 0) return;
    playSfx(tone === "income" ? "income" : "expense");
    const old = boardWrap.querySelector(".money-flow"); if (old) old.remove();
    const flow = document.createElement("div");
    flow.className = `money-flow ${tone}`;
    flow.setAttribute("aria-label", `${from}向${to}轉移${money(amount)}`);
    flow.innerHTML = `<span>${escapeHtml(from)}</span><i aria-hidden="true">HK$</i><strong>${money(amount)}</strong><b aria-hidden="true">→</b><span>${escapeHtml(to)}</span>`;
    boardWrap.append(flow);
    requestAnimationFrame(() => flow.classList.add("show"));
    setTimeout(() => { flow.classList.remove("show"); setTimeout(() => flow.remove(), 350); }, 1450);
  }
  function showCenterCasinoOutcome(gameLabel, title, detail, bet, won, push = false) {
    $("centerBrand").classList.add("hidden");
    $("centerEvent").className = `center-event ${won || push ? "positive" : "negative"}`;
    $("centerEventIcon").textContent = push ? "和" : won ? "勝" : "負";
    $("centerEventType").textContent = `特殊設施・${gameLabel}`;
    $("centerEventTitle").textContent = title;
    $("centerEventText").textContent = detail;
    $("centerEventAmount").textContent = push ? "退回投注" : `${won ? "+" : "−"}${casinoMoney(bet)}`;
  }
  function hideCenterEvent() { $("centerEvent").classList.add("hidden"); $("centerBrand").classList.remove("hidden"); }
  function showCenterDice(showSecond = state.diceCount === 2) {
    $("centerBrand").classList.add("hidden"); $("centerEvent").classList.add("hidden");
    $("centerDie2").classList.toggle("hidden", !showSecond);
    $("centerDiceTotal").textContent = "祝你好運！"; $("centerDice").classList.remove("hidden");
  }
  function hideCenterDice() { $("centerDice").classList.add("hidden"); $("centerBrand").classList.remove("hidden"); }
  function addLog(text) { state.log.unshift(text); }
  function money(amount) {
    const value = Number(amount), absolute = Math.abs(value), maximumFractionDigits = absolute >= 10000 ? 2 : 5;
    const millions = (absolute / 1000000).toLocaleString("en-HK", { minimumFractionDigits: 0, maximumFractionDigits });
    return `${value < 0 ? "−" : ""}HK$${millions}M`;
  }
  function clampMoneyInput(input, fallback) {
    const value = Number(input.value), max = Number(input.max) || 100000000, step = Number(input.step) || 100;
    const safe = Number.isFinite(value) ? Math.min(max, Math.max(0, Math.round(value / step) * step)) : fallback;
    input.value = safe; return safe;
  }
  function clampMillionInput(input, fallback) {
    const value = Number(input.value), max = Number(input.max) || 100, step = Number(input.step) || .1;
    const fallbackMillions = fallback / 1000000;
    const safeMillions = Number.isFinite(value) ? Math.min(max, Math.max(0, Math.round(value / step) * step)) : fallbackMillions;
    input.value = Number(safeMillions.toFixed(5));
    return Math.round(safeMillions * 1000000);
  }
  function wait(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
  function rand(min, max) {
    const range = max - min + 1;
    if (globalThis.crypto?.getRandomValues) {
      const limit = Math.floor(0x100000000 / range) * range, values = new Uint32Array(1);
      do { globalThis.crypto.getRandomValues(values); } while (values[0] >= limit);
      return min + (values[0] % range);
    }
    return Math.floor(Math.random() * range) + min;
  }
  function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", "'":"&#39;", '"':"&quot;" })[c]); }
  function setGameZoom(value, persist = true) {
    const zoom = Math.min(1.3, Math.max(.45, Math.round(Number(value) * 20) / 20));
    $("gameLayout").style.setProperty("--game-zoom", String(zoom));
    $("zoomValue").value = `${Math.round(zoom * 100)}%`;
    if (persist) {
      try { localStorage.setItem(ZOOM_KEY, String(zoom)); } catch (_) {}
    }
    return zoom;
  }
  function currentGameZoom() {
    return Number($("gameLayout").style.getPropertyValue("--game-zoom")) || 1;
  }
  function fitGameToScreen(persist = true) {
    const layout = $("gameLayout");
    layout.style.setProperty("--game-zoom", "1");
    const rect = layout.getBoundingClientRect();
    const availableWidth = Math.max(260, window.innerWidth - 12);
    const availableHeight = Math.max(320, window.innerHeight - rect.top - 10);
    const fitted = Math.min(1, availableWidth / Math.max(1, rect.width), availableHeight / Math.max(1, rect.height));
    setGameZoom(fitted, false);
    if (persist) {
      try { localStorage.setItem(ZOOM_KEY, "fit"); } catch (_) {}
    }
  }
  function applyPreferredZoom() {
    let preference = "fit";
    try { preference = localStorage.getItem(ZOOM_KEY) || "fit"; } catch (_) {}
    requestAnimationFrame(() => preference === "fit" ? fitGameToScreen(false) : setGameZoom(Number(preference) || 1, false));
  }
  function showGameView() {
    $("setupScreen").classList.add("hidden");
    $("gameScreen").classList.remove("hidden");
    $("topRoundBadge").classList.remove("hidden");
    document.body.classList.add("game-active");
    applyPreferredZoom();
    startBgm();
  }
  function showSetupView(preserveProgress = false) {
    if (!preserveProgress) clearSavedGame();
    $("gameScreen").classList.add("hidden");
    $("setupScreen").classList.remove("hidden");
    $("topRoundBadge").classList.add("hidden");
    document.body.classList.remove("game-active");
    stopBgm();
    renderSetup(); renderResumePanel(); updateGameMode();
  }
  function resetGame() {
    if ($("winnerDialog").open) $("winnerDialog").close();
    if ($("leaveGameDialog").open) $("leaveGameDialog").close();
    showSetupView(false);
  }
  function openLeaveGameDialog() {
    const online = state.mode === "online" && window.Multiplayer?.isOnline();
    const host = !online || window.Multiplayer?.isHost();
    $("discardAndLeaveBtn").textContent = online ? "不儲存・取消房間" : "不儲存並離開";
    $("discardAndLeaveBtn").disabled = online && !host;
    $("leaveGameHint").textContent = online
      ? host ? "儲存後可返回進行中的房間；不儲存離開會取消整個房間，所有玩家都會退出。" : "你可以儲存並暫時離開畫面；只有房主可以取消進行中的房間。"
      : "儲存後可由設定頁繼續；不儲存離開會刪除這次旅程的進度。";
    $("leaveGameDialog").showModal();
  }

  function updateGameMode() {
    const online = $("gameMode").value === "online";
    $("onlineSetup").classList.toggle("hidden", !online);
    $("localPlayerSetupHeading").classList.toggle("hidden", online);
    $("playerSetup").classList.toggle("hidden", online);
    $("resumePanel").classList.toggle("hidden", online || !readSavedGame());
    $("startBtn").disabled = online;
    $("startBtn").textContent = online ? "等待建立或加入房間" : "開始旅程 →";
    if (online) window.Multiplayer?.tryReconnect();
  }

  function renderRoomPlayers(session) {
    if (session.started) return;
    const count = Math.max(2, session.participants.length);
    $("playerCount").value = String(count); renderSetup();
    [...document.querySelectorAll(".player-row")].forEach((row, index) => {
      const participant = session.participants[index];
      if (!participant) return;
      row.querySelector("input").value = participant.name;
      row.querySelector(".character-select").value = participant.character;
      row.querySelector(".player-type-select").value = participant.type || "human";
    });
    updateCharacterChoices();
    const isHost = session.clientId === session.hostId;
    const offlinePlayers = session.participants.filter(participant => !participant.isAI && !participant.connected);
    $("startBtn").disabled = !isHost || session.participants.length < 2;
    $("startBtn").textContent = isHost
      ? session.participants.length < 2
        ? "等待至少一位玩家加入"
        : offlinePlayers.length
          ? `開始遊戲（${offlinePlayers.length} 位玩家離線）`
          : "開始網上旅程 →"
      : "等待房主開始遊戲";
  }

  $("playerCount").addEventListener("change", renderSetup);
  $("gameMode").addEventListener("change", updateGameMode);
  $("playerSetup").addEventListener("change", event => { if (event.target.matches(".character-select")) updateCharacterChoices(); });
  $("continueSaveBtn").addEventListener("click", restoreSavedGame);
  $("discardSaveBtn").addEventListener("click", () => { if (confirm("刪除這個自動存檔？此操作不能復原。")) clearSavedGame(); });
  $("endCondition").addEventListener("change", () => $("roundLimitField").classList.toggle("hidden", $("endCondition").value !== "rounds"));
  $("startBtn").addEventListener("click", startGame);
  $("rollBtn").addEventListener("click", () => rollDice());
  $("endTurnBtn").addEventListener("click", endTurn);
  $("tradeBtn").addEventListener("click", openTradeDialog);
  $("tradeTarget").addEventListener("change", renderTradePropertyChoices);
  $("tradeProposeBtn").addEventListener("click", proposeTrade);
  $("tradeAcceptBtn").addEventListener("click", applyTrade);
  $("tradeRejectBtn").addEventListener("click", () => rejectTrade());
  $("closeTrade").addEventListener("click", closeTradeDialog);
  $("tradeDialog").addEventListener("cancel", event => { event.preventDefault(); closeTradeDialog(); });
  $("auctionBidBtn").addEventListener("click", auctionBid);
  $("auctionPassBtn").addEventListener("click", auctionPass);
  $("auctionDialog").addEventListener("cancel", event => event.preventDefault());
  $("playerStrip").addEventListener("click", event => { const card = event.target.closest(".player-card"); if (card) openPlayerScore(card.dataset.playerId); });
  $("closePlayerScore").addEventListener("click", () => $("playerScoreDialog").close());
  $("playerScoreDone").addEventListener("click", () => $("playerScoreDialog").close());
  $("dialogBuyBtn").addEventListener("click", buyFromDialog);
  $("passBtn").addEventListener("click", passProperty);
  $("buildHouseBtn").addEventListener("click", buildHouse);
  $("skipBuildBtn").addEventListener("click", skipBuild);
  $("closeLandInfo").addEventListener("click", () => $("landInfoDialog").close());
  $("landInfoDone").addEventListener("click", () => $("landInfoDialog").close());
  $("mortgagePayBtn").addEventListener("click", confirmMortgageSelection);
  $("mortgageDialog").addEventListener("cancel", event => event.preventDefault());
  $("casinoChoices").addEventListener("click", event => { const choice = event.target.closest("button[data-choice]"); if (choice) selectCasinoChoice(choice.dataset.choice); });
  $("casinoGameVisual").addEventListener("click", event => { const card = event.target.closest(".deck-card[data-card-index]"); if (card) drawHighCard(card.dataset.cardIndex); });
  $("casinoRollBtn").addEventListener("click", playCasino);
  $("casinoSkipBtn").addEventListener("click", skipCasino);
  $("casinoDialog").addEventListener("cancel", event => event.preventDefault());
  $("prisonRollBtn").addEventListener("click", rollPrisonDice);
  $("prisonPayBtn").addEventListener("click", payPrisonPenalty);
  $("prisonDialog").addEventListener("cancel", event => event.preventDefault());
  $("newGameBtn").addEventListener("click", openLeaveGameDialog);
  $("closeLeaveGame").addEventListener("click", () => $("leaveGameDialog").close());
  $("stayInGameBtn").addEventListener("click", () => $("leaveGameDialog").close());
  $("saveAndLeaveBtn").addEventListener("click", () => {
    saveGame(); $("leaveGameDialog").close(); showSetupView(true);
  });
  $("discardAndLeaveBtn").addEventListener("click", () => {
    if (state.mode === "online" && window.Multiplayer?.isOnline()) {
      if (!window.Multiplayer.isHost()) return;
      $("leaveGameDialog").close(); window.Multiplayer.cancelRoom();
    } else {
      $("leaveGameDialog").close(); showSetupView(false);
    }
  });
  $("resumeRoomBtn").addEventListener("click", () => { if (state.players.length) { showGameView(); renderAll(); } });
  $("zoomOutBtn").addEventListener("click", () => setGameZoom(currentGameZoom() - .1));
  $("zoomInBtn").addEventListener("click", () => setGameZoom(currentGameZoom() + .1));
  $("fitGameBtn").addEventListener("click", () => fitGameToScreen());
  $("soundBtn").addEventListener("click", () => { ensureAudioContext(); syncAudioControls(); $("audioDialog").showModal(); });
  $("closeAudio").addEventListener("click", () => $("audioDialog").close());
  $("audioDialog").addEventListener("cancel", event => { event.preventDefault(); $("audioDialog").close(); });
  $("bgmOption").addEventListener("change", () => {
    audioSettings.bgm = $("bgmOption").checked; persistAudioSettings(); syncAudioControls();
    if (audioSettings.bgm) startBgm(); else stopBgm();
  });
  $("sfxOption").addEventListener("change", () => { audioSettings.sfx = $("sfxOption").checked; persistAudioSettings(); syncAudioControls(); if (audioSettings.sfx) playSfx("turn"); });
  $("audioVolume").addEventListener("input", () => { audioSettings.volume = Number($("audioVolume").value) / 100; persistAudioSettings(); syncAudioControls(); });
  $("rulesBtn").addEventListener("click", () => $("rulesDialog").showModal());
  $("closeRules").addEventListener("click", () => $("rulesDialog").close());
  $("handoffBtn").addEventListener("click", () => { $("handoffDialog").close(); beginTurn(); });
  $("playAgainBtn").addEventListener("click", resetGame);
  $("startingCash").value = DEFAULT_STARTING_CASH / 1000000;
  $("startBonus").value = DEFAULT_START_BONUS / 1000000;
  $("casinoMaxBet").value = DEFAULT_CASINO_MAX_BET;
  loadAudioSettings(); syncAudioControls();
  renderSetup();
  renderResumePanel();
  updateGameMode();
  document.addEventListener("multiplayer:room", event => renderRoomPlayers(event.detail));
  document.addEventListener("multiplayer:snapshot", event => {
    networkApplying = true;
    try { restoreSnapshot(event.detail, true); } finally { networkApplying = false; }
    window.Multiplayer?.refreshChat();
  });
  document.addEventListener("multiplayer:sync-conflict", event => {
    const message = event.detail?.message || "已載入房間最新進度。";
    if ($("saveStatus")) $("saveStatus").textContent = message;
    setMessage(message);
  });
  document.addEventListener("multiplayer:room-closed", event => {
    resetGame();
    updateGameMode();
    const message = event.detail?.message || "房間已關閉。";
    if ($("onlineStatus")) {
      $("onlineStatus").textContent = message;
      $("onlineStatus").className = "online-status error";
    }
  });
  document.addEventListener("multiplayer:roll-result", event => {
    if (state.mode === "online" && state.phase === "ready" && !canControl()) rollDice(event.detail);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { saveGame(); stopBgm(); } else startBgm(); });
  window.addEventListener("pagehide", () => { saveGame(); stopBgm(); });
  function unlockGameAudio() { if (!$("gameScreen").classList.contains("hidden")) { ensureAudioContext(); startBgm(); } }
  document.addEventListener("pointerdown", unlockGameAudio, { passive: true });
  document.addEventListener("keydown", unlockGameAudio);
  window.addEventListener("resize", () => {
    try { if (localStorage.getItem(ZOOM_KEY) === "fit" && !$("gameScreen").classList.contains("hidden")) fitGameToScreen(false); } catch (_) {}
  });
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js?v=87").catch(() => {});
})();
