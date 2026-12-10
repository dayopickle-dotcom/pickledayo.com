/* =========================================================
   PickleDayo Workshop — BLOG POSTS
   ---------------------------------------------------------
   HOW TO ADD A POST
   1. Copy the TEMPLATE below (from "addPost({" to "});").
   2. Paste it at the bottom of this file.
   3. Change the date, title and text. Save. Done!

   - Posts are sorted by date automatically (newest on top),
     so it doesn't matter where you paste them.
   - Only the newest 3 show at first; visitors click
     "Show older posts" to see more. (Change POSTS_PER_PAGE in script.js.)
   - text: the FIRST paragraph is the preview. Any other
     paragraphs appear after "Read more".
     Leave an empty line between paragraphs.
   - image: optional. Put the picture in the images folder.
     Delete the whole image line if the post has no picture.
   - Inside text you can use ' and " freely.
     Just don't use the ` (backtick) character.

   TEMPLATE (copy this):

   addPost({
     date:  "2026-12-31",
     title: "Post title here",
     image: "images/post-name.jpg",
     text: `
       First paragraph — this is the preview.

       Second paragraph — shown after "Read more".
     `
   });
   ========================================================= */

const blogPosts = [];
function addPost(post) { blogPosts.push(post); }


/* ---------- Your posts (add new ones below) ---------- */

addPost({
  date:  "2026-11-01",
  title: "The Website first made!",
  text: `
    Really happy how it turns out so far :D

    nothing to say! i hope you enjoy.
  `
});

addPost({
  date:  "2026-11-03",
  title: "Test Media!",
  image: "images/hi.jpg",
  text: `
    hi! nothing.just checking!

    hi?

    bro im just tesing >:(
  `
});

addPost({
  date:  "2026-12-10",
  title: "hi how are you?",
  text: `
  so far, i'm enjoying this website alone itself... thanks for tuning in!

    uhh why you read more?.
  `
});