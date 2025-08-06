const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scale = 20;
const rows = canvas.height / scale;
const columns = canvas.width / scale;

let snake;
let food;
let score = 0;
let wallet = null;
const mintButton = document.getElementById("mint");

(async () => {
  if (typeof window.ethereum === "undefined") {
    alert("Please install MetaMask!");
    return;
  }

  document.getElementById("connect").onclick = async () => {
    const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
    wallet = accounts[0];
    document.getElementById("connect").innerText = wallet.slice(0, 6) + "..." + wallet.slice(-4);
  };

  mintButton.onclick = async () => {
    if (!wallet) return alert("Please connect your wallet first!");
    if (score === 0) return alert("Makan kodok dulu!");

    const tx = {
      from: wallet,
      to: "0x877A22F7504E34026C3522968E7261546D2CC817", // Kontrak minting Sepolia
      data: "0x", // Ubah sesuai ABI jika perlu
    };

    try {
      await ethereum.request({
        method: "eth_sendTransaction",
        params: [tx],
      });
      alert("Minted successfully!");
    } catch (e) {
      alert("Mint failed: " + e.message);
    }
  };

  class Snake {
    constructor() {
      this.body = [{ x: 10, y: 10 }];
      this.xSpeed = 1;
      this.ySpeed = 0;
    }

    update() {
      const head = this.body[0];
      let newHead = {
        x: (head.x + this.xSpeed + columns) % columns,
        y: (head.y + this.ySpeed + rows) % rows,
      };

      this.body.unshift(newHead);
      if (newHead.x === food.x && newHead.y === food.y) {
        score++;
        document.getElementById("score").innerText = "Score: " + score;
        mintButton.disabled = false;
        placeFood();
      } else {
        this.body.pop();
      }
    }

    draw() {
      ctx.fillStyle = "#0f0";
      this.body.forEach((part) => {
        ctx.fillRect(part.x * scale, part.y * scale, scale, scale);
      });
    }

    changeDirection(dir) {
      switch (dir) {
        case "ArrowUp": if (this.ySpeed === 0) { this.xSpeed = 0; this.ySpeed = -1; } break;
        case "ArrowDown": if (this.ySpeed === 0) { this.xSpeed = 0; this.ySpeed = 1; } break;
        case "ArrowLeft": if (this.xSpeed === 0) { this.xSpeed = -1; this.ySpeed = 0; } break;
        case "ArrowRight": if (this.xSpeed === 0) { this.xSpeed = 1; this.ySpeed = 0; } break;
      }
    }
  }

  function placeFood() {
    food = {
      x: Math.floor(Math.random() * columns),
      y: Math.floor(Math.random() * rows),
    };
  }

  function drawFood() {
    const img = new Image();
    img.src = "logo.jpg";
    ctx.drawImage(img, food.x * scale, food.y * scale, scale, scale);
  }

  function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    snake.update();
    snake.draw();
    drawFood();
  }

  snake = new Snake();
  placeFood();
  window.setInterval(gameLoop, 150);

  window.addEventListener("keydown", (e) => snake.changeDirection(e.key));
})();
