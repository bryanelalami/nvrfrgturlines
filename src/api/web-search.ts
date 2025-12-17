/*
Web Search Service for fetching live data from the internet
Uses DuckDuckGo's instant answer API and web scraping for real-time information
*/

export interface SearchResult {
  title: string;
  snippet: string;
  url: string;
}

export interface WebSearchResponse {
  query: string;
  results: SearchResult[];
  summary: string;
  timestamp: string;
}

/**
 * Search the web using DuckDuckGo's API for instant answers
 * Falls back to fetching from alternative sources if needed
 */
export async function searchWeb(query: string, maxResults: number = 5): Promise<WebSearchResponse> {
  console.log(`🔍 [WebSearch] Searching for: "${query}"`);

  const results: SearchResult[] = [];
  let summary = "";

  try {
    // Try DuckDuckGo Instant Answer API first
    const ddgResponse = await fetchDuckDuckGo(query);
    if (ddgResponse.results.length > 0) {
      results.push(...ddgResponse.results.slice(0, maxResults));
      summary = ddgResponse.summary;
    }

    // If we don't have enough results, try alternative sources
    if (results.length < maxResults) {
      const additionalResults = await fetchAlternativeSources(query, maxResults - results.length);
      results.push(...additionalResults);
    }

    console.log(`🔍 [WebSearch] Found ${results.length} results`);

  } catch (error) {
    console.error("🔍 [WebSearch] Error:", error);
  }

  return {
    query,
    results,
    summary: summary || `Search results for "${query}"`,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Fetch instant answers from DuckDuckGo
 */
async function fetchDuckDuckGo(query: string): Promise<{ results: SearchResult[]; summary: string }> {
  const results: SearchResult[] = [];
  let summary = "";

  try {
    const encodedQuery = encodeURIComponent(query);
    const response = await fetch(
      `https://api.duckduckgo.com/?q=${encodedQuery}&format=json&no_redirect=1&no_html=1`,
      {
        headers: {
          "Accept": "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`DuckDuckGo API error: ${response.status}`);
    }

    const data = await response.json();

    // Extract abstract/summary
    if (data.Abstract) {
      summary = data.Abstract;
      results.push({
        title: data.Heading || query,
        snippet: data.Abstract,
        url: data.AbstractURL || "",
      });
    }

    // Extract related topics
    if (data.RelatedTopics && Array.isArray(data.RelatedTopics)) {
      for (const topic of data.RelatedTopics) {
        if (topic.Text && topic.FirstURL) {
          results.push({
            title: topic.Text.split(" - ")[0] || topic.Text.substring(0, 50),
            snippet: topic.Text,
            url: topic.FirstURL,
          });
        }
        // Handle nested topics
        if (topic.Topics && Array.isArray(topic.Topics)) {
          for (const subTopic of topic.Topics) {
            if (subTopic.Text && subTopic.FirstURL) {
              results.push({
                title: subTopic.Text.split(" - ")[0] || subTopic.Text.substring(0, 50),
                snippet: subTopic.Text,
                url: subTopic.FirstURL,
              });
            }
          }
        }
      }
    }

    // Extract infobox data
    if (data.Infobox && data.Infobox.content) {
      const infoSnippet = data.Infobox.content
        .map((item: { label: string; value: string }) => `${item.label}: ${item.value}`)
        .join(". ");
      if (infoSnippet) {
        summary = summary ? `${summary} ${infoSnippet}` : infoSnippet;
      }
    }

  } catch (error) {
    console.warn("🔍 [WebSearch] DuckDuckGo fetch error:", error);
  }

  return { results, summary };
}

/**
 * Fetch from alternative sources when DuckDuckGo doesn't have enough results
 * Uses Wikipedia API for general knowledge
 */
async function fetchAlternativeSources(query: string, maxResults: number): Promise<SearchResult[]> {
  const results: SearchResult[] = [];

  try {
    // Try Wikipedia API
    const wikiResults = await fetchWikipedia(query, maxResults);
    results.push(...wikiResults);
  } catch (error) {
    console.warn("🔍 [WebSearch] Alternative sources error:", error);
  }

  return results;
}

/**
 * Fetch from Wikipedia API
 */
async function fetchWikipedia(query: string, maxResults: number): Promise<SearchResult[]> {
  const results: SearchResult[] = [];

  try {
    const encodedQuery = encodeURIComponent(query);
    const response = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodedQuery}`,
      {
        headers: {
          "Accept": "application/json",
        },
      }
    );

    if (response.ok) {
      const data = await response.json();
      if (data.extract) {
        results.push({
          title: data.title || query,
          snippet: data.extract,
          url: data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodedQuery}`,
        });
      }
    }

    // Also try Wikipedia search API for more results
    const searchResponse = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodedQuery}&format=json&origin=*&srlimit=${maxResults}`,
      {
        headers: {
          "Accept": "application/json",
        },
      }
    );

    if (searchResponse.ok) {
      const searchData = await searchResponse.json();
      if (searchData.query?.search) {
        for (const result of searchData.query.search) {
          // Skip if we already have this result
          if (!results.some(r => r.title === result.title)) {
            results.push({
              title: result.title,
              snippet: result.snippet.replace(/<[^>]*>/g, ""), // Remove HTML tags
              url: `https://en.wikipedia.org/wiki/${encodeURIComponent(result.title)}`,
            });
          }
        }
      }
    }

  } catch (error) {
    console.warn("🔍 [WebSearch] Wikipedia fetch error:", error);
  }

  return results.slice(0, maxResults);
}

/**
 * Get live sports scores and news
 * Searches for recent sports data
 */
export async function searchSportsData(query: string): Promise<WebSearchResponse> {
  // Add sports-specific keywords to improve results
  const sportsQuery = query.toLowerCase().includes("score") ||
                      query.toLowerCase().includes("game") ||
                      query.toLowerCase().includes("match")
    ? query
    : `${query} latest scores results`;

  return searchWeb(sportsQuery, 8);
}

/**
 * Get trending news on a topic
 */
export async function searchNews(topic: string): Promise<WebSearchResponse> {
  const newsQuery = `${topic} latest news today`;
  return searchWeb(newsQuery, 8);
}

/**
 * Format search results into a context string for AI
 */
export function formatSearchResultsForAI(searchResponse: WebSearchResponse): string {
  if (searchResponse.results.length === 0) {
    return `No live data found for: "${searchResponse.query}"`;
  }

  let context = `Live data fetched at ${new Date(searchResponse.timestamp).toLocaleString()}:\n\n`;

  if (searchResponse.summary) {
    context += `Summary: ${searchResponse.summary}\n\n`;
  }

  context += "Relevant information:\n";

  for (const result of searchResponse.results) {
    context += `- ${result.title}: ${result.snippet}\n`;
  }

  return context;
}
