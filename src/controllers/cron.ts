import { scrapeSources } from "../services/scrapeSources";
import { getCronSources } from "../services/getCronSources";
import { generateDraft } from "../services/generateDraft";
import { sendDraft } from "../services/sendDraft";

export const handleCron = async (): Promise<void> => {
  try {
    const cronSources = await getCronSources();
    const rawStories = await scrapeSources(cronSources);

    console.log(`\n=== Found ${rawStories.length} stories ===\n`);

    if (rawStories.length === 0) {
      console.log("No trends found. This might be due to network restrictions or rate limiting.");
      return;
    }

    // AI Analysis (requires one AI API key in .env)
    const rawStoriesString = JSON.stringify(rawStories);
    const draftPost = await generateDraft(rawStoriesString);

    if (draftPost) {
      console.log("\n=== AI-GENERATED TREND SUMMARY ===");
      console.log(draftPost);
      console.log("\n=================================\n");
    } else {
      console.log("No AI summary generated. Check your API key configuration.");
    }

    // Webhook notification is disabled - results printed above
    // To enable webhook notifications, uncomment these lines:
    // const result = await sendDraft(draftPost!);
    // console.log(result);
  } catch (error) {
    console.error(error);
  }
};
