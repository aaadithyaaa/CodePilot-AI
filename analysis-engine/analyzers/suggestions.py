def generate_suggestions(overview, stats, quality, security, duplicates):
    suggestions = []

    # Documentation
    if stats.get("commentRatio", 0) < 10:
        suggestions.append({
            "category": "Documentation",
            "priority": "Medium",
            "title": "Increase code documentation",
            "description": (
                f"Only {stats.get('commentRatio', 0)}% of lines are comments. Add docstrings/comments "
                "to public functions, complex logic, and modules to improve maintainability."
            ),
        })

    if quality.get("documentationScore", 0) < 40:
        suggestions.append({
            "category": "Documentation",
            "priority": "Medium",
            "title": "Document functions and modules",
            "description": (
                f"Roughly {quality.get('documentationScore', 0)}% of functions have preceding comments "
                "or docstrings. Consider documenting function purpose, parameters, and return values."
            ),
        })

    # Code quality
    if quality.get("complexFunctions"):
        suggestions.append({
            "category": "Code Quality",
            "priority": "High",
            "title": "Refactor high-complexity functions",
            "description": (
                f"{len(quality['complexFunctions'])} function(s) have high cyclomatic complexity. "
                "Break them into smaller, single-responsibility functions to improve readability and testability."
            ),
        })

    if quality.get("longFunctions"):
        suggestions.append({
            "category": "Code Quality",
            "priority": "Medium",
            "title": "Split long functions",
            "description": (
                f"{len(quality['longFunctions'])} function(s) exceed 60 lines. Consider extracting "
                "logical sub-steps into helper functions."
            ),
        })

    if quality.get("namingIssues"):
        suggestions.append({
            "category": "Code Quality",
            "priority": "Low",
            "title": "Improve naming conventions",
            "description": (
                f"{len(quality['namingIssues'])} identifier(s) use non-descriptive names (e.g. temp, foo, x1). "
                "Use clear, intention-revealing names."
            ),
        })

    # Security
    if security.get("totalIssues", 0) > 0:
        suggestions.append({
            "category": "Security",
            "priority": "High",
            "title": "Resolve detected security issues",
            "description": (
                f"{security['totalIssues']} potential security issue(s) were found, including risk level "
                f"'{security.get('riskLevel')}'. Review the Security tab and move secrets to environment "
                "variables, avoid unsafe patterns, and use parameterized queries."
            ),
        })

    # Duplicates
    if duplicates.get("duplicateBlocks", 0) > 0:
        suggestions.append({
            "category": "Maintainability",
            "priority": "Medium",
            "title": "Remove duplicate code",
            "description": (
                f"{duplicates['duplicateBlocks']} duplicate code block(s) detected "
                f"(~{duplicates.get('duplicatePercentage', 0)}% of scanned blocks). Extract shared logic "
                "into reusable functions or modules."
            ),
        })

    # Project structure / tech
    if not overview.get("frameworks"):
        suggestions.append({
            "category": "Project Structure",
            "priority": "Low",
            "title": "Add project configuration files",
            "description": (
                "No recognizable framework configuration (package.json, requirements.txt, etc.) was found. "
                "Adding standard config files improves tooling support and onboarding."
            ),
        })

    if overview.get("totalFiles", 0) > 0 and stats.get("totalCommentLines", 0) == 0:
        suggestions.append({
            "category": "Documentation",
            "priority": "High",
            "title": "Add a README file",
            "description": (
                "Consider adding a README.md describing setup instructions, architecture, and usage "
                "to help new contributors understand the project quickly."
            ),
        })

    if not suggestions:
        suggestions.append({
            "category": "General",
            "priority": "Low",
            "title": "Project looks healthy",
            "description": (
                "No major issues were detected in this scan. Keep maintaining test coverage, "
                "documentation, and dependency updates."
            ),
        })

    priority_order = {"High": 0, "Medium": 1, "Low": 2}
    suggestions.sort(key=lambda s: priority_order.get(s["priority"], 3))
    return suggestions
