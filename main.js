// Hacker Snooze: the top 100 Hacker News stories, using the Hacker News API.
// https://github.com/HackerNews/API
//
// The API works in two steps: one request returns a list of story IDs,
// then each story's details (title, score, author...) need a request of
// their own, using its ID.

const API = 'https://hacker-news.firebaseio.com/v0';
const HN = 'https://news.ycombinator.com';
const STORY_COUNT = 100;

const newsList = document.querySelector('#news');
const statusLine = document.querySelector('#status');

function getItem(id) {
    return fetch(`${API}/item/${id}.json`).then((res) => res.json());
}


/******************
 * STORIES        *
 ******************/

// Load and show the first 100 stories from a list ('topstories',
// 'askstories', ...). The details are all requested at once, then shown
// in the list's order (not in whatever order the answers happen to arrive).
function loadStories(listName) {
    newsList.innerHTML = '';
    statusLine.innerText = 'Loading stories...';

    fetch(`${API}/${listName}.json`)
        .then((res) => res.json())
        .then((ids) => Promise.all(ids.slice(0, STORY_COUNT).map(getItem)))
        .then((stories) => {
            statusLine.innerText = '';
            stories
                .filter((story) => story && !story.deleted && !story.dead)
                .forEach((story, index) => newsList.appendChild(createStory(story, index + 1)));
        })
        .catch(() => {
            statusLine.innerText = 'Couldn\'t reach Hacker News. Please try again.';
        });
}

// One story:
//   1. Story title (example.com)
//      230 points by username | 20 comments
function createStory(story, rank) {
    const item = document.createElement('article');
    item.className = 'story';

    const title = document.createElement('a');
    title.className = 'news-aTag';
    title.innerText = story.title;
    // Ask HN and similar posts have no outside link; send those to their
    // discussion page on Hacker News instead of to "undefined"
    title.href = story.url || `${HN}/item?id=${story.id}`;
    title.target = '_blank';
    title.rel = 'noopener';

    const heading = document.createElement('h3');
    heading.className = 'newsTitle';
    heading.append(`${rank}. `, title);
    if (story.url) {
        const site = document.createElement('span');
        site.className = 'site';
        site.innerText = ` (${new URL(story.url).hostname.replace(/^www\./, '')})`;
        heading.append(site);
    }

    const details = document.createElement('div');
    details.className = 'details';

    const author = document.createElement('a');
    author.className = 'authors';
    author.href = `${HN}/user?id=${encodeURIComponent(story.by)}`;
    author.target = '_blank';
    author.rel = 'noopener';
    author.innerText = story.by;

    // descendants is the total number of comments (replies included);
    // kids is only the top-level ones
    const commentCount = story.descendants || 0;
    details.append(`${story.score} points by `, author);

    item.append(heading, details);

    if (commentCount > 0 && story.kids) {
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'comments btn btn-link';
        toggle.innerText = `${commentCount} comments`;
        toggle.setAttribute('aria-expanded', 'false');
        const commentArea = document.createElement('div');
        commentArea.className = 'comment-area';
        commentArea.hidden = true;
        toggle.addEventListener('click', function () {
            toggleComments(story, toggle, commentArea, commentCount);
        });
        details.append(' | ', toggle);
        item.append(commentArea);
    } else {
        details.append(' | 0 comments');
    }

    return item;
}


/******************
 * COMMENTS       *
 ******************/

// Show or hide a story's top-level comments. They're fetched the first
// time only, and shown in Hacker News's order.
function toggleComments(story, toggle, commentArea, commentCount) {
    const opening = commentArea.hidden;
    commentArea.hidden = !opening;
    toggle.setAttribute('aria-expanded', String(opening));
    toggle.innerText = opening ? 'hide comments' : `${commentCount} comments`;

    if (!opening || commentArea.dataset.loaded) {
        return;
    }
    commentArea.dataset.loaded = 'true';
    commentArea.innerText = 'Loading comments...';

    Promise.all(story.kids.map(getItem))
        .then((comments) => {
            commentArea.innerHTML = '';
            comments
                .filter((comment) => comment && !comment.deleted && !comment.dead)
                .forEach((comment) => commentArea.appendChild(createComment(comment)));
            const more = document.createElement('a');
            more.href = `${HN}/item?id=${story.id}`;
            more.target = '_blank';
            more.rel = 'noopener';
            more.innerText = 'Read the replies on Hacker News';
            commentArea.appendChild(more);
        })
        .catch(() => {
            commentArea.innerText = 'Couldn\'t load the comments.';
            delete commentArea.dataset.loaded;
        });
}

function createComment(comment) {
    const box = document.createElement('div');
    box.className = 'comment';
    const who = document.createElement('p');
    who.className = 'comment-author';
    who.innerText = comment.by;
    box.append(who, safeHTML(comment.text || ''));
    return box;
}

// Comment text arrives as HTML (<p>, <a>, <i>, &#x27; for an apostrophe).
// Setting it with innerText showed those codes as text; setting it with
// innerHTML would trust whatever is in it. This keeps only a few harmless
// tags (and only http/https links), and turns everything else into text.
const ALLOWED_TAGS = ['P', 'A', 'I', 'B', 'EM', 'STRONG', 'PRE', 'CODE'];

function safeHTML(html) {
    const parsed = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
    const fragment = document.createDocumentFragment();
    function copy(node, into) {
        for (const child of node.childNodes) {
            if (child.nodeType === Node.TEXT_NODE) {
                into.append(child.textContent);
            } else if (child.nodeType === Node.ELEMENT_NODE) {
                if (!ALLOWED_TAGS.includes(child.tagName)) {
                    copy(child, into);
                    continue;
                }
                const clean = document.createElement(child.tagName);
                if (child.tagName === 'A') {
                    const href = child.getAttribute('href') || '';
                    if (/^https?:\/\//i.test(href)) {
                        clean.href = href;
                        clean.target = '_blank';
                        clean.rel = 'noopener nofollow';
                    }
                }
                copy(child, clean);
                into.append(clean);
            }
        }
    }
    copy(parsed.body.firstChild, fragment);
    return fragment;
}


/******************
 * TABS           *
 ******************/

// The menu's buttons switch lists (the "Tab Layout" stretch goal, plus
// new, show and jobs, which work the same way). Each button's data-list
// is the API list it loads.
const tabs = document.querySelectorAll('.tab');
for (const tab of tabs) {
    tab.addEventListener('click', function () {
        for (const other of tabs) {
            other.classList.toggle('active', other === tab);
            other.setAttribute('aria-pressed', String(other === tab));
        }
        loadStories(tab.dataset.list);
    });
}


/******************
 * START          *
 ******************/

loadStories('topstories');
