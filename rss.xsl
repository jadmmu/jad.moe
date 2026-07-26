<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:atom="http://www.w3.org/2005/Atom">
<xsl:output method="html" encoding="UTF-8" indent="yes"/>
<xsl:template match="/rss/channel">
<html lang="en">
<head>
    <meta charset="UTF-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title><xsl:value-of select="title"/> &#8212; RSS Feed</title>
    <link rel="icon" type="image/png" href="assets/images/tabicon.png"/>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500&amp;family=IBM+Plex+Serif:wght@600;700&amp;family=JetBrains+Mono&amp;display=swap');

        * { box-sizing: border-box; }

        body {
            background: #0F1115;
            color: #E6E8EB;
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            max-width: 720px;
            margin: 0 auto;
            padding: 3rem 1.5rem 5rem;
            line-height: 1.6;
        }

        .feed-header {
            border-bottom: 1px solid #2A303B;
            padding-bottom: 1.5rem;
            margin-bottom: 2rem;
        }

        .feed-badge {
            display: inline-block;
            font-family: 'JetBrains Mono', monospace;
            font-size: 0.7rem;
            letter-spacing: 0.05em;
            color: #C8A27A;
            border: 1px solid #8B5E3C;
            border-radius: 3px;
            padding: 0.15rem 0.5rem;
            margin-bottom: 0.75rem;
        }

        h1 {
            font-family: 'IBM Plex Serif', Georgia, serif;
            font-size: 1.9rem;
            margin: 0 0 0.5rem;
            color: #E6E8EB;
        }

        .feed-desc {
            color: #B4BCC8;
            margin: 0 0 0.75rem;
        }

        .feed-meta {
            color: #7D8795;
            font-size: 0.85rem;
        }

        .feed-meta a {
            color: #5D8FEA;
            text-decoration: none;
        }

        .feed-meta a:hover {
            color: #8CB7FF;
        }

        .item {
            border-bottom: 1px solid #2A303B;
            padding: 1.25rem 0;
        }

        .item:last-child {
            border-bottom: none;
        }

        .item h2 {
            font-family: 'IBM Plex Serif', Georgia, serif;
            font-size: 1.15rem;
            font-weight: 600;
            margin: 0 0 0.35rem;
        }

        .item h2 a {
            color: #5D8FEA;
            text-decoration: none;
        }

        .item h2 a:hover {
            color: #8CB7FF;
            text-decoration: underline;
        }

        .item .date {
            color: #7D8795;
            font-size: 0.85rem;
            font-family: 'JetBrains Mono', monospace;
        }
    </style>
</head>
<body>
    <div class="feed-header">
        <span class="feed-badge">RSS 2.0</span>
        <h1><xsl:value-of select="title"/></h1>
        <p class="feed-desc"><xsl:value-of select="description"/></p>
        <p class="feed-meta">This is a raw feed, meant for feed readers. Paste <xsl:value-of select="atom:link/@href"/> into yours &#8212; or <a href="blog.html">read the blog directly</a>.</p>
    </div>
    <xsl:for-each select="item">
    <div class="item">
        <h2><a href="{link}"><xsl:value-of select="title"/></a></h2>
        <div class="date"><xsl:value-of select="pubDate"/></div>
    </div>
    </xsl:for-each>
</body>
</html>
</xsl:template>
</xsl:stylesheet>
