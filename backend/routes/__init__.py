"""
Routes package initialization.
"""

from .analyze import create_analyze_blueprint
from .compare import create_compare_blueprint
from .history import create_history_blueprint
from .health import create_health_blueprint
from .assistant import create_assistant_blueprint

__all__ = [
    "create_analyze_blueprint",
    "create_compare_blueprint",
    "create_history_blueprint",
    "create_health_blueprint",
    "create_assistant_blueprint"
]
