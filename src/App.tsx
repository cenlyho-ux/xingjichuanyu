import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Rocket, RotateCcw, ArrowRight } from 'lucide-react';
import YouTube, { YouTubePlayer } from 'react-youtube';

// --- Planet Database ---
type Rarity = 'common' | 'rare' | 'legendary';
type Trait = 'logic' | 'emotion' | 'balance';

interface Planet {
  name: string;
  type: string;
  personality: string;
  tags: string[];
  desc: string;
  rarity: Rarity;
  trait: Trait;
  distance: string;
}

const PLANETS: Planet[] = [
  // Common (80%)
  { name: "砂砾漂流星", type: "荒漠型", personality: "现实执行者", tags: ["务实", "抗压", "能干"], desc: "你不太依赖情绪驱动，更擅长在资源有限的情况下把事情做成。", rarity: "common", trait: "logic", distance: "42.5" },
  { name: "常夜静默星", type: "暗星", personality: "内向观察者", tags: ["独立", "冷静", "深思"], desc: "你更习惯在安静环境中处理复杂问题，不依赖外界反馈。", rarity: "common", trait: "logic", distance: "1,024" },
  { name: "白矮坚守星", type: "致密星", personality: "忠诚守护者", tags: ["坚定", "责任", "执着"], desc: "一旦认定的事情或人，你会倾尽全力去守护，绝不轻易改变。", rarity: "common", trait: "logic", distance: "8.6" },
  { name: "蓝潮循环星", type: "海洋型", personality: "情绪感知者", tags: ["共情", "敏感", "细腻"], desc: "你对环境和他人变化非常敏感，适合在人与人之间建立连接。", rarity: "common", trait: "emotion", distance: "39.6" },
  { name: "赤铁熔炉星", type: "火山型", personality: "热情行动派", tags: ["热情", "冲动", "感染力"], desc: "你像一团火，总是最先行动，用热情点燃周围的人。", rarity: "common", trait: "emotion", distance: "159" },
  { name: "翠绿共生星", type: "生态型", personality: "治愈陪伴者", tags: ["温暖", "包容", "倾听"], desc: "你总能敏锐察觉他人的疲惫，并提供最舒适的避风港。", rarity: "common", trait: "emotion", distance: "12.4" },
  { name: "高原风化星", type: "风蚀型", personality: "适应型人格", tags: ["灵活", "抗变化", "生存力强"], desc: "环境变化对你来说不是问题，你的优势是快速调整。", rarity: "common", trait: "balance", distance: "20.2" },
  
  // Rare (15%)
  { name: "塔罗斯文明星", type: "高等文明", personality: "理性规划者", tags: ["结构化", "决策力", "控制感"], desc: "你习惯建立规则来掌控局面，很少被情绪牵着走。", rarity: "rare", trait: "logic", distance: "250万" },
  { name: "深渊巨兽星", type: "气态巨星", personality: "宏观战略家", tags: ["远见", "隐忍", "大局观"], desc: "你不拘泥于眼前的得失，总是站在更高的维度俯瞰全局。", rarity: "rare", trait: "logic", distance: "4,500" },
  { name: "奥米伽裂变星", type: "能量型", personality: "突破型人格", tags: ["激进", "创造", "不稳定"], desc: "你具备打破现状的能力，但也容易在高强度波动中消耗自己。", rarity: "rare", trait: "emotion", distance: "12万" },
  { name: "泽塔回声星", type: "回声型", personality: "关系驱动者", tags: ["连接", "影响力", "社交感"], desc: "你很容易成为群体中的“中枢节点”，信息和情绪会向你汇集。", rarity: "rare", trait: "emotion", distance: "88.8" },
  { name: "极光漂移星", type: "光学异常", personality: "感性表达者", tags: ["浪漫", "表达欲", "审美"], desc: "你对“感觉”非常在意，表达和体验比结果更重要。", rarity: "rare", trait: "emotion", distance: "3,200" },
  { name: "脉冲幻影星", type: "脉冲星", personality: "灵感捕捉者", tags: ["跳跃", "创意", "难以捉摸"], desc: "你的思维像脉冲星一样闪烁，总能提出让人意想不到的绝妙点子。", rarity: "rare", trait: "balance", distance: "15,000" },
  
  // Legendary (5%)
  { name: "阿尔法原初星", type: "起源星", personality: "领导型人格", tags: ["主导", "决策", "影响规则"], desc: "你更像规则制定者，而不是执行者，天然带有领导倾向。", rarity: "legendary", trait: "logic", distance: "130亿" },
  { name: "奇点坍缩星", type: "奇点", personality: "极端专注者", tags: ["极致", "孤立", "深度"], desc: "你一旦进入状态，会忽略外界一切，但代价是与环境脱节。", rarity: "legendary", trait: "logic", distance: "未知" },
  { name: "量子纠缠星", type: "量子态", personality: "灵魂共振者", tags: ["宿命", "羁绊", "极致直觉"], desc: "你相信直觉与宿命，能在茫茫人海中瞬间识别出同频的灵魂。", rarity: "legendary", trait: "emotion", distance: "0" },
  { name: "开普勒理想星", type: "宜居极限", personality: "平衡型人格", tags: ["稳定", "协调", "高适配"], desc: "你具备极强的环境适配能力，很少出现明显短板。", rarity: "legendary", trait: "balance", distance: "1,400" }
];

