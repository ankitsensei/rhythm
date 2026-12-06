const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY as string | undefined;
const SEARCH_ENDPOINT = "https://www.googleapis.com/youtube/v3/search";

export type Track = {
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
};

type ApiThumbnail = {
  url?: string;
};

type ApiVideo = {
  id?: {
    videoId?: string;
  };
  snippet?: {
    title?: string;
    channelTitle?: string;
    thumbnails?: {
      maxres?: ApiThumbnail;
      high?: ApiThumbnail;
      medium?: ApiThumbnail;
    };
  };
};

async function search(
  term: string,
  maxResults: number,
  signal?: AbortSignal,
): Promise<Track[]> {
  if (!API_KEY) {
    throw new Error(
      "No YouTube API key found. Add VITE_YOUTUBE_API_KEY to your .env file and restart the dev server.",
    );
  }

  const params = new URLSearchParams({
    part: "snippet",
    type: "video",
    maxResults: String(maxResults),
    q: term,
    key: API_KEY,
  });

  const response = await fetch(`${SEARCH_ENDPOINT}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error(
        "YouTube's API quota has been reached. Try again later, or use your own API key in the .env file.",
      );
    }

    throw new Error(
      "Couldn't reach YouTube right now. Check your connection and try again.",
    );
  }

  const data = (await response.json()) as { items?: ApiVideo[] };

  return (data.items ?? []).flatMap((item) => {
    const id = item.id?.videoId;
    if (!id) return [];

    const snippet = item.snippet;
    const thumbnail =
      snippet?.thumbnails?.high?.url ??
      snippet?.thumbnails?.maxres?.url ??
      snippet?.thumbnails?.medium?.url;

    if (!thumbnail) return [];

    return [
      {
        id,
        title: snippet?.title ?? "Untitled track",
        channel: snippet?.channelTitle ?? "Unknown artist",
        thumbnail,
      },
    ];
  });
}

export function searchTracks(term: string, signal?: AbortSignal) {
  return search(term, 10, signal);
}

export async function searchSuggestions(term: string, signal?: AbortSignal) {
  try {
    const tracks = await search(term, 5, signal);
    return Array.from(new Set(tracks.map((track) => track.title))).slice(0, 5);
  } catch {
    return [];
  }
}

export function artworkUrl(videoId: string) {
  return `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
}
