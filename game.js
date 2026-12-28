const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const restartButton = document.getElementById("restart");
const pauseButton = document.getElementById("pause");
const inventoryButton = document.getElementById("inventory");
const timeStopButton = document.getElementById("time-stop");
const changeCharacterButton = document.getElementById("change-character");
const skillPanel = document.getElementById("skill-panel");
const characterMenu = document.getElementById("character-menu");
const characterOptions = document.getElementById("character-options");
const gameScreen = document.getElementById("game-screen");
const joystickElement = document.getElementById("joystick");
const joystickKnob = joystickElement.querySelector(".joystick-knob");
const mobileSkillsElement = document.getElementById("mobile-skills");
const mobileAttackButton = document.getElementById("mobile-attack");

const mobileViewport = window.matchMedia("(pointer: coarse), (max-width: 760px)");
let mobileCanvas = mobileViewport.matches;
let mobileSafeTop = 0;
let mobileSafeBottom = 0;
const worldScale = 5;
const arena = {
  left: 12,
  right: canvas.width * worldScale - 12,
  top: 12,
  bottom: canvas.height * worldScale - 12,
};
const camera = { x: 0, y: 0 };
const player = {
  x: 300,
  y: 180,
  size: 28,
  speed: 3.3,
  health: 100,
  maxHealth: 100,
  damageReduction: 0,
  level: 1,
  xp: 0,
  nextXp: 3,
  kills: 0,
  facing: { x: 1, y: 0 },
  invulnerable: 0,
};

const skillCatalog = [
  { id: "cleave", name: "Trảm kích", hero: "Kiếm khách tro", description: "Vung kiếm theo hướng ngắm.", type: "slash", color: "#fb7185", cooldown: 0.42 },
  { id: "windcut", name: "Phong nhận", hero: "Ẩn sĩ phong", description: "Phóng lưỡi gió xuyên mục tiêu.", type: "wind", color: "#67e8f9", cooldown: 0.8 },
  { id: "fireburst", name: "Hỏa bạo", hero: "Pháp sư hỏa", description: "Nổ lửa pixel tại điểm ngắm.", type: "fire", color: "#fb923c", cooldown: 1.25 },
  { id: "domain", name: "Vùng áp chế", hero: "Hộ vệ tinh giới", description: "Tạo vùng năng lượng; tăng 100% sát thương khi vùng tồn tại.", type: "domain", color: "#c084fc", cooldown: 8 },
  { id: "firebolt", name: "Hỏa tiễn", hero: "Xạ thủ tàn dương", description: "Bắn đạn lửa pixel bay xa.", type: "firebolt", color: "#f97316", cooldown: 1.1 },
  { id: "lightning", name: "Lôi thương", hero: "Kỵ sĩ bão", description: "Tia sét đánh thẳng theo hướng ngắm.", type: "lightning", color: "#fde047", cooldown: 2.2 },
  { id: "iceburst", name: "Băng tinh", hero: "Pháp sư băng lam", description: "Vụ nổ băng làm chậm kẻ địch.", type: "ice", color: "#7dd3fc", cooldown: 2.6 },
  { id: "shadowstep", name: "Ảnh bộ", hero: "Lữ khách bóng đêm", description: "Lướt tới trước, gây sát thương trên đường đi.", type: "dash", color: "#a78bfa", cooldown: 3.2 },
  { id: "sunring", name: "Nhật hoàn", hero: "Tu sĩ bình minh", description: "Tạo vòng sáng gây sát thương quanh bạn.", type: "aura", color: "#facc15", cooldown: 5 },
  { id: "fold", name: "Nếp Gấp", hero: "Aren", description: "Tạo điểm hút, kéo kẻ địch vào tâm và gây sát thương liên tục.", type: "singularity", color: "#22d3ee", cooldown: 6.5 },
  { id: "repulse", name: "Chấn Phản", hero: "Aren", description: "Phóng xung lực theo hướng ngắm, gây sát thương và đẩy lùi kẻ địch.", type: "repel", color: "#67e8f9", cooldown: 3.4 },
  { id: "seamline", name: "Tuyến Cắt", hero: "Aren", description: "Bắn một luồng năng lượng hẹp, xuyên qua mọi kẻ địch trên đường đi.", type: "beam", color: "#a5f3fc", cooldown: 4.2 },
  { id: "aegis", name: "Màn Lệch Pha", hero: "Aren", description: "Bao phủ cơ thể bằng kết giới, giảm mạnh sát thương nhận vào trong chốc lát.", type: "ward", color: "#38bdf8", cooldown: 8 },
];
const skillIcons = {
  cleave: "⚔️",
  windcut: "🌪️",
  fireburst: "🔥",
  domain: "✨",
  firebolt: "🏹",
  lightning: "⚡",
  iceburst: "❄️",
  shadowstep: "💨",
  sunring: "☀️",
  fold: "🌀",
  repulse: "💥",
  seamline: "〰️",
  aegis: "🛡️",
};

const characters = [
  {
    id: "kaito", name: "Kaito", title: "Kiếm sĩ tàn hỏa",
    description: "Cận chiến mạnh, bền bỉ.", palette: { hair: "#24151b", skin: "#f1b49b", eyes: "#fca5a5", robe: "#451a24", trim: "#fb7185", boots: "#1f1720", weapon: "#fb923c" },
    hairStyle: "spikes", weaponStyle: "sword", speed: 3.3, maxHealth: 112,
    skills: ["cleave", "fireburst", "shadowstep", "domain"],
  },
  {
    id: "mira", name: "Mira", title: "Hộ vệ nguyệt giới",
    description: "Phòng thủ cân bằng, làm chậm đối thủ.", palette: { hair: "#dbeafe", skin: "#f2c5b2", eyes: "#67e8f9", robe: "#172554", trim: "#7dd3fc", boots: "#0f172a", weapon: "#a5f3fc" },
    hairStyle: "flow", weaponStyle: "staff", speed: 3.4, maxHealth: 105,
    skills: ["windcut", "iceburst", "sunring", "domain"],
  },
  {
    id: "ren", name: "Ren", title: "Kỵ sĩ lôi vân",
    description: "Nhanh nhẹn, đánh xuyên theo đường thẳng.", palette: { hair: "#facc15", skin: "#eab89e", eyes: "#fde047", robe: "#172033", trim: "#facc15", boots: "#111827", weapon: "#fde047" },
    hairStyle: "crest", weaponStyle: "thunder", speed: 3.9, maxHealth: 92,
    skills: ["lightning", "windcut", "shadowstep", "domain"],
  },
  {
    id: "yuna", name: "Yuna", title: "Du hành băng ảnh",
    description: "Cơ động, khống chế và né đòn tốt.", palette: { hair: "#312e81", skin: "#efc2ad", eyes: "#c4b5fd", robe: "#2e1065", trim: "#c4b5fd", boots: "#1e1b4b", weapon: "#a78bfa" },
    hairStyle: "twin", weaponStyle: "orb", speed: 3.7, maxHealth: 98,
    skills: ["iceburst", "shadowstep", "firebolt", "domain"],
  },
  {
    id: "taro", name: "Taro", title: "Xạ thủ bình minh",
    description: "Đánh tầm xa, gây sát thương diện rộng.", palette: { hair: "#7c2d12", skin: "#f0c2a6", eyes: "#fdba74", robe: "#431407", trim: "#fb923c", boots: "#292018", weapon: "#fbbf24" },
    hairStyle: "hood", weaponStyle: "bow", speed: 3.2, maxHealth: 108,
    skills: ["firebolt", "fireburst", "lightning", "domain"],
  },
  {
    id: "aren", name: "Aren", title: "Thuật sư nếp gấp",
    description: "Điều khiển khoảng cách bằng lực hút, xung lực và kết giới.", palette: { hair: "#0f766e", skin: "#eab89e", eyes: "#a5f3fc", robe: "#102a43", trim: "#22d3ee", boots: "#0f172a", weapon: "#67e8f9" },
    hairStyle: "aether", weaponStyle: "orb", speed: 3.35, maxHealth: 100, damageReduction: 0.2,
    skills: ["fold", "repulse", "seamline", "aegis"],
  },
];

function createSkill(id) {
  return { ...skillCatalog.find((skill) => skill.id === id), level: 1, cooldownLeft: 0, chargeStarted: null };
}

const skills = [];
const inventory = [];

const keys = new Set();
const enemies = [];
const lootDrops = [];
const projectiles = [];
const effects = [];
const particles = [];
const mouse = { x: player.x, y: player.y, aiming: false };
const joystick = { pointerId: null, x: 0, y: 0 };
const mobileSkillButtons = [];
let mobileAttackPointerId = null;
let score = 0;
let gameOver = false;
let lastFrame = 0;
let survivalTime = 0;
let spawnTimer = 0;
let bossSpawnTimer = 45;
let timeStopCharges = 0;
let timeStopTime = 0;
let lootNotice = "";
let lootNoticeTime = 0;
let domain = null;
let ward = null;
let hitFlash = 0;
let basicCooldown = 0;
let paused = false;
let inventoryOpen = false;
let levelChoicesRemaining = 0;
let levelOffers = [];
let selectedCharacter = null;
let awakenedCharacter = null;
let gameStarted = false;
let rage = 0;
let rageFormTime = 0;
const characterUpgrades = { damage: 1, range: 1, cooldown: 1 };
const statUpgrades = [
  { id: "might", name: "Sức mạnh", description: "Sát thương tăng 15%.", color: "#fb7185" },
  { id: "range", name: "Tầm đánh", description: "Phạm vi kỹ năng tăng 12%.", color: "#67e8f9" },
  { id: "cooldown", name: "Hồi chiêu", description: "Thời gian hồi kỹ năng giảm 10%.", color: "#c084fc" },
  { id: "vitality", name: "Sinh lực", description: "Máu tối đa +18 và hồi 18 máu.", color: "#4ade80" },
  { id: "agility", name: "Nhanh nhẹn", description: "Tốc độ di chuyển tăng 8%.", color: "#facc15" },
];
const bossLoot = [
  { type: "gear", id: "might", name: "Ấn Sức Mạnh", icon: "⚔", color: "#fb7185" },
  { type: "gear", id: "range", name: "Thấu Kính Tầm Xa", icon: "◎", color: "#67e8f9" },
  { type: "gear", id: "cooldown", name: "Đồng Hồ Hồi Chiêu", icon: "◷", color: "#c084fc" },
  { type: "gear", id: "vitality", name: "Tim Cỏ Bất Diệt", icon: "♥", color: "#4ade80" },
  { type: "gear", id: "agility", name: "Ủng Gió", icon: "➤", color: "#facc15" },
  { type: "skill", id: "time-stop", name: "Ngưng Đọng Thời Gian", icon: "❄", color: "#7dd3fc" },
];

