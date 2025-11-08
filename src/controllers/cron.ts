import { scrapeSources } from "../services/scrapeSources";
import { getCronSources } from "../services/getCronSources";
import { generateDraft } from "../services/generateDraft";
import { sendDraft } from "../services/sendDraft";

export const handleCron = async (): Promise<void> => {
  try {
    const cronSources = await getCronSources();
    const rawStories = await scrapeSources(cronSources);

    // Just print the trends - no AI, no webhook needed!
    console.log("\n=== TRENDS FOUND ===");
    console.log(JSON.stringify(rawStories, null, 2));
    console.log(`\nTotal stories found: ${rawStories.length}`);

    // Comment out AI and webhook (uncomment these if you add API keys later)
    // const rawStoriesString = JSON.stringify(rawStories);
    // const draftPost = await generateDraft(rawStoriesString);
    // const result = await sendDraft(draftPost!);
    // console.log(result);
  } catch (error) {
    console.error(error);
  }
};
