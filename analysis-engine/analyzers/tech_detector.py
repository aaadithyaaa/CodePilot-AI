import os
import json
from .utils import rel

LANGUAGE_BY_EXT = {
    '.py': 'Python', '.js': 'JavaScript', '.jsx': 'JavaScript (React)',
    '.ts': 'TypeScript', '.tsx': 'TypeScript (React)', '.java': 'Java',
    '.c': 'C', '.cpp': 'C++', '.cc': 'C++', '.h': 'C/C++ Header', '.hpp': 'C++ Header',
    '.cs': 'C#', '.go': 'Go', '.rb': 'Ruby', '.php': 'PHP', '.swift': 'Swift',
    '.kt': 'Kotlin', '.rs': 'Rust', '.scala': 'Scala', '.dart': 'Dart',
    '.html': 'HTML', '.htm': 'HTML', '.css': 'CSS', '.scss': 'SCSS', '.sass': 'Sass',
    '.less': 'Less', '.sql': 'SQL', '.sh': 'Shell', '.bash': 'Shell',
    '.vue': 'Vue', '.svelte': 'Svelte',
}

CONFIG_SIGNATURES = {
    'package.json': ('Node.js', None),
    'requirements.txt': ('Python', None),
    'Pipfile': ('Python', None),
    'pyproject.toml': ('Python', None),
    'pom.xml': ('Java', 'Maven'),
    'build.gradle': ('Java', 'Gradle'),
    'Gemfile': ('Ruby', None),
    'composer.json': ('PHP', None),
    'go.mod': ('Go', None),
    'Cargo.toml': ('Rust', None),
    'Dockerfile': (None, 'Docker'),
    'docker-compose.yml': (None, 'Docker Compose'),
    '.env': (None, 'Environment Config'),
    'tsconfig.json': ('TypeScript', None),
    'tailwind.config.js': (None, 'Tailwind CSS'),
    'vite.config.js': (None, 'Vite'),
    'vite.config.ts': (None, 'Vite'),
    'next.config.js': (None, 'Next.js'),
    'angular.json': (None, 'Angular'),
    'vue.config.js': (None, 'Vue.js'),
}

PACKAGE_JSON_FRAMEWORKS = {
    'react': 'React', 'react-dom': 'React', 'vue': 'Vue.js', 'angular': 'Angular',
    'express': 'Express.js', 'next': 'Next.js', 'nuxt': 'Nuxt.js',
    'tailwindcss': 'Tailwind CSS', 'mongoose': 'MongoDB (Mongoose)',
    'sequelize': 'Sequelize ORM', 'prisma': 'Prisma ORM', 'jsonwebtoken': 'JWT Auth',
    '@shadcn/ui': 'shadcn/ui', 'shadcn-ui': 'shadcn/ui', 'redux': 'Redux',
    'recharts': 'Recharts', 'plotly.js': 'Plotly', 'multer': 'Multer',
    'jest': 'Jest', 'vitest': 'Vitest', 'mocha': 'Mocha', 'eslint': 'ESLint',
}


def detect_technologies(root, files):
    lang_stats = {}
    for fpath in files:
        ext = os.path.splitext(fpath)[1].lower()
        lang = LANGUAGE_BY_EXT.get(ext)
        if not lang:
            continue
        try:
            with open(fpath, 'r', encoding='utf-8', errors='ignore') as f:
                lines = sum(1 for _ in f)
        except OSError:
            lines = 0
        entry = lang_stats.setdefault(lang, {"files": 0, "lines": 0})
        entry["files"] += 1
        entry["lines"] += lines

    total_lines = sum(v["lines"] for v in lang_stats.values()) or 1
    languages = [
        {
            "name": lang,
            "files": v["files"],
            "lines": v["lines"],
            "percentage": round(v["lines"] / total_lines * 100, 1),
        }
        for lang, v in lang_stats.items()
    ]
    languages.sort(key=lambda x: x["lines"], reverse=True)
    primary_language = languages[0]["name"] if languages else "Unknown"

    frameworks = set()
    technologies = set()

    for fname, (lang, tech) in CONFIG_SIGNATURES.items():
        if _find_file(root, fname):
            if lang:
                technologies.add(lang)
            if tech:
                frameworks.add(tech)

    pkg_json = _find_file(root, 'package.json')
    if pkg_json:
        try:
            with open(pkg_json, 'r', encoding='utf-8', errors='ignore') as f:
                data = json.load(f)
            deps = {}
            deps.update(data.get('dependencies', {}))
            deps.update(data.get('devDependencies', {}))
            for dep_name in deps:
                mapped = PACKAGE_JSON_FRAMEWORKS.get(dep_name.lower())
                if mapped:
                    frameworks.add(mapped)
        except (OSError, json.JSONDecodeError):
            pass

    req_txt = _find_file(root, 'requirements.txt')
    if req_txt:
        try:
            with open(req_txt, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read().lower()
            py_frameworks = {
                'flask': 'Flask', 'django': 'Django', 'fastapi': 'FastAPI',
                'pandas': 'Pandas', 'numpy': 'NumPy', 'radon': 'Radon',
                'pytest': 'PyTest', 'sqlalchemy': 'SQLAlchemy',
            }
            for key, val in py_frameworks.items():
                if key in content:
                    frameworks.add(val)
        except OSError:
            pass

    return {
        "primaryLanguage": primary_language,
        "languages": languages,
        "frameworks": sorted(frameworks),
        "technologies": sorted(technologies),
    }


def _find_file(root, filename):
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in {'node_modules', '.git', 'venv', '.venv'}]
        if filename in filenames:
            return os.path.join(dirpath, filename)
    return None
