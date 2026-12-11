// Activity Packages Category Switcher with Clean Card Design & Image Hover Overlay
document.addEventListener('DOMContentLoaded', () => {
  const categoryBtns = document.querySelectorAll('.act-category-btn');
  const packagesContainer = document.getElementById('act-packages-grid');
  const progressDots = document.querySelectorAll('.act-progress-dot');

  if (!categoryBtns.length || !packagesContainer) return;

  const activityData = {
    trekking: [
      {
        image: "images/treks/everest-base-camp/everest-base-camp-trekkers-team-circle-02.jpg",
        duration: "16 DAYS",
        tags: ["CLASSIC", "HIGH ALTITUDE", "TEAHOUSE"],
        name: "Everest Base Camp Trek",
        url: "treks/everest-base-camp-trek/",
        region: "Khumbu Region, Nepal",
        altitude: "5545 m",
        difficulty: "challenging",
        summary: "Trek to the foot of Mt. Everest through Sherpa villages, Tengboche Monastery, and Kala Patthar viewpoint.",
        price: "$1,345",
        reviews: 142
      },
      {
        image: "images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekking-group-tilicho-lake-11.jpg",
        duration: "16 DAYS",
        tags: ["SCENIC", "PASS CROSSING", "LODGE"],
        name: "Annapurna Circuit Expedition",
        url: "treks/annapurna-circuit-trek/",
        region: "Annapurna Massif, Nepal",
        altitude: "5416 m",
        difficulty: "moderate",
        summary: "Traverse diverse eco-zones from lush rhododendron forests to the dramatic Thorong La Pass high-altitude desert.",
        price: "$1,160",
        reviews: 118
      },
      {
        image: "images/treks/manaslu-circuit/manaslu-circuit-mountain-sunrise-04.jpg",
        duration: "15 DAYS",
        tags: ["RESTRICTED", "REMOTE", "CULTURE"],
        name: "Manaslu Circuit & Larke Pass",
        url: "treks/manaslu-circuit-trek/",
        region: "Manaslu Conservation Area",
        altitude: "5106 m",
        difficulty: "challenging",
        summary: "Unspoiled Tibetan Buddhist culture around Mt. Manaslu (8,163m) with crossing of snow-bound Larke La Pass.",
        price: "$1,130",
        reviews: 64
      }
    ],
    climbing: [
      {
        image: "images/treks/everest-base-camp/everest-base-camp-island-peak-view-dingboche-32.jpg",
        duration: "20 DAYS",
        tags: ["GLACIER", "SUMMIT", "TECHNICAL"],
        name: "Island Peak Climbing (6,189m)",
        url: "peak-climbing-nepal/",
        region: "Imja Valley, Everest Region",
        altitude: "6189 m",
        difficulty: "strenuous",
        summary: "Combine Everest Base Camp trekking with a thrilling 6,000m+ Himalayan summit climb using crampons and fixed ropes.",
        price: "$2,420",
        reviews: 112
      },
      {
        image: "images/treks/mera-peak/mera-peak-climbers-summit-banner-05.jpg",
        duration: "18 DAYS",
        tags: ["TREKKING PEAK", "HIGH PASS", "EXPEDITION"],
        name: "Mera Peak Expedition (6,476m)",
        url: "treks/mera-peak-climbing/",
        region: "Hinku Valley, Nepal",
        altitude: "6476 m",
        difficulty: "challenging",
        summary: "Nepal's highest non-technical trekking peak offering panoramic summit views of 5 of the world's 14 8,000m peaks.",
        price: "$2,280",
        reviews: 74
      },
      {
        image: "images/treks/everest-base-camp/everest-base-camp-trail-to-lobuche-22.jpg",
        duration: "21 DAYS",
        tags: ["EVEREST REGION", "ICE CLIMB", "ALPINE"],
        name: "Lobuche East Peak (6,119m)",
        url: "peak-climbing-nepal/",
        region: "Khumbu Valley, Nepal",
        altitude: "6119 m",
        difficulty: "strenuous",
        summary: "Technical alpine ridge climbing overlooking Everest, Lhotse, Nuptse, and Ama Dablam from the Lobuche High Camp.",
        price: "$2,350",
        reviews: 56
      }
    ],
    tours: [
      {
        image: "images/treks/pikey-peak/pikey-peak-jhapre-stupa-village-03.jpg",
        duration: "7 DAYS",
        tags: ["HERITAGE", "TEMPLE", "EASY"],
        name: "Kathmandu & Pokhara Heritage",
        url: "tour/kathmandu-pokhara-chitwan-tour/",
        region: "Kathmandu & Pokhara Valley",
        altitude: "1400 m",
        difficulty: "easy",
        summary: "Discover UNESCO World Heritage durbar squares, ancient stupas, Fewa Lake boating, and Himalayan sunrise views.",
        price: "$699",
        reviews: 92
      },
      {
        image: "images/treks/pikey-peak/pikey-peak-thupten-chholing-monastery-02.jpg",
        duration: "10 DAYS",
        tags: ["SAFARI", "PILGRIMAGE", "NATURE"],
        name: "Nepal Wildlife & Lumbini Tour",
        url: "tour/lumbini-birthplace-of-buddha-tour/",
        region: "Chitwan & Lumbini, Nepal",
        altitude: "820 m",
        difficulty: "easy",
        summary: "Jungle safari with rhinos & tigers in Chitwan National Park followed by spiritual pilgrimage to Lord Buddha's birthplace.",
        price: "$899",
        reviews: 106
      },
      {
        image: "images/treks/everest-cho-la-pass/everest-cho-la-pass-snowy-trail-stupa-03.jpg",
        duration: "5 DAYS",
        tags: ["CROSS BORDER", "DRAGON KINGDOM", "CULTURE"],
        name: "Bhutan & Nepal Combined Tour",
        url: "nepal-tour-packages/",
        region: "Kathmandu & Paro/Thimphu",
        altitude: "2320 m",
        difficulty: "moderate",
        summary: "Experience Kathmandu's historic temples and fly into Bhutan to hike Tiger's Nest Monastery in the Land of the Thunder Dragon.",
        price: "$1,185",
        reviews: 52
      }
    ],
    hikes: [
      {
        image: "images/treks/pikey-peak/pikey-peak-himalayan-sunrise-01.jpg",
        duration: "1 DAY",
        tags: ["SUNRISE", "VALLEY VIEW", "DAY TRIP"],
        name: "Nagarkot Sunrise & Changunarayan",
        url: "tour/nagarkot-sunrise-bhaktapur-tour/",
        region: "Kathmandu Rim, Nepal",
        altitude: "2175 m",
        difficulty: "easy",
        summary: "Early morning mountain panorama from Nagarkot tower followed by a scenic downhill walk to Nepal's oldest temple.",
        price: "$89",
        reviews: 68
      },
      {
        image: "images/treks/pikey-peak/pikey-peak-ridge-trail-view-05.jpg",
        duration: "1 DAY",
        tags: ["MONASTERY", "RIDGE WALK", "FOREST"],
        name: "Champadevi Ridge & Monastery Trail",
        url: "nepal-tour-packages/",
        region: "Southern Kathmandu Valley",
        altitude: "2280 m",
        difficulty: "moderate",
        summary: "Peaceful forest trail passing Buddhist stupas and pine ridges with panoramic views of Langtang and Ganesh Himal.",
        price: "$79",
        reviews: 34
      },
      {
        image: "images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekking-group-forest-trail-02.jpg",
        duration: "2 DAYS",
        tags: ["NATIONAL PARK", "OVERNIGHT", "FLORA"],
        name: "Shivapuri Peak & Chisapani Hike",
        url: "nepal-tour-packages/",
        region: "Shivapuri National Park",
        altitude: "2732 m",
        difficulty: "moderate",
        summary: "Overnight trek through pristine oak watershed forests to Chisapani for breathtaking Himalayan sunset and sunrise vistas.",
        price: "$169",
        reviews: 46
      }
    ],
    heli: [
      {
        image: "images/treks/everest-base-camp/everest-base-camp-high-mountain-sunrise-13.jpg",
        duration: "1 DAY",
        tags: ["HELI TOUR", "EVEREST", "LUXURY"],
        name: "Everest Base Camp Heli Flyover",
        url: "tour/nepal-luxury-helicopter-tour/",
        region: "Khumbu Valley, Nepal",
        altitude: "5364 m",
        difficulty: "easy",
        summary: "Fly directly over Everest Base Camp & Khumbu Icefall with breakfast landing at Hotel Everest View (3,880m).",
        price: "$1,700",
        reviews: 118
      },
      {
        image: "images/treks/annapurna-base-camp/annapurna-base-camp-trekkers-mountain-viewpoint-05.jpg",
        duration: "1 DAY",
        tags: ["ANNAPURNA", "PANORAMA", "EXPRESS"],
        name: "Annapurna Base Camp Heli Sightseeing",
        url: "tour/nepal-luxury-helicopter-tour/",
        region: "Annapurna Sanctuary",
        altitude: "4130 m",
        difficulty: "easy",
        summary: "Direct morning helicopter shuttle from Pokhara into the heart of the 360-degree Annapurna mountain amphitheater.",
        price: "$1,700",
        reviews: 42
      },
      {
        image: "images/treks/gosaikunda-lake/gosaikunda-lake-trek-mountain-panorama-prayer-flags-09.jpg",
        duration: "1 DAY",
        tags: ["SACRED LAKE", "LANGTANG", "CHARTER"],
        name: "Langtang Gosainkunda Heli Charter",
        url: "tour/nepal-luxury-helicopter-tour/",
        region: "Langtang National Park",
        altitude: "4380 m",
        difficulty: "easy",
        summary: "Scenic flight over Kathmandu Valley landing at sacred alpine Gosainkunda Lake for holy dip and Himalayan photography.",
        price: "$649",
        reviews: 28
      }
    ]
  };

  function renderCategoryPackages(categoryKey) {
    const packages = activityData[categoryKey] || activityData.trekking;
    
    packagesContainer.style.opacity = '0';
    packagesContainer.style.transition = 'opacity 0.2s ease';
    setTimeout(() => {
      packagesContainer.innerHTML = packages.map(pkg => `
        <div class="act-package-card">
          <!-- Top Photo Banner with Floating Duration Badge & Smooth Hover Overlay -->
          <div class="act-card-img-wrapper">
            <a href="${pkg.url}" class="card-link-img" aria-label="${pkg.name}">
              <img src="${pkg.image}" alt="${pkg.name}" class="act-card-img" loading="lazy">
              <div class="act-card-duration-badge">${pkg.duration}</div>

              <!-- Glassmorphism Hover Info Overlay -->
              <div class="act-img-hover-overlay">
                <div class="act-hover-tags">
                  ${pkg.tags.map(t => `<span class="act-hover-tag-pill">${t}</span>`).join('')}
                </div>
                <div class="act-hover-meta">
                  <div class="act-hover-meta-item">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2.5"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                    <span>Max: <strong>${pkg.altitude}</strong></span>
                  </div>
                  <div class="act-hover-meta-item">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                    <span>${pkg.difficulty}</span>
                  </div>
                </div>
                <p class="act-hover-summary">${pkg.summary}</p>
                <div class="act-hover-hint">View Details →</div>
              </div>
            </a>
          </div>

          <!-- Clean Card Body -->
          <div class="act-card-content">
            <div>
              <div class="package-rating-row">
                <span class="stars-gold">★★★★★</span>
                <span class="reviews-count">(${pkg.reviews} Reviews)</span>
              </div>
              <h3 class="act-card-title"><a href="${pkg.url}" class="card-link-title">${pkg.name}</a></h3>
              <div class="act-card-subregion">${pkg.region}</div>
            </div>

            <!-- Bottom Price & Inquire Now Row -->
            <div class="act-card-bottom-row">
              <div class="act-price-box">
                <span class="act-starting-label">Starting From</span>
                <span class="act-price-val">${pkg.price}</span>
              </div>
              <button class="btn-inquire-now open-inquiry-btn" data-trek-title="${pkg.name}" onclick="document.getElementById('inquiry-modal').classList.add('active'); document.body.style.overflow='hidden';">Inquire Now</button>
            </div>
          </div>
        </div>
      `).join('');

      packagesContainer.style.opacity = '1';
    }, 180);
  }

  categoryBtns.forEach((btn, index) => {
    btn.addEventListener('click', () => {
      categoryBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      progressDots.forEach(d => d.classList.remove('active'));
      if (progressDots[index]) progressDots[index].classList.add('active');

      const catKey = btn.getAttribute('data-act-cat');
      renderCategoryPackages(catKey);
    });
  });

  // Initial render
  renderCategoryPackages('trekking');
});
