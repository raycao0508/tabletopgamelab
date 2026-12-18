// 中英切换（整站）。按钮点击后重新加载页面，以当前语言渲染静态与动态内容。
(function () {
  var lang = 'zh';
  try { lang = localStorage.getItem('tgl_lang') === 'en' ? 'en' : 'zh'; } catch (e) {}
  window.TGL_LANG = lang;

  var DICT = {
  "我": "Me",
  "是": "Yes",
  "否": "No",
  "首页": "Home",
  "共 ": "Total ",
  " 款": " games",
  "单人": "Single-player",
  "密码": "Password",
  "登录": "Log in",
  "邮箱": "Email",
  "身份": "Role",
  "退出": "Log out",
  "状态": "Status",
  "操作": "Actions",
  "排序": "Order",
  "标题": "Title",
  "链接": "Link",
  "联机": "Online",
  "上架": "Listed",
  "简介": "Description",
  " 人": " users",
  "成员": "Member",
  "正常": "Active",
  "启用": "Enable",
  "禁用": "Disable",
  "为 ": "Set ",
  "下架": "Unlisted",
  "注册": "Sign up",
  "用户名": "Username",
  "去登录": "Log in",
  "原密码": "Current password",
  "新密码": "New password",
  "你好，": "Hello, ",
  "未绑定": "Not bound",
  "管理员": "Admin",
  "已禁用": "Disabled",
  "该用户": "this user",
  "」吗？": "”?",
  "已删除": "Deleted",
  "桌游列表": "Games",
  "登录账号": "Log in",
  "立即注册": "Sign up",
  "登录中…": "Logging in…",
  "输入密码": "Enter password",
  "注册账号": "Create account",
  "确认密码": "Confirm password",
  "注册中…": "Signing up…",
  "需要登录": "Login required",
  "我的账号": "My account",
  "退出登录": "Log out",
  "修改密码": "Change password",
  "普通成员": "Member",
  "保存中…": "Saving…",
  "修改失败": "Update failed",
  "无权访问": "Access denied",
  "返回首页": "Back to home",
  "用户列表": "Users",
  "注册时间": "Registered",
  "最近登录": "Last login",
  "链接地址": "URL",
  "保存桌游": "Save game",
  "重置表单": "Reset form",
  "当前账号": "Current account",
  "降为成员": "Make member",
  "暂无用户": "No users yet",
  "操作成功": "Success",
  "操作失败": "Operation failed",
  "暂无桌游": "No games yet",
  "删除失败": "Delete failed",
  "保存成功": "Saved",
  "保存失败": "Save failed",
  "管理后台": "Admin",
  "请先登录": "Please log in",
  "未知操作": "Unknown action",
  "桌游实验室": "Tabletop Game Lab",
  "注册并登录": "Sign up & log in",
  "已有账号？": "Already have an account?",
  "用户 ID": "User ID",
  "确认新密码": "Confirm new password",
  "保存新密码": "Save new password",
  " 上架显示": " Show in list",
  "设为管理员": "Make admin",
  "一句话介绍": "Short description",
  "数据库错误": "database error",
  "操作失败：": "Operation failed: ",
  "用户不存在": "User not found",
  "修改失败：": "Update failed: ",
  "登录失败：": "Login failed: ",
  "注册失败：": "Sign-up failed: ",
  "进入游戏 →": "Play →",
  "支持联机对战": "Online multiplayer",
  "用户名或邮箱": "Username or email",
  "还没有账号？": "Don't have an account?",
  "至少 6 位": "At least 6 characters",
  "进入管理后台": "Open admin",
  "➕ 添加桌游": "➕ Add game",
  "读取用户失败": "Failed to load users",
  " 设置邮箱：": " new email: ",
  "读取桌游失败": "Failed to load games",
  "网络连接失败": "Network error",
  "请求格式错误": "Invalid request",
  "不能删除自己": "You cannot delete yourself",
  "原密码不正确": "Current password is incorrect",
  "🃏 桌游列表": "🃏 Games",
  "再输入一次密码": "Re-enter password",
  "密码已修改成功": "Password changed",
  "👥 用户管理": "👥 Users",
  "🃏 桌游管理": "🃏 Games",
  " 支持联机对战": " Online multiplayer",
  "确定删除桌游「": "Delete game “",
  "需要管理员权限": "Admin permission required",
  "读取桌游失败：": "Failed to load games: ",
  "缺少桌游 id": "Missing game id",
  "读取用户失败：": "Failed to load users: ",
  "缺少用户 id": "Missing user id",
  "输入用户名或邮箱": "Enter username or email",
  "再输入一次新密码": "Re-enter new password",
  "🛠️ 管理后台": "🛠️ Admin",
  "密码至少 6 位": "Password must be at least 6 characters",
  "✏️ 编辑桌游：": "✏️ Edit game: ",
  "例如 flip7": "e.g. flip7",
  "该用户名已被使用": "That username is already taken",
  "读取桌游列表失败": "Failed to load game list",
  "正在加载桌游列表…": "Loading games…",
  "桌游实验室成员账号": "Tabletop Game Lab member account",
  "封面图地址（可选）": "Cover image URL (optional)",
  "确定永久删除用户 ": "Permanently delete user ",
  "至少保留一名管理员": "At least one admin is required",
  "不能禁用自己的账号": "You cannot disable your own account",
  "登录成功，正在跳转…": "Logged in, redirecting…",
  "两次输入的密码不一致": "Passwords do not match",
  "注册成功，正在跳转…": "Signed up, redirecting…",
  "注册失败，请稍后再试": "Sign-up failed, please try again later",
  "不能对自己执行该操作": "You cannot do that to yourself",
  "请输入正确的邮箱地址": "Please enter a valid email address",
  "该账号已被管理员禁用": "This account has been disabled by an admin",
  "两次输入的新密码不一致": "New passwords do not match",
  " 吗？此操作不可恢复。": "? This cannot be undone.",
  "至少保留一名可用管理员": "At least one active admin is required",
  "密码需为 6–72 位": "Password must be 6–72 characters",
  "该邮箱已被其他账号绑定": "That email is already bound to another account",
  "用户名/邮箱或密码错误": "Wrong username/email or password",
  "Flip 7 · 清澜版": "Flip 7 · Qinglan Edition",
  "需要用户名、邮箱和密码。": "Username, email and password are required.",
  "排序值（数字越小越靠前）": "Sort order (lower numbers come first)",
  "不能撤销自己的管理员权限": "You cannot revoke your own admin role",
  "新密码需为 6–72 位": "New password must be 6–72 characters",
  "管理社团成员账号与桌游列表": "Manage member accounts and the game list",
  "确定将该用户设为管理员吗？": "Make this user an admin?",
  "登录失败，请检查用户名或密码": "Login failed, please check your username or password",
  "3–24 位字母/数字/中文": "3–24 letters/numbers/Chinese",
  "slug、标题、链接为必填项": "Slug, title and URL are required",
  "请输入用户名（或邮箱）和密码": "Please enter your username (or email) and password",
  "请先登录后再查看你的账号信息。": "Please log in to view your account.",
  "修改后其他设备上的登录会失效。": "Other devices will be logged out after this change.",
  "确定将该管理员降为普通成员吗？": "Demote this admin to member?",
  " 设置新密码（6–72 位）：": " new password (6–72 chars):",
  "例如 Flip 7 · 清澜版": "e.g. Flip 7 · Qinglan Edition",
  "https://... 或留空": "https://... or leave blank",
  "暂时还没有上架的桌游，敬请期待。": "No games have been listed yet. Stay tuned!",
  "使用用户名或邮箱，加上密码登录。": "Log in with your username or email and password.",
  "需要管理员账号登录后才能进入管理后台。": "Log in with an admin account to open the admin panel.",
  "当前账号不是管理员，无法访问管理后台。": "This account is not an admin and cannot access the admin panel.",
  "绑定邮箱后可用邮箱登录；请填写常用邮箱。": "Bind an email to log in with it; please use a valid address.",
  "slug 只能包含小写字母、数字和连字符": "Slug may only contain lowercase letters, numbers and hyphens",
  "登录 · Tabletop Game Lab": "Log in · Tabletop Game Lab",
  "注册 · Tabletop Game Lab": "Sign up · Tabletop Game Lab",
  "Slug（唯一标识，小写字母/数字/连字符）": "Slug (unique lowercase letters/numbers/hyphens)",
  "确定禁用该账号吗？禁用后该用户将被强制下线。": "Disable this account? The user will be logged out immediately.",
  "可用中文、字母、数字、下划线；注册后不可修改。": "Chinese, letters, numbers and underscores allowed; cannot be changed after signing up.",
  "我的账号 · Tabletop Game Lab": "My account · Tabletop Game Lab",
  "管理后台 · Tabletop Game Lab": "Admin · Tabletop Game Lab",
  "用户名需为 3–24 位字母、数字、下划线或中文": "Username must be 3–24 letters, numbers, underscores or Chinese characters",
  "Tabletop Game Lab · 桌游实验室": "Tabletop Game Lab",
  "学生社团自研桌游平台——在这里发现、游玩与联机对战我们的原创桌游。": "A student club's homemade board-game platform: discover, play and battle online in our original games.",
  "账号系统后端尚未配置（GitHub Pages 只能托管静态页面）": "Account backend is not configured (GitHub Pages only hosts static pages).",
  "清华国学四大导师 + 清澜校园场地牌的推运气卡牌游戏，支持 2–4 人联机对战。": "A push-your-luck card game featuring Tsinghua's four great scholars and Qinglan campus venue cards, with 2–4 player online play.",
  "英文标题（可选）": "English title (optional)",
  "英文简介（可选）": "English description (optional)",
  "改邮箱": "Change email",
  "重置密码": "Reset password",
  "删除": "Delete",
  "编辑": "Edit"
};

  var CJK = /[\u4e00-\u9fff]/;
  function normEdge(s) {
    var m = String(s).match(/^([ \t\r\n]*)([\s\S]*?)([ \t\r\n]*)$/);
    if (!m) return String(s);
    return m[1].replace(/[ \t\r\n]+/g, ' ') + m[2].replace(/[ \t\r\n]+/g, ' ') + m[3].replace(/[ \t\r\n]+/g, ' ');
  }
  var keys = Object.keys(DICT).sort(function (a, b) { return b.length - a.length; });
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  var RE = keys.length ? new RegExp(keys.map(escRe).join('|'), 'g') : null;

  function translate(raw) {
    if (lang !== 'en' || !raw || !CJK.test(raw)) return raw;
    var normalized = normEdge(raw);
    if (!CJK.test(normalized)) return raw;
    var out = RE ? normalized.replace(RE, function (m) { return DICT[m]; }) : normalized;
    if (out === normalized) return raw;
    return out;
  }
  window.TGL_T = translate;

  function skipNode(node) {
    var p = node.parentElement;
    if (!p) return true;
    if (p.closest('[data-no-i18n]')) return true;
    if (p.tagName === 'SCRIPT' || p.tagName === 'STYLE') return true;
    return false;
  }

  function translateTextNode(node) {
    if (!node || node.nodeType !== 3) return;
    if (skipNode(node)) return;
    var v = node.nodeValue;
    if (!v || !CJK.test(v)) return;
    var t = translate(v);
    if (t !== v) node.nodeValue = t;
  }

  function translateAttributes(el) {
    if (!el || el.nodeType !== 1) return;
    if (el.closest('[data-no-i18n]')) return;
    ['placeholder', 'title', 'aria-label'].forEach(function (attr) {
      var v = el.getAttribute && el.getAttribute(attr);
      if (v && CJK.test(v)) {
        var t = translate(v);
        if (t !== v) el.setAttribute(attr, t);
      }
    });
    var kids = el.querySelectorAll ? el.querySelectorAll('[placeholder],[title],[aria-label]') : [];
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].closest('[data-no-i18n]')) continue;
      ['placeholder', 'title', 'aria-label'].forEach(function (attr) {
        var v = kids[i].getAttribute && kids[i].getAttribute(attr);
        if (v && CJK.test(v)) {
          var t = translate(v);
          if (t !== v) kids[i].setAttribute(attr, t);
        }
      });
    }
  }

  function translateTree(root) {
    if (!root) return;
    if (root.nodeType === 3) { translateTextNode(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) translateAttributes(root);
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        if (skipNode(node)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n;
    while ((n = walker.nextNode())) {
      var v = n.nodeValue;
      if (v && CJK.test(v)) {
        var t = translate(v);
        if (t !== v) n.nodeValue = t;
      }
    }
  }

  function wireToggle() {
    var btn = document.getElementById('lang-toggle');
    if (!btn) return;
    btn.textContent = lang === 'en' ? '中文' : 'EN';
    btn.addEventListener('click', function () {
      try { localStorage.setItem('tgl_lang', lang === 'en' ? 'zh' : 'en'); } catch (e) {}
      location.reload();
    });
  }

  function init() {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    if (lang === 'en') {
      document.title = translate(document.title);
      translateTree(document.body);
    }
    wireToggle();
    if (lang === 'en' && window.MutationObserver) {
      var mo = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var m = mutations[i];
          if (m.type === 'childList') {
            for (var j = 0; j < m.addedNodes.length; j++) translateTree(m.addedNodes[j]);
          } else if (m.type === 'characterData') {
            translateTextNode(m.target);
          } else if (m.type === 'attributes') {
            var el = m.target;
            if (el && el.nodeType === 1) {
              if (el.closest('[data-no-i18n]')) continue;
              var v = el.getAttribute(m.attributeName);
              if (v && CJK.test(v)) {
                var t = translate(v);
                if (t !== v) el.setAttribute(m.attributeName, t);
              }
            }
          }
        }
      });
      mo.observe(document.documentElement, {
        childList: true, subtree: true, characterData: true,
        attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label']
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
