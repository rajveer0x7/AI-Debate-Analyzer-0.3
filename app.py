"""
Root WSGI entrypoint for platforms like Render when Start Command is `gunicorn app:app`.
"""

from backend.app import app

__all__ = ["app"]
