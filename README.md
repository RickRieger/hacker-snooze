# Hacker Snooze

### 🔗 Live site: **[rickrieger.github.io/hacker-snooze](https://rickrieger.github.io/hacker-snooze/)**

A **Hacker News clone** from the **Code Immersives** bootcamp in New York City (**April 2021**). It was forked from the instructor's repo. It loads the current top 100 stories from the [Hacker News API](https://github.com/HackerNews/API) and shows each one's title, site, score, author and comment count. Click "N comments" to read a story's comments, and use the menu to switch between the **top**, **new**, **ask**, **show** and **jobs** lists. The instructor's original instructions are kept unchanged under [Original assignment](#original-assignment-from-the-instructor) below.

## What it practices

**An API that answers in two steps.** The list endpoint (`topstories.json`) returns only story **IDs**. Each story's details need a request of their own (`item/<id>.json`). So loading 100 stories takes 101 requests.

**Waiting for many requests at once, in order.** Sending the requests one after another would be slow. Sending them all and showing each one as it arrives scrambles the ranking, because the answers come back in any order. `Promise.all` sends them all at once, waits for every answer, and keeps them in the order they were asked for:

```js
fetch(`${API}/topstories.json`)
    .then((res) => res.json())
    .then((ids) => Promise.all(ids.slice(0, 100).map(getItem)))   // 100 requests at once
    .then((stories) => { /* stories[0] is still the #1 story */ });
```

**Showing HTML from somewhere else, safely.** Comment text arrives as HTML (`<p>`, `<a>`, `&#x27;` for an apostrophe). Putting it in with `innerText` shows those codes as text. Putting it in with `innerHTML` would trust whatever the text contains. So the page parses it with `DOMParser` and rebuilds it with only a short list of harmless tags, keeping links only if they start with `http://` or `https://`.

**One page, several lists.** The five menu buttons all call the same `loadStories()` with a different list name (`topstories`, `askstories`, ...), so each new tab costs one line of HTML.

## Run it

It's a static page, so there's nothing to install: open `index.html` in a browser. It's published with **GitHub Pages** from the `master` branch.

## Cleanup log

### 2026-12-02

My one commit was titled "this was difficult", and fair enough: the stories and comments loaded from the API, and I'd started on the comments stretch goal. When I looked again, it was missing several of the assignment's requirements, and the comments had some problems.

**1. Stories now load right away, top 100, in rank order**

*Why:* nothing loaded until you clicked the "new" link in the menu, which was wired up by its id, `dude`, and actually loaded the **top** stories. It then fetched **every** top story (about 500) and added each one whenever its request finished, so the list came out in random order. Now the top 100 load as soon as the page opens, all at once with `Promise.all`, numbered in rank order, with the site name after each title.

Before:

```js
for (const id of data) {           // all ~500 ids
    fetch(URL2)
        .then(...)
        .then((data) => {
            parent.appendChild(div);   // whichever answer arrives first goes first
        });
}
```

**2. Broken links**

*Why:* three links went to the wrong place.

- **"Ask HN" titles.** These posts have no outside link, so their titles linked to `undefined`. They now link to their discussion page on Hacker News.
- **Author names.** They linked to `#`, and now go to the author's Hacker News profile.
- **The comment count.** It counted only the top-level replies (`kids.length`), so it now uses the story's total (`descendants`).

I also skip deleted stories, and a failed request now says so on the page.

**3. Comments**

*Why:* every click on "N comments" fetched the comments and inserted them **again**, so they piled up, and in reverse order of arrival. The text also showed raw HTML codes like `&#x27;` and `<p>`. Now the button shows and hides the comments, fetches them only the first time, and keeps Hacker News's order. The text is shown as formatted text, cleaned as described above. At the end there's a link to read the replies on Hacker News.

**4. Tabs that work, and no dead links**

*Why:* the menu had seven links and a search box, but only one link did anything. It's now five buttons that each load their list: top, new, ask, show and jobs. "Ask" is the assignment's "Tab Layout" stretch goal; the other three work the same way. I removed the dead links and the search box.

**5. Responsive, as required**

*Why:* the assignment requires a mobile-friendly page with **at least one CSS media query**, and there wasn't one. On phones the story column now uses the full width, and the pixel-font title shrinks to fit. The stories also sat in their own fixed-height scroll box, with 100px of empty space at the top, and `body { width: 100vw }` made the page scroll sideways. Now the page scrolls normally, and the menu stays at the top.

**6. Small fixes, and this README**

*Why:* the page title was "Bootstrap 4 Search Bar Menu", copied from a template. It's now "Hacker Snooze". The logo has alt text and links home, and the menu button has a label. The script and stylesheet links have a version tag, so returning visitors don't get old files from their browser's cache. I checked it in a browser: 100 stories in the same order as the API, comments open and close without duplicating, every tab loads, and nothing scrolls sideways at 375px.

---

## Original assignment (from the instructor)

### Hacker Snooze

In this project, you'll be re-creating part of the website 
[Hacker News](https://news.ycombinator.com/) using the Hacker News API.

But what is Hacker News? _"Hacker News is a social news website focusing on computer science and 
entrepreneurship. It is run by Paul Graham's investment fund and startup incubator, 
Y Combinator."_ - Wikipedia

**The documentation for the Hacker News API is available here: https://github.com/HackerNews/API**.

A great first step in tackling this project would be to read through the documentation starting at the "Design" section.

## Requirements

* Your website loads at least the 100 current top stories on Hacker News and displays their titles
on the page

* Each story's title should be a link to the story's URL

* Adjacent to the story's title, the story's score, number of comments, and author's username should be visible

* Your site should look at least a little nicer than the real Hacker News (Bootstrap!)

* Your site should be responsive (mobile friendly) and use at least one CSS media query to change style rules based on screen size

* Your site should be hosted on GitHub pages

## Steps

#### 1. Designing your layout

To start out, think out how you want your version of the site to look. At a minimum,
this base layout should include a header with a title as well as a place for stories.

In your HTML and CSS, add these elements. If you want, check out this site to
browse popular color palettes for your design: https://coolors.co/palettes/popular

This is a good time to fulfill the "at least one CSS media query" requirement. Make
some CSS rule that changes the look of the page (font size?) at some screen width break 
point.

Additionally, if you'd like to use Bootstrap to style your buttons and such
(recommended), add the Bootstrap CSS / JS to the `<head>` of your `index.html`.

#### 2. Adding a single story to the DOM

Before diving into the API aspect of this assignment, first lets add a single story
to the DOM. This code will be a blueprint that will help later on. 

To do this, use `document.createElement` along with `.appendChild` in your Javascript.

```javascript

// Example adding two elements to the DOM

const body = document.querySelector('body');

const parent = document.createElement('div');
parent.className = 'parent';

const child = document.createElement('div');
child.className = 'child';

parent.appendChild(child);
body.appendChild(parent);

// Result:
//
// <body>
//     <div class="parent">
//         <div class="child">
//         </div>
//     </div>
// </body>

```

Recall that stories should be displayed as a title that links to the story's URL. 
Additionally, a story has a score, a number of comments, and the name of the user
that submitted the story. It might look something like this:

```
230 points - Story title goes here
20 comments - submitted by username 
```

For your test story, make up any values you want for the title, username, etc.

You shouldn't need to modify your HTML in this step, only the JS. Once you've
completed this step, a single test story should show up on your page.

#### 3. Reading the API's documentation

Now it's time to figure out how the HackerNews API works. As a simulation of
programming in the wild, we won't explicitly tell you which API routes you'll need
to use for this assignment. 

Read through the [API's documentation](https://github.com/HackerNews/API) and 
answer the following questions:

1) What endpoint can be used to get the IDs of the top stories?

2) What endpoint can be used to get the details of a story using its ID?

#### 4. Getting the top stories' IDs

Now that you've read the documentation, you should know which API route can be used
to fetch the IDs of the top stories. 

Notice that this API route does not provide any other information about the stories 
other than their IDs. The implication of this is that to get a top story's details, you'll first 
need to retrieve all the top stories' IDs, then for each ID, you'll need to make another API request 
to retrieve the story's details.

Anyways, in your JS, use `fetch()` to make a request to the API route that gets the top stories IDs. 
Upon receiving the response (and after doing the `.json()` thing), log out the response data. 

If you see an array of story IDs being logged- great! It's working.

#### 5. Getting each story's details

At this point, you should have a place in your code where you have an array of
story IDs. Now, what we need to do is loop through that array of IDs, and for each
ID, make an API request to fetch the details of that story. 

For now, just `console.log` the details of each story upon retrieving them.

To get the details of a story from its ID, you'll need to make another API request
to the endpoint that you found that gives you a story's details from its ID.

Your code may look something like this:

```javascript

fetch( ... )
    .then((data) => data.json())
    .then((storyIds) => {

        // TODO:
        // * For each ID...
        //   * Make an API request to get the story's details

    });

```

#### 6. Adding each story to the DOM

Finally, after retrieving each story's details, add the details to the DOM. You should
have a template on how to do this from Part 2. All you have to do now is figure out how
to do that for each story.

The previous TODO statement would look more like this now:

```javascript

// TODO:
// * For each ID...
//   * Make an API request to get the story's details
//   * Upon receiving the response, add the details to the DOM

```

After doing this, you should have a working Hacker News clone!

## Stretch Goals

#### Comments

Add a button to each story "View comments". When clicked, a section below the
story should appear that contains the story's comments. Once again, you'll need
to review the API documentation to see how this could be done.

#### Tab Layout

We've got stories, great! But what about the other tabs on HackerNews (ask, show, jobs).
Lets add the "ask" section. These are essentially a different set of stories that are all
questions.

Add two buttons in the header of your page, "stories" and "ask". Clicking between them
should toggle your page between showing the top stories and the top "ask" stories (available
at a different API endpoint).
