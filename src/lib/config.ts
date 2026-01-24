export const cacheConfig = {
  enabled: process.env.CACHE_ENABLED === 'false', // Set to 'false' in .env to disable caching
  revalidate: {
    projects: 120, // 2 minutes for projects
    votes: 60, // 1 minute for votes
    pumpFun: 0, // No cache for Pump.fun (real-time data)
  }
};
