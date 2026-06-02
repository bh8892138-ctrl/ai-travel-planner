// ========== DATABASE ==========
const destinationsDB = {
  "باريس": {
    name: "باريس", country: "فرنسا", img: "assets/paris.jpg",
    gallery: ["assets/paris1.jpg", "assets/paris2.jpg", "assets/paris3.jpg"],
    hotels: { luxury: "🇫🇷 Ritz Paris", adventure: "Hôtel des Grands Boulevards", romantic: "Ritz Paris", budget: "Generator Paris", family: "Novotel Paris Centre" },
    activities: { luxury: ["جولة هليكوبتر", "عشاء في برج إيفل"], adventure: ["تسلق برج مونبارناس", "ركوب الدراجات"], romantic: ["نهر السين بقارب", "عشاء رومانسي"], budget: ["المشي", "متاحف مجانية"], family: ["ديزني لاند", "حديقة الحيوان"] }
  },
  "دبي": {
    name: "دبي", country: "الإمارات", img: "assets/dubai.jpg",
    gallery: ["assets/dubai1.jpg", "assets/dubai2.jpg", "assets/dubai3.jpg"],
    hotels: { luxury: "🌆 Burj Al Arab", adventure: "Rove Downtown", romantic: "Atlantis The Palm", budget: "Al Khoory Inn", family: "Lapita Hotel" },
    activities: { luxury: ["سفاري خاص", "تسوق في دبي مول"], adventure: ["القفز بالمظلة", "التزحلق في Ski Dubai"], romantic: ["عشاء عائم", "جولة شمس الغروب"], budget: ["الأسواق التقليدية", "شاطئ جميرا"], family: ["IMG Worlds", "أكواريوم دبي"] }
  },
  "اسطنبول": {
    name: "اسطنبول", country: "تركيا", img: "assets/istanbul.jpg",
    gallery: ["assets/istanbul1.jpg", "assets/istanbul2.jpg", "assets/istanbul3.jpg"],
    hotels: { luxury: "🏰 Çırağan Palace", adventure: "Cheers Hostel", romantic: "Four Seasons Bosphorus", budget: "Hanchi Hostel", family: "Hilton Istanbul" },
    activities: { luxury: ["يخت خاص", "جولة VIP"], adventure: ["ركوب الدراجات", "رحلات المشي"], romantic: ["عشاء مع أفق المدينة", "حمام تركي"], budget: ["مشى في الاستقلال", "فلافل"], family: ["مدينة الملاهي", "أكواريم"] }
  },
  "طوكيو": {
    name: "طوكيو", country: "اليابان", img: "assets/tokyo.jpg",
    gallery: ["assets/tokyo1.jpg", "assets/tokyo2.jpg", "assets/tokyo3.jpg"],
    hotels: { luxury: "🗼 Aman Tokyo", adventure: "Capsule Hotel", romantic: "Palace Hotel Tokyo", budget: "K's House Tokyo", family: "Hyatt Regency" },
    activities: { luxury: ["جولة سيارة خاصة", "تذوق السوشي"], adventure: ["أكيهابارا", "تسلق جبل"], romantic: ["حديقة شينجوكو", "عشاء في الأبراج"], budget: ["أسواق هاراجوكو", "معابد أساكوسا"], family: ["ديزني لاند", "متحف ميازاكي"] }
  }
};

// Mock Weather Data (بدون API Key)
const weatherData = {
  "باريس": { temp: 22, humidity: 65, wind: 12, condition: "☀️" },
  "دبي": { temp: 38, humidity: 40, wind: 8, condition: "☀️" },
  "اسطنبول": { temp: 25, humidity: 60, wind: 15, condition: "⛅" },
  "طوكيو": { temp: 28, humidity: 70, wind: 10, condition: "🌧️" }
};

