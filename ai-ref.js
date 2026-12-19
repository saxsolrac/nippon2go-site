// Visits that come from an AI assistant (ChatGPT, Perplexity, Gemini, Copilot, Claude…): the store links of the page
// get "ai-<assistant>" in their campaign, so App Store Connect and Google Play show the installs they bring.
// Nothing is stored or sent: it only changes the links, and the assistant travels on to the next guide in the address.
(function () {
  var AI = [['chatgpt', 'chatgpt'], ['openai', 'chatgpt'], ['perplexity', 'perplexity'], ['gemini', 'gemini'],
            ['bard.google', 'gemini'], ['copilot', 'copilot'], ['bing.com/chat', 'copilot'], ['claude', 'claude'],
            ['deepseek', 'deepseek'], ['meta.ai', 'metaai'], ['mistral', 'mistral'], ['you.com', 'you']];
  var q = location.search, m = q.match(/[?&](?:utm_source|via)=([^&#]+)/), from = (m ? decodeURIComponent(m[1]) : '') + ' ' + document.referrer;
  from = from.toLowerCase();
  var src = '';
  for (var i = 0; i < AI.length; i++) { if (from.indexOf(AI[i][0]) > -1) { src = AI[i][1]; break; } }
  if (!src) return;
  function tag(c) { return ('ai-' + src + '-' + c.replace(/^guide-/, '')).slice(0, 40); }
  var links = document.querySelectorAll('a[href]');
  for (var j = 0; j < links.length; j++) {
    var a = links[j], h = a.getAttribute('href');
    if (h.indexOf('apps.apple.com') > -1) {
      a.setAttribute('href', h.replace(/([?&]ct=)([^&]+)/, function (_, p, c) { return p + tag(c); }));
    } else if (h.indexOf('play.google.com') > -1) {
      a.setAttribute('href', h.replace(/(utm_campaign%3D)([^&%]+)/, function (_, p, c) { return p + tag(c); }));
    } else if (/^\/([a-z-]+\/)?(guides|guias|guide|reisefuehrer)\//.test(h)) {
      a.setAttribute('href', h + (h.indexOf('?') > -1 ? '&' : '?') + 'via=' + src);
    }
  }
})();