const awakenedSkillNames = {
  cleave: "Nguyệt Trảm",
  windcut: "Long Quyển Phong",
  fireburst: "Phượng Hoàng Bạo",
  domain: "Thiên Ma Lĩnh Vực",
  firebolt: "Hỏa Phượng Tiễn",
  lightning: "Lôi Long Thương",
  iceburst: "Băng Long Vỡ",
  shadowstep: "Ảnh Diệt",
  sunring: "Thái Dương Thần Luân",
  fold: "Hố Đen Thức Tỉnh",
  repulse: "Chấn Thiên",
  seamline: "Tuyến Cắt Tối Thượng",
  aegis: "Thần Thuẫn",
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getPlayBounds() {
  const top = mobileCanvas ? mobileSafeTop + 84 : 48;
  const bottom = mobileCanvas
    ? Math.max(top + 80, canvas.height - mobileSafeBottom - 112)
    : canvas.height - 66;
  return { top, bottom };
}

function getSkillDisplayName(skill) {
  return rageFormTime > 0 ? awakenedSkillNames[skill.id] : skill.name;
}

function resizeGameCanvas() {
  const nextMobileCanvas = mobileViewport.matches;
  const width = nextMobileCanvas ? Math.max(320, Math.round(gameScreen.clientWidth || window.innerWidth)) : 640;
  const height = nextMobileCanvas ? Math.max(320, Math.round(gameScreen.clientHeight || window.innerHeight)) : 400;
  const gameStyle = window.getComputedStyle(gameScreen);
  const nextSafeTop = Number.parseFloat(gameStyle.getPropertyValue("--safe-area-top")) || 0;
  const nextSafeBottom = Number.parseFloat(gameStyle.getPropertyValue("--safe-area-bottom")) || 0;
  const layoutChanged = mobileSafeTop !== nextSafeTop || mobileSafeBottom !== nextSafeBottom;
  mobileSafeTop = nextSafeTop;
  mobileSafeBottom = nextSafeBottom;
  if (canvas.width === width && canvas.height === height && mobileCanvas === nextMobileCanvas && !layoutChanged) return;

  const previousWidth = arena.right - arena.left;
  const previousHeight = arena.bottom - arena.top;
  mobileCanvas = nextMobileCanvas;
  canvas.width = width;
  canvas.height = height;
  arena.left = 12;
  arena.right = canvas.width * worldScale - 12;
  arena.top = 12;
  arena.bottom = canvas.height * worldScale - 12;
  if (gameStarted && previousWidth > 0 && previousHeight > 0) {
    const scaleX = (arena.right - arena.left) / previousWidth;
    const scaleY = (arena.bottom - arena.top) / previousHeight;
    const scaleEntity = (entity) => {
      entity.x = arena.left + (entity.x - 12) * scaleX;
      entity.y = arena.top + (entity.y - 12) * scaleY;
      if (Number.isFinite(entity.endX)) entity.endX = arena.left + (entity.endX - 12) * scaleX;
      if (Number.isFinite(entity.endY)) entity.endY = arena.top + (entity.endY - 12) * scaleY;
    };
    [player, ...enemies, ...lootDrops, ...projectiles, ...effects, ...particles].forEach(scaleEntity);
    if (domain) scaleEntity(domain);
    mouse.x = arena.left + (mouse.x - 12) * scaleX;
    mouse.y = arena.top + (mouse.y - 12) * scaleY;
  } else {
    player.x = clamp(player.x, arena.left, arena.right - player.size);
    player.y = clamp(player.y, arena.top, arena.bottom - player.size);
  }
  updateCamera();
}

function updateCamera() {
  const { top, bottom } = getPlayBounds();
  const viewHeight = Math.max(1, bottom - top);
  camera.x = clamp(player.x + player.size / 2 - canvas.width / 2, 0, arena.right + 12 - canvas.width);
  camera.y = clamp(player.y + player.size / 2 - viewHeight / 2, 0, arena.bottom + 12 - viewHeight);
}

function overlaps(a, b) {
  const dx = a.x + a.size / 2 - (b.x + b.size / 2);
  const dy = a.y + a.size / 2 - (b.y + b.size / 2);
  const reach = (a.size + b.size) / 2;
  return dx * dx + dy * dy < reach * reach;
}

function directionTo(targetX, targetY) {
  const dx = targetX - (player.x + player.size / 2);
  const dy = targetY - (player.y + player.size / 2);
  const length = Math.hypot(dx, dy) || 1;
  return { x: dx / length, y: dy / length };
}

function getAimDirection() {
  return mouse.aiming ? directionTo(mouse.x, mouse.y) : player.facing;
}

function aimAtNearestEnemy() {
  let nearest = null;
  let nearestDistance = Infinity;
  enemies.forEach((enemy) => {
    const distance = Math.hypot(
      enemy.x + enemy.size / 2 - (player.x + player.size / 2),
      enemy.y + enemy.size / 2 - (player.y + player.size / 2),
    );
    if (distance < nearestDistance) {
      nearest = enemy;
      nearestDistance = distance;
    }
  });
  if (nearest) {
    player.facing = directionTo(nearest.x + nearest.size / 2, nearest.y + nearest.size / 2);
  }
  mouse.aiming = false;
}

function makeEnemy(isBoss = false, nearPlayer = false) {
  const size = isBoss ? 48 : 22 + Math.random() * 8;
  const side = Math.floor(Math.random() * 4);
  const { top, bottom } = getPlayBounds();
  const visibleHeight = Math.max(1, bottom - top);
  const horizontalOffset = 28 + Math.random() * 86;
  const verticalOffset = 28 + Math.random() * 86;
  let x;
  let y;
  if (nearPlayer) {
    const angle = Math.random() * Math.PI * 2;
    const distance = 130 + Math.random() * 150;
    x = player.x + player.size / 2 + Math.cos(angle) * distance - size / 2;
    y = player.y + player.size / 2 + Math.sin(angle) * distance - size / 2;
  } else if (side === 0) {
    x = camera.x - horizontalOffset - size;
    y = camera.y + Math.random() * visibleHeight;
  } else if (side === 1) {
    x = camera.x + canvas.width + horizontalOffset;
    y = camera.y + Math.random() * visibleHeight;
  } else if (side === 2) {
    x = camera.x + Math.random() * canvas.width;
    y = camera.y - verticalOffset - size;
  } else {
    x = camera.x + Math.random() * canvas.width;
    y = camera.y + visibleHeight + verticalOffset;
  }
  x = clamp(x, arena.left, arena.right - size);
  y = clamp(y, arena.top, arena.bottom - size);
  const baseHealth = 2 + Math.min(18, Math.floor(survivalTime / 75));
  enemies.push({
    x,
    y,
    size,
    health: isBoss ? baseHealth * 10 : baseHealth,
    maxHealth: isBoss ? baseHealth * 10 : baseHealth,
    speed: isBoss ? 0.72 + Math.min(survivalTime / 360, 0.55) : 0.8 + Math.min(survivalTime / 150, 1.2),
    boss: isBoss,
    hitFlash: 0,
    attackCooldown: 0,
  });
}

function gainXp(amount) {
  player.xp += amount;
  while (player.xp >= player.nextXp) {
    player.xp -= player.nextXp;
    player.level += 1;
    player.nextXp = Math.ceil(player.nextXp * 1.35);
    player.maxHealth += 6;
    player.health = Math.min(player.maxHealth, player.health + 22);
    levelChoicesRemaining += 1;
    levelOffers = [];
    effects.push({ type: "level", x: player.x, y: player.y, life: 1.2, maxLife: 1.2 });
  }
  renderSkillPanel();
}

function createPanelButton(label, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function renderCharacterMenu() {
  characterOptions.replaceChildren();
  characters.forEach((character) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "character-card";
    card.style.setProperty("--character-accent", character.palette.trim);
    const preview = document.createElement("canvas");
    preview.width = 72;
    preview.height = 72;
    preview.className = "pixel-preview";
    drawPixelCharacter(preview.getContext("2d"), 36, 36, 56, character);
    const name = document.createElement("strong");
    name.textContent = character.name;
    const title = document.createElement("span");
    title.textContent = character.title;
    const description = document.createElement("small");
    description.textContent = character.description;
    const skillList = document.createElement("small");
    skillList.textContent = character.skills
      .map((id) => skillCatalog.find((skill) => skill.id === id).name)
      .join(" · ");
    card.append(preview, name, title, description, skillList);
    card.addEventListener("click", () => selectCharacter(character.id));
    characterOptions.append(card);
  });
}

function selectCharacter(characterId) {
  selectedCharacter = characters.find((character) => character.id === characterId);
  if (!selectedCharacter) return;
  awakenedCharacter = {
    ...selectedCharacter,
    palette: {
      ...selectedCharacter.palette,
      hair: "#fef3c7",
      robe: "#7c2d12",
      trim: "#fb923c",
      weapon: "#fde047",
    },
  };
  characterMenu.hidden = true;
  gameScreen.hidden = false;
  document.body.classList.toggle("game-active", mobileViewport.matches);
  resizeGameCanvas();
  gameStarted = true;
  restart();
}

function refreshControls() {
  const inventoryLabel = `Kho (${inventory.length})`;
  if (inventoryButton.textContent !== inventoryLabel) inventoryButton.textContent = inventoryLabel;
  inventoryButton.disabled = levelChoicesRemaining > 0;
  timeStopButton.hidden = timeStopCharges === 0 && timeStopTime <= 0;
  const timeStopLabel = timeStopTime > 0
    ? `Đóng băng ${timeStopTime.toFixed(1)}s`
    : `Ngưng thời gian (${timeStopCharges})`;
  if (timeStopButton.textContent !== timeStopLabel) timeStopButton.textContent = timeStopLabel;
  timeStopButton.disabled = timeStopCharges === 0 || timeStopTime > 0 || gameOver || paused || inventoryOpen || levelChoicesRemaining > 0;
  pauseButton.textContent = paused ? "Tiếp tục trận" : "Tạm dừng";
  pauseButton.disabled = levelChoicesRemaining > 0;
  updateMobileControls();
}

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const otherIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[otherIndex]] = [shuffled[otherIndex], shuffled[index]];
  }
  return shuffled;
}

