#!/usr/bin/env python3
"""
CodePilot AI - PDF Report Generator
Reads an analysis JSON result and produces a professional PDF report.

Usage:
    python3 generate_report.py <analysis_json_path> <project_name> <output_pdf_path>
"""

import sys
import json
from datetime import datetime

from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
)

PRIMARY = colors.HexColor('#111827')
ACCENT = colors.HexColor('#2563EB')
MUTED = colors.HexColor('#6B7280')
LIGHT = colors.HexColor('#F3F4F6')


def build_styles():
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(name='CPTitle', fontSize=24, leading=28, textColor=PRIMARY,
                               spaceAfter=6, fontName='Helvetica-Bold'))
    styles.add(ParagraphStyle(name='CPSubtitle', fontSize=12, textColor=MUTED, spaceAfter=20))
    styles.add(ParagraphStyle(name='CPHeading', fontSize=15, textColor=PRIMARY, spaceBefore=16,
                               spaceAfter=8, fontName='Helvetica-Bold'))
    styles.add(ParagraphStyle(name='CPBody', fontSize=10, textColor=colors.HexColor('#1F2937'),
                               leading=14))
    styles.add(ParagraphStyle(name='CPSmall', fontSize=8.5, textColor=MUTED))
    return styles


def kv_table(pairs, styles):
    data = [[Paragraph(f"<b>{k}</b>", styles['CPBody']), Paragraph(str(v), styles['CPBody'])] for k, v in pairs]
    t = Table(data, colWidths=[160, 320])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), LIGHT),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E5E7EB')),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]))
    return t


def list_table(headers, rows, styles, col_widths=None):
    header_row = [Paragraph(f"<b>{h}</b>", styles['CPSmall']) for h in headers]
    data = [header_row]
    for row in rows:
        data.append([Paragraph(str(c), styles['CPSmall']) for c in row])
    t = Table(data, colWidths=col_widths, repeatRows=1)
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), ACCENT),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('GRID', (0, 0), (-1, -1), 0.4, colors.HexColor('#E5E7EB')),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, LIGHT]),
    ]))
    return t