// ========== GLOBAL STATE ==========
let bookings = JSON.parse(localStorage.getItem("ai_travel_bookings") || "[]");
let favorites = JSON.parse(localStorage.getItem("travel_favorites") || "[]");
let currentTheme = localStorage.getItem("theme") || "dark";
let currentTripData = null;

// ========== BOOKINGS FUNCTIONS ==========
function saveBookings() { localStorage.setItem("ai_travel_bookings", JSON.stringify(bookings)); }
function saveFavorites() { localStorage.setItem("travel_favorites", JSON.stringify(favorites)); }

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast-notification";
  toast.innerText = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function toggleFavorite(destName) {
  if (favorites.includes(destName)) {
    favorites = favorites.filter(f => f !== destName);
    showToast(`❌ تم إزالة ${destName} من المفضلة`);
  } else {
    favorites.push(destName);
    showToast(`❤️ تم إضافة ${destName} إلى المفضلة`);
  }
  saveFavorites();
  renderFavorites();
  updateFavoriteButtons();
}

function isFavorite(destName) { return favorites.includes(destName); }

function updateFavoriteButtons() {
  document.querySelectorAll(".favorite-btn").forEach(btn => {
    const destName = btn.getAttribute("data-dest");
    if (destName && isFavorite(destName)) {
      btn.classList.add("active");
      btn.innerHTML = "❤️ تمت الإضافة";
    } else if (destName) {
      btn.classList.remove("active");
      btn.innerHTML = "🤍 إضافة للمفضلة";
    }
  });
}

function renderFavorites() {
  const section = document.getElementById("favoritesSection");
  const container = document.getElementById("favoritesList");
  if (!section || !container) return;
  if (favorites.length === 0) { section.style.display = "none"; return; }
  section.style.display = "block";
  container.innerHTML = favorites.map(dest => `
    <div class="booking-card">
      <strong>✈️ ${dest}</strong>
      <button class="favorite-btn" style="margin-top:10px; width:100%;" onclick="generateForDestination('${dest}')">📅 خطط رحلة</button>
    </div>
  `).join('');
}

function generateForDestination(destName) {
  const dest = destinationsDB[destName];
  if (dest) {
    document.getElementById("budget").value = 2200;
    document.getElementById("days").value = 5;
    generatePlanForDestination(dest);
  }
}

function deleteBooking(id) {
  if (confirm("هل أنت متأكد من حذف هذا الحجز؟")) {
    bookings = bookings.filter(b => b.id !== id);
    saveBookings();
    renderBookings();
    showToast("🗑️ تم حذف الحجز");
  }
}

function renderBookings() {
  const section = document.getElementById("bookingsSection");
  const container = document.getElementById("bookingsList");
  const statsDiv = document.getElementById("bookingStats");
  if (!section || !container) return;
  if (bookings.length === 0) { section.style.display = "none"; return; }
  section.style.display = "block";
  const totalTrips = bookings.length;
  const totalCost = bookings.reduce((sum, b) => sum + b.cost, 0);
  if (statsDiv) {
    statsDiv.innerHTML = `
      <div class="stat-card"><div>${totalTrips}</div><div>إجمالي الرحلات</div></div>
      <div class="stat-card"><div>$${totalCost}</div><div>إجمالي التكلفة</div></div>
      <div class="stat-card"><div>${favorites.length}</div><div>المفضلة</div></div>
    `;
  }
  container.innerHTML = bookings.map(b => `
    <div class="booking-card">
      <strong>✈️ ${b.destination}</strong><br>💰 $${b.cost}<br>📅 ${b.date}
      <button onclick="deleteBooking(${b.id})" style="margin-top:10px; width:100%; background:#ef4444; border:none; padding:8px; border-radius:12px; color:white; cursor:pointer;">🗑️ حذف</button>
    </div>
  `).join('');
}

function bookTrip(destinationName, cost) {
  bookings.push({ id: Date.now(), destination: destinationName, cost: cost, date: new Date().toLocaleDateString('ar-EG') });
  saveBookings();
  renderBookings();
  showToast(`✅ تم حجز رحلتك إلى ${destinationName} بنجاح! 💰 $${cost}`);
}