function buildLevelOffers() {
  const skillOffers = shuffle([...skills, ...inventory].filter((skill) => skill.level < 5)).slice(0, 1).map((skill) => ({
    type: "skill",
    id: skill.id,
    name: `${skillIcons[skill.id] || "✦"} ${skill.name} · Cấp ${skill.level + 1}`,
    description: `Tăng sát thương, tầm đánh và hiệu ứng hình thái ${skill.level + 1}.`,
    color: skill.color,
  }));
  const ownedIds = new Set([...skills, ...inventory].map((skill) => skill.id));
  const newSkillOffers = shuffle(skillCatalog.filter((skill) => !ownedIds.has(skill.id))).slice(0, 1).map((skill) => ({
    type: "inventory",
    id: skill.id,
    name: `${skillIcons[skill.id] || "✦"} ${skill.name} · Cất vào kho`,
    description: `${skill.description} Giữ nguyên bộ kỹ năng và đổi sau qua nút Kho.`,
    color: skill.color,
  }));
  const chosenOffers = [...skillOffers, ...newSkillOffers];
  const statOffers = shuffle(statUpgrades).slice(0, 3 - chosenOffers.length).map((upgrade) => ({
    type: "stat",
    ...upgrade,
  }));
  return [...chosenOffers, ...statOffers];
}

function applyUpgrade(offer) {
  if (offer.type === "skill") {
    const skill = [...skills, ...inventory].find((entry) => entry.id === offer.id);
    if (!skill || skill.level >= 5) return;
    skill.level += 1;
    const upgradedCooldown = skill.cooldown * (1 - (skill.level - 1) * 0.08) * characterUpgrades.cooldown;
    skill.cooldownLeft = Math.min(skill.cooldownLeft, upgradedCooldown);
    effects.push({
      type: "evolve",
      x: player.x + player.size / 2,
      y: player.y + player.size / 2,
      life: 1.2,
      maxLife: 1.2,
      color: skill.color,
      skillLevel: skill.level,
    });
    spawnPixelParticles(player.x + player.size / 2, player.y + player.size / 2, skill.color, 20 + skill.level * 4, 3, 0.6);
  } else if (offer.type === "inventory") {
    inventory.push(createSkill(offer.id));
    effects.push({
      type: "evolve",
      x: player.x + player.size / 2,
      y: player.y + player.size / 2,
      life: 1.2,
      maxLife: 1.2,
      color: offer.color,
      skillLevel: 1,
    });
    spawnPixelParticles(player.x + player.size / 2, player.y + player.size / 2, offer.color, 18, 2.8, 0.55);
  } else if (offer.id === "might") {
    characterUpgrades.damage += 0.15;
  } else if (offer.id === "range") {
    characterUpgrades.range += 0.12;
  } else if (offer.id === "cooldown") {
    characterUpgrades.cooldown = Math.max(0.45, characterUpgrades.cooldown * 0.9);
    skills.forEach((skill) => { skill.cooldownLeft *= 0.9; });
  } else if (offer.id === "vitality") {
    player.maxHealth += 18;
    player.health = Math.min(player.maxHealth, player.health + 18);
  } else if (offer.id === "agility") {
    player.speed *= 1.08;
  }
}

function renderSkillPanel() {
  skillPanel.replaceChildren();
  const title = document.createElement("h2");
  const description = document.createElement("p");

  if (levelChoicesRemaining > 0) {
    title.textContent = `Cấp ${player.level} · Chọn một nâng cấp`;
    description.textContent = levelChoicesRemaining > 1
      ? `Còn ${levelChoicesRemaining} lượt chọn. Kỹ năng tối đa cấp 5.`
      : "Nâng kỹ năng hoặc chọn chỉ số nhân vật. Trận đấu tạm dừng khi chọn.";
    skillPanel.append(title, description);
    if (levelOffers.length === 0) levelOffers = buildLevelOffers();
    levelOffers.forEach((offer) => {
      const button = createPanelButton("", "choice-card level-upgrade", () => {
        applyUpgrade(offer);
        levelChoicesRemaining -= 1;
        levelOffers = [];
        renderMobileSkills();
        renderSkillPanel();
      });
      const name = document.createElement("strong");
      name.textContent = offer.name;
      const detail = document.createElement("small");
      detail.textContent = offer.description;
      button.append(name, detail);
      button.style.borderColor = offer.color;
      skillPanel.append(button);
    });
    skillPanel.hidden = false;
    refreshControls();
    return;
  }

  if (inventoryOpen) {
    title.textContent = `Kho kỹ năng · ${inventory.length}`;
    description.textContent = "Chọn ô muốn thay rồi bấm Trang bị. Skill cũ sẽ được cất lại.";
    skillPanel.append(title, description);
    if (inventory.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "Kho đang trống. Chọn thẻ cất skill khi lên cấp để lưu kỹ năng mới.";
      skillPanel.append(empty);
    }
    inventory.forEach((skill) => {
      const row = document.createElement("div");
      row.className = "inventory-skill";
      const name = document.createElement("strong");
      name.textContent = `${skillIcons[skill.id] || "✦"} ${skill.name} · Cấp ${skill.level}`;
      const slot = document.createElement("select");
      slot.setAttribute("aria-label", `Ô thay thế cho ${skill.name}`);
      skills.forEach((activeSkill, index) => {
        const option = document.createElement("option");
        option.value = String(index);
        option.textContent = `Ô ${index + 1}: ${activeSkill.name}`;
        slot.append(option);
      });
      const equipButton = createPanelButton("Trang bị", "inventory-equip", () => {
        equipSkill(skill.id, Number(slot.value));
      });
      row.append(name, slot, equipButton);
      skillPanel.append(row);
    });
    skillPanel.append(createPanelButton("Đóng kho", "choice-card", () => {
      inventoryOpen = false;
      renderSkillPanel();
    }));
    skillPanel.hidden = false;
    refreshControls();
    return;
  }

  skillPanel.hidden = true;
  refreshControls();
}

function equipSkill(skillId, slotIndex) {
  const storedIndex = inventory.findIndex((skill) => skill.id === skillId);
  const oldSkill = skills[slotIndex];
  if (storedIndex < 0 || !oldSkill) return;

  const replacement = inventory.splice(storedIndex, 1)[0];
  oldSkill.chargeStarted = null;
  inventory.push(oldSkill);
  skills.splice(slotIndex, 1, replacement);
  renderMobileSkills();
  renderSkillPanel();
}

function renderMobileSkills() {
  mobileSkillsElement.replaceChildren();
  mobileSkillButtons.length = 0;
  skills.forEach((skill, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mobile-skill-button";
    button.style.setProperty("--skill-color", skill.color);
    button.setAttribute("aria-label", `Kỹ năng ${index + 1}: ${getSkillDisplayName(skill)}, cấp ${skill.level}`);
    const icon = document.createElement("span");
    icon.className = "skill-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = skillIcons[skill.id] || "✦";
    const name = document.createElement("span");
    name.className = "skill-name";
    name.textContent = getSkillDisplayName(skill);
    const key = document.createElement("span");
    key.className = "skill-key";
    key.textContent = String(index + 1);
    const status = document.createElement("span");
    status.className = "skill-status";
    status.setAttribute("aria-hidden", "true");
    button.append(icon, name, key, status);
    button.addEventListener("pointerdown", (event) => startMobileSkill(event, index));
    button.addEventListener("pointerup", (event) => releaseMobileSkill(event, index));
    button.addEventListener("pointercancel", () => cancelMobileSkill(index));
    button.addEventListener("click", (event) => event.preventDefault());
    mobileSkillsElement.append(button);
    mobileSkillButtons.push({ button, status });
  });
}

function startMobileSkill(event, index) {
  event.preventDefault();
  const skill = skills[index];
  if (!skill || skill.cooldownLeft > 0 || gameOver || paused || inventoryOpen || levelChoicesRemaining > 0) return;
  skill.chargeStarted = performance.now();
  event.currentTarget.setPointerCapture(event.pointerId);
  mobileSkillButtons[index]?.button.classList.add("is-charging");
}

function releaseMobileSkill(event, index) {
  const skill = skills[index];
  if (!skill || skill.chargeStarted === null) return;
  event.preventDefault();
  const charge = Math.min(1, (performance.now() - skill.chargeStarted) / 1500);
  skill.chargeStarted = null;
  aimAtNearestEnemy();
  activateSkill(index, charge);
  updateMobileControls();
}

function cancelMobileSkill(index) {
  const skill = skills[index];
  if (skill) skill.chargeStarted = null;
  updateMobileControls();
}

function updateMobileControls() {
  const blocked = gameOver || paused || inventoryOpen || levelChoicesRemaining > 0;
  mobileAttackButton.classList.toggle("is-disabled", blocked || basicCooldown > 0);
  mobileSkillButtons.forEach(({ button, status }, index) => {
    const skill = skills[index];
    if (!skill) return;
    const name = button.querySelector(".skill-name");
    const displayName = getSkillDisplayName(skill);
    if (name && name.textContent !== displayName) name.textContent = displayName;
    const ariaLabel = `Kỹ năng ${index + 1}: ${displayName}, cấp ${skill.level}`;
    if (button.getAttribute("aria-label") !== ariaLabel) button.setAttribute("aria-label", ariaLabel);
    const cooling = skill.cooldownLeft > 0;
    const charging = skill.chargeStarted !== null;
    button.classList.toggle("is-disabled", blocked || cooling);
    button.classList.toggle("is-cooling", cooling);
    button.classList.toggle("is-charging", charging);
    status.textContent = cooling ? skill.cooldownLeft.toFixed(1) :
      charging ? `${Math.round(Math.min(1, (performance.now() - skill.chargeStarted) / 1500) * 100)}%` : "";
  });
}

function hurtEnemy(enemy, damage) {
  if (!enemies.includes(enemy)) return;
  enemy.health -= damage;
  enemy.hitFlash = 0.13;
  if (enemy.health <= 0) {
    enemies.splice(enemies.indexOf(enemy), 1);
    score += enemy.boss ? 5 : 1;
    player.kills += 1;
    gainXp(enemy.boss ? 5 : 1);
    gainRage(enemy.boss ? 32 : 9);
    if (enemy.boss) {
      const item = bossLoot[Math.floor(Math.random() * bossLoot.length)];
      lootDrops.push({
        x: enemy.x + enemy.size / 2,
        y: enemy.y + enemy.size / 2,
        item,
        phase: Math.random() * Math.PI * 2,
      });
    }
    effects.push({
      type: "burst",
      x: enemy.x + enemy.size / 2,
      y: enemy.y + enemy.size / 2,
      life: 0.35,
      maxLife: 0.35,
      color: enemy.boss ? "#c084fc" : "#fb7185",
    });
    spawnPixelParticles(enemy.x + enemy.size / 2, enemy.y + enemy.size / 2, enemy.boss ? "#e879f9" : "#fb7185", 10, 2.6, 0.4);
  }
}

