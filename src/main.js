import Phaser from "phaser";

const WIDTH = 960;
const HEIGHT = 540;
const DEFENSE_LINE_X = 245;

const gameState = {
  resource: 100,
  stage: 1,
  buildingHp: 100,
  buildingMaxHp: 100,
  stageTime: 90,
  stageTimeLeft: 90,
  bossSpawned: false,
  isGameOver: false,
  isStageClear: false,
};

const playerStats = {
  damage: 10,
  fireRate: 1.5,
  range: 520,
  bulletSpeed: 560,
  resourceGain: 1,
  critChance: 0,
  critDamage: 1.5,
  electricDamage: 0,
  fireDamage: 0,
  iceDamage: 0,
  poisonDamage: 0,
  explosionOnKill: false,
  chainLightning: false,
  slowEnemies: 0,
  missileRain: false,
  armorPierce: 0,
  multiShotChance: 0,
  executeChance: 0,
  allyCount: 0,
  droneDamage: 0,
  buildingDamageReduction: 0,
};

const progressState = {
  obtainedEffects: [],
  activeSynergies: [],
  tagCounts: {},
  statusAlert: false,
};

const upgradeData = {
  damage: { name: "공격력 증가", cost: 50, value: 5 },
  fireRate: { name: "연사력 증가", cost: 60, value: 0.25 },
  range: { name: "사거리 증가", cost: 55, value: 40 },
  resourceGain: { name: "자원 획득량 증가", cost: 80, value: 0.25 },
  repair: { name: "건물 수리", cost: 100, value: 30 },
};

const gradeChance = {
  일반: 55,
  고급: 25,
  희귀: 12,
  영웅: 5,
  전설: 2.5,
  신화: 0.5,
};

const gradeColor = {
  일반: "#ffffff",
  고급: "#22c55e",
  희귀: "#38bdf8",
  영웅: "#c084fc",
  전설: "#facc15",
  신화: "#ff4df8",
};

const effects = [];

function addEffect(id, grade, name, tags, desc, apply) {
  effects.push({ id, grade, name, tags, desc, apply });
}

addEffect("atk_1", "일반", "공격력 +5", ["damage", "bullet"], "기본 공격력이 5 증가합니다.", () => playerStats.damage += 5);
addEffect("atk_2", "일반", "공격력 +7", ["damage", "bullet"], "기본 공격력이 7 증가합니다.", () => playerStats.damage += 7);
addEffect("range_1", "일반", "사거리 +40", ["range"], "사거리가 증가합니다.", () => playerStats.range += 40);
addEffect("range_2", "일반", "사거리 +55", ["range"], "사거리가 크게 증가합니다.", () => playerStats.range += 55);
addEffect("resource_1", "일반", "자원 획득량 +20%", ["resource"], "처치 보상이 증가합니다.", () => playerStats.resourceGain += 0.2);
addEffect("resource_2", "일반", "자원 획득량 +25%", ["resource"], "처치 보상이 증가합니다.", () => playerStats.resourceGain += 0.25);
addEffect("repair_1", "일반", "건물 체력 +25 회복", ["defense", "repair"], "건물을 회복합니다.", () => gameState.buildingHp = Math.min(gameState.buildingHp + 25, gameState.buildingMaxHp));
addEffect("wall_1", "일반", "최대 건물 체력 +20", ["defense"], "최대 체력이 증가합니다.", () => { gameState.buildingMaxHp += 20; gameState.buildingHp += 20; });
addEffect("slow_1", "일반", "적 이동속도 5% 감소", ["slow", "control"], "적 이동속도가 감소합니다.", () => playerStats.slowEnemies += 0.05);
addEffect("crit_1", "일반", "치명타 확률 +5%", ["crit"], "치명타 확률이 증가합니다.", () => playerStats.critChance += 0.05);
addEffect("rate_1", "고급", "연사력 +0.35", ["fireRate"], "연사력이 증가합니다.", (scene) => { playerStats.fireRate += 0.35; scene.startAutoShoot(); });
addEffect("rate_2", "고급", "연사력 +0.45", ["fireRate"], "연사력이 증가합니다.", (scene) => { playerStats.fireRate += 0.45; scene.startAutoShoot(); });
addEffect("crit_2", "고급", "치명타 확률 +10%", ["crit"], "치명타 확률이 증가합니다.", () => playerStats.critChance += 0.1);
addEffect("crit_dmg_1", "고급", "치명타 피해 +30%", ["crit", "damage"], "치명타 피해가 증가합니다.", () => playerStats.critDamage += 0.3);
addEffect("electric_1", "고급", "전기탄 피해 +5", ["electric", "bullet"], "전기 피해가 추가됩니다.", () => playerStats.electricDamage += 5);
addEffect("fire_1", "고급", "화염탄 피해 +5", ["fire", "bullet"], "화염 피해가 추가됩니다.", () => playerStats.fireDamage += 5);
addEffect("ice_1", "고급", "냉각탄 피해 +5", ["ice", "slow", "bullet"], "냉각 피해와 둔화가 추가됩니다.", () => { playerStats.iceDamage += 5; playerStats.slowEnemies += 0.03; });
addEffect("poison_1", "고급", "독성탄 피해 +5", ["poison", "bullet"], "독성 피해가 추가됩니다.", () => playerStats.poisonDamage += 5);
addEffect("def_1", "고급", "건물 피해 감소 +5%", ["defense"], "건물 피해가 감소합니다.", () => playerStats.buildingDamageReduction += 0.05);
addEffect("mag_1", "고급", "추가 사격 확률 +8%", ["bullet", "fireRate"], "가끔 추가 탄환을 발사합니다.", () => playerStats.multiShotChance += 0.08);
addEffect("atk_3", "희귀", "공격력 +18", ["damage", "bullet"], "공격력이 크게 증가합니다.", () => playerStats.damage += 18);
addEffect("electric_2", "희귀", "전기탄 피해 +12", ["electric", "bullet"], "전기 피해가 증가합니다.", () => playerStats.electricDamage += 12);
addEffect("fire_2", "희귀", "화염탄 피해 +12", ["fire", "bullet"], "화염 피해가 증가합니다.", () => playerStats.fireDamage += 12);
addEffect("ice_2", "희귀", "냉각탄 피해 +12", ["ice", "slow", "bullet"], "냉각 피해와 둔화가 증가합니다.", () => { playerStats.iceDamage += 12; playerStats.slowEnemies += 0.05; });
addEffect("poison_2", "희귀", "독성탄 피해 +12", ["poison", "bullet"], "독성 피해가 증가합니다.", () => playerStats.poisonDamage += 12);
addEffect("crit_dmg_2", "희귀", "치명타 피해 +50%", ["crit", "damage"], "치명타 피해가 크게 증가합니다.", () => playerStats.critDamage += 0.5);
addEffect("slow_2", "희귀", "적 이동속도 10% 감소", ["slow", "control"], "적 이동속도가 감소합니다.", () => playerStats.slowEnemies += 0.1);
addEffect("armor_1", "희귀", "갑각 관통 +15%", ["armor", "damage"], "체력이 높은 적에게 추가 피해를 줍니다.", () => playerStats.armorPierce += 0.15);
addEffect("multi_1", "희귀", "추가 사격 확률 +12%", ["bullet", "fireRate"], "추가 탄환 확률이 증가합니다.", () => playerStats.multiShotChance += 0.12);
addEffect("repair_2", "희귀", "긴급 수리 키트", ["defense", "repair"], "건물을 50 회복합니다.", () => gameState.buildingHp = Math.min(gameState.buildingHp + 50, gameState.buildingMaxHp));
addEffect("hero_atk", "영웅", "공격력 +35", ["damage", "bullet"], "공격력이 대폭 증가합니다.", () => playerStats.damage += 35);
addEffect("hero_rate", "영웅", "연사력 +1", ["fireRate"], "연사력이 대폭 증가합니다.", (scene) => { playerStats.fireRate += 1; scene.startAutoShoot(); });
addEffect("hero_resource", "영웅", "자원 획득량 +100%", ["resource"], "자원 획득량이 크게 증가합니다.", () => playerStats.resourceGain += 1);
addEffect("hero_boom", "영웅", "처치 시 폭발", ["explosion", "area"], "처치 시 주변 적에게 폭발 피해를 줍니다.", () => playerStats.explosionOnKill = true);
addEffect("hero_chain", "영웅", "약식 체인 라이트닝", ["electric", "chain"], "처치 시 전기가 튑니다.", () => playerStats.chainLightning = true);
addEffect("hero_ally", "영웅", "옥상 터렛 설치", ["ally", "turret"], "옥상에 자동 터렛 1대가 설치됩니다.", () => playerStats.allyCount += 1);
addEffect("hero_drone", "영웅", "소형 드론 배치", ["drone", "ally"], "드론 지원 피해가 추가됩니다.", () => playerStats.droneDamage += 8);
addEffect("hero_execute", "영웅", "약점 처형 확률 +5%", ["crit", "execute"], "약한 적을 처형할 확률이 생깁니다.", () => playerStats.executeChance += 0.05);
addEffect("hero_wall", "영웅", "강화 외벽", ["defense"], "건물 체력과 방어가 증가합니다.", () => { gameState.buildingMaxHp += 60; gameState.buildingHp += 60; playerStats.buildingDamageReduction += 0.08; });
addEffect("hero_supply", "영웅", "전투 보급 루프", ["resource", "fireRate"], "자원과 연사력이 증가합니다.", (scene) => { playerStats.resourceGain += 0.5; playerStats.fireRate += 0.35; scene.startAutoShoot(); });
addEffect("legend_k1", "전설", "슈퍼 K1: 공격력 +80", ["damage", "bullet", "legend"], "공격력이 폭발적으로 증가합니다.", () => playerStats.damage += 80);
addEffect("legend_trigger", "전설", "광란의 방아쇠: 연사력 +2", ["fireRate", "legend"], "연사력이 폭발적으로 증가합니다.", (scene) => { playerStats.fireRate += 2; scene.startAutoShoot(); });
addEffect("legend_chain", "전설", "체인 라이트닝", ["electric", "chain", "legend"], "체인 라이트닝이 활성화됩니다.", () => playerStats.chainLightning = true);
addEffect("legend_missile", "전설", "미사일 지원", ["explosion", "area", "legend"], "미사일 지원이 활성화됩니다.", (scene) => { playerStats.missileRain = true; scene.startMissileRain(); });
addEffect("legend_safe", "전설", "슈퍼마켓 금고 개방", ["resource", "legend"], "자원과 자원 획득량이 증가합니다.", () => { gameState.resource += 300; playerStats.resourceGain += 1.2; });
addEffect("legend_freeze", "전설", "절대영도 탄환", ["ice", "slow", "legend"], "냉각 피해와 둔화가 크게 증가합니다.", () => { playerStats.iceDamage += 35; playerStats.slowEnemies += 0.18; });
addEffect("legend_poison", "전설", "맹독 탄창", ["poison", "damage", "legend"], "독성 피해가 크게 증가합니다.", () => playerStats.poisonDamage += 45);
addEffect("legend_fire", "전설", "네이팜 탄창", ["fire", "explosion", "legend"], "화염 피해와 폭발이 강화됩니다.", () => { playerStats.fireDamage += 35; playerStats.explosionOnKill = true; });
addEffect("myth_thunder", "신화", "천둥신 강림", ["electric", "chain", "myth"], "전기 피해 +100, 체인 라이트닝 활성화.", () => { playerStats.electricDamage += 100; playerStats.chainLightning = true; });
addEffect("myth_doom", "신화", "종말의 탄환", ["damage", "explosion", "myth"], "모든 처치 폭발과 공격력 +50.", () => { playerStats.explosionOnKill = true; playerStats.damage += 50; });
addEffect("myth_factory", "신화", "무한 군수공장", ["fireRate", "resource", "myth"], "연사력과 자원 획득량이 증가합니다.", (scene) => { playerStats.fireRate += 4; playerStats.resourceGain += 1; scene.startAutoShoot(); });
addEffect("myth_guardian", "신화", "루프탑 방어 시스템", ["defense", "ally", "turret", "myth"], "방어와 자동 터렛 지원이 크게 증가합니다.", () => { gameState.buildingMaxHp += 200; gameState.buildingHp += 200; playerStats.buildingDamageReduction += 0.18; playerStats.allyCount += 2; });
addEffect("myth_elemental", "신화", "원소 탄약고", ["electric", "fire", "ice", "poison", "myth"], "모든 속성 피해가 증가합니다.", () => { playerStats.electricDamage += 35; playerStats.fireDamage += 35; playerStats.iceDamage += 35; playerStats.poisonDamage += 35; });
addEffect("extra_1", "일반", "저가 탄약 보급", ["bullet", "resource"], "공격력 +3, 자원 획득량 증가.", () => { playerStats.damage += 3; playerStats.resourceGain += 0.1; });
addEffect("extra_2", "일반", "옥상 바리케이드", ["defense"], "최대 체력 +15.", () => { gameState.buildingMaxHp += 15; gameState.buildingHp += 15; });
addEffect("extra_3", "고급", "정조준 훈련", ["crit", "range"], "치명타와 사거리 증가.", () => { playerStats.critChance += 0.06; playerStats.range += 25; });
addEffect("extra_4", "고급", "과충전 탄창", ["electric", "fireRate"], "전기 피해와 연사 증가.", (scene) => { playerStats.electricDamage += 6; playerStats.fireRate += 0.2; scene.startAutoShoot(); });
addEffect("extra_5", "희귀", "화학 처리 탄두", ["poison", "fire"], "독성과 화염 피해 증가.", () => { playerStats.poisonDamage += 10; playerStats.fireDamage += 10; });
addEffect("extra_6", "희귀", "옥상 저격 자세", ["crit", "damage", "range"], "치명타, 공격력, 사거리 증가.", () => { playerStats.critChance += 0.05; playerStats.damage += 10; playerStats.range += 40; });
addEffect("extra_7", "영웅", "비상 발전기", ["electric", "defense"], "전기 피해와 방어 증가.", () => { playerStats.electricDamage += 20; playerStats.buildingDamageReduction += 0.06; });
addEffect("extra_8", "영웅", "자동 터렛 증설", ["ally", "turret", "bullet"], "옥상 터렛 1대와 공격력이 증가합니다.", () => { playerStats.allyCount += 1; playerStats.damage += 12; });
addEffect("extra_9", "전설", "드론 관제 시스템", ["drone", "ally", "legend"], "드론 피해와 동료가 증가합니다.", () => { playerStats.droneDamage += 35; playerStats.allyCount += 1; });
addEffect("extra_10", "신화", "슈퍼마켓 최후 방어선", ["defense", "damage", "myth"], "공격력과 방어가 대폭 증가합니다.", () => { playerStats.damage += 60; playerStats.buildingDamageReduction += 0.15; });