// ========== SEARCH DESTINATION ==========
function searchDestinations() {
  const searchTerm = document.getElementById("searchInput").value.trim().toLowerCase();
  const resultsDiv = document.getElementById("searchResults");
  if (!searchTerm) { resultsDiv.style.display = "none"; return; }
  const matches = Object.keys(destinationsDB).filter(key => key.toLowerCase().includes(searchTerm));
  if (matches.length === 0) {
    resultsDiv.style.display = "block";
    resultsDiv.innerHTML = `<div class="empty-state"><i class="fas fa-search"></i><p>لا توجد نتائج لـ "${searchTerm}"</p><p>هل تقصد باريس، دبي، اسطنبول، طوكيو؟</p></div>`;
    return;
  }
  resultsDiv.style.display = "block";
  resultsDiv.innerHTML = `<div class="stats-container">${matches.map(key => `
    <div class="stat-card" style="cursor:pointer;" onclick="generateForDestination('${key}')">
      <div>📍 ${key}</div>
      <div style="font-size:0.7rem;">انقر للتخطيط</div>
    </div>
  `).join('')}</div>`;
}

// ========== WEATHER (Mock) ==========
function getWeather(city) {
  const data = weatherData[city];
  if (data) {
    return `<i class="fas fa-sun"></i> ${data.temp}°C <i class="fas fa-tint"></i> ${data.humidity}% <i class="fas fa-wind"></i> ${data.wind} km/h ${data.condition}`;
  }
  return `<i class="fas fa-cloud-sun"></i> معلومات الطقس غير متاحة`;
}

// ========== PDF EXPORT ==========
function exportCurrentPDF() {
  if (!currentTripData) { showToast("⚠️ لا توجد رحلة حالياً"); return; }
  const { dest, itinerary, hotel, cost, days } = currentTripData;
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.setFont("helvetica");
  doc.setFontSize(22);
  doc.text(`Trip Plan: ${dest.name}`, 20, 20);
  doc.setFontSize(12);
  doc.text(`Destination: ${dest.name}, ${dest.country}`, 20, 40);
  doc.text(`Duration: ${days} days`, 20, 50);
  doc.text(`Estimated Cost: $${cost}`, 20, 60);
  doc.text(`Hotel: ${hotel}`, 20, 70);
  doc.setFontSize(14);
  doc.text("Itinerary:", 20, 90);
  let y = 100;
  itinerary.forEach((item, idx) => {
    if (y > 270) { doc.addPage(); y = 20; }
    doc.text(`${idx + 1}. ${item}`, 20, y);
    y += 8;
  });
  doc.save(`Trip_Plan_${dest.name}.pdf`);
  showToast("📄 تم تحميل PDF بنجاح");
}

// ========== AI FUNCTIONS (بدون Random) ==========
function calculateMatchScore(dest, budget, tripType, userInput) {
  let score = 0, breakdown = {};
  if (tripType === "luxury" && budget > 2000) { score += 40; breakdown.budget = 40; }
  else if (tripType === "budget" && budget < 1200) { score += 40; breakdown.budget = 40; }
  else if (budget >= 1200 && budget <= 2000) { score += 25; breakdown.budget = 25; }
  else { score += 15; breakdown.budget = 15; }
  if (dest.activities[tripType]) { score += 30; breakdown.activities = 30; }
  else { score += 15; breakdown.activities = 15; }
  if (userInput && (dest.name.includes(userInput) || userInput.includes(dest.name))) { score += 20; breakdown.preference = 20; }
  else { breakdown.preference = 0; }
  if (tripType === "luxury" && (dest.name === "دبي" || dest.name === "باريس")) { score += 10; breakdown.luxury = 10; }
  else if (tripType === "adventure" && dest.name === "طوكيو") { score += 10; breakdown.adventure = 10; }
  else { breakdown.luxury = 0; }
  return { score: Math.min(score, 100), breakdown };
}