function collectLoot(drop) {
  const { item } = drop;
  if (item.id === "time-stop") {
    timeStopCharges += 1;
  } else if (item.id === "might") {
    characterUpgrades.damage += 0.2;
  } else if (item.id === "range") {
    characterUpgrades.range += 0.15;
  } else if (item.id === "cooldown") {
    characterUpgrades.cooldown = Math.max(0.4, characterUpgrades.cooldown * 0.88);
    skills.forEach((skill) => { skill.cooldownLeft *= 0.88; });
  } else if (item.id === "vitality") {
    player.maxHealth += 25;
    player.health = Math.min(player.maxHealth, player.health + 25);
  } else if (item.id === "agility") {
    player.speed *= 1.1;
  }

  lootNotice = `Nhặt được: ${item.name}`;
  lootNoticeTime = 2.5;
  effects.push({
    type: "loot",
    x: player.x + player.size / 2,
    y: player.y + player.size / 2,
    life: 0.8,
    maxLife: 0.8,
    color: item.color,
  });
  spawnPixelParticles(drop.x, drop.y, item.color, 20, 3.2, 0.55);
  refreshControls();
}

function updateLootDrops() {
  lootDrops.slice().forEach((drop) => {
    if (Math.hypot(drop.x - (player.x + player.size / 2), drop.y - (player.y + player.size / 2)) < player.size / 2 + 20) {
      lootDrops.splice(lootDrops.indexOf(drop), 1);
      collectLoot(drop);
    }
  });
}

function activateTimeStop() {
  if (timeStopCharges <= 0 || timeStopTime > 0 || gameOver || paused || inventoryOpen || levelChoicesRemaining > 0) return;
  timeStopCharges -= 1;
  timeStopTime = 6;
  const cx = player.x + player.size / 2;
  const cy = player.y + player.size / 2;
  effects.push({ type: "time-stop", x: cx, y: cy, radius: Math.max(canvas.width, canvas.height), life: 0.7, maxLife: 0.7, color: "#7dd3fc" });
  spawnPixelParticles(cx, cy, "#7dd3fc", 28, 4, 0.7);
  lootNotice = "Ngưng đọng thời gian!";
  lootNoticeTime = 2;
  refreshControls();
}

function activateRageForm() {
  rage = 0;
  rageFormTime = 60;
  player.invulnerable = Math.max(player.invulnerable, 1.2);
  effects.push({
    type: "rage",
    x: player.x + player.size / 2,
    y: player.y + player.size / 2,
    life: 1.1,
    maxLife: 1.1,
    color: "#fb923c",
  });
  spawnPixelParticles(player.x + player.size / 2, player.y + player.size / 2, "#facc15", 48, 5, 0.9);
  renderMobileSkills();
}

function gainRage(amount) {
  if (rageFormTime > 0) return;
  rage = Math.min(100, rage + amount);
  if (rage >= 100) activateRageForm();
}

function dealDamage(enemy, damage) {
  if (!enemies.includes(enemy)) return;
  const rageMultiplier = rageFormTime > 0 ? 3 : 1;
  const domainMultiplier = domain?.damageBoost ? 2 : 1;
  gainRage(enemy.boss ? 2.4 : 1.2);
  hurtEnemy(enemy, damage * characterUpgrades.damage * rageMultiplier * domainMultiplier);
}

function spawnPixelParticles(x, y, color, count, speed = 2.5, life = 0.42) {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const velocity = 0.5 + Math.random() * speed;
    particles.push({
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 8,
      dx: Math.cos(angle) * velocity,
      dy: Math.sin(angle) * velocity - 0.8,
      size: 3 + Math.floor(Math.random() * 4),
      life: life * (0.55 + Math.random() * 0.7),
      maxLife: life,
      color,
      gravity: 1.8,
    });
  }
}

function activateSkill(index, charge) {
  const skill = skills[index];
  if (skill.cooldownLeft > 0 || gameOver || paused || inventoryOpen || levelChoicesRemaining > 0) return;
  const rageActive = rageFormTime > 0;
  const power = 1 + charge * 0.65;
  const damage = (1 + skill.level * 0.45) * power;
  const rangeScale = characterUpgrades.range * (1 + (skill.level - 1) * 0.08) * (rageActive ? 1.5 : 1);
  const direction = getAimDirection();
  const cx = player.x + player.size / 2;
  const cy = player.y + player.size / 2;
  skill.cooldownLeft = Math.max(
    0.2,
    skill.cooldown * (1 - (skill.level - 1) * 0.08) * characterUpgrades.cooldown * (rageActive ? 0.55 : 1),
  );

  if (skill.type === "slash") {
    const reach = (74 + charge * 30 + (skill.level - 1) * 10) * rangeScale;
    enemies.slice().forEach((enemy) => {
      const dx = enemy.x + enemy.size / 2 - cx;
      const dy = enemy.y + enemy.size / 2 - cy;
      const forward = dx * direction.x + dy * direction.y;
      const side = Math.abs(dx * direction.y - dy * direction.x);
      if (forward >= -8 && forward <= reach && side < enemy.size / 2 + 20 * rangeScale) dealDamage(enemy, damage * 2);
    });
    effects.push({
      type: "slash",
      x: cx + direction.x * 34,
      y: cy + direction.y * 34,
      dx: direction.x,
      dy: direction.y,
      life: 0.22,
      maxLife: 0.22,
      color: rageActive ? "#facc15" : skill.color,
      skillLevel: skill.level,
      empowered: rageActive,
    });
  } else if (skill.type === "wind" || skill.type === "firebolt") {
    const isFire = skill.type === "firebolt";
    const shotCount = rageActive ? 3 : 1;
    for (let shot = 0; shot < shotCount; shot += 1) {
      const spread = shotCount === 1 ? 0 : (shot - 1) * 0.18;
      const angle = Math.atan2(direction.y, direction.x) + spread;
      projectiles.push({
        x: cx,
        y: cy,
        dx: Math.cos(angle),
        dy: Math.sin(angle),
        speed: isFire ? 6.4 : 7.5,
        size: ((isFire ? 8 : 10) + charge * 4) * (rageActive ? 1.3 : 1),
        damage: damage * (isFire ? 2 : 1.5),
        life: (isFire ? 1.3 : 0.9) * rangeScale,
        color: rageActive ? "#facc15" : skill.color,
        fire: isFire,
        style: skill.type,
        skillLevel: skill.level,
        empowered: rageActive,
        hits: new Set(),
      });
    }
    if (isFire) spawnPixelParticles(cx, cy, "#facc15", 12, 2, 0.28);
  } else if (skill.type === "fire" || skill.type === "ice") {
    const x = cx + direction.x * (105 + charge * 35);
    const y = cy + direction.y * (105 + charge * 35);
    const radius = (48 + charge * 28 + skill.level * 2) * rangeScale;
    enemies.slice().forEach((enemy) => {
      if (Math.hypot(enemy.x + enemy.size / 2 - x, enemy.y + enemy.size / 2 - y) < radius + enemy.size / 2) {
        dealDamage(enemy, damage * (skill.type === "fire" ? 3 : 2.3));
        if (skill.type === "ice") enemy.slowed = 2.2;
      }
    });
    effects.push({
      type: skill.type === "fire" ? "explosion" : "ice",
      x,
      y,
      radius,
      life: 0.48,
      maxLife: 0.48,
      color: rageActive ? "#facc15" : skill.color,
      skillLevel: skill.level,
    });
    spawnPixelParticles(x, y, skill.type === "fire" ? "#facc15" : "#bae6fd", skill.type === "fire" ? 28 : 18, 3.2, 0.62);
  } else if (skill.type === "lightning") {
    const reach = (235 + charge * 45 + (skill.level - 1) * 18) * rangeScale;
    enemies.slice().forEach((enemy) => {
      const dx = enemy.x + enemy.size / 2 - cx;
      const dy = enemy.y + enemy.size / 2 - cy;
      const forward = dx * direction.x + dy * direction.y;
      const side = Math.abs(dx * direction.y - dy * direction.x);
      if (forward >= 0 && forward < reach && side < enemy.size / 2 + 13 * rangeScale) dealDamage(enemy, damage * 2.4);
    });
    effects.push({
      type: "lightning",
      x: cx,
      y: cy,
      dx: direction.x,
      dy: direction.y,
      reach,
      life: 0.24,
      maxLife: 0.24,
      color: rageActive ? "#facc15" : skill.color,
      skillLevel: skill.level,
      empowered: rageActive,
    });
    spawnPixelParticles(cx + direction.x * reach * 0.55, cy + direction.y * reach * 0.55, skill.color, 14, 3, 0.3);
  } else if (skill.type === "singularity") {
    const x = cx + direction.x * (118 + charge * 36);
    const y = cy + direction.y * (118 + charge * 36);
    const radius = (86 + charge * 38 + skill.level * 3) * rangeScale;
    domain = {
      x,
      y,
      radius,
      life: 2.4 + charge * 1.2 + skill.level * 0.1,
      tick: 0,
      damage: damage * 0.72,
      color: skill.color,
      damageBoost: false,
      pull: true,
    };
    effects.push({ type: "singularity", x, y, radius, life: 0.55, maxLife: 0.55, color: rageActive ? "#facc15" : skill.color, skillLevel: skill.level });
    spawnPixelParticles(x, y, skill.color, 20, 2.8, 0.5);
  } else if (skill.type === "repel") {
    const reach = (245 + charge * 50 + (skill.level - 1) * 18) * rangeScale;
    enemies.slice().forEach((enemy) => {
      const ex = enemy.x + enemy.size / 2 - cx;
      const ey = enemy.y + enemy.size / 2 - cy;
      const forward = ex * direction.x + ey * direction.y;
      const side = Math.abs(ex * direction.y - ey * direction.x);
      if (forward >= 0 && forward < reach && side < enemy.size / 2 + 24 * rangeScale) {
        dealDamage(enemy, damage * 2.5);
        enemy.x = clamp(enemy.x + direction.x * (72 + charge * 28), arena.left, arena.right - enemy.size);
        enemy.y = clamp(enemy.y + direction.y * (72 + charge * 28), arena.top, arena.bottom - enemy.size);
      }
    });
    effects.push({
      type: "repel",
      x: cx,
      y: cy,
      dx: direction.x,
      dy: direction.y,
      reach,
      life: 0.3,
      maxLife: 0.3,
      color: rageActive ? "#facc15" : skill.color,
      skillLevel: skill.level,
    });
    spawnPixelParticles(cx + direction.x * reach * 0.55, cy + direction.y * reach * 0.55, skill.color, 16, 2.8, 0.35);
  } else if (skill.type === "beam") {
    const reach = (300 + charge * 70 + (skill.level - 1) * 22) * rangeScale;
    enemies.slice().forEach((enemy) => {
      const ex = enemy.x + enemy.size / 2 - cx;
      const ey = enemy.y + enemy.size / 2 - cy;
      const forward = ex * direction.x + ey * direction.y;
      const side = Math.abs(ex * direction.y - ey * direction.x);
      if (forward >= 0 && forward < reach && side < enemy.size / 2 + 12 * rangeScale) dealDamage(enemy, damage * 3.2);
    });
    effects.push({
      type: "beam",
      x: cx,
      y: cy,
      dx: direction.x,
      dy: direction.y,
      reach,
      life: 0.32,
      maxLife: 0.32,
      color: rageActive ? "#facc15" : skill.color,
      skillLevel: skill.level,
    });
  } else if (skill.type === "ward") {
    const life = (3.6 + charge * 1.8 + skill.level * 0.12) * (rageActive ? 1.5 : 1);
    ward = { life, maxLife: life, color: skill.color, damageReduction: 0.65 };
    effects.push({ type: "barrier", x: cx, y: cy, life: 0.45, maxLife: 0.45, color: rageActive ? "#facc15" : skill.color, skillLevel: skill.level });
  } else if (skill.type === "dash") {
    const oldX = player.x;
    const oldY = player.y;
    player.x = clamp(player.x + direction.x * (70 + charge * 35) * rangeScale, arena.left, arena.right - player.size);
    player.y = clamp(player.y + direction.y * (70 + charge * 35) * rangeScale, arena.top, arena.bottom - player.size);
    enemies.slice().forEach((enemy) => {
      const distance = Math.hypot(enemy.x - player.x, enemy.y - player.y);
      if (distance < (48 + enemy.size / 2) * rangeScale) dealDamage(enemy, damage * 2);
    });
    effects.push({
      type: "dash",
      x: oldX,
      y: oldY,
      endX: player.x,
      endY: player.y,
      life: 0.3,
      maxLife: 0.3,
      color: rageActive ? "#facc15" : skill.color,
      skillLevel: skill.level,
    });
  } else {
    const radius = (skill.type === "aura" ? 72 + charge * 24 : 112 + charge * 45 + skill.level * 3) * rangeScale;
    domain = {
      x: cx,
      y: cy,
      radius,
      life: (skill.type === "aura" ? 2.4 : 3.2) + charge * 2 + skill.level * 0.12,
      tick: 0,
      damage: skill.type === "aura" ? damage * 0.6 : (1.1 + skill.level * 0.32) * 0.55,
      color: skill.color,
      damageBoost: skill.type === "domain",
    };
    effects.push({
      type: skill.type === "aura" ? "aura" : "domain",
      x: cx,
      y: cy,
      radius,
      life: 0.65,
      maxLife: 0.65,
      color: rageActive ? "#facc15" : skill.color,
      skillLevel: skill.level,
    });
  }
}

