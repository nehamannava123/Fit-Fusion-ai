(function () {
  const CANVAS_W = 600;
  const CANVAS_H = 800;

  // Fallback layout used only for the built-in mannequin, whose proportions
  // are fixed and known in advance.
  const MANNEQUIN_DEFAULTS = {
    dress: { x: 300, y: 400, scale: 1.05, w: 240, h: 300, rotation: 0 },
    top: { x: 300, y: 250, scale: 0.75, w: 240, h: 300, rotation: 0 },
    outerwear: { x: 300, y: 265, scale: 0.85, w: 240, h: 300, rotation: 0 },
    bottom: { x: 300, y: 545, scale: 0.75, w: 240, h: 300, rotation: 0 },
    footwear: { x: 300, y: 715, scale: 0.7, w: 240, h: 130, rotation: 0 },
  };

  const NATIVE_W = { dress: 240, top: 240, outerwear: 240, bottom: 240, footwear: 240 };
  const NATIVE_H = { dress: 300, top: 300, outerwear: 300, bottom: 300, footwear: 130 };

  const CALIB_STEPS = [
    { key: "shoulderL", label: "Click your LEFT shoulder in the photo (their left, on screen right is fine — just be consistent)." },
    { key: "shoulderR", label: "Now click your RIGHT shoulder." },
    { key: "hip", label: "Now click the center of your hips (waistline)." },
  ];

  let canvas, ctx;
  let layers = {};          // category -> layer object
  let bgImage = null;       // uploaded photo
  let useMannequin = true;
  let dragTarget = null;
  let dragOffset = { x: 0, y: 0 };
  const imageCache = {};

  // calibration state
  let calibrating = false;
  let calibStep = 0;
  let calibPoints = {};
  let bodyAnchor = null; // { shoulderMid, shoulderWidth, hip, torsoHeight }

  function getImage(shape, colorHex) {
    const key = shape + "_" + colorHex;
    if (imageCache[key]) return imageCache[key];
    const img = new Image();
    img.src = window.LoomShapes.shapeDataUrl(shape, colorHex);
    imageCache[key] = img;
    img.onload = () => draw();
    return img;
  }

  function drawMannequin() {
    ctx.fillStyle = "#f2ede2";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.strokeStyle = "#d8d0c0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(300, 140, 46, 0, Math.PI * 2); // head
    ctx.moveTo(300, 186);
    ctx.lineTo(300, 420); // spine
    ctx.moveTo(210, 260);
    ctx.lineTo(230, 420); // left arm
    ctx.moveTo(390, 260);
    ctx.lineTo(370, 420); // right arm
    ctx.moveTo(300, 420);
    ctx.lineTo(250, 700); // left leg
    ctx.moveTo(300, 420);
    ctx.lineTo(350, 700); // right leg
    ctx.stroke();
  }

  function currentDefaults() {
    if (useMannequin || !bodyAnchor) return MANNEQUIN_DEFAULTS;

    const { shoulderMid, shoulderWidth, hip, torsoHeight } = bodyAnchor;
    const legLength = torsoHeight * 1.35;

    return {
      top: {
        x: shoulderMid.x,
        y: shoulderMid.y + torsoHeight * 0.42,
        scale: (shoulderWidth * 2.05) / NATIVE_W.top,
        w: NATIVE_W.top,
        h: NATIVE_H.top,
        rotation: 0,
      },
      outerwear: {
        x: shoulderMid.x,
        y: shoulderMid.y + torsoHeight * 0.46,
        scale: (shoulderWidth * 2.3) / NATIVE_W.outerwear,
        w: NATIVE_W.outerwear,
        h: NATIVE_H.outerwear,
        rotation: 0,
      },
      bottom: {
        x: hip.x,
        y: hip.y + legLength * 0.42,
        scale: (shoulderWidth * 1.7) / NATIVE_W.bottom,
        w: NATIVE_W.bottom,
        h: NATIVE_H.bottom,
        rotation: 0,
      },
      dress: {
        x: shoulderMid.x,
        y: shoulderMid.y + torsoHeight * 1.05,
        scale: (shoulderWidth * 2.1) / NATIVE_W.dress,
        w: NATIVE_W.dress,
        h: NATIVE_H.dress,
        rotation: 0,
      },
      footwear: {
        x: hip.x,
        y: hip.y + legLength,
        scale: (shoulderWidth * 0.95) / NATIVE_W.footwear,
        w: NATIVE_W.footwear,
        h: NATIVE_H.footwear,
        rotation: 0,
      },
    };
  }

  function draw() {
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    if (bgImage) {
      const scale = Math.max(CANVAS_W / bgImage.width, CANVAS_H / bgImage.height);
      const dw = bgImage.width * scale;
      const dh = bgImage.height * scale;
      ctx.drawImage(bgImage, (CANVAS_W - dw) / 2, (CANVAS_H - dh) / 2, dw, dh);
    } else if (useMannequin) {
      drawMannequin();
    } else {
      ctx.fillStyle = "#fbf9f4";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    if (calibrating) {
      drawCalibrationOverlay();
      return;
    }

    const order = ["bottom", "dress", "top", "outerwear", "footwear"];
    order.forEach((cat) => {
      const layer = layers[cat];
      if (!layer) return;
      const img = getImage(layer.product.shape, layer.product.colorHex);
      if (!img.complete || img.naturalWidth === 0) return;
      const dw = layer.w * layer.scale;
      const dh = layer.h * layer.scale;
      ctx.save();
      ctx.globalAlpha = 0.95;
      ctx.translate(layer.x, layer.y);
      ctx.rotate((layer.rotation * Math.PI) / 180);
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    });
  }

  function drawCalibrationOverlay() {
    ctx.save();
    ctx.fillStyle = "rgba(27,26,31,0.18)";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.restore();

    Object.entries(calibPoints).forEach(([key, p]) => {
      ctx.save();
      ctx.strokeStyle = "#A6462E";
      ctx.fillStyle = "#A6462E";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p.x - 12, p.y);
      ctx.lineTo(p.x + 12, p.y);
      ctx.moveTo(p.x, p.y - 12);
      ctx.lineTo(p.x, p.y + 12);
      ctx.stroke();
      ctx.restore();
    });

    if (calibPoints.shoulderL && calibPoints.shoulderR) {
      ctx.save();
      ctx.strokeStyle = "rgba(166,70,46,0.6)";
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(calibPoints.shoulderL.x, calibPoints.shoulderL.y);
      ctx.lineTo(calibPoints.shoulderR.x, calibPoints.shoulderR.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  function updateCalibHint() {
    const hint = document.getElementById("calib-hint");
    if (calibrating) {
      hint.textContent = `Step ${calibStep + 1} of 3 — ${CALIB_STEPS[calibStep].label}`;
    } else if (bgImage && bodyAnchor) {
      hint.textContent = "Fit calibrated. Garments will start positioned on you — drag, scale, or rotate to fine-tune.";
    } else {
      hint.textContent = "";
    }
  }

  function startCalibration() {
    calibrating = true;
    calibStep = 0;
    calibPoints = {};
    bodyAnchor = null;
    layers = {};
    syncRailSelection();
    renderLayerControls();
    updateRecommendButton();
    document.getElementById("rec-results").innerHTML = "";
    document.getElementById("recalibrate").classList.add("hidden");
    updateCalibHint();
    draw();
  }

  function finishCalibration() {
    const { shoulderL, shoulderR, hip } = calibPoints;
    const shoulderMid = { x: (shoulderL.x + shoulderR.x) / 2, y: (shoulderL.y + shoulderR.y) / 2 };
    const shoulderWidth = Math.hypot(shoulderR.x - shoulderL.x, shoulderR.y - shoulderL.y);
    const torsoHeight = Math.max(hip.y - shoulderMid.y, shoulderWidth * 0.8);
    bodyAnchor = { shoulderMid, shoulderWidth, hip, torsoHeight };
    calibrating = false;
    document.getElementById("recalibrate").classList.remove("hidden");
    updateCalibHint();
    draw();
  }

  function hitTest(px, py) {
    const order = ["footwear", "outerwear", "top", "dress", "bottom"];
    for (const cat of order) {
      const layer = layers[cat];
      if (!layer) continue;
      const dw = (layer.w * layer.scale) / 2;
      const dh = (layer.h * layer.scale) / 2;
      if (px >= layer.x - dw && px <= layer.x + dw && py >= layer.y - dh && py <= layer.y + dh) {
        return cat;
      }
    }
    return null;
  }

  function canvasPoint(evt) {
    const rect = canvas.getBoundingClientRect();
    const cx = evt.touches ? evt.touches[0].clientX : evt.clientX;
    const cy = evt.touches ? evt.touches[0].clientY : evt.clientY;
    return {
      x: ((cx - rect.left) / rect.width) * CANVAS_W,
      y: ((cy - rect.top) / rect.height) * CANVAS_H,
    };
  }

  function onPointerDown(evt) {
    const p = canvasPoint(evt);

    if (calibrating) {
      const step = CALIB_STEPS[calibStep];
      calibPoints[step.key] = p;
      calibStep += 1;
      if (calibStep >= CALIB_STEPS.length) {
        finishCalibration();
      } else {
        updateCalibHint();
        draw();
      }
      return;
    }

    const cat = hitTest(p.x, p.y);
    if (!cat) return;
    dragTarget = cat;
    dragOffset = { x: p.x - layers[cat].x, y: p.y - layers[cat].y };
  }
  function onPointerMove(evt) {
    if (!dragTarget || calibrating) return;
    const p = canvasPoint(evt);
    layers[dragTarget].x = p.x - dragOffset.x;
    layers[dragTarget].y = p.y - dragOffset.y;
    draw();
  }
  function onPointerUp() {
    dragTarget = null;
  }

  function renderRail() {
    const rail = document.getElementById("garment-rail");
    const cats = ["top", "bottom", "dress", "outerwear", "footwear"];
    const labels = { top: "Tops", bottom: "Bottoms", dress: "Dresses", outerwear: "Outerwear", footwear: "Footwear" };
    rail.innerHTML = cats
      .map((cat) => {
        const items = window.LoomState.products.filter((p) => p.category === cat);
        return `
        <div class="rail-group">
          <h4>${labels[cat]}</h4>
          ${items
            .map(
              (p) => `
            <button class="rail-item" data-id="${p.id}" data-cat="${cat}">
              <span class="swatch">${window.LoomShapes.renderShapeSVG(p.shape, p.colorHex)}</span>
              ${p.name}
            </button>`
            )
            .join("")}
        </div>`;
      })
      .join("");

    rail.querySelectorAll(".rail-item").forEach((btn) => {
      btn.addEventListener("click", () => addGarment(btn.dataset.id));
    });
  }

  function syncRailSelection() {
    document.querySelectorAll(".rail-item").forEach((btn) => {
      const cat = btn.dataset.cat;
      btn.classList.toggle("selected", layers[cat] && layers[cat].product.id === btn.dataset.id);
    });
  }

  function addGarment(id) {
    if (calibrating) return; // finish calibrating first
    const product = window.LoomState.products.find((p) => p.id === id);
    if (!product || product.category === "accessory") return;
    const base = currentDefaults()[product.category];
    layers[product.category] = { product, ...base };
    getImage(product.shape, product.colorHex);
    syncRailSelection();
    renderLayerControls();
    updateRecommendButton();
    draw();
  }

  function removeLayer(cat) {
    delete layers[cat];
    syncRailSelection();
    renderLayerControls();
    updateRecommendButton();
    draw();
  }

  function renderLayerControls() {
    const wrap = document.getElementById("layer-controls");
    const entries = Object.entries(layers);
    if (calibrating) {
      wrap.innerHTML = `<p class="empty-hint">Finish calibrating your photo above, then pick garments from the rail.</p>`;
      return;
    }
    if (entries.length === 0) {
      wrap.innerHTML = `<p class="empty-hint">Pick a garment from the rail to start building your outfit.</p>`;
      return;
    }
    wrap.innerHTML = entries
      .map(
        ([cat, layer]) => `
      <div class="layer-row">
        <span class="label">${layer.product.name}</span>
        <input type="range" min="0.4" max="2.2" step="0.02" value="${layer.scale}" data-cat="${cat}" data-role="scale">
        <input type="range" min="-30" max="30" step="1" value="${layer.rotation}" data-cat="${cat}" data-role="rotation">
        <button class="remove" data-cat="${cat}">Remove</button>
      </div>`
      )
      .join("");

    wrap.querySelectorAll('input[data-role="scale"]').forEach((el) =>
      el.addEventListener("input", () => {
        layers[el.dataset.cat].scale = Number(el.value);
        draw();
      })
    );
    wrap.querySelectorAll('input[data-role="rotation"]').forEach((el) =>
      el.addEventListener("input", () => {
        layers[el.dataset.cat].rotation = Number(el.value);
        draw();
      })
    );
    wrap.querySelectorAll("button.remove").forEach((el) =>
      el.addEventListener("click", () => removeLayer(el.dataset.cat))
    );
  }

  function updateRecommendButton() {
    const btn = document.getElementById("recommend-btn");
    const has = Object.keys(layers).length > 0;
    btn.disabled = !has;
    btn.textContent = has ? "Get AI accessory recommendations" : "Add a garment to get recommendations";
  }

  function currentOutfitIds() {
    return Object.values(layers).map((l) => l.product.id);
  }

  function initPhotoUpload() {
    document.getElementById("photo-input").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          bgImage = img;
          useMannequin = false;
          startCalibration();
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });

    document.getElementById("use-mannequin").addEventListener("click", () => {
      bgImage = null;
      useMannequin = true;
      calibrating = false;
      bodyAnchor = null;
      document.getElementById("recalibrate").classList.add("hidden");
      layers = {};
      syncRailSelection();
      renderLayerControls();
      updateRecommendButton();
      document.getElementById("rec-results").innerHTML = "";
      updateCalibHint();
      draw();
    });

    document.getElementById("recalibrate").addEventListener("click", () => {
      if (bgImage) startCalibration();
    });

    document.getElementById("clear-outfit").addEventListener("click", () => {
      layers = {};
      syncRailSelection();
      renderLayerControls();
      updateRecommendButton();
      document.getElementById("rec-results").innerHTML = "";
      draw();
    });
  }

  function init() {
    canvas = document.getElementById("tryon-canvas");
    ctx = canvas.getContext("2d");
    renderRail();
    renderLayerControls();
    updateRecommendButton();
    initPhotoUpload();
    updateCalibHint();
    draw();

    canvas.addEventListener("mousedown", onPointerDown);
    window.addEventListener("mousemove", onPointerMove);
    window.addEventListener("mouseup", onPointerUp);
    canvas.addEventListener("touchstart", onPointerDown, { passive: true });
    window.addEventListener("touchmove", onPointerMove, { passive: true });
    window.addEventListener("touchend", onPointerUp);
  }

  window.LoomTryOn = { init, addGarment, currentOutfitIds };
})();
