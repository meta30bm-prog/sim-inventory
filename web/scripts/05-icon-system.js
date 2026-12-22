(() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const paths = {
    "◫": ["layout-dashboard", "M3 3h8v8H3z M13 3h8v5h-8z M13 10h8v11h-8z M3 13h8v8H3z"],\n    "▦": ["grid-2x2", "M3 3h8v8H3z M13 3h8v8h-8z M3 13h8v8H3z M13 13h8v8h-8z"],
    "▣": ["layers", "m12 2 9 5-9 5-9-5 9-5Z M3 12l9 5 9-5 M3 17l9 5 9-5"],
    "▤": ["package", "m12 3 9 4.5v9L12 21l-9-4.5v-9L12 3Z M12 12l9-4.5 M12 12v9 M12 12 3 7.5"],
    "▥": ["chart-no-axes-column", "M3 3v18h18 M8 16V9 M13 16V5 M18 16v-6"],
    "⌕": ["search", "m21 21-4.34-4.34 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z"],
    "⇄": ["arrow-left-right", "m16 3 4 4-4 4 M20 7H4 M8 21l-4-4 4-4 M4 17h16"],
    "☰": ["menu", "M4 6h16 M4 12h16 M4 18h16"],
    "☀": ["sun", "M12 3v2 M12 19v2 M3 12h2 M19 12h2 M5.64 5.64l1.42 1.42 M16.94 16.94l1.42 1.42 M18.36 5.64l-1.42 1.42 M7.06 16.94l-1.42 1.42 M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"],
    "☾": ["moon", "M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"],
    "＋": ["plus", "M12 5v14 M5 12h14"],
    "×": ["x", "M18 6 6 18 M6 6l12 12"],
    "↑": ["arrow-up", "M12 19V5 M5 12l7-7 7 7"],
    "↓": ["arrow-down", "M12 5v14 M19 12l-7 7-7-7"],
    "→": ["arrow-right", "M5 12h14 M12 5l7 7-7 7"],
    "✓": ["check", "m5 12 4 4L19 6"],
    "◉": ["circle-dot", "M12 12h.01 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"],
    "□": ["square", "M4 4h16v16H4z"],
    "ϟ": ["zap", "m13 2-3 8h7l-6 12 1-9H5l8-11Z"],
    "⚑": ["flag", "M4 22V4 M4 4c5-4 10 4 16 0v11c-6 4-11-4-16 0"],
    "✎": ["pencil", "m16 4 4 4 M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z"],
    "⋮": ["ellipsis-vertical", "M12 5h.01 M12 12h.01 M12 19h.01"],
    "⚙": ["settings", "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.7 2.94-.08-.02a1.7 1.7 0 0 0-1.75.48l-.06.06h-3.4l-.06-.08a1.7 1.7 0 0 0-1.75-.48l-.08.02-1.7-2.94.06-.06A1.7 1.7 0 0 0 9.6 15l-.08-.06v-3.4l.08-.06a1.7 1.7 0 0 0-.34-1.88l-.06-.06 1.7-2.94.08.02a1.7 1.7 0 0 0 1.75-.48l.06-.06h3.4l.06.08a1.7 1.7 0 0 0 1.75.48l.08-.02 1.7 2.94-.06.06A1.7 1.7 0 0 0 19.6 12l.08.06v2.88Z"],
    "📦": ["package", "m12 3 9 4.5v9L12 21l-9-4.5v-9L12 3Z M12 12l9-4.5 M12 12v9 M12 12 3 7.5"],
    "🔍": ["search", "m21 21-4.34-4.34 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z"],
    "📋": ["clipboard-list", "M9 5h6 M9 3h6v4H9z M7 5H5v16h14V5h-2 M9 12h6 M9 16h6"],
    "🗑": ["trash-2", "M3 6h18 M8 6V4h8v2 M19 6l-1 15H6L5 6 M10 11v6 M14 11v6"],
    "🗑️": ["trash-2", "M3 6h18 M8 6V4h8v2 M19 6l-1 15H6L5 6 M10 11v6 M14 11v6"],
    "⬇": ["download", "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3"],
    "⬆": ["upload", "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M17 8l-5-5-5 5 M12 3v12"],
    "📤": ["upload", "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M17 8l-5-5-5 5 M12 3v12"],
    "📥": ["download", "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3"],
    "🧾": ["receipt-text", "M4 2h16v20l-4-2-4 2-4-2-4 2V2Z M8 7h8 M8 11h8 M8 15h5"],
    "🔄": ["refresh-cw", "M20 7v5h-5 M4 17v-5h5 M5.6 9A7 7 0 0 1 18 6l2 6 M4 12l2 6a7 7 0 0 0 12.4-3"],
    "✕": ["x", "M18 6 6 18 M6 6l12 12"]
  };
  const glyphs = Object.keys(paths).sort((a,b) => b.length-a.length);
  const matcher = new RegExp(glyphs.map(g => g.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "gu");
  function makeIcon(glyph) {
    const [name, d] = paths[glyph];
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "si-icon");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", name.replace(/-/g, " "));
    svg.setAttribute("focusable", "false");
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
    return svg;
  }
  function convertTextNode(node) {
    const value = node.nodeValue;
    if (!value || !matcher.test(value)) { matcher.lastIndex = 0; return; }
    matcher.lastIndex = 0;
    const fragment = document.createDocumentFragment();
    let last = 0;
    for (const match of value.matchAll(matcher)) {
      if (match.index > last) fragment.appendChild(document.createTextNode(value.slice(last, match.index)));
      const wrap = document.createElement("span");
      wrap.className = "si-icon-wrap";
      wrap.setAttribute("aria-hidden", "true");
      wrap.appendChild(makeIcon(match[0]));
      fragment.appendChild(wrap);
      last = match.index + match[0].length;
    }
    if (last < value.length) fragment.appendChild(document.createTextNode(value.slice(last)));
    node.parentNode.replaceChild(fragment, node);
  }
  function scan(root) {
    if (!root || root.nodeType !== 1 && root.nodeType !== 9) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent || parent.closest("script,style,textarea,input,select,option,svg,.si-icon-wrap,[contenteditable=true]")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(convertTextNode);
  }
  function init() {
    scan(document.body);
    const observer = new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType === 3) convertTextNode(node);
          else if (node.nodeType === 1 && !node.matches("svg,.si-icon-wrap")) scan(node);
        }
      }
    });
    observer.observe(document.body, {childList:true,subtree:true});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once:true});
  else init();
})();