def generate_report(analysis, project_name, output_path):
    styles = build_styles()
    doc = SimpleDocTemplate(output_path, pagesize=A4,
                             topMargin=22 * mm, bottomMargin=18 * mm,
                             leftMargin=18 * mm, rightMargin=18 * mm)
    story = []

    overview = analysis.get('overview', {})
    stats = analysis.get('statistics', {})
    quality = analysis.get('codeQuality', {})
    security = analysis.get('security', {})
    duplicates = analysis.get('duplicates', {})
    suggestions = analysis.get('suggestions', [])

    # Cover
    story.append(Paragraph("CodePilot AI", styles['CPTitle']))
    story.append(Paragraph("Project Analysis Report", styles['CPSubtitle']))
    story.append(kv_table([
        ("Project Name", project_name),
        ("Generated On", datetime.now().strftime('%Y-%m-%d %H:%M')),
        ("Primary Language", overview.get('primaryLanguage', 'Unknown')),
        ("Frameworks / Technologies", ', '.join(overview.get('frameworks', []) + overview.get('technologies', [])) or 'None detected'),
        ("Total Files", overview.get('totalFiles', 0)),
        ("Total Folders", overview.get('totalFolders', 0)),
        ("Total Lines of Code", overview.get('totalLinesOfCode', 0)),
    ], styles))

    # Overview
    story.append(Paragraph("1. Project Overview", styles['CPHeading']))
    lang_rows = [[l['name'], l['files'], l['lines'], f"{l['percentage']}%"] for l in overview.get('languages', [])[:10]]
    if lang_rows:
        story.append(list_table(["Language", "Files", "Lines", "% of Codebase"], lang_rows, styles,
                                 col_widths=[160, 80, 80, 100]))
    story.append(Spacer(1, 10))

    # Statistics
    story.append(Paragraph("2. Project Statistics", styles['CPHeading']))
    story.append(kv_table([
        ("Total Code Lines", stats.get('totalCodeLines', 0)),
        ("Total Comment Lines", stats.get('totalCommentLines', 0)),
        ("Total Blank Lines", stats.get('totalBlankLines', 0)),
        ("Comment Ratio", f"{stats.get('commentRatio', 0)}%"),
        ("Average File Size (bytes)", stats.get('averageFileSize', 0)),
    ], styles))
    story.append(Spacer(1, 8))
    top_files = [[f['path'], f['lines']] for f in stats.get('largestFiles', [])[:10]]
    if top_files:
        story.append(Paragraph("Largest Files", styles['CPBody']))
        story.append(list_table(["File", "Lines"], top_files, styles, col_widths=[380, 100]))

    # Code Quality
    story.append(PageBreak())
    story.append(Paragraph("3. Code Quality Analysis", styles['CPHeading']))
    story.append(kv_table([
        ("Overall Quality Score", f"{quality.get('score', 0)} / 100 (Grade {quality.get('grade', '-')})"),
        ("Maintainability Index", quality.get('maintainabilityIndex', 0)),
        ("Average Complexity", quality.get('averageComplexity', 0)),
        ("Documentation Score", f"{quality.get('documentationScore', 0)}%"),
        ("High-Complexity Functions", len(quality.get('complexFunctions', []))),
        ("Long Functions (>60 lines)", len(quality.get('longFunctions', []))),
        ("Naming Issues", len(quality.get('namingIssues', []))),
    ], styles))

    complex_rows = [[f['file'], f['functionName'], f['complexity'], f['line']]
                     for f in quality.get('complexFunctions', [])[:15]]
    if complex_rows:
        story.append(Spacer(1, 8))
        story.append(Paragraph("Highest Complexity Functions", styles['CPBody']))
        story.append(list_table(["File", "Function", "Complexity", "Line"], complex_rows, styles,
                                 col_widths=[220, 140, 70, 50]))

    # Security
    story.append(PageBreak())
    story.append(Paragraph("4. Security Analysis", styles['CPHeading']))
    story.append(kv_table([
        ("Security Score", f"{security.get('score', 0)} / 100"),
        ("Risk Level", security.get('riskLevel', 'Low')),
        ("Total Issues Found", security.get('totalIssues', 0)),
    ], styles))
    sec_rows = [[i.get('severity', 'Low'), i.get('type', 'Unknown'), i.get('file', '-'), i.get('line', 0)] for i in security.get('issues', [])[:20]]
    if sec_rows:
        story.append(Spacer(1, 8))
        story.append(list_table(["Severity", "Issue Type", "File", "Line"], sec_rows, styles,
                                 col_widths=[70, 180, 150, 50]))

        for issue in security.get('issues', [])[:20]:
            story.append(Spacer(1, 6))
            story.append(Paragraph(
                f"<b>{issue.get('severity', 'Low')} · {issue.get('type', 'Unknown')}</b>",
                styles['CPBody']
            ))
            story.append(Paragraph(f"File: {issue.get('file', '-')} · Line: {issue.get('line', 0)}", styles['CPSmall']))
            story.append(Paragraph(f"Description: {issue.get('description', 'No details provided.')}", styles['CPBody']))
            story.append(Paragraph(f"Recommendation: {issue.get('recommendation', 'No recommendation provided.')}", styles['CPBody']))
    else:
        story.append(Spacer(1, 8))
        story.append(Paragraph("No security issues were detected in this scan.", styles['CPBody']))

    # Duplicates
    story.append(Paragraph("5. Duplicate Code Detection", styles['CPHeading']))
    story.append(kv_table([
        ("Duplicate Blocks Found", duplicates.get('duplicateBlocks', 0)),
        ("Duplicate Percentage", f"{duplicates.get('duplicatePercentage', 0)}%"),
    ], styles))

    # Suggestions
    story.append(PageBreak())
    story.append(Paragraph("6. AI Recommendations & Improvement Suggestions", styles['CPHeading']))
    sugg_rows = [[s['priority'], s['category'], s['title'], s['description']] for s in suggestions]
    if sugg_rows:
        story.append(list_table(["Priority", "Category", "Title", "Description"], sugg_rows, styles,
                                 col_widths=[55, 80, 110, 235]))

    story.append(Spacer(1, 20))
    story.append(Paragraph("Generated automatically by CodePilot AI — Understand • Analyze • Improve",
                            styles['CPSmall']))

    doc.build(story)


def main():
    if len(sys.argv) < 4:
        print("Usage: python3 generate_report.py <analysis_json> <project_name> <output_pdf>")
        sys.exit(1)

    analysis_path, project_name, output_path = sys.argv[1], sys.argv[2], sys.argv[3]
    with open(analysis_path, 'r', encoding='utf-8') as f:
        analysis = json.load(f)

    generate_report(analysis, project_name, output_path)
    print(f"Report generated: {output_path}")


if __name__ == "__main__":
    main()
