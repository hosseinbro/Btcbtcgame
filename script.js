let coins = 100;
let lastPrice = null;
let chart;
let prices = [];

// گرفتن قیمت از API
async function fetchPrice() {
  try {
    const res = await fetch("https://api.coindesk.com/v1/bpi/currentprice/USD.json");
    const data = await res.json();
    const price = parseFloat(data.bpi.USD.rate.replace(",", ""));
    document.getElementById("price").innerText = `قیمت لحظه‌ای: $${price}`;

    updateChart(price);

    if (lastPrice === null) {
      lastPrice = price;
    }

    return price;
  } catch (err) {
    console.error("خطا در گرفتن قیمت:", err);
    return lastPrice;
  }
}

// بروزرسانی نمودار
function updateChart(price) {
  if (!chart) {
    const ctx = document.getElementById("chart").getContext("2d");
    chart = new Chart(ctx, {
      type: "line",
      data: {
        labels: [],
        datasets: [{
          label: "قیمت بیت‌کوین",
          data: [],
          borderColor: "#38bdf8",
          borderWidth: 2,
          fill: false,
        }]
      },
      options: {
        responsive: true,
        scales: {
          x: { display: false }
        }
      }
    });
  }

  prices.push(price);
  chart.data.labels.push("");
  chart.data.datasets[0].data.push(price);

  if (prices.length > 20) {
    prices.shift();
    chart.data.labels.shift();
    chart.data.datasets[0].data.shift();
  }

  chart.update();
}

// ثبت پیش‌بینی
async function makePrediction(direction) {
  const currentPrice = await fetchPrice();
  let result = "";

  if ((direction === "up" && currentPrice > lastPrice) ||
      (direction === "down" && currentPrice < lastPrice)) {
    coins *= 2;
    result = "✅ پیش‌بینی درست! سکه‌هات دو برابر شد!";
  } else {
    coins = 0;
    result = "❌ اشتباه کردی! همه‌ی سکه‌ها صفر شد.";
  }

  document.getElementById("coins").innerText = `💰 سکه‌ها: ${coins}`;
  document.getElementById("result").innerText = result;
  lastPrice = currentPrice;
}

document.getElementById("up").addEventListener("click", () => makePrediction("up"));
document.getElementById("down").addEventListener("click", () => makePrediction("down"));

// هر ۳۰ ثانیه بروزرسانی
fetchPrice();
setInterval(fetchPrice, 30000);