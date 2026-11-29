import os
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

import psycopg2
from psycopg2 import pool

_pool = None

def get_pool():
    global _pool
    if _pool is None or _pool.closed:
        db_url = os.getenv("SUPABASE_DB_URL") or os.getenv("DATABASE_URL")
        if not db_url:
            raise ValueError(
                "No database configuration found!\n"
                "Please set SUPABASE_DB_URL in your .env file."
            )
        _pool = pool.ThreadedConnectionPool(minconn=2, maxconn=12, dsn=db_url)
    return _pool

class PooledConnWrapper:
    def __init__(self, pool_instance, conn):
        self._p = pool_instance
        self._conn = conn

    def __getattr__(self, name):
        return getattr(self._conn, name)

    def close(self):
        if self._p and self._conn:
            try:
                if not self._conn.closed:
                    self._conn.rollback()
                self._p.putconn(self._conn)
            except Exception:
                try:
                    self._conn.close()
                except Exception:
                    pass
            self._conn = None

def get_db():
    """
    Returns a pooled, high-speed connection to PostgreSQL/Supabase.
    """
    db_url = os.getenv("SUPABASE_DB_URL") or os.getenv("DATABASE_URL")
    if db_url:
        p = get_pool()
        raw_conn = p.getconn()
        try:
            if raw_conn.closed:
                p.putconn(raw_conn, close=True)
                raw_conn = p.getconn()
        except Exception:
            pass
        return PooledConnWrapper(p, raw_conn)

    sql_server_config = os.getenv("DB_CONFIG")
    if sql_server_config:
        import pyodbc
        return pyodbc.connect(sql_server_config)

    raise ValueError("No database configuration found!")
