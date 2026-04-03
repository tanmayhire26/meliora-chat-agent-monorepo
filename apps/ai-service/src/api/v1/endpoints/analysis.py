"""PR Analysis endpoint — scores code quality from PR diffs."""

import json
import logging
from fastapi import APIRouter, HTTPException

from src.core.llm_factory import llm_factory
from src.core.config import settings
from src.models.models import (
    PRAnalysisRequest,
    PRAnalysisResponse,
    PRScores,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/analyze-pr", tags=["PR Analysis"])

ANALYSIS_PROMPT = """You are a senior code reviewer. Analyze the following Pull Request and provide a structured JSON evaluation.

## PR Information
- **Title**: {title}
- **Author**: {author}
- **Repository**: {repo}
- **PR #{pr_number}**
- **Description**: {description}

## Files Changed
{files_summary}

## Diff
```
{diff}
```

## Instructions
Evaluate this PR on the following dimensions, scoring each from 0 to 100:

1. **code_quality** — Overall code correctness, proper error handling, edge cases
2. **readability** — Clear naming, consistent formatting, logical structure
3. **maintainability** — Modularity, DRY principles, ease of future modification
4. **test_coverage_indication** — Evidence of tests, testability of changes
5. **security** — No hardcoded secrets, proper input validation, safe patterns
6. **performance** — Efficient algorithms, no unnecessary computation or memory use
7. **documentation** — Comments where needed, clear commit/PR description
8. **overall** — A weighted average reflecting the overall quality

Also provide:
- **summary**: A 2-3 sentence overall assessment
- **strengths**: List of things done well (max 5 items)
- **improvements**: List of areas to improve (max 5 items)

Return ONLY valid JSON in this exact format:
{{
  "scores": {{
    "code_quality": <int>,
    "readability": <int>,
    "maintainability": <int>,
    "test_coverage_indication": <int>,
    "security": <int>,
    "performance": <int>,
    "documentation": <int>,
    "overall": <int>
  }},
  "summary": "<string>",
  "strengths": ["<string>", ...],
  "improvements": ["<string>", ...]
}}"""


def _build_files_summary(files) -> str:
    lines = []
    for f in files:
        lines.append(f"- `{f.filename}` ({f.status}): +{f.additions} -{f.deletions}")
    return "\n".join(lines) if lines else "No file details provided."


def _build_diff(request: PRAnalysisRequest) -> str:
    if request.diff:
        return request.diff[:15000]  # Truncate very large diffs
    # Fall back to concatenating patches
    patches = []
    for f in request.files:
        if f.patch:
            patches.append(f"--- {f.filename} ---\n{f.patch}")
    combined = "\n\n".join(patches)
    return combined[:15000] if combined else "No diff available."


def _extract_json(text: str) -> dict:
    """Extract JSON from LLM response, handling markdown code blocks."""
    # Try to find JSON in code blocks first
    if "```json" in text:
        start = text.index("```json") + 7
        end = text.index("```", start)
        text = text[start:end].strip()
    elif "```" in text:
        start = text.index("```") + 3
        end = text.index("```", start)
        text = text[start:end].strip()

    return json.loads(text)


@router.post("", response_model=PRAnalysisResponse)
async def analyze_pr(request: PRAnalysisRequest):
    """Analyze a PR's code changes and return quality scores."""
    try:
        llm = llm_factory.create(temperature=0.3)  # Lower temp for structured output

        prompt = ANALYSIS_PROMPT.format(
            title=request.title,
            author=request.author,
            repo=request.repo,
            pr_number=request.pr_number,
            description=request.description or "No description provided",
            files_summary=_build_files_summary(request.files),
            diff=_build_diff(request),
        )

        response = await llm.ainvoke(prompt)
        result = _extract_json(response.content)

        return PRAnalysisResponse(
            pr_number=request.pr_number,
            repo=request.repo,
            author=request.author,
            title=request.title,
            scores=PRScores(**result["scores"]),
            summary=result["summary"],
            strengths=result.get("strengths", []),
            improvements=result.get("improvements", []),
        )
    except json.JSONDecodeError as e:
        logger.error(f"Failed to parse LLM JSON response: {e}")
        raise HTTPException(
            status_code=502,
            detail="LLM returned invalid JSON. Please retry.",
        )
    except Exception as e:
        logger.exception("PR analysis error")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
