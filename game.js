const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const restartButton = document.getElementById("restart");
const pauseButton = document.getElementById("pause");
const continueButton = document.getElementById("continue");
const changeCharacterButton = document.getElementById("change-character");
const skillPanel = document.getElementById("skill-panel");
const characterMenu = document.getElementById("character-menu");
const characterOptions = document.getElementById("character-options");
const gameScreen = document.getElementById("game-screen");
const joystickElement = document.getElementById("joystick");
const joystickKnob = joystickElement.querySelector(".joystick-knob");
const mobileSkillsElement = document.getElementById("mobile-skills");
const mobileAttackButton = document.getElementById("mobile-attack");

const arena = { left: 12, right: canvas.width - 12, top: 54, bottom: 322 };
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
const projectiles = [];
const effects = [];
const particles = [];
const mouse = { x: player.x, y: player.y, aiming: false };
const joystick = { pointerId: null, x: 0, y: 0 };
const mobileSkillButtons = [];
let mobileAttackPointerId = null;
let wave = 1;
let score = 0;
let gameOver = false;
let waveBanner = 1.5;
let lastFrame = 0;
let spawnDelay = 0;
let domain = null;
let ward = null;
let hitFlash = 0;
let basicCooldown = 0;
let betweenWaves = false;
let paused = false;
let levelChoicesRemaining = 0;
let levelOffers = [];
let pendingSkillToEquip = null;
let intermissionSkillToEquip = null;
let selectedCharacter = null;
let gameStarted = false;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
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

function makeEnemy(isBoss = false) {
  const side = Math.floor(Math.random() * 4);
  const x = side === 0 ? arena.left : side === 1 ? arena.right - 28 : arena.left + Math.random() * (arena.right - arena.left - 28);
  const y = side === 2 ? arena.top : side === 3 ? arena.bottom - 28 : arena.top + Math.random() * (arena.bottom - arena.top - 28);
  const size = isBoss ? 42 : 22 + Math.random() * 8;
  const baseHealth = 2 + Math.floor(wave / 2);
  enemies.push({
    x,
    y,
    size,
    health: isBoss ? baseHealth * 8 : baseHealth,
    maxHealth: isBoss ? baseHealth * 8 : baseHealth,
    speed: isBoss ? 0.72 + Math.min(wave * 0.025, 0.55) : 0.8 + Math.min(wave * 0.035, 1.2),
    boss: isBoss,
    hitFlash: 0,
    attackCooldown: 0,
  });
}

function startWave() {
  const count = wave + 2;
  for (let i = 0; i < count; i += 1) makeEnemy();
  makeEnemy(true);
  betweenWaves = false;
  waveBanner = 2.1;
  refreshControls();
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
  characterMenu.hidden = true;
  gameScreen.hidden = false;
  gameStarted = true;
  restart();
}

function refreshControls() {
  continueButton.hidden = !betweenWaves || levelChoicesRemaining > 0;
  continueButton.disabled = levelChoicesRemaining > 0 || intermissionSkillToEquip !== null;
  pauseButton.textContent = paused ? "Tiếp tục trận" : "Tạm dừng";
  pauseButton.disabled = levelChoicesRemaining > 0;
  updateMobileControls();
}

