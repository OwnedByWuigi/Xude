/* -*- Mode: javascript; tab-width: 2; indent-tabs-mode: nil; c-basic-offset: 2 -*- */
/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

pref("general.skins.selectedSkin", "classic/1.0");

// Without an application specific commandline handler with a final fallback to opening
// the main window this is the only platform provided way way to do it.
pref("toolkit.defaultChromeURI", "chrome://example/content/");

pref("browser.hiddenWindowChromeURL", "chrome://example/content/hiddenWindow.xul");

pref("app.update.enabled", false);
pref("app.update.auto", false);
pref("app.update.silent", false);
pref("app.update.url", "about:blank");
pref("app.update.url.manual", "about:blank");
pref("app.update.url.details", "about:blank");
pref("app.update.log", false);
pref("app.update.backgroundMaxErrors", 10);
pref("app.update.cert.requireBuiltIn", false);
pref("app.update.cert.checkAttributes", true);
pref("app.update.cert.maxErrors", 5);
pref("app.update.certs.1.issuerName", "CN=DigiCert SHA2 Secure Server CA,O=DigiCert Inc,C=US");
pref("app.update.certs.1.commonName", "aus2-community.mozilla.org");
pref("app.update.certs.2.issuerName", "CN=Thawte SSL CA,O=\"Thawte, Inc.\",C=US");
pref("app.update.certs.2.commonName", "aus2-community.mozilla.org");
pref("app.update.interval", 86400);
pref("app.update.timerMinimumDelay", 120);
pref("app.update.promptWaitTime", 43200);
pref("app.update.idletime", 60);

pref("extensions.getAddons.showPane", false);
pref("extensions.logging.enabled", false);
pref("extensions.strictCompatibility", true);
pref("extensions.minCompatibleAppVersion", "1.0.0a1");
pref("extensions.getAddons.cache.enabled", false);
pref("extensions.getAddons.maxResults", 15);
pref("extensions.getAddons.get.url", "https://services.addons.mozilla.org/%LOCALE%/%APP%/api/%API_VERSION%/search/guid:%IDS%?src=seamonkey&appOS=%OS%&appVersion=%VERSION%");
pref("extensions.getAddons.getWithPerformance.url", "https://services.addons.mozilla.org/%LOCALE%/%APP%/api/%API_VERSION%/search/guid:%IDS%?src=seamonkey&appOS=%OS%&appVersion=%VERSION%&tMain=%TIME_MAIN%&tFirstPaint=%TIME_FIRST_PAINT%&tSessionRestored=%TIME_SESSION_RESTORED%");
pref("extensions.getAddons.link.url", "https://addons.mozilla.org/%LOCALE%/%APP%/");
pref("extensions.getAddons.recommended.url", "https://services.addons.mozilla.org/%LOCALE%/%APP%/api/%API_VERSION%/list/recommended/all/%MAX_RESULTS%/%OS%/%VERSION%?src=seamonkey");
pref("extensions.getAddons.search.browseURL", "https://addons.mozilla.org/%LOCALE%/%APP%/search?q=%TERMS%");
pref("extensions.getAddons.search.url", "https://services.addons.mozilla.org/%LOCALE%/%APP%/api/%API_VERSION%/search/%TERMS%/all/%MAX_RESULTS%/%OS%/%VERSION%/%COMPATIBILITY_MODE%?src=seamonkey");
pref("extensions.webservice.discoverURL", "https://services.addons.mozilla.org/%LOCALE%/%APP%/discovery/pane/%VERSION%/%OS%");
pref("extensions.getMoreThemesURL", "chrome://branding/locale/brand.properties");
pref("extensions.getPersonasURL", "chrome://branding/locale/brand.properties");
pref("extensions.dss.enabled", false);
pref("extensions.dss.switchPending", false);
pref("lightweightThemes.update.enabled", false);
pref("xpinstall.enabled", true);
pref("xpinstall.signatures.required", false);

pref("general.useragent.compatMode.firefox", false);
pref("general.useragent.compatMode.gecko", false);
pref("general.useragent.complexOverride.moodle", false);

pref("layout.spellcheckDefault", 1);
pref("spellchecker.dictionaries.download.url", "chrome://branding/locale/brand.properties");

pref("image.mem.max_decoded_image_kb", 256000);

pref("dom.disable_open_during_load",   true);
pref("dom.disable_window_move_resize", true);
pref("dom.disable_window_flip",        true);
pref("dom.event.contextmenu.enabled",  true);

pref("dom.identity.enabled", false);

pref("dom.ipc.plugins.enabled", false);
pref("plugins.click_to_play", true);
pref("plugin.disable", false);

pref("browser.startup.page", 1);
pref("browser.startup.homepage", "chrome://branding/locale/brand.properties");
pref("browser.startup.homepage.count", 1);

pref("browser.chrome.site_icons", true);
pref("browser.chrome.favicons", true);

pref("browser.dom.window.console.enabled", false);

pref("browser.search.searchEnginesURL", "about:blank");

pref("browser.bookmarks.autoExportHTML", false);
pref("browser.bookmarks.max_backups", 10);
pref("browser.bookmarks.editDialog.firstEditField", "namePicker");

pref("browser.xul.error_pages.enabled", false);
pref("browser.xul.error_pages.expert_bad_cert", false);

pref("browser.geolocation.warning.infoURL", "about:blank");

pref("toolbar.customization.usesheet", false);

pref("toolkit.mozprotocol.url", "about:blank");

pref("network.protocol-handler.external.mailto", true);
pref("network.protocol-handler.external.news", true);
pref("network.protocol-handler.external.snews", true);
pref("network.protocol-handler.external.nntp", true);

pref("network.predictor.enabled", false);

pref("places.history.enabled", false);

pref("javascript.options.showInConsole", true);

pref("permissions.manager.defaultsUrl", "resource:///defaults/permissions");

pref("geo.wifi.uri", "http://ip-api.com/json/?fields=lat,lon,status,message");

pref("security.warn_entering_secure", false);
pref("security.warn_leaving_secure", false);
pref("security.warn_submit_insecure", false);
pref("security.warn_viewing_mixed", false);
pref("security.warn_mixed_active_content", true);
pref("security.warn_mixed_display_content", true);
pref("security.mixed_content.block_active_content", true);
pref("security.csp.speccompliant", true);


