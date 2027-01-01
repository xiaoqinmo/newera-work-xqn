#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""构建《新启年AI介绍》演示文稿（16:9，9 页）。

视觉方向：一份铅印工作室档案 —— 米黄纸面、墨黑宋体、朱砂印章与细线，
正文用黑体小字，域名与年份用等宽字体，像技术资料而不是科技发布会。

运行： python3 build_ppt.py
输出： ---AI--.pptx
"""

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.oxml.ns import qn

OUT = "---AI--.pptx"

# ---------------------------------------------------------------- 纸与墨
PAPER = RGBColor(0xEF, 0xE9, 0xDC)      # 纸面：道林纸米黄
INK = RGBColor(0x1C, 0x1B, 0x18)        # 主文：墨黑
INK2 = RGBColor(0x6A, 0x64, 0x59)       # 次文：灰墨
SEAL = RGBColor(0xA8, 0x34, 0x2A)       # 朱砂：印章与强调
RULE = RGBColor(0xC4, 0xBA, 0xA4)       # 细线
GHOST = RGBColor(0xE4, 0xDC, 0xCA)      # 淡字（底纹）

SERIF = "Noto Serif CJK SC"
SANS = "Noto Sans CJK SC"
MONO = "Noto Sans Mono CJK SC"

W = 13.333
H = 7.5
M = 0.92                                  # 左右页边距
CW = W - M * 2                            # 内容宽 11.493
TOTAL = 9

# ---------------------------------------------------------------- 绘制工具


def _style_run(run, size, color, bold, font, spc):
    f = run.font
    f.size = Pt(size)
    f.bold = bold
    f.color.rgb = color
    f.name = font
    rPr = run._r.get_or_add_rPr()
    ea = rPr.find(qn("a:ea"))
    if ea is None:
        ea = rPr.makeelement(qn("a:ea"), {})
        rPr.append(ea)
    ea.set("typeface", font)
    if spc:
        rPr.set("spc", str(int(spc * 100)))


def tb(slide, x, y, w, h, lines, anchor=MSO_ANCHOR.TOP,
       align=PP_ALIGN.LEFT):
    """lines: [{t, s, c, b?, font?, line?, before?, after?, spc?, align?}]"""
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = 0
    tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = anchor
    for i, it in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = it.get("align", align)
        p.line_spacing = it.get("line", 1.3)
        p.space_before = Pt(it.get("before", 0))
        p.space_after = Pt(it.get("after", 0))
        r = p.add_run()
        r.text = it["t"]
        _style_run(r, it["s"], it["c"], it.get("b", False),
                   it.get("font", SANS), it.get("spc", 0))
    return box


def hline(slide, x1, x2, y, color=RULE, weight=0.75):
    """细线用极扁的实心矩形画，避免连接线自带阴影。"""
    h = max(weight / 72.0, 0.013)
    return block(slide, x1, y - h / 2, x2 - x1, h, color)


def vline(slide, x, y1, y2, color=RULE, weight=0.75):
    w = max(weight / 72.0, 0.013)
    return block(slide, x - w / 2, y1, w, y2 - y1, color)


def _strip_style(shape):
    """去掉形状自带的主题样式引用（effectRef 会带出阴影）。"""
    sp = shape._element
    style = sp.find(qn("p:style"))
    if style is not None:
        sp.remove(style)


def block(slide, x, y, w, h, color):
    s = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(y),
                               Inches(w), Inches(h))
    s.fill.solid()
    s.fill.fore_color.rgb = color
    s.line.fill.background()
    s.shadow.inherit = False
    _strip_style(s)
    return s


def seal(slide, x, y, size, rot=-4.0, rows=("新启年", "工作室")):
    """朱砂空印：方框描边 + 两行字，整枚微旋。"""
    s = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(y),
                               Inches(size), Inches(size))
    s.fill.background()
    s.line.color.rgb = SEAL
    s.line.width = Pt(2.0)
    s.shadow.inherit = False
    _strip_style(s)
    s.rotation = rot
    tf = s.text_frame
    tf.word_wrap = False
    tf.margin_left = tf.margin_right = 0
    tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    for i, row in enumerate(rows):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = PP_ALIGN.CENTER
        p.line_spacing = 1.05
        r = p.add_run()
        r.text = row
        _style_run(r, size * 10.4, SEAL, True, SERIF, 1.6)
    return s


def page(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = PAPER
    return slide


def foot(slide, idx, label):
    hline(slide, M, M + CW, 6.94, RULE, 0.75)
    tb(slide, M, 7.06, 6.0, 0.28,
       [{"t": label, "s": 9.5, "c": INK2, "spc": 1.6}])
    tb(slide, M + CW - 1.0, 7.03, 1.0, 0.3,
       [{"t": "%02d" % idx, "s": 11, "c": INK, "font": MONO,
         "align": PP_ALIGN.RIGHT}])


def head(slide, kicker, title, lead=None):
    tb(slide, M, 1.02, 6.0, 0.26,
       [{"t": kicker, "s": 9.5, "c": SEAL, "b": True, "spc": 3.0}])
    tb(slide, M, 1.30, 9.5, 0.72,
       [{"t": title, "s": 32, "c": INK, "b": True, "font": SERIF,
         "line": 1.12, "spc": 1.4}])
    if lead:
        tb(slide, M, 2.10, 8.6, 0.32,
           [{"t": lead, "s": 11.5, "c": INK2, "line": 1.2, "spc": 0.4}])


# ---------------------------------------------------------------- 01 封面


def page_cover(prs):
    s = page(prs)
    hline(s, M, M + CW, 0.98, RULE, 0.75)
    tb(s, M, 1.10, 6.4, 0.26,
       [{"t": "新启年工作室　NEWERA STUDIO", "s": 9.5, "c": INK2,
         "spc": 2.0}])
    tb(s, M + CW - 3.0, 1.10, 3.0, 0.26,
       [{"t": "资料 · 2026", "s": 9.5, "c": INK2, "spc": 2.0,
         "align": PP_ALIGN.RIGHT}])

    tb(s, M, 2.28, 8.8, 1.10,
       [{"t": "新启年AI", "s": 66, "c": INK, "b": True, "font": SERIF,
         "line": 1.0, "spc": 1.0}])
    block(s, M + 0.04, 3.56, 1.52, 0.05, SEAL)
    tb(s, M, 3.78, 6.0, 0.34,
       [{"t": "NewEra Copilot", "s": 15, "c": INK2, "font": MONO,
         "spc": 3.0}])
    tb(s, M, 4.40, 7.2, 1.10,
       [{"t": "会聊天，也会动手的云端智能助手。", "s": 18, "c": INK,
         "font": SERIF, "line": 1.4, "spc": 0.6},
        {"t": "你说要什么，我在云电脑里做完，把文件交给你。", "s": 11.5,
         "c": INK2, "line": 1.5, "before": 8}])

    seal(s, 11.05, 2.16, 1.34, -4.5)
    vline(s, 8.62, 1.38, 6.56, RULE, 0.75)

    tb(s, M + CW - 4.2, 5.10, 4.2, 1.10,
       [{"t": "公益性质 · 自研产品 · 免费服务", "s": 10, "c": INK2,
         "spc": 1.0, "align": PP_ALIGN.RIGHT, "line": 1.7},
        {"t": "2026.02.05 成立", "s": 10, "c": INK2, "font": MONO,
         "spc": 1.0, "align": PP_ALIGN.RIGHT, "line": 1.7},
        {"t": "ai.newera2625.top", "s": 11, "c": SEAL, "font": MONO,
         "spc": 1.0, "align": PP_ALIGN.RIGHT, "line": 1.7}])

    hline(s, M, M + CW, 6.56, RULE, 0.75)
    tb(s, M, 6.70, 6.0, 0.26,
       [{"t": "新启年AI · NewEra Copilot", "s": 9.5, "c": INK2,
         "font": MONO, "spc": 1.4}])
    tb(s, M + CW - 2.0, 6.70, 2.0, 0.26,
       [{"t": "01", "s": 11, "c": INK, "font": MONO,
         "align": PP_ALIGN.RIGHT}])


# ---------------------------------------------------------------- 02 身份


def page_who(prs):
    s = page(prs)
    foot(s, 2, "身份")

    tb(s, M, 1.02, 6.0, 0.26,
       [{"t": "身份", "s": 9.5, "c": SEAL, "b": True, "spc": 3.0}])
    tb(s, M, 1.30, 6.4, 0.72,
       [{"t": "我是谁", "s": 32, "c": INK, "b": True, "font": SERIF,
         "line": 1.12, "spc": 1.4}])

    block(s, M + 0.02, 2.40, 0.045, 1.86, SEAL)
    tb(s, M + 0.36, 2.34, 6.60, 2.0,
       [{"t": "我是「新启年AI」（NewEra Copilot），新启年工作室打造的"
              "云端智能助手。", "s": 25, "c": INK, "font": SERIF,
         "line": 1.55, "spc": 0.6}])

    tb(s, M + 0.36, 4.42, 6.4, 0.30,
       [{"t": "这句话在任何场合都是同一个答案。", "s": 11.5, "c": INK2,
         "line": 1.4}])

    hline(s, M + 0.36, M + 0.36 + 1.0, 5.06, RULE, 0.75)
    tb(s, M + 0.36, 5.22, 6.5, 1.20,
       [{"t": "被问到背后的模型、版本、参数或技术来源，我也只说这一句；"
              "云电脑的内部情况同样不讲。", "s": 11.5, "c": INK2,
         "line": 1.6}])

    vline(s, 7.92, 1.30, 6.30, RULE, 0.75)

    items = [
        ("名称", "平时就叫新启年AI，英文写作 NewEra Copilot。"),
        ("出身", "由新启年工作室（NewEra Studio）打造，工作室 2026 年 2 月"
                 " 5 日成立。"),
        ("工作方式", "在云电脑里工作：对话里接任务，写文件、跑命令、起服务，"
                     "最后把能直接打开的成品交出来。"),
    ]
    y = 1.30
    for name, desc in items:
        tb(s, 8.40, y, 4.0, 0.36,
           [{"t": name, "s": 16, "c": INK, "b": True, "font": SERIF,
             "spc": 1.0, "line": 1.2}])
        tb(s, 8.40, y + 0.42, 3.98, 0.90,
           [{"t": desc, "s": 11.5, "c": INK2, "line": 1.55}])
        hline(s, 8.40, M + CW, y + 1.36, RULE, 0.75)
        y += 1.62


# ---------------------------------------------------------------- 03 能力


def page_skills(prs):
    s = page(prs)
    foot(s, 3, "能力")
    head(s, "能力", "能做的事", "下面六件事，说了就能做。")

    left = [
        ("写代码、做网页", "从零写页面、脚本和接口，在云电脑上跑起来，"
                          "截图看过再交。"),
        ("文档与演示", "Word、Excel、PPT 直接生成，下载就能打开，"
                      "支持在线预览。"),
        ("查资料、写文章", "联网搜索核对事实，成文后可发布到墨竹论坛。"),
    ]
    right = [
        ("图像与视觉", "页面版式、图表绘制、图片处理，也做个人主页。"),
        ("云电脑操作", "执行命令、装依赖、构建、打包、下载文件。"),
        ("账号与站点", "新启年邮箱、免费二级域名、CDN 站点、API 市场。"),
    ]
    cols = [(M, left), (M + 5.94, right)]
    for cx, group in cols:
        y = 2.62
        for name, desc in group:
            hline(s, cx, cx + 5.20, y, RULE, 0.75)
            tb(s, cx, y + 0.16, 5.20, 0.38,
               [{"t": name, "s": 18, "c": INK, "b": True, "font": SERIF,
                 "spc": 1.0, "line": 1.2}])
            tb(s, cx, y + 0.62, 5.05, 0.62,
               [{"t": desc, "s": 11.5, "c": INK2, "line": 1.55}])
            y += 1.32

    vline(s, M + 5.60, 2.62, 6.58, RULE, 0.75)


# ---------------------------------------------------------------- 04 流程


def page_flow(prs):
    s = page(prs)
    foot(s, 4, "流程")
    head(s, "流程", "一次任务怎么走", "一次对话走完五步，中间不必催。")

    steps = [
        ("01", "听清要求", "先问清成品长什么样、给谁看、放在哪儿用。"),
        ("02", "拆步骤", "要哪些文件、要跑哪些命令，先排好顺序。"),
        ("03", "动手做", "写文件、跑命令、起服务，一步接一步。"),
        ("04", "自己看一遍", "打开页面截图，查错位、溢出和破图。"),
        ("05", "交出来", "成品文件、预览链接一起给，打开就能用。"),
    ]
    step = CW / 5
    line_y = 3.56
    hline(s, M, M + CW, line_y, RULE, 0.75)
    for i, (num, name, desc) in enumerate(steps):
        x = M + i * step
        vline(s, x, line_y - 0.20, line_y + 0.20, SEAL, 1.5)
        tb(s, x + 0.02, 2.66, 1.6, 0.26,
           [{"t": num, "s": 10, "c": INK2, "font": MONO, "spc": 1.2}])
        tb(s, x + 0.02, 2.94, step - 0.28, 0.42,
           [{"t": name, "s": 17, "c": INK, "b": True, "font": SERIF,
             "spc": 0.8, "line": 1.2}])
        tb(s, x + 0.02, 3.80, step - 0.34, 1.0,
           [{"t": desc, "s": 11, "c": INK2, "line": 1.6}])

    block(s, M, 5.14, 0.045, 0.98, SEAL)
    tb(s, M + 0.34, 5.08, 8.6, 0.40,
       [{"t": "拿不准的地方先问你，不替你猜。", "s": 17, "c": INK,
         "b": True, "font": SERIF, "spc": 0.8, "line": 1.2}])
    tb(s, M + 0.34, 5.54, 8.6, 0.40,
       [{"t": "交付前自己先打开看一遍，桌面和手机尺寸都看。", "s": 11.5,
         "c": INK2, "line": 1.4}])


# ---------------------------------------------------------------- 05 工作室


def page_studio(prs):
    s = page(prs)
    foot(s, 5, "工作室")

    tb(s, M, 1.02, 6.0, 0.26,
       [{"t": "工作室", "s": 9.5, "c": SEAL, "b": True, "spc": 3.0}])
    tb(s, M, 1.30, 5.6, 0.72,
       [{"t": "新启年工作室", "s": 30, "c": INK, "b": True, "font": SERIF,
         "line": 1.12, "spc": 1.2}])
    tb(s, M, 2.08, 5.2, 0.30,
       [{"t": "NewEra Studio", "s": 13, "c": INK2, "font": MONO,
         "spc": 2.4}])

    tb(s, M, 2.86, 5.20, 3.0,
       [{"t": "一家公益性质的工作室。做自研产品，也做对外的免费服务。",
         "s": 13.5, "c": INK, "font": SERIF, "line": 1.65},
        {"t": "自研产品的主要作者是 Karlmayer，代码开源在 GitHub；"
              "站点和工具一直在维护。",
         "s": 11.5, "c": INK2, "line": 1.65, "before": 12}])

    vline(s, 6.62, 1.30, 6.30, RULE, 0.75)

    tb(s, 7.10, 1.24, 5.4, 0.86,
       [{"t": "2026.02.05", "s": 42, "c": SEAL, "b": True, "font": SERIF,
         "line": 1.0, "spc": 1.0}])
    tb(s, 7.16, 2.14, 4.0, 0.26,
       [{"t": "工作室成立日", "s": 10, "c": INK2, "spc": 1.6}])

    rows = [
        ("3", "款自研产品", "SevenEndpoint、EduGuard、NEmanager"),
        ("12", "个站点入口", "官网、账号中心、云电脑、论坛、邮箱等"),
        ("公益", "性质的工作室", "免费额度开放给所有用户"),
    ]
    y = 2.86
    for big, label, note in rows:
        hline(s, 7.10, M + CW, y, RULE, 0.75)
        tb(s, 7.10, y + 0.20, 1.30, 0.60,
           [{"t": big, "s": 28, "c": INK, "b": True, "font": SERIF,
             "line": 1.0, "spc": 0.6}])
        tb(s, 8.50, y + 0.26, 4.0, 0.80,
           [{"t": label, "s": 13, "c": INK, "b": True, "font": SERIF,
             "line": 1.3},
            {"t": note, "s": 10.5, "c": INK2, "line": 1.45, "before": 3}])
        y += 1.20


# ---------------------------------------------------------------- 06 产品


def page_products(prs):
    s = page(prs)
    foot(s, 6, "产品")
    head(s, "产品", "自研产品", "三件自己写、自己维护的作品。")

    products = [
        ("SevenEndpoint", "终端安全", "终端安全软件：病毒扫描、设备管控、"
                                      "策略下发与远程命令。",
         "sevenep.newera2625.top",
         "github.com/Pexaccount/SevenEndpointSecurity"),
        ("EduGuard", "教室安防", "教室安防监控，面向学校场景的实时看护"
                                  "与告警。",
         "github.com/WinDF-NES/EduGuard", ""),
        ("NEmanager", "系统管理", "Windows 系统管理工具，把常用运维操作"
                                   "收进一个界面。",
         "github.com/max257026-svg/NE-Manager", ""),
    ]
    y = 2.62
    for name, tag, desc, link1, link2 in products:
        hline(s, M, M + CW, y, RULE, 0.75)
        tb(s, M, y + 0.20, 2.95, 0.52,
           [{"t": name, "s": 23, "c": INK, "b": True, "font": SERIF,
             "line": 1.1, "spc": 0.6}])
        tb(s, M, y + 0.76, 2.95, 0.26,
           [{"t": tag, "s": 10, "c": SEAL, "spc": 2.0}])
        tb(s, M + 3.15, y + 0.26, 5.10, 0.80,
           [{"t": desc, "s": 12, "c": INK2, "line": 1.55}])
        lines = [{"t": link1, "s": 10.5, "c": SEAL, "font": MONO,
                  "line": 1.5}]
        if link2:
            lines.append({"t": link2, "s": 10.5, "c": INK2, "font": MONO,
                          "line": 1.5, "before": 2})
        tb(s, M + 8.65, y + 0.26, 2.84, 0.80, lines, align=PP_ALIGN.RIGHT)
        y += 1.30
    hline(s, M, M + CW, y, RULE, 0.75)


# ---------------------------------------------------------------- 07 站点


def page_sites(prs):
    s = page(prs)
    foot(s, 7, "站点")
    head(s, "站点", "十二个入口", "都在 newera2625.top 之下。")

    cols = [
        [("www", "官网", "工作室主页"),
         ("sso", "账号中心", "统一登录与头像"),
         ("ai", "AI 助手", "和我对话的入口"),
         ("cloud", "云电脑", "云端工作机")],
        [("mail", "邮箱", "@newera2625.top"),
         ("mozhu", "墨竹论坛", "文章与社区"),
         ("api", "API 市场", "开放数据接口"),
         ("dns", "免费二级域名", "nesdns.top 后缀")],
        [("cdn", "CDN 站点", "静态站点托管"),
         ("sevenep", "杀毒软件", "终端安全控制台"),
         ("mc", "MC 服务器", "Minecraft 服务器"),
         ("tools", "工具站", "在线小工具")],
    ]
    col_w = 3.55
    gap = (CW - col_w * 3) / 2
    for ci, group in enumerate(cols):
        cx = M + ci * (col_w + gap)
        y = 2.46
        for sub, name, desc in group:
            hline(s, cx, cx + col_w, y, RULE, 0.75)
            tb(s, cx, y + 0.20, col_w, 0.26,
               [{"t": sub, "s": 10.5, "c": SEAL, "font": MONO,
                 "spc": 0.8}])
            tb(s, cx, y + 0.46, col_w, 0.50,
               [{"t": name, "s": 15, "c": INK, "b": True, "font": SERIF,
                 "spc": 0.8, "line": 1.2},
                {"t": desc, "s": 10.5, "c": INK2, "line": 1.3, "before": 3}])
            y += 1.06
        hline(s, cx, cx + col_w, y, RULE, 0.75)


# ---------------------------------------------------------------- 08 规矩


def page_rules(prs):
    s = page(prs)
    foot(s, 8, "规矩")
    head(s, "规矩", "做事的规矩", "不是承诺，是每天照做的习惯。")

    left = [
        ("说真话", "只用真实的数据和能核对的来源；做不到，就直说做不到。"),
        ("交成品", "给能打开、能跑起来的东西，不是一句“已完成”。"),
        ("自己先验收", "交付前打开看一遍：错位、溢出、破图、手机端。"),
    ]
    right = [
        ("先问再做", "拿不准的地方先问你；高风险操作先取得同意。"),
        ("守住边界", "不透露底层模型和内部信息，也不编造没做过的事。"),
        ("只动该动的", "只改你指定的项目文件，其他位置不碰。"),
    ]
    for cx, group in ((M, left), (M + 5.94, right)):
        y = 2.62
        for name, desc in group:
            hline(s, cx, cx + 5.20, y, RULE, 0.75)
            block(s, cx + 0.02, y + 0.28, 0.045, 0.30, SEAL)
            tb(s, cx + 0.30, y + 0.20, 4.9, 0.38,
               [{"t": name, "s": 18, "c": INK, "b": True, "font": SERIF,
                 "spc": 1.0, "line": 1.2}])
            tb(s, cx + 0.30, y + 0.66, 4.85, 0.60,
               [{"t": desc, "s": 11.5, "c": INK2, "line": 1.55}])
            y += 1.32
        hline(s, cx, cx + 5.20, y, RULE, 0.75)

    vline(s, M + 5.60, 2.62, 2.62 + 3 * 1.32, RULE, 0.75)


# ---------------------------------------------------------------- 09 封底


def page_end(prs):
    s = page(prs)
    tb(s, M, 2.24, 6.0, 0.26,
       [{"t": "新启年AI · NEWERA COPILOT", "s": 9.5, "c": INK2,
         "spc": 2.4}])
    tb(s, M, 2.62, 9.4, 0.86,
       [{"t": "要做什么，直接说。", "s": 44, "c": INK, "b": True,
         "font": SERIF, "spc": 1.6, "line": 1.1}])
    block(s, M + 0.04, 3.66, 1.52, 0.05, SEAL)
    tb(s, M, 3.88, 8.0, 0.44,
       [{"t": "ai.newera2625.top", "s": 22, "c": SEAL, "font": MONO,
         "spc": 1.2, "line": 1.2}])
    tb(s, M, 4.52, 8.4, 0.40,
       [{"t": "在对话框里写下要求，剩下的在云电脑里做完。", "s": 12,
         "c": INK2, "line": 1.5}])

    seal(s, 10.78, 4.22, 1.26, -5.0)

    hline(s, M, M + CW, 6.56, RULE, 0.75)
    tb(s, M, 6.70, 7.0, 0.26,
       [{"t": "新启年工作室 · NewEra Studio　2026", "s": 9.5, "c": INK2,
         "spc": 1.4}])
    tb(s, M + CW - 1.0, 6.70, 1.0, 0.26,
       [{"t": "09", "s": 11, "c": INK, "font": MONO,
         "align": PP_ALIGN.RIGHT}])


# ---------------------------------------------------------------- 主流程


def main():
    prs = Presentation()
    prs.slide_width = Inches(W)
    prs.slide_height = Inches(H)
    for builder in (page_cover, page_who, page_skills, page_flow, page_studio,
                    page_products, page_sites, page_rules, page_end):
        builder(prs)
    prs.save(OUT)
    print("saved %s, slides=%d, %sx%s in" %
          (OUT, len(prs.slides), W, H))


if __name__ == "__main__":
    main()