const synergyData = [
  { id: "storm_battery", name: "폭풍 배터리", need: { electric: 3 }, desc: "전기 피해 +25, 체인 라이트닝 활성화", apply: () => { playerStats.electricDamage += 25; playerStats.chainLightning = true; } },
  { id: "firestorm", name: "파이어스톰", need: { fire: 3, explosion: 1 }, desc: "화염 피해 +25, 처치 폭발 활성화", apply: () => { playerStats.fireDamage += 25; playerStats.explosionOnKill = true; } },
  { id: "frozen_execution", name: "빙결 처형", need: { ice: 2, crit: 1 }, desc: "치명타 확률 +10%, 처형 확률 +5%", apply: () => { playerStats.critChance += 0.1; playerStats.executeChance += 0.05; } },
  { id: "toxic_market", name: "독성 매장", need: { poison: 3, resource: 1 }, desc: "독 피해 +25, 자원 획득량 +40%", apply: () => { playerStats.poisonDamage += 25; playerStats.resourceGain += 0.4; } },
  { id: "critical_ops", name: "치명 작전", need: { crit: 3 }, desc: "치명타 확률 +15%, 치명타 피해 +50%", apply: () => { playerStats.critChance += 0.15; playerStats.critDamage += 0.5; } },
  { id: "bullet_master", name: "탄도 전문가", need: { bullet: 4 }, desc: "기본 공격력 +25, 탄속 증가", apply: () => { playerStats.damage += 25; playerStats.bulletSpeed += 80; } },
  { id: "fortress", name: "루프탑 요새", need: { defense: 3 }, desc: "건물 최대 체력 +100, 피해 감소 +10%", apply: () => { gameState.buildingMaxHp += 100; gameState.buildingHp += 100; playerStats.buildingDamageReduction += 0.1; } },
  { id: "rescue_team", name: "터렛 방어망", need: { ally: 2 }, desc: "자동 터렛 +1, 드론 피해 +10", apply: () => { playerStats.allyCount += 1; playerStats.droneDamage += 10; } },
  { id: "drone_squad", name: "드론 정찰대", need: { drone: 1, ally: 1 }, desc: "드론 피해 +18, 사거리 +80", apply: () => { playerStats.droneDamage += 18; playerStats.range += 80; } },
  { id: "war_economy", name: "전시 경제", need: { resource: 4 }, desc: "자원 획득량 +80%, 즉시 자원 +150", apply: () => { playerStats.resourceGain += 0.8; gameState.resource += 150; } },
  { id: "crowd_control", name: "군중 제압", need: { control: 2, slow: 2 }, desc: "적 둔화 +15%, 연사력 +0.5", apply: (scene) => { playerStats.slowEnemies += 0.15; playerStats.fireRate += 0.5; scene.startAutoShoot(); } },
  { id: "legend_protocol", name: "전설 프로토콜", need: { legend: 2 }, desc: "공격력 +60, 건물 피해 감소 +8%", apply: () => { playerStats.damage += 60; playerStats.buildingDamageReduction += 0.08; } },
  { id: "myth_protocol", name: "신화 프로토콜", need: { myth: 1, legend: 1 }, desc: "모든 전투 능력 대폭 증가", apply: (scene) => { playerStats.damage += 70; playerStats.fireRate += 1; playerStats.resourceGain += 1; scene.startAutoShoot(); } },
  { id: "elemental_mix", name: "원소 탄약고", need: { electric: 1, fire: 1, ice: 1, poison: 1 }, desc: "모든 속성 피해 +20", apply: () => { playerStats.electricDamage += 20; playerStats.fireDamage += 20; playerStats.iceDamage += 20; playerStats.poisonDamage += 20; } },
  { id: "rapid_bullet", name: "고속 탄막", need: { fireRate: 3, bullet: 2 }, desc: "연사력 +0.8, 추가 사격 확률 +10%", apply: (scene) => { playerStats.fireRate += 0.8; playerStats.multiShotChance += 0.1; scene.startAutoShoot(); } },
];