function basicAttack() {
  if (gameOver || paused || inventoryOpen || levelChoicesRemaining > 0 || basicCooldown > 0) return;
  const direction = getAimDirection();
  const cx = player.x + player.size / 2;
  const cy = player.y + player.size / 2;
  enemies.slice().forEach((enemy) => {
    const dx = enemy.x + enemy.size / 2 - cx;
    const dy = enemy.y + enemy.size / 2 - cy;
    const forward = dx * direction.x + dy * direction.y;
    const side = Math.abs(dx * direction.y - dy * direction.x);
    if (forward >= -4 && forward < 52 && side < enemy.size / 2 + 13) dealDamage(enemy, 1.25);
  });
  effects.push({ type: "basic", x: cx + direction.x * 25, y: cy + direction.y * 25, dx: direction.x, dy: direction.y, life: 0.14, maxLife: 0.14 });
  basicCooldown = 0.28;
}

function updatePlayer(dt) {
  let dx = 0;
  let dy = 0;
  if (keys.has("arrowleft") || keys.has("a")) dx -= 1;
  if (keys.has("arrowright") || keys.has("d")) dx += 1;
  if (keys.has("arrowup") || keys.has("w")) dy -= 1;
  if (keys.has("arrowdown") || keys.has("s")) dy += 1;
  dx += joystick.x;
  dy += joystick.y;
  if (dx || dy) {
    const length = Math.hypot(dx, dy);
    const strength = Math.min(1, length);
    dx = (dx / length) * strength;
    dy = (dy / length) * strength;
    player.facing = { x: dx, y: dy };
    player.x += dx * player.speed * 60 * dt;
    player.y += dy * player.speed * 60 * dt;
  }
  player.x = clamp(player.x, arena.left, arena.right - player.size);
  player.y = clamp(player.y, arena.top, arena.bottom - player.size);
  player.invulnerable = Math.max(0, player.invulnerable - dt);
  hitFlash = Math.max(0, hitFlash - dt);
}

function updateEnemies(dt) {
  if (timeStopTime > 0) return;
  enemies.forEach((enemy) => {
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const distance = Math.hypot(dx, dy) || 1;
    enemy.slowed = Math.max(0, (enemy.slowed || 0) - dt);
    const slowed = enemy.slowed > 0 || (domain && Math.hypot(enemy.x + enemy.size / 2 - domain.x, enemy.y + enemy.size / 2 - domain.y) < domain.radius);
    const speed = enemy.speed * (slowed ? 0.62 : 1);
    enemy.x += (dx / distance) * speed * 60 * dt;
    enemy.y += (dy / distance) * speed * 60 * dt;
    enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
    enemy.attackCooldown = Math.max(0, enemy.attackCooldown - dt);
    if (overlaps(player, enemy) && enemy.attackCooldown <= 0 && player.invulnerable <= 0) {
      player.health -= (enemy.boss ? 16 : 9) * (1 - player.damageReduction) * (ward ? 1 - ward.damageReduction : 1);
      player.invulnerable = 0.65;
      enemy.attackCooldown = 0.85;
      hitFlash = 0.2;
      if (player.health <= 0) gameOver = true;
    }
  });
}

function updateCombat(dt) {
  projectiles.slice().forEach((projectile) => {
    projectile.x += projectile.dx * projectile.speed * 60 * dt;
    projectile.y += projectile.dy * projectile.speed * 60 * dt;
    projectile.life -= dt;
    if (projectile.fire && Math.random() < 0.8) {
      spawnPixelParticles(projectile.x, projectile.y, Math.random() > 0.5 ? "#facc15" : "#fb923c", 1, 0.8, 0.26);
    }
    enemies.slice().forEach((enemy) => {
      const distance = Math.hypot(projectile.x - (enemy.x + enemy.size / 2), projectile.y - (enemy.y + enemy.size / 2));
      if (distance < projectile.size + enemy.size / 2 && !projectile.hits.has(enemy)) {
        projectile.hits.add(enemy);
        dealDamage(enemy, projectile.damage);
      }
    });
    if (
      projectile.life <= 0 ||
      projectile.x < arena.left ||
      projectile.y < arena.top ||
      projectile.x > arena.right ||
      projectile.y > arena.bottom
    ) {
      projectiles.splice(projectiles.indexOf(projectile), 1);
    }
  });

  if (domain) {
    domain.life -= dt;
    domain.tick -= dt;
    if (domain.tick <= 0) {
      enemies.slice().forEach((enemy) => {
        const dx = domain.x - (enemy.x + enemy.size / 2);
        const dy = domain.y - (enemy.y + enemy.size / 2);
        if (Math.hypot(dx, dy) < domain.radius) {
          if (domain.pull) {
            enemy.x = clamp(enemy.x + dx * 0.22, arena.left, arena.right - enemy.size);
            enemy.y = clamp(enemy.y + dy * 0.22, arena.top, arena.bottom - enemy.size);
          }
          dealDamage(enemy, domain.damage);
        }
      });
      domain.tick = 0.42;
    }
    if (domain.life <= 0) domain = null;
  }
  if (ward) {
    ward.life -= dt;
    if (ward.life <= 0) ward = null;
  }

  effects.slice().forEach((effect) => {
    effect.life -= dt;
    if (effect.life <= 0) effects.splice(effects.indexOf(effect), 1);
  });
  particles.slice().forEach((particle) => {
    particle.x += particle.dx * 60 * dt;
    particle.y += particle.dy * 60 * dt;
    particle.dy += particle.gravity * dt;
    particle.life -= dt;
    if (particle.life <= 0) particles.splice(particles.indexOf(particle), 1);
  });
}

function update(dt) {
  if (!gameStarted || gameOver || paused || inventoryOpen || levelChoicesRemaining > 0) return;
  const worldFrozen = timeStopTime > 0;
  lootNoticeTime = Math.max(0, lootNoticeTime - dt);
  if (rageFormTime > 0) {
    rageFormTime = Math.max(0, rageFormTime - dt);
    if (rageFormTime === 0) renderMobileSkills();
  }
  if (!worldFrozen) {
    survivalTime += dt;
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      if (enemies.length < 40) makeEnemy();
      spawnTimer = Math.max(0.35, 1.1 - survivalTime * 0.004);
    }
    bossSpawnTimer -= dt;
    if (bossSpawnTimer <= 0) {
      if (enemies.length < 40) makeEnemy(true);
      bossSpawnTimer = 55;
    }
  }
  updatePlayer(dt);
  updateCamera();
  updateLootDrops();
  basicCooldown = Math.max(0, basicCooldown - dt);
  skills.forEach((skill) => { skill.cooldownLeft = Math.max(0, skill.cooldownLeft - dt); });
  if (mobileAttackPointerId !== null && basicCooldown <= 0) {
    aimAtNearestEnemy();
    basicAttack();
  }
  updateEnemies(dt);
  updateCombat(dt);
  if (worldFrozen) timeStopTime = Math.max(0, timeStopTime - dt);
  refreshControls();
}

