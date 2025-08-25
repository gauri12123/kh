import os
from supabase import create_client, Client

# Secure credential loading for local development
url = os.getenv("postgresql://postgres.paqzvypepyubriuuaopp: supa123Gauri @aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true")
key = os.getenv("postgresql://postgres.paqzvypepyubriuuaopp: supa123Gauri @aws-0-ap-south-1.pooler.supabase.com:5432/postgres")

if not url or not key:
    print("Warning: Supabase credentials not found. Please set SUPABASE_URL and SUPABASE_KEY environment variables.")
    # Create a dummy client to prevent import errors
    supabase = None
else:
    supabase: Client = create_client(url, key)