const ALL_QUESTIONS = [
  { text: "面对前方的未知星云，你的直觉反应是？", a: "开启护盾，谨慎探测", b: "加速引擎，冲破迷雾" },
  { text: "航行中收到一段乱码求救信号，你会？", a: "记录坐标，优先原定任务", b: "偏离航线，前往一探究竟" },
  { text: "漫长的星际旅行中，你最害怕失去什么？", a: "对飞船系统的绝对控制权", b: "与母星或同伴的通讯连接" },
  { text: "发现一颗资源丰富但原住民充满敌意的星球，你会？", a: "保持距离，派遣无人机开采", b: "尝试发送和平信号，建立沟通" },
  { text: "飞船AI建议你进入休眠以节省能量，但你会错过百年一遇的宇宙奇观，你选择？", a: "听从AI，生存和能量最重要", b: "拒绝休眠，亲眼见证奇观" },
  { text: "你的同伴在舱外作业时失联，氧气仅剩10分钟，你会？", a: "严格评估救援风险，不盲目出舱", b: "毫不犹豫穿上宇航服出去找人" },
  { text: "降落在一颗美丽的星球，但探测器显示空气中有微量致幻物质，你会？", a: "全程佩戴头盔，绝不摘下", b: "摘下头盔，体验这颗星球的真实气息" },
  { text: "遇到一个可以实现你一个愿望的高维生物，你会要求？", a: "获得宇宙终极的真理和知识", b: "让自己爱的人永远幸福" },
  { text: "飞船引擎受损，必须抛弃一半的货物才能脱险，你会抛弃？", a: "具有情感纪念意义的旧物", b: "价值连城但目前用不上的稀有矿石" },
  { text: "当你终于到达目的地，却发现那里空无一物，你会？", a: "立即重新计算坐标，寻找下一个目标", b: "停留在原地，感受这片虚无的宁静" },
  { text: "面对一个可能导致飞船解体的虫洞，但穿过去能缩短几十年航程，你会？", a: "拒绝冒险，选择安全的常规航线", b: "赌一把，冲进虫洞" },
  { text: "如果你可以选择一种星际超能力，你希望是？", a: "瞬间计算出所有星体运行轨迹的大脑", b: "能感知全宇宙生物情绪的共情力" },
  { text: "在一个废弃的太空站里，你发现了一个休眠舱，你会？", a: "先扫描生命体征和潜在威胁", b: "尝试唤醒里面的人" },
  { text: "星际联邦要求你交出你在探险中发现的未知生物，你会？", a: "服从命令，交出生物以换取资源", b: "拒绝交出，保护这个小生命" },
  { text: "当你老去，你希望你的星际航行日志被如何处理？", a: "存入联邦数据库，作为科学参考", b: "编成故事，流传给下一代的孩子们" }
];

