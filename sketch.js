let capture;
let facemesh;
let predictions = [];
// 指定要串接的臉部特徵點索引 (嘴唇外輪廓)
const indices = [409, 270, 269, 267, 0, 37, 39, 40, 185, 61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291];
// 新增的特徵點索引 (嘴唇內輪廓)
const indices2 = [76, 77, 90, 180, 85, 16, 315, 404, 320, 307, 306, 408, 304, 303, 302, 11, 72, 73, 74, 184]; // 嘴唇內輪廓
// 右眼外圈 (viewer's right, subject's left)
const rightEyeOuterIndices = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246, 33]; // 閉合
// 右眼內圈
const rightEyeInnerIndices = [130, 25, 110, 24, 130]; // 閉合
// 左眼外圈 (viewer's left, subject's right)
const leftEyeOuterIndices = [263, 362, 398, 384, 385, 386, 387, 388, 466, 249, 390, 373, 374, 380, 381, 382, 362, 263]; // 閉合
// 左眼內圈
const leftEyeInnerIndices = [359, 257, 258, 259, 359]; // 閉合
// 臉部最外層輪廓
const faceContourIndices = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377,
  152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 103, 67, 109, 10
]; // 閉合
let startButton;

function setup() {
  // 建立全螢幕畫布
  createCanvas(windowWidth, windowHeight);

  // 建立啟動按鈕
  startButton = createButton('點擊開啟');
  startButton.size(100, 40);
  startButton.position(width / 2 - 50, height / 2 - 20);
  startButton.mousePressed(startCamera);
}

function startCamera() {
  // 隱藏/移除按鈕
  startButton.remove();

  // 擷取攝影機影像
  capture = createCapture(VIDEO);
  capture.size(640, 480);
  capture.hide();

  // 初始化 faceMesh 模型 (v1.x 語法：第一個參數不是 capture)
  facemesh = ml5.faceMesh({ maxFaces: 1, refineLandmarks: true }, () => {
    console.log("臉部偵測模型已就緒");
    // 模型就緒後才開始偵測
    facemesh.detectStart(capture, results => {
      predictions = results;
    });
  });
}