function renderSkillPanel() {
  skillPanel.replaceChildren();
  const title = document.createElement("h2");
  const description = document.createElement("p");

  if (pendingSkillToEquip || intermissionSkillToEquip) {
    const selectedId = pendingSkillToEquip || intermissionSkillToEquip;
    const selectedSkill = skillCatalog.find((skill) => skill.id === selectedId);
    title.textContent = `Chọn ô để trang bị ${selectedSkill.name}`;
    description.textContent = "Kỹ năng đang ở ô được chọn sẽ chuyển vào kho.";
    skillPanel.append(title, description);
    skills.forEach((skill, index) => {
      skillPanel.append(createPanelButton(
        `Ô ${index + 1}: ${skill.name}`,
        "choice-card",
        () => equipSkill(selectedId, index),
      ));
    });
    skillPanel.hidden = false;
    refreshControls();
    return;
  }

  if (levelChoicesRemaining > 0) {
    title.textContent = `Lên cấp ${player.level} — chọn một kỹ năng`;
    description.textContent = "Chọn chiêu từ các nhân vật nguyên bản; kỹ năng cũ sẽ được cất vào kho.";
    skillPanel.append(title, description);
    if (levelOffers.length === 0) {
      const activeIds = new Set(skills.map((skill) => skill.id));
      const available = skillCatalog.filter((skill) => !activeIds.has(skill.id));
      levelOffers = available.sort(() => Math.random() - 0.5).slice(0, Math.min(3, available.length));
    }
    levelOffers.forEach((skill) => {
      const button = createPanelButton(
        `${skill.name} · ${skill.hero} — ${skill.description}`,
        "choice-card",
        () => {
          pendingSkillToEquip = skill.id;
          renderSkillPanel();
        },
      );
      button.style.borderColor = skill.color;
      skillPanel.append(button);
    });
    skillPanel.append(createPanelButton(
      "Giữ nguyên kỹ năng",
      "choice-card",
      () => {
        levelChoicesRemaining -= 1;
        levelOffers = [];
        renderSkillPanel();
      },
    ));
    skillPanel.hidden = false;
    refreshControls();
    return;
  }

  if (betweenWaves) {
    title.textContent = `Wave ${wave} đã hoàn thành`;
    description.textContent = "Bạn có thể di chuyển và thử chiêu. Chọn kỹ năng trong kho để đổi vào một ô.";
    skillPanel.append(title, description);
    if (inventory.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "Kho kỹ năng đang trống — lên cấp để mở khóa kỹ năng mới.";
      skillPanel.append(empty);
    } else {
      inventory.forEach((skill) => {
        skillPanel.append(createPanelButton(
          `${skill.name} · ${skill.hero} (Cấp ${skill.level})`,
          "choice-card",
          () => {
            intermissionSkillToEquip = skill.id;
            renderSkillPanel();
          },
        ));
      });
    }
    skillPanel.hidden = false;
    refreshControls();
    return;
  }

  skillPanel.hidden = true;
  refreshControls();
}