const RARITY_COLORS = {
  common: { text: 'text-cyan-100', accent: 'text-cyan-400', border: 'border-cyan-500/30', bg: 'bg-cyan-500/10', glow: 'bg-cyan-500/20', label: 'CLASS: COMMON' },
  rare: { text: 'text-purple-100', accent: 'text-purple-400', border: 'border-purple-500/30', bg: 'bg-purple-500/10', glow: 'bg-purple-500/20', label: 'CLASS: RARE' },
  legendary: { text: 'text-amber-100', accent: 'text-amber-400', border: 'border-amber-500/30', bg: 'bg-amber-500/10', glow: 'bg-amber-500/20', label: 'CLASS: LEGENDARY' }
};

// --- Main App Component ---
export default function App() {
  const [gameState, setGameState] = useState<'earth' | 'calibration' | 'scanning' | 'warping' | 'planet'>('earth');
  const [currentPlanet, setCurrentPlanet] = useState<Planet | null>(null);
  const [hasReturned, setHasReturned] = useState(false);
  const [player, setPlayer] = useState<YouTubePlayer | null>(null);
  const [scanText, setScanText] = useState('');
  const [calibrationStep, setCalibrationStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [currentQuestions, setCurrentQuestions] = useState<typeof ALL_QUESTIONS>([]);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isWarpingRef = useRef(false);

  // Starfield Animation Effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let stars: { x: number; y: number; z: number; pz: number }[] = [];
    const numStars = 1000;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    // Initialize stars
    for (let i = 0; i < numStars; i++) {
      stars.push({
        x: Math.random() * canvas.width - canvas.width / 2,
        y: Math.random() * canvas.height - canvas.height / 2,
        z: Math.random() * canvas.width,
        pz: Math.random() * canvas.width
      });
    }

    const draw = () => {
      const isWarping = isWarpingRef.current;
      const speed = isWarping ? 30 : 0.2;
      
      // Trail effect: lower alpha during warp creates streaks
      ctx.fillStyle = isWarping ? 'rgba(0, 0, 0, 0.2)' : 'rgba(0, 0, 0, 0.8)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      ctx.fillStyle = 'white';
      ctx.strokeStyle = 'white';

      stars.forEach(star => {
        star.pz = star.z;
        star.z -= speed;

        if (star.z <= 0) {
          star.z = canvas.width;
          star.pz = canvas.width;
          star.x = Math.random() * canvas.width - cx;
          star.y = Math.random() * canvas.height - cy;
        }

        const x = (star.x / star.z) * canvas.width + cx;
        const y = (star.y / star.z) * canvas.width + cy;
        
        const px = (star.x / star.pz) * canvas.width + cx;
        const py = (star.y / star.pz) * canvas.width + cy;

        const radius = Math.max(0.1, (1 - star.z / canvas.width) * 2);

        if (isWarping) {
          ctx.beginPath();
          ctx.lineWidth = radius;
          ctx.moveTo(px, py);
          ctx.lineTo(x, y);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      animationFrameId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Sync warp ref with state
  useEffect(() => {
    isWarpingRef.current = gameState === 'warping';
  }, [gameState]);

  const handleDepart = () => {
    if (player) {
      player.playVideo();
    }
    
    // Randomly select 5 to 8 questions
    const numQuestions = Math.floor(Math.random() * 4) + 5; // 5, 6, 7, or 8
    const shuffled = [...ALL_QUESTIONS].sort(() => 0.5 - Math.random());
    setCurrentQuestions(shuffled.slice(0, numQuestions));
    
    setGameState('calibration');
    setCalibrationStep(0);
    setAnswers([]);
  };

  const handleAnswer = (ans: string) => {
    const newAnswers = [...answers, ans];
    setAnswers(newAnswers);
    
    if (calibrationStep < currentQuestions.length - 1) {
      setCalibrationStep(prev => prev + 1);
    } else {
      startScanning(newAnswers);
    }
  };

  const startScanning = (finalAnswers: string[]) => {
    setGameState('scanning');
    
    let step = 0;
    const texts = ["正在连接神经链路...", "解析量子脑波频率...", "匹配共振星体...", "曲率引擎已锁定"];
    setScanText(texts[0]);
    
    const interval = setInterval(() => {
      step++;
      if (step < texts.length) {
        setScanText(texts[step]);
      } else {
        clearInterval(interval);
        startWarp(finalAnswers);
      }
    }, 800);
  };

  const startWarp = (finalAnswers: string[]) => {
    setGameState('warping');
    
    // Simulate flight time
    setTimeout(() => {
      const rand = Math.random() * 100;
      let rarity: Rarity = 'common';
      if (rand >= 80 && rand < 95) rarity = 'rare';
      else if (rand >= 95) rarity = 'legendary';

      const aCount = finalAnswers.filter(a => a === 'A').length;
      const logicRatio = aCount / finalAnswers.length;
      
      let preferredTraits: Trait[] = ['balance'];
      if (logicRatio >= 0.6) preferredTraits = ['logic', 'balance'];
      else if (logicRatio <= 0.4) preferredTraits = ['emotion', 'balance'];
      else preferredTraits = ['balance', 'logic', 'emotion'];

      let filtered = PLANETS.filter(p => p.rarity === rarity && preferredTraits.includes(p.trait));
      if (filtered.length === 0) {
        filtered = PLANETS.filter(p => p.rarity === rarity);
      }
      
      const randomPlanet = filtered[Math.floor(Math.random() * filtered.length)];
      
      setCurrentPlanet(randomPlanet);
      setGameState('planet');
    }, 3500);
  };

  const handleReturn = () => {
    if (hasReturned) return;
    setGameState('warping');
    setHasReturned(true);
    
    // Simulate flight time back to Earth
    setTimeout(() => {
      setCurrentPlanet(null);
      setGameState('earth');
      if (player) {
        // Fade out effect could be simulated here, but for simplicity we pause
        player.pauseVideo();
      }
    }, 2000);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#02040a] text-[#e0e6ed] font-sans selection:bg-white/20">
      {/* Hidden YouTube Player for Interstellar Soundtrack (Cornfield Chase) */}
      <div className="hidden">
        <YouTube 
          videoId="1Vko01D77Fg" 
          opts={{
            playerVars: {
              autoplay: 0,
              controls: 0,
              disablekb: 1,
              fs: 0,
              rel: 0,
              modestbranding: 1
            }
          }}
          onReady={(e) => setPlayer(e.target)}
        />
      </div>

      {/* Starfield Background */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full z-0"
      />

      {/* UI Overlay */}
      <div className="absolute inset-0 z-10 overflow-y-auto overflow-x-hidden">
        <div className="min-h-full flex flex-col items-center justify-center p-4 md:p-10 py-12">
          <AnimatePresence mode="wait">
            
            {/* Earth State (Initial) */}
            {gameState === 'earth' && (
              <motion.div
                key="earth"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
                transition={{ duration: 0.8 }}
                className="flex flex-col items-center gap-10 md:gap-12 my-auto"
              >
                <div className="text-center space-y-4 md:space-y-6">
                  <h1 className="text-5xl md:text-8xl font-bold tracking-[0.2em] md:tracking-[0.3em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-purple-300 drop-shadow-lg">
                    星际穿越
                  </h1>
                  <p className="text-xs md:text-base tracking-[0.4em] md:tracking-[0.5em] text-cyan-200/60 uppercase font-mono">
                    Interstellar Explorer
                  </p>
                </div>
                
                <button
                  onClick={handleDepart}
                  className="group relative px-8 md:px-12 py-4 md:py-5 bg-cyan-950/30 hover:bg-cyan-900/50 border border-cyan-500/30 hover:border-cyan-400 rounded-full backdrop-blur-md transition-all duration-500 flex items-center gap-3 md:gap-4 text-cyan-100 hover:text-white shadow-[0_0_20px_rgba(34,211,238,0.2)] hover:shadow-[0_0_30px_rgba(34,211,238,0.4)]"
                >
                  <Rocket className="w-4 h-4 md:w-5 md:h-5 relative z-10 opacity-70 group-hover:opacity-100 transition-opacity" />
                  <span className="text-xs md:text-sm tracking-[0.2em] md:tracking-[0.3em] uppercase relative z-10 font-mono font-bold">启动跃迁引擎</span>
                </button>
              </motion.div>
            )}

            {/* Calibration State */}
            {gameState === 'calibration' && (
              <motion.div
                key="calibration"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
                className="flex flex-col items-center gap-6 md:gap-8 w-full max-w-3xl px-2 md:px-4 my-auto"
              >
                <div className="text-center space-y-2 md:space-y-3 mb-4 md:mb-8">
                  <h2 className="text-lg md:text-xl tracking-[0.4em] text-cyan-300 font-light">神经链路校准</h2>
                  <p className="text-[10px] text-cyan-300/50 font-mono tracking-[0.3em] uppercase">Neural Link Calibration</p>
                  <div className="flex justify-center gap-1 md:gap-2 mt-6 md:mt-8">
                    {currentQuestions.map((_, i) => (
                      <div key={i} className={`h-[2px] transition-all duration-500 rounded-full ${i <= calibrationStep ? 'w-6 md:w-8 bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]' : 'w-2 md:w-4 bg-white/20'}`} />
                    ))}
                  </div>
                </div>

                {currentQuestions.length > 0 && (
                  <div className="w-full bg-cyan-950/20 backdrop-blur-xl border border-cyan-500/20 p-6 md:p-12 rounded-2xl text-center min-h-[280px] flex flex-col justify-center relative shadow-[0_0_30px_rgba(34,211,238,0.05)]">
                    <h3 className="text-lg md:text-2xl mb-8 md:mb-12 text-white/90 leading-relaxed font-light tracking-wide">
                      {currentQuestions[calibrationStep]?.text}
                    </h3>
                    <div className="flex flex-col gap-3 md:gap-4">
                      <button onClick={() => handleAnswer('A')} className="px-4 md:px-6 py-4 bg-black/40 hover:bg-cyan-900/40 border border-white/10 hover:border-cyan-500/50 rounded-xl transition-all text-left flex items-center gap-4 md:gap-6 group">
                        <span className="text-cyan-500/50 font-mono group-hover:text-cyan-400 transition-colors text-[10px] md:text-xs tracking-widest shrink-0">OPT.A</span>
                        <span className="text-white/80 tracking-wide font-light text-sm md:text-base">{currentQuestions[calibrationStep]?.a}</span>
                      </button>
                      <button onClick={() => handleAnswer('B')} className="px-4 md:px-6 py-4 bg-black/40 hover:bg-purple-900/40 border border-white/10 hover:border-purple-500/50 rounded-xl transition-all text-left flex items-center gap-4 md:gap-6 group">
                        <span className="text-purple-500/50 font-mono group-hover:text-purple-400 transition-colors text-[10px] md:text-xs tracking-widest shrink-0">OPT.B</span>
                        <span className="text-white/80 tracking-wide font-light text-sm md:text-base">{currentQuestions[calibrationStep]?.b}</span>
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

          {/* Scanning State */}
          {gameState === 'scanning' && (
            <motion.div
              key="scanning"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, filter: 'blur(10px)' }}
              className="flex flex-col items-center justify-center w-full h-full"
            >
              <div className="relative w-full max-w-md aspect-square md:aspect-video flex flex-col items-center justify-center border border-white/10 bg-black/40 backdrop-blur-md mb-8">
                {/* Minimalist Grid/Crosshair */}
                <div className="absolute inset-0 flex items-center justify-center opacity-20">
                  <div className="w-full h-[1px] bg-white"></div>
                  <div className="h-full w-[1px] bg-white absolute"></div>
                </div>
                
                {/* Central focus */}
                <div className="w-32 h-32 border border-white/20 rounded-full flex items-center justify-center relative">
                  <div className="w-4 h-4 border border-white/40 rotate-45"></div>
                  {/* Scanning line */}
                  <div className="absolute inset-0 overflow-hidden rounded-full">
                    <motion.div 
                      className="w-full h-[1px] bg-white/80 shadow-[0_0_10px_#fff]"
                      animate={{ y: [0, 128, 0] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
                    />
                  </div>
                </div>

                {/* Data readouts */}
                <div className="absolute top-4 left-4 text-[10px] font-mono text-white/40 flex flex-col gap-1 tracking-widest">
                  <span>SYS.CHK // OK</span>
                  <span>Q-RES // ALIGNING</span>
                  <span>TRGT // ACQUIRING</span>
                </div>
                <div className="absolute bottom-4 right-4 text-[10px] font-mono text-white/40 text-right tracking-widest">
                  <motion.span animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 0.5, repeat: Infinity }}>LAT: {Math.floor(Math.random() * 90)}.{Math.floor(Math.random() * 99)}</motion.span>
                  <br/>
                  <motion.span animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 0.7, repeat: Infinity }}>LNG: {Math.floor(Math.random() * 180)}.{Math.floor(Math.random() * 99)}</motion.span>
                </div>
              </div>

              <div className="text-center space-y-3">
                <h3 className="text-xl md:text-2xl tracking-[0.5em] text-white font-light uppercase">
                  {scanText}
                </h3>
                <p className="text-[10px] md:text-xs text-white/40 uppercase tracking-[0.4em] font-mono">
                  Quantum Resonance Analysis
                </p>
              </div>
            </motion.div>
          )}

            {/* Planet State */}
            {gameState === 'planet' && currentPlanet && (
              <motion.div
                key="planet"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30, filter: 'blur(10px)' }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="flex flex-col items-center gap-6 md:gap-10 w-full max-w-3xl my-auto"
              >
                {/* Planet Info Card */}
                <div className={`w-full bg-black/50 backdrop-blur-2xl border ${RARITY_COLORS[currentPlanet.rarity].border} p-6 md:p-10 relative overflow-hidden rounded-2xl shadow-2xl`}>
                  {/* Atmospheric Glow Background */}
                  <div className={`absolute -top-32 -right-32 w-64 h-64 rounded-full blur-[80px] ${RARITY_COLORS[currentPlanet.rarity].glow} opacity-60 pointer-events-none`} />
                  <div className={`absolute -bottom-32 -left-32 w-64 h-64 rounded-full blur-[80px] ${RARITY_COLORS[currentPlanet.rarity].glow} opacity-40 pointer-events-none`} />
                  
                  <div className="relative z-10">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 md:mb-8 border-b border-white/10 pb-4 gap-3">
                      <span className={`text-[10px] font-mono tracking-[0.3em] uppercase px-3 py-1.5 border ${RARITY_COLORS[currentPlanet.rarity].border} ${RARITY_COLORS[currentPlanet.rarity].accent} ${RARITY_COLORS[currentPlanet.rarity].bg} self-start rounded-md`}>
                        {RARITY_COLORS[currentPlanet.rarity].label}
                      </span>
                      <span className="text-[10px] font-mono text-white/40 tracking-[0.2em]">ID: {Math.random().toString(36).substring(2, 8).toUpperCase()}</span>
                    </div>
                    
                    <div className="space-y-6 md:space-y-8 mt-2">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4">
                        <div>
                          <h2 className={`text-3xl md:text-5xl font-bold tracking-widest mb-2 md:mb-3 ${RARITY_COLORS[currentPlanet.rarity].text} drop-shadow-lg`}>
                            {currentPlanet.name}
                          </h2>
                          <div className={`text-xs opacity-80 flex items-center ${RARITY_COLORS[currentPlanet.rarity].accent} font-mono tracking-[0.2em] uppercase`}>
                            <span className={`w-1.5 h-1.5 rounded-full mr-3 inline-block ${RARITY_COLORS[currentPlanet.rarity].bg} border ${RARITY_COLORS[currentPlanet.rarity].border}`} />
                            TYPE: {currentPlanet.type}
                          </div>
                        </div>
                        <div className="sm:text-right pb-1 border-t border-white/10 sm:border-t-0 pt-4 sm:pt-0 mt-2 sm:mt-0">
                          <p className="text-[10px] uppercase opacity-50 mb-1 text-white tracking-[0.3em] font-mono">DISTANCE</p>
                          <p className="text-2xl md:text-3xl font-mono text-white/90">{currentPlanet.distance}<span className="text-xs ml-2 opacity-50">LY</span></p>
                        </div>
                      </div>
                      
                      <div className="space-y-6 md:space-y-8 border-t border-white/10 pt-6 md:pt-8">
                        <div>
                          <h3 className="text-[10px] text-white/40 uppercase tracking-[0.3em] mb-2 md:mb-3 font-mono">Personality Match</h3>
                          <p className={`text-lg md:text-xl ${RARITY_COLORS[currentPlanet.rarity].text} font-medium tracking-widest`}>{currentPlanet.personality}</p>
                        </div>
                        
                        <div>
                          <h3 className="text-[10px] text-white/40 uppercase tracking-[0.3em] mb-2 md:mb-3 font-mono">Core Traits</h3>
                          <div className="flex flex-wrap gap-2 md:gap-3">
                            {currentPlanet.tags.map(tag => (
                              <span key={tag} className={`text-xs px-3 md:px-4 py-1.5 ${RARITY_COLORS[currentPlanet.rarity].bg} border ${RARITY_COLORS[currentPlanet.rarity].border} ${RARITY_COLORS[currentPlanet.rarity].text} tracking-widest rounded-full`}>
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                        
                        <div className="bg-black/30 p-4 md:p-5 rounded-xl border border-white/5">
                          <h3 className="text-[10px] text-white/40 uppercase tracking-[0.3em] mb-2 font-mono">Analysis Report</h3>
                          <p className="text-white/80 leading-relaxed font-light tracking-wide text-sm md:text-base">
                            {currentPlanet.desc}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-col sm:flex-row gap-4 w-full justify-center pb-8">
                  <button
                    onClick={handleDepart}
                    className={`group relative px-6 md:px-10 py-4 ${RARITY_COLORS[currentPlanet.rarity].bg} hover:bg-white/10 border ${RARITY_COLORS[currentPlanet.rarity].border} hover:border-white/60 transition-all duration-500 flex items-center justify-center gap-4 ${RARITY_COLORS[currentPlanet.rarity].accent} hover:text-white overflow-hidden w-full sm:w-auto rounded-xl`}
                  >
                    <span className="text-xs tracking-[0.3em] uppercase relative z-10 font-mono font-bold">继续出发 (Next Jump)</span>
                    <ArrowRight className="w-4 h-4 relative z-10 opacity-70 group-hover:opacity-100 transition-opacity" />
                  </button>

                  <button
                    onClick={handleReturn}
                    disabled={hasReturned}
                    className={`group relative px-6 md:px-10 py-4 border transition-all duration-500 flex items-center justify-center gap-4 w-full sm:w-auto overflow-hidden rounded-xl ${
                      hasReturned 
                        ? 'border-white/5 text-white/20 cursor-not-allowed bg-transparent'
                        : 'border-white/20 text-white/60 hover:text-white hover:border-white/60 bg-black/40 hover:bg-white/10'
                    }`}
                  >
                    <RotateCcw className={`w-4 h-4 relative z-10 ${hasReturned ? 'opacity-20' : 'opacity-50 group-hover:opacity-100 transition-opacity'}`} />
                    <span className="text-xs tracking-[0.3em] uppercase relative z-10 font-mono">
                      {hasReturned ? '通讯已切断' : '一键返回 (Return)'}
                    </span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
