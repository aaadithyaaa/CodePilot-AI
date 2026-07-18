import os
import hashlib
from collections import defaultdict
from .utils import safe_read_lines, rel

CODE_EXTENSIONS = {'.py', '.js', '.jsx', '.ts', '.tsx', '.java', '.c', '.cpp', '.cs', '.go', '.rb', '.php'}
BLOCK_SIZE = 6  # consecutive lines considered a "block"
MIN_LINE_LENGTH = 8  # ignore trivial short lines when normalizing


def detect_duplicates(root, files):
    code_files = [f for f in files if os.path.splitext(f)[1].lower() in CODE_EXTENSIONS]

    blocks_by_hash = defaultdict(list)
    total_blocks_scanned = 0

    for fpath in code_files:
        relpath = rel(fpath, root)
        raw_lines = safe_read_lines(fpath)
        norm_lines = [_normalize(l) for l in raw_lines]

        for i in range(0, max(0, len(norm_lines) - BLOCK_SIZE + 1)):
            block = norm_lines[i:i + BLOCK_SIZE]
            joined = '\n'.join(block)
            if len(joined.replace('\n', '')) < MIN_LINE_LENGTH * BLOCK_SIZE / 2:
                continue  # skip mostly-empty / trivial blocks
            h = hashlib.md5(joined.encode('utf-8')).hexdigest()
            blocks_by_hash[h].append({
                "file": relpath, "startLine": i + 1, "endLine": i + BLOCK_SIZE,
            })
            total_blocks_scanned += 1

    groups = []
    duplicate_block_count = 0
    for h, occurrences in blocks_by_hash.items():
        # only count as duplicate if occurrences are in different files OR non-overlapping in same file
        if len(occurrences) > 1:
            groups.append({"lines": BLOCK_SIZE, "occurrences": occurrences})
            duplicate_block_count += len(occurrences)

    groups.sort(key=lambda g: len(g["occurrences"]), reverse=True)

    duplicate_percentage = round(
        (duplicate_block_count / total_blocks_scanned) * 100, 1
    ) if total_blocks_scanned else 0.0

    return {
        "duplicateBlocks": len(groups),
        "duplicatePercentage": duplicate_percentage,
        "groups": groups[:25],
    }


def _normalize(line):
    return ' '.join(line.strip().split())
