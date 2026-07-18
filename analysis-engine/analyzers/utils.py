import os

TEXT_EXTENSIONS = {
    '.py', '.js', '.jsx', '.ts', '.tsx', '.java', '.c', '.cpp', '.cc', '.h', '.hpp',
    '.cs', '.go', '.rb', '.php', '.swift', '.kt', '.rs', '.scala', '.dart',
    '.html', '.htm', '.css', '.scss', '.sass', '.less', '.json', '.yml', '.yaml',
    '.md', '.txt', '.xml', '.sql', '.sh', '.bash', '.env', '.vue', '.svelte',
    '.ini', '.cfg', '.toml', '.gradle', '.dockerfile',
}

BINARY_EXTENSIONS = {
    '.png', '.jpg', '.jpeg', '.gif', '.ico', '.svg', '.woff', '.woff2', '.ttf',
    '.eot', '.mp4', '.mp3', '.zip', '.tar', '.gz', '.pdf', '.exe', '.dll',
    '.so', '.class', '.jar', '.pyc', '.lock',
}


def iter_all_files(root, ignore_dirs):
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in ignore_dirs and not d.startswith('.git')]
        for fname in filenames:
            yield os.path.join(dirpath, fname)


def iter_source_files(root, ignore_dirs):
    """Yield absolute paths of text/source files, skipping binaries and ignored dirs."""
    for fpath in iter_all_files(root, ignore_dirs):
        ext = os.path.splitext(fpath)[1].lower()
        if ext in BINARY_EXTENSIONS:
            continue
        try:
            if os.path.getsize(fpath) > 3 * 1024 * 1024:  # skip files >3MB
                continue
        except OSError:
            continue
        yield fpath


def safe_read_lines(path):
    try:
        with open(path, 'r', encoding='utf-8', errors='ignore') as f:
            return f.readlines()
    except (OSError, UnicodeDecodeError):
        return []


def rel(path, root):
    return os.path.relpath(path, root).replace(os.sep, '/')
