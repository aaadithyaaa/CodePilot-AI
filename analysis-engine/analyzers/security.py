import os
import re
from .utils import safe_read_lines, rel

CODE_EXTENSIONS = {
    '.py', '.js', '.jsx', '.ts', '.tsx', '.java', '.rb', '.php', '.go', '.cs',
    '.env', '.yml', '.yaml', '.json', '.txt',
}

RULES = [
    {
        "type": "Hardcoded API Key",
        "pattern": re.compile(r'(api[_-]?key|apikey)\s*[:=]\s*["\'][A-Za-z0-9_\-]{16,}["\']', re.I),
        "severity": "High",
        "recommendation": "Move API keys to environment variables and load via process.env / os.environ.",
    },
    {
        "type": "Hardcoded Password",
        "pattern": re.compile(r'(password|passwd|pwd)\s*[:=]\s*["\'][^"\'\s]{4,}["\']', re.I),
        "severity": "Critical",
        "recommendation": "Never hardcode passwords. Use a secrets manager or environment variables.",
    },
    {
        "type": "Hardcoded Secret / Token",
        "pattern": re.compile(r'(secret|token|access[_-]?key)\s*[:=]\s*["\'][A-Za-z0-9_\-\.]{16,}["\']', re.I),
        "severity": "High",
        "recommendation": "Store secrets and tokens outside source control using environment variables.",
    },
    {
        "type": "AWS Access Key",
        "pattern": re.compile(r'AKIA[0-9A-Z]{16}'),
        "severity": "Critical",
        "recommendation": "Revoke this AWS key immediately and use IAM roles or environment-based credentials.",
    },
    {
        "type": "Private Key Block",
        "pattern": re.compile(r'-----BEGIN (RSA|EC|OPENSSH|DSA) PRIVATE KEY-----'),
        "severity": "Critical",
        "recommendation": "Remove private keys from source control and rotate them immediately.",
    },
    {
        "type": "Database Connection String with Credentials",
        "pattern": re.compile(r'(mongodb|mysql|postgres|postgresql)(\+srv)?://[^:\s]+:[^@\s]+@', re.I),
        "severity": "High",
        "recommendation": "Use environment variables for database connection strings instead of inline credentials.",
    },
    {
        "type": "Use of eval()",
        "pattern": re.compile(r'\beval\s*\('),
        "severity": "Medium",
        "recommendation": "Avoid eval() as it can execute arbitrary code; use safer alternatives.",
    },
    {
        "type": "Disabled TLS/SSL Verification",
        "pattern": re.compile(r'(verify\s*=\s*False|rejectUnauthorized\s*:\s*false|NODE_TLS_REJECT_UNAUTHORIZED)', re.I),
        "severity": "High",
        "recommendation": "Do not disable TLS certificate verification in production code.",
    },
    {
        "type": "SQL Injection Risk (string concatenation in query)",
        "pattern": re.compile(r'(SELECT|INSERT|UPDATE|DELETE)\b.*["\']\s*\+\s*\w+', re.I),
        "severity": "High",
        "recommendation": "Use parameterized queries or an ORM instead of concatenating user input into SQL.",
    },
    {
        "type": "Wildcard CORS Origin",
        "pattern": re.compile(r'Access-Control-Allow-Origin["\']?\s*[:=]\s*["\']\*["\']'),
        "severity": "Medium",
        "recommendation": "Restrict CORS to specific trusted origins instead of using a wildcard.",
    },
]


def analyze_security(root, files):
    issues = []
    scanned = [f for f in files if os.path.splitext(f)[1].lower() in CODE_EXTENSIONS
               or os.path.basename(f) == '.env']

    for fpath in scanned:
        relpath = rel(fpath, root)
        lines = safe_read_lines(fpath)
        for idx, line in enumerate(lines, start=1):
            for rule in RULES:
                if rule["pattern"].search(line):
                    issues.append({
                        "severity": rule["severity"],
                        "type": rule["type"],
                        "file": relpath,
                        "line": idx,
                        "description": f"{rule['type']} detected in {relpath} at line {idx}.",
                        "recommendation": rule["recommendation"],
                    })

    severity_weight = {"Critical": 4, "High": 3, "Medium": 2, "Low": 1}
    total_weight = sum(severity_weight[i["severity"]] for i in issues)

    if total_weight == 0:
        score = 100
        risk_level = "Low"
    else:
        score = max(0, 100 - total_weight * 4)
        if any(i["severity"] == "Critical" for i in issues):
            risk_level = "Critical"
        elif any(i["severity"] == "High" for i in issues):
            risk_level = "High"
        elif any(i["severity"] == "Medium" for i in issues):
            risk_level = "Medium"
        else:
            risk_level = "Low"

    return {
        "score": score,
        "riskLevel": risk_level,
        "issues": issues[:100],
        "totalIssues": len(issues),
    }
