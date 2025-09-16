const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const TILE = 40;
const rows = canvas.height / TILE;
const cols = canvas.width / TILE;

// Simple maze (1 = wall, 0 = path, 2 = exit)
const maze = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,1,0,0,0,0,0,0,0,2,0,1],
  [1,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1],
  [1,0,0,1,0,0,0,1,0,0,0,1,0,1,0,1],
  [1,1,0,1,1,1,0,1,0,1,0,1,0,1,0,1],
  [1,0,0,0,0,0,0,1,0,1,0,0,0,1,0,1],
  [1,0,1,1,1,1,1,1,0,1,1,1,0,1,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1],
  [1,0,1,1,1,1,1,1,0,1,1,1,1,1,0,1],
  [1,0,0,0,0,0,0,1,0,0,0,0,0,1,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,0,1,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,1,0,1,0,1],
  [1,0,1,1,1,1,1,1,1,1,0,1,0,1,0,1],
  [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

// Player
let player = { x: 1, y: 1, radius: TILE / 3 };

// Input
let keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// Sonar
let sonarActive = false;
let sonarTimer = 0;
let sonarCooldown = 0; // cooldown frames (5s)
const COOLDOWN_TIME = 300; // 60 fps * 5 sec

// Game state
let won = false;

// Game loop
function update() {
  if (won) return;

  // Movement
  let nx = player.x;
  let ny = player.y;
  if (keys["ArrowUp"] || keys["w"]) ny--;
  if (keys["ArrowDown"] || keys["s"]) ny++;
  if (keys["ArrowLeft"] || keys["a"]) nx--;
  if (keys["ArrowRight"] || keys["d"]) nx++;

  if (maze[ny][nx] !== 1) {
    player.x = nx;
    player.y = ny;
  }

  // Sonar activation with cooldown
  if (keys["e"] && !sonarActive && sonarCooldown <= 0) {
    sonarActive = true;
    sonarTimer = 60; // sonar lasts 1 sec
    sonarCooldown = COOLDOWN_TIME; // set cooldown
  }

  if (sonarTimer > 0) {
    sonarTimer--;
    if (sonarTimer <= 0) sonarActive = false;
  }

  if (sonarCooldown > 0) {
    sonarCooldown--;
  }

  // Win condition
  if (maze[player.y][player.x] === 2) {
    won = true;
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Darkness
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Reveal maze if sonar active
  if (sonarActive) {
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (maze[y][x] === 1) {
          ctx.fillStyle = "#333";
          ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
        }
        if (maze[y][x] === 2) {
          ctx.fillStyle = "#66ff66";
          ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
        }
      }
    }
  }

  // Player glow
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(player.x * TILE + TILE / 2, player.y * TILE + TILE / 2, player.radius, 0, Math.PI * 2);
  ctx.fill();

  // Cooldown bar
  ctx.fillStyle = "#555";
  ctx.fillRect(10, canvas.height - 20, 100, 10);
  let cdRatio = 1 - (sonarCooldown / COOLDOWN_TIME);
  ctx.fillStyle = "#66ccff";
  ctx.fillRect(10, canvas.height - 20, 100 * cdRatio, 10);

  // Win message
  if (won) {
    ctx.fillStyle = "lime";
    ctx.font = "40px monospace";
    ctx.fillText("You Escaped!", canvas.width / 2 - 120, canvas.height / 2);
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}
loop();
