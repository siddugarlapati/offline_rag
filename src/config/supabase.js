import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://vdscvfrutibdddkwyaza.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZkc2N2ZnJ1dGliZGRka3d5YXphIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODcxOTM5MCwiZXhwIjoyMDc0Mjk1MzkwfQ.EoLwlTHuLC4OH2ZHdkgGvmsTRi0I1jviuf0JX2IIroY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