const enemyTypes = [
  { id: "normal", name: "일반 괴물", color: 0xef4444, eye: 0xffffff, radius: 18, hp: 40, speed: 48, attack: 6, reward: 10, minStage: 1 },
  { id: "runner", name: "질주 괴물", color: 0xf97316, eye: 0x111111, radius: 15, hp: 34, speed: 90, attack: 5, reward: 12, minStage: 2 },
  { id: "tank", name: "탱커 괴물", color: 0x991b1b, eye: 0xfacc15, radius: 25, hp: 115, speed: 30, attack: 12, reward: 25, minStage: 3 },
  { id: "armored", name: "갑각 괴물", color: 0x64748b, eye: 0x38bdf8, radius: 21, hp: 90, speed: 42, attack: 10, reward: 22, minStage: 4 },
  { id: "brute", name: "파괴 괴물", color: 0x581c87, eye: 0xfef08a, radius: 27, hp: 155, speed: 35, attack: 22, reward: 35, minStage: 6 },
  { id: "regenerator", name: "재생 괴물", color: 0x22c55e, eye: 0x052e16, radius: 20, hp: 105, speed: 38, attack: 9, reward: 26, minStage: 7 },
  { id: "shadow", name: "그림자 괴물", color: 0x312e81, eye: 0xff4df8, radius: 17, hp: 85, speed: 70, attack: 8, reward: 24, minStage: 8 },
];

class MainScene extends Phaser.Scene {
  constructor() {
    super("MainScene");
  }

  create() {
    this.enemies = [];
    this.bullets = [];
    this.menuPanel = null;
    this.upgradePanel = null;
    this.effectPanel = null;
    this.statusPanel = null;
    this.bossAlert = null;
    this.missileTimer = null;
    this.allyTimer = null;
    this.audioReady = false;

    this.cameras.main.setBackgroundColor("#111827");
    this.createProceduralTextures();
    this.createWorld();
    this.createUI();
    this.initInputAudioUnlock();
    this.startStage();
    this.startAutoShoot();
    this.startAllySupport();
  }

  createProceduralTextures() {
    enemyTypes.forEach((type) => this.createMonsterTexture(type));
    this.createMonsterTexture({ id: "boss", color: 0x7f1d1d, eye: 0xfacc15, radius: 40 });
  }

  createMonsterTexture(type) {
    const key = `monster_${type.id}`;
    if (this.textures.exists(key)) return;

    const size = Math.max(80, type.radius * 3.2);
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    const c = size / 2;

    g.fillStyle(0x000000, 0.22);
    g.fillEllipse(c + 4, c + type.radius * 0.8, type.radius * 2.1, type.radius * 0.65);

    g.fillStyle(type.color, 1);
    g.fillCircle(c, c, type.radius);

    g.lineStyle(4, 0x111827, 0.9);
    g.strokeCircle(c, c, type.radius);

    if (type.id === "runner") {
      g.fillStyle(0xffedd5, 1);
      g.fillTriangle(c - 22, c + 2, c - 42, c + 15, c - 18, c + 16);
      g.fillTriangle(c + 22, c + 2, c + 42, c + 15, c + 18, c + 16);
    }

    if (type.id === "tank" || type.id === "armored" || type.id === "boss") {
      g.fillStyle(0x1f2937, 0.9);
      g.fillRoundedRect(c - type.radius * 0.75, c - type.radius * 0.92, type.radius * 1.5, type.radius * 0.45, 6);
      g.lineStyle(2, 0xcbd5e1, 0.7);
      g.strokeRoundedRect(c - type.radius * 0.75, c - type.radius * 0.92, type.radius * 1.5, type.radius * 0.45, 6);
    }

    if (type.id === "brute" || type.id === "boss") {
      g.fillStyle(0xf8fafc, 1);
      g.fillTriangle(c - 18, c - type.radius + 8, c - 5, c - type.radius - 20, c + 2, c - type.radius + 9);
      g.fillTriangle(c + 18, c - type.radius + 8, c + 5, c - type.radius - 20, c - 2, c - type.radius + 9);
    }

    if (type.id === "regenerator") {
      g.lineStyle(3, 0xbbf7d0, 0.9);
      g.strokeCircle(c, c, type.radius * 0.62);
      g.strokeCircle(c, c, type.radius * 0.36);
    }

    if (type.id === "shadow") {
      g.fillStyle(0x020617, 0.6);
      g.fillCircle(c - 10, c + 5, type.radius * 0.7);
      g.fillCircle(c + 10, c - 3, type.radius * 0.65);
    }

    g.fillStyle(type.eye, 1);
    g.fillCircle(c - type.radius * 0.35, c - type.radius * 0.15, Math.max(3, type.radius * 0.18));
    g.fillCircle(c + type.radius * 0.35, c - type.radius * 0.15, Math.max(3, type.radius * 0.18));
    g.fillStyle(0x111111, 1);
    g.fillCircle(c - type.radius * 0.35, c - type.radius * 0.15, Math.max(1.5, type.radius * 0.07));
    g.fillCircle(c + type.radius * 0.35, c - type.radius * 0.15, Math.max(1.5, type.radius * 0.07));

    g.lineStyle(3, 0x111111, 1);
    g.beginPath();
    g.moveTo(c - type.radius * 0.35, c + type.radius * 0.42);
    g.lineTo(c - type.radius * 0.1, c + type.radius * 0.55);
    g.lineTo(c + type.radius * 0.12, c + type.radius * 0.38);
    g.lineTo(c + type.radius * 0.36, c + type.radius * 0.52);
    g.strokePath();

    g.generateTexture(key, size, size);
    g.destroy();
  }

  initInputAudioUnlock() {
    this.input.once("pointerdown", () => {
      if (this.sound && this.sound.context && this.sound.context.state === "suspended") {
        this.sound.context.resume();
      }
      this.audioReady = true;
      this.playTone(440, 0.03, "sine", 0.01);
    });
  }