function draw() {
  // 設定畫布顏色為 4a5759
  background('#4a5759');

  // 如果攝影機尚未初始化，則不執行後續繪圖邏輯
  if (!capture) {
    return;
  }

  // 影像顯示尺寸為全螢幕寬高的 50%
  let displayW = width * 0.5;
  let displayH = height * 0.5;

  push();
  // 將座標移至畫布中心，並實作水平翻轉 (左右顛倒)
  translate(width / 2, height / 2);
  scale(-1, 1);
  
  imageMode(CENTER);
  image(capture, 0, 0, displayW, displayH); // 繪製攝影機影像

  // 如果偵測到臉部，則繪製指定編號的連線
  if (predictions.length > 0) {
    let points = predictions[0].keypoints;
    stroke(255, 0, 0); // 設定線條為紅色
    strokeWeight(2);   // 增加粗細到 2，看得比較清楚
    noFill();
    
    // 優先使用 capture.width，若還沒載入則使用預設值 640
    // 這是解決線條不出現的關鍵，避免除以 0 或 1
    let capW = (capture.width > 10) ? capture.width : 640;
    let capH = (capture.height > 10) ? capture.height : 480;

    // --- 繪製眼睛輪廓 ---
    // 右眼外圈
    beginShape();
    for (let idx of rightEyeOuterIndices) {
      let pt = points[idx];
      if (pt) {
        let x = map(pt.x, 0, capW, -displayW / 2, displayW / 2);
        let y = map(pt.y, 0, capH, -displayH / 2, displayH / 2);
        vertex(x, y);
      }
    }
    endShape(CLOSE);

    // 右眼內圈
    beginShape();
    for (let idx of rightEyeInnerIndices) {
      let pt = points[idx];
      if (pt) {
        let x = map(pt.x, 0, capW, -displayW / 2, displayW / 2);
        let y = map(pt.y, 0, capH, -displayH / 2, displayH / 2);
        vertex(x, y);
      }
    }
    endShape(CLOSE);

    // 左眼外圈
    beginShape();
    for (let idx of leftEyeOuterIndices) {
      let pt = points[idx];
      if (pt) {
        let x = map(pt.x, 0, capW, -displayW / 2, displayW / 2);
        let y = map(pt.y, 0, capH, -displayH / 2, displayH / 2);
        vertex(x, y);
      }
    }
    endShape(CLOSE);

    // 左眼內圈
    beginShape();
    for (let idx of leftEyeInnerIndices) {
      let pt = points[idx];
      if (pt) {
        let x = map(pt.x, 0, capW, -displayW / 2, displayW / 2);
        let y = map(pt.y, 0, capH, -displayH / 2, displayH / 2);
        vertex(x, y);
      }
    }
    endShape(CLOSE);

    // --- 繪製嘴唇輪廓 (原有程式碼) ---
    // 繪製第一組指定的連線 (外唇)
    beginShape(); 
    for (let idx of indices) {
      let pt = points[idx];
      if (pt) {
        let x = map(pt.x, 0, capW, -displayW / 2, displayW / 2);
        let y = map(pt.y, 0, capH, -displayH / 2, displayH / 2);
        vertex(x, y);
      }
    }
    endShape(CLOSE); // 使用 CLOSE 讓線條首尾相連閉合

    // 繪製第二組指定的連線 (內唇)
    beginShape();
    for (let idx of indices2) {
      let pt = points[idx];
      if (pt) {
        let x = map(pt.x, 0, capW, -displayW / 2, displayW / 2);
        let y = map(pt.y, 0, capH, -displayH / 2, displayH / 2);
        vertex(x, y);
      }
    }
    endShape(CLOSE);

    // --- 臉部外層輪廓外的黑色背景與星星 ---
    // 創建一個臨時的 p5.Graphics 物件來繪製背景和星星
    let bgGraphics = createGraphics(displayW * 2, displayH * 2);
    bgGraphics.pixelDensity(pixelDensity()); // 確保解析度匹配
    bgGraphics.push();
    bgGraphics.translate(bgGraphics.width / 2, bgGraphics.height / 2); // 移到中心
    bgGraphics.scale(-1, 1); // 翻轉以匹配主畫布

    bgGraphics.background(0); // 黑色背景

    // 繪製白色星星
    bgGraphics.fill(255);
    bgGraphics.noStroke();
    for (let i = 0; i < 100; i++) { // 100 顆星星
      let starX = random(-displayW / 2, displayW / 2);
      let starY = random(-displayH / 2, displayH / 2);
      bgGraphics.ellipse(starX, starY, random(1, 3)); // 隨機大小的星星
    }

    // 使用 'destination-out' 模式在 bgGraphics 上挖出臉部輪廓的洞
    // 這會讓臉部區域透明，顯示下層的攝影機影像
    bgGraphics.drawingContext.globalCompositeOperation = 'destination-out';
    bgGraphics.beginShape();
    for (let idx of faceContourIndices) {
      let pt = points[idx];
      if (pt) {
        let x = map(pt.x, 0, capW, -displayW / 2, displayW / 2);
        let y = map(pt.y, 0, capH, -displayH / 2, displayH / 2);
        bgGraphics.vertex(x, y);
      }
    }
    bgGraphics.endShape(CLOSE);
    bgGraphics.pop();

    // 將處理好的背景圖層繪製到主畫布上
    // 由於主畫布已經 translate 和 scale，這裡的座標需要調整
    image(bgGraphics, -displayW / 2, -displayH / 2, displayW, displayH);

    // --- 繪製臉部最外層輪廓線條 (黃色) ---
    stroke(255, 255, 0); // 黃色線條
    strokeWeight(1);
    noFill();
    beginShape();
    for (let idx of faceContourIndices) {
      let pt = points[idx];
      if (pt) {
        let x = map(pt.x, 0, capW, -displayW / 2, displayW / 2);
        let y = map(pt.y, 0, capH, -displayH / 2, displayH / 2);
        vertex(x, y);
      }
    }
    endShape(CLOSE);
  }
  pop();

  // 在畫面上方加入文字
  push();
  fill(255); // 設定文字顏色為白色
  textSize(32); // 設定文字大小
  textAlign(CENTER, TOP); // 設定文字對齊方式
  text("414730647蘇宥睿", width / 2, 20); // 在畫布上方中心繪製文字
  pop();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  // 如果按鈕還在，更新它的位置
  if (startButton) {
    startButton.position(width / 2 - 50, height / 2 - 20);
  }
}