function equipSkill(skillId, slotIndex) {
  const storedIndex = inventory.findIndex((skill) => skill.id === skillId);
  const replacement = storedIndex >= 0 ? inventory.splice(storedIndex, 1)[0] : createSkill(skillId);
  const oldSkill = skills[slotIndex];
  oldSkill.chargeStarted = null;
  inventory.push(oldSkill);
  skills.splice(slotIndex, 1, replacement);

  if (pendingSkillToEquip) {
    pendingSkillToEquip = null;
    levelOffers = [];
    levelChoicesRemaining -= 1;
  } else {
    intermissionSkillToEquip = null;
  }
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
    button.setAttribute("aria-label", `Kỹ năng ${index + 1}: ${skill.name}`);
    const icon = document.createElement("span");
    icon.className = "skill-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = skillIcons[skill.id] || "✦";
    const name = document.createElement("span");
    name.className = "skill-name";
    name.textContent = skill.name;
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
  if (!skill || skill.cooldownLeft > 0 || gameOver || paused || levelChoicesRemaining > 0) return;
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
  const blocked = gameOver || paused || levelChoicesRemaining > 0;
  mobileAttackButton.classList.toggle("is-disabled", blocked || basicCooldown > 0);
  mobileSkillButtons.forEach(({ button, status }, index) => {
    const skill = skills[index];
    if (!skill) return;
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

function dealDamage(enemy, damage) {
  hurtEnemy(enemy, damage * (domain?.damageBoost ? 2 : 1));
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
  if (skill.cooldownLeft > 0 || gameOver || paused || levelChoicesRemaining > 0) return;
  const power = 1 + charge * 0.65;
  const damage = (1 + skill.level * 0.45) * power;
  const direction = getAimDirection();
  const cx = player.x + player.size / 2;
  const cy = player.y + player.size / 2;
  skill.cooldownLeft = Math.max(0.16, skill.cooldown / (1 + (skill.level - 1) * 0.08));

  if (skill.type === "slash") {
    const reach = 74 + charge * 30;
    enemies.slice().forEach((enemy) => {
      const dx = enemy.x + enemy.size / 2 - cx;
      const dy = enemy.y + enemy.size / 2 - cy;
      const forward = dx * direction.x + dy * direction.y;
      const side = Math.abs(dx * direction.y - dy * direction.x);
      if (forward >= -8 && forward <= reach && side < enemy.size / 2 + 20) dealDamage(enemy, damage * 2);
    });
    effects.push({ type: "slash", x: cx + direction.x * 34, y: cy + direction.y * 34, dx: direction.x, dy: direction.y, life: 0.22, maxLife: 0.22 });
  } else if (skill.type === "wind" || skill.type === "firebolt") {
    const isFire = skill.type === "firebolt";
    projectiles.push({
      x: cx,
      y: cy,
      dx: direction.x,
      dy: direction.y,
      speed: isFire ? 6.4 : 7.5,
      size: (isFire ? 8 : 10) + charge * 4,
      damage: damage * (isFire ? 2 : 1.5),
      life: isFire ? 1.3 : 0.9,
      color: skill.color,
      fire: isFire,
      style: skill.type,
      hits: new Set(),
    });
    if (isFire) spawnPixelParticles(cx, cy, "#facc15", 12, 2, 0.28);
  } else if (skill.type === "fire" || skill.type === "ice") {
    const x = cx + direction.x * (105 + charge * 35);
    const y = cy + direction.y * (105 + charge * 35);
    const radius = 48 + charge * 28 + skill.level * 2;
    enemies.slice().forEach((enemy) => {
      if (Math.hypot(enemy.x + enemy.size / 2 - x, enemy.y + enemy.size / 2 - y) < radius + enemy.size / 2) {
        dealDamage(enemy, damage * (skill.type === "fire" ? 3 : 2.3));
        if (skill.type === "ice") enemy.slowed = 2.2;
      }
    });
    effects.push({ type: skill.type === "fire" ? "explosion" : "ice", x, y, radius, life: 0.48, maxLife: 0.48, color: skill.color });
    spawnPixelParticles(x, y, skill.type === "fire" ? "#facc15" : "#bae6fd", skill.type === "fire" ? 28 : 18, 3.2, 0.62);
  } else if (skill.type === "lightning") {
    const reach = 235 + charge * 45;
    enemies.slice().forEach((enemy) => {
      const dx = enemy.x + enemy.size / 2 - cx;
      const dy = enemy.y + enemy.size / 2 - cy;
      const forward = dx * direction.x + dy * direction.y;
      const side = Math.abs(dx * direction.y - dy * direction.x);
      if (forward >= 0 && forward < reach && side < enemy.size / 2 + 13) dealDamage(enemy, damage * 2.4);
    });
    effects.push({ type: "lightning", x: cx, y: cy, dx: direction.x, dy: direction.y, reach, life: 0.24, maxLife: 0.24, color: skill.color });
    spawnPixelParticles(cx + direction.x * reach * 0.55, cy + direction.y * reach * 0.55, skill.color, 14, 3, 0.3);
  } else if (skill.type === "singularity") {
    const x = cx + direction.x * (118 + charge * 36);
    const y = cy + direction.y * (118 + charge * 36);
    const radius = 86 + charge * 38 + skill.level * 3;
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
    effects.push({ type: "singularity", x, y, radius, life: 0.55, maxLife: 0.55, color: skill.color });
    spawnPixelParticles(x, y, skill.color, 20, 2.8, 0.5);
  } else if (skill.type === "repel") {
    const reach = 245 + charge * 50;
    enemies.slice().forEach((enemy) => {
      const ex = enemy.x + enemy.size / 2 - cx;
      const ey = enemy.y + enemy.size / 2 - cy;
      const forward = ex * direction.x + ey * direction.y;
      const side = Math.abs(ex * direction.y - ey * direction.x);
      if (forward >= 0 && forward < reach && side < enemy.size / 2 + 24) {
        dealDamage(enemy, damage * 2.5);
        enemy.x = clamp(enemy.x + direction.x * (72 + charge * 28), arena.left, arena.right - enemy.size);
        enemy.y = clamp(enemy.y + direction.y * (72 + charge * 28), arena.top, arena.bottom - enemy.size);
      }
    });
    effects.push({ type: "repel", x: cx, y: cy, dx: direction.x, dy: direction.y, reach, life: 0.3, maxLife: 0.3, color: skill.color });
    spawnPixelParticles(cx + direction.x * reach * 0.55, cy + direction.y * reach * 0.55, skill.color, 16, 2.8, 0.35);
  } else if (skill.type === "beam") {
    const reach = 300 + charge * 70;
    enemies.slice().forEach((enemy) => {
      const ex = enemy.x + enemy.size / 2 - cx;
      const ey = enemy.y + enemy.size / 2 - cy;
      const forward = ex * direction.x + ey * direction.y;
      const side = Math.abs(ex * direction.y - ey * direction.x);
      if (forward >= 0 && forward < reach && side < enemy.size / 2 + 12) dealDamage(enemy, damage * 3.2);
    });
    effects.push({ type: "beam", x: cx, y: cy, dx: direction.x, dy: direction.y, reach, life: 0.32, maxLife: 0.32, color: skill.color });
  } else if (skill.type === "ward") {
    const life = 3.6 + charge * 1.8 + skill.level * 0.12;
    ward = { life, maxLife: life, color: skill.color, damageReduction: 0.65 };
    effects.push({ type: "barrier", x: cx, y: cy, life: 0.45, maxLife: 0.45, color: skill.color });
  } else if (skill.type === "dash") {
    const oldX = player.x;
    const oldY = player.y;
    player.x = clamp(player.x + direction.x * (70 + charge * 35), arena.left, arena.right - player.size);
    player.y = clamp(player.y + direction.y * (70 + charge * 35), arena.top, arena.bottom - player.size);
    enemies.slice().forEach((enemy) => {
      const distance = Math.hypot(enemy.x - player.x, enemy.y - player.y);
      if (distance < 48 + enemy.size / 2) dealDamage(enemy, damage * 2);
    });
    effects.push({ type: "dash", x: oldX, y: oldY, endX: player.x, endY: player.y, life: 0.3, maxLife: 0.3, color: skill.color });
  } else {
    const radius = skill.type === "aura" ? 72 + charge * 24 : 112 + charge * 45 + skill.level * 3;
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
    effects.push({ type: skill.type === "aura" ? "aura" : "domain", x: cx, y: cy, radius, life: 0.65, maxLife: 0.65, color: skill.color });
  }
}

function basicAttack() {
  if (gameOver || paused || levelChoicesRemaining > 0 || basicCooldown > 0) return;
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
    if (projectile.life <= 0 || projectile.x < 0 || projectile.y < 0 || projectile.x > canvas.width || projectile.y > canvas.height) {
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
  if (!gameStarted || gameOver || paused || levelChoicesRemaining > 0) return;
  updatePlayer(dt);
  basicCooldown = Math.max(0, basicCooldown - dt);
  skills.forEach((skill) => { skill.cooldownLeft = Math.max(0, skill.cooldownLeft - dt); });
  if (mobileAttackPointerId !== null && basicCooldown <= 0) {
    aimAtNearestEnemy();
    basicAttack();
  }
  if (!betweenWaves) updateEnemies(dt);
  updateCombat(dt);
  waveBanner = Math.max(0, waveBanner - dt);

  if (!betweenWaves && enemies.length === 0) {
    betweenWaves = true;
    player.health = Math.min(player.maxHealth, player.health + 10);
    renderSkillPanel();
  }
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
  drawPixelCharacter(ctx, x + size / 2, y + size / 2, size, selectedCharacter);
  ctx.restore();
}

function drawEnemy(enemy) {
  const cx = enemy.x + enemy.size / 2;
  const cy = enemy.y + enemy.size / 2;
  ctx.save();
  ctx.fillStyle = enemy.hitFlash > 0 ? "#fff" : enemy.boss ? "#7e22ce" : "#b91c1c";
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
    } else {
      ctx.fillStyle = effect.color;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, 12 + progress * 30, 0, Math.PI * 2);
      ctx.fill();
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
  ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
  ctx.fillRect(0, 0, canvas.width, 48);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 14px system-ui";
  ctx.fillText(`WAVE ${wave}`, 14, 20);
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
    ctx.fillText(`[${index + 1}] ${skill.name}`, x + 7, y + 17);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "11px system-ui";
    const charge = skill.chargeStarted === null ? 0 : Math.min(1, (performance.now() - skill.chargeStarted) / 1500);
    const status = skill.cooldownLeft > 0 ? `Hồi chiêu ${skill.cooldownLeft.toFixed(1)}s` :
      skill.chargeStarted !== null ? `Đang tích lực ${Math.round(charge * 100)}%` : `Cấp ${skill.level} • Giữ để tích lực`;
    ctx.fillText(status, x + 7, y + 37);
    if (skill.chargeStarted !== null) {
      ctx.fillStyle = "#334155";
      ctx.fillRect(x + 7, y + 24, 132, 4);
      ctx.fillStyle = skill.color;
      ctx.fillRect(x + 7, y + 24, 132 * charge, 4);
    }
  });
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#172554";
  ctx.fillRect(0, 48, canvas.width, 286);
  ctx.strokeStyle = "rgba(147, 197, 253, 0.12)";
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 48);
    ctx.lineTo(x, 334);
    ctx.stroke();
  }
  for (let y = 48; y < 334; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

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

  if (mouse.aiming && !gameOver) {
    ctx.strokeStyle = "rgba(251, 191, 36, 0.25)";
    ctx.beginPath();
    ctx.moveTo(player.x + player.size / 2, player.y + player.size / 2);
    ctx.lineTo(mouse.x, mouse.y);
    ctx.stroke();
  }
  projectiles.forEach((projectile) => {
    ctx.fillStyle = projectile.color;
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
  drawHud();

  if (waveBanner > 0 && !gameOver) {
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, waveBanner)})`;
    ctx.font = "bold 34px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(`WAVE ${wave}  •  BOSS ĐÃ XUẤT HIỆN`, canvas.width / 2, 170);
    ctx.textAlign = "left";
  }
  if (gameOver) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
    ctx.fillRect(0, 48, canvas.width, 352);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = "bold 42px system-ui";
    ctx.fillText("CHIẾN BINH GỤC NGÃ", canvas.width / 2, 180);
    ctx.font = "18px system-ui";
    ctx.fillText(`Bạn đã đến wave ${wave} • Cấp ${player.level}`, canvas.width / 2, 216);
    ctx.fillText("Nhấn Chơi lại để tái chiến", canvas.width / 2, 246);
    ctx.textAlign = "left";
  } else if (paused) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.fillRect(0, 48, canvas.width, 286);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = "bold 38px system-ui";
    ctx.fillText("ĐANG TẠM DỪNG", canvas.width / 2, 192);
    ctx.textAlign = "left";
  } else if (levelChoicesRemaining > 0) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.62)";
    ctx.fillRect(0, 48, canvas.width, 286);
    ctx.fillStyle = "#fde68a";
    ctx.textAlign = "center";
    ctx.font = "bold 28px system-ui";
    ctx.fillText("CHỌN KỸ NĂNG MỚI", canvas.width / 2, 185);
    ctx.textAlign = "left";
  } else if (betweenWaves) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.45)";
    ctx.fillRect(0, 48, canvas.width, 286);
    ctx.fillStyle = "#86efac";
    ctx.textAlign = "center";
    ctx.font = "bold 28px system-ui";
    ctx.fillText(`WAVE ${wave} HOÀN THÀNH`, canvas.width / 2, 174);
    ctx.font = "16px system-ui";
    ctx.fillText("Thử chiêu hoặc đổi kỹ năng rồi nhấn Tiếp tục", canvas.width / 2, 205);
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
  player.x = 300;
  player.y = 180;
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
  skills.splice(0, skills.length, ...selectedCharacter.skills.map(createSkill));
  renderMobileSkills();
  inventory.length = 0;
  enemies.length = 0;
  projectiles.length = 0;
  effects.length = 0;
  particles.length = 0;
  keys.clear();
  resetJoystick();
  mobileAttackPointerId = null;
  wave = 1;
  score = 0;
  gameOver = false;
  waveBanner = 1.5;
  spawnDelay = 0;
  domain = null;
  ward = null;
  basicCooldown = 0;
  betweenWaves = false;
  paused = false;
  levelChoicesRemaining = 0;
  levelOffers = [];
  pendingSkillToEquip = null;
  intermissionSkillToEquip = null;
  renderSkillPanel();
  startWave();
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
  mouse.x = (event.clientX - rect.left) * canvas.width / rect.width;
  mouse.y = (event.clientY - rect.top) * canvas.height / rect.height;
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
continueButton.addEventListener("click", () => {
  if (!betweenWaves || levelChoicesRemaining > 0) return;
  wave += 1;
  paused = false;
  startWave();
  renderSkillPanel();
});
restartButton.addEventListener("click", restart);
changeCharacterButton.addEventListener("click", () => {
  gameStarted = false;
  selectedCharacter = null;
  keys.clear();
  resetJoystick();
  mobileAttackPointerId = null;
  mobileSkillsElement.replaceChildren();
  mobileSkillButtons.length = 0;
  characterMenu.hidden = false;
  gameScreen.hidden = true;
});
renderCharacterMenu();
requestAnimationFrame(loop);
