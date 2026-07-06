(function () {
  async function fetchRecommendations(productIds) {
    const res = await fetch("/api/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productIds }),
    });
    if (!res.ok) throw new Error("Recommendation request failed");
    return res.json();
  }

  function renderResults(recs) {
    const wrap = document.getElementById("rec-results");
    if (recs.length === 0) {
      wrap.innerHTML = `<p class="empty-hint">No accessory suggestions found for this combination yet.</p>`;
      return;
    }
    wrap.innerHTML = recs
      .map(
        (r) => `
      <div class="rec-item">
        <div class="swatch">${window.LoomShapes.renderShapeSVG(r.shape, r.colorHex)}</div>
        <div class="info">
          <h5>${r.name} <span class="score-tag">match ${r.score}</span></h5>
          <p>${r.reason}</p>
          <div class="row">
            <span class="price mono">$${r.price}</span>
            <button data-id="${r.id}">Add to cart</button>
          </div>
        </div>
      </div>`
      )
      .join("");

    wrap.querySelectorAll("button[data-id]").forEach((btn) =>
      btn.addEventListener("click", () => addToCart(btn.dataset.id))
    );
  }

  function initRecommendButton() {
    document.getElementById("recommend-btn").addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      const ids = window.LoomTryOn.currentOutfitIds();
      if (ids.length === 0) return;
      const originalText = btn.textContent;
      btn.textContent = "Thinking through your palette…";
      btn.disabled = true;
      try {
        const data = await fetchRecommendations(ids);
        renderResults(data.recommendations);
      } catch (err) {
        showToast("Could not reach the AI stylist. Is the server running?");
      } finally {
        btn.textContent = originalText;
        btn.disabled = false;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", initRecommendButton);
})();