  playTone(freq = 440, duration = 0.06, type = "square", volume = 0.035) {
    const ctx = this.sound?.context;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  playShootSound() {
    this.playTone(180, 0.04, "square", 0.03);
    this.time.delayedCall(28, () => this.playTone(90, 0.035, "sawtooth", 0.018));
  }

  playHitSound() {
    this.playTone(120, 0.04, "triangle", 0.025);
  }

  playExplosionSound() {
    this.playTone(70, 0.11, "sawtooth", 0.05);
    this.time.delayedCall(45, () => this.playTone(45, 0.09, "square", 0.035));
  }

  playSynergySound() {
    this.playTone(523, 0.06, "sine", 0.035);
    this.time.delayedCall(80, () => this.playTone(659, 0.07, "sine", 0.035));
    this.time.delayedCall(160, () => this.playTone(784, 0.08, "sine", 0.035));
  }

  createWorld() {
    const sky = this.add.graphics();
    // Phaser 버전에 따라 fillGradientStyle에서 오류가 나는 경우가 있어 안전한 단색 레이어로 처리합니다.
    sky.fillStyle(0x0f172a, 1);
    sky.fillRect(0, 0, WIDTH, HEIGHT);
    sky.fillStyle(0x1e293b, 0.65);
    sky.fillRect(0, HEIGHT * 0.45, WIDTH, HEIGHT * 0.55);

    this.add.circle(815, 72, 34, 0xfef3c7, 0.78);
    this.add.circle(800, 62, 34, 0x0f172a, 0.9);

    for (let i = 0; i < 36; i += 1) {
      this.add.circle(Phaser.Math.Between(300, WIDTH - 30), Phaser.Math.Between(30, 230), Phaser.Math.Between(1, 2), 0xffffff, Phaser.Math.FloatBetween(0.25, 0.75));
    }

    for (let i = 0; i < 12; i += 1) {
      const x = 290 + i * 58;
      const h = Phaser.Math.Between(70, 175);
      const b = this.add.rectangle(x, HEIGHT - 85 - h / 2, 46, h, 0x020617, 0.84);
      b.setStrokeStyle(1, 0x1e293b, 0.7);
      for (let wy = b.y - h / 2 + 18; wy < b.y + h / 2 - 8; wy += 24) {
        for (let wx = x - 12; wx <= x + 12; wx += 16) {
          if (Math.random() < 0.45) this.add.rectangle(wx, wy, 7, 9, 0xfacc15, 0.55);
        }
      }
    }

    this.add.rectangle(WIDTH / 2, HEIGHT - 50, WIDTH, 100, 0x1f2937);
    for (let x = 300; x < WIDTH; x += 80) {
      this.add.rectangle(x, HEIGHT - 49, 42, 6, 0xf8fafc, 0.5);
    }
    // 슈퍼마켓 건물 전체 대신 옥상 전투 플랫폼만 보이게 구성합니다.
    this.rooftop = this.add.rectangle(135, 255, 270, 86, 0x475569);
    this.rooftop.setStrokeStyle(6, 0xcbd5e1);
    this.add.rectangle(135, 207, 292, 18, 0x94a3b8);
    this.add.rectangle(135, 299, 292, 16, 0x334155);
    this.add.text(135, 210, "SUPERMARKET ROOFTOP", {
      fontSize: "16px",
      color: "#111827",
      fontStyle: "bold",
    }).setOrigin(0.5);
    this.add.rectangle(DEFENSE_LINE_X, 285, 5, 330, 0xef4444, 0.35);
    this.add.text(DEFENSE_LINE_X + 10, 120, "방어선", { fontSize: "14px", color: "#fecaca" });

this.turretMarkers = [];
    for (let i = 0; i < 4; i += 1) {
      const x = 62 + i * 42;
      const y = 286;
      const turret = this.add.container(x, y).setDepth(6).setVisible(false);
      turret.add(this.add.rectangle(0, 8, 26, 10, 0x1f2937).setStrokeStyle(2, 0x94a3b8));
      turret.add(this.add.circle(0, 0, 11, 0x64748b).setStrokeStyle(2, 0xe5e7eb));
      turret.add(this.add.rectangle(16, 0, 30, 6, 0x111827).setOrigin(0, 0.5));
      this.turretMarkers.push(turret);
    }

    this.droneMarkers = [];
    for (let i = 0; i < 3; i += 1) {
      const drone = this.add.container(86 + i * 48, 222).setDepth(7).setVisible(false);
      drone.add(this.add.ellipse(0, 0, 26, 14, 0x38bdf8, 0.9).setStrokeStyle(2, 0xe0f2fe));
      drone.add(this.add.circle(-18, 0, 5, 0x0f172a));
      drone.add(this.add.circle(18, 0, 5, 0x0f172a));
      drone.add(this.add.circle(0, 0, 3, 0xffffff));
      this.droneMarkers.push(drone);
    }

    // 플레이어: 머리/몸/팔/총 위치를 분리해서 총을 어깨 높이로 들게 만듭니다.
    this.playerBody = this.add.rectangle(135, 268, 34, 46, 0x2563eb).setDepth(4);
    this.playerBody.setStrokeStyle(2, 0x0f172a);

    this.player = this.add.circle(135, 230, 21, 0xffd7a8).setDepth(6);
    this.add.circle(135, 218, 13, 0x3f2a1d).setDepth(7);
    this.add.circle(127, 231, 3, 0x111111).setDepth(8);
    this.add.circle(143, 231, 3, 0x111111).setDepth(8);

    // 총은 머리 위가 아니라 오른쪽 어깨/가슴 라인에서 나가도록 기준점을 잡습니다.
    this.weaponPivotX = 153;
    this.weaponPivotY = 258;
    this.frontArm = this.add.rectangle(this.weaponPivotX + 11, this.weaponPivotY + 2, 34, 8, 0xffd7a8).setDepth(7);
    this.frontArm.setOrigin(0, 0.5);
    this.backArm = this.add.rectangle(this.weaponPivotX + 4, this.weaponPivotY + 8, 25, 7, 0xe0a878).setDepth(5);
    this.backArm.setOrigin(0, 0.5);
    this.gun = this.add.rectangle(this.weaponPivotX + 35, this.weaponPivotY, 62, 8, 0x111827).setDepth(9);
    this.gun.setOrigin(0, 0.5);
  }

  createUI() {
    this.add.text(20, 20, "☰ 메뉴", {
      fontSize: "24px",
      color: "#ffffff",
      backgroundColor: "#334155",
      padding: { x: 10, y: 5 },
    }).setInteractive().on("pointerdown", () => this.openMenu());

    this.resourceText = this.add.text(WIDTH - 20, 20, "", {
      fontSize: "24px",
      color: "#facc15",
    }).setOrigin(1, 0);

    this.stageText = this.add.text(20, 70, "", { fontSize: "20px", color: "#ffffff" });
    this.hpText = this.add.text(20, 100, "", { fontSize: "20px", color: "#22c55e" });

    this.timerText = this.add.text(WIDTH / 2, 20, "", {
      fontSize: "24px",
      color: "#ffffff",
      backgroundColor: "#111827",
      padding: { x: 12, y: 4 },
    }).setOrigin(0.5, 0);

    this.add.text(WIDTH / 2 - 90, HEIGHT - 50, "업그레이드", {
      fontSize: "26px",
      color: "#ffffff",
      backgroundColor: "#2563eb",
      padding: { x: 22, y: 10 },
    }).setOrigin(0.5).setInteractive().on("pointerdown", () => this.openUpgradePanel());

    this.statusButton = this.add.text(WIDTH / 2 + 100, HEIGHT - 50, "상태창", {
      fontSize: "26px",
      color: "#ffffff",
      backgroundColor: "#16a34a",
      padding: { x: 22, y: 10 },
    }).setOrigin(0.5).setInteractive().on("pointerdown", () => this.openStatusPanel());

    this.statusAlertCircle = this.add.circle(WIDTH / 2 + 175, HEIGHT - 72, 12, 0xef4444).setDepth(20).setVisible(false);
    this.statusAlertText = this.add.text(WIDTH / 2 + 175, HEIGHT - 72, "!", {
      fontSize: "18px",
      color: "#ffffff",
      fontStyle: "bold",
    }).setOrigin(0.5).setDepth(21).setVisible(false);

    this.updateUI();
    this.updateStatusAlertUI();
  }

  updateUI() {
    this.resourceText.setText(`자원: ${Math.floor(gameState.resource)}원`);
    this.stageText.setText(`Stage ${gameState.stage}`);
    this.hpText.setText(`건물 HP: ${Math.max(0, Math.ceil(gameState.buildingHp))}/${gameState.buildingMaxHp}`);
    this.timerText.setText(`남은 시간: ${Math.ceil(gameState.stageTimeLeft)}초`);
  }

  updateStatusAlertUI() {
    if (!this.statusAlertCircle || !this.statusAlertText) return;
    this.statusAlertCircle.setVisible(progressState.statusAlert);
    this.statusAlertText.setVisible(progressState.statusAlert);
  }

  startStage() {
    gameState.isStageClear = false;
    gameState.bossSpawned = false;
    gameState.stageTime = 90;
    gameState.stageTimeLeft = 90;

    this.clearBossAlert();
    this.spawnTimer?.remove(false);
    this.stageTimer?.remove(false);

    this.spawnTimer = this.time.addEvent({
      delay: Math.max(300, 1050 - gameState.stage * 35),
      callback: this.spawnEnemy,
      callbackScope: this,
      loop: true,
    });

    this.stageTimer = this.time.addEvent({
      delay: 1000,
      callback: () => {
        if (gameState.isGameOver || gameState.isStageClear) return;
        gameState.stageTimeLeft -= 1;
        if (gameState.stageTimeLeft === 15 && !gameState.bossSpawned) this.spawnBoss();
        this.updateUI();
        if (gameState.stageTimeLeft <= 0) this.clearStage();
      },
      loop: true,
    });
  }

  getRandomEnemyType() {
    const available = enemyTypes.filter((t) => gameState.stage >= t.minStage);
    const roll = Phaser.Math.Between(1, 100);
    if (gameState.stage >= 8 && roll > 82) return available.find((t) => t.id === "shadow") || available[0];
    if (gameState.stage >= 7 && roll > 78) return available.find((t) => t.id === "regenerator") || available[0];
    if (gameState.stage >= 6 && roll > 75) return available.find((t) => t.id === "brute") || available[0];
    if (gameState.stage >= 4 && roll > 60) return available.find((t) => t.id === "armored") || available[0];
    if (gameState.stage >= 3 && roll > 55) return available.find((t) => t.id === "tank") || available[0];
    if (gameState.stage >= 2 && roll > 45) return available.find((t) => t.id === "runner") || available[0];
    return Phaser.Utils.Array.GetRandom(available);
  }

  getEnemyHp(type) {
    const growth = 1 + (gameState.stage - 1) * 0.32;
    const flat = (gameState.stage - 1) * 9;
    return Math.floor(type.hp * growth + flat);
  }

  spawnEnemy() {
    if (gameState.isGameOver || gameState.isStageClear) return;
    const type = this.getRandomEnemyType();
    const y = Phaser.Math.Between(120, HEIGHT - 110);
    const enemy = this.add.sprite(WIDTH + 40, y, `monster_${type.id}`).setDepth(6);
    enemy.setScale(type.radius / 24);

    enemy.typeId = type.id;
    enemy.typeName = type.name;
    enemy.hp = this.getEnemyHp(type);
    enemy.maxHp = enemy.hp;
    enemy.speed = type.speed + gameState.stage * 2.4;
    enemy.reward = type.reward + gameState.stage * 2;
    enemy.attackDamage = type.attack + Math.floor(gameState.stage * 1.45);
    enemy.attackCooldown = 0;
    enemy.isAttackingBuilding = false;
    enemy.isBoss = false;
    enemy.hitRadius = type.radius + 6;

    enemy.hpText = this.add.text(enemy.x, enemy.y - type.radius - 30, `${enemy.hp}/${enemy.maxHp}`, {
      fontSize: "14px",
      color: "#ffffff",
      backgroundColor: "#000000",
      padding: { x: 4, y: 2 },
    }).setOrigin(0.5).setDepth(8);

    this.enemies.push(enemy);
  }

  spawnBoss() {
    gameState.bossSpawned = true;
    const boss = this.add.sprite(WIDTH + 90, HEIGHT / 2, "monster_boss").setDepth(7);
    boss.setScale(1.55);
    boss.typeId = "boss";
    boss.typeName = "보스 괴물";
    boss.hp = 520 + gameState.stage * 180;
    boss.maxHp = boss.hp;
    boss.speed = 28 + gameState.stage * 1.6;
    boss.reward = 150 + gameState.stage * 25;
    boss.attackDamage = 22 + gameState.stage * 5;
    boss.attackCooldown = 0;
    boss.isAttackingBuilding = false;
    boss.isBoss = true;
    boss.hitRadius = 46;

    boss.hpText = this.add.text(boss.x, boss.y - 72, `${boss.hp}/${boss.maxHp}`, {
      fontSize: "17px",
      color: "#facc15",
      backgroundColor: "#000000",
      padding: { x: 6, y: 3 },
    }).setOrigin(0.5).setDepth(8);

    this.bossAlert = this.add.text(WIDTH / 2, 70, "보스 출현!", {
      fontSize: "34px",
      color: "#ef4444",
      backgroundColor: "#111827",
      padding: { x: 20, y: 8 },
    }).setOrigin(0.5).setDepth(10);

    this.playExplosionSound();
    this.cameras.main.shake(260, 0.006);
    this.time.delayedCall(2500, () => this.clearBossAlert());
    this.enemies.push(boss);
  }

  clearBossAlert() {
    if (this.bossAlert) {
      this.bossAlert.destroy();
      this.bossAlert = null;
    }
  }

  startAutoShoot() {
    this.shootTimer?.remove(false);
    this.shootTimer = this.time.addEvent({
      delay: Math.max(80, 1000 / playerStats.fireRate),
      callback: this.autoShoot,
      callbackScope: this,
      loop: true,
    });
  }

  startAllySupport() {
    if (this.allyTimer) return;
    this.allyTimer = this.time.addEvent({
      delay: 720,
      callback: () => {
        if (gameState.isGameOver || gameState.isStageClear) return;

        const supportCount = playerStats.allyCount + (playerStats.droneDamage > 0 ? 1 : 0);
        if (supportCount <= 0) return;

        for (let i = 0; i < Math.min(4, supportCount); i += 1) {
          const target = this.findAllyTarget();
          if (!target) return;

          const turretCount = playerStats.allyCount;
          const isDrone = playerStats.droneDamage > 0 && i >= turretCount;
          const sx = isDrone ? 86 + (i - turretCount) * 48 : 62 + i * 42;
          const sy = isDrone ? 222 : 286;
          const damage = Math.max(6, playerStats.damage * 0.35 + (isDrone ? playerStats.droneDamage : 0));

          this.createSupportBullet(sx, sy, target, damage, isDrone);
        }
      },
      loop: true,
    });
  }

  startMissileRain() {
    if (this.missileTimer) return;
    this.missileTimer = this.time.addEvent({
      delay: 4000,
      callback: () => {
        if (gameState.isGameOver || gameState.isStageClear) return;
        const activeEnemies = this.enemies.filter((e) => e.active);
        if (activeEnemies.length === 0) return;
        const target = Phaser.Utils.Array.GetRandom(activeEnemies);
        this.createExplosion(target.x, target.y, 120, 120);
      },
      loop: true,
    });
  }

  findAllyTarget() {
    let target = null;
    let closestToBuilding = Infinity;

    this.enemies.forEach((enemy) => {
      if (!enemy.active) return;
      const distanceToBuilding = enemy.x - DEFENSE_LINE_X;
      if (distanceToBuilding < closestToBuilding) {
        closestToBuilding = distanceToBuilding;
        target = enemy;
      }
    });

    return target;
  }

  createSupportBullet(sx, sy, target, damage, isDrone = false) {
    if (!target || !target.active) return;

    const angle = Phaser.Math.Angle.Between(sx, sy, target.x, target.y);
    const color = isDrone ? 0x38bdf8 : 0xbbf7d0;
    const bullet = this.add.circle(sx, sy, isDrone ? 5 : 4, color).setDepth(7);

    bullet.damage = damage;
    bullet.crit = false;
    bullet.tags = { electric: isDrone, fire: false, ice: false, poison: false };
    bullet.vx = Math.cos(angle) * (isDrone ? 700 : 590);
    bullet.vy = Math.sin(angle) * (isDrone ? 700 : 590);

    this.bullets.push(bullet);
    this.playTone(isDrone ? 520 : 260, 0.035, "square", 0.018);
  }

  findTarget() {
    let target = null;
    let closestToBuilding = Infinity;
    this.enemies.forEach((enemy) => {
      if (!enemy.active) return;
      const distanceFromPlayer = Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y);
      if (distanceFromPlayer > playerStats.range) return;
      const distanceToBuilding = enemy.x - DEFENSE_LINE_X;
      if (distanceToBuilding < closestToBuilding) {
        closestToBuilding = distanceToBuilding;
        target = enemy;
      }
    });
    return target;
  }

