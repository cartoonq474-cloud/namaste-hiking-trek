// Hero Section Multi-Video Background Crossfade Controller
// Seamlessly cycles through Clips 1 -> 5 in an infinite loop with mobile-optimized streams

(function () {
  function setupHeroVideo() {
    const video1 = document.getElementById('hero-bg-video-1');
    const video2 = document.getElementById('hero-bg-video-2');

    if (!video1 || !video2) return;

    // Respect user reduced-motion preference & Save-Data / ultra-slow 2G connections
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const isSaveData =
      conn &&
      (conn.saveData || conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g');

    if (prefersReducedMotion || isSaveData) {
      [video1, video2].forEach(v => {
        v.removeAttribute('src');
        v.preload = 'none';
      });
      return;
    }

    const isMobileViewport =
      window.innerWidth < 768 ||
      (window.matchMedia && window.matchMedia('(max-width: 767px)').matches);
    const isMediumConnection = conn && conn.effectiveType === '3g';
    const useMobileStreams = isMobileViewport || isMediumConnection;

    const desktopPlaylist = [
      'video/desktop/clip-1.mp4',
      'video/desktop/clip-2.mp4',
      'video/desktop/clip-3.mp4',
      'video/desktop/clip-4.mp4',
      'video/desktop/clip-5.mp4'
    ];

    const mobilePlaylist = [
      'video/mobile/clip-1.mp4',
      'video/mobile/clip-2.mp4',
      'video/mobile/clip-3.mp4',
      'video/mobile/clip-4.mp4',
      'video/mobile/clip-5.mp4'
    ];

    const playlist = useMobileStreams ? mobilePlaylist : desktopPlaylist;

    let currentIndex = 0;
    let activeVideo = video1;
    let nextVideo = video2;
    let isTransitioning = false;
    let transitionLockTimer = null;
    let nextPreloaded = false;
    const CROSSFADE_SEC = 1.2;

    // Initialize attributes for reliable mobile & desktop muted inline autoplay
    [video1, video2].forEach(v => {
      v.defaultMuted = true;
      v.muted = true;
      v.playsInline = true;
      v.autoplay = true;
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      v.setAttribute('webkit-playsinline', '');
    });

    function bindInteractionResume() {
      const resume = () => {
        if (activeVideo && activeVideo.paused && !document.hidden) {
          activeVideo.muted = true;
          activeVideo.play().catch(() => {});
        }
        document.removeEventListener('pointerdown', resume);
        document.removeEventListener('touchstart', resume);
        document.removeEventListener('click', resume);
      };
      document.addEventListener('pointerdown', resume, { once: true, passive: true });
      document.addEventListener('touchstart', resume, { once: true, passive: true });
      document.addEventListener('click', resume, { once: true });
    }

    function safePlay(video, onSuccess, onBlocked) {
      video.muted = true;
      const p = video.play();
      if (p !== undefined) {
        p.then(() => {
          if (onSuccess) onSuccess();
        }).catch(() => {
          bindInteractionResume();
          if (onBlocked) onBlocked();
        });
      } else if (onSuccess) {
        onSuccess();
      }
    }

    function preloadNextClip() {
      if (nextPreloaded) return;
      nextPreloaded = true;
      const nextIdx = (currentIndex + 1) % playlist.length;
      nextVideo.preload = useMobileStreams ? 'metadata' : 'auto';
      nextVideo.src = playlist[nextIdx];
      nextVideo.load();
    }

    // Set initial source immediately for video-only hero background
    const alreadyStarted =
      video1.dataset.heroBootstrapped === '1' &&
      video1.getAttribute('src') === playlist[0];

    video1.classList.add('active');
    video2.classList.remove('active');

    if (!alreadyStarted) {
      video1.preload = 'auto';
      video1.src = playlist[0];
      video1.load();
    }

    // Clear the static Frame 0 fallback once Clip 1 is actively playing
    // so subsequent clip crossfades never ghost Frame 0 underneath.
    const heroSection = video1.closest('.hero-container-light');
    let heroMarkedReady = false;
    function markHeroVideoReady() {
      if (heroMarkedReady) return;
      heroMarkedReady = true;
      video1.removeAttribute('poster');
      if (heroSection) heroSection.classList.add('hero-video-ready');
    }

    // Wait for clip 1 to begin playing before queueing clip 2 on both desktop and mobile
    if (!video1.paused && video1.readyState >= 3) {
      markHeroVideoReady();
      preloadNextClip();
    } else {
      video1.addEventListener('playing', markHeroVideoReady, { once: true });
      video1.addEventListener('playing', preloadNextClip, { once: true });
      setTimeout(preloadNextClip, 3500);
    }

    if (video1.paused) {
      safePlay(video1);
    }

    function transitionToNext() {
      if (isTransitioning || document.hidden) return;
      isTransitioning = true;

      if (!nextPreloaded || !nextVideo.getAttribute('src')) {
        preloadNextClip();
      }

      const upcomingIndex = (currentIndex + 1) % playlist.length;
      const upcomingVideo = nextVideo;
      const outgoingVideo = activeVideo;

      const completeSwap = () => {
        currentIndex = upcomingIndex;

        // Perform the visual crossfade
        upcomingVideo.classList.add('active');
        outgoingVideo.classList.remove('active');

        // Swap active and next references
        activeVideo = upcomingVideo;
        nextVideo = outgoingVideo;

        clearTimeout(transitionLockTimer);
        transitionLockTimer = setTimeout(() => {
          try {
            outgoingVideo.pause();
            outgoingVideo.currentTime = 0;
          } catch (e) {}

          const nextPreloadIdx = (currentIndex + 1) % playlist.length;
          outgoingVideo.preload = useMobileStreams ? 'metadata' : 'auto';
          outgoingVideo.src = playlist[nextPreloadIdx];
          outgoingVideo.load();
          isTransitioning = false;
        }, (CROSSFADE_SEC * 1000) + 150);
      };

      safePlay(upcomingVideo, completeSwap, () => {
        // Keep outgoingVideo visible if autoplay was blocked (e.g. iOS Low Power Mode)
        isTransitioning = false;
      });
    }

    function handleTimeUpdate(e) {
      const v = e.target;
      if (v !== activeVideo || isTransitioning) return;

      if (v.duration && v.duration > 0 && (v.duration - v.currentTime <= CROSSFADE_SEC)) {
        transitionToNext();
      }
    }

    function handleEnded(e) {
      if (e.target === activeVideo) {
        transitionToNext();
      }
    }

    // Attach listeners to both slots
    [video1, video2].forEach(v => {
      v.addEventListener('timeupdate', handleTimeUpdate);
      v.addEventListener('ended', handleEnded);
      v.addEventListener('error', (e) => {
        console.warn('Video slot warning, transitioning:', e);
        if (v === activeVideo) {
          isTransitioning = false;
          setTimeout(transitionToNext, 500);
        }
      });
    });

    // Pause when tab/app is backgrounded, resume when visible again
    document.addEventListener('visibilitychange', () => {
      if (!activeVideo) return;
      if (document.hidden) {
        try { activeVideo.pause(); } catch (e) {}
      } else if (activeVideo.paused) {
        safePlay(activeVideo);
      }
    });

    // Failsafe Watchdog: checks every 1.5 seconds so video never freezes
    let lastTime = 0;
    let stallCount = 0;
    setInterval(() => {
      if (!activeVideo || isTransitioning || document.hidden) return;

      if (activeVideo.paused) {
        safePlay(activeVideo);
        return;
      }

      if (activeVideo.duration && activeVideo.duration > 0) {
        if (activeVideo.currentTime >= activeVideo.duration - 0.5) {
          transitionToNext();
          return;
        }
      }

      if (Math.abs(activeVideo.currentTime - lastTime) < 0.1) {
        stallCount++;
        // Allow up to ~9s before skipping to accommodate mobile buffering
        if (stallCount >= 6) {
          stallCount = 0;
          transitionToNext();
        }
      } else {
        stallCount = 0;
      }
      lastTime = activeVideo.currentTime;
    }, 1500);
  }

  function initHeroVideo() {
    if (document.getElementById('hero-bg-video-1') && document.getElementById('hero-bg-video-2')) {
      setupHeroVideo();
    } else {
      document.addEventListener('DOMContentLoaded', setupHeroVideo, { once: true });
    }
  }

  initHeroVideo();
})();