function drawPixelCharacter(targetCtx, centerX, centerY, size, character) {
  const hero = character || characters[0];
  const colors = hero.palette;
  const pixelSize = Math.max(1, Math.floor(size / 14));
  const left = Math.round(centerX - 7 * pixelSize);
  const top = Math.round(centerY - 7 * pixelSize);
  const block = (color, x, y, width = 1, height = 1) => {
    targetCtx.fillStyle = color;
    targetCtx.fillRect(left + x * pixelSize, top + y * pixelSize, width * pixelSize, height * pixelSize);
  };

  block("#111827", 3, 13, 8, 1);
  block(colors.boots, 4, 11, 2, 3);
  block(colors.boots, 8, 11, 2, 3);
  block(colors.robe, 4, 7, 6, 5);
  block(colors.robe, 3, 8, 2, 3);
  block(colors.robe, 9, 8, 2, 3);
  block(colors.trim, 6, 7, 2, 4);
  block(colors.trim, 4, 10, 6, 1);
  block(colors.skin, 5, 3, 4, 4);

  if (hero.hairStyle === "hood") {
    block(colors.trim, 3, 2, 8, 1);
    block(colors.robe, 3, 3, 2, 4);
    block(colors.robe, 9, 3, 2, 4);
  }
  block(colors.hair, 4, 1, 6, 2);
  block(colors.hair, 3, 2, 2, 2);
  block(colors.hair, 9, 2, 2, 2);

  if (hero.hairStyle === "spikes") {
    block(colors.hair, 3, 0, 2, 2);
    block(colors.hair, 6, 0, 2, 1);
    block(colors.hair, 9, 0, 2, 2);
  } else if (hero.hairStyle === "flow") {
    block(colors.hair, 3, 4, 1, 3);
    block(colors.hair, 10, 4, 1, 3);
    block(colors.trim, 5, 6, 4, 1);
  } else if (hero.hairStyle === "crest") {
    block(colors.hair, 5, 0, 4, 2);
    block(colors.trim, 6, 1, 2, 1);
  } else if (hero.hairStyle === "twin") {
    block(colors.hair, 1, 3, 2, 3);
    block(colors.hair, 11, 3, 2, 3);
    block(colors.trim, 2, 3, 1, 1);
    block(colors.trim, 11, 3, 1, 1);
  } else if (hero.hairStyle === "aether") {
    block(colors.hair, 2, 1, 2, 2);
    block(colors.hair, 10, 1, 2, 2);
    block(colors.trim, 5, 0, 1, 1);
    block(colors.trim, 8, 0, 1, 1);
    block(colors.trim, 4, 3, 1, 1);
    block(colors.trim, 9, 3, 1, 1);
  }

  block(colors.eyes, 5, 5, 1, 1);
  block(colors.eyes, 8, 5, 1, 1);
  block(colors.trim, 6, 8, 2, 1);

  if (hero.weaponStyle === "sword") {
    block(colors.weapon, 11, 6, 1, 5);
    block("#f8fafc", 12, 3, 1, 4);
    block("#f8fafc", 11, 4, 1, 2);
  } else if (hero.weaponStyle === "staff") {
    block(colors.weapon, 1, 3, 1, 9);
    block("#f8fafc", 0, 2, 3, 1);
    block(colors.trim, 0, 1, 3, 1);
  } else if (hero.weaponStyle === "thunder") {
    block(colors.weapon, 11, 2, 1, 2);
    block(colors.weapon, 10, 4, 2, 1);
    block(colors.weapon, 11, 5, 1, 2);
    block("#f8fafc", 12, 3, 1, 1);
  } else if (hero.weaponStyle === "orb") {
    block(colors.weapon, 11, 4, 2, 2);
    block("#f8fafc", 12, 3, 1, 1);
    block(colors.trim, 11, 6, 1, 2);
  } else {
    block(colors.weapon, 11, 4, 1, 6);
    block(colors.weapon, 12, 5, 1, 4);
    block(colors.trim, 11, 3, 2, 1);
  }
}

function drawFighter(x, y, size) {
  ctx.save();
  if (player.invulnerable > 0 && Math.floor(player.invulnerable * 18) % 2 === 0) ctx.globalAlpha = 0.45;
  if (rageFormTime > 0) {
    const centerX = x + size / 2;
    const centerY = y + size / 2;
    ctx.save();
    ctx.shadowColor = "#fb923c";
    ctx.shadowBlur = 20;
    ctx.strokeStyle = "#facc15";
    ctx.globalAlpha = 0.72 + Math.sin(performance.now() / 80) * 0.18;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, size * 0.9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    drawPixelCharacter(ctx, centerX, centerY, size, awakenedCharacter);
  } else {
    drawPixelCharacter(ctx, x + size / 2, y + size / 2, size, selectedCharacter);
  }
  ctx.restore();
}

function drawEnemy(enemy) {
  const cx = enemy.x + enemy.size / 2;
  const cy = enemy.y + enemy.size / 2;
  ctx.save();
  ctx.fillStyle = enemy.hitFlash > 0 ? "#fff" : timeStopTime > 0 ? "#38bdf8" : enemy.boss ? "#7e22ce" : "#b91c1c";
  ctx.beginPath();
  ctx.arc(cx, cy, enemy.size / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = enemy.boss ? "#f0abfc" : "#fecaca";
  ctx.fillRect(cx - enemy.size * 0.25, cy - 2, enemy.size * 0.16, 3);
  ctx.fillRect(cx + enemy.size * 0.09, cy - 2, enemy.size * 0.16, 3);
  if (enemy.boss) {
    ctx.strokeStyle = "#f0abfc";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, enemy.size / 2 + 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  const barWidth = enemy.size + (enemy.boss ? 14 : 0);
  ctx.fillStyle = "#450a0a";
  ctx.fillRect(cx - barWidth / 2, enemy.y - 7, barWidth, 4);
  ctx.fillStyle = enemy.boss ? "#e879f9" : "#fb7185";
  ctx.fillRect(cx - barWidth / 2, enemy.y - 7, barWidth * Math.max(0, enemy.health / enemy.maxHealth), 4);
  ctx.restore();
}

function drawEffects() {
  effects.forEach((effect) => {
    const progress = 1 - effect.life / effect.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - progress);
    if (effect.type === "slash") {
      ctx.strokeStyle = "#fff1f2";
      ctx.lineWidth = 8 * (1 - progress) + 2;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, 22 + progress * 28, Math.atan2(effect.dy, effect.dx) - 0.9, Math.atan2(effect.dy, effect.dx) + 0.9);
      ctx.stroke();
    } else if (effect.type === "basic") {
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(effect.x - effect.dy * 13, effect.y + effect.dx * 13);
      ctx.lineTo(effect.x + effect.dy * 13, effect.y - effect.dx * 13);
      ctx.stroke();
    } else if (effect.type === "explosion" || effect.type === "ice") {
      ctx.fillStyle = effect.color;
      if (effect.type === "ice") {
        ctx.fillRect(effect.x - effect.radius * progress, effect.y - 3, effect.radius * 2 * progress, 6);
        ctx.fillRect(effect.x - 3, effect.y - effect.radius * progress, 6, effect.radius * 2 * progress);
      } else {
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.radius * progress, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (effect.type === "domain") {
      ctx.strokeStyle = effect.color || "#e9d5ff";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, effect.radius * (0.55 + progress * 0.45), 0, Math.PI * 2);
      ctx.stroke();
    } else if (effect.type === "singularity") {
      ctx.strokeStyle = effect.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, effect.radius * (0.35 + progress * 0.65), 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = effect.color;
      ctx.fillRect(effect.x - 5, effect.y - 5, 10, 10);
    } else if (effect.type === "repel" || effect.type === "beam") {
      ctx.strokeStyle = effect.color;
      ctx.lineWidth = effect.type === "beam" ? 18 * (1 - progress) + 4 : 6 * (1 - progress) + 2;
      ctx.beginPath();
      ctx.moveTo(effect.x, effect.y);
      ctx.lineTo(effect.x + effect.dx * effect.reach, effect.y + effect.dy * effect.reach);
      ctx.stroke();
    } else if (effect.type === "barrier") {
      ctx.strokeStyle = effect.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, 22 + progress * 10, 0, Math.PI * 2);
      ctx.stroke();
    } else if (effect.type === "aura") {
      ctx.strokeStyle = effect.color;
      ctx.lineWidth = 3;
      [0.45, 0.7, 1].forEach((scale) => {
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.radius * (scale * 0.5 + progress * scale * 0.5), 0, Math.PI * 2);
        ctx.stroke();
      });
    } else if (effect.type === "lightning") {
      ctx.strokeStyle = effect.color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(effect.x, effect.y);
      const segments = 7;
      for (let i = 1; i <= segments; i += 1) {
        const along = effect.reach * i / segments;
        const jitter = i === segments ? 0 : (Math.random() - 0.5) * 26;
        ctx.lineTo(effect.x + effect.dx * along - effect.dy * jitter, effect.y + effect.dy * along + effect.dx * jitter);
      }
      ctx.stroke();
    } else if (effect.type === "dash") {
      ctx.strokeStyle = effect.color;
      ctx.lineWidth = 10 * (1 - progress);
      ctx.beginPath();
      ctx.moveTo(effect.x + player.size / 2, effect.y + player.size / 2);
      ctx.lineTo(effect.endX + player.size / 2, effect.endY + player.size / 2);
      ctx.stroke();
    } else if (effect.type === "level") {
      ctx.fillStyle = "#fde68a";
      ctx.font = "bold 16px system-ui";
      ctx.textAlign = "center";
      ctx.fillText("LÊN CẤP!", effect.x + player.size / 2, effect.y - 12 - progress * 24);
    } else if (effect.type === "evolve") {
      const rank = effect.skillLevel || 1;
      const count = rank + 3;
      ctx.strokeStyle = effect.color;
      ctx.lineWidth = 2;
      for (let index = 0; index < count; index += 1) {
        const angle = (index / count) * Math.PI * 2 + progress * Math.PI;
        const radius = 18 + progress * 38;
        const x = effect.x + Math.cos(angle) * radius;
        const y = effect.y + Math.sin(angle) * radius;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle + progress * 3);
        ctx.strokeRect(-4 - rank, -4 - rank, 8 + rank * 2, 8 + rank * 2);
        ctx.restore();
      }
      ctx.fillStyle = "#fff";
      ctx.font = "bold 14px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(`HÌNH THÁI ${rank}`, effect.x, effect.y - 24 - progress * 32);
    } else if (effect.type === "rage") {
      const radius = 24 + progress * 150;
      ctx.strokeStyle = effect.color;
      ctx.lineWidth = 8 * (1 - progress) + 2;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#fef3c7";
      ctx.font = "bold 22px system-ui";
      ctx.textAlign = "center";
      ctx.fillText("THỨC TỈNH!", effect.x, effect.y - radius - 12);
    } else if (effect.type === "time-stop") {
      ctx.strokeStyle = effect.color;
      ctx.lineWidth = 6 * (1 - progress) + 1;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, 22 + progress * effect.radius, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = effect.color;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, 12 + progress * 30, 0, Math.PI * 2);
      ctx.fill();
    }
    if (effect.skillLevel > 1 && effect.type !== "evolve") {
      const rank = effect.skillLevel;
      const radius = 14 + progress * 22;
      ctx.strokeStyle = effect.color || "#fff";
      ctx.lineWidth = 1 + rank * 0.35;
      for (let index = 0; index < rank; index += 1) {
        const angle = (index / rank) * Math.PI * 2 + progress * 2;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, radius + index * 4, angle, angle + Math.PI * 0.65);
        ctx.stroke();
      }
    }
    ctx.restore();
  });
}