  autoShoot() {
    if (gameState.isGameOver || gameState.isStageClear) return;
    const target = this.findTarget();
    if (!target) return;
    const angle = Phaser.Math.Angle.Between(this.weaponPivotX, this.weaponPivotY, target.x, target.y);
    this.frontArm.setPosition(this.weaponPivotX + Math.cos(angle) * 8, this.weaponPivotY + Math.sin(angle) * 8);
    this.backArm.setPosition(this.weaponPivotX + Math.cos(angle) * 2, this.weaponPivotY + 8 + Math.sin(angle) * 2);
    this.gun.setPosition(this.weaponPivotX + Math.cos(angle) * 28, this.weaponPivotY + Math.sin(angle) * 28);
    this.gun.rotation = angle;
    this.frontArm.rotation = angle;
    this.backArm.rotation = angle * 0.35;
    this.createBullet(angle);
    this.playShootSound();
    if (Math.random() < playerStats.multiShotChance) {
      this.time.delayedCall(90, () => {
        this.createBullet(angle + Phaser.Math.FloatBetween(-0.04, 0.04));
        this.playShootSound();
      });
    }
  }

  createBullet(angle) {
    const hasElectric = playerStats.electricDamage > 0;
    const hasFire = playerStats.fireDamage > 0;
    const hasIce = playerStats.iceDamage > 0;
    const hasPoison = playerStats.poisonDamage > 0;
    const color = hasElectric ? 0x38bdf8 : hasFire ? 0xfb923c : hasIce ? 0x93c5fd : hasPoison ? 0x84cc16 : 0xfacc15;

    const bullet = this.add.circle(
      this.weaponPivotX + Math.cos(angle) * 64,
      this.weaponPivotY + Math.sin(angle) * 64,
      6,
      color
    ).setDepth(7);

    let damage = playerStats.damage + playerStats.electricDamage + playerStats.fireDamage + playerStats.poisonDamage + playerStats.iceDamage;
    let crit = false;
    if (Math.random() < playerStats.critChance) {
      damage *= playerStats.critDamage;
      crit = true;
    }

    bullet.damage = damage;
    bullet.crit = crit;
    bullet.tags = { electric: hasElectric, fire: hasFire, ice: hasIce, poison: hasPoison };
    bullet.vx = Math.cos(angle) * playerStats.bulletSpeed;
    bullet.vy = Math.sin(angle) * playerStats.bulletSpeed;

    this.bullets.push(bullet);
  }

