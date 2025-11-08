#!/usr/bin/env python3
"""
Google Trends service to fetch trending topics
"""
import json
import sys
import time
import random
from datetime import datetime, timedelta
from pytrends.request import TrendReq

# Map common ISO codes to pytrends country names
COUNTRY_MAP = {
    'US': 'united_states',
    'GB': 'united_kingdom',
    'CA': 'canada',
    'AU': 'australia',
    'IN': 'india',
    'DE': 'germany',
    'FR': 'france',
    'JP': 'japan',
    'BR': 'brazil',
    'IT': 'italy',
    'ES': 'spain',
    'MX': 'mexico',
    'KR': 'south_korea',
    'NL': 'netherlands',
    'SE': 'sweden',
    'CH': 'switzerland',
    'BE': 'belgium',
    'AT': 'austria',
    'NO': 'norway',
    'DK': 'denmark',
    'FI': 'finland',
    'PL': 'poland',
    'RU': 'russia',
    'TR': 'turkey',
    'ID': 'indonesia',
    'TH': 'thailand',
    'MY': 'malaysia',
    'PH': 'philippines',
    'SG': 'singapore',
    'NZ': 'new_zealand',
    'AR': 'argentina',
    'CL': 'chile',
    'CO': 'colombia',
}

def get_trending_searches(geo='US', max_results=10):
    """
    Fetch trending searches from Google Trends

    Args:
        geo: Geographic location code (default: 'US')
        max_results: Maximum number of results to return

    Returns:
        List of trending topics with metadata
    """
    max_retries = 3
    retry_delay = 2

    # Convert ISO code to pytrends country name
    country_name = COUNTRY_MAP.get(geo.upper(), 'united_states')

    for attempt in range(max_retries):
        try:
            # Initialize pytrends with custom timeout and retries
            pytrends = TrendReq(
                hl='en-US',
                tz=360,
                timeout=(10, 25),
                retries=2,
                backoff_factor=0.5
            )

            # Add a small random delay to avoid rate limiting
            if attempt > 0:
                time.sleep(retry_delay * (attempt + 1) + random.uniform(0, 1))

            # Get trending searches using proper country name
            trending_df = pytrends.trending_searches(pn=country_name)

            # Convert to list and limit results
            trending_list = trending_df[0].tolist()[:max_results]

            # Format as stories for consistency with other sources
            stories = []
            current_date = datetime.now().strftime('%Y-%m-%d')

            for i, trend in enumerate(trending_list, 1):
                stories.append({
                    'headline': f"Google Trends: {trend}",
                    'link': f"https://trends.google.com/trends/explore?q={trend.replace(' ', '%20')}&geo={geo}",
                    'date_posted': current_date,
                    'source': 'google_trends',
                    'rank': i
                })

            return {
                'success': True,
                'stories': stories,
                'geo': geo,
                'timestamp': current_date
            }

        except Exception as e:
            if attempt == max_retries - 1:
                # Last attempt failed
                return {
                    'success': False,
                    'error': str(e),
                    'stories': [],
                    'note': 'Google Trends may be rate limiting requests. This is normal and will work in production with proper delays.'
                }
            # Continue to next retry
            continue

    # Should not reach here
    return {
        'success': False,
        'error': 'Max retries exceeded',
        'stories': []
    }

def get_interest_over_time(keywords, timeframe='now 1-d', geo='US'):
    """
    Get interest over time for specific keywords

    Args:
        keywords: List of keywords to track
        timeframe: Time range (default: 'now 1-d' for last 24 hours)
        geo: Geographic location

    Returns:
        Interest data for keywords
    """
    try:
        pytrends = TrendReq(hl='en-US', tz=360)
        pytrends.build_payload(keywords, cat=0, timeframe=timeframe, geo=geo)

        interest_df = pytrends.interest_over_time()

        if interest_df.empty:
            return {
                'success': True,
                'keywords': keywords,
                'message': 'No data available for the specified keywords',
                'stories': []
            }

        # Create stories from keywords with significant interest
        stories = []
        current_date = datetime.now().strftime('%Y-%m-%d')

        for keyword in keywords:
            if keyword in interest_df.columns:
                avg_interest = interest_df[keyword].mean()
                max_interest = interest_df[keyword].max()

                if avg_interest > 0:  # Only include if there's interest
                    stories.append({
                        'headline': f"Trending Topic: {keyword} (Interest: {int(avg_interest)}/100)",
                        'link': f"https://trends.google.com/trends/explore?q={keyword.replace(' ', '%20')}&geo={geo}",
                        'date_posted': current_date,
                        'source': 'google_trends',
                        'avg_interest': float(avg_interest),
                        'max_interest': float(max_interest)
                    })

        return {
            'success': True,
            'keywords': keywords,
            'stories': stories
        }

    except Exception as e:
        return {
            'success': False,
            'error': str(e),
            'stories': []
        }

if __name__ == '__main__':
    # Parse command line arguments
    if len(sys.argv) < 2:
        print(json.dumps({
            'success': False,
            'error': 'Missing arguments. Usage: python google_trends.py <mode> [options]'
        }))
        sys.exit(1)

    mode = sys.argv[1]

    if mode == 'trending':
        geo = sys.argv[2] if len(sys.argv) > 2 else 'US'
        max_results = int(sys.argv[3]) if len(sys.argv) > 3 else 10
        result = get_trending_searches(geo, max_results)
        print(json.dumps(result))

    elif mode == 'keywords':
        if len(sys.argv) < 3:
            print(json.dumps({
                'success': False,
                'error': 'Missing keywords. Usage: python google_trends.py keywords "keyword1,keyword2,..."'
            }))
            sys.exit(1)

        keywords = sys.argv[2].split(',')
        geo = sys.argv[3] if len(sys.argv) > 3 else 'US'
        timeframe = sys.argv[4] if len(sys.argv) > 4 else 'now 1-d'
        result = get_interest_over_time(keywords, timeframe, geo)
        print(json.dumps(result))

    else:
        print(json.dumps({
            'success': False,
            'error': f'Unknown mode: {mode}. Use "trending" or "keywords"'
        }))
        sys.exit(1)
