import { execSync } from "child_process";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

// Define the TypeScript type for a story using the schema
type Story = {
  headline: string;
  link: string;
  date_posted: string;
  source?: string;
  rank?: number;
  avg_interest?: number;
  max_interest?: number;
};

type GoogleTrendsResponse = {
  success: boolean;
  stories: Story[];
  error?: string;
  geo?: string;
  timestamp?: string;
};

/**
 * Fetch trending searches from Google Trends
 * @param geo Geographic location code (default: 'US')
 * @param maxResults Maximum number of results to return (default: 10)
 * @returns Array of trending stories
 */
export async function getTrendingSearches(
  geo: string = "US",
  maxResults: number = 10,
): Promise<Story[]> {
  try {
    const pythonScript = path.join(
      __dirname,
      "../services/python/google_trends.py",
    );

    console.log(`Fetching Google Trends for geo: ${geo}...`);

    const result = execSync(
      `python3 "${pythonScript}" trending ${geo} ${maxResults}`,
      {
        encoding: "utf-8",
        maxBuffer: 10 * 1024 * 1024, // 10MB buffer
      },
    );

    const response: GoogleTrendsResponse = JSON.parse(result);

    if (!response.success) {
      console.error("Google Trends API error:", response.error);
      return [];
    }

    console.log(`Found ${response.stories.length} trending topics from Google Trends`);
    return response.stories;
  } catch (error: any) {
    console.error("Error fetching Google Trends:", error.message);
    return [];
  }
}

/**
 * Get interest over time for specific keywords
 * @param keywords Array of keywords to track
 * @param geo Geographic location (default: 'US')
 * @param timeframe Time range (default: 'now 1-d' for last 24 hours)
 * @returns Array of stories for keywords with interest
 */
export async function getKeywordInterest(
  keywords: string[],
  geo: string = "US",
  timeframe: string = "now 1-d",
): Promise<Story[]> {
  try {
    const pythonScript = path.join(
      __dirname,
      "../services/python/google_trends.py",
    );

    const keywordsStr = keywords.join(",");
    console.log(`Fetching interest for keywords: ${keywordsStr}...`);

    const result = execSync(
      `python3 "${pythonScript}" keywords "${keywordsStr}" ${geo} "${timeframe}"`,
      {
        encoding: "utf-8",
        maxBuffer: 10 * 1024 * 1024,
      },
    );

    const response: GoogleTrendsResponse = JSON.parse(result);

    if (!response.success) {
      console.error("Google Trends keyword error:", response.error);
      return [];
    }

    console.log(`Found ${response.stories.length} keyword trends from Google Trends`);
    return response.stories;
  } catch (error: any) {
    console.error("Error fetching keyword interest:", error.message);
    return [];
  }
}