  update(_, delta) {
    if (gameState.isGameOver || gameState.isStageClear) return;
    const dt = delta / 1000;
    this.updateAllyMarkers();
    this.updateEnemies(dt);
    this.updateBullets(dt);
  }

  updateAllyMarkers() {
    if (this.turretMarkers) {
      this.turretMarkers.forEach((turret, index) => {
        turret.setVisible(index < playerStats.allyCount);
      });
    }

    if (this.droneMarkers) {
      const droneCount = playerStats.droneDamage > 0 ? Math.min(3, 1 + Math.floor(playerStats.droneDamage / 20)) : 0;
      this.droneMarkers.forEach((drone, index) => {
        drone.setVisible(index < droneCount);
        if (index < droneCount) {
          drone.y = 222 + Math.sin(this.time.now / 260 + index) * 5;
        }
      });
    }
  }

  updateEnemies(dt) {
    this.enemies.forEach((enemy) => {
      if (!enemy.active) return;
      if (!enemy.isAttackingBuilding) {
        const slowMultiplier = Math.max(0.2, 1 - playerStats.slowEnemies);
        enemy.x -= enemy.speed * slowMultiplier * dt;
        enemy.y += Math.sin(this.time.now / 220 + enemy.x / 50) * 0.15;
        if (enemy.typeId === "regenerator") enemy.hp = Math.min(enemy.maxHp, enemy.hp + dt * (2 + gameState.stage * 0.2));
        if (enemy.x <= DEFENSE_LINE_X) {
          enemy.isAttackingBuilding = true;
          enemy.x = DEFENSE_LINE_X;
        }
      } else {
        enemy.attackCooldown -= dt;
        if (enemy.attackCooldown <= 0) {
          const reduction = Math.min(0.7, playerStats.buildingDamageReduction);
          gameState.buildingHp -= Math.max(1, enemy.attackDamage * (1 - reduction));
          enemy.attackCooldown = 2;
          this.cameras.main.shake(120, 0.003);
          this.playHitSound();
          this.updateUI();
          if (gameState.buildingHp <= 0) this.gameOver();
        }
      }
      if (enemy.hpText) {
        enemy.hpText.setPosition(enemy.x, enemy.y - (enemy.isBoss ? 72 : 42));
        enemy.hpText.setText(`${Math.max(0, Math.ceil(enemy.hp))}/${enemy.maxHp}`);
      }
    });
  }

  updateBullets(dt) {
    this.bullets.forEach((bullet) => {
      if (!bullet.active) return;
      bullet.x += bullet.vx * dt;
      bullet.y += bullet.vy * dt;


      this.enemies.forEach((enemy) => {
        if (!enemy.active || !bullet.active) return;
        const distance = Phaser.Math.Distance.Between(bullet.x, bullet.y, enemy.x, enemy.y);
        if (distance < enemy.hitRadius) {
          this.damageEnemy(enemy, bullet.damage, bullet.tags, bullet.crit);
          bullet.destroy();
        }
      });
      if (bullet.x > WIDTH + 80 || bullet.x < -80 || bullet.y < -80 || bullet.y > HEIGHT + 80) bullet.destroy();
    });
  }

  damageEnemy(enemy, damage, tags = {}, crit = false) {
    let finalDamage = damage;
    if (enemy.maxHp >= 100) finalDamage *= 1 + playerStats.armorPierce;
    if (!enemy.isBoss && enemy.hp / enemy.maxHp <= 0.25 && Math.random() < playerStats.executeChance) finalDamage += enemy.maxHp * 0.35;

    enemy.hp -= finalDamage;
    this.playHitSound();
    this.createHitEffects(enemy.x, enemy.y, tags, crit, Math.round(finalDamage));

    this.tweens.add({ targets: enemy, x: enemy.x + 8, yoyo: true, duration: 35, repeat: 1 });

    if (enemy.hp <= 0) this.killEnemy(enemy);
  }

