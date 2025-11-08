import dotenv from "dotenv";

dotenv.config();

// Define the TypeScript type for a story
type Story = {
  headline: string;
  link: string;
  date_posted: string;
  source?: string;
  score?: number;
  num_comments?: number;
  subreddit?: string;
};

type RedditPost = {
  data: {
    title: string;
    url: string;
    permalink: string;
    created_utc: number;
    score: number;
    num_comments: number;
    subreddit: string;
    author: string;
    selftext?: string;
  };
};

type RedditResponse = {
  data: {
    children: RedditPost[];
  };
};

/**
 * Fetch trending posts from a specific subreddit
 * @param subreddit Subreddit name (without r/)
 * @param limit Number of posts to fetch (default: 10)
 * @param timeframe Time period: 'hot', 'new', 'top', 'rising' (default: 'hot')
 * @returns Array of trending stories
 */
export async function getSubredditTrends(
  subreddit: string,
  limit: number = 10,
  timeframe: "hot" | "new" | "top" | "rising" = "hot",
): Promise<Story[]> {
  try {
    console.log(`Fetching ${timeframe} posts from r/${subreddit}...`);

    // Build Reddit API URL
    let url = `https://www.reddit.com/r/${subreddit}/${timeframe}.json?limit=${limit}`;

    // Add time parameter for 'top' timeframe
    if (timeframe === "top") {
      url += "&t=day"; // Last 24 hours
    }

    const response = await fetch(url, {
      headers: {
        "User-Agent": "TrendFinder/1.0.0",
      },
    });

    if (!response.ok) {
      throw new Error(`Reddit API error: ${response.statusText}`);
    }

    const data: RedditResponse = await response.json();

    if (!data.data || !data.data.children) {
      console.log(`No posts found in r/${subreddit}`);
      return [];
    }

    // Filter posts from the last 24 hours and format as stories
    const oneDayAgo = Math.floor(Date.now() / 1000) - 24 * 60 * 60;
    const stories: Story[] = [];

    for (const post of data.data.children) {
      const postData = post.data;

      // Only include posts from the last 24 hours
      if (postData.created_utc < oneDayAgo) {
        continue;
      }

      const postDate = new Date(postData.created_utc * 1000);
      const formattedDate = postDate.toISOString().split("T")[0];

      stories.push({
        headline: `[r/${postData.subreddit}] ${postData.title}`,
        link: `https://www.reddit.com${postData.permalink}`,
        date_posted: formattedDate,
        source: "reddit",
        score: postData.score,
        num_comments: postData.num_comments,
        subreddit: postData.subreddit,
      });
    }

    console.log(`Found ${stories.length} recent posts from r/${subreddit}`);
    return stories;
  } catch (error: any) {
    console.error(`Error fetching Reddit posts from r/${subreddit}:`, error.message);
    return [];
  }
}

/**
 * Fetch trending posts from multiple subreddits
 * @param subreddits Array of subreddit names
 * @param limit Number of posts per subreddit (default: 5)
 * @param timeframe Time period (default: 'hot')
 * @returns Combined array of trending stories from all subreddits
 */
export async function getMultipleSubredditTrends(
  subreddits: string[],
  limit: number = 5,
  timeframe: "hot" | "new" | "top" | "rising" = "hot",
): Promise<Story[]> {
  console.log(`Fetching trends from ${subreddits.length} subreddits...`);

  const allStories: Story[] = [];

  for (const subreddit of subreddits) {
    const stories = await getSubredditTrends(subreddit, limit, timeframe);
    allStories.push(...stories);
  }

  // Sort by score (upvotes) descending
  allStories.sort((a, b) => (b.score || 0) - (a.score || 0));

  console.log(`Total Reddit stories collected: ${allStories.length}`);
  return allStories;
}

/**
 * Fetch trending posts from r/all or r/popular
 * @param limit Number of posts to fetch (default: 20)
 * @param source 'all' or 'popular' (default: 'popular')
 * @returns Array of trending stories
 */
export async function getRedditTrending(
  limit: number = 20,
  source: "all" | "popular" = "popular",
): Promise<Story[]> {
  try {
    console.log(`Fetching trending posts from r/${source}...`);

    const url = `https://www.reddit.com/r/${source}/hot.json?limit=${limit}`;

    const response = await fetch(url, {
      headers: {
        "User-Agent": "TrendFinder/1.0.0",
      },
    });

    if (!response.ok) {
      throw new Error(`Reddit API error: ${response.statusText}`);
    }

    const data: RedditResponse = await response.json();

    if (!data.data || !data.data.children) {
      console.log(`No posts found in r/${source}`);
      return [];
    }

    // Filter posts from the last 24 hours
    const oneDayAgo = Math.floor(Date.now() / 1000) - 24 * 60 * 60;
    const stories: Story[] = [];

    for (const post of data.data.children) {
      const postData = post.data;

      if (postData.created_utc < oneDayAgo) {
        continue;
      }

      const postDate = new Date(postData.created_utc * 1000);
      const formattedDate = postDate.toISOString().split("T")[0];

      stories.push({
        headline: `[r/${postData.subreddit}] ${postData.title}`,
        link: `https://www.reddit.com${postData.permalink}`,
        date_posted: formattedDate,
        source: "reddit",
        score: postData.score,
        num_comments: postData.num_comments,
        subreddit: postData.subreddit,
      });
    }

    console.log(`Found ${stories.length} trending posts from r/${source}`);
    return stories;
  } catch (error: any) {
    console.error(`Error fetching trending Reddit posts:`, error.message);
    return [];
  }
}
