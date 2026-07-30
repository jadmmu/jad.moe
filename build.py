import os
import re
import subprocess
import markdown
from datetime import datetime

TEMPLATE_TOP = """<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{title}</title>
    <link rel="icon" type="image/png" href="../assets/images/tabicon.png">
    <link rel="stylesheet" href="../style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-tomorrow.min.css">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
</head>
<body>
    <header class="banner"></header>
    <nav class="nav">
        <a href="../index.html">Home</a>
        <a href="../about.html">About</a>
        <a href="../research.html">Research</a>
        <a href="../interests.html">Interests</a>
        <a href="../projects.html">Projects</a>
        <a href="../blog.html" class="active">Blog</a>
    </nav>
    <main>
"""

TEMPLATE_BOTTOM = """
    </main>
    <footer class="social">
        <a href="https://github.com/jadmmu" target="_blank">GitHub</a>
        <a href="https://x.com/squallstrings" target="_blank">X</a>
        <a href="https://www.linkedin.com/in/jad-assaf-6964b93a0/" target="_blank">LinkedIn</a>
    </footer>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-python.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-c.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-cpp.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-rust.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-haskell.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-llvm.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-bash.min.js"></script>
    <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"></script>
    <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body, {delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}]});"></script>
</body>
</html>
"""

def get_git_info(filepath):
    try:
        commit_hash = subprocess.check_output(
            ['git', 'log', '-1', '--format=%H', filepath],
            stderr=subprocess.DEVNULL
        ).decode().strip()[:7]

        commit_date = subprocess.check_output(
            ['git', 'log', '-1', '--format=%ci', filepath],
            stderr=subprocess.DEVNULL
        ).decode().strip().split()[0]

        return {
            'hash': commit_hash,
            'date': commit_date,
            'url': f'https://github.com/jadmmu/jad-moe/commit/{commit_hash}'
        }
    except:
        return None

def calculate_reading_time(text):
    words = len(re.findall(r'\w+', text))
    minutes = max(1, round(words / 200))
    return f"{minutes} min read"

def generate_toc(content):
    headers = re.findall(r'^#{2,3}\s+(.+)$', content, re.MULTILINE)
    if not headers:
        return ""

    toc = '<nav class="toc">\n<h3>Table of Contents</h3>\n<ul>\n'
    for header in headers:
        anchor = re.sub(r'[^\w\s-]', '', header.lower()).replace(' ', '-')
        toc += f'<li><a href="#{anchor}">{header}</a></li>\n'
    toc += '</ul>\n</nav>\n'
    return toc

posts = []
post_files = sorted([f for f in os.listdir("posts") if f.endswith(".md")], reverse=True)