  createHitEffects(x, y, tags, crit, damage) {
    const color = crit ? "#facc15" : "#ffffff";
    const dmgText = this.add.text(x, y - 28, crit ? `CRIT ${damage}` : `${damage}`, {
      fontSize: crit ? "22px" : "15px",
      color,
      fontStyle: "bold",
      stroke: "#000000",
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(15);
    this.tweens.add({ targets: dmgText, y: y - 62, alpha: 0, duration: 550, onComplete: () => dmgText.destroy() });

    if (tags.electric) this.createElectricEffect(x, y);
    if (tags.fire) this.createFireEffect(x, y);
    if (tags.ice) this.createIceEffect(x, y);
    if (tags.poison) this.createPoisonEffect(x, y);
  }

  createElectricEffect(x, y) {
    const g = this.add.graphics().setDepth(12);
    g.lineStyle(3, 0x38bdf8, 1);
    for (let i = 0; i < 3; i += 1) {
      const sx = x + Phaser.Math.Between(-18, 18);
      const sy = y + Phaser.Math.Between(-18, 18);
      g.beginPath();
      g.moveTo(sx, sy);
      for (let j = 0; j < 4; j += 1) g.lineTo(sx + Phaser.Math.Between(-26, 26), sy + Phaser.Math.Between(-26, 26));
      g.strokePath();
    }
    this.time.delayedCall(120, () => g.destroy());
  }

  createFireEffect(x, y) {
    for (let i = 0; i < 8; i += 1) {
      const flame = this.add.circle(x, y, Phaser.Math.Between(4, 9), Phaser.Utils.Array.GetRandom([0xfb923c, 0xef4444, 0xfacc15]), 0.75).setDepth(12);
      this.tweens.add({
        targets: flame,
        x: x + Phaser.Math.Between(-35, 35),
        y: y + Phaser.Math.Between(-35, 35),
        alpha: 0,
        scale: 1.5,
        duration: 300,
        onComplete: () => flame.destroy(),
      });
    }
  }

  createIceEffect(x, y) {
    for (let i = 0; i < 7; i += 1) {
      const shard = this.add.triangle(x, y, 0, -8, 6, 6, -6, 6, 0x93c5fd, 0.85).setDepth(12);
      shard.rotation = Phaser.Math.FloatBetween(0, Math.PI * 2);
      this.tweens.add({
        targets: shard,
        x: x + Phaser.Math.Between(-32, 32),
        y: y + Phaser.Math.Between(-32, 32),
        alpha: 0,
        duration: 360,
        onComplete: () => shard.destroy(),
      });
    }
  }

  createPoisonEffect(x, y) {
    for (let i = 0; i < 6; i += 1) {
      const puff = this.add.circle(x + Phaser.Math.Between(-12, 12), y + Phaser.Math.Between(-12, 12), Phaser.Math.Between(8, 14), 0x84cc16, 0.25).setDepth(11);
      this.tweens.add({
        targets: puff,
        y: puff.y - Phaser.Math.Between(15, 35),
        scale: 1.8,
        alpha: 0,
        duration: 520,
        onComplete: () => puff.destroy(),
      });
    }
  }

  killEnemy(enemy) {
    if (!enemy.active) return;
    const x = enemy.x;
    const y = enemy.y;
    gameState.resource += enemy.reward * playerStats.resourceGain;
    this.createDeathBurst(x, y, enemy.isBoss ? 0xfacc15 : 0xef4444);
    if (enemy.hpText) enemy.hpText.destroy();
    enemy.destroy();
    if (playerStats.explosionOnKill) this.createExplosion(x, y, 95, playerStats.damage * 1.4 + playerStats.fireDamage);
    if (playerStats.chainLightning) this.chainLightning(x, y);
    this.updateUI();
  }

  createDeathBurst(x, y, color) {
    this.playExplosionSound();
    for (let i = 0; i < 10; i += 1) {
      const p = this.add.circle(x, y, Phaser.Math.Between(3, 7), color, 0.8).setDepth(14);
      this.tweens.add({
        targets: p,
        x: x + Phaser.Math.Between(-42, 42),
        y: y + Phaser.Math.Between(-42, 42),
        alpha: 0,
        duration: 360,
        onComplete: () => p.destroy(),
      });
    }
  }

  createExplosion(x, y, radius, damage) {
    this.playExplosionSound();
    const boom = this.add.circle(x, y, radius, 0xf97316, 0.25).setDepth(10);
    this.tweens.add({ targets: boom, alpha: 0, scale: 1.3, duration: 250, onComplete: () => boom.destroy() });
    this.createFireEffect(x, y);
    this.enemies.forEach((enemy) => {
      if (!enemy.active) return;
      const dist = Phaser.Math.Distance.Between(x, y, enemy.x, enemy.y);
      if (dist <= radius) this.damageEnemy(enemy, damage, { fire: true });
    });
  }

  chainLightning(x, y) {
    const targets = this.enemies.filter((enemy) => enemy.active && Phaser.Math.Distance.Between(x, y, enemy.x, enemy.y) < 180).slice(0, 3);
    targets.forEach((enemy) => {
      const line = this.add.line(0, 0, x, y, enemy.x, enemy.y, 0x38bdf8).setOrigin(0).setLineWidth(3).setDepth(13);
      this.time.delayedCall(120, () => line.destroy());
      this.damageEnemy(enemy, playerStats.damage * 0.8 + playerStats.electricDamage, { electric: true });
    });
  }

  createSmallHit(x, y, color) {
    const hit = this.add.circle(x, y, 16, color, 0.25).setDepth(11);
    this.tweens.add({ targets: hit, alpha: 0, scale: 1.6, duration: 200, onComplete: () => hit.destroy() });
  }

  clearStage() {
    if (gameState.isStageClear) return;
    gameState.isStageClear = true;
    this.spawnTimer?.remove(false);
    this.stageTimer?.remove(false);
    this.clearBossAlert();
    this.openEffectPanel();
  }

  getRandomGrade() {
    const roll = Math.random() * 100;
    let total = 0;
    for (const grade of ["일반", "고급", "희귀", "영웅", "전설", "신화"]) {
      total += gradeChance[grade];
      if (roll <= total) return grade;
    }
    return "일반";
  }

  getRandomEffectOptions() {
    const result = [];
    const ownedIds = new Set(progressState.obtainedEffects.map((effect) => effect.id));
    let guard = 0;
    while (result.length < 3 && guard < 200) {
      guard += 1;
      const grade = this.getRandomGrade();
      const pool = effects.filter((effect) => effect.grade === grade && !ownedIds.has(effect.id) && !result.includes(effect));
      if (pool.length === 0) continue;
      const effect = Phaser.Utils.Array.GetRandom(pool);
      if (effect) result.push(effect);
    }
    if (result.length < 3) {
      const fallback = effects.filter((effect) => !ownedIds.has(effect.id) && !result.includes(effect));
      while (result.length < 3 && fallback.length > 0) result.push(fallback.shift());
    }
    return result;
  }

  registerEffect(effect) {
    progressState.obtainedEffects.push(effect);
    effect.tags.forEach((tag) => {
      progressState.tagCounts[tag] = (progressState.tagCounts[tag] || 0) + 1;
    });
  }

  checkSynergies() {
    const gained = [];
    const ownedSynergyIds = new Set(progressState.activeSynergies.map((synergy) => synergy.id));
    synergyData.forEach((synergy) => {
      if (ownedSynergyIds.has(synergy.id)) return;
      const active = Object.entries(synergy.need).every(([tag, count]) => (progressState.tagCounts[tag] || 0) >= count);
      if (active) {
        progressState.activeSynergies.push(synergy);
        synergy.apply(this);
        gained.push(synergy);
      }
    });
    if (gained.length > 0) {
      progressState.statusAlert = true;
      this.updateStatusAlertUI();
      this.playSynergySound();
      this.showFloatingNotice(`시너지 발동: ${gained.map((s) => s.name).join(", ")}`);
    }
    return gained;
  }

  showFloatingNotice(text) {
    const notice = this.add.text(WIDTH / 2, 115, text, {
      fontSize: "24px",
      color: "#facc15",
      backgroundColor: "#111827",
      padding: { x: 18, y: 8 },
    }).setOrigin(0.5).setDepth(80);
    this.tweens.add({ targets: notice, alpha: 0, y: 90, delay: 1200, duration: 500, onComplete: () => notice.destroy() });
  }

  openEffectPanel() {
    if (this.effectPanel) return;
    const options = this.getRandomEffectOptions();
    const panel = this.add.container(WIDTH / 2, HEIGHT / 2).setDepth(50);
    const bg = this.add.rectangle(0, 0, 730, 430, 0x111827, 0.97);
    bg.setStrokeStyle(3, 0xffffff);
    const title = this.add.text(0, -185, `Stage ${gameState.stage} 클리어! 효과 선택`, { fontSize: "28px", color: "#ffffff" }).setOrigin(0.5);
    panel.add([bg, title]);

    options.forEach((effect, index) => {
      const y = -105 + index * 105;
      const tagText = effect.tags.map((tag) => `#${tag}`).join(" ");
      const label = `[${effect.grade}] ${effect.name}
${effect.desc}
${tagText}`;
      const button = this.add.text(0, y, label, {
        fontSize: "20px",
        color: gradeColor[effect.grade],
        backgroundColor: "#1e40af",
        align: "center",
        lineSpacing: 4,
        padding: { x: 22, y: 12 },
      }).setOrigin(0.5).setInteractive().on("pointerdown", () => {
        effect.apply(this);
        this.registerEffect(effect);
        this.checkSynergies();
        gameState.resource += 50;
        gameState.stage += 1;
        this.effectPanel.destroy();
        this.effectPanel = null;
        this.enemies.forEach((enemy) => {
          if (enemy.hpText) enemy.hpText.destroy();
          enemy.destroy();
        });
        this.bullets.forEach((bullet) => bullet.destroy());
        this.enemies = [];
        this.bullets = [];
        this.updateUI();
        this.startStage();
      });
      panel.add(button);
    });
    this.effectPanel = panel;
  }

  openStatusPanel() {
    if (this.statusPanel) return;
    progressState.statusAlert = false;
    this.updateStatusAlertUI();
    const panel = this.add.container(WIDTH / 2, HEIGHT / 2).setDepth(45);
    const bg = this.add.rectangle(0, 0, 760, 500, 0x111827, 0.96);
    bg.setStrokeStyle(3, 0xffffff);
    const tagText = Object.entries(progressState.tagCounts).sort((a, b) => b[1] - a[1]).map(([tag, count]) => `#${tag} ${count}`).join("  ") || "없음";
    const line = String.fromCharCode(10);
    const effectText = progressState.obtainedEffects.slice(-16).map((effect) => `· [${effect.grade}] ${effect.name}`).join(line) || "없음";
    const synergyText = progressState.activeSynergies.map((synergy) => `★ ${synergy.name}: ${synergy.desc}`).join(line) || "없음";
    const text = [
      "내 상태창",
      `공격력: ${Math.round(playerStats.damage)}`,
      `연사력: ${playerStats.fireRate.toFixed(2)}/초`,
      `사거리: ${playerStats.range}`,
      `자원 획득량: x${playerStats.resourceGain.toFixed(2)}`,
      `치명타 확률: ${Math.round(playerStats.critChance * 100)}%`,
      `치명타 피해: x${playerStats.critDamage.toFixed(2)}`,
      `전기/화염/냉각/독성 피해: ${playerStats.electricDamage}/${playerStats.fireDamage}/${playerStats.iceDamage}/${playerStats.poisonDamage}`,
      `적 둔화: ${Math.round(playerStats.slowEnemies * 100)}%`,
      `건물 피해 감소: ${Math.round(playerStats.buildingDamageReduction * 100)}%`,
      `처치 폭발: ${playerStats.explosionOnKill ? "ON" : "OFF"}`,
      `체인 라이트닝: ${playerStats.chainLightning ? "ON" : "OFF"}`,
      `미사일 지원: ${playerStats.missileRain ? "ON" : "OFF"}`,
      `터렛 수: ${playerStats.allyCount}`,
      "",
      `태그: ${tagText}`,
      "",
      "활성 시너지",
      synergyText,
      "",
      "획득 효과 최근 16개",
      effectText,
    ];
    const statusText = this.add.text(-350, -225, text.join(line), { fontSize: "17px", color: "#ffffff", lineSpacing: 4, wordWrap: { width: 700 } });
    const closeButton = this.add.text(0, 220, "닫기", { fontSize: "24px", color: "#ffffff", backgroundColor: "#475569", padding: { x: 24, y: 10 } }).setOrigin(0.5).setInteractive().on("pointerdown", () => {
      panel.destroy();
      this.statusPanel = null;
    });
    panel.add([bg, statusText, closeButton]);
    this.statusPanel = panel;
  }

  openStatusPanel() {
  if (this.statusPanel) return;

  progressState.statusAlert = false;
  this.updateStatusAlertUI();

  const panel = this.add.container(WIDTH / 2, HEIGHT / 2).setDepth(45);

  const bg = this.add.rectangle(0, 0, 760, 500, 0x111827, 0.96);
  bg.setStrokeStyle(3, 0xffffff);

  const line = String.fromCharCode(10);

  const tagText = Object.entries(progressState.tagCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([tag, count]) => `#${tag} ${count}`)
    .join("  ") || "없음";

  const effectText = progressState.obtainedEffects
    .slice()
    .reverse()
    .map((effect) => `· [${effect.grade}] ${effect.name}`)
    .join(line) || "없음";

  const synergyText = progressState.activeSynergies
    .map((synergy) => `★ ${synergy.name}: ${synergy.desc}`)
    .join(line) || "없음";

  const text = [
    "내 상태창",
    "",
    `공격력: ${Math.round(playerStats.damage)}`,
    `연사력: ${playerStats.fireRate.toFixed(2)}/초`,
    `사거리: ${playerStats.range}`,
    `자원 획득량: x${playerStats.resourceGain.toFixed(2)}`,
    `치명타 확률: ${Math.round(playerStats.critChance * 100)}%`,
    `치명타 피해: x${playerStats.critDamage.toFixed(2)}`,
    `전기/화염/냉각/독성 피해: ${playerStats.electricDamage}/${playerStats.fireDamage}/${playerStats.iceDamage}/${playerStats.poisonDamage}`,
    `적 둔화: ${Math.round(playerStats.slowEnemies * 100)}%`,
    `건물 피해 감소: ${Math.round(playerStats.buildingDamageReduction * 100)}%`,
    `처치 폭발: ${playerStats.explosionOnKill ? "ON" : "OFF"}`,
    `체인 라이트닝: ${playerStats.chainLightning ? "ON" : "OFF"}`,
    `미사일 지원: ${playerStats.missileRain ? "ON" : "OFF"}`,
    `터렛 수: ${playerStats.allyCount}`,
    "",
    "태그",
    tagText,
    "",
    "활성 시너지",
    synergyText,
    "",
    "획득 효과",
    effectText,
  ];

  panel.add(bg);

  const maskShape = this.make.graphics({ x: 0, y: 0, add: false });
  maskShape.fillStyle(0xffffff);
  maskShape.fillRect(WIDTH / 2 - 360, HEIGHT / 2 - 220, 720, 390);

  const content = this.add.container(0, 0);

  const statusText = this.add.text(-350, -225, text.join(line), {
    fontSize: "17px",
    color: "#ffffff",
    lineSpacing: 5,
    wordWrap: { width: 700 },
  });

  content.add(statusText);
  content.setMask(maskShape.createGeometryMask());
  panel.add(content);

  let scrollY = 0;
  const minScrollY = Math.min(0, 390 - statusText.height - 30);

  const wheelHandler = (pointer, gameObjects, deltaX, deltaY) => {
    if (!this.statusPanel) return;
    scrollY = Phaser.Math.Clamp(scrollY - deltaY * 0.45, minScrollY, 0);
    content.y = scrollY;
  };

  this.input.on("wheel", wheelHandler);

  let dragging = false;
  let lastY = 0;

  const dragZone = this.add.rectangle(0, -25, 720, 390, 0xffffff, 0.001)
    .setInteractive()
    .setDepth(46);

  dragZone.on("pointerdown", (pointer) => {
    dragging = true;
    lastY = pointer.y;
  });

  dragZone.on("pointermove", (pointer) => {
    if (!dragging) return;
    const dy = pointer.y - lastY;
    lastY = pointer.y;
    scrollY = Phaser.Math.Clamp(scrollY + dy, minScrollY, 0);
    content.y = scrollY;
  });

  dragZone.on("pointerup", () => {
    dragging = false;
  });

  dragZone.on("pointerout", () => {
    dragging = false;
  });

  const hint = this.add.text(0, 178, "마우스 휠 / 터치 드래그로 스크롤", {
    fontSize: "14px",
    color: "#94a3b8",
  }).setOrigin(0.5);

  const closeButton = this.add.text(0, 220, "닫기", {
    fontSize: "24px",
    color: "#ffffff",
    backgroundColor: "#475569",
    padding: { x: 24, y: 10 },
  }).setOrigin(0.5).setInteractive().on("pointerdown", () => {
    this.input.off("wheel", wheelHandler);
    maskShape.destroy();
    panel.destroy();
    this.statusPanel = null;
  });

  panel.add([dragZone, hint, closeButton]);
  this.statusPanel = panel;
}

  createUpgradeButton(x, y, key) {
    const data = upgradeData[key];
    return this.add.text(x, y, `${data.name} - ${data.cost}원`, { fontSize: "22px", color: "#ffffff", backgroundColor: "#2563eb", padding: { x: 18, y: 9 } }).setOrigin(0.5).setInteractive().on("pointerdown", () => this.buyUpgrade(key));
  }

  buyUpgrade(key) {
    const data = upgradeData[key];
    if (gameState.resource < data.cost) return;
    gameState.resource -= data.cost;
    if (key === "repair") gameState.buildingHp = Math.min(gameState.buildingHp + data.value, gameState.buildingMaxHp);
    else playerStats[key] += data.value;
    data.cost = Math.ceil(data.cost * 1.33);
    if (key === "fireRate") this.startAutoShoot();
    this.updateUI();
    if (this.upgradePanel) {
      this.upgradePanel.destroy();
      this.upgradePanel = null;
      this.openUpgradePanel();
    }
  }

  openMenu() {
    if (this.menuPanel || gameState.isGameOver) return;
    const panel = this.add.container(WIDTH / 2, HEIGHT / 2).setDepth(60);
    const bg = this.add.rectangle(0, 0, 360, 260, 0x111827, 0.96);
    bg.setStrokeStyle(3, 0xffffff);
    const title = this.add.text(0, -90, "게임 메뉴", { fontSize: "32px", color: "#ffffff" }).setOrigin(0.5);
    const resume = this.add.text(0, -15, "계속하기", { fontSize: "26px", color: "#ffffff", backgroundColor: "#2563eb", padding: { x: 24, y: 10 } }).setOrigin(0.5).setInteractive().on("pointerdown", () => {
      panel.destroy();
      this.menuPanel = null;
    });
    const restart = this.add.text(0, 65, "다시 시작", { fontSize: "26px", color: "#ffffff", backgroundColor: "#dc2626", padding: { x: 24, y: 10 } }).setOrigin(0.5).setInteractive().on("pointerdown", () => location.reload());
    panel.add([bg, title, resume, restart]);
    this.menuPanel = panel;
  }

  gameOver() {
    gameState.isGameOver = true;
    this.spawnTimer?.remove(false);
    this.stageTimer?.remove(false);
    this.clearBossAlert();
    const panel = this.add.container(WIDTH / 2, HEIGHT / 2).setDepth(100);
    const bg = this.add.rectangle(0, 0, 420, 240, 0x7f1d1d, 0.96);
    bg.setStrokeStyle(3, 0xffffff);
    const title = this.add.text(0, -60, "게임 오버", { fontSize: "42px", color: "#ffffff" }).setOrigin(0.5);
    const restart = this.add.text(0, 45, "다시 시작", { fontSize: "28px", color: "#ffffff", backgroundColor: "#2563eb", padding: { x: 28, y: 12 } }).setOrigin(0.5).setInteractive().on("pointerdown", () => location.reload());
    panel.add([bg, title, restart]);
  }
}

const config = {
  type: Phaser.AUTO,
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: "#1e293b",
  scene: MainScene,
};

new Phaser.Game(config);
