/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "registerSW.js",
    "revision": "402b66900e731ca748771b6fc5e7a068"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "93bf140e650717c33224c1d991bfd96c"
  }, {
    "url": "pwa-512x512.png",
    "revision": "866efdc4d437488ae5252a7c9887ea73"
  }, {
    "url": "pwa-192x192.png",
    "revision": "7a3e7b1903c9a0a48993097b9440a642"
  }, {
    "url": "index.html",
    "revision": "413ac6a1a1c135644ce3efb75fdd4e29"
  }, {
    "url": "icon.svg",
    "revision": "f4157da3bb587b401b94a3e6566bae6d"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "21cd04d069b7bce3e41ab97e5a23c76e"
  }, {
    "url": "src/assets/images/product_tea_sugar_1796697858330.jpg",
    "revision": "6ef5b2b6dd93206da672c31d5dfa2481"
  }, {
    "url": "src/assets/images/product_spices_masala_1796697858085.jpg",
    "revision": "3c3193f34afc7603f1f55e9ebb20852e"
  }, {
    "url": "src/assets/images/product_pulses_dal_1796697858639.jpg",
    "revision": "836cb468774e6ec3603f5a33115e557e"
  }, {
    "url": "src/assets/images/product_mustard_oil_1796697858418.jpg",
    "revision": "f70b2f0b4bbaf71b3fdf785eac1e26a4"
  }, {
    "url": "src/assets/images/product_atta_rice_1796697858081.jpg",
    "revision": "488b2a1e91a8795d9339218bf41a3614"
  }, {
    "url": "src/assets/images/hero_kirana_store_1796697857569.jpg",
    "revision": "a583b9d24af723963bdd47bb989e884d"
  }, {
    "url": "assets/index-BxrJ19lq.css",
    "revision": null
  }, {
    "url": "assets/index-BDJY1rJZ.js",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "21cd04d069b7bce3e41ab97e5a23c76e"
  }, {
    "url": "icon.svg",
    "revision": "f4157da3bb587b401b94a3e6566bae6d"
  }, {
    "url": "pwa-192x192.png",
    "revision": "7a3e7b1903c9a0a48993097b9440a642"
  }, {
    "url": "pwa-512x512.png",
    "revision": "866efdc4d437488ae5252a7c9887ea73"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "93bf140e650717c33224c1d991bfd96c"
  }, {
    "url": "manifest.webmanifest",
    "revision": "609220b81112fcc4bf424253eee37ac4"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
