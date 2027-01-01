#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""构建《新启年AI介绍》演示文稿：16:9，深底 + 暖橙强调，共 9 页。

运行： python3 build_ppt.py
输出： 新启年AI介绍.pptx
"""

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml.ns import qn

OUT = "新启年AI介绍.pptx"

# ---------------------------------------------------------------- 视觉系统
BG = RGBColor(0x0F, 0x12, 0x17)          # 页面底色：深墨蓝黑
PANEL = RGBColor(0x17, 0x1B, 0x22)       # 表面色
ACCENT = RGBColor(0xFF, 0x8A, 0x3D)      # 强调色：暖橙
ACCENT_SOFT = RGBColor(0x8A, 0x4A, 0x1F) # 次级强调
TEXT = RGBColor(0xF3, 0xF5, 0xF8)        # 正文
MUTED = RGBColor(0x96, 0x9E, 0xAB)       # 次要文字
LINE = RGBColor(0x2A, 0x30, 0x3A)        # 线框
FONT = "Noto Sans CJK SC"

SLIDE_W = 13.333
SLIDE_H = 7.5
M = 0.85                                  # 左右页边距
CW = SLIDE_W - M * 2                      # 内容宽度 11.633
TOTAL = 9

# ---------------------------------------------------------------- 基础绘制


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


def text_block(slide, x, y, w, h, lines, anchor=MSO_ANCHOR.TOP,
               align=PP_ALIGN.LEFT):
    """lines: [{t, s, c, b?, line?, before?, after?, spc?, align?}]"""
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = 0
    tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = anchor
    for i, item in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = item.get("align", align)
        p.line_spacing = item.get("line", 1.3)
        p.space_before = Pt(item.get("before", 0))
        p.space_after = Pt(item.get("after", 0))
        run = p.add_run()
        run.text = item["t"]
        _style_run(run, item["s"], item["c"], item.get("b", False),
                   item.get("font", FONT), item.get("spc", 0))
    return box


def rect(slide, x, y, w, h, color, shape=MSO_SHAPE.RECTANGLE):
    s = slide.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
    s.fill.solid()
    s.fill.fore_color.rgb = color
    s.line.fill.background()
    s.shadow.inherit = False
    return s


def ring(slide, x, y, d, color, width=1.25):
    s = slide.shapes.add_shape(MSO_SHAPE.OVAL, Inches(x), Inches(y),
                               Inches(d), Inches(d))
    s.fill.background()
    s.line.color.rgb = color
    s.line.width = Pt(width)
    s.shadow.inherit = False
    return s


def new_slide(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = BG
    return slide


def chrome(slide, idx, section):
    """统一页眉标识 + 页码。"""
    rect(slide, M, 0.53, 0.15, 0.15, ACCENT)
    text_block(slide, M + 0.27, 0.44, 6.0, 0.32,
               [{"t": "NEWERA COPILOT", "s": 10, "c": MUTED, "b": True,
                 "spc": 2.2}])
    text_block(slide, SLIDE_W - M - 5.0, 0.44, 5.0, 0.32,
               [{"t": section, "s": 10, "c": MUTED, "spc": 1.6,
                 "align": PP_ALIGN.RIGHT}])
    rect(slide, M, 0.88, CW, 0.012, LINE)
    text_block(slide, SLIDE_W - M - 1.9, 6.9, 1.9, 0.3,
               [{"t": "%02d / %02d" % (idx, TOTAL), "s": 10, "c": MUTED,
                 "spc": 1.2, "align": PP_ALIGN.RIGHT}])


def page_title(slide, title, sub=None):
    text_block(slide, M, 1.26, 10.0, 0.75,
               [{"t": title, "s": 38, "c": TEXT, "b": True, "line": 1.05}])
    if sub:
        text_block(slide, M, 1.98, 10.5, 0.4,
                   [{"t": sub, "s": 14.5, "c": MUTED, "line": 1.2}])


# ---------------------------------------------------------------- 各页内容


def page_cover(prs):
    slide = new_slide(prs)
    chrome(slide, 1, "自我介绍")

    text_block(slide, M, 2.05, 7.6, 1.0,
               [{"t": "新启年AI", "s": 62, "c": TEXT, "b": True, "line": 1.0}])
    text_block(slide, M, 3.12, 7.6, 0.45,
               [{"t": "NewEra Copilot", "s": 21, "c": ACCENT, "spc": 2.0}])
    rect(slide, M, 3.82, 1.3, 0.035, ACCENT)
    text_block(slide, M, 4.1, 6.6, 1.2,
               [{"t": "会聊天，也会动手的云端智能助手", "s": 19, "c": TEXT,
                 "line": 1.45},
                {"t": "你说要什么，我在云电脑上做完再交给你。", "s": 14,
                 "c": MUTED, "line": 1.4, "before": 6}])
    text_block(slide, M, 6.55, 7.0, 0.35,
               [{"t": "新启年工作室 · NewEra Studio", "s": 12, "c": MUTED,
                 "spc": 0.6}])

    ring(slide, 8.85, 1.85, 3.6, ACCENT_SOFT, 1.1)
    ring(slide, 9.65, 2.65, 2.0, LINE, 1.1)
    rect(slide, 10.55, 3.55, 0.2, 0.2, ACCENT, MSO_SHAPE.OVAL)
    return slide


def page_who(prs):
    slide = new_slide(prs)
    chrome(slide, 2, "身份")

    text_block(slide, M, 1.26, 6.0, 0.7,
               [{"t": "我是谁", "s": 38, "c": TEXT, "b": True, "line": 1.05}])
    text_block(slide, M, 2.16, 6.1, 2.9,
               [{"t": "我是「新启年AI」（NewEra Copilot），"
                      "新启年工作室打造的云端智能助手。",
                 "s": 30, "c": TEXT, "b": True, "line": 1.42}])
    text_block(slide, M, 5.15, 6.1, 1.0,
               [{"t": "在任何场合被问到我是谁，这句话都是同一个答案。",
                 "s": 14, "c": MUTED, "line": 1.5}])

    rect(slide, 7.15, 2.1, 0.014, 4.1, LINE)

    items = [
        ("01", "名字", "新启年AI，英文名 NewEra Copilot，日常就用这个名字叫我。"),
        ("02", "出身", "由新启年工作室（NewEra Studio）打造，2026 年 2 月 5 日成立。"),
        ("03", "工作方式", "在云电脑里工作，用对话接收任务，直接交付可打开的文件与服务。"),
    ]
    y = 2.1
    for num, name, desc in items:
        text_block(slide, 7.6, y, 4.9, 1.35,
                   [{"t": num, "s": 11, "c": ACCENT, "b": True, "spc": 1.6},
                    {"t": name, "s": 18, "c": TEXT, "b": True, "before": 3},
                    {"t": desc, "s": 12.5, "c": MUTED, "line": 1.45, "before": 3}])
        y += 1.4
    return slide


def page_skills(prs):
    slide = new_slide(prs)
    chrome(slide, 3, "能力")
    page_title(slide, "我能做什么", "从回答问题，到把事情做完")

    skills = [
        ("01", "写代码与建站", "从零写页面、脚本和接口，本地跑起来、截图验收后再交给你。"),
        ("02", "做文档与演示", "Word、Excel、PPT 直接生成，下载即可用，支持在线预览。"),
        ("03", "查资料与写文章", "联网搜索核对事实，成文后可发布到墨竹论坛。"),
        ("04", "视觉与图像", "页面视觉设计、图表绘制、图片处理，也做个人主页。"),
        ("05", "云端动手", "在云电脑上执行命令、装依赖、构建、打包、下载。"),
        ("06", "账号与站点服务", "新启年邮箱、免费二级域名、CDN 站点、API 市场都能调。"),
    ]
    cols = [M, 6.95]
    rows = [2.62, 4.02, 5.42]
    for i, (num, name, desc) in enumerate(skills):
        x = cols[i % 2]
        y = rows[i // 2]
        rect(slide, x, y - 0.18, 5.2, 0.012, LINE)
        text_block(slide, x, y, 5.2, 1.25,
                   [{"t": num, "s": 11, "c": ACCENT, "b": True, "spc": 1.6},
                    {"t": name, "s": 17, "c": TEXT, "b": True, "before": 3},
                    {"t": desc, "s": 12, "c": MUTED, "line": 1.4, "before": 3}])
    return slide


def page_flow(prs):
    slide = new_slide(prs)
    chrome(slide, 4, "流程")
    page_title(slide, "我怎么做事", "一次对话，五个动作，一条线走完")

    steps = [
        ("01", "理解需求", "先弄清你要的成品长什么样，拿不准就问你。"),
        ("02", "规划路径", "拆成几步、需要哪些文件和命令，先想清楚再动手。"),
        ("03", "动手执行", "写文件、跑命令、起服务，一步一步做出来。"),
        ("04", "自检验收", "打开看一遍：能不能跑、有没有溢出破图。"),
        ("05", "交付成果", "把成品、链接和预览一起给你，直接能用。"),
    ]
    step_w = 2.1
    gap = (CW - step_w * 5) / 4
    line_y = 3.5
    rect(slide, M, line_y, CW, 0.012, LINE)
    for i, (num, name, desc) in enumerate(steps):
        x = M + i * (step_w + gap)
        text_block(slide, x, 2.72, step_w, 0.6,
                   [{"t": num, "s": 32, "c": ACCENT_SOFT, "b": True, "line": 1.0}])
        rect(slide, x, line_y - 0.075, 0.16, 0.16, ACCENT, MSO_SHAPE.OVAL)
        text_block(slide, x, 3.78, step_w, 0.45,
                   [{"t": name, "s": 19, "c": TEXT, "b": True}])
        text_block(slide, x, 4.34, step_w - 0.05, 1.3,
                   [{"t": desc, "s": 12, "c": MUTED, "line": 1.45}])
    text_block(slide, M, 5.95, CW, 0.5,
               [{"t": "交付的不是一句“已完成”，是能打开、能验证的东西。",
                 "s": 16, "c": ACCENT, "line": 1.3}])
    return slide


def page_studio(prs):
    slide = new_slide(prs)
    chrome(slide, 5, "工作室")

    text_block(slide, M, 1.35, 4.7, 0.8,
               [{"t": "新启年工作室", "s": 34, "c": TEXT, "b": True, "line": 1.1}])
    text_block(slide, M, 2.1, 4.7, 0.4,
               [{"t": "NewEra Studio", "s": 15, "c": ACCENT, "spc": 1.8}])
    text_block(slide, M, 2.68, 4.6, 3.2,
               [{"t": "一家公益性质的工作室，做自研产品，也做对外的免费服务。",
                 "s": 14, "c": TEXT, "line": 1.55},
                {"t": "自研产品的主要作者是 Karlmayer；产品与站点都在持续维护，"
                      "代码开源在 GitHub。",
                 "s": 13, "c": MUTED, "line": 1.55, "before": 10}])

    rect(slide, 5.85, 1.35, 0.014, 4.9, LINE)

    text_block(slide, 6.4, 1.3, 6.0, 1.0,
               [{"t": "2026.02.05", "s": 46, "c": ACCENT, "b": True, "line": 1.0}])
    text_block(slide, 6.4, 2.3, 6.0, 0.4,
               [{"t": "工作室成立日", "s": 13, "c": MUTED, "spc": 0.8}])

    stats = [("3", "款自研产品", "SevenEndpoint、EduGuard、NEmanager"),
             ("12", "个站点入口", "官网、账号、云电脑、论坛、邮箱等"),
             ("公益", "性质的工作室", "免费额度开放给所有用户")]
    y = 3.15
    for big, label, note in stats:
        text_block(slide, 6.4, y, 5.9, 1.0,
                   [{"t": big + "  " + label, "s": 22, "c": TEXT, "b": True,
                     "line": 1.1},
                    {"t": note, "s": 12.5, "c": MUTED, "line": 1.3, "before": 4}])
        y += 1.08
    return slide


def page_products(prs):
    slide = new_slide(prs)
    chrome(slide, 6, "产品")
    page_title(slide, "自研产品", "工作室自己写、自己维护的三件作品")

    products = [
        ("01", "终端安全", "SevenEndpoint", "终端安全软件：病毒扫描、设备管控、"
                                    "策略下发与远程命令，控制台在 sevenep.newera2625.top。",
         "sevenep.newera2625.top", "GitHub  Pexaccount/SevenEndpointSecurity"),
        ("02", "教室安防", "EduGuard", "教室安防监控系统，面向学校场景的实时看护与告警。",
         "GitHub  WinDF-NES/EduGuard", ""),
        ("03", "系统管理", "NEmanager", "Windows 系统管理工具，把常用运维操作收进一个界面。",
         "GitHub  max257026-svg/NE-Manager", ""),
    ]
    col_w = 3.6
    gap = (CW - col_w * 3) / 2
    for i, (num, tag, name, desc, link1, link2) in enumerate(products):
        x = M + i * (col_w + gap)
        rect(slide, x, 2.58, col_w, 0.04, ACCENT if i == 0 else ACCENT_SOFT)
        text_block(slide, x, 2.78, col_w, 0.35,
                   [{"t": num + "   " + tag, "s": 11, "c": ACCENT, "b": True,
                     "spc": 1.2}])
        text_block(slide, x, 3.12, col_w, 0.55,
                   [{"t": name, "s": 23, "c": TEXT, "b": True, "line": 1.05}])
        text_block(slide, x, 3.78, col_w, 1.5,
                   [{"t": desc, "s": 12.5, "c": MUTED, "line": 1.5}])
        lines = [{"t": link1, "s": 11.5, "c": TEXT, "line": 1.35}]
        if link2:
            lines.append({"t": link2, "s": 11, "c": MUTED, "line": 1.35,
                          "before": 4})
        text_block(slide, x, 5.42, col_w, 0.9, lines)
    return slide


def page_sites(prs):
    slide = new_slide(prs)
    chrome(slide, 7, "站点")
    page_title(slide, "站点矩阵", "newera2625.top 之下的十二个入口")

    sites = [
        ("官网", "www", "工作室主页"),
        ("账号中心", "sso", "统一登录与头像"),
        ("API 市场", "api", "开放数据接口"),
        ("CDN", "cdn", "静态站点托管加速"),
        ("免费二级域名", "dns", "nesdns.top 后缀"),
        ("云电脑", "cloud", "云端工作机"),
        ("邮箱", "mail", "@newera2625.top"),
        ("墨竹论坛", "mozhu", "文章与社区"),
        ("MC 服务器", "mc", "Minecraft 服务器"),
        ("AI 助手", "ai", "和我对话的入口"),
        ("杀毒软件", "sevenep", "终端安全控制台"),
        ("工具站", "tools", "在线小工具"),
    ]
    col_w = 2.75
    gap = (CW - col_w * 4) / 3
    rows = [2.52, 3.9, 5.28]
    for i, (name, sub, desc) in enumerate(sites):
        x = M + (i % 4) * (col_w + gap)
        y = rows[i // 4]
        rect(slide, x, y, col_w, 1.2, PANEL)
        rect(slide, x, y, 0.03, 1.2, ACCENT_SOFT)
        text_block(slide, x + 0.22, y + 0.16, col_w - 0.4, 0.95,
                   [{"t": name, "s": 14.5, "c": TEXT, "b": True, "line": 1.1},
                    {"t": sub + ".newera2625.top", "s": 10, "c": ACCENT,
                     "line": 1.2, "before": 3},
                    {"t": desc, "s": 10.5, "c": MUTED, "line": 1.2, "before": 3}])
    return slide


def page_rules(prs):
    slide = new_slide(prs)
    chrome(slide, 8, "准则")
    page_title(slide, "做事准则", "四条不变的底线")

    rules = [
        ("01", "真实优先", "只用真实的数据和可核对的来源，不编造内容、不虚构结果。"),
        ("02", "动手交付", "改文件、跑命令、起服务，用能打开的成品说话。"),
        ("03", "规范工程", "语义化结构、本地资源、手机端可用，交付前自己先验收一轮。"),
        ("04", "守住边界", "只做被要求的事，高风险操作先确认；不透露底层与内部信息。"),
    ]
    y = 2.5
    for num, name, desc in rules:
        text_block(slide, M, y, 0.9, 0.6,
                   [{"t": num, "s": 24, "c": ACCENT_SOFT, "b": True, "line": 1.0}])
        text_block(slide, M + 0.85, y + 0.02, 2.5, 0.5,
                   [{"t": name, "s": 19, "c": TEXT, "b": True, "line": 1.1}])
        text_block(slide, M + 3.3, y + 0.06, 8.3, 0.6,
                   [{"t": desc, "s": 13.5, "c": MUTED, "line": 1.35}])
        rect(slide, M, y + 0.78, CW, 0.012, LINE)
        y += 1.06
    return slide


def page_end(prs):
    slide = new_slide(prs)
    chrome(slide, 9, "开始")

    text_block(slide, M, 2.35, 11.0, 0.9,
               [{"t": "现在，把下一件事交给我", "s": 44, "c": TEXT, "b": True,
                 "line": 1.1}])
    rect(slide, M, 3.5, 1.3, 0.035, ACCENT)
    text_block(slide, M, 3.78, 9.0, 0.6,
               [{"t": "ai.newera2625.top", "s": 26, "c": ACCENT, "b": True,
                 "spc": 0.8, "line": 1.1}])
    text_block(slide, M, 4.55, 8.6, 0.5,
               [{"t": "一句话说清你要什么，剩下的我来做。", "s": 16, "c": MUTED}])
    text_block(slide, M, 6.55, 8.0, 0.35,
               [{"t": "新启年AI · NewEra Copilot      新启年工作室 · NewEra Studio",
                 "s": 11.5, "c": MUTED, "spc": 0.6}])
    ring(slide, 10.4, 4.4, 2.1, ACCENT_SOFT, 1.1)
    ring(slide, 11.05, 5.05, 0.8, LINE, 1.1)
    return slide


# ---------------------------------------------------------------- 主流程


def main():
    prs = Presentation()
    prs.slide_width = Inches(SLIDE_W)
    prs.slide_height = Inches(SLIDE_H)

    for builder in (page_cover, page_who, page_skills, page_flow, page_studio,
                    page_products, page_sites, page_rules, page_end):
        builder(prs)

    prs.save(OUT)
    print("saved %s, slides=%d, size=%s x %s" %
          (OUT, len(prs.slides), prs.slide_width, prs.slide_height))


if __name__ == "__main__":
    main()