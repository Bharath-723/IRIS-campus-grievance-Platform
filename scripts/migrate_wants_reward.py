import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from db import get_db

def migrate():
    conn = get_db()
    cur = conn.cursor()

    print("Adding first_raiser_wants_reward column to accepted_issues...")
    cur.execute("""
        ALTER TABLE accepted_issues 
        ADD COLUMN IF NOT EXISTS first_raiser_wants_reward BOOLEAN DEFAULT FALSE;
    """)

    print("Backfilling first_raiser_wants_reward from raw_submissions...")
    cur.execute("""
        UPDATE accepted_issues ai
        SET first_raiser_wants_reward = COALESCE((
            SELECT rs.wants_reward
            FROM raw_submissions rs
            WHERE rs.issue = ai.representative_issue
            ORDER BY rs.id ASC
            LIMIT 1
        ), FALSE);
    """)

    conn.commit()

    cur.execute("""
        SELECT id, representative_issue, first_raiser_name, first_raiser_wants_reward 
        FROM accepted_issues 
        ORDER BY frequency DESC 
        LIMIT 10
    """)
    rows = cur.fetchall()
    print("\nTop 10 issues with first_raiser_wants_reward:")
    for r in rows:
        print(f"ID #{r[0]}: {r[1][:30]} | {r[2]} | Wants Reward: {r[3]}")

    conn.close()
    print("\nMigration completed successfully!")

if __name__ == '__main__':
    migrate()
