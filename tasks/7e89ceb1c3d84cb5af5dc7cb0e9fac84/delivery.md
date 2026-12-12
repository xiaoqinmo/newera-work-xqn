```text
file=index.html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>林一舟 · 个人介绍</title>
<style>
  :root{
    --primary:#2f6df6;
    --primary-deep:#1d4ed8;
    --primary-soft:#eaf1ff;
    --ink:#1a1f2c;
    --ink-2:#4a5163;
    --ink-3:#8a90a2;
    --line:#e7e9f0;
    --bg:#f5f7fc;
    --card:#ffffff;
    --radius:16px;
    --radius-sm:10px;
    --shadow:0 10px 30px rgba(28,39,74,.08);
    --shadow-sm:0 4px 14px rgba(28,39,74,.06);
    --maxw:1040px;
  }
  *{box-sizing:border-box;margin:0;padding:0}
  html{scroll-behavior:smooth}
  body{
    font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;
    color:var(--ink);
    background:var(--bg);
    line-height:1.7;
    -webkit-font-smoothing:antialiased;
  }
  img{max-width:100%}
  a{color:inherit;text-decoration:none}
  .wrap{max-width:var(--maxw);margin:0 auto;padding:0 24px}

  /* 顶部导航 */
  header.nav{
    position:sticky;top:0;z-index:20;
    background:rgba(255,255,255,.85);
    backdrop-filter:blur(12px);
    border-bottom:1px solid var(--line);
  }
  .nav-inner{
    display:flex;align-items:center;justify-content:space-between;
    height:64px;
  }
  .brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:16px}
  .brand .dot{
    width:34px;height:34px;border-radius:9px;
    background:linear-gradient(135deg,var(--primary),var(--primary-deep));
    display:flex;align-items:center;justify-content:center;
    color:#fff;font-size:15px;font-weight:700;
    box-shadow:var(--shadow-sm);
  }
  nav.menu{display:flex;gap:6px}
  nav.menu a{
    font-size:14px;font-weight:500;color:var(--ink-2);
    padding:8px 14px;border-radius:999px;transition:.2s;
  }
  nav.menu a:hover{background:var(--primary-soft);color:var(--primary-deep)}
  nav.menu a.active{background:var(--primary);color:#fff}

  /* Hero */
  section.hero{
    background:linear-gradient(160deg,#f7f9ff 0%,#eef3ff 100%);
    border-bottom:1px solid var(--line);
    overflow:hidden;
  }
  .hero-grid{
    display:grid;grid-template-columns:1.4fr 1fr;gap:40px;align-items:center;
    padding:72px 0 64px;
  }
  .eyebrow{
    display:inline-flex;align-items:center;gap:8px;
    font-size:13px;font-weight:600;color:var(--primary-deep);
    background:#fff;border:1px solid var(--line);
    padding:6px 14px;border-radius:999px;box-shadow:var(--shadow-sm);
    margin-bottom:20px;
  }
  .eyebrow svg{width:15px;height:15px}
  .hero h1{
    font-size:42px;line-height:1.18;font-weight:800;letter-spacing:-.5px;
    margin-bottom:14px;
  }
  .hero h1 em{
    font-style:normal;
    background:linear-gradient(90deg,var(--primary),var(--primary-deep));
    -webkit-background-clip:text;background-clip:text;color:transparent;
  }
  .hero p.lead{
    font-size:17px;color:var(--ink-2);max-width:520px;margin-bottom:28px;
  }
  .hero .cta{display:flex;gap:12px;flex-wrap:wrap}
  .btn{
    display:inline-flex;align-items:center;gap:8px;
    font-size:15px;font-weight:600;
    padding:13px 24px;border-radius:12px;border:1px solid transparent;
    cursor:pointer;transition:.2s;
  }
  .btn svg{width:17px;height:17px}
  .btn-primary{background:var(--primary);color:#fff;box-shadow:0 8px 20px rgba(47,109,246,.28)}
  .btn-primary:hover{background:var(--primary-deep);transform:translateY(-2px)}
  .btn-ghost{background:#fff;color:var(--ink);border-color:var(--line)}
  .btn-ghost:hover{border-color:var(--primary);color:var(--primary-deep)}

  /* 头像卡 */
  .avatar-card{
    background:var(--card);border-radius:var(--radius);
    box-shadow:var(--shadow);padding:28px;text-align:center;
    border:1px solid var(--line);
  }
  .avatar{
    width:128px;height:128px;margin:0 auto 18px;border-radius:50%;
    background:linear-gradient(135deg,var(--primary),#7aa0ff);
    display:flex;align-items:center;justify-content:center;
    color:#fff;font-size:46px;font-weight:800;
    box-shadow:0 12px 28px rgba(47,109,246,.3);
  }
  .avatar-card .name{font-size:20px;font-weight:700}
  .avatar-card .role{font-size:14px;color:var(--ink-3);margin-top:2px}
  .stats{
    display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:22px;
  }
  .stat{background:var(--bg);border-radius:var(--radius-sm);padding:14px 6px}
  .stat .n{font-size:20px;font-weight:800;color:var(--primary-deep)}
  .stat .l{font-size:12px;color:var(--ink-3)}

  /* 通用版块 */
  section.block{padding:64px 0}
  section.block + section.block{border-top:1px solid var(--line)}
  .sec-head{max-width:640px;margin:0 auto 40px;text-align:center}
  .sec-head .tag{
    font-size:13px;font-weight:700;color:var(--primary-deep);
    letter-spacing:2px;text-transform:uppercase;margin-bottom:10px;
  }
  .sec-head h2{font-size:30px;font-weight:800;letter-spacing:-.4px}
  .sec-head p{color:var(--ink-2);margin-top:10px;font-size:15px}

  /* 关于我 */
  .about-grid{display:grid;grid-template-columns:1fr 1fr;gap:36px;align-items:start}
  .about-text p{color:var(--ink-2);font-size:15.5px;margin-bottom:16px}
  .about-text p strong{color:var(--ink)}
  .fact-list{display:grid;gap:12px}
  .fact{
    display:flex;gap:14px;align-items:flex-start;
    background:var(--card);border:1px solid var(--line);border-radius:var(--radius-sm);
    padding:16px 18px;box-shadow:var(--shadow-sm);transition:.2s;
  }
  .fact:hover{transform:translateY(-2px);box-shadow:var(--shadow)}
  .fact .ic{
    flex:0 0 40px;height:40px;border-radius:10px;
    background:var(--primary-soft);color:var(--primary-deep);
    display:flex;align-items:center;justify-content:center;
  }
  .fact .ic svg{width:20px;height:20px}
  .fact h4{font-size:15px;font-weight:700;margin-bottom:2px}
  .fact p{font-size:13.5px;color:var(--ink-2)}

  /* 技能 */
  .skill-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
  .skill{
    background:var(--card);border:1px solid var(--line);border-radius:var(--radius);
    padding:22px;box-shadow:var(--shadow-sm);transition:.2s;height:100%;
  }
  .skill:hover{transform:translateY(-3px);box-shadow:var(--shadow);border-color:var(--primary)}
  .skill .ic{
    width:44px;height:44px;border-radius:12px;margin-bottom:14px;
    background:linear-gradient(135deg,var(--primary),var(--primary-deep));
    color:#fff;display:flex;align-items:center;justify-content:center;
  }
  .skill .ic svg{width:22px;height:22px}
  .skill h3{font-size:16px;font-weight:700;margin-bottom:4px}
  .skill p{font-size:13.5px;color:var(--ink-2)}

  /* 经历 */
  .timeline{max-width:760px;margin:0 auto;position:relative;padding-left:34px}
  .timeline::before{
    content:"";position:absolute;left:11px;top:6px;bottom:6px;width:2px;
    background:linear-gradient(var(--primary),var(--primary-soft));
  }
  .tl-item{position:relative;margin-bottom:34px}
  .tl-item:last-child{margin-bottom:0}
  .tl-item::before{
    content:"";position:absolute;left:-29px;top:4px;width:14px;height:14px;border-radius:50%;
    background:#fff;border:3px solid var(--primary);box-shadow:0 0 0 4px var(--primary-soft);
  }
  .tl-card{
    background:var(--card);border:1px solid var(--line);border-radius:var(--radius);
    padding:20px 24px;box-shadow:var(--shadow-sm);transition:.2s;
  }
  .tl-card:hover{box-shadow:var(--shadow)}
  .tl-card .time{font-size:13px;font-weight:700;color:var(--primary-deep);letter-spacing:.5px}
  .tl-card h3{font-size:17px;font-weight:700;margin:6px 0 2px}
  .tl-card .org{font-size:13.5px;color:var(--ink-3);margin-bottom:8px}
  .tl-card p{font-size:14.5px;color:var(--ink-2)}

  /* 联系方式 */
  .contact{background:var(--card)}
  .contact-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
  .contact-card{
    border:1px solid var(--line);border-radius:var(--radius);padding:24px;
    text-align:center;transition:.2s;background:var(--bg);
  }
  .contact-card:hover{background:var(--primary-soft);border-color:var(--primary);transform:translateY(-3px)}
  .contact-card .ic{
    width:52px;height:52px;margin:0 auto 14px;border-radius:14px;
    background:linear-gradient(135deg,var(--primary),var(--primary-deep));color:#fff;
    display:flex;align-items:center;justify-content:center;
  }
  .contact-card .ic svg{width:24px;height:24px}
  .contact-card h4{font-size:14px;color:var(--ink-3);font-weight:600;margin-bottom:4px}
  .contact-card p{font-size:16px;font-weight:700;color:var(--ink)}

  footer.foot{padding:34px 0;text-align:center;color:var(--ink-3);font-size:13.5px;border-top:1px solid var(--line)}
  footer.foot a{color:var(--primary-deep);font-weight:600}

  /* 响应式 */
  @media (max-width:860px){
    .hero-grid{grid-template-columns:1fr;padding:48px 0}
    .avatar-card{order:-1;max-width:340px;margin:0 auto}
    .hero h1{font-size:34px}
    .about-grid{grid-template-columns:1fr}
    .skill-grid{grid-template-columns:repeat(2,1fr)}
    .contact-grid{grid-template-columns:1fr}
  }
  @media (max-width:560px){
    nav.menu{display:none}
    .hero h1{font-size:28px}
    .skill-grid{grid-template-columns:1fr}
    .sec-head h2{font-size:24px}
  }
</style>
</head>
<body>

<header class="nav">
  <div class="wrap nav-inner">
    <a class="brand" href="#top">
      <span class="dot">舟</span>
      <span>林一舟 · 个人主页</span>
    </a>
    <nav class="menu" aria-label="主导航">
      <a href="#about" class="active">关于我</a>
      <a href="#skills">技能</a>
      <a href="#exp">经历</a>
      <a href="#contact">联系</a>
    </nav>
  </div>
</header>

<main id="top">
  <!-- Hero -->
  <section class="hero" aria-label="个人简介">
    <div class="wrap hero-grid">
      <div>
        <span class="eyebrow">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>
          你好，欢迎认识我
        </span>
        <h1>我是<em>林一舟</em><br>一名热爱创造的<em>全栈工程师</em></h1>
        <p class="lead">
          专注于把想法变成可使用的产品。擅长前端交互与后端服务，
          喜欢简洁的设计、清晰的结构，以及持续打磨细节。
        </p>
        <div class="cta">
          <a class="btn btn-primary" href="#contact">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v12H5.2L4 17.5V4z"/></svg>
            联系我
          </a>
          <a class="btn btn-ghost" href="#exp">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M6 13l6 6 6-6"/></svg>
            查看经历
          </a>
        </div>
      </div>
      <div class="avatar-card">
        <div class="avatar" aria-hidden="true">舟</div>
        <div class="name">林一舟</div>
        <div class="role">全栈工程师 / 产品爱好者</div>
        <div class="stats">
          <div class="stat"><div class="n">5+</div><div class="l">年经验</div></div>
          <div class="stat"><div class="n">40+</div><div class="l">项目</div></div>
          <div class="stat"><div class="n">8</div><div class="l">开源</div></div>
        </div>
      </div>
    </div>
  </section>

  <!-- 关于我 -->
  <section id="about" class="block" aria-label="关于我">
    <div class="wrap">
      <div class="sec-head">
        <div class="tag">About</div>
        <h2>关于我</h2>
        <p>一个相信「少即是多」的工程师，喜欢把复杂问题拆简单。</p>
      </div>
      <div class="about-grid">
        <div class="about-text">
          <p><strong>我是一名全栈工程师</strong>，从前端到后端都能独立交付。过去几年里，我参与了多个从 0 到 1 的产品，既负责核心功能开发，也关注体验与性能。</p>
          <p>比起堆砌技术，我更在意<strong>把问题想清楚</strong>：合理的结构、清晰的数据流、可维护的代码。好的产品往往来自克制，而不是堆料。</p>
          <p>工作之外，我坚持写技术笔记、维护几个开源项目，也喜欢摄影和徒步，用来保持对世界的好奇。</p>
        </div>
        <div class="fact-list">
          <div class="fact">
            <div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-4z"/></svg></div>
            <div><h4>严谨交付</h4><p>重视质量与边界，追求可维护、可测试的代码。</p></div>
          </div>
          <div class="fact">
            <div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M5 12h14"/></svg></div>
            <div><h4>持续学习</h4><p>每周保持阅读与输出，跟随社区保持更新。</p></div>
          </div>
          <div class="fact">
            <div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="10" r="2.4"/><path d="M3 20c0-3 3-5 6-5s6 2 6 5"/><path d="M16 15c2 0 4 1 4 3.5"/></svg></div>
            <div><h4>团队协作</h4><p>擅长沟通与协作，愿意做那个补位的人。</p></div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 技能 -->
  <section id="skills" class="block" aria-label="技能">
    <div class="wrap">
      <div class="sec-head">
        <div class="tag">Skills</div>
        <h2>技能与专长</h2>
        <p>覆盖前后端与设计协作的完整能力栈。</p>
      </div>
      <div class="skill-grid">
        <div class="skill">
          <div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7l-4 5 4 5"/><path d="M16 7l4 5-4 5"/><path d="M13 5l-2 14"/></svg></div>
          <h3>前端开发</h3>
          <p>HTML / CSS / JavaScript，现代框架与响应式交互。</p>
        </div>
        <div class="skill">
          <div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19l3-3M12 8l5 5M5 5h14M5 5v14"/></svg></div>
          <h3>后端服务</h3>
          <p>API 设计、数据库建模与常见服务端工程实践。</p>
        </div>
        <div class="skill">
          <div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/></svg></div>
          <h3>产品设计</h3>
          <p>信息架构、原型与可用性优化，关注体验细节。</p>
        </div>
        <div class="skill">
          <div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7l8-4 8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 17l8 4 8-4"/></svg></div>
          <h3>工程协作</h3>
          <p>代码评审、自动化构建与团队协作流程优化。</p>
        </div>
      </div>
    </div>
  </section>

  <!-- 经历 -->
  <section id="exp" class="block" aria-label="经历">
    <div class="wrap">
      <div class="sec-head">
        <div class="tag">Experience</div>
        <h2>经历与足迹</h2>
        <p>从学习到实践，逐步构建自己的技术与产品能力。</p>
      </div>
      <div class="timeline">
        <div class="tl-item">
          <div class="tl-card">
            <div class="time">2024 — 至今</div>
            <h3>全栈工程师</h3>
            <div class="org">某互联网团队</div>
            <p>负责核心业务功能的前后端开发，主导多个功能模块从设计到上线，并参与性能与体验优化。</p>
          </div>
        </div>
        <div class="tl-item">
          <div class="tl-card">
            <div class="time">2022 — 2024</div>
            <h3>前端工程师</h3>
            <div class="org">某科技公司</div>
            <p>构建可复用组件库，提升团队开发效率；参与大型页面的重构与响应式适配。</p>
          </div>
        </div>
        <div class="tl-item">
          <div class="tl-card">
            <div class="time">2021 — 2022</div>
            <h3>初级开发 / 开源贡献</h3>
            <div class="org">社区与自由项目</div>
            <p>通过开源项目打磨基础，建立工程习惯，开始系统性学习前端框架与工程化。</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 联系方式 -->
  <section id="contact" class="block contact" aria-label="联系方式">
    <div class="wrap">
      <div class="sec-head">
        <div class="tag">Contact</div>
        <h2>保持联系</h2>
        <p>无论是合作、项目还是交流，都欢迎找我。</p>
      </div>
      <div class="contact-grid">
        <div class="contact-card">
          <div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg></div>
          <h4>邮箱</h4>
          <p>linyizhou@example.com</p>
        </div>
        <div class="contact-card">
          <div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11a3 3 0 106 0"/><path d="M4 11a8 8 0 0116 0v5l3-3"/><circle cx="12" cy="11" r="8"/></svg></div>
          <h4>技术主页</h4>
          <p>github.com/linyizhou</p>
        </div>
        <div class="contact-card">
          <div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l9-9M9 15l6 6"/><path d="M14 4l6 6-4 4-6-6 4-4z"/></svg></div>
          <h4>所在城市</h4>
          <p>中国 · 上海</p>
        </div>
      </div>
    </div>
  </section>
</main>

<footer class="foot">
  <div class="wrap">© 2026 林一舟 · 用心做好每一个产品 <a href="#top">回到顶部 ↑</a></div>
</footer>

</body>
</html>

```