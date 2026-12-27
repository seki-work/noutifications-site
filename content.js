/*
  公開済み動画だけを登録する。
  id, title, date (YYYY-MM-DD), category, summary,
  videoUrl (公開済みYouTube動画のURL), sources: [{label,url}]
  非公開動画・認証情報・内部作業ログは登録しない。
*/
window.NOUTIFICATIONS_CONTENT = {news: [], features: []};
