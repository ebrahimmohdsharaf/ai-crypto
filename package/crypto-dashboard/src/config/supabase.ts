// Supabase Configuration for Predictions
// Configured with live Supabase credentials

export const SUPABASE_URL = 'https://sgzxgekemcecptxhizsx.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNnenhnZWtlbWNlY3B0eGhpenN4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzMzE5MTMsImV4cCI6MjA3NzkwNzkxM30.-llKmXQ-doR6mVmjelvuzCc5o3vPuxVGFGXZUe95Aqk';

// Configure prediction service with Supabase credentials
import predictionApiService from '../services/predictionApi';

// Initialize prediction service with live credentials
predictionApiService.configure(SUPABASE_URL, SUPABASE_ANON_KEY);

export default predictionApiService;
