"use strict";
(() => {
  const model = window.NOUTIFICATIONS_CONTENT || {news: [], features: []};
  const node = (tag, cls, value) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (value !== undefined) el.textContent = String(value);
    return el;
  };
  function safeUrl(value, videoOnly=false) {
    try {
      const url = new URL(value);
      if (url.protocol !== "https:" || url.username || url.password) return null;
      if (videoOnly && !["www.youtube.com", "youtube.com", "youtu.be"].includes(url.hostname)) return null;
      return url.href;
    } catch {return null;}
  }
  function card(item) {
    const article = node("article","entry");
    const meta = node("div","entry-meta");
    const date = node("time","",item.date); date.dateTime = item.date;
    meta.append(date, node("span","",item.category || "未分類"));
    article.append(meta, node("h3","",item.title), node("p","",item.summary));
    const sources = (Array.isArray(item.sources) ? item.sources : []).filter(s => s && safeUrl(s.url));
    if(sources.length){
      article.append(node("span","source-label","出典"));
      const list = node("ul","entry-sources");
      for(const s of sources){const li = node("li"), a = node("a","",s.label || "参照元"); a.href = safeUrl(s.url); li.append(a); list.append(li);}
      article.append(list);
    }
    const href = safeUrl(item.videoUrl,true);
    if(href){const link = node("a","text-link","YouTubeで見る →"); link.href=href; article.append(link);}
    return article;
  }
  for(const container of document.querySelectorAll("[data-archive]")){
    const type = container.dataset.archive;
    const entries = (Array.isArray(model[type])?model[type]:[]).filter(i =>
      i && typeof i.title==="string" && typeof i.summary==="string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(i.date) && safeUrl(i.videoUrl,true)
    ).sort((a,b)=>b.date.localeCompare(a.date));
    const count=document.querySelector('[data-count-for="'+type+'"]');
    const filters=document.querySelector('[data-filters="'+type+'"]');
    const status=document.querySelector('[data-status-for="'+type+'"]');
    if(count) count.textContent=entries.length+"件";
    if(!entries.length) continue;
    const limit=Number(container.dataset.limit)||entries.length;
    function render(){
      const search=(filters?.querySelector("[data-search]")?.value||"").trim().toLowerCase();
      const category=filters?.querySelector("[data-category]")?.value||"";
      const selected=entries.filter(item=>(!category||item.category===category)&&
        (!search||[item.title,item.summary,item.category].join(" ").toLowerCase().includes(search)));
      container.replaceChildren(...selected.slice(0,limit).map(card));
      if(!selected.length) container.append(node("div","empty","該当する動画はありません。"));
      if(status) status.textContent=selected.length+"件を表示";
    }
    if(filters){
      filters.hidden=false;
      const select=filters.querySelector("[data-category]");
      for(const cat of [...new Set(entries.map(i=>i.category).filter(Boolean))].sort()){
        const opt=node("option","",cat); opt.value=cat; select.append(opt);
      }
      filters.addEventListener("input",render);
      filters.addEventListener("change",render);
    }
    render();
  }
})();
