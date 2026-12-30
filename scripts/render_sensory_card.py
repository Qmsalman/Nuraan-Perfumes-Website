import os
import subprocess
from PIL import Image

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

html_content = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,500;1,600&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --ivory: #FAF6EE;
      --cream: #FFFDF9;
      --brass: #C5A059;
      --brass-dark: #8E6924;
      --emerald: #163028;
      --obsidian: #181512;
      --muted: #574F45;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    html, body {
      width: 1200px;
      height: 1500px;
      overflow: hidden;
      background: var(--ivory);
      font-family: 'Plus Jakarta Sans', sans-serif;
      color: var(--obsidian);
      -webkit-font-smoothing: antialiased;
    }

    .canvas {
      width: 1200px;
      height: 1500px;
      padding: 24px;
      background:
        radial-gradient(circle at 85% 10%, rgba(197, 160, 89, 0.12) 0%, transparent 45%),
        radial-gradient(circle at 12% 90%, rgba(22, 48, 40, 0.06) 0%, transparent 45%),
        var(--ivory);
      display: flex;
    }

    .outer-frame {
      flex: 1;
      border: 2.5px solid var(--brass);
      padding: 8px;
      display: flex;
    }

    .inner-frame {
      flex: 1;
      border: 1px solid rgba(197, 160, 89, 0.5);
      padding: 36px 42px 32px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: rgba(255, 253, 249, 0.72);
    }

    /* Header */
    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }

    .kicker {
      font-family: 'Cinzel', serif;
      font-size: 21px;
      font-weight: 700;
      letter-spacing: 0.16em;
      color: var(--brass-dark);
    }

    .pure-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: var(--emerald);
      color: var(--ivory);
      padding: 10px 22px;
      border-radius: 999px;
      font-size: 19px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }

    .pure-pill span { color: #E5C585; }

    .scent-title {
      font-family: 'Cormorant Garamond', serif;
      font-size: 98px;
      font-weight: 700;
      line-height: 0.96;
      color: var(--emerald);
      letter-spacing: -0.015em;
    }

    .dna-line {
      font-family: 'Cormorant Garamond', serif;
      font-style: italic;
      font-size: 34px;
      font-weight: 600;
      color: var(--muted);
      margin-top: 6px;
    }

    .story-box {
      margin-top: 18px;
      padding: 18px 24px;
      border-left: 4px solid var(--brass);
      background: rgba(197, 160, 89, 0.10);
      font-family: 'Cormorant Garamond', serif;
      font-size: 36px;
      font-weight: 600;
      line-height: 1.24;
      color: var(--obsidian);
    }

    /* Scent Evolution Stages */
    .section-heading {
      font-family: 'Cinzel', serif;
      font-size: 20px;
      font-weight: 700;
      letter-spacing: 0.16em;
      color: var(--brass-dark);
      text-align: center;
      margin-bottom: 14px;
    }

    .stages-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .stage-card {
      display: grid;
      grid-template-columns: 70px 250px 1fr;
      align-items: center;
      gap: 20px;
      background: var(--cream);
      border: 1.5px solid rgba(197, 160, 89, 0.45);
      border-radius: 12px;
      padding: 20px 24px;
      box-shadow: 0 6px 18px rgba(27, 24, 21, 0.04);
    }

    .stage-icon {
      width: 66px;
      height: 66px;
      border-radius: 50%;
      background: rgba(197, 160, 89, 0.14);
      border: 1.5px solid rgba(197, 160, 89, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .stage-meta-title {
      font-family: 'Cinzel', serif;
      font-size: 23px;
      font-weight: 700;
      letter-spacing: 0.06em;
      color: var(--emerald);
      margin-bottom: 3px;
    }

    .stage-meta-time {
      font-size: 21px;
      color: var(--brass-dark);
      font-weight: 700;
    }

    .stage-notes {
      font-family: 'Cormorant Garamond', serif;
      font-size: 40px;
      font-weight: 700;
      color: var(--obsidian);
      line-height: 1.15;
    }

    /* Vibe Pills */
    .vibe-row {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 12px;
    }

    .vibe-label {
      font-family: 'Cinzel', serif;
      font-size: 20px;
      font-weight: 700;
      letter-spacing: 0.14em;
      color: var(--muted);
      margin-right: 4px;
    }

    .vibe-pill {
      padding: 10px 24px;
      border-radius: 999px;
      background: #F2E9D8;
      border: 1.5px solid var(--brass);
      color: var(--emerald);
      font-size: 24px;
      font-weight: 700;
    }

    /* Bottom Performance Grid */
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
    }

    .metric-card {
      background: var(--cream);
      border: 1.5px solid rgba(197, 160, 89, 0.42);
      border-radius: 12px;
      padding: 20px 20px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .metric-head {
      display: flex;
      align-items: center;
      gap: 9px;
      font-family: 'Cinzel', serif;
      font-size: 19px;
      font-weight: 700;
      letter-spacing: 0.1em;
      color: var(--brass-dark);
    }

    .metric-main {
      font-family: 'Cormorant Garamond', serif;
      font-size: 40px;
      font-weight: 700;
      color: var(--emerald);
      line-height: 1.05;
    }

    .metric-sub {
      font-size: 20px;
      color: var(--muted);
      font-weight: 600;
    }

    .bars {
      display: flex;
      gap: 7px;
      margin-top: 6px;
    }

    .bar {
      height: 9px;
      flex: 1;
      border-radius: 999px;
      background: #E2D5BE;
    }

    .bar.filled { background: var(--emerald); }

    /* Footer */
    .footer-tip {
      text-align: center;
      font-size: 21px;
      font-weight: 600;
      color: var(--muted);
      letter-spacing: 0.02em;
    }

    .footer-tip strong { color: var(--emerald); }
  </style>
</head>
<body>
  <div class="canvas">
    <div class="outer-frame">
      <div class="inner-frame">
        <!-- Header -->
        <div>
          <div class="header-top">
            <div class="kicker">NURAAN PERFUMES • SENSORY GUIDE</div>
            <div class="pure-pill"><span>✦</span> 100% Pure Oil • 0% Alcohol</div>
          </div>

          <h1 class="scent-title">Garnet 540</h1>
          <p class="dna-line">Inspired by Baccarat Rouge 540 • French Collection (12ml)</p>

          <div class="story-box">
            “Caramelized sugar crystals &amp; royal saffron melting into warm glowing amber — airy, rich &amp; unforgettable.”
          </div>
        </div>

        <!-- How the Scent Evolves -->
        <div>
          <div class="section-heading">HOW THE SCENT UNFOLDS</div>
          <div class="stages-list">
            <div class="stage-card">
              <div class="stage-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#8E6924" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>
                </svg>
              </div>
              <div>
                <div class="stage-meta-title">FIRST DAB</div>
                <div class="stage-meta-time">0 – 30 Mins</div>
              </div>
              <div class="stage-notes">Sweet Almond • Royal Saffron • Jasmine</div>
            </div>

            <div class="stage-card">
              <div class="stage-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#8E6924" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 2c1.5 3.5 5 6.2 5 10.5a5 5 0 1 1-10 0C7 8.2 10.5 5.5 12 2z"/>
                </svg>
              </div>
              <div>
                <div class="stage-meta-title">THE HEART</div>
                <div class="stage-meta-time">1 – 6 Hours</div>
              </div>
              <div class="stage-notes">Glowing Amberwood • Soft Sea-Salt Musk</div>
            </div>

            <div class="stage-card">
              <div class="stage-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#8E6924" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 22v-7"/>
                  <path d="M9 22h6"/>
                  <path d="M17 15a5 5 0 0 0-10 0c0 1.5 1.2 2.5 2.5 2.5h5c1.3 0 2.5-1 2.5-2.5z"/>
                  <path d="M15 9.5a3.5 3.5 0 0 0-6 0"/>
                </svg>
              </div>
              <div>
                <div class="stage-meta-title">WHAT LINGERS</div>
                <div class="stage-meta-time">All Day &amp; Night</div>
              </div>
              <div class="stage-notes">Warm Cedarwood • Sweet Amber Resin</div>
            </div>
          </div>
        </div>

        <!-- Vibe Pills -->
        <div class="vibe-row">
          <span class="vibe-label">THE VIBE:</span>
          <span class="vibe-pill">Warm &amp; Sweet</span>
          <span class="vibe-pill">Rich Amber</span>
          <span class="vibe-pill">Woody</span>
          <span class="vibe-pill">Unisex</span>
        </div>

        <!-- Performance Metrics -->
        <div class="metrics-grid">
          <div class="metric-card">
            <div class="metric-head">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8E6924" stroke-width="2">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
              </svg>
              LONGEVITY
            </div>
            <div class="metric-main">14–24+ Hrs</div>
            <div class="metric-sub">14h Skin • 24h+ Clothes</div>
            <div class="bars">
              <div class="bar filled"></div><div class="bar filled"></div><div class="bar filled"></div><div class="bar filled"></div><div class="bar filled"></div>
            </div>
          </div>

          <div class="metric-card">
            <div class="metric-head">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8E6924" stroke-width="2">
                <circle cx="12" cy="12" r="2"/>
                <path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/>
              </svg>
              SCENT TRAIL
            </div>
            <div class="metric-main">Strong Aura</div>
            <div class="metric-sub">Compliment Magnet</div>
            <div class="bars">
              <div class="bar filled"></div><div class="bar filled"></div><div class="bar filled"></div><div class="bar filled"></div><div class="bar"></div>
            </div>
          </div>

          <div class="metric-card">
            <div class="metric-head">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8E6924" stroke-width="2">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
              BEST WORN
            </div>
            <div class="metric-main">Evening</div>
            <div class="metric-sub">Weddings • Date Night</div>
            <div class="bars">
              <div class="bar filled"></div><div class="bar filled"></div><div class="bar filled"></div><div class="bar filled"></div><div class="bar"></div>
            </div>
          </div>
        </div>

        <!-- Footer Tip -->
        <div class="footer-tip">
          ✦ <strong>HOW TO APPLY:</strong> Dab on wrists &amp; collarbones • Never rub • Roll-On
        </div>
      </div>
    </div>
  </div>
</body>
</html>
"""

os.makedirs("sensory_guides", exist_ok=True)
html_path = os.path.abspath("sensory_guides/_temp_garnet.html")
out_png = os.path.abspath("sensory_guides/garnet-540-sensory-guide.png")
mobile_png = os.path.abspath("sensory_guides/_mobile_check.png")

with open(html_path, "w", encoding="utf-8") as f:
    f.write(html_content)

cmd = [
    CHROME_PATH,
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--window-size=1200,1500",
    "--force-device-scale-factor=1",
    "--virtual-time-budget=3000",
    f"--screenshot={out_png}",
    f"file:///{html_path.replace(os.sep, '/')}"
]
subprocess.run(cmd, check=True)

# Create exact 360x450 mobile-screen scale check
im = Image.open(out_png)
im_mob = im.resize((360, 450), Image.Resampling.LANCZOS)
im_mob.save(mobile_png)
print("Rendered full (1200x1500) and mobile check (360x450)!")