function drawPixelParticles() {
  particles.forEach((particle) => {
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    const pixel = Math.max(2, Math.round(particle.size / 2) * 2);
    ctx.fillRect(Math.round(particle.x / 2) * 2, Math.round(particle.y / 2) * 2, pixel, pixel);
  });
  ctx.globalAlpha = 1;
}

function drawHud() {
  if (mobileCanvas) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    ctx.fillRect(0, 0, canvas.width, mobileSafeTop + 84);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 14px system-ui";
    ctx.fillText(`SỐNG ${formatSurvivalTime()}  ·  CẤP ${player.level}  ·  HẠ ${player.kills}`, 12, mobileSafeTop + 19);
    ctx.font = "11px system-ui";
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(`${selectedCharacter?.name || ""}  ·  EXP ${player.xp}/${player.nextXp}`, 12, mobileSafeTop + 35);

    const barWidth = Math.max(80, canvas.width - 24);
    const barX = 12;
    ctx.fillStyle = "#450a0a";
    ctx.fillRect(barX, mobileSafeTop + 43, barWidth, 8);
    ctx.fillStyle = hitFlash > 0 ? "#fff" : "#ef4444";
    ctx.fillRect(barX, mobileSafeTop + 43, barWidth * Math.max(0, player.health / player.maxHealth), 8);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(barX, mobileSafeTop + 55, barWidth, 6);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(barX, mobileSafeTop + 55, barWidth * player.xp / player.nextXp, 6);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(barX, mobileSafeTop + 66, barWidth, 9);
    ctx.fillStyle = rageFormTime > 0 ? "#facc15" : "#c084fc";
    ctx.fillRect(barX, mobileSafeTop + 66, barWidth * (rageFormTime > 0 ? rageFormTime / 60 : rage / 100), 9);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 9px system-ui";
    ctx.fillText(rageFormTime > 0 ? `THỨC TỈNH · ${Math.ceil(rageFormTime)}s` : `NỘ ${Math.floor(rage)}%`, barX + 4, mobileSafeTop + 74);
    if (ward) {
      ctx.fillStyle = ward.color;
      ctx.fillText(`KẾT GIỚI ${ward.life.toFixed(1)}s`, canvas.width - 88, 35);
    }
    return;
  }

  ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
  ctx.fillRect(0, 0, canvas.width, 48);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 14px system-ui";
  ctx.fillText(`SỐNG ${formatSurvivalTime()}`, 14, 20);
  if (selectedCharacter) ctx.fillText(selectedCharacter.name, 92, 20);
  ctx.font = "12px system-ui";
  ctx.fillStyle = "#cbd5e1";
  ctx.fillText(`Cấp ${player.level}  •  Hạ gục ${player.kills}  •  Điểm ${score}`, 14, 39);
  ctx.fillStyle = "#450a0a";
  ctx.fillRect(260, 13, 160, 11);
  ctx.fillStyle = hitFlash > 0 ? "#fff" : "#ef4444";
  ctx.fillRect(260, 13, 160 * Math.max(0, player.health / player.maxHealth), 11);
  ctx.strokeStyle = "#fecaca";
  ctx.strokeRect(260, 13, 160, 11);
  ctx.fillStyle = "#cbd5e1";
  ctx.fillText(`HP ${Math.ceil(player.health)}/${player.maxHealth}`, 426, 22);
  if (domain?.damageBoost) {
    ctx.fillStyle = "#fda4af";
    ctx.font = "bold 12px system-ui";
    ctx.fillText("SÁT THƯƠNG x2", 510, 22);
  }
  if (ward) {
    ctx.fillStyle = ward.color;
    ctx.font = "bold 12px system-ui";
    ctx.fillText(`KẾT GIỚI ${ward.life.toFixed(1)}s`, 510, 39);
  }
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(260, 30, 160, 7);
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(260, 30, 160 * player.xp / player.nextXp, 7);
  ctx.fillStyle = "#94a3b8";
  ctx.fillText(`EXP ${player.xp}/${player.nextXp}`, 426, 38);
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(510, 43, 116, 7);
  ctx.fillStyle = rageFormTime > 0 ? "#facc15" : "#c084fc";
  ctx.fillRect(510, 43, 116 * (rageFormTime > 0 ? rageFormTime / 60 : rage / 100), 7);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 9px system-ui";
  ctx.fillText(rageFormTime > 0 ? `NỘ ${Math.ceil(rageFormTime)}s` : `NỘ ${Math.floor(rage)}%`, 510, 59);

  ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
  ctx.fillRect(0, 334, canvas.width, 66);
  skills.forEach((skill, index) => {
    const x = 12 + index * 157;
    const y = 342;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(x, y, 148, 48);
    ctx.strokeStyle = skill.color;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, 148, 48);
    ctx.fillStyle = skill.color;
    ctx.font = "bold 13px system-ui";
    ctx.fillText(`[${index + 1}] ${getSkillDisplayName(skill)}`, x + 7, y + 17);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "11px system-ui";
    const charge = skill.chargeStarted === null ? 0 : Math.min(1, (performance.now() - skill.chargeStarted) / 1500);
    const status = skill.cooldownLeft > 0 ? `Hồi chiêu ${skill.cooldownLeft.toFixed(1)}s` :
      skill.chargeStarted !== null ? `Đang tích lực ${Math.round(charge * 100)}%` : `Cấp ${skill.level}/5 • Giữ để tích lực`;
    ctx.fillText(status, x + 7, y + 37);
    if (skill.chargeStarted !== null) {
      ctx.fillStyle = "#334155";
      ctx.fillRect(x + 7, y + 24, 132, 4);
      ctx.fillStyle = skill.color;
      ctx.fillRect(x + 7, y + 24, 132 * charge, 4);
    }
  });
}