function getBestDestination(budget, tripType, userInput) {
  let best = Object.keys(destinationsDB)[0], highest = -Infinity;
  for (let k of Object.keys(destinationsDB)) {
    let s = 0;
    if (tripType === "luxury" && budget > 2000 && (k === "دبي" || k === "باريس")) s += 40;
    else if (tripType === "budget" && budget < 1200 && k === "اسطنبول") s += 40;
    else if (tripType === "adventure" && k === "طوكيو") s += 30;
    else if (tripType === "romantic" && k === "باريس") s += 30;
    else s += 20;
    if (userInput && (destinationsDB[k].name.includes(userInput))) s += 25;
    if (s > highest) { highest = s; best = k; }
  }
  return best;
}

function generateItinerary(dest, tripType, days) {
  const acts = dest.activities[tripType] || dest.activities.luxury;
  let itin = [];
  for (let i = 0; i < days; i++) {
    itin.push(`📅 اليوم ${i+1}: ${acts[i % acts.length]} + ${i % 2 === 0 ? "🍳 فطور" : "🍲 عشاء"}`);
  }
  return itin;
}

function getCostBreakdown(total, days, tripType) {
  let hotel = tripType === "luxury" ? total * 0.5 : tripType === "budget" ? total * 0.3 : total * 0.4;
  let flights = total * 0.3;
  let food = total * 0.1;
  let activities = total * 0.1;
  return { hotel, flights, food, activities };
}

function showSkeleton() {
  document.getElementById("result").style.display = "block";
  document.getElementById("result").innerHTML = `<div class="skeleton-card"><div class="skeleton" style="height:150px; margin-bottom:15px;"></div><div class="skeleton" style="height:20px; width:60%; margin-bottom:10px;"></div><div class="skeleton" style="height:15px; width:80%;"></div></div>`;
}

function generatePlanForDestination(dest) {
  const budget = parseFloat(document.getElementById("budget").value);
  const tripType = document.getElementById("type").value;
  const days = parseInt(document.getElementById("days").value);
  generatePlanWithDest(dest, budget, tripType, days, "");
}

async function generatePlan() {
  const budget = parseFloat(document.getElementById("budget").value);
  const tripType = document.getElementById("type").value;
  const days = parseInt(document.getElementById("days").value);
  const userInput = document.getElementById("destination")?.value || "";
  if (isNaN(budget) || budget <= 0 || isNaN(days) || days < 1) {
    showToast("⚠️ من فضلك أدخل ميزانية وعدد أيام صحيحة");
    return;
  }
  showSkeleton();
  await new Promise(r => setTimeout(r, 500));
  const bestKey = getBestDestination(budget, tripType, userInput);
  const dest = destinationsDB[bestKey];
  generatePlanWithDest(dest, budget, tripType, days, userInput);
}