for i, file in enumerate(post_files):
    path = os.path.join("posts", file)
    with open(path, encoding='utf-8') as f:
        lines = f.readlines()

    title = lines[0].replace("Title: ", "").strip()
    date = lines[1].replace("Date: ", "").strip()
    content = "".join(lines[3:])

    reading_time = calculate_reading_time(content)
    toc = generate_toc(content)
    git_info = get_git_info(path)

    math_spans = []
    def stash_math(match):
        if match.group(1) is not None:
            return match.group(0)
        math_spans.append(match.group(0))
        return f"@@MATH{len(math_spans) - 1}@@"
    protected_content = re.sub(
        r'(`[^`\n]*`)|\$\$.*?\$\$|\$[^$\n]+?\$',
        stash_math, content, flags=re.DOTALL
    )

    md = markdown.Markdown(extensions=['fenced_code', 'tables', 'toc', 'codehilite'])
    html_content = md.convert(protected_content)

    for span_idx, span in enumerate(math_spans):
        html_content = html_content.replace(f"@@MATH{span_idx}@@", span)

    prev_link = ""
    next_link = ""
    if i < len(post_files) - 1:
        next_file = post_files[i + 1].replace(".md", ".html")
        next_link = f'<a href="{next_file}" class="nav-link">← Older</a>'
    if i > 0:
        prev_file = post_files[i - 1].replace(".md", ".html")
        prev_link = f'<a href="{prev_file}" class="nav-link">Newer →</a>'

    nav = f'<nav class="post-nav">\n{next_link}\n{prev_link}\n</nav>\n' if prev_link or next_link else ""

    git_meta = ""
    if git_info:
        git_meta = f'<p style="color: #7D8795; font-size: 0.85rem; margin-top: 0.25rem;">Last updated: {git_info["date"]} • <a href="{git_info["url"]}" target="_blank" style="color: #8B5E3C;">Commit {git_info["hash"]}</a></p>\n'

    out_file = file.replace(".md", ".html")
    with open(os.path.join("posts", out_file), "w", encoding='utf-8') as out:
        out.write(TEMPLATE_TOP.format(title=title))
        out.write(f'        <article>\n')
        out.write(f'            <h1>{title}</h1>\n')
        out.write(f'            <p style="color: #7D8795; margin-bottom: 0.5rem;">{date} • {reading_time}</p>\n')
        out.write(f'            {git_meta}')
        out.write(f'            {toc}\n')
        out.write(f'            {html_content}\n')
        out.write(f'        </article>\n')
        out.write(f'        {nav}\n')
        out.write(TEMPLATE_BOTTOM)

    posts.append({
        'title': title,
        'date': date,
        'file': out_file,
        'reading_time': reading_time
    })

BLOG_TEMPLATE_TOP = """<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Blog — jad.moe</title>
    <link rel="icon" type="image/png" href="assets/images/tabicon.png">
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <header class="banner"></header>
    <nav class="nav">
        <a href="index.html">Home</a>
        <a href="about.html">About</a>
        <a href="research.html">Research</a>
        <a href="interests.html">Interests</a>
        <a href="projects.html">Projects</a>
        <a href="blog.html" class="active">Blog</a>
    </nav>
    <main>
"""

BLOG_TEMPLATE_BOTTOM = """
    </main>
    <footer class="social">
        <a href="https://github.com/jadmmu" target="_blank">GitHub</a>
        <a href="https://x.com/squallstrings" target="_blank">X</a>
        <a href="https://www.linkedin.com/in/jad-assaf-6964b93a0/" target="_blank">LinkedIn</a>
    </footer>
</body>
</html>
"""

with open("blog.html", "w", encoding='utf-8') as blog:
    blog.write(BLOG_TEMPLATE_TOP)
    blog.write('        <h1>Blog</h1>\n')
    if posts:
        blog.write('        <p style="color: #7D8795; margin-bottom: 2rem;"><a href="rss.xml" style="color: #8B5E3C;">RSS Feed</a></p>\n')
        for post in posts:
            blog.write(f'        <div class="project">\n')
            blog.write(f'            <h3><a href="posts/{post["file"]}">{post["title"]}</a></h3>\n')
            blog.write(f'            <p style="color: #7D8795;">{post["date"]} • {post["reading_time"]}</p>\n')
            blog.write(f'        </div>\n')
    else:
        blog.write('        <p>Posts coming soon.</p>\n')
    blog.write(BLOG_TEMPLATE_BOTTOM)

def generate_rss(posts):
    rss = '''<?xml version="1.0" encoding="UTF-8" ?>
<?xml-stylesheet type="text/xsl" href="rss.xsl"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
    <title>Jad Assaf</title>
    <link>https://jad.moe</link>
    <description>Systems software, compilers, and low-level programming</description>
    <atom:link href="https://jad.moe/rss.xml" rel="self" type="application/rss+xml" />
'''

    for post in posts:
        rss += f'''    <item>
        <title>{post["title"]}</title>
        <link>https://jad.moe/posts/{post["file"]}</link>
        <pubDate>{post["date"]}</pubDate>
        <description>{post["title"]}</description>
    </item>
'''

    rss += '''</channel>
</rss>'''

    with open("rss.xml", "w", encoding='utf-8') as f:
        f.write(rss)

if posts:
    generate_rss(posts)