function formatSurvivalTime() {
  const minutes = Math.floor(survivalTime / 60).toString().padStart(2, "0");
  const seconds = Math.floor(survivalTime % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function drawGrassland(viewHeight) {
  const visibleLeft = camera.x;
  const visibleTop = camera.y;
  const visibleRight = camera.x + canvas.width;
  const visibleBottom = camera.y + viewHeight;
  ctx.fillStyle = "#568c45";
  ctx.fillRect(visibleLeft, visibleTop, canvas.width, viewHeight);

  const patchSize = 72;
  const firstX = Math.floor(visibleLeft / patchSize) * patchSize;
  const firstY = Math.floor(visibleTop / patchSize) * patchSize;
  for (let y = firstY; y < visibleBottom + patchSize; y += patchSize) {
    for (let x = firstX; x < visibleRight + patchSize; x += patchSize) {
      let seed = Math.imul(x / patchSize + 1, 374761393) ^ Math.imul(y / patchSize + 1, 668265263);
      seed = Math.imul(seed ^ (seed >>> 13), 1274126177);
      const unit = (seed >>> 0) / 4294967295;
      const centerX = x + 12 + unit * (patchSize - 24);
      const centerY = y + 12 + ((seed >>> 8) % 1000) / 1000 * (patchSize - 24);
      ctx.fillStyle = unit > 0.5 ? "rgba(159, 190, 94, 0.12)" : "rgba(29, 78, 45, 0.1)";
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, 10 + unit * 12, 5 + unit * 7, unit * Math.PI, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(211, 231, 147, 0.38)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(centerX - 3, centerY + 5);
      ctx.lineTo(centerX - 5, centerY - 2);
      ctx.moveTo(centerX, centerY + 5);
      ctx.lineTo(centerX + 1, centerY - 5);
      ctx.moveTo(centerX + 3, centerY + 5);
      ctx.lineTo(centerX + 6, centerY - 1);
      ctx.stroke();

      if (unit > 0.88) {
        ctx.fillStyle = "#fde68a";
        ctx.fillRect(centerX + 8, centerY - 8, 3, 3);
        ctx.fillStyle = "#fff7ed";
        ctx.fillRect(centerX + 11, centerY - 4, 3, 3);
      }
    }
  }
}

function drawLootDrops() {
  lootDrops.forEach((drop) => {
    const pulse = 1 + Math.sin(performance.now() / 180 + drop.phase) * 0.12;
    const { item } = drop;
    ctx.save();
    ctx.translate(drop.x, drop.y + Math.sin(performance.now() / 280 + drop.phase) * 4);
    ctx.shadowColor = item.color;
    ctx.shadowBlur = 18;
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    ctx.fillRect(-13 * pulse, -13 * pulse, 26 * pulse, 26 * pulse);
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 3;
    ctx.strokeRect(-13 * pulse, -13 * pulse, 26 * pulse, 26 * pulse);
    ctx.rotate(-Math.PI / 4);
    ctx.shadowBlur = 0;
    ctx.fillStyle = item.color;
    ctx.font = "bold 18px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(item.icon, 0, 1);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 10px system-ui";
    ctx.fillText(item.name, 0, -25);
    ctx.restore();
  });
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const { top: playTop, bottom: activeBottom } = getPlayBounds();
  const playBottom = mobileCanvas ? canvas.height - mobileSafeBottom : activeBottom;
  ctx.fillStyle = "#294a31";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(-camera.x, playTop - camera.y);
  drawGrassland(playBottom - playTop);
  drawLootDrops();

  if (domain) {
    ctx.fillStyle = domain.pull ? "rgba(34, 211, 238, 0.14)" : "rgba(126, 34, 206, 0.17)";
    ctx.beginPath();
    ctx.arc(domain.x, domain.y, domain.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = domain.color || "rgba(216, 180, 254, 0.78)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(domain.x, domain.y, domain.radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (!mobileCanvas && mouse.aiming && !gameOver) {
    ctx.strokeStyle = "rgba(251, 191, 36, 0.25)";
    ctx.beginPath();
    ctx.moveTo(player.x + player.size / 2, player.y + player.size / 2);
    ctx.lineTo(mouse.x, mouse.y);
    ctx.stroke();
  }
  projectiles.forEach((projectile) => {
    ctx.fillStyle = projectile.color;
    if (projectile.skillLevel > 1 || projectile.empowered) {
      ctx.save();
      ctx.globalAlpha = 0.5 + Math.sin(performance.now() / 70) * 0.2;
      ctx.strokeStyle = projectile.color;
      ctx.lineWidth = projectile.empowered ? 3 : 1 + projectile.skillLevel * 0.35;
      ctx.beginPath();
      ctx.arc(projectile.x, projectile.y, projectile.size + projectile.skillLevel * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (projectile.style === "firebolt") {
      const size = Math.max(4, Math.round(projectile.size / 2) * 2);
      ctx.fillRect(Math.round(projectile.x / 2) * 2, Math.round(projectile.y / 2) * 2, size, size);
      ctx.fillStyle = "#fde047";
      ctx.fillRect(projectile.x - size / 4, projectile.y - size / 4, size / 2, size / 2);
    } else {
      ctx.save();
      ctx.translate(projectile.x, projectile.y);
      ctx.rotate(Math.atan2(projectile.dy, projectile.dx));
      ctx.beginPath();
      ctx.moveTo(projectile.size + 7, 0);
      ctx.lineTo(0, projectile.size / 2);
      ctx.lineTo(-projectile.size, 0);
      ctx.lineTo(0, -projectile.size / 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  });
  enemies.forEach(drawEnemy);
  if (ward) {
    ctx.strokeStyle = ward.color;
    ctx.globalAlpha = 0.45 + Math.sin(performance.now() / 90) * 0.15;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(player.x + player.size / 2, player.y + player.size / 2, 23, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  drawFighter(player.x, player.y, player.size);
  drawEffects();
  drawPixelParticles();
  ctx.restore();
  drawHud();

  if (timeStopTime > 0 && !gameOver) {
    ctx.fillStyle = "rgba(56, 189, 248, 0.1)";
    ctx.fillRect(0, playTop, canvas.width, playBottom - playTop);
    ctx.fillStyle = "#e0f2fe";
    ctx.font = "bold 14px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(`NGƯNG THỜI GIAN · ${timeStopTime.toFixed(1)}s`, canvas.width / 2, playTop + 24);
    ctx.textAlign = "left";
  }
  if (lootNoticeTime > 0) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    ctx.fillRect(canvas.width / 2 - 130, playBottom - 36, 260, 26);
    ctx.fillStyle = "#fef3c7";
    ctx.font = "bold 12px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(lootNotice, canvas.width / 2, playBottom - 19);
    ctx.textAlign = "left";
  }

  if (gameOver) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
    ctx.fillRect(0, playTop, canvas.width, playBottom - playTop);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = mobileCanvas ? "bold 28px system-ui" : "bold 42px system-ui";
    ctx.fillText("CHIẾN BINH GỤC NGÃ", canvas.width / 2, canvas.height / 2 - 28);
    ctx.font = "18px system-ui";
    ctx.fillText(`Sống ${formatSurvivalTime()} • Cấp ${player.level} • Hạ ${player.kills}`, canvas.width / 2, canvas.height / 2 + 8);
    ctx.fillText("Nhấn Chơi lại để tiếp tục", canvas.width / 2, canvas.height / 2 + 38);
    ctx.textAlign = "left";
  } else if (paused) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.fillRect(0, playTop, canvas.width, playBottom - playTop);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = mobileCanvas ? "bold 28px system-ui" : "bold 38px system-ui";
    ctx.fillText("ĐANG TẠM DỪNG", canvas.width / 2, canvas.height / 2);
    ctx.textAlign = "left";
  } else if (levelChoicesRemaining > 0) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.62)";
    ctx.fillRect(0, playTop, canvas.width, playBottom - playTop);
    ctx.fillStyle = "#fde68a";
    ctx.textAlign = "center";
    ctx.font = mobileCanvas ? "bold 22px system-ui" : "bold 28px system-ui";
    ctx.fillText("CHỌN NÂNG CẤP", canvas.width / 2, canvas.height / 2);
    ctx.textAlign = "left";
  }
}

function loop(timestamp) {
  const dt = Math.min((timestamp - (lastFrame || timestamp)) / 1000, 0.035);
  lastFrame = timestamp;
  if (gameStarted) {
    update(dt);
    draw();
  }
  requestAnimationFrame(loop);
}

function restart() {
  if (!selectedCharacter) return;
  player.x = arena.left + (arena.right - arena.left - player.size) / 2;
  player.y = arena.top + (arena.bottom - arena.top - player.size) / 2;
  player.maxHealth = selectedCharacter.maxHealth;
  player.health = selectedCharacter.maxHealth;
  player.speed = selectedCharacter.speed;
  player.damageReduction = selectedCharacter.damageReduction || 0;
  player.level = 1;
  player.xp = 0;
  player.nextXp = 3;
  player.kills = 0;
  player.facing = { x: 1, y: 0 };
  player.invulnerable = 0;
  mouse.aiming = false;
  skills.splice(0, skills.length, ...selectedCharacter.skills.map(createSkill));
  renderMobileSkills();
  inventory.length = 0;
  enemies.length = 0;
  lootDrops.length = 0;
  projectiles.length = 0;
  effects.length = 0;
  particles.length = 0;
  keys.clear();
  resetJoystick();
  mobileAttackPointerId = null;
  survivalTime = 0;
  spawnTimer = 0.6;
  bossSpawnTimer = 45;
  timeStopCharges = 0;
  timeStopTime = 0;
  lootNotice = "";
  lootNoticeTime = 0;
  score = 0;
  rage = 0;
  rageFormTime = 0;
  characterUpgrades.damage = 1;
  characterUpgrades.range = 1;
  characterUpgrades.cooldown = 1;
  gameOver = false;
  domain = null;
  ward = null;
  basicCooldown = 0;
  paused = false;
  inventoryOpen = false;
  levelChoicesRemaining = 0;
  levelOffers = [];
  updateCamera();
  for (let index = 0; index < 5; index += 1) makeEnemy(false, true);
  renderSkillPanel();
}

function keySkillIndex(code) {
  return ["Digit1", "Digit2", "Digit3", "Digit4"].indexOf(code);
}

function moveJoystick(event) {
  if (joystick.pointerId !== event.pointerId) return;
  const rect = joystickElement.getBoundingClientRect();
  const maxDistance = Math.max(1, (rect.width - joystickKnob.offsetWidth) / 2 - 3);
  const dx = event.clientX - (rect.left + rect.width / 2);
  const dy = event.clientY - (rect.top + rect.height / 2);
  const distance = Math.hypot(dx, dy);
  const scale = distance > maxDistance ? maxDistance / distance : 1;
  const offsetX = dx * scale;
  const offsetY = dy * scale;
  joystick.x = offsetX / maxDistance;
  joystick.y = offsetY / maxDistance;
  if (Math.hypot(joystick.x, joystick.y) < 0.12) {
    joystick.x = 0;
    joystick.y = 0;
  }
  joystickKnob.style.transform = `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px))`;
}

function resetJoystick() {
  joystick.pointerId = null;
  joystick.x = 0;
  joystick.y = 0;
  joystickKnob.style.transform = "translate(-50%, -50%)";
}

joystickElement.addEventListener("pointerdown", (event) => {
  if (joystick.pointerId !== null) return;
  event.preventDefault();
  joystick.pointerId = event.pointerId;
  joystickElement.setPointerCapture(event.pointerId);
  moveJoystick(event);
});
joystickElement.addEventListener("pointermove", moveJoystick);
joystickElement.addEventListener("pointerup", resetJoystick);
joystickElement.addEventListener("pointercancel", resetJoystick);
joystickElement.addEventListener("lostpointercapture", resetJoystick);
mobileAttackButton.addEventListener("pointerdown", (event) => {
  if (mobileAttackPointerId !== null) return;
  event.preventDefault();
  mobileAttackPointerId = event.pointerId;
  mobileAttackButton.setPointerCapture(event.pointerId);
  aimAtNearestEnemy();
  basicAttack();
});
mobileAttackButton.addEventListener("pointerup", (event) => {
  if (mobileAttackPointerId === event.pointerId) mobileAttackPointerId = null;
});
mobileAttackButton.addEventListener("pointercancel", () => { mobileAttackPointerId = null; });
mobileAttackButton.addEventListener("lostpointercapture", () => { mobileAttackPointerId = null; });
mobileAttackButton.addEventListener("click", (event) => event.preventDefault());

window.addEventListener("keydown", (event) => {
  if (!gameStarted) return;
  if (event.code === "KeyT") {
    event.preventDefault();
    activateTimeStop();
    return;
  }
  const skillIndex = keySkillIndex(event.code);
  if (skillIndex >= 0) {
    event.preventDefault();
    if (!event.repeat && skills[skillIndex].cooldownLeft <= 0) {
      skills[skillIndex].chargeStarted = performance.now();
    }
    return;
  }
  const key = event.key.toLowerCase();
  if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(key)) event.preventDefault();
  keys.add(key);
});

window.addEventListener("keyup", (event) => {
  if (!gameStarted) return;
  const skillIndex = keySkillIndex(event.code);
  if (skillIndex >= 0) {
    const skill = skills[skillIndex];
    if (skill.chargeStarted !== null) {
      const charge = Math.min(1, (performance.now() - skill.chargeStarted) / 1500);
      skill.chargeStarted = null;
      activateSkill(skillIndex, charge);
    }
    return;
  }
  keys.delete(event.key.toLowerCase());
});

canvas.addEventListener("mousemove", (event) => {
  const rect = canvas.getBoundingClientRect();
  const { top } = getPlayBounds();
  mouse.x = camera.x + (event.clientX - rect.left) * canvas.width / rect.width;
  mouse.y = camera.y + (event.clientY - rect.top) * canvas.height / rect.height - top;
  mouse.aiming = true;
});

canvas.addEventListener("mousedown", (event) => {
  if (event.button === 0) basicAttack();
});
canvas.addEventListener("mouseleave", () => { mouse.aiming = false; });
pauseButton.addEventListener("click", () => {
  if (gameOver || levelChoicesRemaining > 0) return;
  paused = !paused;
  if (paused) {
    resetJoystick();
    mobileAttackPointerId = null;
  }
  refreshControls();
});
inventoryButton.addEventListener("click", () => {
  if (gameOver || levelChoicesRemaining > 0) return;
  inventoryOpen = !inventoryOpen;
  if (inventoryOpen) {
    resetJoystick();
    mobileAttackPointerId = null;
  }
  renderSkillPanel();
});
timeStopButton.addEventListener("click", activateTimeStop);
restartButton.addEventListener("click", restart);
changeCharacterButton.addEventListener("click", () => {
  gameStarted = false;
  document.body.classList.remove("game-active");
  selectedCharacter = null;
  inventoryOpen = false;
  keys.clear();
  resetJoystick();
  mobileAttackPointerId = null;
  mobileSkillsElement.replaceChildren();
  mobileSkillButtons.length = 0;
  characterMenu.hidden = false;
  gameScreen.hidden = true;
});
window.addEventListener("resize", () => {
  document.body.classList.toggle("game-active", gameStarted && mobileViewport.matches);
  resizeGameCanvas();
});
mobileViewport.addEventListener("change", () => {
  document.body.classList.toggle("game-active", gameStarted && mobileViewport.matches);
  resizeGameCanvas();
});
resizeGameCanvas();
renderCharacterMenu();
requestAnimationFrame(loop);
