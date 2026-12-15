/* Field-Box shared contact drawer.
   Usage on a tool page:
   <button type="button" class="fb-contact-open" data-tool="GoTime">回報問題</button>
   <script src="https://win-hs.github.io/portfolio/assets/js/contact-drawer.js" defer></script>
   The tool named in data-tool is preselected in the form. */
(function () {
  if (window.__fbContactDrawer) return;
  window.__fbContactDrawer = true;

  var TOOLS = [
    ["GoTime", "GoTime：開工吉時"],
    ["Coord-Converter", "Coord-Converter：座標批次轉換"],
    ["Triangulation", "Triangulation：三角定位"],
    ["BatchTriangulation", "BatchTriangulation：批次三角定位"],
    ["Mappin", "Mappin：照片地圖標記"],
    ["Marked-it!", "Marked-it!：照片影片標記"],
    ["Other", "其他 Other"]
  ];
  var TEMPLATES = {
    "Bug report": "發生什麼事：\n\n我預期應該：\n\n裝置與瀏覽器（例如 iPhone Safari）：",
    "Wish for a new feature or tools": "希望增加的功能或工具：",
    "Other": ""
  };

  var style = document.createElement("style");
  style.textContent =
    ".fbcd-scrim{position:fixed;inset:0;z-index:9998;background:rgba(22,35,27,.38)}" +
    ".fbcd-drawer{position:fixed;top:0;right:0;bottom:0;z-index:9999;width:min(420px,92vw);" +
    "background:var(--card,#fff);color:var(--ink,#16231B);border-left:1px solid var(--line,#E1E6DD);box-shadow:-8px 0 28px rgba(22,35,27,.18);" +
    "padding:22px;overflow:auto;transform:translateX(105%);transition:transform .22s ease;box-sizing:border-box;text-align:left}" +
    ".fbcd-drawer.open{transform:none}" +
    ".fbcd-drawer,.fbcd-drawer button,.fbcd-drawer input,.fbcd-drawer select,.fbcd-drawer textarea{font-family:inherit}" +
    ".fbcd-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}" +
    ".fbcd-head strong{font-size:17px}" +
    ".fbcd-close{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;" +
    "background:var(--card,#fff);color:var(--ink,#16231B);border:1px solid var(--line,#E1E6DD);border-radius:999px;font-size:18px;line-height:1;cursor:pointer}" +
    ".fbcd-close:hover{background:var(--accent-container,#F1F4EE)}" +
    ".fbcd-drawer label{display:block;font-size:13px;font-weight:600;color:var(--muted,#4A5B50);margin:0 0 14px}" +
    ".fbcd-drawer input,.fbcd-drawer select,.fbcd-drawer textarea{display:block;width:100%;box-sizing:border-box;margin-top:6px;" +
    "padding:10px 12px;border:1px solid var(--line,#C9D2C6);border-radius:10px;background:var(--card,#fff);color:var(--ink,#16231B);font-size:15px;font-weight:400}" +
    ".fbcd-drawer textarea{resize:vertical;line-height:1.6}" +
    ".fbcd-submit{padding:9px 28px;font-size:15px;font-weight:700;border:1px solid var(--accent,#3E5C48);border-radius:999px;" +
    "background:var(--accent,#3E5C48);color:var(--accent-ink,#fff);cursor:pointer}" +
    ".fbcd-submit:hover{background:var(--accent-hover,#16231B)}" +
    ".fbcd-submit:disabled{opacity:.55;cursor:default}" +
    ".fbcd-status{font-size:14px;color:var(--accent,#3E5C48);margin:12px 0 0}" +
    ".fbcd-hp{display:none!important}";
  document.head.appendChild(style);

  var toolOptions = TOOLS.map(function (t) {
    return '<option value="' + t[0] + '">' + t[1] + "</option>";
  }).join("");

  var scrim = document.createElement("div");
  scrim.className = "fbcd-scrim";
  scrim.hidden = true;

  var drawer = document.createElement("aside");
  drawer.className = "fbcd-drawer";
  drawer.setAttribute("aria-label", "聯絡我");
  drawer.setAttribute("aria-hidden", "true");
  drawer.innerHTML =
    '<div class="fbcd-head"><strong>聯絡我 Contact me</strong>' +
    '<button type="button" class="fbcd-close" aria-label="關閉">×</button></div>' +
    '<form class="fbcd-form" action="https://api.web3forms.com/submit" method="POST">' +
    '<input type="hidden" name="access_key" value="434d6ded-0366-44be-afc2-58b1447932ad">' +
    '<input type="hidden" name="subject" value="[Field-Box] 新留言 New message">' +
    '<input type="hidden" name="from_name" value="Field-Box">' +
    '<input type="checkbox" name="botcheck" class="fbcd-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
    "<label>類型 Type" +
    '<select name="type" class="fbcd-type">' +
    '<option value="Bug report">Bug report（回報問題）</option>' +
    '<option value="Wish for a new feature or tools">Wish for a new feature or tools（希望增加的功能或工具）</option>' +
    '<option value="Other">Other（其他）</option>' +
    "</select></label>" +
    '<label class="fbcd-tool-wrap">工具 Tool' +
    '<select name="tool" class="fbcd-tool">' + toolOptions + "</select></label>" +
    "<label>你的名字 Name（選填）" +
    '<input type="text" name="name" autocomplete="name"></label>' +
    "<label>回覆信箱 Email（想收到回覆再填）" +
    '<input type="email" name="email" autocomplete="email"></label>' +
    "<label>留言 Message" +
    '<textarea name="message" class="fbcd-message" rows="9" required></textarea></label>' +
    '<button type="submit" class="fbcd-submit">送出 Send</button>' +
    '<p class="fbcd-status" role="status" aria-live="polite"></p>' +
    "</form>";

  document.body.appendChild(scrim);
  document.body.appendChild(drawer);

  var form = drawer.querySelector(".fbcd-form");
  var type = drawer.querySelector(".fbcd-type");
  var toolWrap = drawer.querySelector(".fbcd-tool-wrap");
  var toolSel = drawer.querySelector(".fbcd-tool");
  var msg = drawer.querySelector(".fbcd-message");
  var status = drawer.querySelector(".fbcd-status");
  var lastOpener = null;
  var current = TEMPLATES[type.value];
  msg.value = current;

  function syncTool() {
    var bug = type.value === "Bug report";
    toolWrap.style.display = bug ? "" : "none";
    toolSel.disabled = !bug;
  }
  syncTool();

  type.addEventListener("change", function () {
    if (msg.value === current || msg.value === "") msg.value = TEMPLATES[type.value];
    current = TEMPLATES[type.value];
    syncTool();
  });

  function open(tool) {
    if (tool) toolSel.value = tool;
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    scrim.hidden = false;
    type.focus();
  }
  function close() {
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    scrim.hidden = true;
    if (lastOpener) lastOpener.focus();
  }

  document.querySelectorAll(".fb-contact-open").forEach(function (b) {
    b.addEventListener("click", function () {
      lastOpener = b;
      open(b.getAttribute("data-tool"));
    });
  });
  drawer.querySelector(".fbcd-close").addEventListener("click", close);
  scrim.addEventListener("click", close);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && drawer.classList.contains("open")) close();
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var btn = form.querySelector(".fbcd-submit");
    btn.disabled = true;
    status.textContent = "送出中… Sending…";
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    data.subject = "[Field-Box] " + data.type;
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data)
    })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j.success) {
          var keepTool = toolSel.value;
          form.reset();
          toolSel.value = keepTool;
          msg.value = TEMPLATES[type.value];
          current = msg.value;
          syncTool();
          status.textContent = "謝謝，留言已送出。Thank you, your message has been sent.";
        } else {
          status.textContent = "送出失敗，請再試一次。Sending failed, please try again.";
        }
      })
      .catch(function () {
        status.textContent = "送出失敗，請再試一次。Sending failed, please try again.";
      })
      .finally(function () { btn.disabled = false; });
  });
})();
