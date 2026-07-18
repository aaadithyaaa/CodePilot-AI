import os
from .utils import safe_read_lines, rel

COMMENT_PREFIXES = ('#', '//', '/*', '*', '--', '<!--')


def compute_statistics(root, files):
    total_files = len(files)
    total_lines = 0
    code_lines = 0
    comment_lines = 0
    blank_lines = 0
    size_bytes = 0
    ext_counts = {}
    file_line_counts = []

    for fpath in files:
        try:
            size_bytes += os.path.getsize(fpath)
        except OSError:
            pass

        ext = os.path.splitext(fpath)[1].lower() or 'no-extension'
        ext_counts[ext] = ext_counts.get(ext, 0) + 1

        lines = safe_read_lines(fpath)
        f_total = len(lines)
        f_blank = 0
        f_comment = 0
        for line in lines:
            stripped = line.strip()
            if not stripped:
                f_blank += 1
            elif stripped.startswith(COMMENT_PREFIXES):
                f_comment += 1

        total_lines += f_total
        blank_lines += f_blank
        comment_lines += f_comment
        code_lines += (f_total - f_blank - f_comment)

        file_line_counts.append({
            "path": rel(fpath, root),
            "lines": f_total,
            "sizeBytes": os.path.getsize(fpath) if os.path.exists(fpath) else 0,
        })

    file_line_counts.sort(key=lambda x: x["lines"], reverse=True)
    largest_files = file_line_counts[:10]

    file_type_distribution = [
        {"extension": ext, "count": count}
        for ext, count in sorted(ext_counts.items(), key=lambda x: x[1], reverse=True)
    ]

    comment_ratio = round((comment_lines / total_lines) * 100, 1) if total_lines else 0.0
    avg_file_size = round(size_bytes / total_files, 1) if total_files else 0.0

    return {
        "totalFiles": total_files,
        "totalFolders": 0,  # populated by structure analyzer at the orchestration layer
        "totalLinesOfCode": total_lines,
        "totalCodeLines": code_lines,
        "totalCommentLines": comment_lines,
        "totalBlankLines": blank_lines,
        "commentRatio": comment_ratio,
        "averageFileSize": avg_file_size,
        "largestFiles": largest_files,
        "fileTypeDistribution": file_type_distribution,
        "sizeBytes": size_bytes,
    }
