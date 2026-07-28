import os
import sys

# Add backend directory to sys.path to resolve local imports inside backend/
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend")))

from main import app
