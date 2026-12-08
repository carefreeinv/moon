"""Which fleet registry the tools read when no --registry is given.

``var/endpoints.yaml`` (untracked, operator-specific) wins over the tracked
example ``endpoints.yaml`` beside this file. A linked git worktree has no
``var/`` registry of its own, so the main checkout's is checked as well.
"""
from __future__ import annotations

from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent


def _checkouts(root: Path) -> list[Path]:
    """*root*, plus the main checkout when *root* is a linked worktree."""
    dot_git = root / ".git"
    if not dot_git.is_file():
        return [root]
    gitdir = Path(dot_git.read_text(encoding="utf-8").partition("gitdir:")[2].strip())
    if gitdir.parent.name != "worktrees":
        return [root]
    return [root, gitdir.parent.parent.parent]


def default_registry(scripts_dir: Path = SCRIPTS_DIR) -> Path:
    # Scaffolded projects keep scripts in <root>/.anchor/scripts.
    root = scripts_dir.parent
    if root.name == ".anchor":
        root = root.parent
    for checkout in _checkouts(root):
        local = checkout / "var" / "endpoints.yaml"
        if local.is_file():
            return local
    return scripts_dir / "endpoints.yaml"