async function generatePlanWithDest(dest, budget, tripType, days, userInput) {
  // حساب التكلفة اليومية الصحيحة
  const dailyCost = budget / 5;
  const estimatedCost = Math.min(budget, Math.floor(dailyCost * days * 0.85));
  const itinerary = generateItinerary(dest, tripType, days);
  const matchScore = calculateMatchScore(dest, budget, tripType, userInput);
  const breakdown = getCostBreakdown(estimatedCost, days, tripType);
  
  // Save current trip for PDF export
  currentTripData = { dest, itinerary, hotel: dest.hotels[tripType] || dest.hotels.luxury, cost: estimatedCost, days };
  
  document.getElementById("result").innerHTML = `
    <div class="destination-header">
      <div class="destination-title">
        <h2>✨ ${dest.name}, ${dest.country}</h2>
        <p>${dest.desc}</p>
        <div class="weather-info">${getWeather(dest.name)}</div>
      </div>
    </div>
    <div class="match-score">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div><span style="font-size:0.8rem;">AI Match Score</span><div style="font-size:2rem; font-weight:800; color:var(--primary);">${matchScore.score}%</div></div>
        <div style="flex:1;">
          <div class="match-bar"><div class="match-fill" style="width:${matchScore.score}%"></div></div>
          <div class="breakdown">
            <span>💰 Budget ${matchScore.breakdown.budget || 0}%</span>
            <span>🎯 Activities ${matchScore.breakdown.activities || 0}%</span>
            <span>⭐ Preference ${matchScore.breakdown.preference || 0}%</span>
          </div>
        </div>
      </div>
    </div>
    <div class="budget-progress">
      <div style="display:flex; justify-content:space-between;"><span>الميزانية المستخدمة</span><span>$${estimatedCost} / $${budget}</span></div>
      <div class="match-bar"><div class="match-fill" style="width:${(estimatedCost/budget)*100}%"></div></div>
    </div>
    <div class="cost-breakdown">
      <strong>💰 تفصيل التكلفة</strong>
      <div style="display:flex; justify-content:space-between; margin-top:10px;"><span>🏨 فندق</span><span>$${Math.round(breakdown.hotel)}</span></div>
      <div style="display:flex; justify-content:space-between;"><span>✈️ طيران</span><span>$${Math.round(breakdown.flights)}</span></div>
      <div style="display:flex; justify-content:space-between;"><span>🍽️ طعام</span><span>$${Math.round(breakdown.food)}</span></div>
      <div style="display:flex; justify-content:space-between;"><span>🎟️ أنشطة</span><span>$${Math.round(breakdown.activities)}</span></div>
      <hr><div style="display:flex; justify-content:space-between;"><strong>الإجمالي</strong><strong>$${estimatedCost}</strong></div>
    </div>
    <div class="hotel-suggest"><i class="fas fa-hotel"></i> <strong>🏨 إقامة مقترحة:</strong> ${dest.hotels[tripType] || dest.hotels.luxury}</div>
    <div class="itinerary-list">${itinerary.map(i => `<div class="itinerary-item">📌 ${i}</div>`).join('')}</div>
    <div class="tips-card"><i class="fas fa-lightbulb"></i> <strong>💡 نشاطات مميزة:</strong> ${dest.activities[tripType]?.slice(0,2).join(" • ") || "جولات سياحية ممتعة"}</div>
    <div class="book-action">
      <button class="favorite-btn" data-dest="${dest.name}" onclick="toggleFavorite('${dest.name}')">${isFavorite(dest.name) ? '❤️ تمت الإضافة' : '🤍 إضافة للمفضلة'}</button>
      <button class="book-now-btn" onclick="bookTrip('${dest.name}', ${estimatedCost})">📅 احجز هذه الرحلة الآن</button>
      <button class="favorite-btn" onclick="exportCurrentPDF()">📄 تحميل PDF</button>
    </div>
  `;
  updateFavoriteButtons();
}

// ========== THEME TOGGLE ==========
function applyTheme() {
  if (currentTheme === "light") document.body.classList.add("light");
  else document.body.classList.remove("light");
  document.getElementById("themeToggle").innerHTML = currentTheme === "light" ? "☀️" : "🌙";
}

// ========== SEARCH EVENT ==========
document.getElementById("searchInput").addEventListener("input", searchDestinations);

// ========== INIT ==========
document.getElementById("generateBtn").addEventListener("click", generatePlan);
document.getElementById("themeToggle").addEventListener("click", () => {
  currentTheme = currentTheme === "light" ? "dark" : "light";
  localStorage.setItem("theme", currentTheme);
  applyTheme();
});
applyTheme();
renderBookings();
renderFavorites();

// Make functions global
window.bookTrip = bookTrip;
window.toggleFavorite = toggleFavorite;
window.exportCurrentPDF = exportCurrentPDF;
window.deleteBooking = deleteBooking;
window.generateForDestination = generateForDestination;