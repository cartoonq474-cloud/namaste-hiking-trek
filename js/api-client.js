/**
 * Namaste Hiking Trek — Lightweight Public API Client
 * Uses same-origin /api proxy on local dev server (serve-public.mjs) or
 * configured <meta name="nht-api-base"> / window.NHT_API_BASE_URL in production.
 */
(function (global) {
  'use strict';

  function resolveApiBase() {
    if (typeof global.NHT_API_BASE_URL === 'string' && global.NHT_API_BASE_URL.trim()) {
      return global.NHT_API_BASE_URL.trim().replace(/\/+$/, '');
    }
    var meta = document.querySelector('meta[name="nht-api-base"]');
    if (meta && meta.content && meta.content.trim()) {
      return meta.content.trim().replace(/\/+$/, '');
    }
    var host = global.location && global.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return '';
    }
    return 'https://api.namastehikingtrek.com';
  }

  async function request(path, options) {
    var base = resolveApiBase();
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timeoutId = controller
      ? setTimeout(function () {
          controller.abort();
        }, 15000)
      : null;

    try {
      var res = await fetch(base + path, {
        method: (options && options.method) || 'GET',
        headers: Object.assign({ Accept: 'application/json' }, (options && options.headers) || {}),
        body: options && options.body !== undefined ? JSON.stringify(options.body) : undefined,
        cache: options && options.cache ? options.cache : undefined,
        signal: controller ? controller.signal : undefined,
      });
      if (!res.ok) {
        throw new Error('HTTP ' + res.status);
      }
      return await res.json();
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  }

  function toQuery(params) {
    if (!params) return '';
    var sp = new URLSearchParams();
    Object.keys(params).forEach(function (key) {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        sp.set(key, String(params[key]));
      }
    });
    var qs = sp.toString();
    return qs ? '?' + qs : '';
  }

  global.NhtApi = {
    getTreks: function (params) {
      return request('/api/v1/treks' + toQuery(params));
    },
    getTrekBySlug: function (slug) {
      return request('/api/v1/treks/' + encodeURIComponent(slug));
    },
    getTours: function (params) {
      return request('/api/v1/tours' + toQuery(params));
    },
    getTourBySlug: function (slug) {
      return request('/api/v1/tours/' + encodeURIComponent(slug));
    },
    getDepartures: function (params) {
      return request('/api/v1/departures' + toQuery(params), { cache: 'no-store' });
    },
    getDestinations: function (params) {
      return request('/api/v1/destinations' + toQuery(params));
    },
    getDestinationBySlug: function (slug) {
      return request('/api/v1/destinations/' + encodeURIComponent(slug));
    },
    getBlogs: function (params) {
      return request('/api/v1/blogs' + toQuery(params));
    },
    getBlogBySlug: function (slug) {
      return request('/api/v1/blogs/' + encodeURIComponent(slug));
    },
    getPageBySlug: function (slug) {
      return request('/api/v1/pages/' + encodeURIComponent(slug));
    },
    getFaqs: function (params) {
      return request('/api/v1/faqs' + toQuery(params));
    },
    getTestimonials: function (params) {
      return request('/api/v1/testimonials' + toQuery(params));
    },
    getSiteConfig: function () {
      return request('/api/v1/site-config');
    },
  };
})(window);
