"use strict";

(function () {
  const feedEl = document.getElementById("feed-list");
  const coreEl = document.getElementById("core-list");
  const backupEl = document.getElementById("backup-list");
  const feedCount = document.getElementById("feed-count");

  const esc = (value) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const xPostUrl = (value) => {
    try {
      const url = new URL(String(value));
      if (url.protocol !== "https:") return "";
      if (url.hostname !== "x.com" && url.hostname !== "www.x.com") return "";
      return url.href;
    } catch (err) {
      return "";
    }
  };

  const profileUrl = (username) => {
    if (!/^[A-Za-z0-9_]{1,15}$/.test(String(username || ""))) return "";
    return "https://x.com/" + username;
  };

  const link = (href, text) =>
    `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`;

  const tickersHtml = (list) => {
    if (!Array.isArray(list) || list.length === 0) return "未点名";
    return list.map((ticker) => `<span class="ticker">${esc(ticker)}</span>`).join("");
  };

  const timeHtml = (value) => {
    const text = String(value || "").trim();
    if (!text) return "时间不详";
    const match = text.match(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})$/);
    if (!match) return `${esc(text)}（北京时间）`;
    return `<time datetime="${match[1]}T${match[2]}:00+08:00">${esc(text)}</time>（北京时间）`;
  };

  const card = (item) => {
    const post = xPostUrl(item.url);
    const original = post ? link(post, "阅读原文") : "链接缺失";
    const user = String(item.source_username || "");
    const profile = profileUrl(user);
    const source = profile
      ? `${link(profile, "@" + user)} ${esc(item.source_name || "")}`
      : esc((user ? "@" + user + " " : "") + (item.source_name || ""));
    return `<article class="item feed-card">
      <h3>${esc(item.title || "无标题")}</h3>
      <div class="block">
        <h4>摘要</h4>
        <p>${esc(item.summary || "")}</p>
      </div>
      <div class="block">
        <h4>涉及标的</h4>
        <p>${tickersHtml(item.tickers)}</p>
      </div>
      <div class="block">
        <h4>分类</h4>
        <p>${esc(item.category || "未分类")}</p>
      </div>
      <div class="block">
        <h4>原文</h4>
        <p>${original}</p>
      </div>
      <div class="block">
        <h4>时间</h4>
        <p>${timeHtml(item.time_beijing)}</p>
      </div>
      <div class="block">
        <h4>来源</h4>
        <p>${source}</p>
      </div>
    </article>`;
  };

  const bloggerCard = (blogger) => {
    const profile = profileUrl(blogger.username);
    const name = blogger.name || blogger.username || "未署名";
    const title = profile ? link(profile, name) : esc(name);
    const handle = profile ? link(profile, "@" + blogger.username) : esc("@" + (blogger.username || ""));
    const markets = Array.isArray(blogger.markets) ? blogger.markets.map(esc).join("、") : "";
    const followers = Number(blogger.followers);
    const followerText = Number.isFinite(followers) ? `${followers.toLocaleString("zh-CN")} 关注` : "";
    const bits = [handle, followerText, markets].filter(Boolean).join(" · ");
    const note = blogger.note ? `<p>${esc(blogger.note)}</p>` : "";
    return `<article class="item blogger">
      <h3>${title}</h3>
      <p class="source">${bits}</p>
      ${note}
    </article>`;
  };

  const renderGroup = (heading, el, list) => {
    heading.textContent = `${heading.dataset.label}（${list.length}）`;
    el.innerHTML = list.length
      ? list.map(bloggerCard).join("")
      : `<p class="section-intro">这一档暂时没有人。</p>`;
  };

  const render = (data) => {
    const items = Array.isArray(data.items) ? data.items.slice() : [];
    items.sort((a, b) => {
      const ka = String(a.time_beijing || "");
      const kb = String(b.time_beijing || "");
      if (ka === kb) return 0;
      return ka < kb ? 1 : -1;
    });
    feedCount.textContent = items.length ? `共 ${items.length} 条。` : "暂时没有资讯。";
    feedEl.innerHTML = items.length
      ? items.map(card).join("")
      : `<p class="section-intro">暂时没有资讯。</p>`;

    const bloggers = Array.isArray(data.bloggers) ? data.bloggers : [];
    renderGroup(
      document.getElementById("core"),
      coreEl,
      bloggers.filter((blogger) => blogger.tier === "core")
    );
    renderGroup(
      document.getElementById("backup"),
      backupEl,
      bloggers.filter((blogger) => blogger.tier === "backup")
    );
  };

  const fail = (message) => {
    feedCount.textContent = "";
    feedEl.innerHTML = `<p class="section-intro" role="alert">${esc(message)}</p>`;
  };

  const dataUrl = new URL("data/feed.json", document.baseURI);
  fetch(dataUrl)
    .then((res) => {
      if (!res.ok) throw new Error(String(res.status));
      return res.json();
    })
    .then(render)
    .catch(() => {
      fail("资讯没有读出来。请用网站或本地服务器打开本页（需要能读取 data/feed.json）。");
    });
})();
