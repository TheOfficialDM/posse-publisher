"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// main.ts
var main_exports = {};
__export(main_exports, {
  buildFrontmatter: () => buildFrontmatter,
  default: () => PossePublisherPlugin,
  markdownToHtml: () => markdownToHtml,
  markdownToPlainText: () => markdownToPlainText,
  preprocessContent: () => preprocessContent,
  toSlug: () => toSlug
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");
var DEFAULT_SETTINGS = {
  destinations: [],
  canonicalBaseUrl: "",
  defaultStatus: "draft",
  confirmBeforePublish: true,
  stripObsidianSyntax: true,
  autoPublishOnSave: false,
  autoPublishDestination: ""
};
function extractBody(content) {
  const match = content.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?([\s\S]*)$/);
  return match ? match[1].trim() : content;
}
function buildFrontmatter(cache) {
  if (!cache) return {};
  const fm = {};
  if (typeof cache.title === "string") fm.title = cache.title;
  if (typeof cache.slug === "string") fm.slug = cache.slug;
  if (typeof cache.excerpt === "string") fm.excerpt = cache.excerpt;
  if (typeof cache.type === "string") fm.type = cache.type;
  if (typeof cache.status === "string") fm.status = cache.status;
  if (typeof cache.pillar === "string") fm.pillar = cache.pillar;
  if (typeof cache.coverImage === "string") fm.coverImage = cache.coverImage;
  if (typeof cache.metaTitle === "string") fm.metaTitle = cache.metaTitle;
  if (typeof cache.metaDescription === "string") fm.metaDescription = cache.metaDescription;
  if (typeof cache.ogImage === "string") fm.ogImage = cache.ogImage;
  if (typeof cache.ogDescription === "string") fm.ogDescription = cache.ogDescription.trim();
  if (typeof cache.featuredImageAlt === "string") fm.featuredImageAlt = cache.featuredImageAlt.trim();
  if (typeof cache.videoUrl === "string") fm.videoUrl = cache.videoUrl;
  if (typeof cache.featured === "boolean") fm.featured = cache.featured;
  else if (cache.featured === "true") fm.featured = true;
  if (Array.isArray(cache.tags)) {
    fm.tags = cache.tags.map((t) => String(t).trim()).filter(Boolean);
  } else if (typeof cache.tags === "string") {
    fm.tags = cache.tags.replace(/^\[|\]$/g, "").split(",").map((t) => t.trim()).filter(Boolean);
  }
  if (typeof cache.canonicalUrl === "string") fm.canonicalUrl = cache.canonicalUrl;
  return fm;
}
function toSlug(title) {
  return title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
function preprocessContent(body) {
  body = body.replace(/%%[\s\S]*?%%/g, "");
  body = body.replace(/!\[\[([^\]]+)\]\]/g, "");
  body = body.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2");
  body = body.replace(/\[\[([^\]]+)\]\]/g, "$1");
  body = body.replace(/```dataview[\s\S]*?```/g, "");
  body = body.replace(/```dataviewjs[\s\S]*?```/g, "");
  body = body.replace(/\n{3,}/g, "\n\n");
  return body.trim();
}
function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function markdownToHtml(markdown) {
  let html = markdown;
  html = html.replace(
    /```(\w*)\n([\s\S]*?)```/g,
    (_, lang, code) => `<pre><code${lang ? ` class="language-${lang}"` : ""}>${escapeHtml(code.trim())}</code></pre>`
  );
  html = html.replace(/^###### (.+)$/gm, "<h6>$1</h6>");
  html = html.replace(/^##### (.+)$/gm, "<h5>$1</h5>");
  html = html.replace(/^#### (.+)$/gm, "<h4>$1</h4>");
  html = html.replace(/^### (.+)$/gm, "<h3>$1</h3>");
  html = html.replace(/^## (.+)$/gm, "<h2>$1</h2>");
  html = html.replace(/^# (.+)$/gm, "<h1>$1</h1>");
  html = html.replace(/^[-*_]{3,}\s*$/gm, "<hr>");
  html = html.replace(/^> (.+)$/gm, "<blockquote>$1</blockquote>");
  html = html.replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>");
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");
  html = html.replace(/___(.+?)___/g, "<strong><em>$1</em></strong>");
  html = html.replace(/__(.+?)__/g, "<strong>$1</strong>");
  html = html.replace(/_(.+?)_/g, "<em>$1</em>");
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1">');
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  html = html.replace(/^[-*+] (.+)$/gm, "<li>$1</li>");
  html = html.replace(/^\d+\. (.+)$/gm, "<li>$1</li>");
  html = html.replace(/(<li>[\s\S]*?<\/li>\n?)+/g, (match) => `<ul>${match}</ul>`);
  html = html.split(/\n\n+/).map((block) => {
    const trimmed = block.trim();
    if (!trimmed) return "";
    if (/^<(h[1-6]|ul|ol|li|blockquote|pre|hr)/.test(trimmed)) return trimmed;
    return `<p>${trimmed.replace(/\n/g, "<br>")}</p>`;
  }).filter(Boolean).join("\n");
  return html;
}
function markdownToPlainText(markdown) {
  let text = markdown;
  text = text.replace(/```\w*\n([\s\S]*?)```/g, "$1");
  text = text.replace(/^#{1,6} /gm, "");
  text = text.replace(/\*{1,3}|_{1,3}/g, "");
  text = text.replace(/`([^`]+)`/g, "$1");
  text = text.replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1");
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  text = text.replace(/^> /gm, "");
  text = text.replace(/^[-*+\d.] /gm, "");
  text = text.replace(/^[-*_]{3,}\s*$/gm, "");
  text = text.replace(/\n{3,}/g, "\n\n");
  return text.trim();
}
var FRONTMATTER_TEMPLATE = `---
title: 
slug: 
excerpt: 
type: blog
status: draft
tags: []
pillar: 
coverImage: 
featured: false
metaTitle: 
metaDescription: 
ogImage: 
ogDescription: 
featuredImageAlt: 
videoUrl: 
canonicalUrl: 
syndication: []
---

`;
var PossePublisherPlugin = class extends import_obsidian.Plugin {
  constructor() {
    super(...arguments);
    this.settings = DEFAULT_SETTINGS;
    this.statusBarEl = null;
    this.autoPublishTimer = null;
    this.autoPublishRegistered = false;
  }
  async onload() {
    await this.loadSettings();
    this.migrateSettings();
    this.statusBarEl = this.addStatusBarItem();
    this.addRibbonIcon("send", "Posse publish", () => {
      this.pickSiteAndPublish();
    });
    this.addCommand({
      id: "posse-publish",
      name: "Posse publish",
      callback: () => this.pickSiteAndPublish()
    });
    this.addCommand({
      id: "posse-publish-draft",
      name: "Posse publish as draft",
      callback: () => this.pickSiteAndPublish("draft")
    });
    this.addCommand({
      id: "posse-publish-live",
      name: "Posse publish live",
      callback: () => this.pickSiteAndPublish("published")
    });
    this.addCommand({
      id: "posse-insert-template",
      name: "Posse insert frontmatter template",
      editorCallback: (editor) => {
        const content = editor.getValue();
        if (content.trimStart().startsWith("---")) {
          new import_obsidian.Notice("Frontmatter already exists in this note");
          return;
        }
        editor.setCursor(0, 0);
        editor.replaceRange(FRONTMATTER_TEMPLATE, { line: 0, ch: 0 });
        editor.setCursor(1, 7);
      }
    });
    this.addCommand({
      id: "posse-to-all",
      name: "Posse to all destinations",
      callback: () => this.posseToAll()
    });
    this.addCommand({
      id: "posse-status",
      name: "Posse status \u2014 view syndication",
      callback: () => this.posseStatus()
    });
    this.addSettingTab(new PossePublisherSettingTab(this.app, this));
    this.registerAutoPublish();
  }
  onunload() {
    this.statusBarEl = null;
    if (this.autoPublishTimer) {
      clearTimeout(this.autoPublishTimer);
      this.autoPublishTimer = null;
    }
  }
  /**
   * Register (or skip) the vault 'modify' event listener for auto-publish.
   * Only publishes files that have `status: published` in frontmatter to
   * avoid accidentally pushing drafts. Debounces saves by 3 seconds so
   * rapid keystrokes don't trigger multiple API calls.
   */
  registerAutoPublish() {
    if (this.autoPublishRegistered) return;
    this.autoPublishRegistered = true;
    this.registerEvent(
      this.app.vault.on("modify", (file) => {
        if (!this.settings.autoPublishOnSave) return;
        if (!(file instanceof import_obsidian.TFile) || file.extension !== "md") return;
        const cache = this.app.metadataCache.getFileCache(file);
        const fm = cache?.frontmatter;
        if (!fm || fm.status !== "published") return;
        if (this.autoPublishTimer) clearTimeout(this.autoPublishTimer);
        this.autoPublishTimer = setTimeout(() => {
          this.autoPublishTimer = null;
          void this.autoPublishFile(file);
        }, 3e3);
      })
    );
  }
  /** Auto-publish a file to the configured destination (no confirmation modal). */
  async autoPublishFile(file) {
    const dest = this.resolveAutoPublishDestination();
    if (!dest) return;
    if (!this.hasValidCredentials(dest)) return;
    const payload = await this.buildPayload(file);
    if (!payload.title || payload.title === "Untitled") return;
    await this.publishToDestination(dest, payload, file);
  }
  /** Resolve which destination to use for auto-publish. */
  resolveAutoPublishDestination() {
    const { destinations, autoPublishDestination } = this.settings;
    if (destinations.length === 0) return null;
    if (autoPublishDestination) {
      const match = destinations.find((d) => d.name === autoPublishDestination);
      if (match) return match;
    }
    return destinations.find((d) => d.type === "custom-api") || null;
  }
  /** Migrate from single-site settings (v1) to multi-site (v2) */
  migrateSettings() {
    const raw = this.settings;
    if (typeof raw.siteUrl === "string" && raw.siteUrl) {
      this.settings.destinations = [
        {
          name: "Default",
          type: "custom-api",
          url: raw.siteUrl,
          apiKey: raw.apiKey || ""
        }
      ];
      delete raw.siteUrl;
      delete raw.apiKey;
      void this.saveSettings();
    }
    if (Array.isArray(raw.sites) && !Array.isArray(this.settings.destinations)) {
      this.settings.destinations = raw.sites;
      delete raw.sites;
      void this.saveSettings();
    }
  }
  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    if (!Array.isArray(this.settings.destinations)) {
      this.settings.destinations = [];
    }
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
  pickSiteAndPublish(overrideStatus) {
    const { destinations } = this.settings;
    if (destinations.length === 0) {
      new import_obsidian.Notice("Add at least one destination in settings");
      return;
    }
    if (destinations.length === 1) {
      void this.preparePublish(destinations[0], overrideStatus);
      return;
    }
    new SitePickerModal(this.app, destinations, (dest) => {
      void this.preparePublish(dest, overrideStatus);
    }).open();
  }
  /**
   * Build the publish payload from the active file and settings.
   * Shared by preparePublish() and posseToAll() to avoid duplication.
   */
  async buildPayload(file, overrideStatus) {
    const content = await this.app.vault.cachedRead(file);
    const fileCache = this.app.metadataCache.getFileCache(file);
    const frontmatter = buildFrontmatter(fileCache?.frontmatter);
    const body = extractBody(content);
    const processedBody = this.settings.stripObsidianSyntax ? preprocessContent(body) : body;
    const title = frontmatter.title || file.basename || "Untitled";
    const slug = toSlug(frontmatter.slug || title);
    const rawStatus = overrideStatus || frontmatter.status || this.settings.defaultStatus;
    const status = rawStatus === "publish" ? "published" : rawStatus === "archive" ? "archived" : ["draft", "published", "archived"].includes(rawStatus) ? rawStatus : this.settings.defaultStatus;
    const VALID_TYPES = ["blog", "vlog", "media", "note", "reply", "bookmark", "repost", "like", "rsvp"];
    const postType = frontmatter.type && VALID_TYPES.includes(frontmatter.type) ? frontmatter.type : "blog";
    const canonicalUrl = frontmatter.canonicalUrl || (this.settings.canonicalBaseUrl ? `${this.settings.canonicalBaseUrl.replace(/\/$/, "")}/${postType}/${slug}` : "");
    return {
      title,
      slug,
      body: processedBody,
      excerpt: frontmatter.excerpt || "",
      type: postType,
      status,
      tags: frontmatter.tags || [],
      pillar: frontmatter.pillar || "",
      featured: frontmatter.featured || false,
      coverImage: frontmatter.coverImage || "",
      metaTitle: frontmatter.metaTitle || "",
      metaDescription: frontmatter.metaDescription || "",
      ogImage: frontmatter.ogImage || "",
      videoUrl: frontmatter.videoUrl || "",
      // Sent only when set, so sites that do not know these fields receive nothing new.
      ...frontmatter.ogDescription && { ogDescription: frontmatter.ogDescription },
      ...frontmatter.featuredImageAlt && { featuredImageAlt: frontmatter.featuredImageAlt },
      ...canonicalUrl && { canonicalUrl }
    };
  }
  async preparePublish(destination, overrideStatus) {
    const view = this.app.workspace.getActiveViewOfType(import_obsidian.MarkdownView);
    if (!view || !view.file) {
      new import_obsidian.Notice("Open a Markdown file first");
      return;
    }
    if (!this.hasValidCredentials(destination)) {
      new import_obsidian.Notice(`Configure credentials for "${destination.name}" in settings`);
      return;
    }
    const payload = await this.buildPayload(view.file, overrideStatus);
    if (this.settings.confirmBeforePublish) {
      new ConfirmPublishModal(this.app, payload, destination, () => {
        void this.publishToDestination(destination, payload, view.file);
      }).open();
    } else {
      void this.publishToDestination(destination, payload, view.file);
    }
  }
  /** Route a publish to the correct platform handler. */
  async publishToDestination(destination, payload, file) {
    switch (destination.type) {
      case "devto":
        return this.publishToDevTo(destination, payload, file);
      case "mastodon":
        return this.publishToMastodon(destination, payload, file);
      case "bluesky":
        return this.publishToBluesky(destination, payload, file);
      case "medium":
      case "reddit":
      case "threads":
      case "linkedin":
      case "ecency":
        new import_obsidian.Notice(`${destination.name}: ${destination.type} support is coming in a future update`);
        return;
      default:
        return this.publishToCustomApi(destination, payload, file);
    }
  }
  /** Publish to a custom /api/publish endpoint. */
  async publishToCustomApi(destination, payload, file) {
    const title = payload.title;
    const status = payload.status;
    try {
      new import_obsidian.Notice(`POSSEing "${title}" \u2192 ${destination.name}...`);
      const url = `${destination.url.replace(/\/$/, "")}/api/publish`;
      const response = await (0, import_obsidian.requestUrl)({
        url,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-publish-key": destination.apiKey
        },
        body: JSON.stringify(payload),
        throw: false
      });
      if (response.status >= 200 && response.status < 300) {
        let verb = "POSSEd";
        try {
          const json = response.json;
          if (json?.upserted) verb = "Updated";
        } catch {
        }
        new import_obsidian.Notice(`${verb} "${title}" on ${destination.name} as ${status}`);
        this.showStatusBarSuccess(destination.name);
        let syndicationUrl;
        try {
          const json = response.json;
          syndicationUrl = json?.url || `${destination.url.replace(/\/$/, "")}/${payload.slug}`;
        } catch {
          syndicationUrl = `${destination.url.replace(/\/$/, "")}/${payload.slug}`;
        }
        await this.writeSyndication(file, destination.name, syndicationUrl);
      } else {
        let errorDetail;
        try {
          const json = response.json;
          console.error("[posse-publisher] publish failed", response.status, json);
          errorDetail = json?.error || String(response.status);
        } catch {
          errorDetail = String(response.status);
        }
        new import_obsidian.Notice(`POSSE to ${destination.name} failed: ${errorDetail}`);
      }
    } catch (err) {
      console.error("[posse-publisher] publish error", err);
      new import_obsidian.Notice(`POSSE error (${destination.name}): ${err instanceof Error ? err.message : "Unknown error"}`);
    }
  }
  /** Publish to Dev.to via their articles API. */
  async publishToDevTo(destination, payload, file) {
    const title = payload.title;
    try {
      new import_obsidian.Notice(`POSSEing "${title}" \u2192 Dev.to (${destination.name})...`);
      const tags = (payload.tags || []).slice(0, 4).map((t) => t.toLowerCase().replace(/[^a-z0-9]/g, ""));
      const article = {
        title,
        body_markdown: payload.body,
        published: payload.status === "published",
        tags,
        description: payload.excerpt || ""
      };
      if (payload.canonicalUrl) article.canonical_url = payload.canonicalUrl;
      if (payload.coverImage) article.main_image = payload.coverImage;
      const response = await (0, import_obsidian.requestUrl)({
        url: "https://dev.to/api/articles",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-key": destination.apiKey
        },
        body: JSON.stringify({ article }),
        throw: false
      });
      if (response.status >= 200 && response.status < 300) {
        const json = response.json;
        const articleUrl = json?.url || "https://dev.to";
        new import_obsidian.Notice(`POSSEd "${title}" to Dev.to`);
        this.showStatusBarSuccess("Dev.to");
        await this.writeSyndication(file, destination.name, articleUrl);
      } else {
        let errorDetail;
        try {
          const json = response.json;
          errorDetail = json?.error || String(response.status);
        } catch {
          errorDetail = String(response.status);
        }
        new import_obsidian.Notice(`Dev.to POSSE failed: ${errorDetail}`);
      }
    } catch (err) {
      new import_obsidian.Notice(`Dev.to error: ${err instanceof Error ? err.message : "Unknown error"}`);
    }
  }
  /** Publish to Mastodon by posting a status with the canonical link. */
  async publishToMastodon(destination, payload, file) {
    const title = payload.title;
    try {
      new import_obsidian.Notice(`POSSEing "${title}" \u2192 Mastodon (${destination.name})...`);
      const excerpt = payload.excerpt || "";
      const canonicalUrl = payload.canonicalUrl || "";
      const statusText = [title, excerpt, canonicalUrl].filter(Boolean).join("\n\n");
      const instanceUrl = (destination.instanceUrl || "").replace(/\/$/, "");
      const response = await (0, import_obsidian.requestUrl)({
        url: `${instanceUrl}/api/v1/statuses`,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${destination.accessToken}`
        },
        body: JSON.stringify({ status: statusText, visibility: "public" }),
        throw: false
      });
      if (response.status >= 200 && response.status < 300) {
        const json = response.json;
        const statusUrl = json?.url || instanceUrl;
        new import_obsidian.Notice(`POSSEd "${title}" to Mastodon`);
        this.showStatusBarSuccess("Mastodon");
        await this.writeSyndication(file, destination.name, statusUrl);
      } else {
        let errorDetail;
        try {
          const json = response.json;
          errorDetail = json?.error || String(response.status);
        } catch {
          errorDetail = String(response.status);
        }
        new import_obsidian.Notice(`Mastodon POSSE failed: ${errorDetail}`);
      }
    } catch (err) {
      new import_obsidian.Notice(`Mastodon error: ${err instanceof Error ? err.message : "Unknown error"}`);
    }
  }
  /** Publish to Bluesky via AT Protocol. */
  async publishToBluesky(destination, payload, file) {
    const title = payload.title;
    try {
      new import_obsidian.Notice(`POSSEing "${title}" \u2192 Bluesky (${destination.name})...`);
      const authResponse = await (0, import_obsidian.requestUrl)({
        url: "https://bsky.social/xrpc/com.atproto.server.createSession",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: destination.handle,
          password: destination.appPassword
        }),
        throw: false
      });
      if (authResponse.status < 200 || authResponse.status >= 300) {
        new import_obsidian.Notice(`Bluesky auth failed: ${authResponse.status}`);
        return;
      }
      const { did, accessJwt } = authResponse.json;
      const canonicalUrl = payload.canonicalUrl || "";
      const excerpt = payload.excerpt || "";
      const baseText = [title, excerpt].filter(Boolean).join(" \u2014 ");
      const maxText = 300 - (canonicalUrl ? canonicalUrl.length + 1 : 0);
      const text = (baseText.length > maxText ? baseText.substring(0, maxText - 1) + "\u2026" : baseText) + (canonicalUrl ? ` ${canonicalUrl}` : "");
      const postRecord = {
        $type: "app.bsky.feed.post",
        text,
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        langs: ["en"]
      };
      if (canonicalUrl) {
        const urlStart = text.lastIndexOf(canonicalUrl);
        postRecord.facets = [{
          index: {
            byteStart: new TextEncoder().encode(text.substring(0, urlStart)).length,
            byteEnd: new TextEncoder().encode(text.substring(0, urlStart + canonicalUrl.length)).length
          },
          features: [{ $type: "app.bsky.richtext.facet#link", uri: canonicalUrl }]
        }];
      }
      const createResponse = await (0, import_obsidian.requestUrl)({
        url: "https://bsky.social/xrpc/com.atproto.repo.createRecord",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessJwt}`
        },
        body: JSON.stringify({
          repo: did,
          collection: "app.bsky.feed.post",
          record: postRecord
        }),
        throw: false
      });
      if (createResponse.status >= 200 && createResponse.status < 300) {
        const createJson = createResponse.json;
        const uri = createJson?.uri || "";
        const postUrl = uri ? `https://bsky.app/profile/${destination.handle}/post/${uri.split("/").pop()}` : "https://bsky.app";
        new import_obsidian.Notice(`POSSEd "${title}" to Bluesky`);
        this.showStatusBarSuccess("Bluesky");
        await this.writeSyndication(file, destination.name, postUrl);
      } else {
        let errorDetail;
        try {
          const createJson = createResponse.json;
          errorDetail = String(createJson?.message || createResponse.status);
        } catch {
          errorDetail = String(createResponse.status);
        }
        new import_obsidian.Notice(`Bluesky POSSE failed: ${errorDetail}`);
      }
    } catch (err) {
      new import_obsidian.Notice(`Bluesky error: ${err instanceof Error ? err.message : "Unknown error"}`);
    }
  }
  /** POSSE to all configured destinations at once. */
  async posseToAll(overrideStatus) {
    const { destinations } = this.settings;
    if (destinations.length === 0) {
      new import_obsidian.Notice("Add at least one destination in settings");
      return;
    }
    const view = this.app.workspace.getActiveViewOfType(import_obsidian.MarkdownView);
    if (!view || !view.file) {
      new import_obsidian.Notice("Open a Markdown file first");
      return;
    }
    const payload = await this.buildPayload(view.file, overrideStatus);
    new import_obsidian.Notice(`POSSEing "${String(payload.title)}" to ${destinations.length} destination(s)...`);
    for (const dest of destinations) {
      if (this.hasValidCredentials(dest)) {
        await this.publishToDestination(dest, payload, view.file);
      } else {
        new import_obsidian.Notice(`Skipping "${dest.name}" \u2014 credentials not configured`);
      }
    }
  }
  /** Check whether a destination has the required credentials configured. */
  hasValidCredentials(dest) {
    switch (dest.type) {
      case "devto":
        return !!dest.apiKey;
      case "mastodon":
        return !!(dest.instanceUrl && dest.accessToken);
      case "bluesky":
        return !!(dest.handle && dest.appPassword);
      case "medium":
        return !!dest.mediumToken;
      case "reddit":
        return !!(dest.redditClientId && dest.redditClientSecret && dest.redditRefreshToken);
      case "threads":
        return !!(dest.threadsUserId && dest.threadsAccessToken);
      case "linkedin":
        return !!(dest.linkedinAccessToken && dest.linkedinPersonUrn);
      case "ecency":
        return !!(dest.hiveUsername && dest.hivePostingKey);
      default:
        return !!(dest.url && dest.apiKey);
    }
  }
  /** Write a syndication entry back into the note's frontmatter. Updates the URL if the destination already exists. */
  async writeSyndication(file, name, url) {
    await this.app.fileManager.processFrontMatter(file, (fm) => {
      if (!Array.isArray(fm.syndication)) fm.syndication = [];
      const entries = fm.syndication;
      const existing = entries.find((s) => s.name === name);
      if (existing) {
        existing.url = url;
      } else {
        entries.push({ url, name });
      }
    });
  }
  showStatusBarSuccess(siteName) {
    if (!this.statusBarEl) return;
    this.statusBarEl.setText(`POSSEd \u2713 ${siteName}`);
    window.setTimeout(() => {
      if (this.statusBarEl) this.statusBarEl.setText("");
    }, 5e3);
  }
  /** Show current syndication status for the active note. */
  posseStatus() {
    const view = this.app.workspace.getActiveViewOfType(import_obsidian.MarkdownView);
    if (!view || !view.file) {
      new import_obsidian.Notice("Open a Markdown file first");
      return;
    }
    const fileCache = this.app.metadataCache.getFileCache(view.file);
    const fm = fileCache?.frontmatter;
    const syndication = fm?.syndication;
    const title = fm?.title || view.file.basename;
    new PosseStatusModal(this.app, title, syndication).open();
  }
};
var ConfirmPublishModal = class extends import_obsidian.Modal {
  constructor(app, payload, destination, onConfirm) {
    super(app);
    this.payload = payload;
    this.destination = destination;
    this.onConfirm = onConfirm;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.addClass("posse-publisher-confirm-modal");
    contentEl.createEl("h3", { text: "Confirm posse" });
    contentEl.createEl("p", {
      text: `You are about to POSSE to ${this.destination.name}:`
    });
    const summary = contentEl.createDiv({ cls: "publish-summary" });
    summary.createEl("div", { text: `Title: ${String(this.payload.title)}` });
    summary.createEl("div", { text: `Slug: ${String(this.payload.slug)}` });
    summary.createEl("div", { text: `Status: ${String(this.payload.status)}` });
    summary.createEl("div", { text: `Type: ${String(this.payload.type)}` });
    const buttons = contentEl.createDiv({ cls: "modal-button-container" });
    const cancelBtn = buttons.createEl("button", { text: "Cancel" });
    cancelBtn.addEventListener("click", () => this.close());
    const confirmBtn = buttons.createEl("button", {
      text: "POSSE",
      cls: "mod-cta"
    });
    confirmBtn.addEventListener("click", () => {
      this.close();
      this.onConfirm();
    });
  }
  onClose() {
    this.contentEl.empty();
  }
};
var SitePickerModal = class extends import_obsidian.SuggestModal {
  constructor(app, destinations, onChoose) {
    super(app);
    this.destinations = destinations;
    this.onChoose = onChoose;
    this.setPlaceholder("Choose a destination to posse to...");
  }
  getSuggestions(query) {
    const lower = query.toLowerCase();
    return this.destinations.filter(
      (d) => d.name.toLowerCase().includes(lower) || d.url.toLowerCase().includes(lower)
    );
  }
  renderSuggestion(destination, el) {
    el.createEl("div", { text: destination.name, cls: "suggestion-title" });
    el.createEl("small", { text: destination.url, cls: "suggestion-note" });
  }
  onChooseSuggestion(destination) {
    this.onChoose(destination);
  }
};
var PossePublisherSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    new import_obsidian.Setting(containerEl).setName("Your canonical site").setHeading();
    new import_obsidian.Setting(containerEl).setName("Canonical base URL").setDesc("Your own site's root URL. Every published post will include a canonical URL pointing here \u2014 the original you own.").addText(
      (text) => text.setPlaceholder("https://yoursite.com").setValue(this.plugin.settings.canonicalBaseUrl).onChange(async (value) => {
        this.plugin.settings.canonicalBaseUrl = value;
        if (value && !value.startsWith("https://") && !value.startsWith("http://localhost")) {
          new import_obsidian.Notice("Warning: canonical base URL should start with HTTPS://");
        }
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Destinations").setHeading();
    this.plugin.settings.destinations.forEach((destination, index) => {
      const destContainer = containerEl.createDiv({
        cls: "posse-publisher-site"
      });
      new import_obsidian.Setting(destContainer).setName(destination.name || `Destination ${index + 1}`).setHeading();
      new import_obsidian.Setting(destContainer).setName("Destination name").setDesc("A label for this destination (e.g. My blog)").addText(
        (text) => text.setPlaceholder("My site").setValue(destination.name).onChange(async (value) => {
          this.plugin.settings.destinations[index].name = value;
          await this.plugin.saveSettings();
        })
      );
      new import_obsidian.Setting(destContainer).setName("Type").setDesc("Platform to publish to").addDropdown(
        (dd) => dd.addOption("custom-api", "Custom API").addOption("devto", "Dev.to").addOption("mastodon", "Mastodon").addOption("bluesky", "Bluesky").addOption("medium", "Medium").addOption("reddit", "Reddit").addOption("threads", "Threads").addOption("linkedin", "LinkedIn").addOption("ecency", "Ecency").setValue(destination.type || "custom-api").onChange(async (value) => {
          this.plugin.settings.destinations[index].type = value;
          await this.plugin.saveSettings();
          this.display();
        })
      );
      const destType = destination.type || "custom-api";
      if (destType === "custom-api") {
        new import_obsidian.Setting(destContainer).setName("Site URL").setDesc("Your site's base URL (must start with HTTPS://)").addText(
          (text) => text.setPlaceholder("https://example.com").setValue(destination.url || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].url = value;
            if (value && !value.startsWith("https://") && !value.startsWith("http://localhost")) {
              new import_obsidian.Notice("Warning: destination URL should start with HTTPS://");
            }
            await this.plugin.saveSettings();
          })
        );
        new import_obsidian.Setting(destContainer).setName("API key").setDesc("`PUBLISH_API_KEY` from your site's environment").addText((text) => {
          text.setPlaceholder("Enter API key").setValue(destination.apiKey || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].apiKey = value;
            await this.plugin.saveSettings();
          });
          text.inputEl.type = "password";
          text.inputEl.autocomplete = "off";
        });
      } else if (destType === "devto") {
        new import_obsidian.Setting(destContainer).setName("Dev.to API key").setDesc("From https://dev.to/settings/extensions").addText((text) => {
          text.setPlaceholder("Enter dev.to API key").setValue(destination.apiKey || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].apiKey = value;
            await this.plugin.saveSettings();
          });
          text.inputEl.type = "password";
          text.inputEl.autocomplete = "off";
        });
      } else if (destType === "mastodon") {
        new import_obsidian.Setting(destContainer).setName("Instance URL").setDesc("Your Mastodon instance (e.g. https://mastodon.social)").addText(
          (text) => text.setPlaceholder("HTTPS://mastodon.social").setValue(destination.instanceUrl || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].instanceUrl = value;
            await this.plugin.saveSettings();
          })
        );
        new import_obsidian.Setting(destContainer).setName("Access token").setDesc("From your mastodon account: settings \u2192 development \u2192 new application").addText((text) => {
          text.setPlaceholder("Enter access token").setValue(destination.accessToken || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].accessToken = value;
            await this.plugin.saveSettings();
          });
          text.inputEl.type = "password";
          text.inputEl.autocomplete = "off";
        });
      } else if (destType === "bluesky") {
        new import_obsidian.Setting(destContainer).setName("Bluesky handle").setDesc("Your handle (e.g. Yourname.bsky.social)").addText(
          (text) => text.setPlaceholder("Yourname.bsky.social").setValue(destination.handle || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].handle = value;
            await this.plugin.saveSettings();
          })
        );
        new import_obsidian.Setting(destContainer).setName("App password").setDesc("From https://bsky.app/settings/app-passwords \u2014 NOT your login password").addText((text) => {
          text.setPlaceholder("Xxxx-xxxx-xxxx-xxxx").setValue(destination.appPassword || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].appPassword = value;
            await this.plugin.saveSettings();
          });
          text.inputEl.type = "password";
          text.inputEl.autocomplete = "off";
        });
      } else if (destType === "medium") {
        new import_obsidian.Setting(destContainer).setName("API notice").setDesc("The medium API was archived in march 2023. It may still work but could be discontinued at any time.");
        new import_obsidian.Setting(destContainer).setName("Integration token").setDesc("From medium.com \u2192 settings \u2192 security and apps \u2192 integration tokens").addText((text) => {
          text.setPlaceholder("Enter medium integration token").setValue(destination.mediumToken || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].mediumToken = value;
            await this.plugin.saveSettings();
          });
          text.inputEl.type = "password";
          text.inputEl.autocomplete = "off";
        });
      } else if (destType === "reddit") {
        new import_obsidian.Setting(destContainer).setName("Client ID").setDesc('From reddit.com/prefs/apps \u2014 create a "script" type app').addText(
          (text) => text.setPlaceholder("Client ID").setValue(destination.redditClientId || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].redditClientId = value;
            await this.plugin.saveSettings();
          })
        );
        new import_obsidian.Setting(destContainer).setName("Client secret").addText((text) => {
          text.setPlaceholder("Client secret").setValue(destination.redditClientSecret || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].redditClientSecret = value;
            await this.plugin.saveSettings();
          });
          text.inputEl.type = "password";
          text.inputEl.autocomplete = "off";
        });
        new import_obsidian.Setting(destContainer).setName("Refresh token").setDesc("Authorization refresh token for your Reddit account").addText((text) => {
          text.setPlaceholder("Refresh token").setValue(destination.redditRefreshToken || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].redditRefreshToken = value;
            await this.plugin.saveSettings();
          });
          text.inputEl.type = "password";
          text.inputEl.autocomplete = "off";
        });
        new import_obsidian.Setting(destContainer).setName("Reddit username").addText(
          (text) => text.setPlaceholder("U/yourname").setValue(destination.redditUsername || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].redditUsername = value;
            await this.plugin.saveSettings();
          })
        );
        new import_obsidian.Setting(destContainer).setName("Default subreddit").setDesc('e.g. r/webdev \u2014 can be overridden per note with "subreddit:" frontmatter').addText(
          (text) => text.setPlaceholder("R/subredditname").setValue(destination.redditDefaultSubreddit || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].redditDefaultSubreddit = value;
            await this.plugin.saveSettings();
          })
        );
      } else if (destType === "threads") {
        new import_obsidian.Setting(destContainer).setName("Threads user ID").setDesc("Your numeric threads/instagram user ID").addText(
          (text) => text.setPlaceholder("123456789").setValue(destination.threadsUserId || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].threadsUserId = value;
            await this.plugin.saveSettings();
          })
        );
        new import_obsidian.Setting(destContainer).setName("Access token").setDesc("Long-lived threads access token with threads_content_publish permission").addText((text) => {
          text.setPlaceholder("Enter access token").setValue(destination.threadsAccessToken || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].threadsAccessToken = value;
            await this.plugin.saveSettings();
          });
          text.inputEl.type = "password";
          text.inputEl.autocomplete = "off";
        });
      } else if (destType === "linkedin") {
        new import_obsidian.Setting(destContainer).setName("Access token").setDesc("Authorization bearer token with w_member_social scope").addText((text) => {
          text.setPlaceholder("Enter access token").setValue(destination.linkedinAccessToken || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].linkedinAccessToken = value;
            await this.plugin.saveSettings();
          });
          text.inputEl.type = "password";
          text.inputEl.autocomplete = "off";
        });
        new import_obsidian.Setting(destContainer).setName("Person identifier").setDesc("Your LinkedIn member identifier").addText(
          (text) => text.setPlaceholder("Urn:li:person:...").setValue(destination.linkedinPersonUrn || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].linkedinPersonUrn = value;
            await this.plugin.saveSettings();
          })
        );
      } else if (destType === "ecency") {
        new import_obsidian.Setting(destContainer).setName("Username").setDesc("Your account name on https://ecency.com (without @)").addText(
          (text) => text.setPlaceholder("Your username").setValue(destination.hiveUsername || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].hiveUsername = value;
            await this.plugin.saveSettings();
          })
        );
        new import_obsidian.Setting(destContainer).setName("Posting key").setDesc("Your private posting key from https://ecency.com (not the owner or active key)").addText((text) => {
          text.setPlaceholder("5k...").setValue(destination.hivePostingKey || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].hivePostingKey = value;
            await this.plugin.saveSettings();
          });
          text.inputEl.type = "password";
          text.inputEl.autocomplete = "off";
        });
        new import_obsidian.Setting(destContainer).setName("Community").setDesc("Hive community tag to post in (e.g. Hive-174301 for ocd)").addText(
          (text) => text.setPlaceholder("Hive-174301").setValue(destination.hiveCommunity || "").onChange(async (value) => {
            this.plugin.settings.destinations[index].hiveCommunity = value;
            await this.plugin.saveSettings();
          })
        );
      }
      new import_obsidian.Setting(destContainer).addButton(
        (btn) => btn.setButtonText("Test connection").onClick(() => {
          if (!this.plugin.hasValidCredentials(destination)) {
            new import_obsidian.Notice("Configure credentials first");
            return;
          }
          if (destType === "custom-api") {
            const url = `${destination.url.replace(/\/$/, "")}/api/publish`;
            (0, import_obsidian.requestUrl)({
              url,
              method: "OPTIONS",
              headers: { "x-publish-key": destination.apiKey },
              throw: false
            }).then((response) => {
              if (response.status >= 200 && response.status < 400) {
                new import_obsidian.Notice(`Connection to ${destination.name || destination.url} successful`);
              } else {
                new import_obsidian.Notice(`${destination.name || destination.url} responded with ${response.status}`);
              }
            }).catch(() => {
              new import_obsidian.Notice(`Could not reach ${destination.name || destination.url}`);
            });
          } else {
            new import_obsidian.Notice(`Credentials look configured for ${destination.name}. Publish to test.`);
          }
        })
      ).addButton(
        (btn) => btn.setButtonText("Remove destination").setWarning().onClick(() => {
          const confirmEl = destContainer.createDiv({
            cls: "setting-item"
          });
          confirmEl.createEl("span", {
            text: `Remove "${destination.name || "this destination"}"? `
          });
          const yesBtn = confirmEl.createEl("button", {
            text: "Yes, remove",
            cls: "mod-warning"
          });
          const noBtn = confirmEl.createEl("button", { text: "Cancel" });
          yesBtn.addEventListener("click", () => {
            this.plugin.settings.destinations.splice(index, 1);
            void this.plugin.saveSettings().then(() => this.display());
          });
          noBtn.addEventListener("click", () => confirmEl.remove());
        })
      );
    });
    new import_obsidian.Setting(containerEl).addButton(
      (btn) => btn.setButtonText("Add destination").setCta().onClick(() => {
        this.plugin.settings.destinations.push({
          name: "",
          type: "custom-api",
          url: "",
          apiKey: ""
        });
        void this.plugin.saveSettings().then(() => this.display());
      })
    );
    new import_obsidian.Setting(containerEl).setName("Defaults").setHeading();
    new import_obsidian.Setting(containerEl).setName("Default status").setDesc("Default publish status when not specified in frontmatter").addDropdown(
      (dropdown) => dropdown.addOption("draft", "Draft").addOption("published", "Published").setValue(this.plugin.settings.defaultStatus).onChange(async (value) => {
        this.plugin.settings.defaultStatus = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Confirm before publishing").setDesc("Show a confirmation modal with post details before publishing").addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.confirmBeforePublish).onChange(async (value) => {
        this.plugin.settings.confirmBeforePublish = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Strip wiki-links and embeds").setDesc(
      "Convert wiki-links, remove embeds, comments, and dataview blocks before publishing"
    ).addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.stripObsidianSyntax).onChange(async (value) => {
        this.plugin.settings.stripObsidianSyntax = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Auto-publish").setHeading();
    new import_obsidian.Setting(containerEl).setName("Auto-publish on save").setDesc(
      "Automatically re-publish to your site when you save a note that has status: published in its frontmatter. Drafts are never auto-published. Changes are debounced (3s delay) to avoid rapid-fire requests."
    ).addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.autoPublishOnSave).onChange(async (value) => {
        this.plugin.settings.autoPublishOnSave = value;
        await this.plugin.saveSettings();
      })
    );
    const customApiDests = this.plugin.settings.destinations.filter((d) => d.type === "custom-api");
    if (customApiDests.length > 1) {
      new import_obsidian.Setting(containerEl).setName("Auto-publish destination").setDesc("Which custom-api destination to auto-publish to. Leave empty to use the first one.").addDropdown((dd) => {
        dd.addOption("", "First custom-api destination");
        for (const d of customApiDests) {
          dd.addOption(d.name, d.name);
        }
        dd.setValue(this.plugin.settings.autoPublishDestination).onChange(async (value) => {
          this.plugin.settings.autoPublishDestination = value;
          await this.plugin.saveSettings();
        });
      });
    }
    new import_obsidian.Setting(containerEl).setName("Support").setHeading();
    containerEl.createEl("p", {
      text: "This plugin is free and open source. If it saves you time, consider supporting its development.",
      cls: "setting-item-description"
    });
    new import_obsidian.Setting(containerEl).setName("Buy me a coffee").setDesc("One-time or recurring support").addButton(
      (btn) => btn.setButtonText("Support").onClick(() => {
        window.open("https://buymeacoffee.com/theofficaldm", "_blank");
      })
    );
    new import_obsidian.Setting(containerEl).setName("GitHub sponsors").setDesc("Monthly sponsorship through GitHub").addButton(
      (btn) => btn.setButtonText("Sponsor").onClick(() => {
        window.open("https://github.com/sponsors/TheOfficialDM", "_blank");
      })
    );
    new import_obsidian.Setting(containerEl).setName("All funding options").setDesc("devinmarshall.info/fund").addButton(
      (btn) => btn.setButtonText("View").onClick(() => {
        window.open("https://devinmarshall.info/fund", "_blank");
      })
    );
  }
};
var PosseStatusModal = class extends import_obsidian.Modal {
  constructor(app, title, syndication) {
    super(app);
    this.title = title;
    this.syndication = syndication;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.addClass("posse-publisher-confirm-modal");
    contentEl.createEl("h3", { text: "Posse status" });
    contentEl.createEl("p", { text: `Note: ${String(this.title)}` });
    const entries = Array.isArray(this.syndication) ? this.syndication : [];
    if (entries.length === 0) {
      contentEl.createEl("p", {
        text: "This note has not been syndicated to any destination yet."
      });
    } else {
      contentEl.createEl("strong", { text: `Syndicated to ${entries.length} destination(s):` });
      const list = contentEl.createEl("ul");
      for (const entry of entries) {
        const li = list.createEl("li");
        if (entry.url) {
          const a = li.createEl("a", { text: entry.name || entry.url });
          a.href = entry.url;
          a.target = "_blank";
          a.rel = "noopener";
        } else {
          li.setText(entry.name || "Unknown");
        }
      }
    }
    const buttons = contentEl.createDiv({ cls: "modal-button-container" });
    const closeBtn = buttons.createEl("button", { text: "Close" });
    closeBtn.addEventListener("click", () => this.close());
  }
  onClose() {
    this.contentEl.empty();
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  buildFrontmatter,
  markdownToHtml,
  markdownToPlainText,
  preprocessContent,
  toSlug
});
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsibWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiaW1wb3J0IHtcclxuICBQbHVnaW4sXHJcbiAgUGx1Z2luU2V0dGluZ1RhYixcclxuICBBcHAsXHJcbiAgU2V0dGluZyxcclxuICBOb3RpY2UsXHJcbiAgcmVxdWVzdFVybCxcclxuICBNYXJrZG93blZpZXcsXHJcbiAgTW9kYWwsXHJcbiAgU3VnZ2VzdE1vZGFsLFxyXG4gIFRGaWxlLFxyXG59IGZyb20gXCJvYnNpZGlhblwiO1xyXG5cclxudHlwZSBEZXN0aW5hdGlvblR5cGUgPSBcImN1c3RvbS1hcGlcIiB8IFwiZGV2dG9cIiB8IFwibWFzdG9kb25cIiB8IFwiYmx1ZXNreVwiIHwgXCJtZWRpdW1cIiB8IFwicmVkZGl0XCIgfCBcInRocmVhZHNcIiB8IFwibGlua2VkaW5cIiB8IFwiZWNlbmN5XCI7XHJcblxyXG5pbnRlcmZhY2UgRGVzdGluYXRpb24ge1xyXG4gIG5hbWU6IHN0cmluZztcclxuICB0eXBlOiBEZXN0aW5hdGlvblR5cGU7XHJcbiAgLy8gY3VzdG9tLWFwaVxyXG4gIHVybDogc3RyaW5nO1xyXG4gIGFwaUtleTogc3RyaW5nO1xyXG4gIC8vIG1hc3RvZG9uXHJcbiAgaW5zdGFuY2VVcmw/OiBzdHJpbmc7XHJcbiAgYWNjZXNzVG9rZW4/OiBzdHJpbmc7XHJcbiAgLy8gYmx1ZXNreVxyXG4gIGhhbmRsZT86IHN0cmluZztcclxuICBhcHBQYXNzd29yZD86IHN0cmluZztcclxuICAvLyBtZWRpdW1cclxuICBtZWRpdW1Ub2tlbj86IHN0cmluZztcclxuICBtZWRpdW1BdXRob3JJZD86IHN0cmluZztcclxuICAvLyByZWRkaXRcclxuICByZWRkaXRDbGllbnRJZD86IHN0cmluZztcclxuICByZWRkaXRDbGllbnRTZWNyZXQ/OiBzdHJpbmc7XHJcbiAgcmVkZGl0UmVmcmVzaFRva2VuPzogc3RyaW5nO1xyXG4gIHJlZGRpdFVzZXJuYW1lPzogc3RyaW5nO1xyXG4gIHJlZGRpdERlZmF1bHRTdWJyZWRkaXQ/OiBzdHJpbmc7XHJcbiAgLy8gdGhyZWFkc1xyXG4gIHRocmVhZHNVc2VySWQ/OiBzdHJpbmc7XHJcbiAgdGhyZWFkc0FjY2Vzc1Rva2VuPzogc3RyaW5nO1xyXG4gIC8vIGxpbmtlZGluXHJcbiAgbGlua2VkaW5BY2Nlc3NUb2tlbj86IHN0cmluZztcclxuICBsaW5rZWRpblBlcnNvblVybj86IHN0cmluZztcclxuICAvLyBlY2VuY3kgLyBoaXZlXHJcbiAgaGl2ZVVzZXJuYW1lPzogc3RyaW5nO1xyXG4gIGhpdmVQb3N0aW5nS2V5Pzogc3RyaW5nO1xyXG4gIGhpdmVDb21tdW5pdHk/OiBzdHJpbmc7XHJcbn1cclxuXHJcbmludGVyZmFjZSBQb3NzZVB1Ymxpc2hlclNldHRpbmdzIHtcclxuICBkZXN0aW5hdGlvbnM6IERlc3RpbmF0aW9uW107XHJcbiAgY2Fub25pY2FsQmFzZVVybDogc3RyaW5nO1xyXG4gIGRlZmF1bHRTdGF0dXM6IFwiZHJhZnRcIiB8IFwicHVibGlzaGVkXCI7XHJcbiAgY29uZmlybUJlZm9yZVB1Ymxpc2g6IGJvb2xlYW47XHJcbiAgc3RyaXBPYnNpZGlhblN5bnRheDogYm9vbGVhbjtcclxuICBhdXRvUHVibGlzaE9uU2F2ZTogYm9vbGVhbjtcclxuICBhdXRvUHVibGlzaERlc3RpbmF0aW9uOiBzdHJpbmc7XHJcbn1cclxuXHJcbmNvbnN0IERFRkFVTFRfU0VUVElOR1M6IFBvc3NlUHVibGlzaGVyU2V0dGluZ3MgPSB7XHJcbiAgZGVzdGluYXRpb25zOiBbXSxcclxuICBjYW5vbmljYWxCYXNlVXJsOiBcIlwiLFxyXG4gIGRlZmF1bHRTdGF0dXM6IFwiZHJhZnRcIixcclxuICBjb25maXJtQmVmb3JlUHVibGlzaDogdHJ1ZSxcclxuICBzdHJpcE9ic2lkaWFuU3ludGF4OiB0cnVlLFxyXG4gIGF1dG9QdWJsaXNoT25TYXZlOiBmYWxzZSxcclxuICBhdXRvUHVibGlzaERlc3RpbmF0aW9uOiBcIlwiLFxyXG59O1xyXG5cclxuaW50ZXJmYWNlIEZyb250bWF0dGVyIHtcclxuICB0aXRsZT86IHN0cmluZztcclxuICBzbHVnPzogc3RyaW5nO1xyXG4gIGV4Y2VycHQ/OiBzdHJpbmc7XHJcbiAgdHlwZT86IHN0cmluZztcclxuICBzdGF0dXM/OiBzdHJpbmc7XHJcbiAgdGFncz86IHN0cmluZ1tdO1xyXG4gIHBpbGxhcj86IHN0cmluZztcclxuICBjb3ZlckltYWdlPzogc3RyaW5nO1xyXG4gIGZlYXR1cmVkPzogYm9vbGVhbjtcclxuICBtZXRhVGl0bGU/OiBzdHJpbmc7XHJcbiAgbWV0YURlc2NyaXB0aW9uPzogc3RyaW5nO1xyXG4gIG9nSW1hZ2U/OiBzdHJpbmc7XHJcbiAgb2dEZXNjcmlwdGlvbj86IHN0cmluZztcclxuICBmZWF0dXJlZEltYWdlQWx0Pzogc3RyaW5nO1xyXG4gIHZpZGVvVXJsPzogc3RyaW5nO1xyXG4gIGNhbm9uaWNhbFVybD86IHN0cmluZztcclxufVxyXG5cclxuLyoqIEV4dHJhY3QgYm9keSBjb250ZW50IGJlbG93IHRoZSBZQU1MIGZyb250bWF0dGVyIGZlbmNlLiAqL1xyXG5mdW5jdGlvbiBleHRyYWN0Qm9keShjb250ZW50OiBzdHJpbmcpOiBzdHJpbmcge1xyXG4gIGNvbnN0IG1hdGNoID0gY29udGVudC5tYXRjaCgvXi0tLVxccj9cXG5bXFxzXFxTXSo/XFxyP1xcbi0tLVxccj9cXG4/KFtcXHNcXFNdKikkLyk7XHJcbiAgcmV0dXJuIG1hdGNoID8gbWF0Y2hbMV0udHJpbSgpIDogY29udGVudDtcclxufVxyXG5cclxuLyoqXHJcbiAqIEJ1aWxkIGEgRnJvbnRtYXR0ZXIgb2JqZWN0IGZyb20gT2JzaWRpYW4ncyBjYWNoZWQgbWV0YWRhdGEuXHJcbiAqIEZhbGxzIGJhY2sgZ3JhY2VmdWxseSB3aGVuIGZpZWxkcyBhcmUgYWJzZW50LlxyXG4gKi9cclxuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkRnJvbnRtYXR0ZXIoY2FjaGU6IFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5kZWZpbmVkKTogRnJvbnRtYXR0ZXIge1xyXG4gIGlmICghY2FjaGUpIHJldHVybiB7fTtcclxuICBjb25zdCBmbTogRnJvbnRtYXR0ZXIgPSB7fTtcclxuXHJcbiAgaWYgKHR5cGVvZiBjYWNoZS50aXRsZSA9PT0gXCJzdHJpbmdcIikgZm0udGl0bGUgPSBjYWNoZS50aXRsZTtcclxuICBpZiAodHlwZW9mIGNhY2hlLnNsdWcgPT09IFwic3RyaW5nXCIpIGZtLnNsdWcgPSBjYWNoZS5zbHVnO1xyXG4gIGlmICh0eXBlb2YgY2FjaGUuZXhjZXJwdCA9PT0gXCJzdHJpbmdcIikgZm0uZXhjZXJwdCA9IGNhY2hlLmV4Y2VycHQ7XHJcbiAgaWYgKHR5cGVvZiBjYWNoZS50eXBlID09PSBcInN0cmluZ1wiKSBmbS50eXBlID0gY2FjaGUudHlwZTtcclxuICBpZiAodHlwZW9mIGNhY2hlLnN0YXR1cyA9PT0gXCJzdHJpbmdcIikgZm0uc3RhdHVzID0gY2FjaGUuc3RhdHVzO1xyXG4gIGlmICh0eXBlb2YgY2FjaGUucGlsbGFyID09PSBcInN0cmluZ1wiKSBmbS5waWxsYXIgPSBjYWNoZS5waWxsYXI7XHJcbiAgaWYgKHR5cGVvZiBjYWNoZS5jb3ZlckltYWdlID09PSBcInN0cmluZ1wiKSBmbS5jb3ZlckltYWdlID0gY2FjaGUuY292ZXJJbWFnZTtcclxuICBpZiAodHlwZW9mIGNhY2hlLm1ldGFUaXRsZSA9PT0gXCJzdHJpbmdcIikgZm0ubWV0YVRpdGxlID0gY2FjaGUubWV0YVRpdGxlO1xyXG4gIGlmICh0eXBlb2YgY2FjaGUubWV0YURlc2NyaXB0aW9uID09PSBcInN0cmluZ1wiKSBmbS5tZXRhRGVzY3JpcHRpb24gPSBjYWNoZS5tZXRhRGVzY3JpcHRpb247XHJcbiAgaWYgKHR5cGVvZiBjYWNoZS5vZ0ltYWdlID09PSBcInN0cmluZ1wiKSBmbS5vZ0ltYWdlID0gY2FjaGUub2dJbWFnZTtcclxuICBpZiAodHlwZW9mIGNhY2hlLm9nRGVzY3JpcHRpb24gPT09IFwic3RyaW5nXCIpIGZtLm9nRGVzY3JpcHRpb24gPSBjYWNoZS5vZ0Rlc2NyaXB0aW9uLnRyaW0oKTtcclxuICBpZiAodHlwZW9mIGNhY2hlLmZlYXR1cmVkSW1hZ2VBbHQgPT09IFwic3RyaW5nXCIpIGZtLmZlYXR1cmVkSW1hZ2VBbHQgPSBjYWNoZS5mZWF0dXJlZEltYWdlQWx0LnRyaW0oKTtcclxuICBpZiAodHlwZW9mIGNhY2hlLnZpZGVvVXJsID09PSBcInN0cmluZ1wiKSBmbS52aWRlb1VybCA9IGNhY2hlLnZpZGVvVXJsO1xyXG5cclxuICBpZiAodHlwZW9mIGNhY2hlLmZlYXR1cmVkID09PSBcImJvb2xlYW5cIikgZm0uZmVhdHVyZWQgPSBjYWNoZS5mZWF0dXJlZDtcclxuICBlbHNlIGlmIChjYWNoZS5mZWF0dXJlZCA9PT0gXCJ0cnVlXCIpIGZtLmZlYXR1cmVkID0gdHJ1ZTtcclxuXHJcbiAgaWYgKEFycmF5LmlzQXJyYXkoY2FjaGUudGFncykpIHtcclxuICAgIGZtLnRhZ3MgPSBjYWNoZS50YWdzLm1hcCgodDogdW5rbm93bikgPT4gU3RyaW5nKHQpLnRyaW0oKSkuZmlsdGVyKEJvb2xlYW4pO1xyXG4gIH0gZWxzZSBpZiAodHlwZW9mIGNhY2hlLnRhZ3MgPT09IFwic3RyaW5nXCIpIHtcclxuICAgIGZtLnRhZ3MgPSBjYWNoZS50YWdzXHJcbiAgICAgIC5yZXBsYWNlKC9eXFxbfFxcXSQvZywgXCJcIilcclxuICAgICAgLnNwbGl0KFwiLFwiKVxyXG4gICAgICAubWFwKCh0OiBzdHJpbmcpID0+IHQudHJpbSgpKVxyXG4gICAgICAuZmlsdGVyKEJvb2xlYW4pO1xyXG4gIH1cclxuXHJcbiAgaWYgKHR5cGVvZiBjYWNoZS5jYW5vbmljYWxVcmwgPT09IFwic3RyaW5nXCIpIGZtLmNhbm9uaWNhbFVybCA9IGNhY2hlLmNhbm9uaWNhbFVybDtcclxuXHJcbiAgcmV0dXJuIGZtO1xyXG59XHJcblxyXG4vKiogQ29udmVydCBhIHRpdGxlIHN0cmluZyB0byBhIFVSTC1zYWZlIHNsdWcsIGhhbmRsaW5nIGRpYWNyaXRpY3MuICovXHJcbmV4cG9ydCBmdW5jdGlvbiB0b1NsdWcodGl0bGU6IHN0cmluZyk6IHN0cmluZyB7XHJcbiAgcmV0dXJuIHRpdGxlXHJcbiAgICAubm9ybWFsaXplKFwiTkZEXCIpXHJcbiAgICAucmVwbGFjZSgvW1xcdTAzMDAtXFx1MDM2Zl0vZywgXCJcIilcclxuICAgIC50b0xvd2VyQ2FzZSgpXHJcbiAgICAucmVwbGFjZSgvW15hLXowLTldKy9nLCBcIi1cIilcclxuICAgIC5yZXBsYWNlKC9eLXwtJC9nLCBcIlwiKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIFByZS1wcm9jZXNzIE9ic2lkaWFuLXNwZWNpZmljIG1hcmtkb3duIGJlZm9yZSBzZW5kaW5nIHRvIHRoZSBibG9nIEFQSS5cclxuICogU3RyaXBzIHdpa2ktbGlua3MsIGVtYmVkcywgY29tbWVudHMsIGFuZCBkYXRhdmlldyBibG9ja3MuXHJcbiAqL1xyXG5leHBvcnQgZnVuY3Rpb24gcHJlcHJvY2Vzc0NvbnRlbnQoYm9keTogc3RyaW5nKTogc3RyaW5nIHtcclxuICAvLyBSZW1vdmUgT2JzaWRpYW4gY29tbWVudHM6ICUlLi4uJSVcclxuICBib2R5ID0gYm9keS5yZXBsYWNlKC8lJVtcXHNcXFNdKj8lJS9nLCBcIlwiKTtcclxuXHJcbiAgLy8gQ29udmVydCB3aWtpLWxpbmsgZW1iZWRzOiAhW1tmaWxlXV0gXHUyMTkyIChyZW1vdmVkKVxyXG4gIGJvZHkgPSBib2R5LnJlcGxhY2UoLyFcXFtcXFsoW15cXF1dKylcXF1cXF0vZywgXCJcIik7XHJcblxyXG4gIC8vIENvbnZlcnQgd2lraS1saW5rcyB3aXRoIGFsaWFzOiBbW3RhcmdldHxhbGlhc11dIFx1MjE5MiBhbGlhc1xyXG4gIGJvZHkgPSBib2R5LnJlcGxhY2UoL1xcW1xcWyhbXlxcXXxdKylcXHwoW15cXF1dKylcXF1cXF0vZywgXCIkMlwiKTtcclxuXHJcbiAgLy8gQ29udmVydCB3aWtpLWxpbmtzIHdpdGhvdXQgYWxpYXM6IFtbdGFyZ2V0XV0gXHUyMTkyIHRhcmdldFxyXG4gIGJvZHkgPSBib2R5LnJlcGxhY2UoL1xcW1xcWyhbXlxcXV0rKVxcXVxcXS9nLCBcIiQxXCIpO1xyXG5cclxuICAvLyBSZW1vdmUgZGF0YXZpZXcgY29kZSBibG9ja3NcclxuICBib2R5ID0gYm9keS5yZXBsYWNlKC9gYGBkYXRhdmlld1tcXHNcXFNdKj9gYGAvZywgXCJcIik7XHJcbiAgYm9keSA9IGJvZHkucmVwbGFjZSgvYGBgZGF0YXZpZXdqc1tcXHNcXFNdKj9gYGAvZywgXCJcIik7XHJcblxyXG4gIC8vIENsZWFuIHVwIGV4Y2VzcyBibGFuayBsaW5lcyBsZWZ0IGJ5IHJlbW92YWxzXHJcbiAgYm9keSA9IGJvZHkucmVwbGFjZSgvXFxuezMsfS9nLCBcIlxcblxcblwiKTtcclxuXHJcbiAgcmV0dXJuIGJvZHkudHJpbSgpO1xyXG59XHJcblxyXG4vKiogRXNjYXBlIEhUTUwgc3BlY2lhbCBjaGFyYWN0ZXJzLiAqL1xyXG5mdW5jdGlvbiBlc2NhcGVIdG1sKHN0cjogc3RyaW5nKTogc3RyaW5nIHtcclxuICByZXR1cm4gc3RyXHJcbiAgICAucmVwbGFjZSgvJi9nLCBcIiZhbXA7XCIpXHJcbiAgICAucmVwbGFjZSgvPC9nLCBcIiZsdDtcIilcclxuICAgIC5yZXBsYWNlKC8+L2csIFwiJmd0O1wiKVxyXG4gICAgLnJlcGxhY2UoL1wiL2csIFwiJnF1b3Q7XCIpO1xyXG59XHJcblxyXG4vKipcclxuICogQ29udmVydCBiYXNpYyBNYXJrZG93biB0byBIVE1MLiBIYW5kbGVzIGhlYWRpbmdzLCBib2xkLCBpdGFsaWMsIGlubGluZSBjb2RlLFxyXG4gKiBsaW5rcywgaW1hZ2VzLCBsaXN0cywgYmxvY2txdW90ZXMsIGhvcml6b250YWwgcnVsZXMsIGZlbmNlZCBjb2RlIGJsb2NrcywgYW5kIHBhcmFncmFwaHMuXHJcbiAqIE5vIGV4dGVybmFsIGRlcGVuZGVuY2llcyBcdTIwMTQgcmVnZXggb25seS5cclxuICovXHJcbmV4cG9ydCBmdW5jdGlvbiBtYXJrZG93blRvSHRtbChtYXJrZG93bjogc3RyaW5nKTogc3RyaW5nIHtcclxuICBsZXQgaHRtbCA9IG1hcmtkb3duO1xyXG5cclxuICAvLyBGZW5jZWQgY29kZSBibG9ja3MgKHByb2Nlc3MgZmlyc3QgdG8gYXZvaWQgbWFuZ2xpbmcgdGhlaXIgY29udGVudHMpXHJcbiAgaHRtbCA9IGh0bWwucmVwbGFjZSgvYGBgKFxcdyopXFxuKFtcXHNcXFNdKj8pYGBgL2csIChfOiBzdHJpbmcsIGxhbmc6IHN0cmluZywgY29kZTogc3RyaW5nKSA9PlxyXG4gICAgYDxwcmU+PGNvZGUke2xhbmcgPyBgIGNsYXNzPVwibGFuZ3VhZ2UtJHtsYW5nfVwiYCA6IFwiXCJ9PiR7ZXNjYXBlSHRtbChjb2RlLnRyaW0oKSl9PC9jb2RlPjwvcHJlPmBcclxuICApO1xyXG5cclxuICAvLyBIZWFkaW5nc1xyXG4gIGh0bWwgPSBodG1sLnJlcGxhY2UoL14jIyMjIyMgKC4rKSQvZ20sIFwiPGg2PiQxPC9oNj5cIik7XHJcbiAgaHRtbCA9IGh0bWwucmVwbGFjZSgvXiMjIyMjICguKykkL2dtLCBcIjxoNT4kMTwvaDU+XCIpO1xyXG4gIGh0bWwgPSBodG1sLnJlcGxhY2UoL14jIyMjICguKykkL2dtLCBcIjxoND4kMTwvaDQ+XCIpO1xyXG4gIGh0bWwgPSBodG1sLnJlcGxhY2UoL14jIyMgKC4rKSQvZ20sIFwiPGgzPiQxPC9oMz5cIik7XHJcbiAgaHRtbCA9IGh0bWwucmVwbGFjZSgvXiMjICguKykkL2dtLCBcIjxoMj4kMTwvaDI+XCIpO1xyXG4gIGh0bWwgPSBodG1sLnJlcGxhY2UoL14jICguKykkL2dtLCBcIjxoMT4kMTwvaDE+XCIpO1xyXG5cclxuICAvLyBIb3Jpem9udGFsIHJ1bGVzXHJcbiAgaHRtbCA9IGh0bWwucmVwbGFjZSgvXlstKl9dezMsfVxccyokL2dtLCBcIjxocj5cIik7XHJcblxyXG4gIC8vIEJsb2NrcXVvdGVzXHJcbiAgaHRtbCA9IGh0bWwucmVwbGFjZSgvXj4gKC4rKSQvZ20sIFwiPGJsb2NrcXVvdGU+JDE8L2Jsb2NrcXVvdGU+XCIpO1xyXG5cclxuICAvLyBCb2xkICsgaXRhbGljIChvcmRlcjogdHJpcGxlIFx1MjE5MiBkb3VibGUgXHUyMTkyIHNpbmdsZSlcclxuICBodG1sID0gaHRtbC5yZXBsYWNlKC9cXCpcXCpcXCooLis/KVxcKlxcKlxcKi9nLCBcIjxzdHJvbmc+PGVtPiQxPC9lbT48L3N0cm9uZz5cIik7XHJcbiAgaHRtbCA9IGh0bWwucmVwbGFjZSgvXFwqXFwqKC4rPylcXCpcXCovZywgXCI8c3Ryb25nPiQxPC9zdHJvbmc+XCIpO1xyXG4gIGh0bWwgPSBodG1sLnJlcGxhY2UoL1xcKiguKz8pXFwqL2csIFwiPGVtPiQxPC9lbT5cIik7XHJcbiAgaHRtbCA9IGh0bWwucmVwbGFjZSgvX19fKC4rPylfX18vZywgXCI8c3Ryb25nPjxlbT4kMTwvZW0+PC9zdHJvbmc+XCIpO1xyXG4gIGh0bWwgPSBodG1sLnJlcGxhY2UoL19fKC4rPylfXy9nLCBcIjxzdHJvbmc+JDE8L3N0cm9uZz5cIik7XHJcbiAgaHRtbCA9IGh0bWwucmVwbGFjZSgvXyguKz8pXy9nLCBcIjxlbT4kMTwvZW0+XCIpO1xyXG5cclxuICAvLyBJbmxpbmUgY29kZVxyXG4gIGh0bWwgPSBodG1sLnJlcGxhY2UoL2AoW15gXSspYC9nLCBcIjxjb2RlPiQxPC9jb2RlPlwiKTtcclxuXHJcbiAgLy8gSW1hZ2VzIChiZWZvcmUgbGlua3MpXHJcbiAgaHRtbCA9IGh0bWwucmVwbGFjZSgvIVxcWyhbXlxcXV0qKVxcXVxcKChbXildKylcXCkvZywgJzxpbWcgc3JjPVwiJDJcIiBhbHQ9XCIkMVwiPicpO1xyXG5cclxuICAvLyBMaW5rc1xyXG4gIGh0bWwgPSBodG1sLnJlcGxhY2UoL1xcWyhbXlxcXV0rKVxcXVxcKChbXildKylcXCkvZywgJzxhIGhyZWY9XCIkMlwiPiQxPC9hPicpO1xyXG5cclxuICAvLyBVbm9yZGVyZWQgbGlzdCBpdGVtc1xyXG4gIGh0bWwgPSBodG1sLnJlcGxhY2UoL15bLSorXSAoLispJC9nbSwgXCI8bGk+JDE8L2xpPlwiKTtcclxuXHJcbiAgLy8gT3JkZXJlZCBsaXN0IGl0ZW1zXHJcbiAgaHRtbCA9IGh0bWwucmVwbGFjZSgvXlxcZCtcXC4gKC4rKSQvZ20sIFwiPGxpPiQxPC9saT5cIik7XHJcblxyXG4gIC8vIFdyYXAgPGxpPiBydW5zIGluIDx1bD5cclxuICBodG1sID0gaHRtbC5yZXBsYWNlKC8oPGxpPltcXHNcXFNdKj88XFwvbGk+XFxuPykrL2csIChtYXRjaCkgPT4gYDx1bD4ke21hdGNofTwvdWw+YCk7XHJcblxyXG4gIC8vIFBhcmFncmFwaHMgKGRvdWJsZSBuZXdsaW5lIFx1MjE5MiBwYXJhZ3JhcGggYmxvY2spXHJcbiAgaHRtbCA9IGh0bWxcclxuICAgIC5zcGxpdCgvXFxuXFxuKy8pXHJcbiAgICAubWFwKChibG9jaykgPT4ge1xyXG4gICAgICBjb25zdCB0cmltbWVkID0gYmxvY2sudHJpbSgpO1xyXG4gICAgICBpZiAoIXRyaW1tZWQpIHJldHVybiBcIlwiO1xyXG4gICAgICBpZiAoL148KGhbMS02XXx1bHxvbHxsaXxibG9ja3F1b3RlfHByZXxocikvLnRlc3QodHJpbW1lZCkpIHJldHVybiB0cmltbWVkO1xyXG4gICAgICByZXR1cm4gYDxwPiR7dHJpbW1lZC5yZXBsYWNlKC9cXG4vZywgXCI8YnI+XCIpfTwvcD5gO1xyXG4gICAgfSlcclxuICAgIC5maWx0ZXIoQm9vbGVhbilcclxuICAgIC5qb2luKFwiXFxuXCIpO1xyXG5cclxuICByZXR1cm4gaHRtbDtcclxufVxyXG5cclxuLyoqXHJcbiAqIFN0cmlwIGFsbCBNYXJrZG93biBzeW50YXggdG8gcHJvZHVjZSBwbGFpbiB0ZXh0IHN1aXRhYmxlIGZvclxyXG4gKiBjaGFyYWN0ZXItbGltaXRlZCBwbGF0Zm9ybXMgKFRocmVhZHMsIE1hc3RvZG9uIHByZXZpZXcsIGV0Yy4pLlxyXG4gKi9cclxuZXhwb3J0IGZ1bmN0aW9uIG1hcmtkb3duVG9QbGFpblRleHQobWFya2Rvd246IHN0cmluZyk6IHN0cmluZyB7XHJcbiAgbGV0IHRleHQgPSBtYXJrZG93bjtcclxuICAvLyBGZW5jZWQgY29kZSBibG9ja3MgXHUyMTkyIGtlZXAgY29udGVudFxyXG4gIHRleHQgPSB0ZXh0LnJlcGxhY2UoL2BgYFxcdypcXG4oW1xcc1xcU10qPylgYGAvZywgXCIkMVwiKTtcclxuICAvLyBSZW1vdmUgaGVhZGluZyBtYXJrZXJzXHJcbiAgdGV4dCA9IHRleHQucmVwbGFjZSgvXiN7MSw2fSAvZ20sIFwiXCIpO1xyXG4gIC8vIEJvbGQvaXRhbGljIG1hcmtlcnNcclxuICB0ZXh0ID0gdGV4dC5yZXBsYWNlKC9cXCp7MSwzfXxfezEsM30vZywgXCJcIik7XHJcbiAgLy8gSW5saW5lIGNvZGUgXHUyMTkyIHVud3JhcFxyXG4gIHRleHQgPSB0ZXh0LnJlcGxhY2UoL2AoW15gXSspYC9nLCBcIiQxXCIpO1xyXG4gIC8vIEltYWdlcyBcdTIxOTIgYWx0IHRleHRcclxuICB0ZXh0ID0gdGV4dC5yZXBsYWNlKC8hXFxbKFteXFxdXSopXFxdXFwoW14pXStcXCkvZywgXCIkMVwiKTtcclxuICAvLyBMaW5rcyBcdTIxOTIgbGluayB0ZXh0XHJcbiAgdGV4dCA9IHRleHQucmVwbGFjZSgvXFxbKFteXFxdXSspXFxdXFwoW14pXStcXCkvZywgXCIkMVwiKTtcclxuICAvLyBCbG9ja3F1b3Rlc1xyXG4gIHRleHQgPSB0ZXh0LnJlcGxhY2UoL14+IC9nbSwgXCJcIik7XHJcbiAgLy8gTGlzdCBtYXJrZXJzXHJcbiAgdGV4dCA9IHRleHQucmVwbGFjZSgvXlstKitcXGQuXSAvZ20sIFwiXCIpO1xyXG4gIC8vIEhvcml6b250YWwgcnVsZXNcclxuICB0ZXh0ID0gdGV4dC5yZXBsYWNlKC9eWy0qX117Myx9XFxzKiQvZ20sIFwiXCIpO1xyXG4gIC8vIENvbGxhcHNlIG11bHRpcGxlIGJsYW5rIGxpbmVzXHJcbiAgdGV4dCA9IHRleHQucmVwbGFjZSgvXFxuezMsfS9nLCBcIlxcblxcblwiKTtcclxuICByZXR1cm4gdGV4dC50cmltKCk7XHJcbn1cclxuXHJcbmNvbnN0IEZST05UTUFUVEVSX1RFTVBMQVRFID0gYC0tLVxyXG50aXRsZTogXHJcbnNsdWc6IFxyXG5leGNlcnB0OiBcclxudHlwZTogYmxvZ1xyXG5zdGF0dXM6IGRyYWZ0XHJcbnRhZ3M6IFtdXHJcbnBpbGxhcjogXHJcbmNvdmVySW1hZ2U6IFxyXG5mZWF0dXJlZDogZmFsc2VcclxubWV0YVRpdGxlOiBcclxubWV0YURlc2NyaXB0aW9uOiBcclxub2dJbWFnZTogXHJcbm9nRGVzY3JpcHRpb246IFxyXG5mZWF0dXJlZEltYWdlQWx0OiBcclxudmlkZW9Vcmw6IFxyXG5jYW5vbmljYWxVcmw6IFxyXG5zeW5kaWNhdGlvbjogW11cclxuLS0tXHJcblxyXG5gO1xyXG5cclxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgUG9zc2VQdWJsaXNoZXJQbHVnaW4gZXh0ZW5kcyBQbHVnaW4ge1xyXG4gIHNldHRpbmdzOiBQb3NzZVB1Ymxpc2hlclNldHRpbmdzID0gREVGQVVMVF9TRVRUSU5HUztcclxuICBwcml2YXRlIHN0YXR1c0JhckVsOiBIVE1MRWxlbWVudCB8IG51bGwgPSBudWxsO1xyXG4gIHByaXZhdGUgYXV0b1B1Ymxpc2hUaW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0VGltZW91dD4gfCBudWxsID0gbnVsbDtcclxuICBwcml2YXRlIGF1dG9QdWJsaXNoUmVnaXN0ZXJlZCA9IGZhbHNlO1xyXG5cclxuICBhc3luYyBvbmxvYWQoKSB7XHJcbiAgICBhd2FpdCB0aGlzLmxvYWRTZXR0aW5ncygpO1xyXG4gICAgdGhpcy5taWdyYXRlU2V0dGluZ3MoKTtcclxuXHJcbiAgICB0aGlzLnN0YXR1c0JhckVsID0gdGhpcy5hZGRTdGF0dXNCYXJJdGVtKCk7XHJcblxyXG4gICAgdGhpcy5hZGRSaWJib25JY29uKFwic2VuZFwiLCBcIlBvc3NlIHB1Ymxpc2hcIiwgKCkgPT4ge1xyXG4gICAgICB0aGlzLnBpY2tTaXRlQW5kUHVibGlzaCgpO1xyXG4gICAgfSk7XHJcblxyXG4gICAgdGhpcy5hZGRDb21tYW5kKHtcclxuICAgICAgaWQ6IFwicG9zc2UtcHVibGlzaFwiLFxyXG4gICAgICBuYW1lOiBcIlBvc3NlIHB1Ymxpc2hcIixcclxuICAgICAgY2FsbGJhY2s6ICgpID0+IHRoaXMucGlja1NpdGVBbmRQdWJsaXNoKCksXHJcbiAgICB9KTtcclxuXHJcbiAgICB0aGlzLmFkZENvbW1hbmQoe1xyXG4gICAgICBpZDogXCJwb3NzZS1wdWJsaXNoLWRyYWZ0XCIsXHJcbiAgICAgIG5hbWU6IFwiUG9zc2UgcHVibGlzaCBhcyBkcmFmdFwiLFxyXG4gICAgICBjYWxsYmFjazogKCkgPT4gdGhpcy5waWNrU2l0ZUFuZFB1Ymxpc2goXCJkcmFmdFwiKSxcclxuICAgIH0pO1xyXG5cclxuICAgIHRoaXMuYWRkQ29tbWFuZCh7XHJcbiAgICAgIGlkOiBcInBvc3NlLXB1Ymxpc2gtbGl2ZVwiLFxyXG4gICAgICBuYW1lOiBcIlBvc3NlIHB1Ymxpc2ggbGl2ZVwiLFxyXG4gICAgICBjYWxsYmFjazogKCkgPT4gdGhpcy5waWNrU2l0ZUFuZFB1Ymxpc2goXCJwdWJsaXNoZWRcIiksXHJcbiAgICB9KTtcclxuXHJcbiAgICB0aGlzLmFkZENvbW1hbmQoe1xyXG4gICAgICBpZDogXCJwb3NzZS1pbnNlcnQtdGVtcGxhdGVcIixcclxuICAgICAgbmFtZTogXCJQb3NzZSBpbnNlcnQgZnJvbnRtYXR0ZXIgdGVtcGxhdGVcIixcclxuICAgICAgZWRpdG9yQ2FsbGJhY2s6IChlZGl0b3IpID0+IHtcclxuICAgICAgICBjb25zdCBjb250ZW50ID0gZWRpdG9yLmdldFZhbHVlKCk7XHJcbiAgICAgICAgaWYgKGNvbnRlbnQudHJpbVN0YXJ0KCkuc3RhcnRzV2l0aChcIi0tLVwiKSkge1xyXG4gICAgICAgICAgbmV3IE5vdGljZShcIkZyb250bWF0dGVyIGFscmVhZHkgZXhpc3RzIGluIHRoaXMgbm90ZVwiKTtcclxuICAgICAgICAgIHJldHVybjtcclxuICAgICAgICB9XHJcbiAgICAgICAgZWRpdG9yLnNldEN1cnNvcigwLCAwKTtcclxuICAgICAgICBlZGl0b3IucmVwbGFjZVJhbmdlKEZST05UTUFUVEVSX1RFTVBMQVRFLCB7IGxpbmU6IDAsIGNoOiAwIH0pO1xyXG4gICAgICAgIC8vIFBsYWNlIGN1cnNvciBvbiB0aGUgdGl0bGUgbGluZVxyXG4gICAgICAgIGVkaXRvci5zZXRDdXJzb3IoMSwgNyk7XHJcbiAgICAgIH0sXHJcbiAgICB9KTtcclxuXHJcbiAgICB0aGlzLmFkZENvbW1hbmQoe1xyXG4gICAgICBpZDogXCJwb3NzZS10by1hbGxcIixcclxuICAgICAgbmFtZTogXCJQb3NzZSB0byBhbGwgZGVzdGluYXRpb25zXCIsXHJcbiAgICAgIGNhbGxiYWNrOiAoKSA9PiB0aGlzLnBvc3NlVG9BbGwoKSxcclxuICAgIH0pO1xyXG5cclxuICAgIHRoaXMuYWRkQ29tbWFuZCh7XHJcbiAgICAgIGlkOiBcInBvc3NlLXN0YXR1c1wiLFxyXG4gICAgICBuYW1lOiBcIlBvc3NlIHN0YXR1cyBcdTIwMTQgdmlldyBzeW5kaWNhdGlvblwiLFxyXG4gICAgICBjYWxsYmFjazogKCkgPT4gdGhpcy5wb3NzZVN0YXR1cygpLFxyXG4gICAgfSk7XHJcblxyXG4gICAgdGhpcy5hZGRTZXR0aW5nVGFiKG5ldyBQb3NzZVB1Ymxpc2hlclNldHRpbmdUYWIodGhpcy5hcHAsIHRoaXMpKTtcclxuXHJcbiAgICB0aGlzLnJlZ2lzdGVyQXV0b1B1Ymxpc2goKTtcclxuICB9XHJcblxyXG4gIG9udW5sb2FkKCkge1xyXG4gICAgdGhpcy5zdGF0dXNCYXJFbCA9IG51bGw7XHJcbiAgICBpZiAodGhpcy5hdXRvUHVibGlzaFRpbWVyKSB7XHJcbiAgICAgIGNsZWFyVGltZW91dCh0aGlzLmF1dG9QdWJsaXNoVGltZXIpO1xyXG4gICAgICB0aGlzLmF1dG9QdWJsaXNoVGltZXIgPSBudWxsO1xyXG4gICAgfVxyXG4gIH1cclxuXHJcbiAgLyoqXHJcbiAgICogUmVnaXN0ZXIgKG9yIHNraXApIHRoZSB2YXVsdCAnbW9kaWZ5JyBldmVudCBsaXN0ZW5lciBmb3IgYXV0by1wdWJsaXNoLlxyXG4gICAqIE9ubHkgcHVibGlzaGVzIGZpbGVzIHRoYXQgaGF2ZSBgc3RhdHVzOiBwdWJsaXNoZWRgIGluIGZyb250bWF0dGVyIHRvXHJcbiAgICogYXZvaWQgYWNjaWRlbnRhbGx5IHB1c2hpbmcgZHJhZnRzLiBEZWJvdW5jZXMgc2F2ZXMgYnkgMyBzZWNvbmRzIHNvXHJcbiAgICogcmFwaWQga2V5c3Ryb2tlcyBkb24ndCB0cmlnZ2VyIG11bHRpcGxlIEFQSSBjYWxscy5cclxuICAgKi9cclxuICByZWdpc3RlckF1dG9QdWJsaXNoKCkge1xyXG4gICAgaWYgKHRoaXMuYXV0b1B1Ymxpc2hSZWdpc3RlcmVkKSByZXR1cm47XHJcbiAgICB0aGlzLmF1dG9QdWJsaXNoUmVnaXN0ZXJlZCA9IHRydWU7XHJcblxyXG4gICAgdGhpcy5yZWdpc3RlckV2ZW50KFxyXG4gICAgICB0aGlzLmFwcC52YXVsdC5vbihcIm1vZGlmeVwiLCAoZmlsZSkgPT4ge1xyXG4gICAgICAgIGlmICghdGhpcy5zZXR0aW5ncy5hdXRvUHVibGlzaE9uU2F2ZSkgcmV0dXJuO1xyXG4gICAgICAgIGlmICghKGZpbGUgaW5zdGFuY2VvZiBURmlsZSkgfHwgZmlsZS5leHRlbnNpb24gIT09IFwibWRcIikgcmV0dXJuO1xyXG5cclxuICAgICAgICAvLyBPbmx5IGF1dG8tcHVibGlzaCBpZiB0aGUgbm90ZSBoYXMgc3RhdHVzOiBwdWJsaXNoZWRcclxuICAgICAgICBjb25zdCBjYWNoZSA9IHRoaXMuYXBwLm1ldGFkYXRhQ2FjaGUuZ2V0RmlsZUNhY2hlKGZpbGUpO1xyXG4gICAgICAgIGNvbnN0IGZtID0gY2FjaGU/LmZyb250bWF0dGVyIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5kZWZpbmVkO1xyXG4gICAgICAgIGlmICghZm0gfHwgZm0uc3RhdHVzICE9PSBcInB1Ymxpc2hlZFwiKSByZXR1cm47XHJcblxyXG4gICAgICAgIC8vIERlYm91bmNlIFx1MjAxNCB3YWl0IDNzIGFmdGVyIGxhc3Qgc2F2ZSBiZWZvcmUgcHVibGlzaGluZ1xyXG4gICAgICAgIGlmICh0aGlzLmF1dG9QdWJsaXNoVGltZXIpIGNsZWFyVGltZW91dCh0aGlzLmF1dG9QdWJsaXNoVGltZXIpO1xyXG4gICAgICAgIHRoaXMuYXV0b1B1Ymxpc2hUaW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xyXG4gICAgICAgICAgdGhpcy5hdXRvUHVibGlzaFRpbWVyID0gbnVsbDtcclxuICAgICAgICAgIHZvaWQgdGhpcy5hdXRvUHVibGlzaEZpbGUoZmlsZSk7XHJcbiAgICAgICAgfSwgMzAwMCk7XHJcbiAgICAgIH0pLFxyXG4gICAgKTtcclxuICB9XHJcblxyXG4gIC8qKiBBdXRvLXB1Ymxpc2ggYSBmaWxlIHRvIHRoZSBjb25maWd1cmVkIGRlc3RpbmF0aW9uIChubyBjb25maXJtYXRpb24gbW9kYWwpLiAqL1xyXG4gIHByaXZhdGUgYXN5bmMgYXV0b1B1Ymxpc2hGaWxlKGZpbGU6IFRGaWxlKSB7XHJcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5yZXNvbHZlQXV0b1B1Ymxpc2hEZXN0aW5hdGlvbigpO1xyXG4gICAgaWYgKCFkZXN0KSByZXR1cm47XHJcbiAgICBpZiAoIXRoaXMuaGFzVmFsaWRDcmVkZW50aWFscyhkZXN0KSkgcmV0dXJuO1xyXG5cclxuICAgIGNvbnN0IHBheWxvYWQgPSBhd2FpdCB0aGlzLmJ1aWxkUGF5bG9hZChmaWxlKTtcclxuICAgIC8vIFNraXAgZmlsZXMgd2l0aG91dCBhIHRpdGxlIChsaWtlbHkgbm90IHJlYWwgY29udGVudClcclxuICAgIGlmICghcGF5bG9hZC50aXRsZSB8fCBwYXlsb2FkLnRpdGxlID09PSBcIlVudGl0bGVkXCIpIHJldHVybjtcclxuXHJcbiAgICBhd2FpdCB0aGlzLnB1Ymxpc2hUb0Rlc3RpbmF0aW9uKGRlc3QsIHBheWxvYWQsIGZpbGUpO1xyXG4gIH1cclxuXHJcbiAgLyoqIFJlc29sdmUgd2hpY2ggZGVzdGluYXRpb24gdG8gdXNlIGZvciBhdXRvLXB1Ymxpc2guICovXHJcbiAgcHJpdmF0ZSByZXNvbHZlQXV0b1B1Ymxpc2hEZXN0aW5hdGlvbigpOiBEZXN0aW5hdGlvbiB8IG51bGwge1xyXG4gICAgY29uc3QgeyBkZXN0aW5hdGlvbnMsIGF1dG9QdWJsaXNoRGVzdGluYXRpb24gfSA9IHRoaXMuc2V0dGluZ3M7XHJcbiAgICBpZiAoZGVzdGluYXRpb25zLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG51bGw7XHJcblxyXG4gICAgLy8gSWYgYSBzcGVjaWZpYyBkZXN0aW5hdGlvbiBpcyBuYW1lZCwgZmluZCBpdFxyXG4gICAgaWYgKGF1dG9QdWJsaXNoRGVzdGluYXRpb24pIHtcclxuICAgICAgY29uc3QgbWF0Y2ggPSBkZXN0aW5hdGlvbnMuZmluZCgoZCkgPT4gZC5uYW1lID09PSBhdXRvUHVibGlzaERlc3RpbmF0aW9uKTtcclxuICAgICAgaWYgKG1hdGNoKSByZXR1cm4gbWF0Y2g7XHJcbiAgICB9XHJcblxyXG4gICAgLy8gRmFsbGJhY2s6IGZpcnN0IGN1c3RvbS1hcGkgZGVzdGluYXRpb25cclxuICAgIHJldHVybiBkZXN0aW5hdGlvbnMuZmluZCgoZCkgPT4gZC50eXBlID09PSBcImN1c3RvbS1hcGlcIikgfHwgbnVsbDtcclxuICB9XHJcblxyXG4gIC8qKiBNaWdyYXRlIGZyb20gc2luZ2xlLXNpdGUgc2V0dGluZ3MgKHYxKSB0byBtdWx0aS1zaXRlICh2MikgKi9cclxuICBwcml2YXRlIG1pZ3JhdGVTZXR0aW5ncygpIHtcclxuICAgIGNvbnN0IHJhdyA9IHRoaXMuc2V0dGluZ3MgYXMgdW5rbm93biBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcclxuICAgIC8vIE1pZ3JhdGUgdjEgc2luZ2xlLXNpdGUgZm9ybWF0XHJcbiAgICBpZiAodHlwZW9mIHJhdy5zaXRlVXJsID09PSBcInN0cmluZ1wiICYmIHJhdy5zaXRlVXJsKSB7XHJcbiAgICAgIHRoaXMuc2V0dGluZ3MuZGVzdGluYXRpb25zID0gW1xyXG4gICAgICAgIHtcclxuICAgICAgICAgIG5hbWU6IFwiRGVmYXVsdFwiLFxyXG4gICAgICAgICAgdHlwZTogXCJjdXN0b20tYXBpXCIsXHJcbiAgICAgICAgICB1cmw6IHJhdy5zaXRlVXJsLFxyXG4gICAgICAgICAgYXBpS2V5OiAocmF3LmFwaUtleSBhcyBzdHJpbmcpIHx8IFwiXCIsXHJcbiAgICAgICAgfSxcclxuICAgICAgXTtcclxuICAgICAgZGVsZXRlIHJhdy5zaXRlVXJsO1xyXG4gICAgICBkZWxldGUgcmF3LmFwaUtleTtcclxuICAgICAgdm9pZCB0aGlzLnNhdmVTZXR0aW5ncygpO1xyXG4gICAgfVxyXG4gICAgLy8gTWlncmF0ZSBzaXRlcyBcdTIxOTIgZGVzdGluYXRpb25zIGtleVxyXG4gICAgaWYgKEFycmF5LmlzQXJyYXkocmF3LnNpdGVzKSAmJiAhQXJyYXkuaXNBcnJheSh0aGlzLnNldHRpbmdzLmRlc3RpbmF0aW9ucykpIHtcclxuICAgICAgdGhpcy5zZXR0aW5ncy5kZXN0aW5hdGlvbnMgPSByYXcuc2l0ZXMgYXMgRGVzdGluYXRpb25bXTtcclxuICAgICAgZGVsZXRlIHJhdy5zaXRlcztcclxuICAgICAgdm9pZCB0aGlzLnNhdmVTZXR0aW5ncygpO1xyXG4gICAgfVxyXG4gIH1cclxuXHJcbiAgYXN5bmMgbG9hZFNldHRpbmdzKCkge1xyXG4gICAgdGhpcy5zZXR0aW5ncyA9IE9iamVjdC5hc3NpZ24oe30sIERFRkFVTFRfU0VUVElOR1MsIGF3YWl0IHRoaXMubG9hZERhdGEoKSBhcyBQYXJ0aWFsPFBvc3NlUHVibGlzaGVyU2V0dGluZ3M+KTtcclxuICAgIGlmICghQXJyYXkuaXNBcnJheSh0aGlzLnNldHRpbmdzLmRlc3RpbmF0aW9ucykpIHtcclxuICAgICAgdGhpcy5zZXR0aW5ncy5kZXN0aW5hdGlvbnMgPSBbXTtcclxuICAgIH1cclxuICB9XHJcblxyXG4gIGFzeW5jIHNhdmVTZXR0aW5ncygpIHtcclxuICAgIGF3YWl0IHRoaXMuc2F2ZURhdGEodGhpcy5zZXR0aW5ncyk7XHJcbiAgfVxyXG5cclxuICBwcml2YXRlIHBpY2tTaXRlQW5kUHVibGlzaChvdmVycmlkZVN0YXR1cz86IFwiZHJhZnRcIiB8IFwicHVibGlzaGVkXCIpIHtcclxuICAgIGNvbnN0IHsgZGVzdGluYXRpb25zIH0gPSB0aGlzLnNldHRpbmdzO1xyXG4gICAgaWYgKGRlc3RpbmF0aW9ucy5sZW5ndGggPT09IDApIHtcclxuICAgICAgbmV3IE5vdGljZShcIkFkZCBhdCBsZWFzdCBvbmUgZGVzdGluYXRpb24gaW4gc2V0dGluZ3NcIik7XHJcbiAgICAgIHJldHVybjtcclxuICAgIH1cclxuICAgIGlmIChkZXN0aW5hdGlvbnMubGVuZ3RoID09PSAxKSB7XHJcbiAgICAgIHZvaWQgdGhpcy5wcmVwYXJlUHVibGlzaChkZXN0aW5hdGlvbnNbMF0sIG92ZXJyaWRlU3RhdHVzKTtcclxuICAgICAgcmV0dXJuO1xyXG4gICAgfVxyXG4gICAgbmV3IFNpdGVQaWNrZXJNb2RhbCh0aGlzLmFwcCwgZGVzdGluYXRpb25zLCAoZGVzdCkgPT4ge1xyXG4gICAgICB2b2lkIHRoaXMucHJlcGFyZVB1Ymxpc2goZGVzdCwgb3ZlcnJpZGVTdGF0dXMpO1xyXG4gICAgfSkub3BlbigpO1xyXG4gIH1cclxuXHJcbiAgLyoqXHJcbiAgICogQnVpbGQgdGhlIHB1Ymxpc2ggcGF5bG9hZCBmcm9tIHRoZSBhY3RpdmUgZmlsZSBhbmQgc2V0dGluZ3MuXHJcbiAgICogU2hhcmVkIGJ5IHByZXBhcmVQdWJsaXNoKCkgYW5kIHBvc3NlVG9BbGwoKSB0byBhdm9pZCBkdXBsaWNhdGlvbi5cclxuICAgKi9cclxuICBwcml2YXRlIGFzeW5jIGJ1aWxkUGF5bG9hZChcclxuICAgIGZpbGU6IFRGaWxlLFxyXG4gICAgb3ZlcnJpZGVTdGF0dXM/OiBcImRyYWZ0XCIgfCBcInB1Ymxpc2hlZFwiLFxyXG4gICk6IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4+IHtcclxuICAgIGNvbnN0IGNvbnRlbnQgPSBhd2FpdCB0aGlzLmFwcC52YXVsdC5jYWNoZWRSZWFkKGZpbGUpO1xyXG4gICAgY29uc3QgZmlsZUNhY2hlID0gdGhpcy5hcHAubWV0YWRhdGFDYWNoZS5nZXRGaWxlQ2FjaGUoZmlsZSk7XHJcbiAgICBjb25zdCBmcm9udG1hdHRlciA9IGJ1aWxkRnJvbnRtYXR0ZXIoZmlsZUNhY2hlPy5mcm9udG1hdHRlcik7XHJcbiAgICBjb25zdCBib2R5ID0gZXh0cmFjdEJvZHkoY29udGVudCk7XHJcbiAgICBjb25zdCBwcm9jZXNzZWRCb2R5ID0gdGhpcy5zZXR0aW5ncy5zdHJpcE9ic2lkaWFuU3ludGF4ID8gcHJlcHJvY2Vzc0NvbnRlbnQoYm9keSkgOiBib2R5O1xyXG4gICAgY29uc3QgdGl0bGUgPSBmcm9udG1hdHRlci50aXRsZSB8fCBmaWxlLmJhc2VuYW1lIHx8IFwiVW50aXRsZWRcIjtcclxuICAgIGNvbnN0IHNsdWcgPSB0b1NsdWcoZnJvbnRtYXR0ZXIuc2x1ZyB8fCB0aXRsZSk7XHJcbiAgICBjb25zdCByYXdTdGF0dXMgPSBvdmVycmlkZVN0YXR1cyB8fCBmcm9udG1hdHRlci5zdGF0dXMgfHwgdGhpcy5zZXR0aW5ncy5kZWZhdWx0U3RhdHVzO1xyXG4gICAgLy8gTm9ybWFsaXplIGNvbW1vbiBhbGlhc2VzIFx1MjE5MiBjYW5vbmljYWwgQVBJIHZhbHVlc1xyXG4gICAgY29uc3Qgc3RhdHVzID1cclxuICAgICAgcmF3U3RhdHVzID09PSBcInB1Ymxpc2hcIiA/IFwicHVibGlzaGVkXCIgOlxyXG4gICAgICByYXdTdGF0dXMgPT09IFwiYXJjaGl2ZVwiID8gXCJhcmNoaXZlZFwiIDpcclxuICAgICAgKFtcImRyYWZ0XCIsIFwicHVibGlzaGVkXCIsIFwiYXJjaGl2ZWRcIl0gYXMgc3RyaW5nW10pLmluY2x1ZGVzKHJhd1N0YXR1cykgPyByYXdTdGF0dXMgOlxyXG4gICAgICB0aGlzLnNldHRpbmdzLmRlZmF1bHRTdGF0dXM7XHJcbiAgICBjb25zdCBWQUxJRF9UWVBFUyA9IFtcImJsb2dcIiwgXCJ2bG9nXCIsIFwibWVkaWFcIiwgXCJub3RlXCIsIFwicmVwbHlcIiwgXCJib29rbWFya1wiLCBcInJlcG9zdFwiLCBcImxpa2VcIiwgXCJyc3ZwXCJdO1xyXG4gICAgY29uc3QgcG9zdFR5cGUgPSAoZnJvbnRtYXR0ZXIudHlwZSAmJiBWQUxJRF9UWVBFUy5pbmNsdWRlcyhmcm9udG1hdHRlci50eXBlKSkgPyBmcm9udG1hdHRlci50eXBlIDogXCJibG9nXCI7XHJcbiAgICAvLyBVc2UgZnJvbnRtYXR0ZXIgY2Fub25pY2FsVXJsIG92ZXJyaWRlIGlmIHByZXNlbnQ7IG90aGVyd2lzZSBhdXRvLWdlbmVyYXRlXHJcbiAgICBjb25zdCBjYW5vbmljYWxVcmwgPVxyXG4gICAgICBmcm9udG1hdHRlci5jYW5vbmljYWxVcmwgfHxcclxuICAgICAgKHRoaXMuc2V0dGluZ3MuY2Fub25pY2FsQmFzZVVybFxyXG4gICAgICAgID8gYCR7dGhpcy5zZXR0aW5ncy5jYW5vbmljYWxCYXNlVXJsLnJlcGxhY2UoL1xcLyQvLCBcIlwiKX0vJHtwb3N0VHlwZX0vJHtzbHVnfWBcclxuICAgICAgICA6IFwiXCIpO1xyXG4gICAgcmV0dXJuIHtcclxuICAgICAgdGl0bGUsXHJcbiAgICAgIHNsdWcsXHJcbiAgICAgIGJvZHk6IHByb2Nlc3NlZEJvZHksXHJcbiAgICAgIGV4Y2VycHQ6IGZyb250bWF0dGVyLmV4Y2VycHQgfHwgXCJcIixcclxuICAgICAgdHlwZTogcG9zdFR5cGUsXHJcbiAgICAgIHN0YXR1cyxcclxuICAgICAgdGFnczogZnJvbnRtYXR0ZXIudGFncyB8fCBbXSxcclxuICAgICAgcGlsbGFyOiBmcm9udG1hdHRlci5waWxsYXIgfHwgXCJcIixcclxuICAgICAgZmVhdHVyZWQ6IGZyb250bWF0dGVyLmZlYXR1cmVkIHx8IGZhbHNlLFxyXG4gICAgICBjb3ZlckltYWdlOiBmcm9udG1hdHRlci5jb3ZlckltYWdlIHx8IFwiXCIsXHJcbiAgICAgIG1ldGFUaXRsZTogZnJvbnRtYXR0ZXIubWV0YVRpdGxlIHx8IFwiXCIsXHJcbiAgICAgIG1ldGFEZXNjcmlwdGlvbjogZnJvbnRtYXR0ZXIubWV0YURlc2NyaXB0aW9uIHx8IFwiXCIsXHJcbiAgICAgIG9nSW1hZ2U6IGZyb250bWF0dGVyLm9nSW1hZ2UgfHwgXCJcIixcclxuICAgICAgdmlkZW9Vcmw6IGZyb250bWF0dGVyLnZpZGVvVXJsIHx8IFwiXCIsXHJcbiAgICAgIC8vIFNlbnQgb25seSB3aGVuIHNldCwgc28gc2l0ZXMgdGhhdCBkbyBub3Qga25vdyB0aGVzZSBmaWVsZHMgcmVjZWl2ZSBub3RoaW5nIG5ldy5cclxuICAgICAgLi4uKGZyb250bWF0dGVyLm9nRGVzY3JpcHRpb24gJiYgeyBvZ0Rlc2NyaXB0aW9uOiBmcm9udG1hdHRlci5vZ0Rlc2NyaXB0aW9uIH0pLFxyXG4gICAgICAuLi4oZnJvbnRtYXR0ZXIuZmVhdHVyZWRJbWFnZUFsdCAmJiB7IGZlYXR1cmVkSW1hZ2VBbHQ6IGZyb250bWF0dGVyLmZlYXR1cmVkSW1hZ2VBbHQgfSksXHJcbiAgICAgIC4uLihjYW5vbmljYWxVcmwgJiYgeyBjYW5vbmljYWxVcmwgfSksXHJcbiAgICB9O1xyXG4gIH1cclxuXHJcbiAgcHJpdmF0ZSBhc3luYyBwcmVwYXJlUHVibGlzaChkZXN0aW5hdGlvbjogRGVzdGluYXRpb24sIG92ZXJyaWRlU3RhdHVzPzogXCJkcmFmdFwiIHwgXCJwdWJsaXNoZWRcIikge1xyXG4gICAgY29uc3QgdmlldyA9IHRoaXMuYXBwLndvcmtzcGFjZS5nZXRBY3RpdmVWaWV3T2ZUeXBlKE1hcmtkb3duVmlldyk7XHJcbiAgICBpZiAoIXZpZXcgfHwgIXZpZXcuZmlsZSkge1xyXG4gICAgICBuZXcgTm90aWNlKFwiT3BlbiBhIE1hcmtkb3duIGZpbGUgZmlyc3RcIik7XHJcbiAgICAgIHJldHVybjtcclxuICAgIH1cclxuXHJcbiAgICBpZiAoIXRoaXMuaGFzVmFsaWRDcmVkZW50aWFscyhkZXN0aW5hdGlvbikpIHtcclxuICAgICAgbmV3IE5vdGljZShgQ29uZmlndXJlIGNyZWRlbnRpYWxzIGZvciBcIiR7ZGVzdGluYXRpb24ubmFtZX1cIiBpbiBzZXR0aW5nc2ApO1xyXG4gICAgICByZXR1cm47XHJcbiAgICB9XHJcblxyXG4gICAgY29uc3QgcGF5bG9hZCA9IGF3YWl0IHRoaXMuYnVpbGRQYXlsb2FkKHZpZXcuZmlsZSwgb3ZlcnJpZGVTdGF0dXMpO1xyXG5cclxuICAgIGlmICh0aGlzLnNldHRpbmdzLmNvbmZpcm1CZWZvcmVQdWJsaXNoKSB7XHJcbiAgICAgIG5ldyBDb25maXJtUHVibGlzaE1vZGFsKHRoaXMuYXBwLCBwYXlsb2FkLCBkZXN0aW5hdGlvbiwgKCkgPT4ge1xyXG4gICAgICAgIHZvaWQgdGhpcy5wdWJsaXNoVG9EZXN0aW5hdGlvbihkZXN0aW5hdGlvbiwgcGF5bG9hZCwgdmlldy5maWxlISk7XHJcbiAgICAgIH0pLm9wZW4oKTtcclxuICAgIH0gZWxzZSB7XHJcbiAgICAgIHZvaWQgdGhpcy5wdWJsaXNoVG9EZXN0aW5hdGlvbihkZXN0aW5hdGlvbiwgcGF5bG9hZCwgdmlldy5maWxlKTtcclxuICAgIH1cclxuICB9XHJcblxyXG4gIC8qKiBSb3V0ZSBhIHB1Ymxpc2ggdG8gdGhlIGNvcnJlY3QgcGxhdGZvcm0gaGFuZGxlci4gKi9cclxuICBwcml2YXRlIGFzeW5jIHB1Ymxpc2hUb0Rlc3RpbmF0aW9uKFxyXG4gICAgZGVzdGluYXRpb246IERlc3RpbmF0aW9uLFxyXG4gICAgcGF5bG9hZDogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sXHJcbiAgICBmaWxlOiBURmlsZSxcclxuICApIHtcclxuICAgIHN3aXRjaCAoZGVzdGluYXRpb24udHlwZSkge1xyXG4gICAgICBjYXNlIFwiZGV2dG9cIjpcclxuICAgICAgICByZXR1cm4gdGhpcy5wdWJsaXNoVG9EZXZUbyhkZXN0aW5hdGlvbiwgcGF5bG9hZCwgZmlsZSk7XHJcbiAgICAgIGNhc2UgXCJtYXN0b2RvblwiOlxyXG4gICAgICAgIHJldHVybiB0aGlzLnB1Ymxpc2hUb01hc3RvZG9uKGRlc3RpbmF0aW9uLCBwYXlsb2FkLCBmaWxlKTtcclxuICAgICAgY2FzZSBcImJsdWVza3lcIjpcclxuICAgICAgICByZXR1cm4gdGhpcy5wdWJsaXNoVG9CbHVlc2t5KGRlc3RpbmF0aW9uLCBwYXlsb2FkLCBmaWxlKTtcclxuICAgICAgY2FzZSBcIm1lZGl1bVwiOlxyXG4gICAgICBjYXNlIFwicmVkZGl0XCI6XHJcbiAgICAgIGNhc2UgXCJ0aHJlYWRzXCI6XHJcbiAgICAgIGNhc2UgXCJsaW5rZWRpblwiOlxyXG4gICAgICBjYXNlIFwiZWNlbmN5XCI6XHJcbiAgICAgICAgbmV3IE5vdGljZShgJHtkZXN0aW5hdGlvbi5uYW1lfTogJHtkZXN0aW5hdGlvbi50eXBlfSBzdXBwb3J0IGlzIGNvbWluZyBpbiBhIGZ1dHVyZSB1cGRhdGVgKTtcclxuICAgICAgICByZXR1cm47XHJcbiAgICAgIGRlZmF1bHQ6XHJcbiAgICAgICAgcmV0dXJuIHRoaXMucHVibGlzaFRvQ3VzdG9tQXBpKGRlc3RpbmF0aW9uLCBwYXlsb2FkLCBmaWxlKTtcclxuICAgIH1cclxuICB9XHJcblxyXG4gIC8qKiBQdWJsaXNoIHRvIGEgY3VzdG9tIC9hcGkvcHVibGlzaCBlbmRwb2ludC4gKi9cclxuICBwcml2YXRlIGFzeW5jIHB1Ymxpc2hUb0N1c3RvbUFwaShcclxuICAgIGRlc3RpbmF0aW9uOiBEZXN0aW5hdGlvbixcclxuICAgIHBheWxvYWQ6IFJlY29yZDxzdHJpbmcsIHVua25vd24+LFxyXG4gICAgZmlsZTogVEZpbGUsXHJcbiAgKSB7XHJcbiAgICBjb25zdCB0aXRsZSA9IHBheWxvYWQudGl0bGUgYXMgc3RyaW5nO1xyXG4gICAgY29uc3Qgc3RhdHVzID0gcGF5bG9hZC5zdGF0dXMgYXMgc3RyaW5nO1xyXG4gICAgdHJ5IHtcclxuICAgICAgbmV3IE5vdGljZShgUE9TU0VpbmcgXCIke3RpdGxlfVwiIFx1MjE5MiAke2Rlc3RpbmF0aW9uLm5hbWV9Li4uYCk7XHJcbiAgICAgIGNvbnN0IHVybCA9IGAke2Rlc3RpbmF0aW9uLnVybC5yZXBsYWNlKC9cXC8kLywgXCJcIil9L2FwaS9wdWJsaXNoYDtcclxuICAgICAgY29uc3QgcmVzcG9uc2UgPSBhd2FpdCByZXF1ZXN0VXJsKHtcclxuICAgICAgICB1cmwsXHJcbiAgICAgICAgbWV0aG9kOiBcIlBPU1RcIixcclxuICAgICAgICBoZWFkZXJzOiB7XHJcbiAgICAgICAgICBcIkNvbnRlbnQtVHlwZVwiOiBcImFwcGxpY2F0aW9uL2pzb25cIixcclxuICAgICAgICAgIFwieC1wdWJsaXNoLWtleVwiOiBkZXN0aW5hdGlvbi5hcGlLZXksXHJcbiAgICAgICAgfSxcclxuICAgICAgICBib2R5OiBKU09OLnN0cmluZ2lmeShwYXlsb2FkKSxcclxuICAgICAgICB0aHJvdzogZmFsc2UsXHJcbiAgICAgIH0pO1xyXG4gICAgICBpZiAocmVzcG9uc2Uuc3RhdHVzID49IDIwMCAmJiByZXNwb25zZS5zdGF0dXMgPCAzMDApIHtcclxuICAgICAgICBsZXQgdmVyYiA9IFwiUE9TU0VkXCI7XHJcbiAgICAgICAgdHJ5IHtcclxuICAgICAgICAgIGNvbnN0IGpzb24gPSByZXNwb25zZS5qc29uIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5kZWZpbmVkO1xyXG4gICAgICAgICAgaWYgKGpzb24/LnVwc2VydGVkKSB2ZXJiID0gXCJVcGRhdGVkXCI7XHJcbiAgICAgICAgfSBjYXRjaCB7IC8qIG5vbi1KU09OICovIH1cclxuICAgICAgICBuZXcgTm90aWNlKGAke3ZlcmJ9IFwiJHt0aXRsZX1cIiBvbiAke2Rlc3RpbmF0aW9uLm5hbWV9IGFzICR7c3RhdHVzfWApO1xyXG4gICAgICAgIHRoaXMuc2hvd1N0YXR1c0JhclN1Y2Nlc3MoZGVzdGluYXRpb24ubmFtZSk7XHJcbiAgICAgICAgbGV0IHN5bmRpY2F0aW9uVXJsOiBzdHJpbmc7XHJcbiAgICAgICAgdHJ5IHtcclxuICAgICAgICAgIGNvbnN0IGpzb24gPSByZXNwb25zZS5qc29uIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5kZWZpbmVkO1xyXG4gICAgICAgICAgc3luZGljYXRpb25VcmwgPSAoanNvbj8udXJsIGFzIHN0cmluZykgfHxcclxuICAgICAgICAgICAgYCR7ZGVzdGluYXRpb24udXJsLnJlcGxhY2UoL1xcLyQvLCBcIlwiKX0vJHtwYXlsb2FkLnNsdWcgYXMgc3RyaW5nfWA7XHJcbiAgICAgICAgfSBjYXRjaCB7XHJcbiAgICAgICAgICBzeW5kaWNhdGlvblVybCA9IGAke2Rlc3RpbmF0aW9uLnVybC5yZXBsYWNlKC9cXC8kLywgXCJcIil9LyR7cGF5bG9hZC5zbHVnIGFzIHN0cmluZ31gO1xyXG4gICAgICAgIH1cclxuICAgICAgICBhd2FpdCB0aGlzLndyaXRlU3luZGljYXRpb24oZmlsZSwgZGVzdGluYXRpb24ubmFtZSwgc3luZGljYXRpb25VcmwpO1xyXG4gICAgICB9IGVsc2Uge1xyXG4gICAgICAgIGxldCBlcnJvckRldGFpbDogc3RyaW5nO1xyXG4gICAgICAgIHRyeSB7XHJcbiAgICAgICAgICBjb25zdCBqc29uID0gcmVzcG9uc2UuanNvbiBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVuZGVmaW5lZDtcclxuICAgICAgICAgIGNvbnNvbGUuZXJyb3IoXCJbcG9zc2UtcHVibGlzaGVyXSBwdWJsaXNoIGZhaWxlZFwiLCByZXNwb25zZS5zdGF0dXMsIGpzb24pO1xyXG4gICAgICAgICAgZXJyb3JEZXRhaWwgPSAoanNvbj8uZXJyb3IgYXMgc3RyaW5nKSB8fCBTdHJpbmcocmVzcG9uc2Uuc3RhdHVzKTtcclxuICAgICAgICB9IGNhdGNoIHsgZXJyb3JEZXRhaWwgPSBTdHJpbmcocmVzcG9uc2Uuc3RhdHVzKTsgfVxyXG4gICAgICAgIG5ldyBOb3RpY2UoYFBPU1NFIHRvICR7ZGVzdGluYXRpb24ubmFtZX0gZmFpbGVkOiAke2Vycm9yRGV0YWlsfWApO1xyXG4gICAgICB9XHJcbiAgICB9IGNhdGNoIChlcnIpIHtcclxuICAgICAgY29uc29sZS5lcnJvcihcIltwb3NzZS1wdWJsaXNoZXJdIHB1Ymxpc2ggZXJyb3JcIiwgZXJyKTtcclxuICAgICAgbmV3IE5vdGljZShgUE9TU0UgZXJyb3IgKCR7ZGVzdGluYXRpb24ubmFtZX0pOiAke2VyciBpbnN0YW5jZW9mIEVycm9yID8gZXJyLm1lc3NhZ2UgOiBcIlVua25vd24gZXJyb3JcIn1gKTtcclxuICAgIH1cclxuICB9XHJcblxyXG4gIC8qKiBQdWJsaXNoIHRvIERldi50byB2aWEgdGhlaXIgYXJ0aWNsZXMgQVBJLiAqL1xyXG4gIHByaXZhdGUgYXN5bmMgcHVibGlzaFRvRGV2VG8oXHJcbiAgICBkZXN0aW5hdGlvbjogRGVzdGluYXRpb24sXHJcbiAgICBwYXlsb2FkOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPixcclxuICAgIGZpbGU6IFRGaWxlLFxyXG4gICkge1xyXG4gICAgY29uc3QgdGl0bGUgPSBwYXlsb2FkLnRpdGxlIGFzIHN0cmluZztcclxuICAgIHRyeSB7XHJcbiAgICAgIG5ldyBOb3RpY2UoYFBPU1NFaW5nIFwiJHt0aXRsZX1cIiBcdTIxOTIgRGV2LnRvICgke2Rlc3RpbmF0aW9uLm5hbWV9KS4uLmApO1xyXG4gICAgICBjb25zdCB0YWdzID0gKChwYXlsb2FkLnRhZ3MgYXMgc3RyaW5nW10pIHx8IFtdKVxyXG4gICAgICAgIC5zbGljZSgwLCA0KVxyXG4gICAgICAgIC5tYXAoKHQpID0+IHQudG9Mb3dlckNhc2UoKS5yZXBsYWNlKC9bXmEtejAtOV0vZywgXCJcIikpO1xyXG4gICAgICBjb25zdCBhcnRpY2xlOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiA9IHtcclxuICAgICAgICB0aXRsZSxcclxuICAgICAgICBib2R5X21hcmtkb3duOiBwYXlsb2FkLmJvZHkgYXMgc3RyaW5nLFxyXG4gICAgICAgIHB1Ymxpc2hlZDogcGF5bG9hZC5zdGF0dXMgPT09IFwicHVibGlzaGVkXCIsXHJcbiAgICAgICAgdGFncyxcclxuICAgICAgICBkZXNjcmlwdGlvbjogKHBheWxvYWQuZXhjZXJwdCBhcyBzdHJpbmcpIHx8IFwiXCIsXHJcbiAgICAgIH07XHJcbiAgICAgIGlmIChwYXlsb2FkLmNhbm9uaWNhbFVybCkgYXJ0aWNsZS5jYW5vbmljYWxfdXJsID0gcGF5bG9hZC5jYW5vbmljYWxVcmw7XHJcbiAgICAgIGlmIChwYXlsb2FkLmNvdmVySW1hZ2UpIGFydGljbGUubWFpbl9pbWFnZSA9IHBheWxvYWQuY292ZXJJbWFnZTtcclxuICAgICAgY29uc3QgcmVzcG9uc2UgPSBhd2FpdCByZXF1ZXN0VXJsKHtcclxuICAgICAgICB1cmw6IFwiaHR0cHM6Ly9kZXYudG8vYXBpL2FydGljbGVzXCIsXHJcbiAgICAgICAgbWV0aG9kOiBcIlBPU1RcIixcclxuICAgICAgICBoZWFkZXJzOiB7XHJcbiAgICAgICAgICBcIkNvbnRlbnQtVHlwZVwiOiBcImFwcGxpY2F0aW9uL2pzb25cIixcclxuICAgICAgICAgIFwiYXBpLWtleVwiOiBkZXN0aW5hdGlvbi5hcGlLZXksXHJcbiAgICAgICAgfSxcclxuICAgICAgICBib2R5OiBKU09OLnN0cmluZ2lmeSh7IGFydGljbGUgfSksXHJcbiAgICAgICAgdGhyb3c6IGZhbHNlLFxyXG4gICAgICB9KTtcclxuICAgICAgaWYgKHJlc3BvbnNlLnN0YXR1cyA+PSAyMDAgJiYgcmVzcG9uc2Uuc3RhdHVzIDwgMzAwKSB7XHJcbiAgICAgICAgY29uc3QganNvbiA9IHJlc3BvbnNlLmpzb24gYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmRlZmluZWQ7XHJcbiAgICAgICAgY29uc3QgYXJ0aWNsZVVybDogc3RyaW5nID0gKGpzb24/LnVybCBhcyBzdHJpbmcpIHx8IFwiaHR0cHM6Ly9kZXYudG9cIjtcclxuICAgICAgICBuZXcgTm90aWNlKGBQT1NTRWQgXCIke3RpdGxlfVwiIHRvIERldi50b2ApO1xyXG4gICAgICAgIHRoaXMuc2hvd1N0YXR1c0JhclN1Y2Nlc3MoXCJEZXYudG9cIik7XHJcbiAgICAgICAgYXdhaXQgdGhpcy53cml0ZVN5bmRpY2F0aW9uKGZpbGUsIGRlc3RpbmF0aW9uLm5hbWUsIGFydGljbGVVcmwpO1xyXG4gICAgICB9IGVsc2Uge1xyXG4gICAgICAgIGxldCBlcnJvckRldGFpbDogc3RyaW5nO1xyXG4gICAgICAgIHRyeSB7XHJcbiAgICAgICAgICBjb25zdCBqc29uID0gcmVzcG9uc2UuanNvbiBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVuZGVmaW5lZDtcclxuICAgICAgICAgIGVycm9yRGV0YWlsID0gKGpzb24/LmVycm9yIGFzIHN0cmluZykgfHwgU3RyaW5nKHJlc3BvbnNlLnN0YXR1cyk7XHJcbiAgICAgICAgfSBjYXRjaCB7IGVycm9yRGV0YWlsID0gU3RyaW5nKHJlc3BvbnNlLnN0YXR1cyk7IH1cclxuICAgICAgICBuZXcgTm90aWNlKGBEZXYudG8gUE9TU0UgZmFpbGVkOiAke2Vycm9yRGV0YWlsfWApO1xyXG4gICAgICB9XHJcbiAgICB9IGNhdGNoIChlcnIpIHtcclxuICAgICAgbmV3IE5vdGljZShgRGV2LnRvIGVycm9yOiAke2VyciBpbnN0YW5jZW9mIEVycm9yID8gZXJyLm1lc3NhZ2UgOiBcIlVua25vd24gZXJyb3JcIn1gKTtcclxuICAgIH1cclxuICB9XHJcblxyXG4gIC8qKiBQdWJsaXNoIHRvIE1hc3RvZG9uIGJ5IHBvc3RpbmcgYSBzdGF0dXMgd2l0aCB0aGUgY2Fub25pY2FsIGxpbmsuICovXHJcbiAgcHJpdmF0ZSBhc3luYyBwdWJsaXNoVG9NYXN0b2RvbihcclxuICAgIGRlc3RpbmF0aW9uOiBEZXN0aW5hdGlvbixcclxuICAgIHBheWxvYWQ6IFJlY29yZDxzdHJpbmcsIHVua25vd24+LFxyXG4gICAgZmlsZTogVEZpbGUsXHJcbiAgKSB7XHJcbiAgICBjb25zdCB0aXRsZSA9IHBheWxvYWQudGl0bGUgYXMgc3RyaW5nO1xyXG4gICAgdHJ5IHtcclxuICAgICAgbmV3IE5vdGljZShgUE9TU0VpbmcgXCIke3RpdGxlfVwiIFx1MjE5MiBNYXN0b2RvbiAoJHtkZXN0aW5hdGlvbi5uYW1lfSkuLi5gKTtcclxuICAgICAgY29uc3QgZXhjZXJwdCA9IChwYXlsb2FkLmV4Y2VycHQgYXMgc3RyaW5nKSB8fCBcIlwiO1xyXG4gICAgICBjb25zdCBjYW5vbmljYWxVcmwgPSAocGF5bG9hZC5jYW5vbmljYWxVcmwgYXMgc3RyaW5nKSB8fCBcIlwiO1xyXG4gICAgICBjb25zdCBzdGF0dXNUZXh0ID0gW3RpdGxlLCBleGNlcnB0LCBjYW5vbmljYWxVcmxdLmZpbHRlcihCb29sZWFuKS5qb2luKFwiXFxuXFxuXCIpO1xyXG4gICAgICBjb25zdCBpbnN0YW5jZVVybCA9IChkZXN0aW5hdGlvbi5pbnN0YW5jZVVybCB8fCBcIlwiKS5yZXBsYWNlKC9cXC8kLywgXCJcIik7XHJcbiAgICAgIGNvbnN0IHJlc3BvbnNlID0gYXdhaXQgcmVxdWVzdFVybCh7XHJcbiAgICAgICAgdXJsOiBgJHtpbnN0YW5jZVVybH0vYXBpL3YxL3N0YXR1c2VzYCxcclxuICAgICAgICBtZXRob2Q6IFwiUE9TVFwiLFxyXG4gICAgICAgIGhlYWRlcnM6IHtcclxuICAgICAgICAgIFwiQ29udGVudC1UeXBlXCI6IFwiYXBwbGljYXRpb24vanNvblwiLFxyXG4gICAgICAgICAgXCJBdXRob3JpemF0aW9uXCI6IGBCZWFyZXIgJHtkZXN0aW5hdGlvbi5hY2Nlc3NUb2tlbn1gLFxyXG4gICAgICAgIH0sXHJcbiAgICAgICAgYm9keTogSlNPTi5zdHJpbmdpZnkoeyBzdGF0dXM6IHN0YXR1c1RleHQsIHZpc2liaWxpdHk6IFwicHVibGljXCIgfSksXHJcbiAgICAgICAgdGhyb3c6IGZhbHNlLFxyXG4gICAgICB9KTtcclxuICAgICAgaWYgKHJlc3BvbnNlLnN0YXR1cyA+PSAyMDAgJiYgcmVzcG9uc2Uuc3RhdHVzIDwgMzAwKSB7XHJcbiAgICAgICAgY29uc3QganNvbiA9IHJlc3BvbnNlLmpzb24gYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmRlZmluZWQ7XHJcbiAgICAgICAgY29uc3Qgc3RhdHVzVXJsOiBzdHJpbmcgPSAoanNvbj8udXJsIGFzIHN0cmluZykgfHwgaW5zdGFuY2VVcmw7XHJcbiAgICAgICAgbmV3IE5vdGljZShgUE9TU0VkIFwiJHt0aXRsZX1cIiB0byBNYXN0b2RvbmApO1xyXG4gICAgICAgIHRoaXMuc2hvd1N0YXR1c0JhclN1Y2Nlc3MoXCJNYXN0b2RvblwiKTtcclxuICAgICAgICBhd2FpdCB0aGlzLndyaXRlU3luZGljYXRpb24oZmlsZSwgZGVzdGluYXRpb24ubmFtZSwgc3RhdHVzVXJsKTtcclxuICAgICAgfSBlbHNlIHtcclxuICAgICAgICBsZXQgZXJyb3JEZXRhaWw6IHN0cmluZztcclxuICAgICAgICB0cnkge1xyXG4gICAgICAgICAgY29uc3QganNvbiA9IHJlc3BvbnNlLmpzb24gYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmRlZmluZWQ7XHJcbiAgICAgICAgICBlcnJvckRldGFpbCA9IChqc29uPy5lcnJvciBhcyBzdHJpbmcpIHx8IFN0cmluZyhyZXNwb25zZS5zdGF0dXMpO1xyXG4gICAgICAgIH0gY2F0Y2ggeyBlcnJvckRldGFpbCA9IFN0cmluZyhyZXNwb25zZS5zdGF0dXMpOyB9XHJcbiAgICAgICAgbmV3IE5vdGljZShgTWFzdG9kb24gUE9TU0UgZmFpbGVkOiAke2Vycm9yRGV0YWlsfWApO1xyXG4gICAgICB9XHJcbiAgICB9IGNhdGNoIChlcnIpIHtcclxuICAgICAgbmV3IE5vdGljZShgTWFzdG9kb24gZXJyb3I6ICR7ZXJyIGluc3RhbmNlb2YgRXJyb3IgPyBlcnIubWVzc2FnZSA6IFwiVW5rbm93biBlcnJvclwifWApO1xyXG4gICAgfVxyXG4gIH1cclxuXHJcbiAgLyoqIFB1Ymxpc2ggdG8gQmx1ZXNreSB2aWEgQVQgUHJvdG9jb2wuICovXHJcbiAgcHJpdmF0ZSBhc3luYyBwdWJsaXNoVG9CbHVlc2t5KFxyXG4gICAgZGVzdGluYXRpb246IERlc3RpbmF0aW9uLFxyXG4gICAgcGF5bG9hZDogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sXHJcbiAgICBmaWxlOiBURmlsZSxcclxuICApIHtcclxuICAgIGNvbnN0IHRpdGxlID0gcGF5bG9hZC50aXRsZSBhcyBzdHJpbmc7XHJcbiAgICB0cnkge1xyXG4gICAgICBuZXcgTm90aWNlKGBQT1NTRWluZyBcIiR7dGl0bGV9XCIgXHUyMTkyIEJsdWVza3kgKCR7ZGVzdGluYXRpb24ubmFtZX0pLi4uYCk7XHJcblxyXG4gICAgICAvLyBBdXRoZW50aWNhdGVcclxuICAgICAgY29uc3QgYXV0aFJlc3BvbnNlID0gYXdhaXQgcmVxdWVzdFVybCh7XHJcbiAgICAgICAgdXJsOiBcImh0dHBzOi8vYnNreS5zb2NpYWwveHJwYy9jb20uYXRwcm90by5zZXJ2ZXIuY3JlYXRlU2Vzc2lvblwiLFxyXG4gICAgICAgIG1ldGhvZDogXCJQT1NUXCIsXHJcbiAgICAgICAgaGVhZGVyczogeyBcIkNvbnRlbnQtVHlwZVwiOiBcImFwcGxpY2F0aW9uL2pzb25cIiB9LFxyXG4gICAgICAgIGJvZHk6IEpTT04uc3RyaW5naWZ5KHtcclxuICAgICAgICAgIGlkZW50aWZpZXI6IGRlc3RpbmF0aW9uLmhhbmRsZSxcclxuICAgICAgICAgIHBhc3N3b3JkOiBkZXN0aW5hdGlvbi5hcHBQYXNzd29yZCxcclxuICAgICAgICB9KSxcclxuICAgICAgICB0aHJvdzogZmFsc2UsXHJcbiAgICAgIH0pO1xyXG4gICAgICBpZiAoYXV0aFJlc3BvbnNlLnN0YXR1cyA8IDIwMCB8fCBhdXRoUmVzcG9uc2Uuc3RhdHVzID49IDMwMCkge1xyXG4gICAgICAgIG5ldyBOb3RpY2UoYEJsdWVza3kgYXV0aCBmYWlsZWQ6ICR7YXV0aFJlc3BvbnNlLnN0YXR1c31gKTtcclxuICAgICAgICByZXR1cm47XHJcbiAgICAgIH1cclxuICAgICAgY29uc3QgeyBkaWQsIGFjY2Vzc0p3dCB9ID0gYXV0aFJlc3BvbnNlLmpzb24gYXMgeyBkaWQ6IHN0cmluZzsgYWNjZXNzSnd0OiBzdHJpbmcgfTtcclxuXHJcbiAgICAgIC8vIEJ1aWxkIHBvc3QgdGV4dCAoMzAwIGNoYXIgbGltaXQpXHJcbiAgICAgIGNvbnN0IGNhbm9uaWNhbFVybCA9IChwYXlsb2FkLmNhbm9uaWNhbFVybCBhcyBzdHJpbmcpIHx8IFwiXCI7XHJcbiAgICAgIGNvbnN0IGV4Y2VycHQgPSAocGF5bG9hZC5leGNlcnB0IGFzIHN0cmluZykgfHwgXCJcIjtcclxuICAgICAgY29uc3QgYmFzZVRleHQgPSBbdGl0bGUsIGV4Y2VycHRdLmZpbHRlcihCb29sZWFuKS5qb2luKFwiIFx1MjAxNCBcIik7XHJcbiAgICAgIGNvbnN0IG1heFRleHQgPSAzMDAgLSAoY2Fub25pY2FsVXJsID8gY2Fub25pY2FsVXJsLmxlbmd0aCArIDEgOiAwKTtcclxuICAgICAgY29uc3QgdGV4dCA9IChiYXNlVGV4dC5sZW5ndGggPiBtYXhUZXh0XHJcbiAgICAgICAgPyBiYXNlVGV4dC5zdWJzdHJpbmcoMCwgbWF4VGV4dCAtIDEpICsgXCJcdTIwMjZcIlxyXG4gICAgICAgIDogYmFzZVRleHRcclxuICAgICAgKSArIChjYW5vbmljYWxVcmwgPyBgICR7Y2Fub25pY2FsVXJsfWAgOiBcIlwiKTtcclxuXHJcbiAgICAgIGNvbnN0IHBvc3RSZWNvcmQ6IFJlY29yZDxzdHJpbmcsIHVua25vd24+ID0ge1xyXG4gICAgICAgICR0eXBlOiBcImFwcC5ic2t5LmZlZWQucG9zdFwiLFxyXG4gICAgICAgIHRleHQsXHJcbiAgICAgICAgY3JlYXRlZEF0OiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCksXHJcbiAgICAgICAgbGFuZ3M6IFtcImVuXCJdLFxyXG4gICAgICB9O1xyXG4gICAgICBpZiAoY2Fub25pY2FsVXJsKSB7XHJcbiAgICAgICAgY29uc3QgdXJsU3RhcnQgPSB0ZXh0Lmxhc3RJbmRleE9mKGNhbm9uaWNhbFVybCk7XHJcbiAgICAgICAgcG9zdFJlY29yZC5mYWNldHMgPSBbe1xyXG4gICAgICAgICAgaW5kZXg6IHsgYnl0ZVN0YXJ0OiBuZXcgVGV4dEVuY29kZXIoKS5lbmNvZGUodGV4dC5zdWJzdHJpbmcoMCwgdXJsU3RhcnQpKS5sZW5ndGgsXHJcbiAgICAgICAgICAgICAgICAgICBieXRlRW5kOiAgIG5ldyBUZXh0RW5jb2RlcigpLmVuY29kZSh0ZXh0LnN1YnN0cmluZygwLCB1cmxTdGFydCArIGNhbm9uaWNhbFVybC5sZW5ndGgpKS5sZW5ndGggfSxcclxuICAgICAgICAgIGZlYXR1cmVzOiBbeyAkdHlwZTogXCJhcHAuYnNreS5yaWNodGV4dC5mYWNldCNsaW5rXCIsIHVyaTogY2Fub25pY2FsVXJsIH1dLFxyXG4gICAgICAgIH1dO1xyXG4gICAgICB9XHJcblxyXG4gICAgICBjb25zdCBjcmVhdGVSZXNwb25zZSA9IGF3YWl0IHJlcXVlc3RVcmwoe1xyXG4gICAgICAgIHVybDogXCJodHRwczovL2Jza3kuc29jaWFsL3hycGMvY29tLmF0cHJvdG8ucmVwby5jcmVhdGVSZWNvcmRcIixcclxuICAgICAgICBtZXRob2Q6IFwiUE9TVFwiLFxyXG4gICAgICAgIGhlYWRlcnM6IHtcclxuICAgICAgICAgIFwiQ29udGVudC1UeXBlXCI6IFwiYXBwbGljYXRpb24vanNvblwiLFxyXG4gICAgICAgICAgXCJBdXRob3JpemF0aW9uXCI6IGBCZWFyZXIgJHthY2Nlc3NKd3R9YCxcclxuICAgICAgICB9LFxyXG4gICAgICAgIGJvZHk6IEpTT04uc3RyaW5naWZ5KHtcclxuICAgICAgICAgIHJlcG86IGRpZCxcclxuICAgICAgICAgIGNvbGxlY3Rpb246IFwiYXBwLmJza3kuZmVlZC5wb3N0XCIsXHJcbiAgICAgICAgICByZWNvcmQ6IHBvc3RSZWNvcmQsXHJcbiAgICAgICAgfSksXHJcbiAgICAgICAgdGhyb3c6IGZhbHNlLFxyXG4gICAgICB9KTtcclxuICAgICAgaWYgKGNyZWF0ZVJlc3BvbnNlLnN0YXR1cyA+PSAyMDAgJiYgY3JlYXRlUmVzcG9uc2Uuc3RhdHVzIDwgMzAwKSB7XHJcbiAgICAgICAgY29uc3QgY3JlYXRlSnNvbiA9IGNyZWF0ZVJlc3BvbnNlLmpzb24gYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmRlZmluZWQ7XHJcbiAgICAgICAgY29uc3QgdXJpOiBzdHJpbmcgPSAoY3JlYXRlSnNvbj8udXJpIGFzIHN0cmluZykgfHwgXCJcIjtcclxuICAgICAgICBjb25zdCBwb3N0VXJsID0gdXJpXHJcbiAgICAgICAgICA/IGBodHRwczovL2Jza3kuYXBwL3Byb2ZpbGUvJHtkZXN0aW5hdGlvbi5oYW5kbGV9L3Bvc3QvJHt1cmkuc3BsaXQoXCIvXCIpLnBvcCgpfWBcclxuICAgICAgICAgIDogXCJodHRwczovL2Jza3kuYXBwXCI7XHJcbiAgICAgICAgbmV3IE5vdGljZShgUE9TU0VkIFwiJHt0aXRsZX1cIiB0byBCbHVlc2t5YCk7XHJcbiAgICAgICAgdGhpcy5zaG93U3RhdHVzQmFyU3VjY2VzcyhcIkJsdWVza3lcIik7XHJcbiAgICAgICAgYXdhaXQgdGhpcy53cml0ZVN5bmRpY2F0aW9uKGZpbGUsIGRlc3RpbmF0aW9uLm5hbWUsIHBvc3RVcmwpO1xyXG4gICAgICB9IGVsc2Uge1xyXG4gICAgICAgIGxldCBlcnJvckRldGFpbDogc3RyaW5nO1xyXG4gICAgICAgIHRyeSB7XHJcbiAgICAgICAgICBjb25zdCBjcmVhdGVKc29uID0gY3JlYXRlUmVzcG9uc2UuanNvbiBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVuZGVmaW5lZDtcclxuICAgICAgICAgIGVycm9yRGV0YWlsID0gU3RyaW5nKChjcmVhdGVKc29uPy5tZXNzYWdlIGFzIHN0cmluZykgfHwgY3JlYXRlUmVzcG9uc2Uuc3RhdHVzKTtcclxuICAgICAgICB9IGNhdGNoIHsgZXJyb3JEZXRhaWwgPSBTdHJpbmcoY3JlYXRlUmVzcG9uc2Uuc3RhdHVzKTsgfVxyXG4gICAgICAgIG5ldyBOb3RpY2UoYEJsdWVza3kgUE9TU0UgZmFpbGVkOiAke2Vycm9yRGV0YWlsfWApO1xyXG4gICAgICB9XHJcbiAgICB9IGNhdGNoIChlcnIpIHtcclxuICAgICAgbmV3IE5vdGljZShgQmx1ZXNreSBlcnJvcjogJHtlcnIgaW5zdGFuY2VvZiBFcnJvciA/IGVyci5tZXNzYWdlIDogXCJVbmtub3duIGVycm9yXCJ9YCk7XHJcbiAgICB9XHJcbiAgfVxyXG5cclxuICAvKiogUE9TU0UgdG8gYWxsIGNvbmZpZ3VyZWQgZGVzdGluYXRpb25zIGF0IG9uY2UuICovXHJcbiAgcHJpdmF0ZSBhc3luYyBwb3NzZVRvQWxsKG92ZXJyaWRlU3RhdHVzPzogXCJkcmFmdFwiIHwgXCJwdWJsaXNoZWRcIikge1xyXG4gICAgY29uc3QgeyBkZXN0aW5hdGlvbnMgfSA9IHRoaXMuc2V0dGluZ3M7XHJcbiAgICBpZiAoZGVzdGluYXRpb25zLmxlbmd0aCA9PT0gMCkge1xyXG4gICAgICBuZXcgTm90aWNlKFwiQWRkIGF0IGxlYXN0IG9uZSBkZXN0aW5hdGlvbiBpbiBzZXR0aW5nc1wiKTtcclxuICAgICAgcmV0dXJuO1xyXG4gICAgfVxyXG4gICAgY29uc3QgdmlldyA9IHRoaXMuYXBwLndvcmtzcGFjZS5nZXRBY3RpdmVWaWV3T2ZUeXBlKE1hcmtkb3duVmlldyk7XHJcbiAgICBpZiAoIXZpZXcgfHwgIXZpZXcuZmlsZSkge1xyXG4gICAgICBuZXcgTm90aWNlKFwiT3BlbiBhIE1hcmtkb3duIGZpbGUgZmlyc3RcIik7XHJcbiAgICAgIHJldHVybjtcclxuICAgIH1cclxuICAgIGNvbnN0IHBheWxvYWQgPSBhd2FpdCB0aGlzLmJ1aWxkUGF5bG9hZCh2aWV3LmZpbGUsIG92ZXJyaWRlU3RhdHVzKTtcclxuICAgIG5ldyBOb3RpY2UoYFBPU1NFaW5nIFwiJHtTdHJpbmcocGF5bG9hZC50aXRsZSl9XCIgdG8gJHtkZXN0aW5hdGlvbnMubGVuZ3RofSBkZXN0aW5hdGlvbihzKS4uLmApO1xyXG4gICAgZm9yIChjb25zdCBkZXN0IG9mIGRlc3RpbmF0aW9ucykge1xyXG4gICAgICBpZiAodGhpcy5oYXNWYWxpZENyZWRlbnRpYWxzKGRlc3QpKSB7XHJcbiAgICAgICAgYXdhaXQgdGhpcy5wdWJsaXNoVG9EZXN0aW5hdGlvbihkZXN0LCBwYXlsb2FkLCB2aWV3LmZpbGUpO1xyXG4gICAgICB9IGVsc2Uge1xyXG4gICAgICAgIG5ldyBOb3RpY2UoYFNraXBwaW5nIFwiJHtkZXN0Lm5hbWV9XCIgXHUyMDE0IGNyZWRlbnRpYWxzIG5vdCBjb25maWd1cmVkYCk7XHJcbiAgICAgIH1cclxuICAgIH1cclxuICB9XHJcblxyXG4gIC8qKiBDaGVjayB3aGV0aGVyIGEgZGVzdGluYXRpb24gaGFzIHRoZSByZXF1aXJlZCBjcmVkZW50aWFscyBjb25maWd1cmVkLiAqL1xyXG4gIGhhc1ZhbGlkQ3JlZGVudGlhbHMoZGVzdDogRGVzdGluYXRpb24pOiBib29sZWFuIHtcclxuICAgIHN3aXRjaCAoZGVzdC50eXBlKSB7XHJcbiAgICAgIGNhc2UgXCJkZXZ0b1wiOiAgICByZXR1cm4gISFkZXN0LmFwaUtleTtcclxuICAgICAgY2FzZSBcIm1hc3RvZG9uXCI6IHJldHVybiAhIShkZXN0Lmluc3RhbmNlVXJsICYmIGRlc3QuYWNjZXNzVG9rZW4pO1xyXG4gICAgICBjYXNlIFwiYmx1ZXNreVwiOiAgcmV0dXJuICEhKGRlc3QuaGFuZGxlICYmIGRlc3QuYXBwUGFzc3dvcmQpO1xyXG4gICAgICBjYXNlIFwibWVkaXVtXCI6ICAgcmV0dXJuICEhZGVzdC5tZWRpdW1Ub2tlbjtcclxuICAgICAgY2FzZSBcInJlZGRpdFwiOiAgIHJldHVybiAhIShkZXN0LnJlZGRpdENsaWVudElkICYmIGRlc3QucmVkZGl0Q2xpZW50U2VjcmV0ICYmIGRlc3QucmVkZGl0UmVmcmVzaFRva2VuKTtcclxuICAgICAgY2FzZSBcInRocmVhZHNcIjogIHJldHVybiAhIShkZXN0LnRocmVhZHNVc2VySWQgJiYgZGVzdC50aHJlYWRzQWNjZXNzVG9rZW4pO1xyXG4gICAgICBjYXNlIFwibGlua2VkaW5cIjogcmV0dXJuICEhKGRlc3QubGlua2VkaW5BY2Nlc3NUb2tlbiAmJiBkZXN0LmxpbmtlZGluUGVyc29uVXJuKTtcclxuICAgICAgY2FzZSBcImVjZW5jeVwiOiAgIHJldHVybiAhIShkZXN0LmhpdmVVc2VybmFtZSAmJiBkZXN0LmhpdmVQb3N0aW5nS2V5KTtcclxuICAgICAgZGVmYXVsdDogICAgICAgICByZXR1cm4gISEoZGVzdC51cmwgJiYgZGVzdC5hcGlLZXkpO1xyXG4gICAgfVxyXG4gIH1cclxuXHJcbiAgLyoqIFdyaXRlIGEgc3luZGljYXRpb24gZW50cnkgYmFjayBpbnRvIHRoZSBub3RlJ3MgZnJvbnRtYXR0ZXIuIFVwZGF0ZXMgdGhlIFVSTCBpZiB0aGUgZGVzdGluYXRpb24gYWxyZWFkeSBleGlzdHMuICovXHJcbiAgcHJpdmF0ZSBhc3luYyB3cml0ZVN5bmRpY2F0aW9uKGZpbGU6IFRGaWxlLCBuYW1lOiBzdHJpbmcsIHVybDogc3RyaW5nKSB7XHJcbiAgICBhd2FpdCB0aGlzLmFwcC5maWxlTWFuYWdlci5wcm9jZXNzRnJvbnRNYXR0ZXIoZmlsZSwgKGZtOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikgPT4ge1xyXG4gICAgICBpZiAoIUFycmF5LmlzQXJyYXkoZm0uc3luZGljYXRpb24pKSBmbS5zeW5kaWNhdGlvbiA9IFtdO1xyXG4gICAgICBjb25zdCBlbnRyaWVzID0gZm0uc3luZGljYXRpb24gYXMgQXJyYXk8eyBuYW1lPzogc3RyaW5nOyB1cmw/OiBzdHJpbmcgfT47XHJcbiAgICAgIGNvbnN0IGV4aXN0aW5nID0gZW50cmllcy5maW5kKChzKSA9PiBzLm5hbWUgPT09IG5hbWUpO1xyXG4gICAgICBpZiAoZXhpc3RpbmcpIHtcclxuICAgICAgICBleGlzdGluZy51cmwgPSB1cmw7XHJcbiAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgZW50cmllcy5wdXNoKHsgdXJsLCBuYW1lIH0pO1xyXG4gICAgICB9XHJcbiAgICB9KTtcclxuICB9XHJcblxyXG4gIHByaXZhdGUgc2hvd1N0YXR1c0JhclN1Y2Nlc3Moc2l0ZU5hbWU6IHN0cmluZykge1xyXG4gICAgaWYgKCF0aGlzLnN0YXR1c0JhckVsKSByZXR1cm47XHJcbiAgICB0aGlzLnN0YXR1c0JhckVsLnNldFRleHQoYFBPU1NFZCBcdTI3MTMgJHtzaXRlTmFtZX1gKTtcclxuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcclxuICAgICAgaWYgKHRoaXMuc3RhdHVzQmFyRWwpIHRoaXMuc3RhdHVzQmFyRWwuc2V0VGV4dChcIlwiKTtcclxuICAgIH0sIDUwMDApO1xyXG4gIH1cclxuXHJcbiAgLyoqIFNob3cgY3VycmVudCBzeW5kaWNhdGlvbiBzdGF0dXMgZm9yIHRoZSBhY3RpdmUgbm90ZS4gKi9cclxuICBwcml2YXRlIHBvc3NlU3RhdHVzKCkge1xyXG4gICAgY29uc3QgdmlldyA9IHRoaXMuYXBwLndvcmtzcGFjZS5nZXRBY3RpdmVWaWV3T2ZUeXBlKE1hcmtkb3duVmlldyk7XHJcbiAgICBpZiAoIXZpZXcgfHwgIXZpZXcuZmlsZSkge1xyXG4gICAgICBuZXcgTm90aWNlKFwiT3BlbiBhIE1hcmtkb3duIGZpbGUgZmlyc3RcIik7XHJcbiAgICAgIHJldHVybjtcclxuICAgIH1cclxuICAgIGNvbnN0IGZpbGVDYWNoZSA9IHRoaXMuYXBwLm1ldGFkYXRhQ2FjaGUuZ2V0RmlsZUNhY2hlKHZpZXcuZmlsZSk7XHJcbiAgICBjb25zdCBmbSA9IGZpbGVDYWNoZT8uZnJvbnRtYXR0ZXIgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmRlZmluZWQ7XHJcbiAgICBjb25zdCBzeW5kaWNhdGlvbjogdW5rbm93biA9IGZtPy5zeW5kaWNhdGlvbjtcclxuICAgIGNvbnN0IHRpdGxlID0gKGZtPy50aXRsZSBhcyBzdHJpbmcpIHx8IHZpZXcuZmlsZS5iYXNlbmFtZTtcclxuICAgIG5ldyBQb3NzZVN0YXR1c01vZGFsKHRoaXMuYXBwLCB0aXRsZSwgc3luZGljYXRpb24pLm9wZW4oKTtcclxuICB9XHJcbn1cclxuXHJcbi8qIFx1MjUwMFx1MjUwMFx1MjUwMCBDb25maXJtYXRpb24gTW9kYWwgXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwICovXHJcblxyXG5jbGFzcyBDb25maXJtUHVibGlzaE1vZGFsIGV4dGVuZHMgTW9kYWwge1xyXG4gIHByaXZhdGUgcGF5bG9hZDogUmVjb3JkPHN0cmluZywgdW5rbm93bj47XHJcbiAgcHJpdmF0ZSBkZXN0aW5hdGlvbjogRGVzdGluYXRpb247XHJcbiAgcHJpdmF0ZSBvbkNvbmZpcm06ICgpID0+IHZvaWQ7XHJcblxyXG4gIGNvbnN0cnVjdG9yKFxyXG4gICAgYXBwOiBBcHAsXHJcbiAgICBwYXlsb2FkOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPixcclxuICAgIGRlc3RpbmF0aW9uOiBEZXN0aW5hdGlvbixcclxuICAgIG9uQ29uZmlybTogKCkgPT4gdm9pZCxcclxuICApIHtcclxuICAgIHN1cGVyKGFwcCk7XHJcbiAgICB0aGlzLnBheWxvYWQgPSBwYXlsb2FkO1xyXG4gICAgdGhpcy5kZXN0aW5hdGlvbiA9IGRlc3RpbmF0aW9uO1xyXG4gICAgdGhpcy5vbkNvbmZpcm0gPSBvbkNvbmZpcm07XHJcbiAgfVxyXG5cclxuICBvbk9wZW4oKSB7XHJcbiAgICBjb25zdCB7IGNvbnRlbnRFbCB9ID0gdGhpcztcclxuICAgIGNvbnRlbnRFbC5hZGRDbGFzcyhcInBvc3NlLXB1Ymxpc2hlci1jb25maXJtLW1vZGFsXCIpO1xyXG5cclxuICAgIGNvbnRlbnRFbC5jcmVhdGVFbChcImgzXCIsIHsgdGV4dDogXCJDb25maXJtIHBvc3NlXCIgfSk7XHJcbiAgICBjb250ZW50RWwuY3JlYXRlRWwoXCJwXCIsIHtcclxuICAgICAgdGV4dDogYFlvdSBhcmUgYWJvdXQgdG8gUE9TU0UgdG8gJHt0aGlzLmRlc3RpbmF0aW9uLm5hbWV9OmAsXHJcbiAgICB9KTtcclxuXHJcbiAgICBjb25zdCBzdW1tYXJ5ID0gY29udGVudEVsLmNyZWF0ZURpdih7IGNsczogXCJwdWJsaXNoLXN1bW1hcnlcIiB9KTtcclxuICAgIHN1bW1hcnkuY3JlYXRlRWwoXCJkaXZcIiwgeyB0ZXh0OiBgVGl0bGU6ICR7U3RyaW5nKHRoaXMucGF5bG9hZC50aXRsZSl9YCB9KTtcclxuICAgIHN1bW1hcnkuY3JlYXRlRWwoXCJkaXZcIiwgeyB0ZXh0OiBgU2x1ZzogJHtTdHJpbmcodGhpcy5wYXlsb2FkLnNsdWcpfWAgfSk7XHJcbiAgICBzdW1tYXJ5LmNyZWF0ZUVsKFwiZGl2XCIsIHsgdGV4dDogYFN0YXR1czogJHtTdHJpbmcodGhpcy5wYXlsb2FkLnN0YXR1cyl9YCB9KTtcclxuICAgIHN1bW1hcnkuY3JlYXRlRWwoXCJkaXZcIiwgeyB0ZXh0OiBgVHlwZTogJHtTdHJpbmcodGhpcy5wYXlsb2FkLnR5cGUpfWAgfSk7XHJcblxyXG4gICAgY29uc3QgYnV0dG9ucyA9IGNvbnRlbnRFbC5jcmVhdGVEaXYoeyBjbHM6IFwibW9kYWwtYnV0dG9uLWNvbnRhaW5lclwiIH0pO1xyXG5cclxuICAgIGNvbnN0IGNhbmNlbEJ0biA9IGJ1dHRvbnMuY3JlYXRlRWwoXCJidXR0b25cIiwgeyB0ZXh0OiBcIkNhbmNlbFwiIH0pO1xyXG4gICAgY2FuY2VsQnRuLmFkZEV2ZW50TGlzdGVuZXIoXCJjbGlja1wiLCAoKSA9PiB0aGlzLmNsb3NlKCkpO1xyXG5cclxuICAgIGNvbnN0IGNvbmZpcm1CdG4gPSBidXR0b25zLmNyZWF0ZUVsKFwiYnV0dG9uXCIsIHtcclxuICAgICAgdGV4dDogXCJQT1NTRVwiLFxyXG4gICAgICBjbHM6IFwibW9kLWN0YVwiLFxyXG4gICAgfSk7XHJcbiAgICBjb25maXJtQnRuLmFkZEV2ZW50TGlzdGVuZXIoXCJjbGlja1wiLCAoKSA9PiB7XHJcbiAgICAgIHRoaXMuY2xvc2UoKTtcclxuICAgICAgdGhpcy5vbkNvbmZpcm0oKTtcclxuICAgIH0pO1xyXG4gIH1cclxuXHJcbiAgb25DbG9zZSgpIHtcclxuICAgIHRoaXMuY29udGVudEVsLmVtcHR5KCk7XHJcbiAgfVxyXG59XHJcblxyXG4vKiBcdTI1MDBcdTI1MDBcdTI1MDAgU2l0ZSBQaWNrZXIgTW9kYWwgXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwICovXHJcblxyXG5jbGFzcyBTaXRlUGlja2VyTW9kYWwgZXh0ZW5kcyBTdWdnZXN0TW9kYWw8RGVzdGluYXRpb24+IHtcclxuICBwcml2YXRlIGRlc3RpbmF0aW9uczogRGVzdGluYXRpb25bXTtcclxuICBwcml2YXRlIG9uQ2hvb3NlOiAoZGVzdGluYXRpb246IERlc3RpbmF0aW9uKSA9PiB2b2lkO1xyXG5cclxuICBjb25zdHJ1Y3RvcihhcHA6IEFwcCwgZGVzdGluYXRpb25zOiBEZXN0aW5hdGlvbltdLCBvbkNob29zZTogKGRlc3RpbmF0aW9uOiBEZXN0aW5hdGlvbikgPT4gdm9pZCkge1xyXG4gICAgc3VwZXIoYXBwKTtcclxuICAgIHRoaXMuZGVzdGluYXRpb25zID0gZGVzdGluYXRpb25zO1xyXG4gICAgdGhpcy5vbkNob29zZSA9IG9uQ2hvb3NlO1xyXG4gICAgdGhpcy5zZXRQbGFjZWhvbGRlcihcIkNob29zZSBhIGRlc3RpbmF0aW9uIHRvIHBvc3NlIHRvLi4uXCIpO1xyXG4gIH1cclxuXHJcbiAgZ2V0U3VnZ2VzdGlvbnMocXVlcnk6IHN0cmluZyk6IERlc3RpbmF0aW9uW10ge1xyXG4gICAgY29uc3QgbG93ZXIgPSBxdWVyeS50b0xvd2VyQ2FzZSgpO1xyXG4gICAgcmV0dXJuIHRoaXMuZGVzdGluYXRpb25zLmZpbHRlcihcclxuICAgICAgKGQpID0+XHJcbiAgICAgICAgZC5uYW1lLnRvTG93ZXJDYXNlKCkuaW5jbHVkZXMobG93ZXIpIHx8XHJcbiAgICAgICAgZC51cmwudG9Mb3dlckNhc2UoKS5pbmNsdWRlcyhsb3dlciksXHJcbiAgICApO1xyXG4gIH1cclxuXHJcbiAgcmVuZGVyU3VnZ2VzdGlvbihkZXN0aW5hdGlvbjogRGVzdGluYXRpb24sIGVsOiBIVE1MRWxlbWVudCkge1xyXG4gICAgZWwuY3JlYXRlRWwoXCJkaXZcIiwgeyB0ZXh0OiBkZXN0aW5hdGlvbi5uYW1lLCBjbHM6IFwic3VnZ2VzdGlvbi10aXRsZVwiIH0pO1xyXG4gICAgZWwuY3JlYXRlRWwoXCJzbWFsbFwiLCB7IHRleHQ6IGRlc3RpbmF0aW9uLnVybCwgY2xzOiBcInN1Z2dlc3Rpb24tbm90ZVwiIH0pO1xyXG4gIH1cclxuXHJcbiAgb25DaG9vc2VTdWdnZXN0aW9uKGRlc3RpbmF0aW9uOiBEZXN0aW5hdGlvbikge1xyXG4gICAgdGhpcy5vbkNob29zZShkZXN0aW5hdGlvbik7XHJcbiAgfVxyXG59XHJcblxyXG4vKiBcdTI1MDBcdTI1MDBcdTI1MDAgU2V0dGluZ3MgVGFiIFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMCAqL1xyXG5cclxuY2xhc3MgUG9zc2VQdWJsaXNoZXJTZXR0aW5nVGFiIGV4dGVuZHMgUGx1Z2luU2V0dGluZ1RhYiB7XHJcbiAgcGx1Z2luOiBQb3NzZVB1Ymxpc2hlclBsdWdpbjtcclxuXHJcbiAgY29uc3RydWN0b3IoYXBwOiBBcHAsIHBsdWdpbjogUG9zc2VQdWJsaXNoZXJQbHVnaW4pIHtcclxuICAgIHN1cGVyKGFwcCwgcGx1Z2luKTtcclxuICAgIHRoaXMucGx1Z2luID0gcGx1Z2luO1xyXG4gIH1cclxuXHJcbiAgZGlzcGxheSgpOiB2b2lkIHtcclxuICAgIGNvbnN0IHsgY29udGFpbmVyRWwgfSA9IHRoaXM7XHJcbiAgICBjb250YWluZXJFbC5lbXB0eSgpO1xyXG5cclxuICAgIG5ldyBTZXR0aW5nKGNvbnRhaW5lckVsKS5zZXROYW1lKFwiWW91ciBjYW5vbmljYWwgc2l0ZVwiKS5zZXRIZWFkaW5nKCk7XHJcblxyXG4gICAgbmV3IFNldHRpbmcoY29udGFpbmVyRWwpXHJcbiAgICAgIC5zZXROYW1lKFwiQ2Fub25pY2FsIGJhc2UgVVJMXCIpXHJcbiAgICAgIC5zZXREZXNjKFwiWW91ciBvd24gc2l0ZSdzIHJvb3QgVVJMLiBFdmVyeSBwdWJsaXNoZWQgcG9zdCB3aWxsIGluY2x1ZGUgYSBjYW5vbmljYWwgVVJMIHBvaW50aW5nIGhlcmUgXHUyMDE0IHRoZSBvcmlnaW5hbCB5b3Ugb3duLlwiKVxyXG4gICAgICAuYWRkVGV4dCgodGV4dCkgPT5cclxuICAgICAgICB0ZXh0XHJcbiAgICAgICAgICAuc2V0UGxhY2Vob2xkZXIoXCJodHRwczovL3lvdXJzaXRlLmNvbVwiKVxyXG4gICAgICAgICAgLnNldFZhbHVlKHRoaXMucGx1Z2luLnNldHRpbmdzLmNhbm9uaWNhbEJhc2VVcmwpXHJcbiAgICAgICAgICAub25DaGFuZ2UoYXN5bmMgKHZhbHVlKSA9PiB7XHJcbiAgICAgICAgICAgIHRoaXMucGx1Z2luLnNldHRpbmdzLmNhbm9uaWNhbEJhc2VVcmwgPSB2YWx1ZTtcclxuICAgICAgICAgICAgaWYgKHZhbHVlICYmICF2YWx1ZS5zdGFydHNXaXRoKFwiaHR0cHM6Ly9cIikgJiYgIXZhbHVlLnN0YXJ0c1dpdGgoXCJodHRwOi8vbG9jYWxob3N0XCIpKSB7XHJcbiAgICAgICAgICAgICAgbmV3IE5vdGljZShcIldhcm5pbmc6IGNhbm9uaWNhbCBiYXNlIFVSTCBzaG91bGQgc3RhcnQgd2l0aCBIVFRQUzovL1wiKTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICBhd2FpdCB0aGlzLnBsdWdpbi5zYXZlU2V0dGluZ3MoKTtcclxuICAgICAgICAgIH0pLFxyXG4gICAgICApO1xyXG5cclxuICAgIG5ldyBTZXR0aW5nKGNvbnRhaW5lckVsKS5zZXROYW1lKFwiRGVzdGluYXRpb25zXCIpLnNldEhlYWRpbmcoKTtcclxuXHJcbiAgICB0aGlzLnBsdWdpbi5zZXR0aW5ncy5kZXN0aW5hdGlvbnMuZm9yRWFjaCgoZGVzdGluYXRpb24sIGluZGV4KSA9PiB7XHJcbiAgICAgIGNvbnN0IGRlc3RDb250YWluZXIgPSBjb250YWluZXJFbC5jcmVhdGVEaXYoe1xyXG4gICAgICAgIGNsczogXCJwb3NzZS1wdWJsaXNoZXItc2l0ZVwiLFxyXG4gICAgICB9KTtcclxuICAgICAgbmV3IFNldHRpbmcoZGVzdENvbnRhaW5lcikuc2V0TmFtZShkZXN0aW5hdGlvbi5uYW1lIHx8IGBEZXN0aW5hdGlvbiAke2luZGV4ICsgMX1gKS5zZXRIZWFkaW5nKCk7XHJcblxyXG4gICAgICBuZXcgU2V0dGluZyhkZXN0Q29udGFpbmVyKVxyXG4gICAgICAgIC5zZXROYW1lKFwiRGVzdGluYXRpb24gbmFtZVwiKVxyXG4gICAgICAgIC5zZXREZXNjKFwiQSBsYWJlbCBmb3IgdGhpcyBkZXN0aW5hdGlvbiAoZS5nLiBNeSBibG9nKVwiKVxyXG4gICAgICAgIC5hZGRUZXh0KCh0ZXh0KSA9PlxyXG4gICAgICAgICAgdGV4dFxyXG4gICAgICAgICAgICAuc2V0UGxhY2Vob2xkZXIoXCJNeSBzaXRlXCIpXHJcbiAgICAgICAgICAgIC5zZXRWYWx1ZShkZXN0aW5hdGlvbi5uYW1lKVxyXG4gICAgICAgICAgICAub25DaGFuZ2UoYXN5bmMgKHZhbHVlKSA9PiB7XHJcbiAgICAgICAgICAgICAgdGhpcy5wbHVnaW4uc2V0dGluZ3MuZGVzdGluYXRpb25zW2luZGV4XS5uYW1lID0gdmFsdWU7XHJcbiAgICAgICAgICAgICAgYXdhaXQgdGhpcy5wbHVnaW4uc2F2ZVNldHRpbmdzKCk7XHJcbiAgICAgICAgICAgIH0pLFxyXG4gICAgICAgICk7XHJcblxyXG4gICAgICBuZXcgU2V0dGluZyhkZXN0Q29udGFpbmVyKVxyXG4gICAgICAgIC5zZXROYW1lKFwiVHlwZVwiKVxyXG4gICAgICAgIC5zZXREZXNjKFwiUGxhdGZvcm0gdG8gcHVibGlzaCB0b1wiKVxyXG4gICAgICAgIC5hZGREcm9wZG93bigoZGQpID0+XHJcbiAgICAgICAgICBkZFxyXG4gICAgICAgICAgICAuYWRkT3B0aW9uKFwiY3VzdG9tLWFwaVwiLCBcIkN1c3RvbSBBUElcIilcclxuICAgICAgICAgICAgLmFkZE9wdGlvbihcImRldnRvXCIsIFwiRGV2LnRvXCIpXHJcbiAgICAgICAgICAgIC5hZGRPcHRpb24oXCJtYXN0b2RvblwiLCBcIk1hc3RvZG9uXCIpXHJcbiAgICAgICAgICAgIC5hZGRPcHRpb24oXCJibHVlc2t5XCIsIFwiQmx1ZXNreVwiKVxyXG4gICAgICAgICAgICAuYWRkT3B0aW9uKFwibWVkaXVtXCIsIFwiTWVkaXVtXCIpXHJcbiAgICAgICAgICAgIC5hZGRPcHRpb24oXCJyZWRkaXRcIiwgXCJSZWRkaXRcIilcclxuICAgICAgICAgICAgLmFkZE9wdGlvbihcInRocmVhZHNcIiwgXCJUaHJlYWRzXCIpXHJcbiAgICAgICAgICAgIC5hZGRPcHRpb24oXCJsaW5rZWRpblwiLCBcIkxpbmtlZEluXCIpXHJcbiAgICAgICAgICAgIC5hZGRPcHRpb24oXCJlY2VuY3lcIiwgXCJFY2VuY3lcIilcclxuICAgICAgICAgICAgLnNldFZhbHVlKGRlc3RpbmF0aW9uLnR5cGUgfHwgXCJjdXN0b20tYXBpXCIpXHJcbiAgICAgICAgICAgIC5vbkNoYW5nZShhc3luYyAodmFsdWUpID0+IHtcclxuICAgICAgICAgICAgICB0aGlzLnBsdWdpbi5zZXR0aW5ncy5kZXN0aW5hdGlvbnNbaW5kZXhdLnR5cGUgPSB2YWx1ZSBhcyBEZXN0aW5hdGlvblR5cGU7XHJcbiAgICAgICAgICAgICAgYXdhaXQgdGhpcy5wbHVnaW4uc2F2ZVNldHRpbmdzKCk7XHJcbiAgICAgICAgICAgICAgdGhpcy5kaXNwbGF5KCk7XHJcbiAgICAgICAgICAgIH0pLFxyXG4gICAgICAgICk7XHJcblxyXG4gICAgICBjb25zdCBkZXN0VHlwZSA9IGRlc3RpbmF0aW9uLnR5cGUgfHwgXCJjdXN0b20tYXBpXCI7XHJcblxyXG4gICAgICBpZiAoZGVzdFR5cGUgPT09IFwiY3VzdG9tLWFwaVwiKSB7XHJcbiAgICAgICAgbmV3IFNldHRpbmcoZGVzdENvbnRhaW5lcilcclxuICAgICAgICAgIC5zZXROYW1lKFwiU2l0ZSBVUkxcIilcclxuICAgICAgICAgIC5zZXREZXNjKFwiWW91ciBzaXRlJ3MgYmFzZSBVUkwgKG11c3Qgc3RhcnQgd2l0aCBIVFRQUzovLylcIilcclxuICAgICAgICAgIC5hZGRUZXh0KCh0ZXh0KSA9PlxyXG4gICAgICAgICAgICB0ZXh0XHJcbiAgICAgICAgICAgICAgLnNldFBsYWNlaG9sZGVyKFwiaHR0cHM6Ly9leGFtcGxlLmNvbVwiKVxyXG4gICAgICAgICAgICAgIC5zZXRWYWx1ZShkZXN0aW5hdGlvbi51cmwgfHwgXCJcIilcclxuICAgICAgICAgICAgICAub25DaGFuZ2UoYXN5bmMgKHZhbHVlKSA9PiB7XHJcbiAgICAgICAgICAgICAgICB0aGlzLnBsdWdpbi5zZXR0aW5ncy5kZXN0aW5hdGlvbnNbaW5kZXhdLnVybCA9IHZhbHVlO1xyXG4gICAgICAgICAgICAgICAgaWYgKHZhbHVlICYmICF2YWx1ZS5zdGFydHNXaXRoKFwiaHR0cHM6Ly9cIikgJiYgIXZhbHVlLnN0YXJ0c1dpdGgoXCJodHRwOi8vbG9jYWxob3N0XCIpKSB7XHJcbiAgICAgICAgICAgICAgICAgIG5ldyBOb3RpY2UoXCJXYXJuaW5nOiBkZXN0aW5hdGlvbiBVUkwgc2hvdWxkIHN0YXJ0IHdpdGggSFRUUFM6Ly9cIik7XHJcbiAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICBhd2FpdCB0aGlzLnBsdWdpbi5zYXZlU2V0dGluZ3MoKTtcclxuICAgICAgICAgICAgICB9KSxcclxuICAgICAgICAgICk7XHJcbiAgICAgICAgbmV3IFNldHRpbmcoZGVzdENvbnRhaW5lcilcclxuICAgICAgICAgIC5zZXROYW1lKFwiQVBJIGtleVwiKVxyXG4gICAgICAgICAgLnNldERlc2MoXCJgUFVCTElTSF9BUElfS0VZYCBmcm9tIHlvdXIgc2l0ZSdzIGVudmlyb25tZW50XCIpXHJcbiAgICAgICAgICAuYWRkVGV4dCgodGV4dCkgPT4ge1xyXG4gICAgICAgICAgICB0ZXh0XHJcbiAgICAgICAgICAgICAgLnNldFBsYWNlaG9sZGVyKFwiRW50ZXIgQVBJIGtleVwiKVxyXG4gICAgICAgICAgICAgIC5zZXRWYWx1ZShkZXN0aW5hdGlvbi5hcGlLZXkgfHwgXCJcIilcclxuICAgICAgICAgICAgICAub25DaGFuZ2UoYXN5bmMgKHZhbHVlKSA9PiB7XHJcbiAgICAgICAgICAgICAgICB0aGlzLnBsdWdpbi5zZXR0aW5ncy5kZXN0aW5hdGlvbnNbaW5kZXhdLmFwaUtleSA9IHZhbHVlO1xyXG4gICAgICAgICAgICAgICAgYXdhaXQgdGhpcy5wbHVnaW4uc2F2ZVNldHRpbmdzKCk7XHJcbiAgICAgICAgICAgICAgfSk7XHJcbiAgICAgICAgICAgIHRleHQuaW5wdXRFbC50eXBlID0gXCJwYXNzd29yZFwiO1xyXG4gICAgICAgICAgICB0ZXh0LmlucHV0RWwuYXV0b2NvbXBsZXRlID0gXCJvZmZcIjtcclxuICAgICAgICAgIH0pO1xyXG4gICAgICB9IGVsc2UgaWYgKGRlc3RUeXBlID09PSBcImRldnRvXCIpIHtcclxuICAgICAgICBuZXcgU2V0dGluZyhkZXN0Q29udGFpbmVyKVxyXG4gICAgICAgICAgLnNldE5hbWUoXCJEZXYudG8gQVBJIGtleVwiKVxyXG4gICAgICAgICAgLnNldERlc2MoXCJGcm9tIGh0dHBzOi8vZGV2LnRvL3NldHRpbmdzL2V4dGVuc2lvbnNcIilcclxuICAgICAgICAgIC5hZGRUZXh0KCh0ZXh0KSA9PiB7XHJcbiAgICAgICAgICAgIHRleHRcclxuICAgICAgICAgICAgICAuc2V0UGxhY2Vob2xkZXIoXCJFbnRlciBkZXYudG8gQVBJIGtleVwiKVxyXG4gICAgICAgICAgICAgIC5zZXRWYWx1ZShkZXN0aW5hdGlvbi5hcGlLZXkgfHwgXCJcIilcclxuICAgICAgICAgICAgICAub25DaGFuZ2UoYXN5bmMgKHZhbHVlKSA9PiB7XHJcbiAgICAgICAgICAgICAgICB0aGlzLnBsdWdpbi5zZXR0aW5ncy5kZXN0aW5hdGlvbnNbaW5kZXhdLmFwaUtleSA9IHZhbHVlO1xyXG4gICAgICAgICAgICAgICAgYXdhaXQgdGhpcy5wbHVnaW4uc2F2ZVNldHRpbmdzKCk7XHJcbiAgICAgICAgICAgICAgfSk7XHJcbiAgICAgICAgICAgIHRleHQuaW5wdXRFbC50eXBlID0gXCJwYXNzd29yZFwiO1xyXG4gICAgICAgICAgICB0ZXh0LmlucHV0RWwuYXV0b2NvbXBsZXRlID0gXCJvZmZcIjtcclxuICAgICAgICAgIH0pO1xyXG4gICAgICB9IGVsc2UgaWYgKGRlc3RUeXBlID09PSBcIm1hc3RvZG9uXCIpIHtcclxuICAgICAgICBuZXcgU2V0dGluZyhkZXN0Q29udGFpbmVyKVxyXG4gICAgICAgICAgLnNldE5hbWUoXCJJbnN0YW5jZSBVUkxcIilcclxuICAgICAgICAgIC5zZXREZXNjKFwiWW91ciBNYXN0b2RvbiBpbnN0YW5jZSAoZS5nLiBodHRwczovL21hc3RvZG9uLnNvY2lhbClcIilcclxuICAgICAgICAgIC5hZGRUZXh0KCh0ZXh0KSA9PlxyXG4gICAgICAgICAgICB0ZXh0XHJcbiAgICAgICAgICAgICAgLnNldFBsYWNlaG9sZGVyKFwiSFRUUFM6Ly9tYXN0b2Rvbi5zb2NpYWxcIilcclxuICAgICAgICAgICAgICAuc2V0VmFsdWUoZGVzdGluYXRpb24uaW5zdGFuY2VVcmwgfHwgXCJcIilcclxuICAgICAgICAgICAgICAub25DaGFuZ2UoYXN5bmMgKHZhbHVlKSA9PiB7XHJcbiAgICAgICAgICAgICAgICB0aGlzLnBsdWdpbi5zZXR0aW5ncy5kZXN0aW5hdGlvbnNbaW5kZXhdLmluc3RhbmNlVXJsID0gdmFsdWU7XHJcbiAgICAgICAgICAgICAgICBhd2FpdCB0aGlzLnBsdWdpbi5zYXZlU2V0dGluZ3MoKTtcclxuICAgICAgICAgICAgICB9KSxcclxuICAgICAgICAgICk7XHJcbiAgICAgICAgbmV3IFNldHRpbmcoZGVzdENvbnRhaW5lcilcclxuICAgICAgICAgIC5zZXROYW1lKFwiQWNjZXNzIHRva2VuXCIpXHJcbiAgICAgICAgICAuc2V0RGVzYyhcIkZyb20geW91ciBtYXN0b2RvbiBhY2NvdW50OiBzZXR0aW5ncyBcdTIxOTIgZGV2ZWxvcG1lbnQgXHUyMTkyIG5ldyBhcHBsaWNhdGlvblwiKVxyXG4gICAgICAgICAgLmFkZFRleHQoKHRleHQpID0+IHtcclxuICAgICAgICAgICAgdGV4dFxyXG4gICAgICAgICAgICAgIC5zZXRQbGFjZWhvbGRlcihcIkVudGVyIGFjY2VzcyB0b2tlblwiKVxyXG4gICAgICAgICAgICAgIC5zZXRWYWx1ZShkZXN0aW5hdGlvbi5hY2Nlc3NUb2tlbiB8fCBcIlwiKVxyXG4gICAgICAgICAgICAgIC5vbkNoYW5nZShhc3luYyAodmFsdWUpID0+IHtcclxuICAgICAgICAgICAgICAgIHRoaXMucGx1Z2luLnNldHRpbmdzLmRlc3RpbmF0aW9uc1tpbmRleF0uYWNjZXNzVG9rZW4gPSB2YWx1ZTtcclxuICAgICAgICAgICAgICAgIGF3YWl0IHRoaXMucGx1Z2luLnNhdmVTZXR0aW5ncygpO1xyXG4gICAgICAgICAgICAgIH0pO1xyXG4gICAgICAgICAgICB0ZXh0LmlucHV0RWwudHlwZSA9IFwicGFzc3dvcmRcIjtcclxuICAgICAgICAgICAgdGV4dC5pbnB1dEVsLmF1dG9jb21wbGV0ZSA9IFwib2ZmXCI7XHJcbiAgICAgICAgICB9KTtcclxuICAgICAgfSBlbHNlIGlmIChkZXN0VHlwZSA9PT0gXCJibHVlc2t5XCIpIHtcclxuICAgICAgICBuZXcgU2V0dGluZyhkZXN0Q29udGFpbmVyKVxyXG4gICAgICAgICAgLnNldE5hbWUoXCJCbHVlc2t5IGhhbmRsZVwiKVxyXG4gICAgICAgICAgLnNldERlc2MoXCJZb3VyIGhhbmRsZSAoZS5nLiBZb3VybmFtZS5ic2t5LnNvY2lhbClcIilcclxuICAgICAgICAgIC5hZGRUZXh0KCh0ZXh0KSA9PlxyXG4gICAgICAgICAgICB0ZXh0XHJcbiAgICAgICAgICAgICAgLnNldFBsYWNlaG9sZGVyKFwiWW91cm5hbWUuYnNreS5zb2NpYWxcIilcclxuICAgICAgICAgICAgICAuc2V0VmFsdWUoZGVzdGluYXRpb24uaGFuZGxlIHx8IFwiXCIpXHJcbiAgICAgICAgICAgICAgLm9uQ2hhbmdlKGFzeW5jICh2YWx1ZSkgPT4ge1xyXG4gICAgICAgICAgICAgICAgdGhpcy5wbHVnaW4uc2V0dGluZ3MuZGVzdGluYXRpb25zW2luZGV4XS5oYW5kbGUgPSB2YWx1ZTtcclxuICAgICAgICAgICAgICAgIGF3YWl0IHRoaXMucGx1Z2luLnNhdmVTZXR0aW5ncygpO1xyXG4gICAgICAgICAgICAgIH0pLFxyXG4gICAgICAgICAgKTtcclxuICAgICAgICBuZXcgU2V0dGluZyhkZXN0Q29udGFpbmVyKVxyXG4gICAgICAgICAgLnNldE5hbWUoXCJBcHAgcGFzc3dvcmRcIilcclxuICAgICAgICAgIC5zZXREZXNjKFwiRnJvbSBodHRwczovL2Jza3kuYXBwL3NldHRpbmdzL2FwcC1wYXNzd29yZHMgXHUyMDE0IE5PVCB5b3VyIGxvZ2luIHBhc3N3b3JkXCIpXHJcbiAgICAgICAgICAuYWRkVGV4dCgodGV4dCkgPT4ge1xyXG4gICAgICAgICAgICB0ZXh0XHJcbiAgICAgICAgICAgICAgLnNldFBsYWNlaG9sZGVyKFwiWHh4eC14eHh4LXh4eHgteHh4eFwiKVxyXG4gICAgICAgICAgICAgIC5zZXRWYWx1ZShkZXN0aW5hdGlvbi5hcHBQYXNzd29yZCB8fCBcIlwiKVxyXG4gICAgICAgICAgICAgIC5vbkNoYW5nZShhc3luYyAodmFsdWUpID0+IHtcclxuICAgICAgICAgICAgICAgIHRoaXMucGx1Z2luLnNldHRpbmdzLmRlc3RpbmF0aW9uc1tpbmRleF0uYXBwUGFzc3dvcmQgPSB2YWx1ZTtcclxuICAgICAgICAgICAgICAgIGF3YWl0IHRoaXMucGx1Z2luLnNhdmVTZXR0aW5ncygpO1xyXG4gICAgICAgICAgICAgIH0pO1xyXG4gICAgICAgICAgICB0ZXh0LmlucHV0RWwudHlwZSA9IFwicGFzc3dvcmRcIjtcclxuICAgICAgICAgICAgdGV4dC5pbnB1dEVsLmF1dG9jb21wbGV0ZSA9IFwib2ZmXCI7XHJcbiAgICAgICAgICB9KTtcclxuICAgICAgfSBlbHNlIGlmIChkZXN0VHlwZSA9PT0gXCJtZWRpdW1cIikge1xyXG4gICAgICAgIG5ldyBTZXR0aW5nKGRlc3RDb250YWluZXIpXHJcbiAgICAgICAgICAuc2V0TmFtZShcIkFQSSBub3RpY2VcIilcclxuICAgICAgICAgIC5zZXREZXNjKFwiVGhlIG1lZGl1bSBBUEkgd2FzIGFyY2hpdmVkIGluIG1hcmNoIDIwMjMuIEl0IG1heSBzdGlsbCB3b3JrIGJ1dCBjb3VsZCBiZSBkaXNjb250aW51ZWQgYXQgYW55IHRpbWUuXCIpO1xyXG4gICAgICAgIG5ldyBTZXR0aW5nKGRlc3RDb250YWluZXIpXHJcbiAgICAgICAgICAuc2V0TmFtZShcIkludGVncmF0aW9uIHRva2VuXCIpXHJcbiAgICAgICAgICAuc2V0RGVzYyhcIkZyb20gbWVkaXVtLmNvbSBcdTIxOTIgc2V0dGluZ3MgXHUyMTkyIHNlY3VyaXR5IGFuZCBhcHBzIFx1MjE5MiBpbnRlZ3JhdGlvbiB0b2tlbnNcIilcclxuICAgICAgICAgIC5hZGRUZXh0KCh0ZXh0KSA9PiB7XHJcbiAgICAgICAgICAgIHRleHRcclxuICAgICAgICAgICAgICAuc2V0UGxhY2Vob2xkZXIoXCJFbnRlciBtZWRpdW0gaW50ZWdyYXRpb24gdG9rZW5cIilcclxuICAgICAgICAgICAgICAuc2V0VmFsdWUoZGVzdGluYXRpb24ubWVkaXVtVG9rZW4gfHwgXCJcIilcclxuICAgICAgICAgICAgICAub25DaGFuZ2UoYXN5bmMgKHZhbHVlKSA9PiB7XHJcbiAgICAgICAgICAgICAgICB0aGlzLnBsdWdpbi5zZXR0aW5ncy5kZXN0aW5hdGlvbnNbaW5kZXhdLm1lZGl1bVRva2VuID0gdmFsdWU7XHJcbiAgICAgICAgICAgICAgICBhd2FpdCB0aGlzLnBsdWdpbi5zYXZlU2V0dGluZ3MoKTtcclxuICAgICAgICAgICAgICB9KTtcclxuICAgICAgICAgICAgdGV4dC5pbnB1dEVsLnR5cGUgPSBcInBhc3N3b3JkXCI7XHJcbiAgICAgICAgICAgIHRleHQuaW5wdXRFbC5hdXRvY29tcGxldGUgPSBcIm9mZlwiO1xyXG4gICAgICAgICAgfSk7XHJcbiAgICAgIH0gZWxzZSBpZiAoZGVzdFR5cGUgPT09IFwicmVkZGl0XCIpIHtcclxuICAgICAgICBuZXcgU2V0dGluZyhkZXN0Q29udGFpbmVyKVxyXG4gICAgICAgICAgLnNldE5hbWUoXCJDbGllbnQgSURcIilcclxuICAgICAgICAgIC5zZXREZXNjKFwiRnJvbSByZWRkaXQuY29tL3ByZWZzL2FwcHMgXHUyMDE0IGNyZWF0ZSBhIFxcXCJzY3JpcHRcXFwiIHR5cGUgYXBwXCIpXHJcbiAgICAgICAgICAuYWRkVGV4dCgodGV4dCkgPT5cclxuICAgICAgICAgICAgdGV4dFxyXG4gICAgICAgICAgICAgIC5zZXRQbGFjZWhvbGRlcihcIkNsaWVudCBJRFwiKVxyXG4gICAgICAgICAgICAgIC5zZXRWYWx1ZShkZXN0aW5hdGlvbi5yZWRkaXRDbGllbnRJZCB8fCBcIlwiKVxyXG4gICAgICAgICAgICAgIC5vbkNoYW5nZShhc3luYyAodmFsdWUpID0+IHtcclxuICAgICAgICAgICAgICAgIHRoaXMucGx1Z2luLnNldHRpbmdzLmRlc3RpbmF0aW9uc1tpbmRleF0ucmVkZGl0Q2xpZW50SWQgPSB2YWx1ZTtcclxuICAgICAgICAgICAgICAgIGF3YWl0IHRoaXMucGx1Z2luLnNhdmVTZXR0aW5ncygpO1xyXG4gICAgICAgICAgICAgIH0pLFxyXG4gICAgICAgICAgKTtcclxuICAgICAgICBuZXcgU2V0dGluZyhkZXN0Q29udGFpbmVyKVxyXG4gICAgICAgICAgLnNldE5hbWUoXCJDbGllbnQgc2VjcmV0XCIpXHJcbiAgICAgICAgICAuYWRkVGV4dCgodGV4dCkgPT4ge1xyXG4gICAgICAgICAgICB0ZXh0XHJcbiAgICAgICAgICAgICAgLnNldFBsYWNlaG9sZGVyKFwiQ2xpZW50IHNlY3JldFwiKVxyXG4gICAgICAgICAgICAgIC5zZXRWYWx1ZShkZXN0aW5hdGlvbi5yZWRkaXRDbGllbnRTZWNyZXQgfHwgXCJcIilcclxuICAgICAgICAgICAgICAub25DaGFuZ2UoYXN5bmMgKHZhbHVlKSA9PiB7XHJcbiAgICAgICAgICAgICAgICB0aGlzLnBsdWdpbi5zZXR0aW5ncy5kZXN0aW5hdGlvbnNbaW5kZXhdLnJlZGRpdENsaWVudFNlY3JldCA9IHZhbHVlO1xyXG4gICAgICAgICAgICAgICAgYXdhaXQgdGhpcy5wbHVnaW4uc2F2ZVNldHRpbmdzKCk7XHJcbiAgICAgICAgICAgICAgfSk7XHJcbiAgICAgICAgICAgIHRleHQuaW5wdXRFbC50eXBlID0gXCJwYXNzd29yZFwiO1xyXG4gICAgICAgICAgICB0ZXh0LmlucHV0RWwuYXV0b2NvbXBsZXRlID0gXCJvZmZcIjtcclxuICAgICAgICAgIH0pO1xyXG4gICAgICAgIG5ldyBTZXR0aW5nKGRlc3RDb250YWluZXIpXHJcbiAgICAgICAgICAuc2V0TmFtZShcIlJlZnJlc2ggdG9rZW5cIilcclxuICAgICAgICAgIC5zZXREZXNjKFwiQXV0aG9yaXphdGlvbiByZWZyZXNoIHRva2VuIGZvciB5b3VyIFJlZGRpdCBhY2NvdW50XCIpXHJcbiAgICAgICAgICAuYWRkVGV4dCgodGV4dCkgPT4ge1xyXG4gICAgICAgICAgICB0ZXh0XHJcbiAgICAgICAgICAgICAgLnNldFBsYWNlaG9sZGVyKFwiUmVmcmVzaCB0b2tlblwiKVxyXG4gICAgICAgICAgICAgIC5zZXRWYWx1ZShkZXN0aW5hdGlvbi5yZWRkaXRSZWZyZXNoVG9rZW4gfHwgXCJcIilcclxuICAgICAgICAgICAgICAub25DaGFuZ2UoYXN5bmMgKHZhbHVlKSA9PiB7XHJcbiAgICAgICAgICAgICAgICB0aGlzLnBsdWdpbi5zZXR0aW5ncy5kZXN0aW5hdGlvbnNbaW5kZXhdLnJlZGRpdFJlZnJlc2hUb2tlbiA9IHZhbHVlO1xyXG4gICAgICAgICAgICAgICAgYXdhaXQgdGhpcy5wbHVnaW4uc2F2ZVNldHRpbmdzKCk7XHJcbiAgICAgICAgICAgICAgfSk7XHJcbiAgICAgICAgICAgIHRleHQuaW5wdXRFbC50eXBlID0gXCJwYXNzd29yZFwiO1xyXG4gICAgICAgICAgICB0ZXh0LmlucHV0RWwuYXV0b2NvbXBsZXRlID0gXCJvZmZcIjtcclxuICAgICAgICAgIH0pO1xyXG4gICAgICAgIG5ldyBTZXR0aW5nKGRlc3RDb250YWluZXIpXHJcbiAgICAgICAgICAuc2V0TmFtZShcIlJlZGRpdCB1c2VybmFtZVwiKVxyXG4gICAgICAgICAgLmFkZFRleHQoKHRleHQpID0+XHJcbiAgICAgICAgICAgIHRleHRcclxuICAgICAgICAgICAgICAuc2V0UGxhY2Vob2xkZXIoXCJVL3lvdXJuYW1lXCIpXHJcbiAgICAgICAgICAgICAgLnNldFZhbHVlKGRlc3RpbmF0aW9uLnJlZGRpdFVzZXJuYW1lIHx8IFwiXCIpXHJcbiAgICAgICAgICAgICAgLm9uQ2hhbmdlKGFzeW5jICh2YWx1ZSkgPT4ge1xyXG4gICAgICAgICAgICAgICAgdGhpcy5wbHVnaW4uc2V0dGluZ3MuZGVzdGluYXRpb25zW2luZGV4XS5yZWRkaXRVc2VybmFtZSA9IHZhbHVlO1xyXG4gICAgICAgICAgICAgICAgYXdhaXQgdGhpcy5wbHVnaW4uc2F2ZVNldHRpbmdzKCk7XHJcbiAgICAgICAgICAgICAgfSksXHJcbiAgICAgICAgICApO1xyXG4gICAgICAgIG5ldyBTZXR0aW5nKGRlc3RDb250YWluZXIpXHJcbiAgICAgICAgICAuc2V0TmFtZShcIkRlZmF1bHQgc3VicmVkZGl0XCIpXHJcbiAgICAgICAgICAuc2V0RGVzYyhcImUuZy4gci93ZWJkZXYgXHUyMDE0IGNhbiBiZSBvdmVycmlkZGVuIHBlciBub3RlIHdpdGggXFxcInN1YnJlZGRpdDpcXFwiIGZyb250bWF0dGVyXCIpXHJcbiAgICAgICAgICAuYWRkVGV4dCgodGV4dCkgPT5cclxuICAgICAgICAgICAgdGV4dFxyXG4gICAgICAgICAgICAgIC5zZXRQbGFjZWhvbGRlcihcIlIvc3VicmVkZGl0bmFtZVwiKVxyXG4gICAgICAgICAgICAgIC5zZXRWYWx1ZShkZXN0aW5hdGlvbi5yZWRkaXREZWZhdWx0U3VicmVkZGl0IHx8IFwiXCIpXHJcbiAgICAgICAgICAgICAgLm9uQ2hhbmdlKGFzeW5jICh2YWx1ZSkgPT4ge1xyXG4gICAgICAgICAgICAgICAgdGhpcy5wbHVnaW4uc2V0dGluZ3MuZGVzdGluYXRpb25zW2luZGV4XS5yZWRkaXREZWZhdWx0U3VicmVkZGl0ID0gdmFsdWU7XHJcbiAgICAgICAgICAgICAgICBhd2FpdCB0aGlzLnBsdWdpbi5zYXZlU2V0dGluZ3MoKTtcclxuICAgICAgICAgICAgICB9KSxcclxuICAgICAgICAgICk7XHJcbiAgICAgIH0gZWxzZSBpZiAoZGVzdFR5cGUgPT09IFwidGhyZWFkc1wiKSB7XHJcbiAgICAgICAgbmV3IFNldHRpbmcoZGVzdENvbnRhaW5lcilcclxuICAgICAgICAgIC5zZXROYW1lKFwiVGhyZWFkcyB1c2VyIElEXCIpXHJcbiAgICAgICAgICAuc2V0RGVzYyhcIllvdXIgbnVtZXJpYyB0aHJlYWRzL2luc3RhZ3JhbSB1c2VyIElEXCIpXHJcbiAgICAgICAgICAuYWRkVGV4dCgodGV4dCkgPT5cclxuICAgICAgICAgICAgdGV4dFxyXG4gICAgICAgICAgICAgIC5zZXRQbGFjZWhvbGRlcihcIjEyMzQ1Njc4OVwiKVxyXG4gICAgICAgICAgICAgIC5zZXRWYWx1ZShkZXN0aW5hdGlvbi50aHJlYWRzVXNlcklkIHx8IFwiXCIpXHJcbiAgICAgICAgICAgICAgLm9uQ2hhbmdlKGFzeW5jICh2YWx1ZSkgPT4ge1xyXG4gICAgICAgICAgICAgICAgdGhpcy5wbHVnaW4uc2V0dGluZ3MuZGVzdGluYXRpb25zW2luZGV4XS50aHJlYWRzVXNlcklkID0gdmFsdWU7XHJcbiAgICAgICAgICAgICAgICBhd2FpdCB0aGlzLnBsdWdpbi5zYXZlU2V0dGluZ3MoKTtcclxuICAgICAgICAgICAgICB9KSxcclxuICAgICAgICAgICk7XHJcbiAgICAgICAgbmV3IFNldHRpbmcoZGVzdENvbnRhaW5lcilcclxuICAgICAgICAgIC5zZXROYW1lKFwiQWNjZXNzIHRva2VuXCIpXHJcbiAgICAgICAgICAuc2V0RGVzYyhcIkxvbmctbGl2ZWQgdGhyZWFkcyBhY2Nlc3MgdG9rZW4gd2l0aCB0aHJlYWRzX2NvbnRlbnRfcHVibGlzaCBwZXJtaXNzaW9uXCIpXHJcbiAgICAgICAgICAuYWRkVGV4dCgodGV4dCkgPT4ge1xyXG4gICAgICAgICAgICB0ZXh0XHJcbiAgICAgICAgICAgICAgLnNldFBsYWNlaG9sZGVyKFwiRW50ZXIgYWNjZXNzIHRva2VuXCIpXHJcbiAgICAgICAgICAgICAgLnNldFZhbHVlKGRlc3RpbmF0aW9uLnRocmVhZHNBY2Nlc3NUb2tlbiB8fCBcIlwiKVxyXG4gICAgICAgICAgICAgIC5vbkNoYW5nZShhc3luYyAodmFsdWUpID0+IHtcclxuICAgICAgICAgICAgICAgIHRoaXMucGx1Z2luLnNldHRpbmdzLmRlc3RpbmF0aW9uc1tpbmRleF0udGhyZWFkc0FjY2Vzc1Rva2VuID0gdmFsdWU7XHJcbiAgICAgICAgICAgICAgICBhd2FpdCB0aGlzLnBsdWdpbi5zYXZlU2V0dGluZ3MoKTtcclxuICAgICAgICAgICAgICB9KTtcclxuICAgICAgICAgICAgdGV4dC5pbnB1dEVsLnR5cGUgPSBcInBhc3N3b3JkXCI7XHJcbiAgICAgICAgICAgIHRleHQuaW5wdXRFbC5hdXRvY29tcGxldGUgPSBcIm9mZlwiO1xyXG4gICAgICAgICAgfSk7XHJcbiAgICAgIH0gZWxzZSBpZiAoZGVzdFR5cGUgPT09IFwibGlua2VkaW5cIikge1xyXG4gICAgICAgIG5ldyBTZXR0aW5nKGRlc3RDb250YWluZXIpXHJcbiAgICAgICAgICAuc2V0TmFtZShcIkFjY2VzcyB0b2tlblwiKVxyXG4gICAgICAgICAgLnNldERlc2MoXCJBdXRob3JpemF0aW9uIGJlYXJlciB0b2tlbiB3aXRoIHdfbWVtYmVyX3NvY2lhbCBzY29wZVwiKVxyXG4gICAgICAgICAgLmFkZFRleHQoKHRleHQpID0+IHtcclxuICAgICAgICAgICAgdGV4dFxyXG4gICAgICAgICAgICAgIC5zZXRQbGFjZWhvbGRlcihcIkVudGVyIGFjY2VzcyB0b2tlblwiKVxyXG4gICAgICAgICAgICAgIC5zZXRWYWx1ZShkZXN0aW5hdGlvbi5saW5rZWRpbkFjY2Vzc1Rva2VuIHx8IFwiXCIpXHJcbiAgICAgICAgICAgICAgLm9uQ2hhbmdlKGFzeW5jICh2YWx1ZSkgPT4ge1xyXG4gICAgICAgICAgICAgICAgdGhpcy5wbHVnaW4uc2V0dGluZ3MuZGVzdGluYXRpb25zW2luZGV4XS5saW5rZWRpbkFjY2Vzc1Rva2VuID0gdmFsdWU7XHJcbiAgICAgICAgICAgICAgICBhd2FpdCB0aGlzLnBsdWdpbi5zYXZlU2V0dGluZ3MoKTtcclxuICAgICAgICAgICAgICB9KTtcclxuICAgICAgICAgICAgdGV4dC5pbnB1dEVsLnR5cGUgPSBcInBhc3N3b3JkXCI7XHJcbiAgICAgICAgICAgIHRleHQuaW5wdXRFbC5hdXRvY29tcGxldGUgPSBcIm9mZlwiO1xyXG4gICAgICAgICAgfSk7XHJcbiAgICAgICAgbmV3IFNldHRpbmcoZGVzdENvbnRhaW5lcilcclxuICAgICAgICAgIC5zZXROYW1lKFwiUGVyc29uIGlkZW50aWZpZXJcIilcclxuICAgICAgICAgIC5zZXREZXNjKFwiWW91ciBMaW5rZWRJbiBtZW1iZXIgaWRlbnRpZmllclwiKVxyXG4gICAgICAgICAgLmFkZFRleHQoKHRleHQpID0+XHJcbiAgICAgICAgICAgIHRleHRcclxuICAgICAgICAgICAgICAuc2V0UGxhY2Vob2xkZXIoXCJVcm46bGk6cGVyc29uOi4uLlwiKVxyXG4gICAgICAgICAgICAgIC5zZXRWYWx1ZShkZXN0aW5hdGlvbi5saW5rZWRpblBlcnNvblVybiB8fCBcIlwiKVxyXG4gICAgICAgICAgICAgIC5vbkNoYW5nZShhc3luYyAodmFsdWUpID0+IHtcclxuICAgICAgICAgICAgICAgIHRoaXMucGx1Z2luLnNldHRpbmdzLmRlc3RpbmF0aW9uc1tpbmRleF0ubGlua2VkaW5QZXJzb25Vcm4gPSB2YWx1ZTtcclxuICAgICAgICAgICAgICAgIGF3YWl0IHRoaXMucGx1Z2luLnNhdmVTZXR0aW5ncygpO1xyXG4gICAgICAgICAgICAgIH0pLFxyXG4gICAgICAgICAgKTtcclxuICAgICAgfSBlbHNlIGlmIChkZXN0VHlwZSA9PT0gXCJlY2VuY3lcIikge1xyXG4gICAgICAgIG5ldyBTZXR0aW5nKGRlc3RDb250YWluZXIpXHJcbiAgICAgICAgICAuc2V0TmFtZShcIlVzZXJuYW1lXCIpXHJcbiAgICAgICAgICAuc2V0RGVzYyhcIllvdXIgYWNjb3VudCBuYW1lIG9uIGh0dHBzOi8vZWNlbmN5LmNvbSAod2l0aG91dCBAKVwiKVxyXG4gICAgICAgICAgLmFkZFRleHQoKHRleHQpID0+XHJcbiAgICAgICAgICAgIHRleHRcclxuICAgICAgICAgICAgICAuc2V0UGxhY2Vob2xkZXIoXCJZb3VyIHVzZXJuYW1lXCIpXHJcbiAgICAgICAgICAgICAgLnNldFZhbHVlKGRlc3RpbmF0aW9uLmhpdmVVc2VybmFtZSB8fCBcIlwiKVxyXG4gICAgICAgICAgICAgIC5vbkNoYW5nZShhc3luYyAodmFsdWUpID0+IHtcclxuICAgICAgICAgICAgICAgIHRoaXMucGx1Z2luLnNldHRpbmdzLmRlc3RpbmF0aW9uc1tpbmRleF0uaGl2ZVVzZXJuYW1lID0gdmFsdWU7XHJcbiAgICAgICAgICAgICAgICBhd2FpdCB0aGlzLnBsdWdpbi5zYXZlU2V0dGluZ3MoKTtcclxuICAgICAgICAgICAgICB9KSxcclxuICAgICAgICAgICk7XHJcbiAgICAgICAgbmV3IFNldHRpbmcoZGVzdENvbnRhaW5lcilcclxuICAgICAgICAgIC5zZXROYW1lKFwiUG9zdGluZyBrZXlcIilcclxuICAgICAgICAgIC5zZXREZXNjKFwiWW91ciBwcml2YXRlIHBvc3Rpbmcga2V5IGZyb20gaHR0cHM6Ly9lY2VuY3kuY29tIChub3QgdGhlIG93bmVyIG9yIGFjdGl2ZSBrZXkpXCIpXHJcbiAgICAgICAgICAuYWRkVGV4dCgodGV4dCkgPT4ge1xyXG4gICAgICAgICAgICB0ZXh0XHJcbiAgICAgICAgICAgICAgLnNldFBsYWNlaG9sZGVyKFwiNWsuLi5cIilcclxuICAgICAgICAgICAgICAuc2V0VmFsdWUoZGVzdGluYXRpb24uaGl2ZVBvc3RpbmdLZXkgfHwgXCJcIilcclxuICAgICAgICAgICAgICAub25DaGFuZ2UoYXN5bmMgKHZhbHVlKSA9PiB7XHJcbiAgICAgICAgICAgICAgICB0aGlzLnBsdWdpbi5zZXR0aW5ncy5kZXN0aW5hdGlvbnNbaW5kZXhdLmhpdmVQb3N0aW5nS2V5ID0gdmFsdWU7XHJcbiAgICAgICAgICAgICAgICBhd2FpdCB0aGlzLnBsdWdpbi5zYXZlU2V0dGluZ3MoKTtcclxuICAgICAgICAgICAgICB9KTtcclxuICAgICAgICAgICAgdGV4dC5pbnB1dEVsLnR5cGUgPSBcInBhc3N3b3JkXCI7XHJcbiAgICAgICAgICAgIHRleHQuaW5wdXRFbC5hdXRvY29tcGxldGUgPSBcIm9mZlwiO1xyXG4gICAgICAgICAgfSk7XHJcbiAgICAgICAgbmV3IFNldHRpbmcoZGVzdENvbnRhaW5lcilcclxuICAgICAgICAgIC5zZXROYW1lKFwiQ29tbXVuaXR5XCIpXHJcbiAgICAgICAgICAuc2V0RGVzYyhcIkhpdmUgY29tbXVuaXR5IHRhZyB0byBwb3N0IGluIChlLmcuIEhpdmUtMTc0MzAxIGZvciBvY2QpXCIpXHJcbiAgICAgICAgICAuYWRkVGV4dCgodGV4dCkgPT5cclxuICAgICAgICAgICAgdGV4dFxyXG4gICAgICAgICAgICAgIC5zZXRQbGFjZWhvbGRlcihcIkhpdmUtMTc0MzAxXCIpXHJcbiAgICAgICAgICAgICAgLnNldFZhbHVlKGRlc3RpbmF0aW9uLmhpdmVDb21tdW5pdHkgfHwgXCJcIilcclxuICAgICAgICAgICAgICAub25DaGFuZ2UoYXN5bmMgKHZhbHVlKSA9PiB7XHJcbiAgICAgICAgICAgICAgICB0aGlzLnBsdWdpbi5zZXR0aW5ncy5kZXN0aW5hdGlvbnNbaW5kZXhdLmhpdmVDb21tdW5pdHkgPSB2YWx1ZTtcclxuICAgICAgICAgICAgICAgIGF3YWl0IHRoaXMucGx1Z2luLnNhdmVTZXR0aW5ncygpO1xyXG4gICAgICAgICAgICAgIH0pLFxyXG4gICAgICAgICAgKTtcclxuICAgICAgfVxyXG5cclxuICAgICAgbmV3IFNldHRpbmcoZGVzdENvbnRhaW5lcilcclxuICAgICAgICAuYWRkQnV0dG9uKChidG4pID0+XHJcbiAgICAgICAgICBidG4uc2V0QnV0dG9uVGV4dChcIlRlc3QgY29ubmVjdGlvblwiKS5vbkNsaWNrKCgpID0+IHtcclxuICAgICAgICAgICAgaWYgKCF0aGlzLnBsdWdpbi5oYXNWYWxpZENyZWRlbnRpYWxzKGRlc3RpbmF0aW9uKSkge1xyXG4gICAgICAgICAgICAgIG5ldyBOb3RpY2UoXCJDb25maWd1cmUgY3JlZGVudGlhbHMgZmlyc3RcIik7XHJcbiAgICAgICAgICAgICAgcmV0dXJuO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIGlmIChkZXN0VHlwZSA9PT0gXCJjdXN0b20tYXBpXCIpIHtcclxuICAgICAgICAgICAgICBjb25zdCB1cmwgPSBgJHtkZXN0aW5hdGlvbi51cmwucmVwbGFjZSgvXFwvJC8sIFwiXCIpfS9hcGkvcHVibGlzaGA7XHJcbiAgICAgICAgICAgICAgcmVxdWVzdFVybCh7XHJcbiAgICAgICAgICAgICAgICB1cmwsXHJcbiAgICAgICAgICAgICAgICBtZXRob2Q6IFwiT1BUSU9OU1wiLFxyXG4gICAgICAgICAgICAgICAgaGVhZGVyczogeyBcIngtcHVibGlzaC1rZXlcIjogZGVzdGluYXRpb24uYXBpS2V5IH0sXHJcbiAgICAgICAgICAgICAgICB0aHJvdzogZmFsc2UsXHJcbiAgICAgICAgICAgICAgfSkudGhlbigocmVzcG9uc2UpID0+IHtcclxuICAgICAgICAgICAgICAgIGlmIChyZXNwb25zZS5zdGF0dXMgPj0gMjAwICYmIHJlc3BvbnNlLnN0YXR1cyA8IDQwMCkge1xyXG4gICAgICAgICAgICAgICAgICBuZXcgTm90aWNlKGBDb25uZWN0aW9uIHRvICR7ZGVzdGluYXRpb24ubmFtZSB8fCBkZXN0aW5hdGlvbi51cmx9IHN1Y2Nlc3NmdWxgKTtcclxuICAgICAgICAgICAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgICAgICAgICAgIG5ldyBOb3RpY2UoYCR7ZGVzdGluYXRpb24ubmFtZSB8fCBkZXN0aW5hdGlvbi51cmx9IHJlc3BvbmRlZCB3aXRoICR7cmVzcG9uc2Uuc3RhdHVzfWApO1xyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgIH0pLmNhdGNoKCgpID0+IHtcclxuICAgICAgICAgICAgICAgIG5ldyBOb3RpY2UoYENvdWxkIG5vdCByZWFjaCAke2Rlc3RpbmF0aW9uLm5hbWUgfHwgZGVzdGluYXRpb24udXJsfWApO1xyXG4gICAgICAgICAgICAgIH0pO1xyXG4gICAgICAgICAgICB9IGVsc2Uge1xyXG4gICAgICAgICAgICAgIG5ldyBOb3RpY2UoYENyZWRlbnRpYWxzIGxvb2sgY29uZmlndXJlZCBmb3IgJHtkZXN0aW5hdGlvbi5uYW1lfS4gUHVibGlzaCB0byB0ZXN0LmApO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgICB9KSxcclxuICAgICAgICApXHJcbiAgICAgICAgLmFkZEJ1dHRvbigoYnRuKSA9PlxyXG4gICAgICAgICAgYnRuXHJcbiAgICAgICAgICAgIC5zZXRCdXR0b25UZXh0KFwiUmVtb3ZlIGRlc3RpbmF0aW9uXCIpXHJcbiAgICAgICAgICAgIC5zZXRXYXJuaW5nKClcclxuICAgICAgICAgICAgLm9uQ2xpY2soKCkgPT4ge1xyXG4gICAgICAgICAgICAgIGNvbnN0IGNvbmZpcm1FbCA9IGRlc3RDb250YWluZXIuY3JlYXRlRGl2KHtcclxuICAgICAgICAgICAgICAgIGNsczogXCJzZXR0aW5nLWl0ZW1cIixcclxuICAgICAgICAgICAgICB9KTtcclxuICAgICAgICAgICAgICBjb25maXJtRWwuY3JlYXRlRWwoXCJzcGFuXCIsIHtcclxuICAgICAgICAgICAgICAgIHRleHQ6IGBSZW1vdmUgXCIke2Rlc3RpbmF0aW9uLm5hbWUgfHwgXCJ0aGlzIGRlc3RpbmF0aW9uXCJ9XCI/IGAsXHJcbiAgICAgICAgICAgICAgfSk7XHJcbiAgICAgICAgICAgICAgY29uc3QgeWVzQnRuID0gY29uZmlybUVsLmNyZWF0ZUVsKFwiYnV0dG9uXCIsIHtcclxuICAgICAgICAgICAgICAgIHRleHQ6IFwiWWVzLCByZW1vdmVcIixcclxuICAgICAgICAgICAgICAgIGNsczogXCJtb2Qtd2FybmluZ1wiLFxyXG4gICAgICAgICAgICAgIH0pO1xyXG4gICAgICAgICAgICAgIGNvbnN0IG5vQnRuID0gY29uZmlybUVsLmNyZWF0ZUVsKFwiYnV0dG9uXCIsIHsgdGV4dDogXCJDYW5jZWxcIiB9KTtcclxuICAgICAgICAgICAgICB5ZXNCdG4uYWRkRXZlbnRMaXN0ZW5lcihcImNsaWNrXCIsICgpID0+IHtcclxuICAgICAgICAgICAgICAgIHRoaXMucGx1Z2luLnNldHRpbmdzLmRlc3RpbmF0aW9ucy5zcGxpY2UoaW5kZXgsIDEpO1xyXG4gICAgICAgICAgICAgICAgdm9pZCB0aGlzLnBsdWdpbi5zYXZlU2V0dGluZ3MoKS50aGVuKCgpID0+IHRoaXMuZGlzcGxheSgpKTtcclxuICAgICAgICAgICAgICB9KTtcclxuICAgICAgICAgICAgICBub0J0bi5hZGRFdmVudExpc3RlbmVyKFwiY2xpY2tcIiwgKCkgPT4gY29uZmlybUVsLnJlbW92ZSgpKTtcclxuICAgICAgICAgICAgfSksXHJcbiAgICAgICAgKTtcclxuICAgIH0pO1xyXG5cclxuICAgIG5ldyBTZXR0aW5nKGNvbnRhaW5lckVsKVxyXG4gICAgICAuYWRkQnV0dG9uKChidG4pID0+XHJcbiAgICAgICAgYnRuXHJcbiAgICAgICAgICAuc2V0QnV0dG9uVGV4dChcIkFkZCBkZXN0aW5hdGlvblwiKVxyXG4gICAgICAgICAgLnNldEN0YSgpXHJcbiAgICAgICAgICAub25DbGljaygoKSA9PiB7XHJcbiAgICAgICAgICAgIHRoaXMucGx1Z2luLnNldHRpbmdzLmRlc3RpbmF0aW9ucy5wdXNoKHtcclxuICAgICAgICAgICAgICBuYW1lOiBcIlwiLFxyXG4gICAgICAgICAgICAgIHR5cGU6IFwiY3VzdG9tLWFwaVwiLFxyXG4gICAgICAgICAgICAgIHVybDogXCJcIixcclxuICAgICAgICAgICAgICBhcGlLZXk6IFwiXCIsXHJcbiAgICAgICAgICAgIH0pO1xyXG4gICAgICAgICAgICB2b2lkIHRoaXMucGx1Z2luLnNhdmVTZXR0aW5ncygpLnRoZW4oKCkgPT4gdGhpcy5kaXNwbGF5KCkpO1xyXG4gICAgICAgICAgfSksXHJcbiAgICAgICk7XHJcblxyXG4gICAgbmV3IFNldHRpbmcoY29udGFpbmVyRWwpLnNldE5hbWUoXCJEZWZhdWx0c1wiKS5zZXRIZWFkaW5nKCk7XHJcblxyXG4gICAgbmV3IFNldHRpbmcoY29udGFpbmVyRWwpXHJcbiAgICAgIC5zZXROYW1lKFwiRGVmYXVsdCBzdGF0dXNcIilcclxuICAgICAgLnNldERlc2MoXCJEZWZhdWx0IHB1Ymxpc2ggc3RhdHVzIHdoZW4gbm90IHNwZWNpZmllZCBpbiBmcm9udG1hdHRlclwiKVxyXG4gICAgICAuYWRkRHJvcGRvd24oKGRyb3Bkb3duKSA9PlxyXG4gICAgICAgIGRyb3Bkb3duXHJcbiAgICAgICAgICAuYWRkT3B0aW9uKFwiZHJhZnRcIiwgXCJEcmFmdFwiKVxyXG4gICAgICAgICAgLmFkZE9wdGlvbihcInB1Ymxpc2hlZFwiLCBcIlB1Ymxpc2hlZFwiKVxyXG4gICAgICAgICAgLnNldFZhbHVlKHRoaXMucGx1Z2luLnNldHRpbmdzLmRlZmF1bHRTdGF0dXMpXHJcbiAgICAgICAgICAub25DaGFuZ2UoYXN5bmMgKHZhbHVlKSA9PiB7XHJcbiAgICAgICAgICAgIHRoaXMucGx1Z2luLnNldHRpbmdzLmRlZmF1bHRTdGF0dXMgPSB2YWx1ZSBhc1xyXG4gICAgICAgICAgICAgIHwgXCJkcmFmdFwiXHJcbiAgICAgICAgICAgICAgfCBcInB1Ymxpc2hlZFwiO1xyXG4gICAgICAgICAgICBhd2FpdCB0aGlzLnBsdWdpbi5zYXZlU2V0dGluZ3MoKTtcclxuICAgICAgICAgIH0pLFxyXG4gICAgICApO1xyXG5cclxuICAgIG5ldyBTZXR0aW5nKGNvbnRhaW5lckVsKVxyXG4gICAgICAuc2V0TmFtZShcIkNvbmZpcm0gYmVmb3JlIHB1Ymxpc2hpbmdcIilcclxuICAgICAgLnNldERlc2MoXCJTaG93IGEgY29uZmlybWF0aW9uIG1vZGFsIHdpdGggcG9zdCBkZXRhaWxzIGJlZm9yZSBwdWJsaXNoaW5nXCIpXHJcbiAgICAgIC5hZGRUb2dnbGUoKHRvZ2dsZSkgPT5cclxuICAgICAgICB0b2dnbGVcclxuICAgICAgICAgIC5zZXRWYWx1ZSh0aGlzLnBsdWdpbi5zZXR0aW5ncy5jb25maXJtQmVmb3JlUHVibGlzaClcclxuICAgICAgICAgIC5vbkNoYW5nZShhc3luYyAodmFsdWUpID0+IHtcclxuICAgICAgICAgICAgdGhpcy5wbHVnaW4uc2V0dGluZ3MuY29uZmlybUJlZm9yZVB1Ymxpc2ggPSB2YWx1ZTtcclxuICAgICAgICAgICAgYXdhaXQgdGhpcy5wbHVnaW4uc2F2ZVNldHRpbmdzKCk7XHJcbiAgICAgICAgICB9KSxcclxuICAgICAgKTtcclxuXHJcbiAgICBuZXcgU2V0dGluZyhjb250YWluZXJFbClcclxuICAgICAgLnNldE5hbWUoXCJTdHJpcCB3aWtpLWxpbmtzIGFuZCBlbWJlZHNcIilcclxuICAgICAgLnNldERlc2MoXHJcbiAgICAgICAgXCJDb252ZXJ0IHdpa2ktbGlua3MsIHJlbW92ZSBlbWJlZHMsIGNvbW1lbnRzLCBhbmQgZGF0YXZpZXcgYmxvY2tzIGJlZm9yZSBwdWJsaXNoaW5nXCIsXHJcbiAgICAgIClcclxuICAgICAgLmFkZFRvZ2dsZSgodG9nZ2xlKSA9PlxyXG4gICAgICAgIHRvZ2dsZVxyXG4gICAgICAgICAgLnNldFZhbHVlKHRoaXMucGx1Z2luLnNldHRpbmdzLnN0cmlwT2JzaWRpYW5TeW50YXgpXHJcbiAgICAgICAgICAub25DaGFuZ2UoYXN5bmMgKHZhbHVlKSA9PiB7XHJcbiAgICAgICAgICAgIHRoaXMucGx1Z2luLnNldHRpbmdzLnN0cmlwT2JzaWRpYW5TeW50YXggPSB2YWx1ZTtcclxuICAgICAgICAgICAgYXdhaXQgdGhpcy5wbHVnaW4uc2F2ZVNldHRpbmdzKCk7XHJcbiAgICAgICAgICB9KSxcclxuICAgICAgKTtcclxuXHJcbiAgICBuZXcgU2V0dGluZyhjb250YWluZXJFbCkuc2V0TmFtZShcIkF1dG8tcHVibGlzaFwiKS5zZXRIZWFkaW5nKCk7XHJcblxyXG4gICAgbmV3IFNldHRpbmcoY29udGFpbmVyRWwpXHJcbiAgICAgIC5zZXROYW1lKFwiQXV0by1wdWJsaXNoIG9uIHNhdmVcIilcclxuICAgICAgLnNldERlc2MoXHJcbiAgICAgICAgXCJBdXRvbWF0aWNhbGx5IHJlLXB1Ymxpc2ggdG8geW91ciBzaXRlIHdoZW4geW91IHNhdmUgYSBub3RlIHRoYXQgaGFzIHN0YXR1czogcHVibGlzaGVkIGluIGl0cyBmcm9udG1hdHRlci4gXCIgK1xyXG4gICAgICAgIFwiRHJhZnRzIGFyZSBuZXZlciBhdXRvLXB1Ymxpc2hlZC4gQ2hhbmdlcyBhcmUgZGVib3VuY2VkICgzcyBkZWxheSkgdG8gYXZvaWQgcmFwaWQtZmlyZSByZXF1ZXN0cy5cIixcclxuICAgICAgKVxyXG4gICAgICAuYWRkVG9nZ2xlKCh0b2dnbGUpID0+XHJcbiAgICAgICAgdG9nZ2xlXHJcbiAgICAgICAgICAuc2V0VmFsdWUodGhpcy5wbHVnaW4uc2V0dGluZ3MuYXV0b1B1Ymxpc2hPblNhdmUpXHJcbiAgICAgICAgICAub25DaGFuZ2UoYXN5bmMgKHZhbHVlKSA9PiB7XHJcbiAgICAgICAgICAgIHRoaXMucGx1Z2luLnNldHRpbmdzLmF1dG9QdWJsaXNoT25TYXZlID0gdmFsdWU7XHJcbiAgICAgICAgICAgIGF3YWl0IHRoaXMucGx1Z2luLnNhdmVTZXR0aW5ncygpO1xyXG4gICAgICAgICAgfSksXHJcbiAgICAgICk7XHJcblxyXG4gICAgY29uc3QgY3VzdG9tQXBpRGVzdHMgPSB0aGlzLnBsdWdpbi5zZXR0aW5ncy5kZXN0aW5hdGlvbnMuZmlsdGVyKChkKSA9PiBkLnR5cGUgPT09IFwiY3VzdG9tLWFwaVwiKTtcclxuICAgIGlmIChjdXN0b21BcGlEZXN0cy5sZW5ndGggPiAxKSB7XHJcbiAgICAgIG5ldyBTZXR0aW5nKGNvbnRhaW5lckVsKVxyXG4gICAgICAgIC5zZXROYW1lKFwiQXV0by1wdWJsaXNoIGRlc3RpbmF0aW9uXCIpXHJcbiAgICAgICAgLnNldERlc2MoXCJXaGljaCBjdXN0b20tYXBpIGRlc3RpbmF0aW9uIHRvIGF1dG8tcHVibGlzaCB0by4gTGVhdmUgZW1wdHkgdG8gdXNlIHRoZSBmaXJzdCBvbmUuXCIpXHJcbiAgICAgICAgLmFkZERyb3Bkb3duKChkZCkgPT4ge1xyXG4gICAgICAgICAgZGQuYWRkT3B0aW9uKFwiXCIsIFwiRmlyc3QgY3VzdG9tLWFwaSBkZXN0aW5hdGlvblwiKTtcclxuICAgICAgICAgIGZvciAoY29uc3QgZCBvZiBjdXN0b21BcGlEZXN0cykge1xyXG4gICAgICAgICAgICBkZC5hZGRPcHRpb24oZC5uYW1lLCBkLm5hbWUpO1xyXG4gICAgICAgICAgfVxyXG4gICAgICAgICAgZGQuc2V0VmFsdWUodGhpcy5wbHVnaW4uc2V0dGluZ3MuYXV0b1B1Ymxpc2hEZXN0aW5hdGlvbilcclxuICAgICAgICAgICAgLm9uQ2hhbmdlKGFzeW5jICh2YWx1ZSkgPT4ge1xyXG4gICAgICAgICAgICAgIHRoaXMucGx1Z2luLnNldHRpbmdzLmF1dG9QdWJsaXNoRGVzdGluYXRpb24gPSB2YWx1ZTtcclxuICAgICAgICAgICAgICBhd2FpdCB0aGlzLnBsdWdpbi5zYXZlU2V0dGluZ3MoKTtcclxuICAgICAgICAgICAgfSk7XHJcbiAgICAgICAgfSk7XHJcbiAgICB9XHJcblxyXG4gICAgLyogXHUyNTAwXHUyNTAwIFN1cHBvcnQgc2VjdGlvbiBcdTI1MDBcdTI1MDAgKi9cclxuICAgIG5ldyBTZXR0aW5nKGNvbnRhaW5lckVsKS5zZXROYW1lKFwiU3VwcG9ydFwiKS5zZXRIZWFkaW5nKCk7XHJcbiAgICBjb250YWluZXJFbC5jcmVhdGVFbChcInBcIiwge1xyXG4gICAgICB0ZXh0OiBcIlRoaXMgcGx1Z2luIGlzIGZyZWUgYW5kIG9wZW4gc291cmNlLiBJZiBpdCBzYXZlcyB5b3UgdGltZSwgY29uc2lkZXIgc3VwcG9ydGluZyBpdHMgZGV2ZWxvcG1lbnQuXCIsXHJcbiAgICAgIGNsczogXCJzZXR0aW5nLWl0ZW0tZGVzY3JpcHRpb25cIixcclxuICAgIH0pO1xyXG5cclxuICAgIG5ldyBTZXR0aW5nKGNvbnRhaW5lckVsKVxyXG4gICAgICAuc2V0TmFtZShcIkJ1eSBtZSBhIGNvZmZlZVwiKVxyXG4gICAgICAuc2V0RGVzYyhcIk9uZS10aW1lIG9yIHJlY3VycmluZyBzdXBwb3J0XCIpXHJcbiAgICAgIC5hZGRCdXR0b24oKGJ0bikgPT5cclxuICAgICAgICBidG4uc2V0QnV0dG9uVGV4dChcIlN1cHBvcnRcIikub25DbGljaygoKSA9PiB7XHJcbiAgICAgICAgICB3aW5kb3cub3BlbihcImh0dHBzOi8vYnV5bWVhY29mZmVlLmNvbS90aGVvZmZpY2FsZG1cIiwgXCJfYmxhbmtcIik7XHJcbiAgICAgICAgfSksXHJcbiAgICAgICk7XHJcblxyXG4gICAgbmV3IFNldHRpbmcoY29udGFpbmVyRWwpXHJcbiAgICAgIC5zZXROYW1lKFwiR2l0SHViIHNwb25zb3JzXCIpXHJcbiAgICAgIC5zZXREZXNjKFwiTW9udGhseSBzcG9uc29yc2hpcCB0aHJvdWdoIEdpdEh1YlwiKVxyXG4gICAgICAuYWRkQnV0dG9uKChidG4pID0+XHJcbiAgICAgICAgYnRuLnNldEJ1dHRvblRleHQoXCJTcG9uc29yXCIpLm9uQ2xpY2soKCkgPT4ge1xyXG4gICAgICAgICAgd2luZG93Lm9wZW4oXCJodHRwczovL2dpdGh1Yi5jb20vc3BvbnNvcnMvVGhlT2ZmaWNpYWxETVwiLCBcIl9ibGFua1wiKTtcclxuICAgICAgICB9KSxcclxuICAgICAgKTtcclxuXHJcbiAgICBuZXcgU2V0dGluZyhjb250YWluZXJFbClcclxuICAgICAgLnNldE5hbWUoXCJBbGwgZnVuZGluZyBvcHRpb25zXCIpXHJcbiAgICAgIC5zZXREZXNjKFwiZGV2aW5tYXJzaGFsbC5pbmZvL2Z1bmRcIilcclxuICAgICAgLmFkZEJ1dHRvbigoYnRuKSA9PlxyXG4gICAgICAgIGJ0bi5zZXRCdXR0b25UZXh0KFwiVmlld1wiKS5vbkNsaWNrKCgpID0+IHtcclxuICAgICAgICAgIHdpbmRvdy5vcGVuKFwiaHR0cHM6Ly9kZXZpbm1hcnNoYWxsLmluZm8vZnVuZFwiLCBcIl9ibGFua1wiKTtcclxuICAgICAgICB9KSxcclxuICAgICAgKTtcclxuICB9XHJcbn1cclxuXHJcbi8qIFx1MjUwMFx1MjUwMFx1MjUwMCBQT1NTRSBTdGF0dXMgTW9kYWwgXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwICovXHJcblxyXG50eXBlIFN5bmRpY2F0aW9uRW50cnkgPSB7IHVybD86IHN0cmluZzsgbmFtZT86IHN0cmluZyB9O1xyXG5cclxuY2xhc3MgUG9zc2VTdGF0dXNNb2RhbCBleHRlbmRzIE1vZGFsIHtcclxuICBwcml2YXRlIHRpdGxlOiBzdHJpbmc7XHJcbiAgcHJpdmF0ZSBzeW5kaWNhdGlvbjogdW5rbm93bjtcclxuXHJcbiAgY29uc3RydWN0b3IoYXBwOiBBcHAsIHRpdGxlOiBzdHJpbmcsIHN5bmRpY2F0aW9uOiB1bmtub3duKSB7XHJcbiAgICBzdXBlcihhcHApO1xyXG4gICAgdGhpcy50aXRsZSA9IHRpdGxlO1xyXG4gICAgdGhpcy5zeW5kaWNhdGlvbiA9IHN5bmRpY2F0aW9uO1xyXG4gIH1cclxuXHJcbiAgb25PcGVuKCkge1xyXG4gICAgY29uc3QgeyBjb250ZW50RWwgfSA9IHRoaXM7XHJcbiAgICBjb250ZW50RWwuYWRkQ2xhc3MoXCJwb3NzZS1wdWJsaXNoZXItY29uZmlybS1tb2RhbFwiKTtcclxuICAgIGNvbnRlbnRFbC5jcmVhdGVFbChcImgzXCIsIHsgdGV4dDogXCJQb3NzZSBzdGF0dXNcIiB9KTtcclxuICAgIGNvbnRlbnRFbC5jcmVhdGVFbChcInBcIiwgeyB0ZXh0OiBgTm90ZTogJHtTdHJpbmcodGhpcy50aXRsZSl9YCB9KTtcclxuXHJcbiAgICBjb25zdCBlbnRyaWVzID0gQXJyYXkuaXNBcnJheSh0aGlzLnN5bmRpY2F0aW9uKVxyXG4gICAgICA/ICh0aGlzLnN5bmRpY2F0aW9uIGFzIFN5bmRpY2F0aW9uRW50cnlbXSlcclxuICAgICAgOiBbXTtcclxuXHJcbiAgICBpZiAoZW50cmllcy5sZW5ndGggPT09IDApIHtcclxuICAgICAgY29udGVudEVsLmNyZWF0ZUVsKFwicFwiLCB7XHJcbiAgICAgICAgdGV4dDogXCJUaGlzIG5vdGUgaGFzIG5vdCBiZWVuIHN5bmRpY2F0ZWQgdG8gYW55IGRlc3RpbmF0aW9uIHlldC5cIixcclxuICAgICAgfSk7XHJcbiAgICB9IGVsc2Uge1xyXG4gICAgICBjb250ZW50RWwuY3JlYXRlRWwoXCJzdHJvbmdcIiwgeyB0ZXh0OiBgU3luZGljYXRlZCB0byAke2VudHJpZXMubGVuZ3RofSBkZXN0aW5hdGlvbihzKTpgIH0pO1xyXG4gICAgICBjb25zdCBsaXN0ID0gY29udGVudEVsLmNyZWF0ZUVsKFwidWxcIik7XHJcbiAgICAgIGZvciAoY29uc3QgZW50cnkgb2YgZW50cmllcykge1xyXG4gICAgICAgIGNvbnN0IGxpID0gbGlzdC5jcmVhdGVFbChcImxpXCIpO1xyXG4gICAgICAgIGlmIChlbnRyeS51cmwpIHtcclxuICAgICAgICAgIGNvbnN0IGEgPSBsaS5jcmVhdGVFbChcImFcIiwgeyB0ZXh0OiBlbnRyeS5uYW1lIHx8IGVudHJ5LnVybCB9KTtcclxuICAgICAgICAgIGEuaHJlZiA9IGVudHJ5LnVybDtcclxuICAgICAgICAgIGEudGFyZ2V0ID0gXCJfYmxhbmtcIjtcclxuICAgICAgICAgIGEucmVsID0gXCJub29wZW5lclwiO1xyXG4gICAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgICBsaS5zZXRUZXh0KGVudHJ5Lm5hbWUgfHwgXCJVbmtub3duXCIpO1xyXG4gICAgICAgIH1cclxuICAgICAgfVxyXG4gICAgfVxyXG5cclxuICAgIGNvbnN0IGJ1dHRvbnMgPSBjb250ZW50RWwuY3JlYXRlRGl2KHsgY2xzOiBcIm1vZGFsLWJ1dHRvbi1jb250YWluZXJcIiB9KTtcclxuICAgIGNvbnN0IGNsb3NlQnRuID0gYnV0dG9ucy5jcmVhdGVFbChcImJ1dHRvblwiLCB7IHRleHQ6IFwiQ2xvc2VcIiB9KTtcclxuICAgIGNsb3NlQnRuLmFkZEV2ZW50TGlzdGVuZXIoXCJjbGlja1wiLCAoKSA9PiB0aGlzLmNsb3NlKCkpO1xyXG4gIH1cclxuXHJcbiAgb25DbG9zZSgpIHtcclxuICAgIHRoaXMuY29udGVudEVsLmVtcHR5KCk7XHJcbiAgfVxyXG59XHJcbiJdLAogICJtYXBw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
