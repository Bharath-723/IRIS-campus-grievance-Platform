import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from db import get_db

conn = get_db()
cur = conn.cursor()

print("--- accepted_issues columns ---")
cur.execute("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'accepted_issues' ORDER BY ordinal_position")
for r in cur.fetchall():
    print(r[0], ":", r[1])

print("\n--- solutions columns ---")
cur.execute("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'solutions' ORDER BY ordinal_position")
for r in cur.fetchall():
    print(r[0], ":", r[1])

print("\n--- raw_submissions columns ---")
cur.execute("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'raw_submissions' ORDER BY ordinal_position")
for r in cur.fetchall():
    print(r[0], ":", r[1])

conn.close()
