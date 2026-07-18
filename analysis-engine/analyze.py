#!/usr/bin/env python3
"""
CodePilot AI - Analysis Engine
Scans an extracted project directory and produces a structured JSON report
covering: technology detection, folder structure, statistics, code quality,
security issues, duplicate code, and improvement suggestions.

Usage:
    python3 analyze.py <project_dir> <output_json_path>
"""

import sys
import os
import json

from analyzers.tech_detector import detect_technologies
from analyzers.structure import build_folder_structure
from analyzers.statistics import compute_statistics
from analyzers.quality import analyze_code_quality
from analyzers.security import analyze_security
from analyzers.duplicates import detect_duplicates
from analyzers.suggestions import generate_suggestions
from analyzers.utils import iter_source_files

IGNORE_DIRS = {
    '.git', 'node_modules', '__pycache__', '.venv', 'venv', 'env',
    'dist', 'build', '.next', 'target', 'vendor', '.idea', '.vscode',
    'coverage', '.pytest_cache', '.mypy_cache', 'bin', 'obj',
}


def main():
    if len(sys.argv) < 3:
        print("Usage: python3 analyze.py <project_dir> <output_json_path>")
        sys.exit(1)

    project_dir = sys.argv[1]
    output_path = sys.argv[2]

    if not os.path.isdir(project_dir):
        print(f"Error: {project_dir} is not a directory")
        sys.exit(1)

    files = list(iter_source_files(project_dir, IGNORE_DIRS))

    tech = detect_technologies(project_dir, files)
    structure = build_folder_structure(project_dir, IGNORE_DIRS)
    stats = compute_statistics(project_dir, files)
    quality = analyze_code_quality(project_dir, files)
    security = analyze_security(project_dir, files)
    duplicates = detect_duplicates(project_dir, files)

    overview = {
        "totalFiles": stats["totalFiles"],
        "totalFolders": structure.get("folderCount", 0),
        "totalLinesOfCode": stats["totalLinesOfCode"],
        "primaryLanguage": tech["primaryLanguage"],
        "languages": tech["languages"],
        "frameworks": tech["frameworks"],
        "technologies": tech["technologies"],
        "sizeBytes": stats["sizeBytes"],
    }

    suggestions = generate_suggestions(overview, stats, quality, security, duplicates)

    result = {
        "overview": overview,
        "folderStructure": structure["tree"],
        "statistics": stats,
        "codeQuality": quality,
        "security": security,
        "duplicates": duplicates,
        "suggestions": suggestions,
    }

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(result, f, indent=2)

    print(f"Analysis complete. Report written to {output_path}")


if __name__ == "__main__":
    main()
