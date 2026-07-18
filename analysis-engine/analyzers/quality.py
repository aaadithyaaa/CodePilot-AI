import os
import re
from .utils import safe_read_lines, rel

CODE_EXTENSIONS = {'.py', '.js', '.jsx', '.ts', '.tsx', '.java', '.c', '.cpp', '.cs', '.go', '.rb', '.php'}

PY_FUNC_RE = re.compile(r'^(\s*)def\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(')
JS_FUNC_RE = re.compile(
    r'^\s*(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\('
    r'|^\s*(?:const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=\s*(?:async\s*)?\('
    r'|^\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*\([^)]*\)\s*{\s*$'
)
GENERIC_FUNC_RE = re.compile(
    r'\b(?:public|private|protected|static|def|function)?\s*[A-Za-z_][A-Za-z0-9_<>\[\]]*\s+'
    r'([A-Za-z_][A-Za-z0-9_]*)\s*\([^)]*\)\s*\{'
)

DECISION_KEYWORDS = re.compile(
    r'\b(if|elif|else if|for|while|case|catch|except|&&|\|\||and\s|or\s)\b'
)

BAD_NAMES = {'temp', 'tmp', 'foo', 'bar', 'test123', 'data1', 'var1', 'x1', 'a1', 'asdf'}
LONG_FUNCTION_THRESHOLD = 60
HIGH_COMPLEXITY_THRESHOLD = 10


def analyze_code_quality(root, files):
    complex_functions = []
    long_functions = []
    naming_issues = []
    total_functions = 0
    total_complexity = 0
    documented_functions = 0

    code_files = [f for f in files if os.path.splitext(f)[1].lower() in CODE_EXTENSIONS]

    for fpath in code_files:
        ext = os.path.splitext(fpath)[1].lower()
        lines = safe_read_lines(fpath)
        relpath = rel(fpath, root)

        if ext == '.py':
            funcs = _extract_python_functions(lines)
        else:
            funcs = _extract_brace_functions(lines)

        for func in funcs:
            total_functions += 1
            name = func['name']
            body = func['body']
            length = len(body)
            complexity = 1 + len(DECISION_KEYWORDS.findall('\n'.join(body)))
            total_complexity += complexity

            if length > LONG_FUNCTION_THRESHOLD:
                long_functions.append({
                    "file": relpath, "functionName": name, "lines": length, "line": func['line']
                })

            if complexity >= HIGH_COMPLEXITY_THRESHOLD:
                complex_functions.append({
                    "file": relpath, "functionName": name, "complexity": complexity, "line": func['line']
                })

            if name.lower() in BAD_NAMES or (len(name) <= 2 and name.lower() not in ('id',)):
                naming_issues.append({
                    "file": relpath, "line": func['line'],
                    "issue": f"Function name '{name}' is not descriptive"
                })

            preceding = func.get('preceding_comment', False)
            if preceding:
                documented_functions += 1

    avg_complexity = round(total_complexity / total_functions, 2) if total_functions else 0.0
    documentation_score = round((documented_functions / total_functions) * 100, 1) if total_functions else 0.0

    # Maintainability index heuristic (0-100): penalize high complexity, long functions, poor docs
    long_ratio = len(long_functions) / total_functions if total_functions else 0
    complex_ratio = len(complex_functions) / total_functions if total_functions else 0
    maintainability = 100 - (avg_complexity * 3) - (long_ratio * 30) - (complex_ratio * 30)
    maintainability = max(0, min(100, round(maintainability, 1)))

    quality_score = round((maintainability * 0.5) + (documentation_score * 0.3) +
                           (max(0, 100 - len(naming_issues)) * 0.2), 1)
    quality_score = max(0, min(100, quality_score))

    grade = _score_to_grade(quality_score)

    return {
        "score": quality_score,
        "maintainabilityIndex": maintainability,
        "averageComplexity": avg_complexity,
        "complexFunctions": complex_functions[:30],
        "namingIssues": naming_issues[:30],
        "longFunctions": long_functions[:30],
        "documentationScore": documentation_score,
        "grade": grade,
    }


def _score_to_grade(score):
    if score >= 90:
        return 'A'
    if score >= 80:
        return 'B'
    if score >= 70:
        return 'C'
    if score >= 60:
        return 'D'
    return 'F'


def _extract_python_functions(lines):
    funcs = []
    i = 0
    n = len(lines)
    while i < n:
        m = PY_FUNC_RE.match(lines[i])
        if m:
            indent = len(m.group(1))
            name = m.group(2)
            preceding_comment = i > 0 and lines[i - 1].strip().startswith('#')
            body = []
            j = i + 1
            while j < n:
                line = lines[j]
                if line.strip() == '':
                    body.append(line)
                    j += 1
                    continue
                cur_indent = len(line) - len(line.lstrip())
                if cur_indent <= indent and line.strip():
                    break
                body.append(line)
                j += 1
            has_doc = any('"""' in b or "'''" in b for b in body[:2])
            funcs.append({
                "name": name, "line": i + 1, "body": body,
                "preceding_comment": preceding_comment or has_doc,
            })
            i = j
        else:
            i += 1
    return funcs


def _extract_brace_functions(lines):
    funcs = []
    n = len(lines)
    i = 0
    while i < n:
        line = lines[i]
        m = JS_FUNC_RE.match(line) or GENERIC_FUNC_RE.search(line)
        if m:
            name = next((g for g in m.groups() if g), 'anonymous')
            preceding_comment = i > 0 and lines[i - 1].strip().startswith(('//', '/*', '*'))
            depth = line.count('{') - line.count('}')
            body = []
            j = i + 1
            while j < n and depth > 0:
                body.append(lines[j])
                depth += lines[j].count('{') - lines[j].count('}')
                j += 1
            if body:
                funcs.append({
                    "name": name, "line": i + 1, "body": body,
                    "preceding_comment": preceding_comment,
                })
                i = j
                continue
        i += 1
    return funcs
