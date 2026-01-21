import { PumpHunter } from '../src/lib/pump-hunter';

async function main() {
  const hunter = new PumpHunter();
  
  console.log('🚧 MOUNTING BIT HUNTER SYSTEM...');
  console.log('-----------------------------------');
  
  const results = await hunter.hunt();
  
  console.log('-----------------------------------');
  console.log(`🎯 HUNT COMPLETE. Found ${results.length} matches.`);
  
  if (results.length === 0) {
    console.log('💡 NOTE: No matches found. This is expected if no tokens currently have "BiP" or "Hackathon" in description.');
    console.log('   Try temporarily adding "coin" or common words to KEYWORDS in src/lib/pump-hunter.ts to test the pipeline.');
  }

  process.exit(0);
}

main();
